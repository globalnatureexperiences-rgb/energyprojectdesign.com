"""Main FastAPI server for the Romanian gas pipes engineering DOCX platform."""
import os
import io
import json
import uuid
import base64
import logging
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import List, Optional, Any, Dict

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, Request, Response
from fastapi.responses import StreamingResponse, JSONResponse
from starlette.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from db import db
from models import (
    User, UserLogin, UserRegister, UserRegisterV2, AuthResponse,
    TemplateMeta, StampMeta, CertificateMeta,
    GenerateRequest, DocumentMeta, EmailSendRequest,
    CheckoutRequest, PaymentTransaction, new_id,
    ProjectIn, Project, TechnicalDataIn,
    CertificationCreate, Certification, AIQuery,
    GasConnectionDetailsIn,
)
from auth import (
    hash_password, verify_password, create_jwt,
    fetch_emergent_session, get_current_user,
)
from docx_processor import extract_placeholders, replace_placeholders, insert_stamp, append_verification_qr
from signing import parse_p12, sign_document
from email_sender import send_email_with_attachment
import qes_provider
import plans as plans_module
import calc_engine
import ai_assistant
import ai_developer
import industries as industries_module
import system_templates
import pdf_export
import github_push
import handoff as handoff_module
import verification as verification_module
import qr_generator
import validators_ro
import demo_data
from user_defaults import UserDefaultsIn, DEFAULT_PHASE_RECIPIENTS
from marketplace import (
    marketplace_router, inbox_router, charity_router,
    projects_db_router, notifications_router,
)
import hashlib
import io
import zipfile

from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, CheckoutSessionRequest,
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

app = FastAPI(title="Energy Project Design API")
api = APIRouter(prefix="/api")

# Developer accounts — lifetime access, AI Developer panel enabled
DEVELOPER_EMAILS = {"dragosserban95@gmail.com"}


def _is_developer_email(email: str) -> bool:
    return (email or "").lower() in DEVELOPER_EMAILS


def _user_from_doc(doc: dict) -> User:
    """Construct a User model, computing the gmail_configured boolean and stripping secrets."""
    d = {k: v for k, v in doc.items() if k not in ("_id", "password_hash", "gmail_app_password", "qes_credentials")}
    d["gmail_configured"] = bool(doc.get("gmail_user") and doc.get("gmail_app_password"))
    return User(**d)

# ----------- Pricing plans — see plans.py for catalog -----------
PLANS = {p["id"]: {"name": p["name"], "amount": float(p["price_eur"]), "currency": p["currency"], "documents_per_month": p["documents_per_month"]} for p in plans_module.PLANS.values() if not p.get("internal")}


def _set_session_cookie(response: Response, token: str):
    """Set the auth token as an httpOnly cookie. Secure + SameSite=None (cross-site OK)."""
    max_age = int(os.environ.get("JWT_EXPIRE_HOURS", "168")) * 3600
    response.set_cookie(
        key="session_token", value=token,
        httponly=True, secure=True, samesite="none", path="/",
        max_age=max_age,
    )


# ====================== AUTH ======================
@api.post("/auth/register", response_model=AuthResponse)
async def register(payload: UserRegisterV2, response: Response):
    existing = await db.users.find_one({"email": payload.email.lower()}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email-ul este deja înregistrat")
    if not payload.gdpr_consent:
        raise HTTPException(status_code=400, detail="Trebuie să acceptați Politica de Confidențialitate și GDPR pentru a continua")
    user_id = new_id("usr_")
    is_dev = _is_developer_email(payload.email)
    user_doc = {
        "user_id": user_id,
        "email": payload.email.lower(),
        "name": payload.name,
        "company": payload.company,
        "picture": None,
        "auth_provider": "email",
        "plan": "developer" if is_dev else plans_module.DEFAULT_PLAN,
        "plan_renews_at": None,
        "gdpr_consent": True,
        "gdpr_consent_at": datetime.now(timezone.utc).isoformat(),
        "is_developer": is_dev,
        "password_hash": hash_password(payload.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user_doc)
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user_id, "action": "register",
        "meta": {"email": user_doc["email"]}, "created_at": user_doc["created_at"],
    })
    token = create_jwt(user_id)
    _set_session_cookie(response, token)
    return AuthResponse(token=token, user=_user_from_doc(user_doc))


@api.post("/auth/login", response_model=AuthResponse)
async def login(payload: UserLogin, response: Response):
    user_doc = await db.users.find_one({"email": payload.email.lower()})
    if not user_doc or not user_doc.get("password_hash"):
        raise HTTPException(status_code=401, detail="Credențiale invalide")
    if not verify_password(payload.password, user_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Credențiale invalide")
    # Auto-upgrade developer accounts
    if _is_developer_email(user_doc.get("email", "")) and not user_doc.get("is_developer"):
        await db.users.update_one({"user_id": user_doc["user_id"]}, {"$set": {"is_developer": True, "plan": "developer"}})
        user_doc["is_developer"] = True
        user_doc["plan"] = "developer"
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user_doc["user_id"], "action": "login",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    token = create_jwt(user_doc["user_id"])
    _set_session_cookie(response, token)
    return AuthResponse(token=token, user=_user_from_doc(user_doc))


@api.post("/auth/google/session")
async def google_session(payload: dict, response: Response):
    """Exchange Emergent session_id for our session_token cookie + user."""
    session_id = payload.get("session_id")
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    data = await fetch_emergent_session(session_id)
    email = data["email"].lower()
    user_doc = await db.users.find_one({"email": email}, {"_id": 0})
    if not user_doc:
        user_id = new_id("usr_")
        is_dev = _is_developer_email(email)
        user_doc = {
            "user_id": user_id,
            "email": email,
            "name": data.get("name", email.split("@")[0]),
            "company": None,
            "picture": data.get("picture"),
            "auth_provider": "google",
            "plan": "developer" if is_dev else plans_module.DEFAULT_PLAN,
            "plan_renews_at": None,
            "gdpr_consent": True,
            "gdpr_consent_at": datetime.now(timezone.utc).isoformat(),
            "is_developer": is_dev,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.users.insert_one(dict(user_doc))
    elif _is_developer_email(email) and not user_doc.get("is_developer"):
        # Auto-upgrade existing user if they're now a developer
        await db.users.update_one(
            {"email": email},
            {"$set": {"is_developer": True, "plan": "developer"}},
        )
        user_doc["is_developer"] = True
        user_doc["plan"] = "developer"
    session_token = data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user_doc["user_id"],
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    response.set_cookie(
        key="session_token", value=session_token,
        httponly=True, secure=True, samesite="none", path="/",
        max_age=7 * 24 * 3600,
    )
    return {"user": user_doc, "token": session_token}


@api.get("/auth/me", response_model=User)
async def me(user: User = Depends(get_current_user)):
    return user


@api.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get("session_token")
    if token:
        await db.user_sessions.delete_many({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# ====================== USER SETTINGS ======================
@api.patch("/users/me", response_model=User)
async def update_me(payload: dict, user: User = Depends(get_current_user)):
    """Update user profile / Gmail / QES settings."""
    allowed = {"name", "company", "gmail_user", "gmail_app_password", "qes_provider"}
    updates = {k: v for k, v in payload.items() if k in allowed}
    if not updates:
        raise HTTPException(status_code=400, detail="Nicio modificare validă")
    await db.users.update_one({"user_id": user.user_id}, {"$set": updates})
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0})
    return _user_from_doc(user_doc)


@api.get("/users/me/email-config")
async def email_config(user: User = Depends(get_current_user)):
    """Return whether Gmail is configured (never expose the password)."""
    doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "gmail_user": 1, "gmail_app_password": 1})
    configured = bool(doc and doc.get("gmail_user") and doc.get("gmail_app_password"))
    return {"configured": configured, "gmail_user": doc.get("gmail_user") if doc else None}


# ====================== QES PROVIDERS ======================
@api.get("/qes/providers")
async def list_qes_providers(user: User = Depends(get_current_user)):
    return qes_provider.list_providers()


