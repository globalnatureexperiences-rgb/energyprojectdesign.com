# Energy Project Design Services — PRD

## Original Problem Statement
B2B SaaS for Romanian engineering documentation, starting with **gas naturale** (branșamente, extinderi, instalații utilizare). Architecture supports multi-industry extension (electrical, water/sewage, civil, telecom).

## User Choices
- UI: Romanian
- Email: Gmail SMTP, per-user creds
- Payments: Stripe with EUR (currently `sk_test_emergent`, ready for `sk_live_...`)
- Real company: **ENERGY PROJECT DESIGN SRL · CUI 43151074 · J40/12982/2020 · Str. Lt. Alexandru Popescu nr. 9B, Sectorul 3, București**
- Digital signature: local PKCS#12 + QES scaffold (certSIGN/DigiSign/Trans Sped)
- Auth: JWT email/password + Emergent Google OAuth + GDPR consent
- Developer account: **`dragosserban95@gmail.com`** (auto-detected, plan=`developer`, lifetime)

## Architecture
- Backend: FastAPI + MongoDB (motor); modules: `industries.py`, `system_templates.py`, `plans.py`, `calc_engine.py`, `ai_assistant.py`, `ai_developer.py`, `qes_provider.py`, `docx_processor.py`, `signing.py`, `email_sender.py`, `auth.py`, `db.py`
- Frontend: React 19 + Tailwind, IBM Plex Sans/Mono, amber #FFB300, Swiss/brutalist
- Per-user **active project** drives all operational pages
- System-seeded DOCX templates available for all users (clone to library)

## Industries (8 catalogued)
1. ✅ **Gas naturale** (active) — 5 subdomenii active: Branșamente, Instalații utilizare, Extinderi conductă, Studii fezabilitate, Înlocuiri/modernizări
2. ⏳ Electrică (coming_soon)
3. ⏳ Apă & canalizare (coming_soon)
4. ⏳ Construcții civile (coming_soon)
5. ⏳ Telecom (coming_soon)
6. ⏳ Fotovoltaice (coming_soon)
7. ⏳ Construcții (coming_soon)
8. ⏳ Infrastructură feroviară (coming_soon)

## Imported from upstream repo (dragosserban95/Energy-Project-Design)
- VGD/RTE detail fields: atestat_vgd, data_verificare_vgd, status_vgd, observatii_vgd, autorizatie_rte, data_verificare_rte, status_rte, observatii_rte
- 3 additional industries matching the locked profiles list (Fotovoltaice, Construcții, Infrastructură feroviară)
- 2 additional system templates: certificare_vgd, certificare_rte
- Dual placeholder syntax support: `{{var}}` AND `<var>` (the upstream repo uses `<>`)

## Implemented (2026-02, V4.5+V4.6)
- ✅ 10 EUR plans (Basic 99 → Societate 399 + Developer)
- ✅ Multi-project CRUD + active project switcher in header + archive/restore/delete
- ✅ Industry & subdomain selector on project creation (validated server-side)
- ✅ Date proiect (14 required fields + completion score)
- ✅ Date tehnice + Calcul inteligent (6 smart boxes with formulas, sources, override)
- ✅ 4 system templates pre-seeded for gas engineering (Cerere racordare, Memoriu tehnic, Borderou, Adresă OSD)
- ✅ Clone-to-library workflow for system templates
- ✅ Templates / Stamps / Certificates PKI / Documents with Print button
- ✅ Email composer with 7 templates + role-based recipients + placeholder resolution
- ✅ Internal Certifications (SHA-256 + role + signer + timestamp)
- ✅ AI Assistant — intent parser (13 intents) with command-packet preview
- ✅ AI Developer panel (Plan Mode only — no auto-apply) with OpenAI BYOK enrichment, safety rules, handoff list (Emergent/Claude/ChatGPT/Codex)
- ✅ Verifică documentație — 8-check scoring engine + JSON export
- ✅ Audit interfață — 13+ pages with plan-access flags
- ✅ Settings: per-user Gmail config + QES credentials forms (per provider)
- ✅ Legal pages with real ENERGY PROJECT DESIGN SRL data
- ✅ GDPR consent required at register; /gdpr/export + /gdpr/account DELETE
- ✅ Developer auto-detection across email/password AND Google OAuth

