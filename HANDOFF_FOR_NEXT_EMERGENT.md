# HANDOFF FOR NEXT EMERGENT ACCOUNT — V5.1+
**Data export:** 6 iunie 2026
**Versiune curentă:** 5.1
**Proprietar:** dragosserban95@gmail.com
**Repo public:** https://github.com/dragosserban95/Energy-Project-Design (branch `main`)
**URL live (cont anterior):** https://design-energy.emergent.host

---

## CE FAC ATUNCI CÂND PRIMESC ACEST FIȘIER ÎNTR-UN CONT NOU

### 1. Importă repo-ul în noul cont
```
Importă https://github.com/dragosserban95/Energy-Project-Design (branch main)
Citește HANDOFF_FOR_NEXT_EMERGENT.md
Poți continua progresul?
```

### 2. Setup environment
Repo-ul are deja:
- `backend/requirements.txt` cu toate deps (FastAPI, pymongo, qrcode, python-docx, reportlab, emergentintegrations, etc.)
- `frontend/package.json` cu React + Tailwind + lucide-react + axios + sonner
- `.env.example` pentru ambele

**Variabile necesare în `/app/backend/.env`:**
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="energy_project_design"
JWT_SECRET="epd-dev-jwt-secret-change-in-production-2026"
JWT_ALGORITHM=HS256
JWT_EXPIRE_HOURS=168
STRIPE_API_KEY=sk_test_emergent
OPENAI_API_KEY=<Emergent LLM Key>  # cere din `emergent_integrations_manager` tool
EMERGENT_LLM_KEY=<aceeași valoare>
DEVELOPER_TEST_EMAIL=dragosserban95@gmail.com
DEVELOPER_TEST_PASSWORD=Test12345
FRONTEND_BASE_URL=https://design-energy.emergent.host
GITHUB_OWNER=dragosserban95
GITHUB_REPO=Energy-Project-Design
GITHUB_BRANCH=main
TZ=Europe/Bucharest
```

**`/app/frontend/.env`** (NU modifica `REACT_APP_BACKEND_URL` — Emergent îl auto-setează):
```
REACT_APP_BACKEND_URL=<setat automat de Emergent>
WDS_SOCKET_PORT=443
```

### 3. Install + restart
```bash
pip install -r /app/backend/requirements.txt
pip install "qrcode[pil]"
cd /app/frontend && yarn install
sudo supervisorctl restart backend frontend
```

---

## STAREA CURENTĂ A APLICAȚIEI (V5.1)

### Stack tehnologic
- Backend: FastAPI + MongoDB (async via motor) + emergentintegrations + qrcode + reportlab + python-docx
- Frontend: React 19 + Tailwind + lucide-react + axios + sonner + react-router-dom

### Identitate
- **Brand:** Energy Project Design
- **Companie:** ENERGY PROJECT DESIGN SRL · CUI 43151074 · J40/12982/2020
- **Cont developer:** `dragosserban95@gmail.com` / `Test12345` (auto-marked is_developer=true)

### Features implementate (V1 → V5.1)
1. **Auth**: cookies httpOnly Secure SameSite=None, JWT 7 zile, GDPR consent obligatoriu
2. **8 industrii** active (gaze fiind cea pilot completă) cu 34 subdomenii
3. **Verificare publică SHA-256** (V4.9): `/verify/:hash` page + endpoint `GET /api/verify/public/{hash}`
4. **QR code automat** (V4.10): embed în DOCX + PDF generate, URL `/verify/{hash}`
5. **Cookies httpOnly** (V4.8) cu Bearer fallback pentru scripted testing
6. **5 subdomenii gaze cu cadru legal exhaustiv** (V4.11-V5.0):
   - `/industrii/gaze/bransamente` (130+ câmpuri ANRE/OSD)
   - `/industrii/gaze/extinderi`
   - `/industrii/gaze/instalatii-utilizare`
   - `/industrii/gaze/studii-fezabilitate` (HG 907/2016 cu VAN/IRR)
   - `/industrii/gaze/modernizari` (Pipe Bursting, HDD, Relining)
7. **Flux complet cap-coadă** (V4.11→V5.1): 7 faze × **79 documente oficiale**:
   - F1: CU + anunțuri (9 doc)
   - F2: Avize + acorduri drum + Poliție Rutieră (16 doc)
   - F3: Proiect tehnic + VGD (11 doc)
   - F4: DTAC + PTH editabilă + Autorizație + ISC (8 doc)
   - F5: Predare amplasament + ISC + deviz (10 doc)
   - F6: Dispoziție șantier + PV-uri + NDE (14 doc)
   - F7: Recepție + PIF + Carte tehnică (11 doc)
8. **Status per document** (planificat/depus/aprobat/respins) cu dropdown UI
9. **Simulare 1:1** (V5.1): `POST /api/project/gas/{subdomain}/simulate-complete` → toate fazele + 79 doc aprobate cu 1 click
10. **Demo project loader** (V5.0): 5 funcții cu date realiste (primăria Bălești, comuna Zâmbetul, Calea Vitan)
11. **Pagina Produse** (`/produse`, V5.0):
    - Portfolio anonimizat (date sensibile → placeholder-e, info publică păstrată)
    - Completeness checker cu score + issues + warnings
    - Buton „Încarcă demo pre-populat"
    - Buton „Descarcă dosar ZIP complet" (manifest JSON + PDF cu QR + DOCX-uri)
12. **Autocorector sintactic discret** (V4.12): toggle ACTIV/DEZACTIVAT persistent în localStorage
13. **Capitole memoriu tehnic** (V4.12): 7 capitole conforme NTPEE 2018 + HG 907/2016 (date generale, situație existentă, necesitate, criterii, geotehnic, PSI, probe)
14. **Validatori CNP/CUI** ANAF cu checksum
15. **AI Assistant + AI Developer + GitHub Push UI** (din V4.x)
16. **Stripe checkout** (sk_test_emergent, MOCKED — pentru live: înlocuiește cu `sk_live_...`)
17. **Mobile responsive** complet (sidebar drawer, grid-uri adaptive)
18. **SEO** (V4.12): sitemap.xml + robots.txt + Open Graph + Schema.org
19. **Backup system manual**: `/app/scripts/auto_backup.sh` → `/app/memory/vision_backups/` (50+ snapshots)

### Endpoints API critice
```
GET  /api/                                              — info app
GET  /api/version/status                                — capabilities + version
POST /api/auth/register                                 — register cu GDPR
POST /api/auth/login                                    — login (cookie + bearer)
GET  /api/auth/me                                       — info user curent
GET  /api/industries                                    — 8 industrii
GET  /api/plans                                         — 9 planuri EUR

