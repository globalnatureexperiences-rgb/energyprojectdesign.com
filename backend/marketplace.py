"""V5.3 — Marketplace + Inbox + Charity + Projects DB.

Modul autonom care:
  - Marketplace lucrări în societăți afiliate (engine A) cu migrare automată date la acceptare
  - Marketplace SEAP (engine B) — listare lucrări tip achiziții publice cu aplicare internă
  - Marketplace Agenți (engine C) — 4 tipuri (societăți, angajați, sponsori, utilități publice)
  - Caritate (engine D) — redirectare profit firme către cauze caritabile
  - Inbox aplicație/mail intern — notificări la acceptare/respingere + buton „Importă în proiect"
  - Database proiecte — metadata structurată cu auto-numerotare EPD-YYYY/NNNN
  - Notification center + Audit trail simplificat

Toate endpoint-urile sunt expuse pe `marketplace_router` și incluse în server.py.
"""
from __future__ import annotations
from typing import List, Optional, Literal, Dict, Any
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel, Field, ConfigDict

from db import db
from models import User, new_id
from auth import get_current_user

marketplace_router = APIRouter(prefix="/marketplace", tags=["marketplace"])
inbox_router = APIRouter(prefix="/inbox", tags=["inbox"])
charity_router = APIRouter(prefix="/charity", tags=["charity"])
projects_db_router = APIRouter(prefix="/projects-db", tags=["projects-db"])
notifications_router = APIRouter(prefix="/notifications", tags=["notifications"])


# ============================================================
# MODELS
# ============================================================
class MarketplaceJobIn(BaseModel):
    model_config = ConfigDict(extra="allow")
    industry: str = "gaze"
    subdomain: Optional[str] = None
    title: str
    description: Optional[str] = ""
    location: Optional[str] = ""
    deadline: Optional[str] = None  # ISO date
    budget_eur_min: Optional[float] = None
    budget_eur_max: Optional[float] = None
    required_atestate: Optional[List[str]] = Field(default_factory=list)
    contact_email: Optional[str] = ""


class JobApplicationIn(BaseModel):
    job_id: str
    cv_text: Optional[str] = ""
    proposed_price_eur: Optional[float] = None
    message: Optional[str] = ""


class SeapJobIn(BaseModel):
    model_config = ConfigDict(extra="allow")
    partner_type: Literal["primarie", "osd", "isc", "minister", "jud_council"] = "primarie"
    partner_name: str = ""
    cpv_code: Optional[str] = ""  # CPV achiziții publice
    title: str
    description: Optional[str] = ""
    budget_eur: Optional[float] = None
    deadline_apply: Optional[str] = None
    deadline_complete: Optional[str] = None
    criteria: Optional[str] = ""


class AgentJobIn(BaseModel):
    model_config = ConfigDict(extra="allow")
    agent_type_required: Literal["societate", "angajat", "sponsor", "utilitate_publica"] = "societate"
    title: str
    description: Optional[str] = ""
    compensation_model: Literal["fixed", "commission", "sponsorship"] = "fixed"
    amount_eur: Optional[float] = None
    deadline: Optional[str] = None
    contact_email: Optional[str] = ""


class CharityIn(BaseModel):
    model_config = ConfigDict(extra="allow")
    name: str
    logo_url: Optional[str] = ""
    description: Optional[str] = ""
    iban: Optional[str] = ""
    cui: Optional[str] = ""
    category: Optional[str] = "general"


class DonationPledgeIn(BaseModel):
    charity_id: str
    percentage_of_profit: Optional[float] = 1.0   # % implicit 1%
    fixed_amount_eur: Optional[float] = None       # alternativă
    period: Literal["monthly", "yearly", "one_time"] = "monthly"


class ProjectMetadataIn(BaseModel):
    model_config = ConfigDict(extra="allow")
    project_no: Optional[str] = None   # auto EPD-YYYY/NNNN dacă lipsește
    beneficiary_no: Optional[str] = ""  # CNP/CUI
    beneficiary_name: Optional[str] = ""
    work_name: Optional[str] = ""
    address: Optional[str] = ""
    industry: Optional[str] = "gaze"
    subdomain: Optional[str] = "bransamente"
    avize_imported: Optional[Dict[str, str]] = Field(default_factory=dict)
    status: Optional[str] = "in_progress"  # in_progress | submitted | approved | archived
    plan_required: Optional[str] = "standard"  # standard | pro


