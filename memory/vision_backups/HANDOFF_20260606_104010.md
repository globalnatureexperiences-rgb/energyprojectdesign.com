# HANDOFF FOR NEXT EMERGENT ACCOUNT — V5.2 → V5.3
**Data export:** 7 februarie 2026
**Versiune curentă backend:** 5.2 (V5.3 în plan — vezi VISION_MANIFEST v1.12.0)
**Proprietar:** dragosserban95@gmail.com / Test12345
**Repo public:** https://github.com/dragosserban95/Energy-Project-Design (branch `main`)
**URL live (cont anterior):** https://design-energy.emergent.host

---

## 🚀 IMPORT ÎN CONT NOU — 4 PAȘI

### 1. Importă repo
În chat-ul Emergent (cont nou), prompt:
```
Importă https://github.com/dragosserban95/Energy-Project-Design (branch main).
Citește HANDOFF_FOR_NEXT_EMERGENT.md și VISION_MANIFEST.md (v1.12.0 e ultima).
Continuă V5.3 starting from /projects-database, autosave la fiecare 5 pagini.
```

### 2. Setup .env (backend)
Repo-ul are `.env.example`. Agentul Emergent va completa automat sau te va întreba.
Variabile necesare în `/app/backend/.env`:
```
MONGO_URL="mongodb://localhost:27017"
DB_NAME="energy_project_design"
JWT_SECRET="epd-dev-jwt-secret-change-in-production-2026"
JWT_ALGORITHM=HS256
JWT_EXPIRE_HOURS=168
STRIPE_API_KEY=sk_test_emergent
OPENAI_API_KEY=<Emergent LLM Key — cere din emergent_integrations_manager>
EMERGENT_LLM_KEY=<aceeași valoare>
DEVELOPER_TEST_EMAIL=dragosserban95@gmail.com
DEVELOPER_TEST_PASSWORD=Test12345
FRONTEND_BASE_URL=https://design-energy.emergent.host
GITHUB_OWNER=dragosserban95
GITHUB_REPO=Energy-Project-Design
GITHUB_BRANCH=main
TZ=Europe/Bucharest
```

`/app/frontend/.env`:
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

### 4. Login developer
- Email: `dragosserban95@gmail.com` / Password: `Test12345`
- Auto-marcat `is_developer=true`, `plan=developer`, lifetime — orice cont nou (acelaș email) → developer

---

## 📦 STAREA CURENTĂ V5.2 (ce e DEJA implementat)

### A) Industrii active (8 — 34 subdomenii)
1. ✅ **Gaze naturale** (5 sub: Branșamente · Extinderi · Instalații utilizare · Studii fezabilitate · Modernizări)
2. ✅ Electrică (5), Apă & canalizare (5), Construcții civile (3), Telecom (3), Fotovoltaice (4), Construcții imobile (5), Feroviar (4)

### B) Module CORE (toate operaționale)
- ✅ JWT auth + httpOnly cookies cross-site + Emergent Google OAuth
- ✅ Multi-project CRUD + active project switcher
- ✅ Date proiect (14 câmpuri required), Date tehnice + Smart Calc (6 boxes)
- ✅ Templates (4-6 system) + Stamps + Certificates PKI + Documents + Print
- ✅ Email composer (7 templates) + Internal Certifications (SHA-256)
- ✅ AI Assistant (13 intents) + AI Developer Panel (Plan-mode only)
- ✅ Verificare documentație (8-check engine)
- ✅ Audit interfață + Settings (Gmail + QES per provider)
- ✅ Legal pages reale (ENERGY PROJECT DESIGN SRL, CUI 43151074)
- ✅ GDPR consent + export + DELETE

### C) Gaze — Cadru legal exhaustiv (V4.10-V5.0)
- ✅ `/gaze/bransamente` cu **130+ câmpuri** în 16 secțiuni (16 inițiale + 7 memoriu tehnic comune)
- ✅ Validatori CNP/CUI cu checksum ANAF (`POST /api/validate/ro`)
- ✅ 5 subdomenii cu pagini `/industrii/gaze/{subdomain}` (`GasSubdomain.jsx`)
- ✅ Demo Project Loader (5 funcții, ex: Aleea Trandafirilor 27 — 94% complete)
- ✅ Completeness Checker (16+ verificări, score%)
- ✅ Portfolio anonimizat (`/produse`)
- ✅ ZIP Dossier Export (manifest + PDF + DOCX + README)