# V4.10+ Public verification (NO AUTH)
GET  /api/verify/public/{cert_hash}                     — verificare publică SHA-256
POST /api/validate/ro                                   — validare CNP/CUI

# V4.11-V5.1 Gaze naturale
GET/PUT /api/project/gas/{subdomain}                    — citește/scrie date subdomeniu
GET     /api/project/gas/flux/phases                    — lista 7 faze cu doc_statuses
PUT     /api/project/gas/flux/{phase_key}               — update fază (notes, completed, doc_statuses)
POST    /api/project/gas/{subdomain}/load-demo          — încarcă date demo realistice
POST    /api/project/gas/{subdomain}/simulate-complete  — simulare 1:1 (date + 7 faze + 79 doc aprobate)
GET     /api/project/gas/{subdomain}/completeness       — verificare completitudine cu score
GET     /api/project/gas/{subdomain}/portfolio          — date anonimizate pentru showcase
GET     /api/project/dossier/zip                        — descarcă tot dosarul ca ZIP

# Bransamente legacy (backward-compat)
GET/PUT /api/project/gas-connection                     — alias pentru `/gas/bransamente`
```

### Rute frontend critice
```
/                                          — landing public
/login  /register                          — auth
/verify/:hash                              — verificare publică (NO AUTH)