# ============================================================
# UTILITIES
# ============================================================
def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


async def _push_notification(user_id: str, type_: str, title: str, body: str, ref: Optional[Dict[str, Any]] = None):
    await db.notifications.insert_one({
        "notif_id": new_id("notif_"),
        "user_id": user_id,
        "type": type_,
        "title": title,
        "body": body,
        "ref": ref or {},
        "read": False,
        "created_at": _now_iso(),
    })


async def _push_inbox(user_id: str, kind: str, subject: str, body: str, ref: Optional[Dict[str, Any]] = None):
    await db.inbox.insert_one({
        "msg_id": new_id("msg_"),
        "user_id": user_id,
        "kind": kind,  # 'application_accepted' | 'application_rejected' | 'project_send' | 'system'
        "subject": subject,
        "body": body,
        "ref": ref or {},
        "read": False,
        "created_at": _now_iso(),
    })


# ============================================================
# MARKETPLACE — JOBS (engine A — societăți afiliate)
# ============================================================
@marketplace_router.get("/jobs")
async def list_jobs(
    industry: Optional[str] = Query(None),
    subdomain: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    user: User = Depends(get_current_user),
):
    flt: Dict[str, Any] = {"status": "open"}
    if industry:
        flt["industry"] = industry
    if subdomain:
        flt["subdomain"] = subdomain
    if q:
        flt["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
            {"location": {"$regex": q, "$options": "i"}},
        ]
    cursor = db.marketplace_jobs.find(flt, {"_id": 0}).sort("created_at", -1).limit(200)
    items = await cursor.to_list(length=200)
    return {"items": items, "count": len(items)}


@marketplace_router.post("/jobs")
async def post_job(payload: MarketplaceJobIn, user: User = Depends(get_current_user)):
    job = payload.model_dump(exclude_none=False)
    job.update({
        "job_id": new_id("job_"),
        "posted_by_user_id": user.user_id,
        "posted_by_company": getattr(user, "company", "") or "",
        "applications_count": 0,
        "status": "open",
        "created_at": _now_iso(),
    })
    await db.marketplace_jobs.insert_one(job)
    job.pop("_id", None)
    return {"created": True, "job": job}


@marketplace_router.get("/jobs/{job_id}")
async def get_job(job_id: str, user: User = Depends(get_current_user)):
    job = await db.marketplace_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(404, "Lucrare necunoscută")
    # also fetch user's own application if exists
    own = await db.job_applications.find_one(
        {"job_id": job_id, "applicant_user_id": user.user_id},
        {"_id": 0},
    )
    return {"job": job, "own_application": own}


@marketplace_router.post("/jobs/{job_id}/apply")
async def apply_to_job(job_id: str, payload: JobApplicationIn, user: User = Depends(get_current_user)):
    job = await db.marketplace_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not job:
        raise HTTPException(404, "Lucrare necunoscută")
    if job.get("status") != "open":
        raise HTTPException(400, "Lucrarea nu mai este deschisă")
    # avoid duplicate
    existing = await db.job_applications.find_one(
        {"job_id": job_id, "applicant_user_id": user.user_id},
    )
    if existing:
        raise HTTPException(400, "Ați aplicat deja la această lucrare")
    app_doc = {
        "app_id": new_id("app_"),
        "job_id": job_id,
        "applicant_user_id": user.user_id,
        "applicant_name": user.name,
        "applicant_email": user.email,
        "cv_text": payload.cv_text or "",
        "proposed_price_eur": payload.proposed_price_eur,
        "message": payload.message or "",
        "status": "pending",  # pending | accepted | rejected
        "created_at": _now_iso(),
    }
    await db.job_applications.insert_one(app_doc)
    await db.marketplace_jobs.update_one(
        {"job_id": job_id},
        {"$inc": {"applications_count": 1}},
    )
    # notify the job poster
    poster_id = job.get("posted_by_user_id")
    if poster_id:
        await _push_inbox(
            poster_id, "new_application",
            f"Aplicație nouă la „{job.get('title','')}”",
            f"{user.name} ({user.email}) a aplicat la lucrarea „{job.get('title','')}”.",
            ref={"job_id": job_id, "app_id": app_doc["app_id"]},
        )
    app_doc.pop("_id", None)
    return {"applied": True, "application": app_doc}