## Testing
- **67/67 backend pytest pass** (27 regression + 20 v4.5 + 20 v4.6)

## Backlog
- P1: Encrypt `qes_credentials` at rest (Fernet/KMS)
- P1: Implement real certSIGN/DigiSign/Trans Sped subclasses (needs API contract)
- P1: Switch to Stripe live key (`sk_live_...`)
- P1: Refactor auth → httpOnly cookies (`AuthContext.jsx`, `auth.py`, `server.py`, `api.js`)
- P2: PDF export alongside DOCX ✅ DONE (reportlab)
- P2: Team workspaces with role inheritance
- P2: Activate electrical / water-sewage / civil / telecom industries
- P2: Public verification page `/verify/{doc_id}`
- P3: Encrypt action_logs and gmail_app_password at rest

## V4.8 — Cross-account Emergent transfer + security + breadth (2026-02-06)
- ✅ `render.yaml` blueprint pentru auto-deploy Render (backend + frontend static)
- ✅ `backend/github_push.py` + `POST /api/dev/github/push` — developer push direct în repo
- ✅ Pagina `/developer/github` cu UI completă: status repo, lista commits, formular push fișiere
- ✅ `backend/handoff.py` + `GET /api/dev/handoff/export` + `POST /api/dev/handoff/push`
- ✅ Buton "Salvează în GitHub" pe pagina developer → commit-uie `HANDOFF_FOR_NEXT_EMERGENT.md` în rădăcina repo-ului
- ✅ 120+ fișiere push-uite în [`dragosserban95/Energy-Project-Design`](https://github.com/dragosserban95/Energy-Project-Design)
- ✅ **Refactor auth → httpOnly Secure SameSite=None cookies** (XSS-safe; token nu mai e în localStorage)
- ✅ **Refactor `verify_documentation()`** (93 linii → modulul `verification.py` cu helper pure-function pentru fiecare check)
- ✅ **Refactor `Developer.jsx`** (185 linii → 1 page + 3 sub-componente focusate: AccessDenied, ResultPanel, Sidebar)
- ✅ **Activare toate 8 industriile**: Gaze (5 subdom), Electrică (5), Apă & canalizare (5), Construcții civile (3), Telecomunicații (3), Fotovoltaice (4), Construcții imobile (5), Infrastructură feroviară (4) = **34 subdomenii active**
- ✅ CORS configurat pentru cookies cross-site (regex pentru `emergentagent.com`, `onrender.com`, `localhost:3000`)

## Handoff (for any AI / human developer)
- Code root: `/app/` (backend `/app/backend`, frontend `/app/frontend`)
- API base: `${REACT_APP_BACKEND_URL}/api` (Kubernetes ingress, all backend routes start with `/api`)
- DB: MongoDB via `MONGO_URL` env var
- Tests: `pytest /app/backend/tests/ -v`
- Restart: `sudo supervisorctl restart backend|frontend`
- Compatible AI agents to continue: Emergent E1, Anthropic Claude, OpenAI ChatGPT, OpenAI Codex/Copilot

### Adding a new industry
1. Add entry in `/app/backend/industries.py` `INDUSTRIES` dict with `status='active'` and subdomains with `active=True`
2. Add system templates in `/app/backend/system_templates.py` (builder + entry in `SYSTEM_TEMPLATES`)
3. No frontend changes needed — `/proiecte` page auto-discovers via `GET /api/industries`

### Adding a new QES provider
1. Implement subclass in `/app/backend/qes_provider.py` (set `status='active'` in `info()`)
2. Register in `PROVIDERS` dict
3. Add credential field schema in `/app/frontend/src/pages/Settings.jsx` `QES_FIELDS`


## V4.9 — Public Verification + i18n Vision (2026-06-06, sesiune curentă)
**Sesiune de continuare cont nou (preluare HANDOFF_FOR_NEXT_EMERGENT.md):**
- ✅ Import complet codbase din `dragosserban95/Energy-Project-Design` (branch `main`) → `/app/`
- ✅ Setup environment: deps instalate, `.env` populat cu Emergent LLM Key + MongoDB local + placeholder pentru Stripe/Gmail/GitHub
- ✅ Servicii repornite (backend + frontend); preview rulează OK
- ✅ Login developer testat (`dragosserban95@gmail.com` / `Test12345` → plan=developer, lifetime)
- ✅ **Public Verification Page** `/verify/:hash` (P2 backlog finalizat):
  * Backend: `GET /api/verify/public/{cert_hash}` — no-auth, validează SHA-256, returnează metadata non-PII (rol, semnatar, titlu, dată, firmă)
  * Frontend: pagină publică standalone (`PublicVerify.jsx`) cu UX clar — status AUTENTIC (verde) / NEGĂSITĂ (roșu), buton copy hash, link spre landing
  * Use case: link/QR code stampat pe documente generate → terți pot valida instant fără cont
- ✅ Bump versiune platformă: `4.7` → `4.9` (root + version_status endpoint)
- ✅ APPEND la `/app/VISION_MANIFEST.md`: secțiune v1.5.0 — **V5+ Internaționalizare** (i18n RO/EN/DE/IT/FR/ES/HU/PL, standarde EU/UK/US, valute multiple, AI multi-limbă, template-uri regionale). Status: foaie de parcurs P4+, fără implementare în V4.x. Identitate "Energy Project Design" păstrată indiferent de limbă.

## Backlog actualizat (post V4.9)
- P0: Adresă reală Google search + backup (din viziune) — blocat pe acțiune utilizator (Google Search Console)
- P1: Encrypt `qes_credentials` at rest (Fernet/KMS) — următor candidat
- P1: Implement real certSIGN/DigiSign/Trans Sped subclasses — blocat pe contract API
- P1: Switch to Stripe live key — blocat pe cheie utilizator
- P2: Team workspaces with role inheritance
- P2: Generate QR code SVG embedded în PDF/DOCX cu URL `/verify/{hash}` — extensie naturală a V4.9
- P3: Encrypt `action_logs` și `gmail_app_password` at rest
- P4+: i18n (vezi VISION_MANIFEST v1.5.0)

## Testing
- 67/67 backend pytest pass (din PRD anterior) — n-am rulat suita completă în această sesiune
- Manual smoke-test: register, login, /auth/me, /industries (8 active), /plans (9 EUR), /certifications POST + verify public — toate OK
- Frontend: landing, login flow, dashboard developer, /verify/:hash (both AUTENTIC + NEGĂSITĂ states) — toate OK vizual


## V4.10 — Cadru legal exhaustiv Branșamente + QR public (2026-06-06, continuare)
**Sesiune după preluare — user a cerut explicit (citat parafrazat): "Proiectarea completa a paginii de bransamente. ar fi genial ca acest cod qr sa fie disponibil pe orice document pentru a putea avea acces la el din platforma sau link unic.":**

- ✅ **Pagina exhaustivă `/gaze/bransamente`** (P1 nouă — cadru legal complet pilot):
  * Backend `models.GasConnectionDetailsIn` — **93 câmpuri în 9 secțiuni** mapate 1:1 pe formularele oficiale ANRE/OSD:
    - Solicitant (16) · Imobil (16) · Consum (11) · Tehnic branșament (10) · VGD (7) · RTE (7) · OSD (7) · Contracte (8) · Documente (11)
  * Validatori CNP/CUI cu checksum corect ANAF (`validators_ro.py` + `POST /api/validate/ro`)
  * Endpoint `GET/PUT /api/project/gas-connection` cu completion per secțiune + global
  * Frontend cu accordion, select-uri populate cu valori reale (DN 20-110, contoare G-1.6 până la G-25, OSD-uri reale, categorii VGD/RTE)
  * Live-validare CNP/CUI on blur cu feedback vizual (border verde/roșu)
  * Sidebar: link nou „Branșamente gaze (complet)" sub Operațional

- ✅ **QR Code public PE TOATE documentele generate** (P2 din backlog V4.9 → finalizat):
  * Bibliotecă `qrcode[pil]` 8.2 instalată
  * `qr_generator.py` — helper cu `build_verify_url` și `generate_verify_qr`
  * `docx_processor.append_verification_qr` — adaugă la final document un block centrat: titlu „VERIFICARE PUBLICĂ", QR centrat, URL text, hash SHA-256 mono-font
  * `pdf_export` — secțiune dedicată la finalul PDF-ului cu QR + explicație + URL + hash
  * `/documents/generate` auto-creează cert intern + injectează QR în DOCX
  * `/project/pdf` auto-creează cert + injectează QR în PDF
  * QR-urile pointează spre **`https://design-energy.emergent.host/verify/{hash}`** (URL live)

- ✅ **URL live actualizat în întregul proiect:**
  * `backend/.env`: `FRONTEND_BASE_URL=https://design-energy.emergent.host`
  * `qr_generator.py`: fallback live URL
  * `handoff.py`: referințe site
  * `test_credentials.md`: ambele URL-uri (preview + live)

- ✅ Bump versiune `4.9` → `4.10` (root + version_status)
- ✅ APPEND VISION_MANIFEST v1.6.0: cadru legal exhaustiv (pilot Branșamente) + v1.5.1 (domeniu gratuit cu „energyprojectdesign" — 5 opțiuni evaluate)

## Backlog actualizat (post V4.10)
- 🟢 PILOT DEMOSTRAT (Branșamente gaze): cadrul legal complet funcționează — replicabil
- P1: Replicare cadru legal complet pe celelalte 7 industrii (33 subdomenii) — ~100h muncă
- P1: Domeniu gratuit `.eu.org` aprobare (~7 zile, depinde de utilizator) sau Cloudflare Pages
- P1: Stripe live key (depinde de utilizator)
- P2: QR SVG vector în loc de PNG raster (mai mic în DOCX/PDF, scalabil)
- P2: Team workspaces
- P3: Encrypt qes_credentials la rest cu Fernet
- P4+: i18n (vezi VISION_MANIFEST v1.5.0)

## V4.11 — Restructurare totală navigare + 5 subdomenii gaze + Flux complet + Mobile (2026-06-06)
**Sesiune post-feedback critic user — „interfata e varza":**

### Implementări (toate verificate vizual + funcțional)
- ✅ **Eliminat StampDoc.ro complet** din 10 fișiere → înlocuit cu „Energy Project Design"
  * Login.jsx (header desktop + mobile), Register.jsx (×2), LegalLayout.jsx (×2), Documents.jsx, Settings.jsx, TemplateEditor.jsx, Gdpr.jsx, backend/server.py FastAPI title
- ✅ **AppShell refactor complet** — sidebar nou cu:
  * Secțiune **„Industrii"** (NEW) cu meniu extensibil **„Gaze naturale"** (deschis by default când matched route)
  * 5 sub-link-uri: Branșamente, Extinderi conductă, Instalații utilizare, Studii fezabilitate, Modernizări/Înloc./Devieri
  * + Flux complet documentație (CTA principal)
  * Component `ExpandableNav` reutilizabil
  * Branșamente MUTAT din Operațional la Industrii/Gaze
- ✅ **Mobile responsive** — sidebar `hidden md:flex` + drawer mobil cu hamburger button (`md:hidden`); padding/font/grid adaptat per breakpoint
- ✅ **5 subdomenii gaze IMPLEMENTATE**:
  * Backend: `GET/PUT /api/project/gas/{subdomain}` — date persistente per subdomeniu
  * Frontend: `GasSubdomain.jsx` componentă reutilizabilă (9 secțiuni — 7 comune + consum/tehnic specifice per subdomeniu)
  * Câmpuri specifice ANRE/OSD per subdomeniu (debit, DN, contoare specifice etc.)
- ✅ **Flux complet documentație cap-coadă** (cerere principală user):
  * Backend: 7 faze oficiale conform Legea 50/1991 + Cod gaze ANRE
    1. Certificat de Urbanism · 2. Avize și acorduri · 3. Proiect tehnic + VGD · 4. Autorizație Construire · 5. Documentație execuție · 6. Dispoziție șantier · 7. Recepție + PIF
  * Endpoint `GET /api/project/gas/flux/phases` returnează stare cu started_at, completed_at, notes, doc_ids per fază
  * Endpoint `PUT /api/project/gas/flux/{phase_key}` pentru update fază
  * Frontend `GasFluxComplet.jsx` cu wizard linear: progress bar global, faze locked sequential, panou detaliu cu notițe + doc-types necesare, butoane Salvează/Marchează finalizată/Redeschide
- ✅ **Pagină hub `/industrii/gaze`** cu CTA principal Flux complet + grid 5 cards subdomenii
- ✅ **Backup system manual**: `/app/scripts/auto_backup.sh` + director `/app/memory/vision_backups/` cu snapshots VISION + PRD + test_credentials, rotire automată ultimele 50
- ✅ Bump versiune **4.10 → 4.11** (root API, version_status, label sidebar)
- ✅ APPEND VISION_MANIFEST v1.7.0 + v1.7.1 (păstrând protecția anti-suprascriere din v1.4.0)

### Răspunsuri și clarificări user
- **Domeniu**: `.emergent.host` subdomain NU poate fi schimbat → rămânem pe `design-energy.emergent.host` (URL live activ). Userul a fost informat de toate variantele gratuite (Cloudflare Pages, `.eu.org`) pentru viitor — pe lista de priorități.
- **Backup-uri 2 min**: Emergent NU oferă nativ → implementat workaround manual cu script.
- **Free deploy slot**: 1 disponibil în cont (vechiul deploy este pe alt cont al userului).

### Backlog actualizat (post V4.11)
- 🟡 Date proiect activ + Date tehnice (paginile generice din Operațional) — rămân cu form-uri lite. Pot fi unificate cu noua structură gaze sau lăsate pentru proiecte non-gaze.
- 🟡 Validarea că Branșamente (cele 93 câmpuri) funcționează prin noua rută `/industrii/gaze/bransamente` (rută activă: ✓)
- 🟢 Template-uri DOCX cu placeholder-e pentru cele 93+ câmpuri (next session)
- 🟢 SEO: sitemap.xml + Open Graph pentru ca site-ul să fie găsibil pe Google
- 🟢 i18n (v1.5.0, V5+) — backlog
- 🟢 Domeniu gratuit `.eu.org` aprobare (depinde de user — ~7 zile)
- 🟢 Stripe live key (depinde de user)


## URLs live (V4.10)
- **🚀 Live Emergent Host:** https://design-energy.emergent.host
- **🛠 Preview Emergent dev:** https://dragos-energy-work.preview.emergentagent.com
- GitHub repo (public): https://github.com/dragosserban95/Energy-Project-Design


## V4.12 — Deep research + autocorector + SEO + capitole memoriu tehnic (2026-06-06)
**Cerere user: „deep search internet + deep check viziune + memorează tot":**

### Implementat în această sesiune
- ✅ **Deep web search** documentații tehnice reale (Ord. ANRE 89/2018 NTPEE, HG 907/2016, ENGIE PTh, Distrigaz Sud, DELGAZ, primării) → 7 capitole obligatorii memoriu tehnic identificate
- ✅ **+7 secțiuni „Memoriu tehnic" comune** pe toate 5 subdomenii gaze (~40 câmpuri noi):
  * Cap.1 Date generale obiectiv (denumire, scop, beneficiar, categorie importanță A/B/C/D, clasă seismică I-IV)
  * Cap.2 Situație existentă (rețea, presiuni, capacitate, consumatori)
  * Cap.3 Necesitate & oportunitate
  * Cap.4 Criterii proiectare (normative NTPEE/EN-12007/EN-1775, presiuni, temperaturi)
  * Cap.5 Studiu geotehnic (categorie teren, ag, Tc, riscuri)
  * Cap.6 PSI & siguranță (ventilare, detecție scăpări, evacuare gaze arse)
  * Cap.7 Probe execuție (rezistență, etanșeitate, fluid testare)
  * Total câmpuri per subdomeniu: **~130** (de la 93 inițial Branșamente)
- ✅ **Autocorector sintactic discret** — hook `useSpellCheck`:
  * Toggle ACTIV/DEZACTIVAT vizibil în partea de sus a fiecărei pagini
  * Persistă în localStorage
  * Aplicat automat pe text + textarea, exclus email/number/date
- ✅ **SEO foundation** complet:
  * `sitemap.xml` refăcut cu URL-urile reale V4.11 (industrii/gaze/* + flux complet)
  * `robots.txt` corect — permite public, blochează app privat
  * Open Graph + Twitter Card + Canonical URL actualizate cu `design-energy.emergent.host`
  * Schema.org Organization + Service URL-uri actualizate
- ✅ **Backend `GasConnectionDetailsIn`** cu `extra="allow"` — primește orice câmp suplimentar
- ✅ **VISION_MANIFEST v1.8.0** APPEND cu deep check complet:
  * Cadrul universal META-VIZIUNE pentru replicare industrie/țară
  * Lista industrii viitoare prioritizate (RO + EU + UK)
  * 7 procese standard pentru orice industrie nouă
  * Reafirmare identitate stabilă „Energy Project Design"
- ✅ Bump versiune **4.11 → 4.12**
- ✅ Backup-uri: **26 snapshots** auto în această sesiune

### Răspuns la cererile repetate ale userului
| Cerere | Repetată | Status |
|--------|----------|--------|
| Continuă cele 4 subdomenii cadru legal | 1x | ✅ Parțial — toate 5 au acum 16 secțiuni + cele 7 memoriu tehnic; pot fi extinse cu câmpuri specifice |
| Template-uri DOCX 7 faze | 2x | 🟡 BACKLOG (14-20h estimate) — programat sesiune viitoare |
| SEO sitemap + Open Graph | **3x** | ✅ DONE |
| Deploy pe live V4.11+ | **3x** | ⚠️ ACȚIUNE USER (butonul Deploy din Emergent UI) |
| Domeniu `.eu.org` gratis | 2x | ⚠️ ACȚIUNE USER (nic.eu.org, ~7 zile aprobare) |


## V5.0 — Pagina Produse + Demo real + Completeness + ZIP + Extended fields (2026-06-06)
**Cerere user: „pagina Produse export documente secretizate + deep search 4 subramuri + simulare proiect + funcții lipsă":**

### Implementat (MARE)
- ✅ **Deep web search** (10+ surse reale): NTPEE 2018, HG 907/2016, CPL Concordia, primăria Bălești, UBB Cluj, Distrigaz Sud, Transgaz → date extras pentru toate subdomeniile
- ✅ **+46 câmpuri specifice noi** (Extinderi +10, Instalații utilizare +11, Studii fezabilitate +13, Modernizări +12)
- ✅ **Pagina „Produse"** (`/produse`) cu 5 tab-uri subdomenii, portfolio anonimizat, completeness checker, demo loader, ZIP download
- ✅ **Demo Project Loader** (5 funcții — `demo_data.py`):
  * Branșamente: 94% completare instant (Aleea Trandafirilor 27, DN 32, G-4)
  * Studii fezabilitate: comuna Zâmbetul cu VAN 1.24M EUR, IRR 8.7%, PNRR-C5 60%
  * Modernizări: Pipe Bursting pe Calea Vitan
- ✅ **Completeness Checker** — score% + issues critice + warnings + 16+ verificări
- ✅ **Portfolio anonymization** — date sensibile → placeholder-e, info publică păstrată
- ✅ **ZIP Dossier Export** — manifest JSON + raport PDF cu QR + DOCX-uri + README (testat: 14 KB)
- ✅ **VISION v1.9.0** APPEND cu META-VIZIUNE 10-pași pentru orice industrie/țară viitoare
- ✅ Bump versiune **4.12 → 5.0** (major release)
- ✅ 38 backup-uri în această sesiune

### Endpoint-uri noi V5.0
- `POST /api/project/gas/{subdomain}/load-demo` — încarcă date demo
- `GET /api/project/gas/{subdomain}/completeness` — verificare completitudine
- `GET /api/project/gas/{subdomain}/portfolio` — date anonimizate
- `GET /api/project/dossier/zip` — descarcă tot proiectul ca ZIP


## V5.1 — Flux extins 79 documente + Simulare 1:1 + Răspuns deploy (2026-06-06)
**Cerere user: „toate documentele reale (acord drum, aviz Poliție Rutieră, DTAC, PTH editabil, carte tehnică, predare amplasament, ISC, PV-uri) + simulează proiect identic cu unul real":**

### Implementat
- ✅ **Flux extins de la 21 → 79 documente** pe 7 faze (toate documentele oficiale enumerate de user):
  * Faza 1 (9 doc): CU + anunț primărie + anunț presă
  * Faza 2 (16 doc): toate avizele + **acord administrator drum** (național/județean/local) + **aviz Poliție Rutieră**
  * Faza 3 (11 doc): memoriu + calcule + planuri + VGD
  * Faza 4 (8 doc): **DTAC + PTH editabilă + AC + aviz ISC** + anunț execuție
  * Faza 5 (10 doc): **PV predare amplasament + comunicare ISC** + deviz + caiet sarcini
  * Faza 6 (14 doc): dispoziție + jurnal + **PV faze determinante + PV lucrări ascunse** + NDE
  * Faza 7 (11 doc): **PV recepție + PIF + Carte tehnică** + as-built + comunicare ISC finalizare
- ✅ **Status per document** (planificat/depus/aprobat/respins) cu dropdown UI și UI checklist colorat
- ✅ **Endpoint SIMULARE 1:1** `POST /api/project/gas/{subdomain}/simulate-complete`:
  * Populează datele subdomeniului + marchează toate 7 fazele complete + toate 79 documentele aprobate cu timestamps progresive (30 zile/fază)
- ✅ **Buton „SIMULARE 1:1"** pe pagina Flux complet cu select subdomeniu
- ✅ **VISION v1.10.0 APPEND** cu fluxul extins detaliat + răspuns deploy oficial Emergent
- ✅ Bump versiune **5.0 → 5.1**

### Răspuns la întrebarea „nu pot da deploy" (din support_agent oficial Emergent):
- Deploy-uri: **1 activ per cont** + **50 credite/lună** per aplicație
- Deploy-ul existent pe `design-energy.emergent.host` este legat de **alt cont** → ocupă slotul acelui cont, NU al celui curent
- **Soluția gratuită**: Push GitHub din contul curent → Login pe contul vechi → Pull din GitHub → Re-deploy (păstrează URL-ul fără cost)
- Deploy nou din cont curent: $20 = 100 credite minim
- Re-deploy/rollback: fără cost suplimentar


## V5.2 — Cerințe memorate (pentru implementare în sesiunea următoare)
**User a cerut explicit (memorat în VISION v1.11.0 și HANDOFF_FOR_NEXT_EMERGENT.md):**

### Features de implementat (P0-P2 prioritizate)
- **P0**: Setări implicite proiectant (`/settings/defaults`) — ștampilă olograf, atestat ANRE, recipienți standard per categorie (primării/OSD/verificator/ISC/intern), template email
- **P0**: Butoane inline pe fiecare fază Flux: 🖨 Print + ✍ Stamp + 📧 Send (cu email-uri nelimitate)
- **P0**: Endpoint `POST /api/project/phase/{key}/send` cu modal recipienți (preluați din defaults)
- **P0**: Plan PRO (+100 EUR/lună, total ~400 EUR) cu feature gate
- **P1**: Database proiecte (`/projects-database`) cu metadata (nr proiect, beneficiar, adresă, dată, serie avize cu import automat)
- **P1**: Bulk generate (PRO only) — toate 79 doc într-un ZIP
- **P1**: Auto-nr proiect (EPD-2026/NNNN)
- **P2**: Auto-sign olograf + digital (PRO)
- **P2**: Verificator role
- **P2**: Multi-user collaboration cu role

### Productivitate țintă (user)
- **20-50 proiecte/zi** prin setări memorate + bulk operations
- Trimitere inteligentă cu recipienți alocați per fază sau prin defaults

### Push GitHub instruction
**User trebuie să apese butonul „Save to GitHub" din input chat** pentru a face push V5.1 → repo `dragosserban95/Energy-Project-Design`. Apoi pe contul vechi (cel cu deploy) face Pull + Re-deploy GRATIS.

### HANDOFF pregătit
`/app/HANDOFF_FOR_NEXT_EMERGENT.md` actualizat cu tot stack-ul, endpoint-urile, rutele, backlog V5.2 — gata pentru import în cont Emergent nou.