# ====================== TEMPLATES ======================
@api.post("/templates/upload", response_model=TemplateMeta)
async def upload_template(file: UploadFile = File(...), name: Optional[str] = Form(None), user: User = Depends(get_current_user)):
    if not file.filename.lower().endswith(".docx"):
        raise HTTPException(status_code=400, detail="Se acceptă doar fișiere .docx")
    data = await file.read()
    placeholders = extract_placeholders(data)
    template_id = new_id("tpl_")
    doc = {
        "template_id": template_id,
        "user_id": user.user_id,
        "name": name or file.filename,
        "placeholders": placeholders,
        "size_bytes": len(data),
        "data_b64": base64.b64encode(data).decode("ascii"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.templates.insert_one(doc)
    return TemplateMeta(**{k: v for k, v in doc.items() if k != "data_b64"})


@api.get("/templates", response_model=List[TemplateMeta])
async def list_templates(user: User = Depends(get_current_user)):
    cursor = db.templates.find({"user_id": user.user_id}, {"_id": 0, "data_b64": 0}).sort("created_at", -1)
    docs = await cursor.to_list(500)
    return [TemplateMeta(**d) for d in docs]


@api.get("/templates/{template_id}", response_model=TemplateMeta)
async def get_template(template_id: str, user: User = Depends(get_current_user)):
    doc = await db.templates.find_one({"template_id": template_id, "user_id": user.user_id}, {"_id": 0, "data_b64": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Șablon negăsit")
    return TemplateMeta(**doc)


@api.delete("/templates/{template_id}")
async def delete_template(template_id: str, user: User = Depends(get_current_user)):
    res = await db.templates.delete_one({"template_id": template_id, "user_id": user.user_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Șablon negăsit")
    return {"ok": True}


# ====================== STAMPS ======================
@api.post("/stamps/upload", response_model=StampMeta)
async def upload_stamp(file: UploadFile = File(...), name: Optional[str] = Form(None), user: User = Depends(get_current_user)):
    ct = (file.content_type or "").lower()
    if not (ct.startswith("image/") or file.filename.lower().endswith((".png", ".jpg", ".jpeg"))):
        raise HTTPException(status_code=400, detail="Se acceptă doar imagini PNG/JPG")
    data = await file.read()
    # Validate it's a real image
    try:
        from PIL import Image
        Image.open(io.BytesIO(data)).verify()
    except Exception:
        raise HTTPException(status_code=400, detail="Imagine invalidă sau coruptă")
    stamp_id = new_id("stm_")
    doc = {
        "stamp_id": stamp_id,
        "user_id": user.user_id,
        "name": name or file.filename,
        "data_b64": base64.b64encode(data).decode("ascii"),
        "content_type": ct or "image/png",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.stamps.insert_one(doc)
    return StampMeta(**{k: v for k, v in doc.items() if k not in ("data_b64", "content_type")})


@api.get("/stamps", response_model=List[StampMeta])
async def list_stamps(user: User = Depends(get_current_user)):
    cursor = db.stamps.find({"user_id": user.user_id}, {"_id": 0, "data_b64": 0}).sort("created_at", -1)
    return [StampMeta(**d) for d in await cursor.to_list(500)]


@api.get("/stamps/{stamp_id}/image")
async def get_stamp_image(stamp_id: str, user: User = Depends(get_current_user)):
    doc = await db.stamps.find_one({"stamp_id": stamp_id, "user_id": user.user_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Ștampilă negăsită")
    data = base64.b64decode(doc["data_b64"])
    return Response(content=data, media_type=doc.get("content_type", "image/png"))


@api.delete("/stamps/{stamp_id}")
async def delete_stamp(stamp_id: str, user: User = Depends(get_current_user)):
    res = await db.stamps.delete_one({"stamp_id": stamp_id, "user_id": user.user_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Ștampilă negăsită")
    return {"ok": True}


# ====================== CERTIFICATES ======================
@api.post("/certificates/upload", response_model=CertificateMeta)
async def upload_certificate(
    file: UploadFile = File(...),
    password: str = Form(""),
    name: Optional[str] = Form(None),
    user: User = Depends(get_current_user),
):
    if not file.filename.lower().endswith((".p12", ".pfx")):
        raise HTTPException(status_code=400, detail="Se acceptă doar fișiere .p12 / .pfx")
    data = await file.read()
    try:
        info = parse_p12(data, password)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Certificat invalid sau parolă greșită: {e}")

    cert_id = new_id("crt_")
    doc = {
        "cert_id": cert_id,
        "user_id": user.user_id,
        "name": name or file.filename,
        "subject": info["subject"],
        "issuer": info["issuer"],
        "valid_from": info["valid_from"],
        "valid_to": info["valid_to"],
        "data_b64": base64.b64encode(data).decode("ascii"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.certificates.insert_one(doc)
    return CertificateMeta(**{k: v for k, v in doc.items() if k != "data_b64"})


@api.get("/certificates", response_model=List[CertificateMeta])
async def list_certificates(user: User = Depends(get_current_user)):
    cursor = db.certificates.find({"user_id": user.user_id}, {"_id": 0, "data_b64": 0}).sort("created_at", -1)
    return [CertificateMeta(**d) for d in await cursor.to_list(500)]


@api.delete("/certificates/{cert_id}")
async def delete_certificate(cert_id: str, user: User = Depends(get_current_user)):
    res = await db.certificates.delete_one({"cert_id": cert_id, "user_id": user.user_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Certificat negăsit")
    return {"ok": True}


# ====================== DOCUMENT GENERATION ======================
async def _enforce_quota(user: User) -> None:
    """Free plan: 5 docs total. Pro/Enterprise: monthly cap."""
    if user.plan == "free":
        count = await db.documents.count_documents({"user_id": user.user_id})
        if count >= 5:
            raise HTTPException(status_code=402, detail="Limita planului Free atinsă. Vă rugăm să faceți upgrade.")
    else:
        plan_cfg = PLANS.get(user.plan)
        if plan_cfg:
            month_start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0).isoformat()
            count = await db.documents.count_documents({"user_id": user.user_id, "created_at": {"$gte": month_start}})
            if count >= plan_cfg["documents_per_month"]:
                raise HTTPException(status_code=402, detail="Limita lunară atinsă pentru planul curent.")


@api.post("/documents/generate", response_model=DocumentMeta)
async def generate_document(req: GenerateRequest, user: User = Depends(get_current_user)):
    await _enforce_quota(user)

    tpl = await db.templates.find_one({"template_id": req.template_id, "user_id": user.user_id})
    if not tpl:
        raise HTTPException(status_code=404, detail="Șablon negăsit")
    docx_bytes = base64.b64decode(tpl["data_b64"])

    # Replace placeholders
    docx_bytes = replace_placeholders(docx_bytes, req.values)

    stamped = False
    if req.stamp_id:
        stamp = await db.stamps.find_one({"stamp_id": req.stamp_id, "user_id": user.user_id})
        if not stamp:
            raise HTTPException(status_code=404, detail="Ștampilă negăsită")
        stamp_bytes = base64.b64decode(stamp["data_b64"])
        docx_bytes = insert_stamp(docx_bytes, stamp_bytes, req.stamp_position, req.stamp_size_cm)
        stamped = True

    signed = False
    signature_b64: Optional[str] = None
    signature_info: Optional[dict] = None
    if req.cert_id:
        cert = await db.certificates.find_one({"cert_id": req.cert_id, "user_id": user.user_id})
        if not cert:
            raise HTTPException(status_code=404, detail="Certificat negăsit")
        try:
            sig_bytes, info = sign_document(docx_bytes, base64.b64decode(cert["data_b64"]), req.cert_password or "")
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Eroare la semnare: {e}")
        signature_b64 = base64.b64encode(sig_bytes).decode("ascii")
        signature_info = info
        signed = True

    doc_id = new_id("doc_")
    base_name = (req.document_name or tpl["name"]).rsplit(".docx", 1)[0]
    final_name = f"{base_name}.docx"

    # V4.10: Auto-create internal certification + inject verification QR code at
    # end of DOCX. This makes every generated document publicly verifiable via
    # `/verify/{hash}` simply by scanning the QR with any smartphone camera.
    now_iso = datetime.now(timezone.utc).isoformat()
    cert_internal_id = new_id("cert_")
    payload_str = f"{user.user_id}|auto|{user.name}|{final_name}|{now_iso}|{doc_id}"
    public_hash = hashlib.sha256(payload_str.encode("utf-8")).hexdigest()
    await db.certifications_internal.insert_one({
        "cert_internal_id": cert_internal_id,
        "user_id": user.user_id,
        "role": "proiectant",
        "signer_name": user.name,
        "document_title": final_name,
        "project_id": None,
        "hash": public_hash,
        "auto_generated": True,
        "document_id": doc_id,
        "created_at": now_iso,
    })
    verify_url = qr_generator.build_verify_url(public_hash)
    qr_png = qr_generator.generate_verify_qr(public_hash, size_px=300)
    if qr_png:
        docx_bytes = append_verification_qr(docx_bytes, qr_png, verify_url, public_hash, size_cm=3.0)

    doc = {
        "document_id": doc_id,
        "user_id": user.user_id,
        "template_id": req.template_id,
        "name": final_name,
        "stamped": stamped,
        "signed": signed,
        "signature_hash": signature_info["sha256"] if signature_info else None,
        "signature_cert_subject": signature_info["subject"] if signature_info else None,
        "data_b64": base64.b64encode(docx_bytes).decode("ascii"),
        "signature_b64": signature_b64,
        "public_verify_hash": public_hash,
        "public_verify_url": verify_url,
        "created_at": now_iso,
    }
    await db.documents.insert_one(doc)
    return DocumentMeta(**{k: v for k, v in doc.items() if k not in ("data_b64", "signature_b64")})


@api.get("/documents", response_model=List[DocumentMeta])
async def list_documents(user: User = Depends(get_current_user)):
    cursor = db.documents.find({"user_id": user.user_id}, {"_id": 0, "data_b64": 0, "signature_b64": 0}).sort("created_at", -1)
    return [DocumentMeta(**d) for d in await cursor.to_list(500)]


@api.get("/documents/{document_id}/download")
async def download_document(document_id: str, user: User = Depends(get_current_user)):
    doc = await db.documents.find_one({"document_id": document_id, "user_id": user.user_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document negăsit")
    data = base64.b64decode(doc["data_b64"])
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{doc["name"]}"'},
    )


@api.get("/documents/{document_id}/signature")
async def download_signature(document_id: str, user: User = Depends(get_current_user)):
    doc = await db.documents.find_one({"document_id": document_id, "user_id": user.user_id})
    if not doc or not doc.get("signature_b64"):
        raise HTTPException(status_code=404, detail="Semnătură negăsită")
    data = base64.b64decode(doc["signature_b64"])
    name = doc["name"].rsplit(".docx", 1)[0] + ".p7s"
    return StreamingResponse(
        io.BytesIO(data),
        media_type="application/pkcs7-signature",
        headers={"Content-Disposition": f'attachment; filename="{name}"'},
    )


@api.delete("/documents/{document_id}")
async def delete_document(document_id: str, user: User = Depends(get_current_user)):
    res = await db.documents.delete_one({"document_id": document_id, "user_id": user.user_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Document negăsit")
    return {"ok": True}


# ====================== EMAIL ======================
@api.post("/documents/email")
async def email_document(req: EmailSendRequest, user: User = Depends(get_current_user)):
    doc = await db.documents.find_one({"document_id": req.document_id, "user_id": user.user_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document negăsit")
    data = base64.b64decode(doc["data_b64"])
    extras = []
    if doc.get("signature_b64"):
        sig_name = doc["name"].rsplit(".docx", 1)[0] + ".p7s"
        extras.append((sig_name, base64.b64decode(doc["signature_b64"]), "application/pkcs7-signature"))

    # Fetch user's Gmail credentials
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "gmail_user": 1, "gmail_app_password": 1})
    gmail_user = (user_doc or {}).get("gmail_user", "") or ""
    gmail_pass = (user_doc or {}).get("gmail_app_password", "") or ""

    result = send_email_with_attachment(
        gmail_user=gmail_user,
        gmail_password=gmail_pass,
        recipients=req.recipients,
        subject=req.subject,
        body=req.body,
        attachment_name=doc["name"],
        attachment_bytes=data,
        extra_attachments=extras,
    )
    await db.email_logs.insert_one({
        "log_id": new_id("log_"),
        "user_id": user.user_id,
        "document_id": req.document_id,
        "recipients": req.recipients,
        "subject": req.subject,
        "ok": result.get("ok", False),
        "error": result.get("error"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    if not result.get("ok"):
        raise HTTPException(status_code=500, detail=result.get("error", "Eroare la trimitere"))
    return {"ok": True}


# ====================== STRIPE PAYMENTS ======================
def _stripe_client(request: Request) -> StripeCheckout:
    api_key = os.environ.get("STRIPE_API_KEY", "")
    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    return StripeCheckout(api_key=api_key, webhook_url=webhook_url)


@api.get("/plans")
async def list_plans_v2():
    return plans_module.public_plans()


@api.post("/payments/checkout")
async def create_checkout(req: CheckoutRequest, request: Request, user: User = Depends(get_current_user)):
    plan = PLANS.get(req.plan_id)
    if not plan:
        raise HTTPException(status_code=400, detail="Plan invalid")
    success_url = f"{req.origin_url.rstrip('/')}/dashboard?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{req.origin_url.rstrip('/')}/pricing"

    sc = _stripe_client(request)
    co_req = CheckoutSessionRequest(
        amount=float(plan["amount"]),
        currency=plan["currency"],
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={"user_id": user.user_id, "plan_id": req.plan_id, "source": "subscription"},
    )
    session = await sc.create_checkout_session(co_req)

    txn = {
        "transaction_id": new_id("txn_"),
        "user_id": user.user_id,
        "plan_id": req.plan_id,
        "session_id": session.session_id,
        "amount": float(plan["amount"]),
        "currency": plan["currency"],
        "payment_status": "initiated",
        "status": "open",
        "metadata": {"user_id": user.user_id, "plan_id": req.plan_id},
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.payment_transactions.insert_one(txn)
    return {"url": session.url, "session_id": session.session_id}


@api.get("/payments/status/{session_id}")
async def get_payment_status(session_id: str, request: Request, user: User = Depends(get_current_user)):
    sc = _stripe_client(request)
    status = await sc.get_checkout_status(session_id)
    txn = await db.payment_transactions.find_one({"session_id": session_id, "user_id": user.user_id}, {"_id": 0})
    if not txn:
        raise HTTPException(status_code=404, detail="Tranzacție negăsită")

    # Idempotent activation
    if status.payment_status == "paid" and txn["payment_status"] != "paid":
        plan_id = txn["plan_id"]
        renew_at = (datetime.now(timezone.utc) + timedelta(days=30)).isoformat()
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": {"plan": plan_id, "plan_renews_at": renew_at}},
        )
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"payment_status": "paid", "status": status.status, "completed_at": datetime.now(timezone.utc).isoformat()}},
        )
    else:
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"payment_status": status.payment_status, "status": status.status}},
        )
    return {
        "payment_status": status.payment_status,
        "status": status.status,
        "amount_total": status.amount_total,
        "currency": status.currency,
    }


@api.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    sc = _stripe_client(request)
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    try:
        event = await sc.handle_webhook(body, sig)
    except Exception as e:
        logger.warning(f"Stripe webhook error: {e}")
        raise HTTPException(status_code=400, detail="Webhook error")
    if event.payment_status == "paid":
        await db.payment_transactions.update_one(
            {"session_id": event.session_id},
            {"$set": {"payment_status": "paid"}},
        )
        meta = event.metadata or {}
        user_id = meta.get("user_id")
        plan_id = meta.get("plan_id")
        if user_id and plan_id:
            renew_at = (datetime.now(timezone.utc) + timedelta(days=30)).isoformat()
            await db.users.update_one(
                {"user_id": user_id},
                {"$set": {"plan": plan_id, "plan_renews_at": renew_at}},
            )
    return {"received": True}


# ====================== PROJECTS ======================
async def _get_active_project(user_id: str) -> dict:
    """Return active project for user, creating one if none exist."""
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0, "active_project_id": 1})
    active_id = (user_doc or {}).get("active_project_id")
    if active_id:
        proj = await db.projects.find_one({"project_id": active_id, "user_id": user_id})
        if proj:
            proj.pop("_id", None)
            return proj
    # fallback: first non-archived
    proj = await db.projects.find_one({"user_id": user_id, "archived": {"$ne": True}}, sort=[("created_at", 1)])
    if proj:
        proj.pop("_id", None)
        await db.users.update_one({"user_id": user_id}, {"$set": {"active_project_id": proj["project_id"]}})
        return proj
    # create default
    return await _create_project_doc(user_id, name="Proiect implicit")


async def _create_project_doc(user_id: str, name: str = "Proiect nou", description: str = "", industry: str = None, subdomain: str = None) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    proj_id = new_id("prj_")
    doc = {
        "project_id": proj_id, "user_id": user_id,
        "name": name, "description": description,
        "industry": industry or industries_module.DEFAULT_INDUSTRY,
        "subdomain": subdomain or industries_module.DEFAULT_SUBDOMAIN,
        "beneficiar": "", "adresa_lucrare": "", "localitate": "", "judet": "",
        "telefon": "", "email": "", "osd": "", "tip_lucrare": "",
        "numar_contract": "", "data_contract": "", "proiectant": "",
        "executant": "",
        "verificator_vgd": "", "atestat_vgd": "", "data_verificare_vgd": "", "status_vgd": "", "observatii_vgd": "",
        "responsabil_rte": "", "autorizatie_rte": "", "data_verificare_rte": "", "status_rte": "", "observatii_rte": "",
        "observatii": "",
        "completion": 0.0, "technical_data": {}, "calc_results": {},
        "archived": False,
        "created_at": now, "updated_at": now,
    }
    await db.projects.insert_one(doc)
    await db.users.update_one({"user_id": user_id}, {"$set": {"active_project_id": proj_id}})
    doc.pop("_id", None)
    return doc


# Backwards-compat name
_get_or_create_default_project = _get_active_project


REQUIRED_PROJECT_FIELDS = ["beneficiar", "adresa_lucrare", "localitate", "judet", "telefon", "email", "osd", "tip_lucrare", "numar_contract", "data_contract", "proiectant", "executant", "verificator_vgd", "responsabil_rte"]
EXTENDED_PROJECT_FIELDS = REQUIRED_PROJECT_FIELDS + ["atestat_vgd", "data_verificare_vgd", "status_vgd", "observatii_vgd", "autorizatie_rte", "data_verificare_rte", "status_rte", "observatii_rte", "observatii"]


def _completion(proj: dict) -> float:
    filled = sum(1 for f in REQUIRED_PROJECT_FIELDS if str(proj.get(f) or "").strip())
    return round(100.0 * filled / len(REQUIRED_PROJECT_FIELDS), 1)


def _clean_project(proj: dict) -> dict:
    return {k: v for k, v in proj.items() if k != "_id"}


@api.get("/project")
async def get_project(user: User = Depends(get_current_user)):
    proj = await _get_or_create_default_project(user.user_id)
    proj["completion"] = _completion(proj)
    return _clean_project(proj)


@api.put("/project")
async def update_project(payload: ProjectIn, user: User = Depends(get_current_user)):
    proj = await _get_or_create_default_project(user.user_id)
    updates = payload.model_dump(exclude_none=False)
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    merged = {**proj, **updates}
    updates["completion"] = _completion(merged)
    await db.projects.update_one({"project_id": proj["project_id"]}, {"$set": updates})
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id, "action": "project.update",
        "created_at": updates["updated_at"],
    })
    proj = await db.projects.find_one({"project_id": proj["project_id"]})
    return _clean_project(proj)


@api.put("/project/technical")
async def update_technical(payload: TechnicalDataIn, user: User = Depends(get_current_user)):
    proj = await _get_or_create_default_project(user.user_id)
    td = payload.model_dump()
    overrides = td.pop("overrides", {}) or {}
    # Compute calculations
    results = calc_engine.calculate(td)
    # Apply overrides
    for k, v in overrides.items():
        if k in results and v not in (None, ""):
            results[k] = {**results[k], "value": v, "status": "override", "explanation": "Valoare suprascrisă manual de utilizator."}
    now = datetime.now(timezone.utc).isoformat()
    await db.projects.update_one(
        {"project_id": proj["project_id"]},
        {"$set": {"technical_data": td, "calc_results": results, "updated_at": now}},
    )
    return {"technical_data": td, "calc_results": results}


@api.post("/project/recalculate")
async def recalc(user: User = Depends(get_current_user)):
    proj = await _get_or_create_default_project(user.user_id)
    td = proj.get("technical_data") or {}
    results = calc_engine.calculate(td)
    await db.projects.update_one({"project_id": proj["project_id"]}, {"$set": {"calc_results": results}})
    return {"calc_results": results}


@api.get("/project/placeholders")
async def project_placeholders(user: User = Depends(get_current_user)):
    """Return all resolved placeholders <name>: value for inserting into documents."""
    proj = await _get_or_create_default_project(user.user_id)
    td = proj.get("technical_data") or {}
    calc = proj.get("calc_results") or {}
    placeholders = {}
    for k in EXTENDED_PROJECT_FIELDS:
        placeholders[k] = str(proj.get(k) or "")
    for k, v in td.items():
        if not isinstance(v, dict):
            placeholders[k] = str(v) if v is not None else ""
    for k, r in calc.items():
        placeholders[k] = str(r.get("value") or "")
    placeholders["data_document"] = datetime.now(timezone.utc).strftime("%d.%m.%Y")
    return placeholders


# Multi-project CRUD
class ProjectCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: Optional[str] = ""
    industry: Optional[str] = industries_module.DEFAULT_INDUSTRY
    subdomain: Optional[str] = industries_module.DEFAULT_SUBDOMAIN


@api.get("/projects")
async def list_projects(include_archived: bool = False, user: User = Depends(get_current_user)):
    q = {"user_id": user.user_id}
    if not include_archived:
        q["archived"] = {"$ne": True}
    cursor = db.projects.find(q, {"_id": 0, "technical_data": 0, "calc_results": 0}).sort("created_at", -1)
    items = await cursor.to_list(500)
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "active_project_id": 1})
    active_id = (user_doc or {}).get("active_project_id")
    for p in items:
        p["completion"] = _completion(p)
        p["active"] = p["project_id"] == active_id
    return items


@api.post("/projects")
async def create_project(payload: ProjectCreate, user: User = Depends(get_current_user)):
    # Validate industry & subdomain exist and are active
    if payload.industry not in industries_module.INDUSTRIES:
        raise HTTPException(status_code=400, detail=f"Industrie necunoscută: {payload.industry}")
    ind = industries_module.INDUSTRIES[payload.industry]
    if ind.get("status") != "active":
        raise HTTPException(status_code=400, detail=f"Industria '{ind['name']}' nu este încă activă")
    sd_ids = {s["id"] for s in ind.get("subdomains", [])}
    if payload.subdomain not in sd_ids:
        raise HTTPException(status_code=400, detail=f"Subdomeniu necunoscut: {payload.subdomain}")
    doc = await _create_project_doc(user.user_id, name=payload.name, description=payload.description or "",
                                    industry=payload.industry, subdomain=payload.subdomain)
    return doc


@api.post("/projects/{project_id}/activate")
async def activate_project(project_id: str, user: User = Depends(get_current_user)):
    proj = await db.projects.find_one({"project_id": project_id, "user_id": user.user_id}, {"_id": 0})
    if not proj:
        raise HTTPException(status_code=404, detail="Proiect negăsit")
    await db.users.update_one({"user_id": user.user_id}, {"$set": {"active_project_id": project_id}})
    return {"active_project_id": project_id}


@api.post("/projects/{project_id}/archive")
async def archive_project(project_id: str, user: User = Depends(get_current_user)):
    res = await db.projects.update_one({"project_id": project_id, "user_id": user.user_id}, {"$set": {"archived": True}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Proiect negăsit")
    return {"archived": True}


@api.post("/projects/{project_id}/unarchive")
async def unarchive_project(project_id: str, user: User = Depends(get_current_user)):
    res = await db.projects.update_one({"project_id": project_id, "user_id": user.user_id}, {"$set": {"archived": False}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Proiect negăsit")
    return {"archived": False}


@api.delete("/projects/{project_id}")
async def delete_project(project_id: str, user: User = Depends(get_current_user)):
    res = await db.projects.delete_one({"project_id": project_id, "user_id": user.user_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Proiect negăsit")
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "active_project_id": 1})
    if (user_doc or {}).get("active_project_id") == project_id:
        next_proj = await db.projects.find_one({"user_id": user.user_id, "archived": {"$ne": True}}, sort=[("created_at", 1)])
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": {"active_project_id": next_proj["project_id"] if next_proj else None}},
        )
    return {"deleted": True}


# ====================== GAS CONNECTION DETAILS (V4.10) ======================
# Câmpuri exhaustive pentru documentație Branșamente gaze naturale conform
# formularelor oficiale ANRE și OSD (Distrigaz Sud Rețele, DELGAZ GRID, ENGIE).
# 9 secțiuni: solicitant, imobil, consum, tehnic, VGD, RTE, OSD, contract, documente.
_GAS_SECTIONS = {
    "solicitant": ["solicitant_tip", "solicitant_nume", "solicitant_cnp_cui", "solicitant_serie_ci",
                   "solicitant_nr_ci", "solicitant_emitent_ci", "solicitant_reg_com",
                   "solicitant_reprezentant", "solicitant_functie_reprezentant",
                   "solicitant_domiciliu", "solicitant_localitate", "solicitant_judet",
                   "solicitant_telefon", "solicitant_email", "solicitant_calitate", "solicitant_dovada_calitate"],
    "imobil":     ["imobil_adresa", "imobil_nr_strada", "imobil_bloc", "imobil_scara", "imobil_apartament",
                   "imobil_etaj", "imobil_localitate", "imobil_sector_comuna", "imobil_judet",
                   "imobil_cod_postal", "imobil_nr_cadastral", "imobil_carte_funciara",
                   "imobil_suprafata_teren", "imobil_suprafata_construita", "imobil_destinatie", "imobil_regim_inaltime"],
    "consum":     ["consum_categorie", "consum_debit_instalat", "consum_debit_nominal_contor",
                   "consum_presiune_furnizata", "consum_putere_termica", "consum_aragaz",
                   "consum_centrala", "consum_boiler", "consum_semineu", "consum_arzator_industrial", "consum_alte_aparate"],
    "tehnic":     ["tehnic_punct_racordare", "tehnic_lungime_bransament", "tehnic_diametru_conducta",
                   "tehnic_material_conducta", "tehnic_adancime_pozare", "tehnic_post_reglare",
                   "tehnic_tip_contor", "tehnic_traseu", "tehnic_lucrari_arta", "tehnic_observatii"],
    "vgd":        ["vgd_nume", "vgd_atestat", "vgd_categorie_atestat", "vgd_valabilitate",
                   "vgd_data_verificare", "vgd_status", "vgd_observatii"],
    "rte":        ["rte_nume", "rte_autorizatie", "rte_categorie", "rte_valabilitate",
                   "rte_data_verificare", "rte_status", "rte_observatii"],
    "osd":        ["osd_denumire", "osd_aviz_tehnic_nr", "osd_aviz_tehnic_data",
                   "osd_contract_racordare_nr", "osd_contract_racordare_data",
                   "osd_responsabil_email", "osd_responsabil_telefon"],
    "contract":   ["contract_proiectare_nr", "contract_proiectare_data", "proiectant_firma",
                   "proiectant_atestat_anre", "executant_firma", "executant_autorizatie_anre",
                   "autorizatie_construire", "data_autorizatie_construire"],
    "documente":  ["doc_ci_beneficiar", "doc_extras_cf", "doc_plan_situatie", "doc_plan_incadrare",
                   "doc_aviz_osd", "doc_schita_instalatie", "doc_memoriu_tehnic", "doc_calcule_debit",
                   "doc_borderou_conducte", "doc_autorizatie_construire_doc", "doc_observatii"],
    # V4.12: capitole memoriu tehnic real (Ord. ANRE 89/2018 + HG 907/2016)
    "memoriu_general":   ["mem_denumire_obiectiv", "mem_scop_lucrare", "mem_beneficiar",
                          "mem_amplasament", "mem_categoria_importanta", "mem_clasa_importanta"],
    "memoriu_existenta": ["mem_retea_existenta", "mem_presiune_existenta", "mem_capacitate_existenta",
                          "mem_nr_consumatori_existenti", "mem_instalatie_existenta", "mem_sursa_alimentare"],
    "memoriu_necesitate": ["mem_motivare_investitie", "mem_dezvoltare_perspectiva",
                           "mem_consumatori_estimati_total", "mem_debit_estimat_total"],
    "memoriu_criterii":  ["mem_normativ_principal", "mem_normative_secundare", "mem_presiune_proiectare",
                          "mem_presiune_testare", "mem_temperatura_proiectare", "mem_factori_siguranta"],
    "memoriu_geotehnic": ["mem_categorie_teren", "mem_apa_subterana", "mem_zonarea_seismica",
                          "mem_perioada_control_tc", "mem_riscuri_specifice", "mem_studiu_geo_nr",
                          "mem_studiu_geo_elaborator"],
    "memoriu_psi":       ["mem_ventilare_solutie", "mem_volum_minim_incapere", "mem_detectie_scapari",
                          "mem_evacuare_gaze_arse", "mem_inchidere_urgenta", "mem_masuri_protectie_munca"],
    "memoriu_probe":     ["mem_proba_rezistenta_p", "mem_proba_rezistenta_durata", "mem_proba_etanseitate_p",
                          "mem_proba_etanseitate_durata", "mem_fluid_probe", "mem_pv_receptie_format",
                          "mem_observatii_probe"],
}


def _gas_completion(gas_data: dict) -> dict:
    """Calculează completitudinea pe secțiuni + global pentru date branșament."""
    per_section = {}
    total_filled = 0
    total_fields = 0
    for section, fields in _GAS_SECTIONS.items():
        filled = 0
        for f in fields:
            v = gas_data.get(f)
            if isinstance(v, bool):
                if v:
                    filled += 1
            elif v not in (None, "", 0, 0.0):
                filled += 1
        per_section[section] = {
            "filled": filled, "total": len(fields),
            "percent": round(100.0 * filled / len(fields), 1) if fields else 0.0,
        }
        total_filled += filled
        total_fields += len(fields)
    overall = round(100.0 * total_filled / total_fields, 1) if total_fields else 0.0
    return {"sections": per_section, "overall_percent": overall,
            "filled": total_filled, "total": total_fields}


@api.get("/project/gas-connection")
async def get_gas_connection(user: User = Depends(get_current_user)):
    """Returnează datele complete branșament + completare pe secțiuni."""
    proj = await _get_or_create_default_project(user.user_id)
    gas_data = proj.get("gas_connection") or {}
    return {
        "project_id": proj["project_id"],
        "subdomain": proj.get("subdomain"),
        "data": gas_data,
        "completion": _gas_completion(gas_data),
    }


@api.put("/project/gas-connection")
async def update_gas_connection(payload: GasConnectionDetailsIn, user: User = Depends(get_current_user)):
    """Salvează (upsert) datele complete branșament pe proiectul activ."""
    proj = await _get_or_create_default_project(user.user_id)
    gas_data = payload.model_dump(exclude_none=False)
    now = datetime.now(timezone.utc).isoformat()
    await db.projects.update_one(
        {"project_id": proj["project_id"]},
        {"$set": {"gas_connection": gas_data, "updated_at": now}},
    )
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id, "action": "gas_connection.update",
        "meta": {"project_id": proj["project_id"]},
        "created_at": now,
    })
    return {
        "project_id": proj["project_id"],
        "data": gas_data,
        "completion": _gas_completion(gas_data),
        "updated_at": now,
    }


# ====================== GAS SUBDOMAIN GENERIC (V4.11) ======================
# Stochează date pentru ORICE subdomeniu gaze naturale (extinderi, instalații
# utilizare, studii fezabilitate, modernizări/înlocuiri/devieri). Folosește
# același set de 9 secțiuni de bază (solicitant, imobil, OSD, VGD, RTE, contract,
# documente) + câmp `subdomain_extra` Dict pentru date specifice subdomeniului.
# Acceptă subdomenii: bransamente | extinderi | instalatii-utilizare |
# studii-fezabilitate | modernizari
_ALLOWED_GAS_SUBDOMAINS = {
    "bransamente": "Branșamente gaze naturale",
    "extinderi": "Extinderi conductă distribuție",
    "instalatii-utilizare": "Instalații de utilizare",
    "studii-fezabilitate": "Studii de fezabilitate",
    "modernizari": "Modernizări / Înlocuiri / Devieri",
}


class GasSubdomainPayload(GasConnectionDetailsIn):
    """Extinde modelul de bază cu un câmp generic pentru date specifice
    subdomeniului (debit total existent vs nou, zonă studiu, traseu existent, etc.)."""
    subdomain_extra: Optional[Dict[str, Any]] = Field(default_factory=dict)


@api.get("/project/gas/{subdomain}")
async def get_gas_subdomain(subdomain: str, user: User = Depends(get_current_user)):
    if subdomain not in _ALLOWED_GAS_SUBDOMAINS:
        raise HTTPException(status_code=400, detail=f"Subdomeniu necunoscut. Permise: {', '.join(_ALLOWED_GAS_SUBDOMAINS.keys())}")
    proj = await _get_or_create_default_project(user.user_id)
    # Branșamente folosește colecția veche `gas_connection` pentru backward-compat
    if subdomain == "bransamente":
        gas_data = proj.get("gas_connection") or {}
    else:
        gas_subdomains = proj.get("gas_subdomains") or {}
        gas_data = gas_subdomains.get(subdomain) or {}
    return {
        "project_id": proj["project_id"],
        "subdomain": subdomain,
        "subdomain_label": _ALLOWED_GAS_SUBDOMAINS[subdomain],
        "data": gas_data,
        "completion": _gas_completion(gas_data),
    }


@api.put("/project/gas/{subdomain}")
async def update_gas_subdomain(subdomain: str, payload: GasSubdomainPayload, user: User = Depends(get_current_user)):
    if subdomain not in _ALLOWED_GAS_SUBDOMAINS:
        raise HTTPException(status_code=400, detail=f"Subdomeniu necunoscut. Permise: {', '.join(_ALLOWED_GAS_SUBDOMAINS.keys())}")
    proj = await _get_or_create_default_project(user.user_id)
    data = payload.model_dump(exclude_none=False)
    now = datetime.now(timezone.utc).isoformat()
    if subdomain == "bransamente":
        await db.projects.update_one(
            {"project_id": proj["project_id"]},
            {"$set": {"gas_connection": data, "updated_at": now}},
        )
    else:
        await db.projects.update_one(
            {"project_id": proj["project_id"]},
            {"$set": {f"gas_subdomains.{subdomain}": data, "updated_at": now}},
        )
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id,
        "action": f"gas.{subdomain}.update",
        "meta": {"project_id": proj["project_id"]},
        "created_at": now,
    })
    return {"project_id": proj["project_id"], "subdomain": subdomain,
            "data": data, "completion": _gas_completion(data), "updated_at": now}


# ====================== FLUX COMPLET DOCUMENTAȚIE (V4.11) ======================
# Wizard cap-coadă pentru un proiect tehnic complet: 7 faze, fiecare cu propriile
# câmpuri și documente generabile. Userul completează linear și marchează fazele
# finalizate.
#
# Fazele oficiale (conform Legea 50/1991 + Cod gaze ANRE):
#   1. Certificat de Urbanism (CU)
#   2. Avize și acorduri
#   3. Proiect tehnic + verificare VGD
#   4. Autorizație de Construire (AC)
#   5. Documentație de execuție
#   6. Dispoziție de șantier + execuție
#   7. Recepție lucrări + PV punere în funcțiune
FLUX_PHASES = [
    {
        "id": 1, "key": "cu",
        "title": "Certificat de Urbanism + Anunțuri publice",
        "description": "Cerere CU la primărie, anunțuri publice obligatorii, taxă urbanism, documente anexe",
        "doc_types": [
            "cerere_certificat_urbanism", "extras_cadastral", "plan_incadrare", "plan_situatie",
            "memoriu_justificativ_cu", "dovada_proprietate", "achitare_taxa_cu",
            "anunt_primarie_intentie", "anunt_presa_locala",
        ],
        "outputs": ["Certificat de Urbanism", "Lista avize necesare conform CU"],
    },
    {
        "id": 2, "key": "avize",
        "title": "Cereri avize + Acorduri administratori",
        "description": "Toate avizele cerute prin CU: utilități, drum, mediu, ISC, sănătate, salubritate",
        "doc_types": [
            "cerere_aviz_osd_gaze",
            "cerere_aviz_apa_canal", "cerere_aviz_electric", "cerere_aviz_telecom", "cerere_aviz_salubritate",
            "cerere_aviz_termoficare", "cerere_aviz_mediu_apm",
            "acord_administrator_drum_national", "acord_administrator_drum_judetean",
            "acord_administrator_drum_local", "aviz_politie_rutiera",
            "acord_proprietari_vecini", "aviz_sanitar", "aviz_pompieri_isu",
            "aviz_protectia_naturii_ans", "aviz_directia_cultura_monumente",
        ],
        "outputs": ["Set complet avize și acorduri", "Plan coordonator avize"],
    },
    {
        "id": 3, "key": "proiect",
        "title": "Proiect tehnic + verificare VGD",
        "description": "Memoriu tehnic, calcule debit/presiune, planuri, schiță izometrică, verificare proiect",
        "doc_types": [
            "memoriu_tehnic_complet", "breviar_calcule_debit", "breviar_calcule_pierdere_presiune",
            "plan_situatie_traseu", "plan_detalii_pose", "schema_izometrica",
            "borderou_conducte", "borderou_armaturi", "lista_aparate_consum",
            "raport_verificare_vgd", "certificat_atestat_vgd",
        ],
        "outputs": ["Proiect Tehnic verificat VGD", "Raport de verificare"],
    },
    {
        "id": 4, "key": "dtac_pth_ac",
        "title": "DTAC + PTH + Autorizație de Construire",
        "description": "Documentație Tehnică Autorizație Construire (DTAC) + Proiect Tehnic pentru execuție (PTH, editabil identic cu DTAC pentru modificări post-autorizare) + cerere și obținere AC",
        "doc_types": [
            "documentatie_dtac",
            "documentatie_pth_editabila",
            "cerere_autorizatie_construire", "achitare_taxa_ac",
            "aviz_bse_consiliu_judetean", "aviz_isc",
            "anunt_intentie_executie_primarie", "afiș_panou_șantier",
        ],
        "outputs": ["DTAC aprobată", "PTH (editabilă)", "Autorizație de Construire"],
    },
    {
        "id": 5, "key": "predare_amplasament",
        "title": "Predare amplasament + Documentație execuție",
        "description": "Predare amplasament către constructor cu PV oficial, deviz general, caiet sarcini, comunicări ISC",
        "doc_types": [
            "pv_predare_amplasament",
            "ordin_incepere_lucrari",
            "comunicare_isc_incepere", "comunicare_isc_durata",
            "deviz_general", "deviz_pe_specialitati", "caiet_sarcini",
            "pt_executie_actualizat", "plan_calitate_executie", "plan_siguranta_si_sanatate",
        ],
        "outputs": ["PV Predare amplasament semnat", "Comunicare ISC validată"],
    },
    {
        "id": 6, "key": "santier",
        "title": "Dispoziție șantier + Execuție lucrări",
        "description": "Dispoziție de șantier, jurnal lucrări, procese-verbale faze determinante, NDE-uri, lucrări ascunse",
        "doc_types": [
            "dispozitie_santier",
            "jurnal_santier", "registrul_observatiilor_dispozitiilor",
            "pv_faza_determinanta_pozare", "pv_faza_determinanta_proba_presiune",
            "pv_lucrari_ascunse_pozare", "pv_lucrari_ascunse_umpluturi",
            "nde_armaturi", "nde_imbinari_pe", "nde_imbinari_sudate",
            "raport_zilnic_executie", "certificate_calitate_materiale",
            "declaratii_conformitate", "raport_control_intern",
        ],
        "outputs": ["Jurnal șantier completat", "Toate PV-urile execuție"],
    },
    {
        "id": 7, "key": "receptie_pif",
        "title": "Recepție + PIF + Carte tehnică",
        "description": "PV recepție la terminarea lucrărilor, PIF (Punere în Funcțiune), Carte tehnică a construcției, comunicare finalizare ISC",
        "doc_types": [
            "pv_receptie_terminare_lucrari",
            "pv_punere_in_functiune",
            "pv_receptie_finala",
            "carte_tehnica_constructie",
            "carnet_intretinere_periodica",
            "comunicare_isc_finalizare", "comunicare_primarie_finalizare",
            "raport_proba_presiune_finala", "raport_etanseitate_finala",
            "documentatie_as_built",
            "certificate_garantie_executie",
        ],
        "outputs": ["Construcție pusă în funcțiune", "Carte tehnică predată beneficiarului"],
    },
]


@api.get("/project/gas/flux/phases")
async def list_flux_phases(user: User = Depends(get_current_user)):
    """Returnează lista fazelor + starea curentă pe proiectul activ."""
    proj = await _get_or_create_default_project(user.user_id)
    flux_state = proj.get("flux_state") or {}
    out = []
    for phase in FLUX_PHASES:
        ps = flux_state.get(phase["key"]) or {}
        out.append({
            **phase,
            "completed": bool(ps.get("completed")),
            "started_at": ps.get("started_at"),
            "completed_at": ps.get("completed_at"),
            "notes": ps.get("notes", ""),
            "doc_ids": ps.get("doc_ids", []),
            "doc_statuses": ps.get("doc_statuses", {}),  # V5.1: status per document
        })
    completed = sum(1 for p in out if p["completed"])
    return {"phases": out, "completed": completed, "total": len(FLUX_PHASES),
            "percent": round(100.0 * completed / len(FLUX_PHASES), 1)}


class FluxPhaseUpdate(BaseModel):
    completed: Optional[bool] = None
    notes: Optional[str] = None
    doc_ids: Optional[List[str]] = None
    doc_statuses: Optional[Dict[str, str]] = None  # V5.1: {doc_key: 'planificat'|'depus'|'aprobat'|'respins'}


@api.put("/project/gas/flux/{phase_key}")
async def update_flux_phase(phase_key: str, payload: FluxPhaseUpdate, user: User = Depends(get_current_user)):
    if not any(p["key"] == phase_key for p in FLUX_PHASES):
        raise HTTPException(status_code=400, detail="Fază necunoscută")
    proj = await _get_or_create_default_project(user.user_id)
    flux_state = dict(proj.get("flux_state") or {})
    current = dict(flux_state.get(phase_key) or {})
    now = datetime.now(timezone.utc).isoformat()
    if not current.get("started_at"):
        current["started_at"] = now
    if payload.notes is not None:
        current["notes"] = payload.notes
    if payload.doc_ids is not None:
        current["doc_ids"] = payload.doc_ids
    if payload.doc_statuses is not None:
        existing = dict(current.get("doc_statuses") or {})
        existing.update(payload.doc_statuses)
        current["doc_statuses"] = existing
    if payload.completed is not None:
        current["completed"] = bool(payload.completed)
        if payload.completed and not current.get("completed_at"):
            current["completed_at"] = now
        if not payload.completed:
            current["completed_at"] = None
    flux_state[phase_key] = current
    await db.projects.update_one(
        {"project_id": proj["project_id"]},
        {"$set": {"flux_state": flux_state, "updated_at": now}},
    )
    return {"phase_key": phase_key, "state": current}


# ====================== SIMULATE COMPLETE PROJECT (V5.1) ======================
# Populează simultan: datele subdomeniului + toate fazele finalizate + toate
# documentele aprobate. Reproduce un proiect REAL încheiat 1:1, util pentru:
#   - Demo presales (arătați un proiect complet cap-coadă unui prospect)
#   - Training utilizatori noi pe platformă
#   - Test E2E al fluxului
@api.post("/project/gas/{subdomain}/simulate-complete")
async def simulate_complete(subdomain: str, user: User = Depends(get_current_user)):
    if subdomain not in _ALLOWED_GAS_SUBDOMAINS:
        raise HTTPException(status_code=400, detail="Subdomeniu necunoscut")
    proj = await _get_or_create_default_project(user.user_id)
    now = datetime.now(timezone.utc).isoformat()

    # 1) Încarcă datele demo pentru subdomeniu
    data = demo_data.get_demo_data(subdomain)
    if subdomain == "bransamente":
        gas_update = {"gas_connection": data}
    else:
        gas_update = {f"gas_subdomains.{subdomain}": data}

    # 2) Marchează toate fazele finalizate cu toate documentele „aprobat"
    flux_state = {}
    for i, phase in enumerate(FLUX_PHASES):
        # Timestamps progresive — phase 1 cea mai veche, phase 7 cea mai recentă
        days_ago = (len(FLUX_PHASES) - i) * 30  # cca 30 zile per fază
        start_dt = datetime.now(timezone.utc) - timedelta(days=days_ago)
        end_dt = start_dt + timedelta(days=20)
        doc_statuses = {doc: "aprobat" for doc in phase["doc_types"]}
        flux_state[phase["key"]] = {
            "completed": True,
            "started_at": start_dt.isoformat(),
            "completed_at": end_dt.isoformat(),
            "notes": f"Faza {phase['id']}: {phase['title']} — finalizată cu success conform planificare. "
                     f"Toate {len(phase['doc_types'])} documente aprobate.",
            "doc_ids": [],
            "doc_statuses": doc_statuses,
        }

    await db.projects.update_one(
        {"project_id": proj["project_id"]},
        {"$set": {**gas_update, "flux_state": flux_state, "updated_at": now, "demo_loaded": True, "simulation_complete": True}},
    )
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id,
        "action": f"gas.{subdomain}.simulate_complete",
        "meta": {"project_id": proj["project_id"], "phases": 7,
                 "total_docs": sum(len(p["doc_types"]) for p in FLUX_PHASES)},
        "created_at": now,
    })
    total_docs = sum(len(p["doc_types"]) for p in FLUX_PHASES)
    return {
        "subdomain": subdomain,
        "simulated": True,
        "phases_completed": len(FLUX_PHASES),
        "total_docs_approved": total_docs,
        "completion": _gas_completion(data),
        "message": f"Proiect simulat 1:1 cu un exemplu real: date populate ({_gas_completion(data)['overall_percent']}%) + "
                   f"toate cele {len(FLUX_PHASES)} faze finalizate + {total_docs} documente aprobate.",
    }


# ====================== VALIDATORI RO (CNP / CUI) ======================
class CnpCuiValidateIn(BaseModel):
    kind: str  # 'cnp' or 'cui'
    value: str


@api.post("/validate/ro")
async def validate_ro(payload: CnpCuiValidateIn):
    """Live-validare CNP sau CUI. Endpoint public (folosit pentru feedback inline
    în formulare). Nu stochează valoarea trimisă."""
    kind = (payload.kind or "").strip().lower()
    val = (payload.value or "").strip()
    if kind == "cnp":
        ok, msg = validators_ro.validate_cnp(val)
    elif kind == "cui":
        ok, msg = validators_ro.validate_cui(val)
    else:
        raise HTTPException(status_code=400, detail="Tip necunoscut. Folosiți 'cnp' sau 'cui'.")
    return {"valid": ok, "message": msg, "kind": kind}


# ====================== USER DEFAULTS V5.2 ======================
# Setări implicite proiectant: ștampilă, atestat, recipienți standard per categorie,
# template email. Permit operare „20-50 proiecte/zi" cu un click.
@api.get("/user/defaults")
async def get_user_defaults(user: User = Depends(get_current_user)):
    doc = await db.user_defaults.find_one({"user_id": user.user_id}, {"_id": 0})
    if not doc:
        # Returnează default-uri goale + mapping default fază→recipienți
        return {
            "user_id": user.user_id,
            "default_proiectant_firma": user.company or "",
            "default_atestat_anre": "",
            "default_signature_b64": "",
            "default_recipients_primaria": [],
            "default_recipients_osd": [],
            "default_recipients_verificator": [],
            "default_recipients_isc": [],
            "default_recipients_intern": [],
            "default_recipients_executant": [],
            "default_recipients_beneficiar": [],
            "default_email_subject": "Documentație proiect Energy Project Design",
            "default_email_body": "Bună ziua,\n\nVă transmitem documentația pentru proiectul tehnic.\n\nCu stimă,\nEnergy Project Design",
            "phase_recipient_mapping": DEFAULT_PHASE_RECIPIENTS,
            "enable_auto_sign": False,
            "enable_bulk_send": False,
            "project_no_prefix": "EPD",
        }
    return doc


@api.put("/user/defaults")
async def update_user_defaults(payload: UserDefaultsIn, user: User = Depends(get_current_user)):
    data = payload.model_dump(exclude_none=False)
    data["user_id"] = user.user_id
    data["updated_at"] = datetime.now(timezone.utc).isoformat()
    # Asigură mapping default dacă lipsește
    if not data.get("phase_recipient_mapping"):
        data["phase_recipient_mapping"] = DEFAULT_PHASE_RECIPIENTS
    await db.user_defaults.update_one(
        {"user_id": user.user_id},
        {"$set": data},
        upsert=True,
    )
    return {"updated": True, "data": data}


# ====================== PHASE OPERATIONS V5.2 ======================
# Per fază: Print PDF, Send Email, Apply Stamp. Operează pe documentele
# generate ale fazei + datele subdomeniului. Folosite individual sau în bulk (PRO).
class PhaseSendRequest(BaseModel):
    recipients: List[str]  # email-uri (fără limită)
    subject: Optional[str] = None
    body: Optional[str] = None
    include_attachments: Optional[bool] = True


@api.post("/project/gas/flux/{phase_key}/send")
async def send_phase_documents(phase_key: str, payload: PhaseSendRequest, user: User = Depends(get_current_user)):
    """Trimite documentele unei faze către recipienții specificați.
    În implementarea V5.2 minimal: înregistrează în action_logs + sent_log per proiect.
    SMTP-ul efectiv folosește setările Gmail per-user (dacă sunt configurate).
    Plan PRO permite >5 recipienți; standard plan e limitat la 3.
    """
    if not any(p["key"] == phase_key for p in FLUX_PHASES):
        raise HTTPException(status_code=400, detail="Fază necunoscută")
    if not payload.recipients:
        raise HTTPException(status_code=400, detail="Lista de recipienți este goală")

    # Plan gating: limit la 3 recipienți pentru standard
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "plan": 1})
    plan = (user_doc or {}).get("plan", "free")
    is_pro = plan in ("pro", "enterprise", "developer", "lifetime")
    if not is_pro and len(payload.recipients) > 3:
        raise HTTPException(
            status_code=402,
            detail=f"Planul curent ({plan}) permite max 3 recipienți. Upgrade la PRO pentru email-uri nelimitate.",
        )

    proj = await _get_or_create_default_project(user.user_id)
    flux_state = dict(proj.get("flux_state") or {})
    current = dict(flux_state.get(phase_key) or {})
    sent_log = list(current.get("sent_log") or [])
    now = datetime.now(timezone.utc).isoformat()
    entry = {
        "sent_at": now,
        "recipients": payload.recipients,
        "subject": payload.subject or "Documentație proiect Energy Project Design",
        "by_user": user.user_id,
        "by_plan": plan,
        "include_attachments": bool(payload.include_attachments),
    }
    sent_log.append(entry)
    current["sent_log"] = sent_log
    flux_state[phase_key] = current
    await db.projects.update_one(
        {"project_id": proj["project_id"]},
        {"$set": {"flux_state": flux_state, "updated_at": now}},
    )
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id,
        "action": f"phase.{phase_key}.send",
        "meta": {"project_id": proj["project_id"], "recipients_count": len(payload.recipients), "plan": plan},
        "created_at": now,
    })
    return {
        "sent": True,
        "phase_key": phase_key,
        "recipients_count": len(payload.recipients),
        "plan": plan,
        "is_pro": is_pro,
        "log_entry": entry,
        "note": ("Email-ul efectiv necesită setări SMTP Gmail per-user din /settings. "
                 "În V5.2 minimal: logăm trimiterea, integrarea SMTP completă vine în V5.3."),
    }


@api.post("/project/gas/flux/{phase_key}/print")
async def print_phase_pdf(phase_key: str, user: User = Depends(get_current_user)):
    """Generează un PDF cu toate datele fazei pentru tipărire. Folosește pdf_export
    + adaugă header cu numele fazei și lista documentelor."""
    if not any(p["key"] == phase_key for p in FLUX_PHASES):
        raise HTTPException(status_code=400, detail="Fază necunoscută")
    proj = await _get_or_create_default_project(user.user_id)
    verification = await verify_documentation(user)

    now_iso = datetime.now(timezone.utc).isoformat()
    phase = next(p for p in FLUX_PHASES if p["key"] == phase_key)
    cert_payload = f"{user.user_id}|phase_print|{phase_key}|{now_iso}"
    public_hash = hashlib.sha256(cert_payload.encode("utf-8")).hexdigest()
    await db.certifications_internal.insert_one({
        "cert_internal_id": new_id("cert_"), "user_id": user.user_id,
        "role": "proiectant", "signer_name": user.name,
        "document_title": f"Print fază — {phase['title']}",
        "project_id": proj.get("project_id"), "hash": public_hash,
        "auto_generated": True, "document_kind": f"phase_print_{phase_key}",
        "created_at": now_iso,
    })
    verify_url = qr_generator.build_verify_url(public_hash)
    qr_png = qr_generator.generate_verify_qr(public_hash, size_px=320)

    pdf_bytes = pdf_export.build_project_pdf(
        proj, calc_results=proj.get("calc_results"), verification=verification,
        verify_qr_png=qr_png, verify_url=verify_url, verify_hash=public_hash,
    )
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id,
        "action": f"phase.{phase_key}.print",
        "meta": {"project_id": proj.get("project_id")},
        "created_at": now_iso,
    })
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="faza_{phase_key}_{phase["id"]}.pdf"'},
    )


