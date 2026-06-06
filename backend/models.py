"""Pydantic models for the application."""
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, EmailStr, ConfigDict
import uuid


def new_id(prefix: str = "") -> str:
    return f"{prefix}{uuid.uuid4().hex[:16]}"


# ---- Auth ----
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1, max_length=120)
    company: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: EmailStr
    name: str
    company: Optional[str] = None
    picture: Optional[str] = None
    auth_provider: str = "email"  # 'email' | 'google'
    plan: str = "basic"
    plan_renews_at: Optional[str] = None
    gmail_user: Optional[str] = None
    gmail_configured: bool = False
    qes_provider: Optional[str] = None
    qes_credentials: Optional[Dict[str, Any]] = None  # stored per provider
    active_project_id: Optional[str] = None
    gdpr_consent: bool = False
    gdpr_consent_at: Optional[str] = None
    is_developer: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class UserRegisterV2(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1, max_length=120)
    company: Optional[str] = None
    gdpr_consent: bool = False


# ---- Project ----
class ProjectIn(BaseModel):
    beneficiar: Optional[str] = ""
    adresa_lucrare: Optional[str] = ""
    localitate: Optional[str] = ""
    judet: Optional[str] = ""
    telefon: Optional[str] = ""
    email: Optional[str] = ""
    osd: Optional[str] = ""
    tip_lucrare: Optional[str] = ""
    numar_contract: Optional[str] = ""
    data_contract: Optional[str] = ""
    proiectant: Optional[str] = ""
    executant: Optional[str] = ""
    verificator_vgd: Optional[str] = ""
    atestat_vgd: Optional[str] = ""
    data_verificare_vgd: Optional[str] = ""
    status_vgd: Optional[str] = ""
    observatii_vgd: Optional[str] = ""
    responsabil_rte: Optional[str] = ""
    autorizatie_rte: Optional[str] = ""
    data_verificare_rte: Optional[str] = ""
    status_rte: Optional[str] = ""
    observatii_rte: Optional[str] = ""
    observatii: Optional[str] = ""


class Project(ProjectIn):
    model_config = ConfigDict(extra="ignore")
    project_id: str
    user_id: str
    completion: float = 0.0
    technical_data: Dict[str, Any] = Field(default_factory=dict)
    calc_results: Dict[str, Any] = Field(default_factory=dict)
    created_at: str
    updated_at: str


class TechnicalDataIn(BaseModel):
    debit_instalat: Optional[float] = None
    presiune_regim: Optional[str] = ""
    diametru_conducta: Optional[str] = ""
    material_conducta: Optional[str] = ""
    lungime_bransament: Optional[float] = None
    punct_racordare: Optional[str] = ""
    post_reglare: Optional[str] = ""
    contor: Optional[str] = ""
    categorie_consumator: Optional[str] = ""
    traseu: Optional[str] = ""
    observatii_tehnice: Optional[str] = ""
    # overrides (manual) keyed by calc result name
    overrides: Optional[Dict[str, Any]] = Field(default_factory=dict)