@marketplace_router.put("/applications/{app_id}/accept")
async def accept_application(app_id: str, user: User = Depends(get_current_user)):
    """Acceptă aplicație + trigger migrare automată date.
    Creează un proiect nou pre-populat din datele lucrării pentru aplicant.
    """
    app_doc = await db.job_applications.find_one({"app_id": app_id}, {"_id": 0})
    if not app_doc:
        raise HTTPException(404, "Aplicație necunoscută")
    job = await db.marketplace_jobs.find_one({"job_id": app_doc["job_id"]}, {"_id": 0})
    if not job:
        raise HTTPException(404, "Lucrare necunoscută")
    # auth: only poster can accept
    if job.get("posted_by_user_id") != user.user_id:
        raise HTTPException(403, "Doar inițiatorul lucrării poate accepta aplicația")
    if app_doc["status"] != "pending":
        raise HTTPException(400, f"Aplicație deja {app_doc['status']}")

    now = _now_iso()
    await db.job_applications.update_one(
        {"app_id": app_id},
        {"$set": {"status": "accepted", "accepted_at": now, "accepted_by": user.user_id}},
    )
    # mark job as awarded
    await db.marketplace_jobs.update_one(
        {"job_id": job["job_id"]},
        {"$set": {"status": "awarded", "awarded_to": app_doc["applicant_user_id"], "awarded_at": now}},
    )
    # MIGRARE AUTOMATĂ: creează proiect pre-populat la aplicant
    project_no = await _next_project_no()
    new_project_meta = {
        "metadata_id": new_id("meta_"),
        "owner_user_id": app_doc["applicant_user_id"],
        "project_no": project_no,
        "beneficiary_name": job.get("posted_by_company") or "",
        "work_name": job.get("title") or "",
        "address": job.get("location") or "",
        "industry": job.get("industry") or "gaze",
        "subdomain": job.get("subdomain") or "bransamente",
        "status": "in_progress",
        "imported_from_job_id": job["job_id"],
        "imported_at": now,
        "created_at": now,
    }
    await db.projects_metadata.insert_one(new_project_meta)
    # inbox + notification la aplicant
    await _push_inbox(
        app_doc["applicant_user_id"], "application_accepted",
        f"✓ Aplicația acceptată — „{job.get('title','')}”",
        f"Lucrarea „{job.get('title','')}” a fost atribuită. Datele au fost migrate automat în proiect nou: {project_no}.",
        ref={"job_id": job["job_id"], "app_id": app_id, "project_no": project_no},
    )
    await _push_notification(
        app_doc["applicant_user_id"], "application_accepted",
        "Aplicație acceptată",
        f"Proiect creat: {project_no}",
        ref={"project_no": project_no},
    )
    new_project_meta.pop("_id", None)
    return {"accepted": True, "project_metadata": new_project_meta}


@marketplace_router.put("/applications/{app_id}/reject")
async def reject_application(app_id: str, user: User = Depends(get_current_user)):
    app_doc = await db.job_applications.find_one({"app_id": app_id}, {"_id": 0})
    if not app_doc:
        raise HTTPException(404, "Aplicație necunoscută")
    job = await db.marketplace_jobs.find_one({"job_id": app_doc["job_id"]}, {"_id": 0})
    if not job:
        raise HTTPException(404, "Lucrare necunoscută")
    if job.get("posted_by_user_id") != user.user_id:
        raise HTTPException(403, "Doar inițiatorul lucrării poate respinge aplicația")
    now = _now_iso()
    await db.job_applications.update_one(
        {"app_id": app_id},
        {"$set": {"status": "rejected", "rejected_at": now}},
    )
    await _push_inbox(
        app_doc["applicant_user_id"], "application_rejected",
        f"Aplicație respinsă — „{job.get('title','')}”",
        f"Aplicația dvs. pentru „{job.get('title','')}” a fost respinsă.",
        ref={"job_id": job["job_id"]},
    )
    return {"rejected": True}