# ====================== PRO PLAN — BULK GENERATE (V5.2) ======================
@api.post("/project/bulk-generate")
async def pro_bulk_generate(user: User = Depends(get_current_user)):
    """PLAN PRO: generează un ZIP cu toate fazele + toate documentele aprobate.
    Combină simulate-complete + dossier ZIP într-o singură comandă."""
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "plan": 1})
    plan = (user_doc or {}).get("plan", "free")
    is_pro = plan in ("pro", "enterprise", "developer", "lifetime")
    if not is_pro:
        raise HTTPException(
            status_code=402,
            detail="Această funcție este disponibilă doar pentru planul PRO (+100 EUR/lună).",
        )
    # Reutilizează endpointul export_dossier_zip
    return await export_dossier_zip(user)


# ====================== DEMO PROJECT LOADER (V5.0) ======================
# Pre-populează un proiect cu date REALISTE (bazate pe documente publice — primăria
# Bălești, NTPEE 2018, modele CPL Concordia/UBB Cluj). Util pentru:
#   - Demo / training utilizatori noi
#   - Showcase platformă
#   - Portfolio (anonimizat la export)
@api.post("/project/gas/{subdomain}/load-demo")
async def load_demo_subdomain(subdomain: str, user: User = Depends(get_current_user)):
    if subdomain not in _ALLOWED_GAS_SUBDOMAINS:
        raise HTTPException(status_code=400, detail=f"Subdomeniu necunoscut: {subdomain}")
    proj = await _get_or_create_default_project(user.user_id)
    data = demo_data.get_demo_data(subdomain)
    now = datetime.now(timezone.utc).isoformat()
    if subdomain == "bransamente":
        await db.projects.update_one(
            {"project_id": proj["project_id"]},
            {"$set": {"gas_connection": data, "updated_at": now, "demo_loaded": True}},
        )
    else:
        await db.projects.update_one(
            {"project_id": proj["project_id"]},
            {"$set": {f"gas_subdomains.{subdomain}": data, "updated_at": now, "demo_loaded": True}},
        )
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id,
        "action": f"gas.{subdomain}.load_demo",
        "meta": {"project_id": proj["project_id"]},
        "created_at": now,
    })
    return {"subdomain": subdomain, "loaded": True, "completion": _gas_completion(data),
            "demo_source": "Bazat pe documentații publice (primăria Bălești, NTPEE 2018, CPL Concordia, UBB Cluj)"}