# ============================================================================
# Branșamente gaze naturale — model EXHAUSTIV (V4.10)
# Oglindește 1:1 câmpurile din formularele oficiale ANRE / OSD pentru:
#   - Cerere de racordare (Anexa 1 - HG 1043/2004, modificată)
#   - Memoriu tehnic
#   - Aviz tehnic OSD
#   - Borderou + Calcule debit
# Toate câmpurile sunt opționale la persistare; validările minime se fac la
# generare document (placeholder lipsă semnalat în Verificare documentație).
# ============================================================================
class GasConnectionDetailsIn(BaseModel):
    model_config = ConfigDict(extra="allow")  # V4.12: permite câmpuri suplimentare (memoriu tehnic, custom user)
    # --- 1. SOLICITANT / BENEFICIAR -----------------------------------------
    solicitant_tip: Optional[str] = "persoana_fizica"  # persoana_fizica | persoana_juridica
    solicitant_nume: Optional[str] = ""                # PF: nume+prenume, PJ: denumire
    solicitant_cnp_cui: Optional[str] = ""             # CNP (PF, 13 cif.) sau CUI (PJ)
    solicitant_serie_ci: Optional[str] = ""            # PF
    solicitant_nr_ci: Optional[str] = ""               # PF
    solicitant_emitent_ci: Optional[str] = ""          # PF
    solicitant_reg_com: Optional[str] = ""             # PJ — J40/12982/2020
    solicitant_reprezentant: Optional[str] = ""        # PJ — administrator / reprezentant legal
    solicitant_functie_reprezentant: Optional[str] = ""
    solicitant_domiciliu: Optional[str] = ""
    solicitant_localitate: Optional[str] = ""
    solicitant_judet: Optional[str] = ""
    solicitant_telefon: Optional[str] = ""
    solicitant_email: Optional[str] = ""
    solicitant_calitate: Optional[str] = "proprietar"  # proprietar | chirias | asociatie | altele
    solicitant_dovada_calitate: Optional[str] = ""

    # --- 2. IMOBIL / LOC DE CONSUM ------------------------------------------
    imobil_adresa: Optional[str] = ""
    imobil_nr_strada: Optional[str] = ""
    imobil_bloc: Optional[str] = ""
    imobil_scara: Optional[str] = ""
    imobil_apartament: Optional[str] = ""
    imobil_etaj: Optional[str] = ""
    imobil_localitate: Optional[str] = ""
    imobil_sector_comuna: Optional[str] = ""
    imobil_judet: Optional[str] = ""
    imobil_cod_postal: Optional[str] = ""
    imobil_nr_cadastral: Optional[str] = ""
    imobil_carte_funciara: Optional[str] = ""
    imobil_suprafata_teren: Optional[float] = None
    imobil_suprafata_construita: Optional[float] = None
    imobil_destinatie: Optional[str] = ""  # casa unifamiliala | bloc | spatiu comercial | industrial
    imobil_regim_inaltime: Optional[str] = ""  # P | P+1E | P+2E | etc.

    # --- 3. CONSUM / CARACTERISTICI TEHNICE INSTALAȚIE ----------------------
    consum_categorie: Optional[str] = "casnic"  # casnic | non_casnic | industrial | agricol
    consum_debit_instalat: Optional[float] = None      # m³/h total
    consum_debit_nominal_contor: Optional[float] = None
    consum_presiune_furnizata: Optional[str] = ""      # joasa | medie | inalta
    consum_putere_termica: Optional[float] = None      # kW total
    consum_aragaz: Optional[int] = 0
    consum_centrala: Optional[int] = 0
    consum_boiler: Optional[int] = 0
    consum_semineu: Optional[int] = 0
    consum_arzator_industrial: Optional[int] = 0
    consum_alte_aparate: Optional[str] = ""

    # --- 4. PROIECT TEHNIC BRANȘAMENT ---------------------------------------
    tehnic_punct_racordare: Optional[str] = ""
    tehnic_lungime_bransament: Optional[float] = None  # metri
    tehnic_diametru_conducta: Optional[str] = ""       # DN 25 | DN 32 | DN 50 | DN 63
    tehnic_material_conducta: Optional[str] = "PE100"  # PE100 | otel | cupru
    tehnic_adancime_pozare: Optional[float] = None     # metri
    tehnic_post_reglare: Optional[str] = ""            # PRM tip + amplasare
    tehnic_tip_contor: Optional[str] = ""              # G-2.5 | G-4 | G-6 | G-10 | G-16
    tehnic_traseu: Optional[str] = ""
    tehnic_lucrari_arta: Optional[str] = ""            # treceri sub drum, ziduri, etc.
    tehnic_observatii: Optional[str] = ""

    # --- 5. VERIFICATOR VGD (gaze domeniu) ----------------------------------
    vgd_nume: Optional[str] = ""
    vgd_atestat: Optional[str] = ""           # nr. atestat ANRE
    vgd_categorie_atestat: Optional[str] = "" # VGD I | VGD II
    vgd_valabilitate: Optional[str] = ""      # data expirare
    vgd_data_verificare: Optional[str] = ""
    vgd_status: Optional[str] = ""            # in_curs | aprobat | respins
    vgd_observatii: Optional[str] = ""

    # --- 6. RESPONSABIL RTE -------------------------------------------------
    rte_nume: Optional[str] = ""
    rte_autorizatie: Optional[str] = ""       # nr. autorizație ANRE
    rte_categorie: Optional[str] = ""         # PG IA | PG IB | PG IIA | etc.
    rte_valabilitate: Optional[str] = ""
    rte_data_verificare: Optional[str] = ""
    rte_status: Optional[str] = ""
    rte_observatii: Optional[str] = ""

    # --- 7. OSD (Operator Sistem Distribuție) -------------------------------
    osd_denumire: Optional[str] = ""   # DELGAZ GRID | Distrigaz Sud Rețele | ENGIE | GMR Energy
    osd_aviz_tehnic_nr: Optional[str] = ""
    osd_aviz_tehnic_data: Optional[str] = ""
    osd_contract_racordare_nr: Optional[str] = ""
    osd_contract_racordare_data: Optional[str] = ""
    osd_responsabil_email: Optional[str] = ""
    osd_responsabil_telefon: Optional[str] = ""

    # --- 8. CONTRACTE & AUTORIZAȚII ANRE ------------------------------------
    contract_proiectare_nr: Optional[str] = ""
    contract_proiectare_data: Optional[str] = ""
    proiectant_firma: Optional[str] = ""
    proiectant_atestat_anre: Optional[str] = ""   # PG.A | PG.B
    executant_firma: Optional[str] = ""
    executant_autorizatie_anre: Optional[str] = "" # ED.IB | ED.IT
    autorizatie_construire: Optional[str] = ""
    data_autorizatie_construire: Optional[str] = ""

    # --- 9. DOCUMENTE ATAȘATE (checklist) -----------------------------------
    doc_ci_beneficiar: bool = False
    doc_extras_cf: bool = False
    doc_plan_situatie: bool = False           # sc. 1:500
    doc_plan_incadrare: bool = False          # sc. 1:5000 / 1:10000
    doc_aviz_osd: bool = False
    doc_schita_instalatie: bool = False
    doc_memoriu_tehnic: bool = False
    doc_calcule_debit: bool = False
    doc_borderou_conducte: bool = False
    doc_autorizatie_construire_doc: bool = False
    doc_observatii: Optional[str] = ""