### D) Flux complet 7 faze × 79 documente (V5.1)
- ✅ `/industrii/gaze/flux` cu progres global + status per document
- ✅ Simulare 1:1 (toate fazele/documentele marcate aprobate, 30 zile/fază)
- ✅ Faze: CU (9 doc) · Avize (16) · Proiect+VGD (11) · DTAC+PTH+AC (8) · Predare amplasament (10) · Execuție (14) · Recepție+PIF (11)

### E) Public verification + QR (V4.9-V4.10)
- ✅ `GET /api/verify/public/{hash}` (no-auth, validare SHA-256)
- ✅ `/verify/:hash` UI public — status AUTENTIC/NEGĂSITĂ
- ✅ QR code injectat AUTOMAT pe TOATE PDF/DOCX generate (`qr_generator.py`)

### F) V5.2 (sesiune curentă fork — DEJA implementat)
- ✅ Backend `user_defaults.py` + GET/PUT `/api/user/defaults`
  - 7 categorii recipienți (primării, OSD, verificator, ISC, intern, executant, beneficiar)
  - Template email standard + mapping fază → categorii preferate
  - Identitate firmă + atestat ANRE + ștampilă olograf (base64)
- ✅ Endpoint `POST /api/project/gas/flux/{phase_key}/send`
  - Plan gating: max 3 recipienți pentru free, **nelimitat pentru PRO**
  - sent_log persistat per fază
- ✅ Endpoint `POST /api/project/gas/flux/{phase_key}/print` (PDF al fazei + QR)
- ✅ Endpoint `POST /api/project/bulk-generate` (PRO only — dossier ZIP)
- ✅ Frontend `/settings/defaults` (231 linii) — UI complet pentru toate defaults
- ✅ Nav sidebar: link „Setări implicite ★" în Setări

---

## 🔴 V5.3 ROADMAP — NOU MAJOR (din VISION_MANIFEST v1.12.0)

**Cerințe noi user (verbatim memorate):**
1. Crearea TUTUROR paginilor lipsă (15+) cu autosave la fiecare 5 pagini
2. **„Trimitere selecții documentații către destinatari"** pe TOATE industriile
3. **Marketplace** — motor căutare lucrări în societăți afiliate, cu migrare automată date la acceptare
4. **Marketplace SEAP** — listare lucrări tip achiziții publice + aplicare internă
5. **Marketplace Agenți** — lucrări pentru 4 tipuri (societăți · angajați · sponsori · utilități publice)
6. **Caritate** — redirectare profit societăți către cauze caritabile
7. **Inbox aplicație/mail intern** la acceptare lucrare → migrare automată date proiect

**Pagini de creat (în ordine de impact):**
1. `/projects-database` — DB proiecte cu coloane (P0)
2. `/marketplace` + `/marketplace/jobs/:id` — engine A (P0)
3. `/inbox` — mesaje aplicație + migrare automată (P0)
4. `/marketplace/seap` — engine B (P1)
5. `/marketplace/agents` — engine C (P1)
6. `/charity` — engine D (P1)
7. `/notifications` — center cu badge (P2)
8. `/audit-trail` — cine/ce/când (P2)
9. `/calendar` — planificare probe/recepții (P2)
10. `/verifier` — role dedicat (P2)
11. `/team` — multi-user workspace (P2)
12. `/version-history/:doc_id` (P2)
13. `/cost-tracking` (P2)
14. `/workflow-approvals` (P2)

**Workflow autosave:** după fiecare 5 pagini noi → `./scripts/snapshot_session.sh` (snapshot VISION+PRD+test_creds).

---

## 🛠 TECH STACK & ENDPOINT-URI

### Backend (FastAPI · Motor MongoDB)
**Module:**
- `server.py` (2354 linii) — TODO refactor în `routes/`
- `models.py` · `industries.py` · `system_templates.py` · `plans.py` · `calc_engine.py`
- `ai_assistant.py` · `ai_developer.py` · `qes_provider.py` · `docx_processor.py`
- `signing.py` · `email_sender.py` · `auth.py` · `db.py`
- `verification.py` · `validators_ro.py` · `qr_generator.py` (V4.10)
- `pdf_export.py` · `demo_data.py` (V5.0) · `user_defaults.py` (V5.2)
- `github_push.py` · `handoff.py`