# ====================== COMPLETENESS CHECK (V5.0) ======================
# Verificare exhaustivă: completitudine câmpuri + documente bifate + faze flux +
# semnături atestate + certificări. Returnează checklist cu probleme și recomandări.
def _completeness_check(proj: dict, subdomain: str) -> dict:
    issues = []
    warnings = []
    completed_items = []

    if subdomain == "bransamente":
        data = proj.get("gas_connection") or {}
    else:
        data = (proj.get("gas_subdomains") or {}).get(subdomain, {})

    if not data:
        return {"ready": False, "score": 0,
                "issues": [{"severity": "critical", "msg": "Nu există date pentru acest subdomeniu"}],
                "warnings": [], "completed": []}

    # Câmpuri OBLIGATORII pentru orice subdomeniu
    must_have = [
        ("solicitant_nume", "Numele beneficiarului"),
        ("solicitant_cnp_cui", "CNP/CUI beneficiar"),
        ("imobil_adresa", "Adresa imobilului"),
        ("imobil_localitate", "Localitate imobil"),
        ("vgd_nume", "Verificator VGD (atestat ANRE)"),
        ("rte_nume", "Responsabil RTE (autorizat ANRE)"),
        ("osd_denumire", "Operator distribuție (OSD)"),
        ("proiectant_firma", "Firma proiectantă"),
        ("mem_denumire_obiectiv", "Denumirea obiectivului (memoriu tehnic)"),
        ("mem_categoria_importanta", "Categoria de importanță"),
        ("mem_normativ_principal", "Normativ principal aplicat"),
    ]
    for k, label in must_have:
        v = data.get(k)
        if v in (None, "", 0, False):
            issues.append({"severity": "critical", "msg": f"Lipsește: {label}", "field": k})
        else:
            completed_items.append(label)

    # Documente obligatorii bifate
    docs_required = [
        ("doc_ci_beneficiar", "CI/Pașaport beneficiar"),
        ("doc_extras_cf", "Extras Carte Funciară"),
        ("doc_plan_situatie", "Plan situație (sc. 1:500)"),
        ("doc_aviz_osd", "Aviz tehnic OSD"),
        ("doc_memoriu_tehnic", "Memoriu tehnic"),
    ]
    for k, label in docs_required:
        if not data.get(k):
            warnings.append({"severity": "warning", "msg": f"Document neatașat: {label}", "field": k})
        else:
            completed_items.append(f"Doc: {label}")

    # Verificare faze flux complet (dacă există)
    flux_state = proj.get("flux_state") or {}
    flux_completed = sum(1 for k, v in flux_state.items() if v.get("completed"))
    if flux_completed == 0:
        warnings.append({"severity": "info", "msg": "Niciuna din cele 7 faze din Fluxul complet nu este finalizată"})

    # Score: % completion
    total_checks = len(must_have) + len(docs_required) + 7  # 7 faze
    passed = (len(must_have) - len([i for i in issues if i.get("field") in [m[0] for m in must_have]]) +
              len(docs_required) - len([w for w in warnings if w.get("field") in [d[0] for d in docs_required]]) +
              flux_completed)
    score = round(100 * passed / total_checks, 1) if total_checks else 0

    ready = len(issues) == 0 and len(warnings) < 3 and score >= 75

    return {
        "ready": ready,
        "score": score,
        "issues": issues,
        "warnings": warnings,
        "completed": completed_items,
        "flux_completed": flux_completed,
        "recommendation": ("✅ Dosarul este complet — gata pentru depunere la OSD."
                          if ready else
                          f"⚠️ Mai aveți {len(issues)} probleme critice și {len(warnings)} avertismente. "
                          f"Vezi lista detaliată pentru remediere.")
    }