@marketplace_router.get("/my-applications")
async def my_applications(user: User = Depends(get_current_user)):
    cursor = db.job_applications.find({"applicant_user_id": user.user_id}, {"_id": 0}).sort("created_at", -1)
    items = await cursor.to_list(length=500)
    # enrich with job title
    for it in items:
        job = await db.marketplace_jobs.find_one({"job_id": it["job_id"]}, {"_id": 0, "title": 1, "status": 1})
        it["job_title"] = (job or {}).get("title", "")
        it["job_status"] = (job or {}).get("status", "")
    return {"items": items, "count": len(items)}


# ============================================================
# MARKETPLACE — SEAP (engine B)
# ============================================================
@marketplace_router.get("/seap")
async def list_seap(
    partner_type: Optional[str] = Query(None),
    cpv: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    user: User = Depends(get_current_user),
):
    flt: Dict[str, Any] = {"status": "open"}
    if partner_type:
        flt["partner_type"] = partner_type
    if cpv:
        flt["cpv_code"] = cpv
    if q:
        flt["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
            {"partner_name": {"$regex": q, "$options": "i"}},
        ]
    cursor = db.seap_jobs.find(flt, {"_id": 0}).sort("created_at", -1).limit(200)
    items = await cursor.to_list(length=200)
    return {"items": items, "count": len(items)}


@marketplace_router.post("/seap")
async def post_seap_job(payload: SeapJobIn, user: User = Depends(get_current_user)):
    item = payload.model_dump(exclude_none=False)
    item.update({
        "seap_id": new_id("seap_"),
        "posted_by_user_id": user.user_id,
        "applications_count": 0,
        "status": "open",
        "created_at": _now_iso(),
    })
    await db.seap_jobs.insert_one(item)
    item.pop("_id", None)
    return {"created": True, "seap_job": item}


@marketplace_router.post("/seap/{seap_id}/apply")
async def apply_seap(seap_id: str, payload: JobApplicationIn, user: User = Depends(get_current_user)):
    seap = await db.seap_jobs.find_one({"seap_id": seap_id}, {"_id": 0})
    if not seap:
        raise HTTPException(404, "Lucrare SEAP necunoscută")
    existing = await db.seap_applications.find_one(
        {"seap_id": seap_id, "applicant_user_id": user.user_id},
    )
    if existing:
        raise HTTPException(400, "Ați aplicat deja")
    app_doc = {
        "app_id": new_id("seapapp_"),
        "seap_id": seap_id,
        "applicant_user_id": user.user_id,
        "applicant_name": user.name,
        "applicant_email": user.email,
        "cv_text": payload.cv_text or "",
        "proposed_price_eur": payload.proposed_price_eur,
        "message": payload.message or "",
        "status": "pending",
        "created_at": _now_iso(),
    }
    await db.seap_applications.insert_one(app_doc)
    await db.seap_jobs.update_one({"seap_id": seap_id}, {"$inc": {"applications_count": 1}})
    app_doc.pop("_id", None)
    return {"applied": True, "application": app_doc}


# ============================================================
# MARKETPLACE — AGENȚI (engine C)
# ============================================================
AGENT_TYPES = ["societate", "angajat", "sponsor", "utilitate_publica"]


@marketplace_router.get("/agents/types")
async def agent_types():
    return {
        "types": [
            {"key": "societate", "label": "Societăți"},
            {"key": "angajat", "label": "Angajați"},
            {"key": "sponsor", "label": "Sponsori"},
            {"key": "utilitate_publica", "label": "Utilități publice"},
        ]
    }


@marketplace_router.get("/agents/jobs")
async def list_agent_jobs(
    agent_type: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    user: User = Depends(get_current_user),
):
    flt: Dict[str, Any] = {"status": "open"}
    if agent_type:
        flt["agent_type_required"] = agent_type
    if q:
        flt["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
        ]
    cursor = db.agent_jobs.find(flt, {"_id": 0}).sort("created_at", -1).limit(200)
    items = await cursor.to_list(length=200)
    return {"items": items, "count": len(items)}