# App (necesită login)
/dashboard
/industrii/gaze                            — hub gaze cu 5 cards
/industrii/gaze/bransamente                — formular exhaustiv 130+ câmpuri
/industrii/gaze/extinderi
/industrii/gaze/instalatii-utilizare
/industrii/gaze/studii-fezabilitate
/industrii/gaze/modernizari
/industrii/gaze/flux-complet               — wizard 7 faze × 79 doc cu SIMULARE 1:1
/produse                                   — Portfolio + ZIP export + Completeness
/proiecte  /proiect  /tehnice  /calcul
/templates  /documents  /stamps  /certificate  /certificari
/email  /verifica  /ai  /audit
/pricing  /settings
/developer/* (doar developer)
```

---

## BACKLOG PENTRU URMĂTOAREA SESIUNE (cerințe utilizator în această sesiune)

### V5.2 — Setări implicite proiectant + Bulk + Plan Pro (CERUT)
**User a cerut explicit (citate parafrazate):**

1. **Setări implicite memorate** pentru proiectant — comenzi rapide
2. **Print / Ștampilare / Trimitere individuală** pe fiecare secțiune din proiect cu **email-uri nelimitate**
3. **Plan Pro (+100 EUR/lună)** cu:
   - **Generare documentație BULK** (toate cele 79 documente într-o singură comandă)
   - **Proiecte end-to-end** trimise către utilități deja printate și semnate (olograf via ștampilă încărcată + digital)
   - Trimitere automată către utilități (OSD, primărie, verificator) + departamente interne
4. **Bază de date detaliată proiecte** cu metadata:
   - Nr. proiect, nr. beneficiar, adresă lucrare (nume lucrare), data întocmire
   - **Serie avize** cu **import automat** dacă sunt introduse în platformă (pentru a fi trimise cu DTAC către primării)
   - Documentație către OSD / verificator
5. **Pagină configurare destinatari standard** (recipienți per primărie/OSD/verificator)
6. **Alocare recipienți per fază** sau **trimitere inteligentă** prin setări implicite
7. **Memorare setări** pentru proiecte viitoare → operare **20-50 proiecte/zi**
8. **Verificator** care poate verifica proiecte tehnice conform fișierelor încărcate

### Implementare propusă (model arhitectural):
```python
# Backend models noi
class UserDefaults(BaseModel):
    """Setări implicite proiectant — comenzi rapide."""
    default_signature_b64: Optional[str]      # ștampilă olograf
    default_proiectant_firma: Optional[str]
    default_atestat_anre: Optional[str]
    default_recipients_primaria: List[str]    # email-uri primării
    default_recipients_osd: List[str]         # email-uri OSD (Distrigaz, DELGAZ)
    default_recipients_verificator: List[str] # email-uri VGD
    default_recipients_isc: List[str]
    default_recipients_intern: List[str]      # departamente interne (DTP, contabilitate)
    default_template_subject: str
    default_template_body: str
    enable_auto_sign: bool                    # semnătură olograf + digital auto la generare
    enable_bulk_send: bool                    # Plan Pro feature flag

class ProjectMetadata(BaseModel):
    """Bază de date detaliată proiecte (V5.2)."""
    project_no: str                            # generat auto: EPD-2026/0001
    beneficiary_no: str                        # nr. beneficiar (CNP/CUI)
    work_name: str                             # nume lucrare = adresă
    date_drafted: datetime
    avize_imported: Dict[str, str]             # {aviz_type: serie/nr}
    sent_to_recipients: List[Dict]             # log trimiteri
    plan_required: str                         # 'standard' | 'pro'

# Endpoint-uri noi:
POST /api/user/defaults              # salvează setări implicite
GET  /api/user/defaults
POST /api/project/bulk-generate      # PRO: generează toate 79 doc-uri într-un ZIP
POST /api/project/bulk-send          # PRO: trimite multiple doc-uri la multiple recipienți
POST /api/project/phase/{key}/send   # trimite docs unei faze către recipienții alocați
POST /api/project/phase/{key}/print  # print local
GET  /api/projects/database          # baza de date proiecte cu metadata

# Frontend pages noi:
/settings/defaults                   # configurare destinatari standard + setări implicite
/projects-db                         # bază de date proiecte cu filtre
+ butoane „Print / Send / Stamp" pe fiecare fază în Flux complet
```

### Plan Pro features (+100 EUR/lună):
- Bulk generate (toate 79 doc cu 1 click)
- Bulk send (multiple recipienți paralel)
- Auto-sign (ștampilă olograf + cert digital la generare)
- Verificator role cu acces verificare proiecte din GitHub
- Database avansată cu căutare full-text
- Unlimited email recipients
- Productivitate: **20-50 proiecte/zi**

### Backlog tehnic (deja în viziune)
- Template-uri DOCX cu placeholder-e pentru cele 79 documente (20-30h)
- Editor PTH dedicat cu diff DTAC vs PTH
- Replicare cadru legal pe industria electrică / apă-canal / etc.
- i18n RO→EN (V5.5)
- Stripe live key (când userul are buget)
- Domeniu propriu `energyprojectdesign.com` sau `.eu.org`

---

## REGULI STRICTE DE LUCRU (din VISION_MANIFEST v1.4.0)

⚠️ **NU SUPRASCRIE VISION_MANIFEST.md** — folosește APPEND-only cu o nouă secțiune `### vX.Y.Z`
⚠️ **NU REDENUMI APP-UL** — rămâne „Energy Project Design"
⚠️ **NU SCHIMBA `.env` PROTEJATE** — păstrează MONGO_URL, REACT_APP_BACKEND_URL, DB_NAME
⚠️ **PĂSTREAZĂ identitatea ENERGY PROJECT DESIGN SRL** în toate textele
⚠️ **Rulează backup la fiecare modificare majoră**: `bash /app/scripts/auto_backup.sh`

## RĂSPUNS DESPRE DEPLOY
- Deploy gratuit: 1 slot per cont
- Deploy-ul existent pe `design-energy.emergent.host` ocupă slotul **contului anterior**
- **Soluție gratuită**: Save to GitHub → Login pe contul vechi → Pull + Re-deploy (re-deploy GRATIS)
- Deploy nou direct: $20 = 100 credite minim (1 deploy = 50 credite/lună)

## END OF HANDOFF V5.1
*Continuă progresul! Sunt 50+ backup-uri în `/app/memory/vision_backups/` dacă ai nevoie să restaurezi ceva. VISION_MANIFEST.md (~900 linii) conține tot istoricul deciziilor de design. Spor!*