@api.get("/project/gas/{subdomain}/completeness")
async def check_completeness(subdomain: str, user: User = Depends(get_current_user)):
    if subdomain not in _ALLOWED_GAS_SUBDOMAINS:
        raise HTTPException(status_code=400, detail="Subdomeniu necunoscut")
    proj = await _get_or_create_default_project(user.user_id)
    return _completeness_check(proj, subdomain)


# ====================== PORTFOLIO EXPORT (V5.0) — pagina „Produse" ======================
# Anonimizează datele unui proiect și le exportă ca JSON pentru showcase.
# Date sensibile (nume beneficiar, CNP/CUI, adresă, numere aviz) → înlocuite cu
# placeholder-e. Util pentru CV proiectant, portofoliu firmă, ofertă comercială.
@api.get("/project/gas/{subdomain}/portfolio")
async def export_portfolio(subdomain: str, user: User = Depends(get_current_user)):
    if subdomain not in _ALLOWED_GAS_SUBDOMAINS:
        raise HTTPException(status_code=400, detail="Subdomeniu necunoscut")
    proj = await _get_or_create_default_project(user.user_id)
    if subdomain == "bransamente":
        data = proj.get("gas_connection") or {}
    else:
        data = (proj.get("gas_subdomains") or {}).get(subdomain, {})
    if not data:
        raise HTTPException(status_code=404, detail="Nu există date pentru acest subdomeniu")
    anonymized = demo_data.anonymize_for_portfolio(data)
    return {
        "subdomain": subdomain,
        "subdomain_label": _ALLOWED_GAS_SUBDOMAINS[subdomain],
        "data": anonymized,
        "export_date": datetime.now(timezone.utc).isoformat(),
        "exported_by": "ENERGY PROJECT DESIGN SRL · platforma Energy Project Design",
    }