@marketplace_router.post("/agents/jobs")
async def post_agent_job(payload: AgentJobIn, user: User = Depends(get_current_user)):
    item = payload.model_dump(exclude_none=False)
    item.update({
        "job_id": new_id("ajob_"),
        "posted_by_user_id": user.user_id,
        "applications_count": 0,
        "status": "open",
        "created_at": _now_iso(),
    })
    await db.agent_jobs.insert_one(item)
    item.pop("_id", None)
    return {"created": True, "agent_job": item}


@marketplace_router.post("/agents/jobs/{job_id}/apply")
async def apply_agent_job(job_id: str, payload: JobApplicationIn, user: User = Depends(get_current_user)):
    j = await db.agent_jobs.find_one({"job_id": job_id}, {"_id": 0})
    if not j:
        raise HTTPException(404, "Lucrare necunoscută")
    existing = await db.agent_applications.find_one(
        {"job_id": job_id, "applicant_user_id": user.user_id},
    )
    if existing:
        raise HTTPException(400, "Ați aplicat deja")
    app_doc = {
        "app_id": new_id("agentapp_"),
        "job_id": job_id,
        "applicant_user_id": user.user_id,
        "applicant_name": user.name,
        "applicant_email": user.email,
        "cv_text": payload.cv_text or "",
        "proposed_price_eur": payload.proposed_price_eur,
        "message": payload.message or "",
        "status": "pending",
        "created_at": _now_iso(),
    }
    await db.agent_applications.insert_one(app_doc)
    await db.agent_jobs.update_one({"job_id": job_id}, {"$inc": {"applications_count": 1}})
    app_doc.pop("_id", None)
    return {"applied": True, "application": app_doc}


# ============================================================
# INBOX — mesaje aplicație/mail intern
# ============================================================
@inbox_router.get("")
async def list_inbox(user: User = Depends(get_current_user)):
    cursor = db.inbox.find({"user_id": user.user_id}, {"_id": 0}).sort("created_at", -1).limit(500)
    items = await cursor.to_list(length=500)
    unread = sum(1 for x in items if not x.get("read"))
    return {"items": items, "count": len(items), "unread": unread}


@inbox_router.put("/{msg_id}/read")
async def mark_inbox_read(msg_id: str, user: User = Depends(get_current_user)):
    res = await db.inbox.update_one(
        {"msg_id": msg_id, "user_id": user.user_id},
        {"$set": {"read": True, "read_at": _now_iso()}},
    )
    if not res.matched_count:
        raise HTTPException(404, "Mesaj necunoscut")
    return {"ok": True}


@inbox_router.delete("/{msg_id}")
async def delete_inbox(msg_id: str, user: User = Depends(get_current_user)):
    res = await db.inbox.delete_one({"msg_id": msg_id, "user_id": user.user_id})
    return {"deleted": res.deleted_count}


# ============================================================
# CHARITY
# ============================================================
@charity_router.get("/causes")
async def list_charities(user: User = Depends(get_current_user)):
    cursor = db.charities.find({"active": {"$ne": False}}, {"_id": 0}).sort("created_at", -1)
    items = await cursor.to_list(length=200)
    if not items:
        # seed initial demo causes — only if collection empty
        seeds = [
            {"charity_id": new_id("char_"), "name": "Salvați Copiii România",
             "logo_url": "https://www.salvaticopiii.ro/sci-ro/files/c2/c2c4cfde-a049-4dbd-8ec5-09b7f6fee98e.png",
             "description": "Educație și protecție pentru copii din medii defavorizate",
             "iban": "RO94RNCB0072049798070001", "cui": "3151288",
             "category": "copii", "total_received_eur": 0, "active": True, "created_at": _now_iso()},
            {"charity_id": new_id("char_"), "name": "Hospice Casa Speranței",
             "logo_url": "",
             "description": "Servicii paliative gratuite pentru pacienți cu boli incurabile",
             "iban": "RO12RZBR0000060009127000", "cui": "5408381",
             "category": "sanatate", "total_received_eur": 0, "active": True, "created_at": _now_iso()},
            {"charity_id": new_id("char_"), "name": "Crucea Roșie Română",
             "logo_url": "",
             "description": "Ajutor umanitar și prim-ajutor în calamități",
             "iban": "RO80RNCB0072050513400001", "cui": "4267434",
             "category": "umanitar", "total_received_eur": 0, "active": True, "created_at": _now_iso()},
            {"charity_id": new_id("char_"), "name": "WWF România",
             "logo_url": "",
             "description": "Protecția pădurilor și a faunei sălbatice din România",
             "iban": "RO40INGB0000999906057120", "cui": "20127790",
             "category": "mediu", "total_received_eur": 0, "active": True, "created_at": _now_iso()},
        ]
        await db.charities.insert_many(seeds)
        items = [{k: v for k, v in s.items() if k != "_id"} for s in seeds]
    return {"items": items, "count": len(items)}