# ---- Certifications ----
class CertificationCreate(BaseModel):
    role: str  # 'proiectant' | 'executant' | 'vgd' | 'rte'
    signer_name: str
    document_title: str
    project_id: Optional[str] = None


class Certification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    cert_internal_id: str
    user_id: str
    role: str
    signer_name: str
    document_title: str
    project_id: Optional[str] = None
    hash: str
    created_at: str


# ---- AI assistant ----
class AIQuery(BaseModel):
    message: str


class AuthResponse(BaseModel):
    token: str
    user: User


# ---- Templates ----
class TemplateMeta(BaseModel):
    model_config = ConfigDict(extra="ignore")
    template_id: str
    user_id: str
    name: str
    placeholders: List[str]
    size_bytes: int
    created_at: str


class TemplateCreate(BaseModel):
    name: str


# ---- Stamps ----
class StampMeta(BaseModel):
    model_config = ConfigDict(extra="ignore")
    stamp_id: str
    user_id: str
    name: str
    created_at: str


# ---- Certificates ----
class CertificateMeta(BaseModel):
    model_config = ConfigDict(extra="ignore")
    cert_id: str
    user_id: str
    name: str
    subject: str
    issuer: str
    valid_from: str
    valid_to: str
    created_at: str


# ---- Documents ----
class GenerateRequest(BaseModel):
    template_id: str
    values: Dict[str, str]  # placeholder => value
    stamp_id: Optional[str] = None
    stamp_position: str = "bottom-right"  # top-left, top-right, bottom-left, bottom-right
    stamp_size_cm: float = 4.0
    cert_id: Optional[str] = None
    cert_password: Optional[str] = None
    document_name: Optional[str] = None


class DocumentMeta(BaseModel):
    model_config = ConfigDict(extra="ignore")
    document_id: str
    user_id: str
    template_id: str
    name: str
    stamped: bool = False
    signed: bool = False
    signature_hash: Optional[str] = None
    signature_cert_subject: Optional[str] = None
    created_at: str


class EmailSendRequest(BaseModel):
    document_id: str
    recipients: List[EmailStr]
    subject: str
    body: str


# ---- Subscription / Stripe ----
class CheckoutRequest(BaseModel):
    plan_id: str  # 'pro' or 'enterprise'
    origin_url: str


class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    transaction_id: str
    user_id: str
    plan_id: str
    session_id: str
    amount: float
    currency: str
    payment_status: str = "initiated"
    status: str = "open"
    metadata: Dict[str, Any] = Field(default_factory=dict)
    created_at: str