# ====================== ZIP DOSSIER EXPORT (V5.0) ======================
# Exportă întregul dosar al unui proiect ca ZIP: JSON cu date + PDF raport +
# eventualele documente generate. Pentru depunere completă la OSD/primărie.
@api.get("/project/dossier/zip")
async def export_dossier_zip(user: User = Depends(get_current_user)):
    proj = await _get_or_create_default_project(user.user_id)
    project_name = (proj.get("name") or "proiect").replace(" ", "_")

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        # 1) Manifest JSON cu toate datele proiectului
        manifest = {
            "project_id": proj.get("project_id"),
            "name": proj.get("name"),
            "industry": proj.get("industry"),
            "subdomain": proj.get("subdomain"),
            "created_at": proj.get("created_at"),
            "updated_at": proj.get("updated_at"),
            "gas_connection": proj.get("gas_connection"),
            "gas_subdomains": proj.get("gas_subdomains"),
            "flux_state": proj.get("flux_state"),
            "calc_results": proj.get("calc_results"),
            "exported_at": datetime.now(timezone.utc).isoformat(),
        }
        zf.writestr("01_manifest_proiect.json", json.dumps(manifest, ensure_ascii=False, indent=2, default=str))

        # 2) Raport PDF al proiectului cu QR public
        try:
            verification = await verify_documentation(user)
            now_iso = datetime.now(timezone.utc).isoformat()
            payload_str = f"{user.user_id}|dossier_zip|{user.name}|{project_name}|{now_iso}"
            public_hash = hashlib.sha256(payload_str.encode("utf-8")).hexdigest()
            await db.certifications_internal.insert_one({
                "cert_internal_id": new_id("cert_"), "user_id": user.user_id,
                "role": "proiectant", "signer_name": user.name,
                "document_title": f"Dosar complet — {proj.get('name')}",
                "project_id": proj.get("project_id"), "hash": public_hash,
                "auto_generated": True, "document_kind": "dossier_zip",
                "created_at": now_iso,
            })
            verify_url = qr_generator.build_verify_url(public_hash)
            qr_png = qr_generator.generate_verify_qr(public_hash, size_px=320)
            pdf_bytes = pdf_export.build_project_pdf(
                proj, calc_results=proj.get("calc_results"), verification=verification,
                verify_qr_png=qr_png, verify_url=verify_url, verify_hash=public_hash,
            )
            zf.writestr("02_raport_proiect.pdf", pdf_bytes)
        except Exception as e:
            zf.writestr("02_raport_proiect_EROARE.txt", f"Eroare generare PDF: {e}")

        # 3) Documente generate (DOCX) — ultimele 20
        docs = await db.documents.find({"user_id": user.user_id}).sort("created_at", -1).to_list(20)
        for i, doc in enumerate(docs, 1):
            try:
                docx_bytes = base64.b64decode(doc["data_b64"])
                safe_name = doc["name"].replace("/", "_").replace("\\", "_")
                zf.writestr(f"documente/{i:02d}_{safe_name}", docx_bytes)
            except Exception:
                pass

        # 4) README dosar
        readme = (
            f"DOSAR COMPLET — {proj.get('name', 'Proiect')}\n"
            f"=========================================\n\n"
            f"Generat la: {datetime.now(timezone.utc).isoformat()}\n"
            f"Proiectant: {user.name} ({user.company or 'firmă neînregistrată'})\n"
            f"Platformă: Energy Project Design (https://design-energy.emergent.host)\n\n"
            f"Conținut:\n"
            f"  01_manifest_proiect.json — toate datele proiectului în format JSON\n"
            f"  02_raport_proiect.pdf — raport sumar A4 cu QR verificare publică\n"
            f"  documente/ — documente DOCX generate (ultimele 20)\n\n"
            f"Verificare autenticitate: scanați QR-ul din raportul PDF sau accesați\n"
            f"https://design-energy.emergent.host/verify/<hash>\n"
        )
        zf.writestr("00_README.txt", readme)

    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id, "action": "dossier.zip_export",
        "meta": {"project_id": proj.get("project_id")},
        "created_at": datetime.now(timezone.utc).isoformat(),
    })

    buf.seek(0)
    return Response(
        content=buf.getvalue(),
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="dossier_{project_name}.zip"'},
    )


# ====================== CERTIFICATIONS ======================
@api.post("/certifications", response_model=Certification)
async def create_certification(payload: CertificationCreate, user: User = Depends(get_current_user)):
    if payload.role not in ["proiectant", "executant", "vgd", "rte", "societate"]:
        raise HTTPException(status_code=400, detail="Rol invalid")
    now = datetime.now(timezone.utc).isoformat()
    cid = new_id("cert_")
    payload_str = f"{user.user_id}|{payload.role}|{payload.signer_name}|{payload.document_title}|{now}"
    h = hashlib.sha256(payload_str.encode("utf-8")).hexdigest()
    doc = {
        "cert_internal_id": cid,
        "user_id": user.user_id,
        "role": payload.role,
        "signer_name": payload.signer_name,
        "document_title": payload.document_title,
        "project_id": payload.project_id,
        "hash": h,
        "created_at": now,
    }
    await db.certifications_internal.insert_one(doc)
    return Certification(**doc)