**Endpoint-uri cheie:**
```
POST   /api/auth/register | /api/auth/login | /api/auth/logout
GET    /api/auth/me
GET/PUT /api/users/me
GET    /api/industries (8 active) | /api/plans
CRUD   /api/projects (active project switcher)

GET/PUT /api/project/gas/{subdomain}                    # 130+ câmpuri per subdomeniu
POST   /api/project/gas/{subdomain}/load-demo
GET    /api/project/gas/{subdomain}/completeness
GET    /api/project/gas/{subdomain}/portfolio
POST   /api/project/gas/{subdomain}/simulate-complete   # 7 faze + 79 doc aprobate

GET    /api/project/gas/flux/phases                     # status 7 faze
PUT    /api/project/gas/flux/{phase_key}                # update fază
POST   /api/project/gas/flux/{phase_key}/send           # V5.2
POST   /api/project/gas/flux/{phase_key}/print          # V5.2

GET/PUT /api/user/defaults                              # V5.2
POST   /api/project/bulk-generate                       # V5.2 PRO

GET/PUT /api/project/gas-connection                     # legacy 93 câmpuri
POST   /api/validate/ro                                 # CNP/CUI checksum

POST   /api/documents/generate                          # DOCX + QR
GET    /api/project/pdf                                 # PDF + QR
GET    /api/project/dossier/zip                         # tot proiectul ZIP

GET    /api/verify/public/{hash}                        # no-auth
POST   /api/certifications | GET /api/certifications

POST   /api/ai/parse | /api/ai/dev/plan
GET    /api/audit
POST   /api/dev/github/push                             # developer only
GET    /api/dev/handoff/export | POST /api/dev/handoff/push
```

### Frontend (React 19 + Tailwind)
**Pages:** Landing · Login · Register · Dashboard · Projects · ProjectData · TechnicalData · SmartCalc · Templates · TemplateEditor · Stamps · Certificates · Documents · EmailComposer · InternalCertifications · AIAssistantPage · AuditPage · Settings · **SettingsDefaults (V5.2)** · IndustriiGaze · GasSubdomain · GasConnection · **GasFluxComplet** · **Produse** · PublicVerify · Verification · Developer · DeveloperChat · DeveloperGithub · Pricing · LegalLayout · Termeni · Confidentialitate · Gdpr · AuthCallback

**Routing:** `/app/frontend/src/App.js` — 35+ rute protejate (sub `<ProtectedRoute>`) + 5 publice

**Component shell:** `AppShell.jsx` cu sidebar collapsible „Industrii" + sub-menu „Gaze naturale" + drawer mobile

### Database (MongoDB collections)
```
users · sessions · projects · project_status · industries · subdomains
templates · stamps · certificates · documents · emails
certifications_internal · plans · subscriptions · payments
ai_history · audit_logs · action_logs · gdpr_consents · gdpr_exports
gas_connection_details · user_defaults (V5.2)
```

### Critical info
- **NU folosi „StampDoc"** (purgat 100% din codebase)
- **NU suprascrie** `VISION_MANIFEST.md` — doar `APPEND`
- **URL-uri** întotdeauna din env (`REACT_APP_BACKEND_URL` / `FRONTEND_BASE_URL`)
- **Datetime** `datetime.now(timezone.utc).isoformat()` peste tot
- Stripe e `sk_test_emergent` — production: schimbă cu `sk_live_...` (no code changes)

### Backups
- `/app/memory/vision_backups/` — snapshots auto la 5 pagini (rotire 50)
- `/app/scripts/auto_backup.sh` — script manual
- `/app/scripts/snapshot_session.sh` — NEW V5.3, rulat după fiecare batch de 5 pagini

---

## 🎯 IMEDIAT (la primul prompt în cont nou)

Run order recomandat:
```
1. Citește VISION_MANIFEST.md (1264 linii — focus pe v1.12.0 la final)
2. Citește PRD.md (memory/)
3. Verifică `/app/backend/.env` cu MONGO + EMERGENT_LLM_KEY
4. sudo supervisorctl status (toate 4 UP: backend, frontend, mongodb, code-server)
5. curl http://localhost:8001/api/  → așteptat: {"app":"...","version":"5.2","status":"ok"}
6. Login dev (Test12345) → preview URL → verifică sidebar Industrii / Gaze / Setări implicite
7. Începe V5.3 P0: /projects-database
```

## ⚠ BACKLOG BLOCAT PE USER

- Stripe `sk_live_...` (User → Stripe Dashboard)
- DNS `.eu.org` aprobare (~7 zile)
- Google Search Console verification
- Deploy GRATUIT pe cont vechi: Push GitHub din cont nou → Pull pe cont vechi → Re-deploy