@charity_router.post("/causes")
async def create_charity(payload: CharityIn, user: User = Depends(get_current_user)):
    # admin only — developer plan can add
    if user.plan not in ("developer", "admin"):
        raise HTTPException(403, "Doar admin / developer poate adăuga cauze")
    item = payload.model_dump(exclude_none=False)
    item.update({
        "charity_id": new_id("char_"),
        "total_received_eur": 0,
        "active": True,
        "created_at": _now_iso(),
    })
    await db.charities.insert_one(item)
    item.pop("_id", None)
    return {"created": True, "charity": item}


@charity_router.post("/pledge")
async def pledge_donation(payload: DonationPledgeIn, user: User = Depends(get_current_user)):
    charity = await db.charities.find_one({"charity_id": payload.charity_id}, {"_id": 0})
    if not charity:
        raise HTTPException(404, "Cauză necunoscută")
    pledge = {
        "donation_id": new_id("don_"),
        "user_id": user.user_id,
        "user_email": user.email,
        "charity_id": payload.charity_id,
        "charity_name": charity.get("name", ""),
        "percentage_of_profit": payload.percentage_of_profit,
        "fixed_amount_eur": payload.fixed_amount_eur,
        "period": payload.period,
        "status": "pledged",
        "created_at": _now_iso(),
    }
    await db.donations.insert_one(pledge)
    pledge.pop("_id", None)
    return {"pledged": True, "donation": pledge}


@charity_router.get("/my-donations")
async def my_donations(user: User = Depends(get_current_user)):
    cursor = db.donations.find({"user_id": user.user_id}, {"_id": 0}).sort("created_at", -1)
    items = await cursor.to_list(length=500)
    return {"items": items, "count": len(items)}


# ============================================================
# PROJECTS DATABASE
# ============================================================
async def _next_project_no() -> str:
    """Auto-numerotare EPD-YYYY/NNNN. Counter pe an din collection `counters`."""
    year = datetime.now(timezone.utc).year
    res = await db.counters.find_one_and_update(
        {"key": f"epd_{year}"},
        {"$inc": {"value": 1}},
        upsert=True,
        return_document=True,
    )
    n = (res or {}).get("value", 1)
    return f"EPD-{year}/{n:04d}"


@projects_db_router.get("")
async def list_projects_db(
    q: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    user: User = Depends(get_current_user),
):
    flt: Dict[str, Any] = {"owner_user_id": user.user_id}
    if status:
        flt["status"] = status
    if q:
        flt["$or"] = [
            {"project_no": {"$regex": q, "$options": "i"}},
            {"beneficiary_name": {"$regex": q, "$options": "i"}},
            {"work_name": {"$regex": q, "$options": "i"}},
            {"address": {"$regex": q, "$options": "i"}},
        ]
    cursor = db.projects_metadata.find(flt, {"_id": 0}).sort("created_at", -1).limit(500)
    items = await cursor.to_list(length=500)
    return {"items": items, "count": len(items)}


@projects_db_router.post("")
async def create_project_meta(payload: ProjectMetadataIn, user: User = Depends(get_current_user)):
    data = payload.model_dump(exclude_none=False)
    if not data.get("project_no"):
        data["project_no"] = await _next_project_no()
    data.update({
        "metadata_id": new_id("meta_"),
        "owner_user_id": user.user_id,
        "created_at": _now_iso(),
    })
    await db.projects_metadata.insert_one(data)
    data.pop("_id", None)
    return {"created": True, "project_metadata": data}