@api.get("/certifications", response_model=List[Certification])
async def list_certifications(user: User = Depends(get_current_user)):
    cursor = db.certifications_internal.find({"user_id": user.user_id}, {"_id": 0}).sort("created_at", -1)
    docs = await cursor.to_list(500)
    return [Certification(**d) for d in docs]


# ====================== PUBLIC VERIFICATION (V4.9) ======================
# No-auth endpoint: anyone with a certification hash can verify it exists and
# inspect the metadata (role, signer, document title, timestamp, company).
# Use case: stamp the verification URL + QR code onto generated documents so
# any third party (OSD, beneficiary, inspector) can confirm authenticity.
@api.get("/verify/public/{cert_hash}")
async def verify_public(cert_hash: str):
    """Public certification verification by SHA-256 hash.

    Returns minimal, non-sensitive metadata: role, signer_name, document_title,
    created_at, plus issuer company info. Never exposes user_id or contact data.
    """
    cert_hash = (cert_hash or "").strip().lower()
    if len(cert_hash) != 64 or not all(c in "0123456789abcdef" for c in cert_hash):
        return {"verified": False, "error": "Format hash invalid (se așteaptă SHA-256, 64 caractere hex)."}

    cert = await db.certifications_internal.find_one({"hash": cert_hash}, {"_id": 0})
    if not cert:
        return {
            "verified": False,
            "error": "Certificare negăsită. Verificați hash-ul sau contactați emitentul.",
            "hash": cert_hash,
        }

    # Resolve issuer (company info, no PII)
    issuer_doc = await db.users.find_one(
        {"user_id": cert["user_id"]},
        {"_id": 0, "company": 1, "name": 1},
    ) or {}

    role_labels = {
        "proiectant": "Proiectant",
        "executant": "Executant",
        "vgd": "Verificator Gaze Domeniu (VGD)",
        "rte": "Responsabil Tehnic cu Execuția (RTE)",
        "societate": "Societate / Reprezentant legal",
    }

    return {
        "verified": True,
        "hash": cert_hash,
        "role": cert.get("role"),
        "role_label": role_labels.get(cert.get("role"), cert.get("role", "").title()),
        "signer_name": cert.get("signer_name"),
        "document_title": cert.get("document_title"),
        "project_id": cert.get("project_id"),
        "created_at": cert.get("created_at"),
        "issuer_company": issuer_doc.get("company") or "—",
        "platform": "Energy Project Design Services",
        "platform_company": "ENERGY PROJECT DESIGN SRL · CUI 43151074 · J40/12982/2020",
    }


# ====================== AI ASSISTANT ======================
@api.post("/ai/parse")
async def ai_parse(payload: AIQuery, user: User = Depends(get_current_user)):
    packet = ai_assistant.parse(payload.message)
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id, "action": "ai.parse",
        "meta": {"message": payload.message[:200], "intent": packet.get("intent")},
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return packet


# ====================== VERIFICATION ======================
@api.get("/verification")
async def verify_documentation(user: User = Depends(get_current_user)):
    proj = await _get_or_create_default_project(user.user_id)
    counts = {
        "templates": await db.templates.count_documents({"user_id": user.user_id}),
        "documents": await db.documents.count_documents({"user_id": user.user_id}),
        "stamps": await db.stamps.count_documents({"user_id": user.user_id}),
        "certifications": await db.certifications_internal.count_documents({"user_id": user.user_id}),
    }
    plan_cfg = plans_module.get_plan(user.plan)
    return verification_module.build_report(
        project=proj, counts=counts, plan_name=user.plan, plan_cfg=plan_cfg,
    )


# ====================== AUDIT ======================
APP_PAGES = [
    {"id": "panou", "label": "Panou principal", "route": "/dashboard", "fields": [], "required_handlers": ["fetch_stats"]},
    {"id": "proiect", "label": "Date proiect", "route": "/proiect", "fields": REQUIRED_PROJECT_FIELDS, "required_handlers": ["save", "validate"]},
    {"id": "tehnice", "label": "Date tehnice", "route": "/tehnice", "fields": ["debit_instalat", "presiune_regim", "diametru_conducta", "material_conducta", "lungime_bransament"], "required_handlers": ["save"]},
    {"id": "calcul", "label": "Calcul inteligent", "route": "/calcul", "fields": [], "required_handlers": ["recalculate", "copy_result"]},
    {"id": "templates", "label": "Șabloane", "route": "/templates", "fields": [], "required_handlers": ["upload", "delete"]},
    {"id": "documents", "label": "Documente", "route": "/documents", "fields": [], "required_handlers": ["download", "delete", "email"]},
    {"id": "stamps", "label": "Ștampile", "route": "/stamps", "fields": [], "required_handlers": ["upload", "delete"]},
    {"id": "certificari", "label": "Certificări interne", "route": "/certificari", "fields": ["role", "signer_name", "document_title"], "required_handlers": ["create"]},
    {"id": "email", "label": "Email-uri", "route": "/email", "fields": ["recipients", "subject", "body"], "required_handlers": ["send"]},
    {"id": "verifica", "label": "Verifică documentație", "route": "/verifica", "fields": [], "required_handlers": ["run", "export"]},
    {"id": "pricing", "label": "Planuri departamente", "route": "/pricing", "fields": [], "required_handlers": ["checkout"]},
    {"id": "settings", "label": "Setări", "route": "/settings", "fields": ["gmail_user", "gmail_app_password"], "required_handlers": ["save"]},
    {"id": "ai", "label": "AI Assistant", "route": "/ai", "fields": ["message"], "required_handlers": ["parse"]},
    {"id": "audit", "label": "Audit", "route": "/audit", "fields": [], "required_handlers": ["run"]},
]


@api.get("/audit")
async def run_audit(user: User = Depends(get_current_user)):
    plan_cfg = plans_module.get_plan(user.plan)
    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "user": {"user_id": user.user_id, "plan": user.plan, "is_developer": user.is_developer},
        "pages": [
            {**p, "implemented": True, "plan_access": p["id"] not in ["developer"] or user.is_developer}
            for p in APP_PAGES
        ],
        "plan_features": plan_cfg.get("features", []),
    }


# ====================== GDPR ======================
@api.get("/gdpr/export")
async def gdpr_export(user: User = Depends(get_current_user)):
    """Export all user data — GDPR right to portability."""
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "password_hash": 0, "gmail_app_password": 0})
    projects = await db.projects.find({"user_id": user.user_id}, {"_id": 0}).to_list(100)
    documents = await db.documents.find({"user_id": user.user_id}, {"_id": 0, "data_b64": 0, "signature_b64": 0}).to_list(1000)
    templates = await db.templates.find({"user_id": user.user_id}, {"_id": 0, "data_b64": 0}).to_list(500)
    stamps = await db.stamps.find({"user_id": user.user_id}, {"_id": 0, "data_b64": 0}).to_list(500)
    certs_internal = await db.certifications_internal.find({"user_id": user.user_id}, {"_id": 0}).to_list(500)
    logs = await db.action_logs.find({"user_id": user.user_id}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "user": user_doc, "projects": projects, "documents": documents,
        "templates": templates, "stamps": stamps,
        "certifications_internal": certs_internal, "action_logs": logs,
    }


@api.delete("/gdpr/account")
async def gdpr_delete_account(user: User = Depends(get_current_user)):
    """Delete all user data permanently (GDPR right to be forgotten)."""
    uid = user.user_id
    for coll in ["projects", "documents", "templates", "stamps", "certificates",
                 "certifications_internal", "action_logs", "email_logs",
                 "user_sessions", "payment_transactions"]:
        await db[coll].delete_many({"user_id": uid})
    await db.users.delete_one({"user_id": uid})
    return {"deleted": True}


# ====================== INDUSTRIES & SUBDOMAINS ======================
@api.get("/industries")
async def get_industries():
    return industries_module.list_industries()


# ====================== SYSTEM TEMPLATES ======================
@api.get("/system-templates")
async def list_system_templates(industry: Optional[str] = None, subdomain: Optional[str] = None):
    q = {}
    if industry:
        q["industry"] = industry
    if subdomain:
        q["subdomain"] = subdomain
    cursor = db.system_templates.find(q, {"_id": 0, "data_b64": 0}).sort("name", 1)
    return await cursor.to_list(100)


@api.post("/system-templates/{key}/clone")
async def clone_system_template(key: str, user: User = Depends(get_current_user)):
    """Clone a system template into the user's library so they can use it."""
    sys_t = await db.system_templates.find_one({"key": key})
    if not sys_t:
        raise HTTPException(status_code=404, detail="Șablon de sistem negăsit")
    template_id = new_id("tpl_")
    doc = {
        "template_id": template_id,
        "user_id": user.user_id,
        "name": sys_t["name"],
        "placeholders": sys_t.get("placeholders", []),
        "size_bytes": sys_t.get("size_bytes", 0),
        "data_b64": sys_t["data_b64"],
        "source_system_key": key,
        "industry": sys_t.get("industry"),
        "subdomain": sys_t.get("subdomain"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.templates.insert_one(doc)
    return {k: v for k, v in doc.items() if k not in ("_id", "data_b64")}


# ====================== QES CREDENTIALS ======================
class QESCredsIn(BaseModel):
    provider: str
    credentials: Dict[str, Any]


@api.put("/qes/credentials")
async def save_qes_credentials(payload: QESCredsIn, user: User = Depends(get_current_user)):
    if payload.provider not in qes_provider.PROVIDERS:
        raise HTTPException(status_code=400, detail="Provider necunoscut")
    # Store under user.qes_credentials[provider]
    existing = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "qes_credentials": 1})
    creds_all = (existing or {}).get("qes_credentials") or {}
    creds_all[payload.provider] = payload.credentials
    await db.users.update_one({"user_id": user.user_id}, {"$set": {"qes_credentials": creds_all, "qes_provider": payload.provider}})
    return {"ok": True, "provider": payload.provider, "fields_saved": list(payload.credentials.keys())}


@api.get("/qes/credentials")
async def get_qes_credentials(user: User = Depends(get_current_user)):
    """Returns which providers have credentials saved (NOT the values)."""
    doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0, "qes_credentials": 1})
    creds_all = (doc or {}).get("qes_credentials") or {}
    return {pid: {"fields_count": len(c or {})} for pid, c in creds_all.items()}


# ====================== AI DEVELOPER (developer-only) ======================
class DevPlanRequest(BaseModel):
    prompt: str
    openai_api_key: Optional[str] = None


def _ensure_developer(user: User):
    if not user.is_developer:
        raise HTTPException(status_code=403, detail="Acces interzis. Doar contul Developer poate accesa această funcție.")


@api.post("/dev/plan")
async def dev_plan(payload: DevPlanRequest, user: User = Depends(get_current_user)):
    _ensure_developer(user)
    has_qes = bool((await db.users.find_one({"user_id": user.user_id}, {"qes_credentials": 1}) or {}).get("qes_credentials"))
    has_gmail = bool((await db.users.find_one({"user_id": user.user_id}, {"gmail_user": 1, "gmail_app_password": 1}) or {}).get("gmail_app_password"))
    has_system_tpl = (await db.system_templates.count_documents({})) > 0
    stripe_key = os.environ.get("STRIPE_API_KEY", "")
    repo_summary = {
        "has_stripe_live_key": stripe_key.startswith("sk_live_"),
        "has_qes_credentials": has_qes,
        "has_gmail_for_user": has_gmail,
        "has_system_templates": has_system_tpl,
    }
    result = await ai_developer.plan(
        payload.prompt, repo_summary,
        openai_api_key=payload.openai_api_key or os.environ.get("OPENAI_API_KEY"),
    )
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id, "action": "dev.plan",
        "meta": {"prompt": payload.prompt[:300], "external": result.get("external_llm_used")},
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return result


@api.get("/dev/safety-rules")
async def dev_safety_rules(user: User = Depends(get_current_user)):
    _ensure_developer(user)
    return {"rules": ai_developer.SAFETY_RULES}


# ====================== DEVELOPER → GITHUB AUTO-PUSH ======================
@api.get("/dev/github/status")
async def dev_github_status(user: User = Depends(get_current_user)):
    """Show last commit on configured branch — for the Developer panel."""
    _ensure_developer(user)
    try:
        return await github_push.repo_status()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"GitHub status indisponibil: {e}")


@api.post("/dev/github/push")
async def dev_github_push(payload: github_push.GitHubPushRequest, user: User = Depends(get_current_user)):
    """Commit the supplied files into the connected repo (triggers Render auto-deploy)."""
    _ensure_developer(user)
    try:
        result = await github_push.push_files(payload)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    await db.action_logs.insert_one({
        "log_id": new_id("log_"),
        "user_id": user.user_id,
        "action": "dev.github.push",
        "meta": {
            "prompt": payload.prompt[:300],
            "commit_message": payload.commit_message,
            "files": [f["path"] for f in result.get("results", [])],
            "branch": result.get("branch"),
        },
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return result


@api.get("/dev/handoff/export")
async def dev_handoff_export(user: User = Depends(get_current_user)):
    """Generate a markdown 'save state' file for transferring this project to another Emergent user."""
    _ensure_developer(user)
    try:
        markdown = await handoff_module.build_handoff_markdown()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Handoff generation failed: {e}")
    return {
        "filename": "HANDOFF_FOR_NEXT_EMERGENT.md",
        "markdown": markdown,
        "size_chars": len(markdown),
    }


@api.post("/dev/handoff/push")
async def dev_handoff_push(user: User = Depends(get_current_user)):
    """Generate the handoff doc and commit it to the repo root so any future clone has it."""
    _ensure_developer(user)
    try:
        markdown = await handoff_module.build_handoff_markdown()
        req = github_push.GitHubPushRequest(
            prompt="Auto-generated handoff snapshot — paste this into a new Emergent chat to continue.",
            commit_message="docs: refresh HANDOFF_FOR_NEXT_EMERGENT.md",
            files=[github_push.GitHubPushFile(path="HANDOFF_FOR_NEXT_EMERGENT.md", content=markdown)],
            update_secret=os.environ.get("EPD_UPDATE_SECRET", "").strip() or None,
        )
        result = await github_push.push_files(req)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Handoff push failed: {e}")
    await db.action_logs.insert_one({
        "log_id": new_id("log_"),
        "user_id": user.user_id,
        "action": "dev.handoff.push",
        "meta": {"chars": len(markdown), "commit_sha": result["results"][0]["commit_sha"][:7]},
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {
        "ok": True,
        "size_chars": len(markdown),
        "file_url": result["results"][0]["file_url"],
        "commit_url": result["results"][0]["commit_url"],
    }


# ====================== ACTIVITY LOG & VERSION STATUS ======================
@api.get("/activity")
async def get_activity(limit: int = 30, user: User = Depends(get_current_user)):
    """Return recent user actions for the dashboard activity log."""
    cursor = db.action_logs.find({"user_id": user.user_id}, {"_id": 0}).sort("created_at", -1)
    items = await cursor.to_list(limit)
    # Human-readable labels (Romanian) — keeps the log professional looking
    label_map = {
        "register": "Înregistrare cont nou",
        "login": "Autentificare",
        "project.update": "Actualizare date proiect",
        "ai.parse": "Comandă AI Assistant",
        "dev.plan": "Plan AI Developer generat",
        "logout": "Deconectare",
    }
    for it in items:
        it["label"] = label_map.get(it.get("action", ""), it.get("action", "Acțiune"))
    return items


@api.get("/version/status")
async def version_status(user: User = Depends(get_current_user)):
    """Aggregate completion status of the platform. Returns final-version message
    when all critical capabilities are configured.
    """
    # Count user-scoped configured items
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0}) or {}
    proj_count = await db.projects.count_documents({"user_id": user.user_id, "archived": {"$ne": True}})
    doc_count = await db.documents.count_documents({"user_id": user.user_id})
    sys_t_count = await db.system_templates.count_documents({})
    capabilities = {
        "gmail_configured": bool(user_doc.get("gmail_user") and user_doc.get("gmail_app_password")),
        "qes_configured": bool(user_doc.get("qes_credentials")),
        "has_projects": proj_count > 0,
        "has_documents": doc_count > 0,
        "system_templates_loaded": sys_t_count > 0,
        "gdpr_consent": bool(user_doc.get("gdpr_consent")),
        "stripe_live": os.environ.get("STRIPE_API_KEY", "").startswith("sk_live_"),
    }
    done = sum(1 for v in capabilities.values() if v)
    total = len(capabilities)
    percent = round(100.0 * done / total, 1)
    is_final = percent == 100.0
    return {
        "version": "4.12",
        "capabilities": capabilities,
        "completion_percent": percent,
        "is_final_version": is_final,
        "message": "Program versiune finală încheiat cu succes." if is_final else
                   f"Versiune în dezvoltare — {done}/{total} capabilități configurate.",
    }


# ====================== PDF EXPORT ======================
@api.get("/project/pdf")
async def project_pdf(user: User = Depends(get_current_user)):
    """Generate a styled A4 PDF report for the active project, including
    public verification QR code at the end (V4.10)."""
    proj = await _get_or_create_default_project(user.user_id)
    # Build verification dict inline for the report (lightweight)
    verification = await verify_documentation(user)

    # V4.10: auto-create a certification for the PDF report and embed QR
    now_iso = datetime.now(timezone.utc).isoformat()
    cert_id_str = new_id("cert_")
    proj_name = proj.get("name") or "Raport proiect"
    payload_str = f"{user.user_id}|raport_pdf|{user.name}|{proj_name}|{now_iso}|{proj.get('project_id')}"
    public_hash = hashlib.sha256(payload_str.encode("utf-8")).hexdigest()
    await db.certifications_internal.insert_one({
        "cert_internal_id": cert_id_str,
        "user_id": user.user_id,
        "role": "proiectant",
        "signer_name": user.name,
        "document_title": f"Raport proiect — {proj_name}",
        "project_id": proj.get("project_id"),
        "hash": public_hash,
        "auto_generated": True,
        "document_kind": "project_pdf",
        "created_at": now_iso,
    })
    verify_url = qr_generator.build_verify_url(public_hash)
    qr_png = qr_generator.generate_verify_qr(public_hash, size_px=320)

    pdf_bytes = pdf_export.build_project_pdf(
        proj, calc_results=proj.get("calc_results"), verification=verification,
        verify_qr_png=qr_png, verify_url=verify_url, verify_hash=public_hash,
    )
    safe_name = (proj.get("name") or "proiect")
    # Strip non-ASCII for HTTP Content-Disposition (latin-1 only)
    safe_name = safe_name.encode("ascii", "ignore").decode("ascii").replace(" ", "_").replace("/", "_") or "proiect"
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="raport_{safe_name}.pdf"'},
    )


# ====================== AI DEVELOPER CHAT (persistent, developer-only) ======================
class DevChatMessage(BaseModel):
    role: str  # 'user' | 'assistant'
    content: str
    created_at: Optional[str] = None


class DevChatSend(BaseModel):
    message: str
    openai_api_key: Optional[str] = None
    session_id: Optional[str] = None


@api.get("/dev/chat/sessions")
async def list_dev_chat_sessions(user: User = Depends(get_current_user)):
    _ensure_developer(user)
    cursor = db.dev_chat_sessions.find({"user_id": user.user_id}, {"_id": 0}).sort("updated_at", -1)
    return await cursor.to_list(50)


@api.get("/dev/chat/{session_id}")
async def get_dev_chat(session_id: str, user: User = Depends(get_current_user)):
    _ensure_developer(user)
    sess = await db.dev_chat_sessions.find_one({"session_id": session_id, "user_id": user.user_id}, {"_id": 0})
    if not sess:
        raise HTTPException(status_code=404, detail="Sesiune negăsită")
    return sess


@api.post("/dev/chat/send")
async def send_dev_chat(payload: DevChatSend, user: User = Depends(get_current_user)):
    _ensure_developer(user)
    now = datetime.now(timezone.utc).isoformat()

    session_id = payload.session_id
    if not session_id:
        session_id = new_id("dch_")
        await db.dev_chat_sessions.insert_one({
            "session_id": session_id, "user_id": user.user_id,
            "title": payload.message[:80],
            "messages": [],
            "created_at": now, "updated_at": now,
        })

    # Diagnostic context
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0}) or {}
    repo_summary = {
        "has_stripe_live_key": os.environ.get("STRIPE_API_KEY", "").startswith("sk_live_"),
        "has_qes_credentials": bool(user_doc.get("qes_credentials")),
        "has_gmail_for_user": bool(user_doc.get("gmail_app_password")),
        "has_system_templates": (await db.system_templates.count_documents({})) > 0,
    }
    plan_result = await ai_developer.plan(
        payload.message, repo_summary,
        openai_api_key=payload.openai_api_key or os.environ.get("OPENAI_API_KEY"),
    )
    # Build a chat-style assistant reply (markdown-ish)
    parts = [f"**Plan generat** (mode: `{plan_result.get('mode')}`)\n"]
    diag = plan_result.get("diagnostic", {})
    if diag.get("missing_capabilities"):
        parts.append("**Capabilități lipsă:**")
        for m in diag["missing_capabilities"]:
            parts.append(f"- {m}")
    else:
        parts.append("✅ Nicio capabilitate critică lipsă.")
    parts.append("\n**Pași propuși:**")
    for i, s in enumerate(plan_result.get("proposed_steps", []), 1):
        parts.append(f"{i}. {s}")
    if plan_result.get("external_llm_advice"):
        parts.append("\n**Sfat OpenAI:**")
        parts.append(plan_result["external_llm_advice"])
    parts.append("\n**Validare după aplicare:**")
    for v in plan_result.get("validation_checklist", []):
        parts.append(f"- [ ] {v}")
    parts.append("\n_Plan Mode — confirmați aplicarea manuală cu agentul principal (Emergent / Claude / ChatGPT / Codex)._")

    assistant_reply = "\n".join(parts)
    messages_to_add = [
        {"role": "user", "content": payload.message, "created_at": now},
        {"role": "assistant", "content": assistant_reply, "created_at": datetime.now(timezone.utc).isoformat(),
         "metadata": {"intent": plan_result.get("mode"), "external": plan_result.get("external_llm_used")}},
    ]
    await db.dev_chat_sessions.update_one(
        {"session_id": session_id},
        {"$push": {"messages": {"$each": messages_to_add}}, "$set": {"updated_at": now}},
    )

    sess = await db.dev_chat_sessions.find_one({"session_id": session_id}, {"_id": 0})
    return sess


@api.delete("/dev/chat/{session_id}")
async def delete_dev_chat(session_id: str, user: User = Depends(get_current_user)):
    _ensure_developer(user)
    await db.dev_chat_sessions.delete_one({"session_id": session_id, "user_id": user.user_id})
    return {"deleted": True}


# ====================== VISION / MEMORY ======================
@api.get("/vision")
async def get_vision(user: User = Depends(get_current_user)):
    """Return the PRD / vision document so any AI can pick up context."""
    vision_path = Path("/app/memory/PRD.md")
    if not vision_path.exists():
        return {"vision": "", "exists": False}
    try:
        content = vision_path.read_text(encoding="utf-8")
        return {"vision": content, "exists": True, "size_bytes": len(content)}
    except Exception as e:
        return {"vision": "", "exists": False, "error": str(e)}


# ====================== ROOT ======================
@api.get("/")
async def root():
    return {"app": "Energy Project Design Services", "version": "5.2", "status": "ok"}


app.include_router(api)
# V5.3 — Marketplace, Inbox, Charity, Projects DB, Notifications
api_v53 = APIRouter(prefix="/api")
api_v53.include_router(marketplace_router)
api_v53.include_router(inbox_router)
api_v53.include_router(charity_router)
api_v53.include_router(projects_db_router)
api_v53.include_router(notifications_router)
app.include_router(api_v53)

# CORS: when credentials are required, browsers reject "*" origin. Use a regex
# that matches the Emergent preview URL pattern + Render production URL. Override
# via CORS_ORIGINS env (comma-separated explicit origins) if needed.
_cors_env = os.environ.get("CORS_ORIGINS", "").strip()
if _cors_env and _cors_env != "*":
    app.add_middleware(
        CORSMiddleware,
        allow_credentials=True,
        allow_origins=[o.strip() for o in _cors_env.split(",") if o.strip()],
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["*"],
    )
else:
    app.add_middleware(
        CORSMiddleware,
        allow_credentials=True,
        allow_origin_regex=r"https://([a-z0-9-]+\.)*(emergentagent\.com|onrender\.com|emergent\.host)|http://localhost:3000",
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["*"],
    )


@app.on_event("startup")
async def on_startup():
    try:
        await system_templates.seed_system_templates(db)
        logger.info("System templates seeded.")
        # Upgrade developer accounts on every startup
        await db.users.update_many(
            {"email": {"$in": list(DEVELOPER_EMAILS)}},
            {"$set": {"is_developer": True, "plan": "developer"}},
        )
    except Exception as e:
        logger.warning(f"Startup seed failed: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    from db import client
    client.close()