@projects_db_router.put("/{metadata_id}")
async def update_project_meta(metadata_id: str, payload: ProjectMetadataIn, user: User = Depends(get_current_user)):
    data = payload.model_dump(exclude_none=False, exclude_unset=True)
    data["updated_at"] = _now_iso()
    res = await db.projects_metadata.update_one(
        {"metadata_id": metadata_id, "owner_user_id": user.user_id},
        {"$set": data},
    )
    if not res.matched_count:
        raise HTTPException(404, "Proiect necunoscut")
    return {"updated": True}


@projects_db_router.delete("/{metadata_id}")
async def delete_project_meta(metadata_id: str, user: User = Depends(get_current_user)):
    res = await db.projects_metadata.delete_one(
        {"metadata_id": metadata_id, "owner_user_id": user.user_id},
    )
    return {"deleted": res.deleted_count}


# ============================================================
# NOTIFICATIONS
# ============================================================
@notifications_router.get("")
async def list_notifications(user: User = Depends(get_current_user)):
    cursor = db.notifications.find({"user_id": user.user_id}, {"_id": 0}).sort("created_at", -1).limit(200)
    items = await cursor.to_list(length=200)
    unread = sum(1 for x in items if not x.get("read"))
    return {"items": items, "count": len(items), "unread": unread}


@notifications_router.put("/{notif_id}/read")
async def mark_notification_read(notif_id: str, user: User = Depends(get_current_user)):
    res = await db.notifications.update_one(
        {"notif_id": notif_id, "user_id": user.user_id},
        {"$set": {"read": True, "read_at": _now_iso()}},
    )
    if not res.matched_count:
        raise HTTPException(404, "Notificare necunoscută")
    return {"ok": True}


@notifications_router.put("/read-all")
async def mark_all_read(user: User = Depends(get_current_user)):
    res = await db.notifications.update_many(
        {"user_id": user.user_id, "read": {"$ne": True}},
        {"$set": {"read": True, "read_at": _now_iso()}},
    )
    return {"updated": res.modified_count}


# ============================================================
# SEND SELECTION (cross-industry — V5.3)
# ============================================================
class SendSelectionIn(BaseModel):
    doc_ids: List[str]
    recipients: List[str]
    subject: Optional[str] = None
    body: Optional[str] = None
    industry: Optional[str] = ""
    subdomain: Optional[str] = ""


@projects_db_router.post("/send-selection")
async def send_selection(payload: SendSelectionIn, user: User = Depends(get_current_user)):
    """Trimite o selecție de documente către o listă de recipienți (cross-industry).
    V5.3 minimal: logăm trimiterea în action_logs + inbox. SMTP efectiv: V5.4.
    """
    if not payload.doc_ids:
        raise HTTPException(400, "Lista de documente este goală")
    if not payload.recipients:
        raise HTTPException(400, "Lista de recipienți este goală")
    # plan gating
    plan = (user.plan or "free").lower()
    is_pro = plan in ("pro", "enterprise", "developer", "lifetime")
    if not is_pro and len(payload.recipients) > 3:
        raise HTTPException(
            402,
            f"Planul curent ({plan}) permite max 3 recipienți. Upgrade la PRO pentru email-uri nelimitate.",
        )
    now = _now_iso()
    entry = {
        "send_id": new_id("send_"),
        "user_id": user.user_id,
        "industry": payload.industry,
        "subdomain": payload.subdomain,
        "doc_ids": payload.doc_ids,
        "recipients": payload.recipients,
        "subject": payload.subject or "Documentație Energy Project Design",
        "body": payload.body or "",
        "plan": plan,
        "created_at": now,
    }
    await db.send_logs.insert_one(entry)
    await db.action_logs.insert_one({
        "log_id": new_id("log_"), "user_id": user.user_id,
        "action": "send_selection",
        "meta": {"doc_count": len(payload.doc_ids), "recipients_count": len(payload.recipients), "industry": payload.industry},
        "created_at": now,
    })
    entry.pop("_id", None)
    return {"sent": True, "log_entry": entry, "is_pro": is_pro}
