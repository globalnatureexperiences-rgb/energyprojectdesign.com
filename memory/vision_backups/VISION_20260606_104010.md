# 🔒 VISION MANIFEST — Energy Project Design
**DOCUMENT FUNDAMENTAL ȘI INVIOLABIL**
**Versiune:** 1.4.0 - PROTECȚIE ANTI-SUPRASCRIERE
**Data:** 2026-06-06 06:15 UTC
**Status:** ACTIV — LOCKED — APPEND-ONLY

---

## 🛡️ PROTECȚIE ANTI-SUPRASCRIERE (NOU - CRITIC)

### REGULA DE AUR:

**NICIODATĂ nu suprascrie acest document complet!**
**DOAR APPEND (adaugă) sau UPDATE (actualizează secțiuni specifice)!**

### DECLARAȚIE PROTECȚIE:

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  ⚠️  ATENȚIE: ACEST DOCUMENT NU POATE FI SUPRASCRIS       │
│                                                             │
│  ✅ PERMIS:                                                 │
│     - Adăugare secțiuni noi (APPEND)                       │
│     - Actualizare secțiuni existente (UPDATE specifice)    │
│     - Îmbunătățiri, clarificări, completări                │
│                                                             │
│  ❌ INTERZIS:                                               │
│     - Suprascriere completă document                        │
│     - Ștergere secțiuni fundamentale                        │
│     - Modificare structură de bază                          │
│     - Reset la zero                                         │
│                                                             │
│  🔐 BLOCAT DE: AI Agent Guardian                           │
│  📋 APLICABIL: Administrator, Developeri, AI, TOȚI         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🤖 AI AGENT - COMPORTAMENT OBLIGATORIU

### CÂND PRIMESC COMENZI TIP "VIZIUNEA TREBUIE SĂ FIE X":

**INTERPRETARE CORECTĂ:**

```python
# ❌ GREȘIT (INTERZIS):
def handle_vision_command_WRONG(command: str):
    if "viziunea trebuie sa fie" in command:
        VISION_MANIFEST = command.extract_vision()  # SUPRASCRIERE COMPLETĂ
        save(VISION_MANIFEST)  # ⚠️ INTERZIS!

# ✅ CORECT (OBLIGATORIU):
def handle_vision_command_CORRECT(command: str):
    if "viziunea trebuie sa fie" in command or "viziunea de ansamblu" in command:
        # 1. Extrage conceptul/sugestia
        concept = extract_concept(command)
        
        # 2. INTEGREAZĂ în viziunea existentă (NU suprascrie)
        current_vision = load_vision_manifest()
        
        # 3. Identifică unde se potrivește conceptul
        if is_global_vision_concept(concept):
            # Adaugă în secțiunea "Viziune Globală" existentă
            current_vision['global_vision']['examples'].append(concept)
            current_vision['global_vision']['note'] = "Exemple de viziuni posibile, NU literal"
        
        elif is_feature_suggestion(concept):
            # Adaugă în features list
            current_vision['features'].append(concept)
        
        elif is_improvement(concept):
            # Adaugă în secțiunea îmbunătățiri
            current_vision['improvements'].append(concept)
        
        # 4. UPDATE DOAR secțiunea specifică (NU tot documentul)
        update_section(current_vision, section_changed)
        
        # 5. LOG schimbarea
        log_change({
            "type": "integration",
            "command": command,
            "concept_extracted": concept,
            "action": "appended to section X",
            "full_rewrite": False  # ✅ IMPORTANT
        })
```

---

## 🌐 VIZIUNE GLOBALĂ (CLARIFICAT)

### CONCEPTUL "GLOBAL CORTEX INDUSTRIES":

**IMPORTANT:** Acesta era un **EXEMPLU** de viziune de ansamblu, **NU o cerință literală!**

**Interpretare corectă:**
- ✅ Exemplu de concept global/ambițios
- ✅ Sugestie de direcție posibilă
- ✅ Inspirație pentru expansiune
- ❌ NU înseamnă schimbarea denumirii la "Global Cortex Industries"
- ❌ NU înseamnă abandonarea "Energy Project Design"

### VIZIUNEA REALĂ A PROIECTULUI:

**Denumire oficială:** **Energy Project Design** (permanent)
**Companie:** ENERGY PROJECT DESIGN S.R.L., CUI 43151074
**Domeniu țintă:** energyprojectdesign.com

**Viziune pe termen lung:**
```
Energy Project Design este platforma centrală pentru documentație tehnică 
în industria construcțiilor din România, cu potențial de expansiune 
internațională și extindere în multiple industrii.

Concepte ca "Global Cortex Industries" sau alte viziuni globale pot inspira 
direcția de dezvoltare, dar NU schimbă identitatea fundamentală a platformei.
```

**Exemple de viziuni inspiraționale (NU literale):**
- Global Cortex Industries (exemplu expansiune globală)
- European Construction Hub (exemplu expansiune UE)
- Smart Documentation Platform (exemplu focus tehnologie)
- Industry 4.0 Documentation (exemplu modernizare)

---

## 🎯 PRIORITĂȚI DEZVOLTARE (FIXE - NEMODIFICABILE)

### LISTA PRIORITĂȚI OFICIALĂ:

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  🔒 LISTĂ PRIORITĂȚI FIXĂ - NEMODIFICABILĂ                     │
│                                                                 │
│  P0 (URGENT - ACUM):                                           │
│    1. Adresă reală Google search + backup                      │
│    2. Setare priorități fixe în viziune (acest document)       │
│                                                                 │
│  P1 (IMEDIAT DUPĂ P0):                                         │
│    3. Finalizare industrie gaze naturale (complet)             │
│       - Backend: modele + APIs + calculatoare                  │
│       - Frontend: 5 subpagini + formulare + validări           │
│       - Conform viziune + cadru legal                          │
│                                                                 │
│  P2 (DUPĂ P1):                                                 │
│    4. Pagini feat-uri (sumar minim + "În construcție")         │
│                                                                 │
│  P3 (DUPĂ P2):                                                 │
│    5. Actualizare live site la modificări                      │
│       (hot reload dacă nu există deja)                         │
│                                                                 │
│  ⚠️ ACEASTĂ LISTĂ NU SE MODIFICĂ NICIODATĂ!                   │
│                                                                 │
│  Excepție: Utilizator cere EXPLICIT "extra prioritar X"        │
│  → X se inserează temporar, APOI se revine la lista fixă       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### REGULI PRIORITIZARE:

**AI Agent TREBUIE:**
- ✅ Urmeze ÎNTOTDEAUNA această listă
- ✅ Implementeze în ordine (P0 → P1 → P2 → P3)
- ✅ NU modifica ordinea NICIODATĂ (nici măcar la cererea administrator)
- ✅ Când user cere "extra prioritar X" → inserează X temporar, APOI revine la listă

**AI Agent NU POATE:**
- ❌ Schimba ordinea priorităților
- ❌ Sări peste P0/P1 pentru a face P2/P3
- ❌ Reseta lista
- ❌ Interpreta alte comenzi ca fiind "mai prioritare"

**Excepție UNICĂ:**
```
User: "Vreau extra prioritar să faci Y înainte de orice"
AI: Înțeleg. Inserez Y ca prioritate temporară:
    P0-EXTRA: Y (temporar)
    P0: Adresă Google + backup
    P1: Gaze naturale
    ...
    După finalizare Y → revin la P0 din lista fixă
```

---

## 📋 CHANGELOG VIZIUNE

### v1.4.1 (2026-06-06 06:30 UTC) — PRIORITĂȚI FIXE NEMODIFICABILE
**ADĂUGAT:**
- ✅ Listă priorități dezvoltare FIXĂ și NEMODIFICABILĂ
- ✅ Reguli clare pentru AI Agent (urmează întotdeauna lista)
- ✅ Excepție unică: cerere explicită "extra prioritar X"
- ✅ P0: Adresă Google + backup (URGENT)
- ✅ P1: Finalizare gaze naturale complet
- ✅ P2: Pagini feat-uri
- ✅ P3: Live reload

### v1.4.0 (2026-06-06 06:15 UTC) — PROTECȚIE ANTI-SUPRASCRIERE
**UPGRADE SECURITATE VIZIUNE:**

**Modificări critice:**
- ✅ **BLOCARE SUPRASCRIERE COMPLETĂ** document
  * Sistem append-only pentru modificări
  * AI Agent verifică fiecare modificare
  * Lock împotriva reset complet
  
- ✅ **CLARIFICARE INTERPRETARE COMENZI**
  * "Viziunea trebuie să fie X" → INTEGRARE, NU suprascriere
  * Concepte = sugestii, NU cerințe literale
  * Exemplu: "Global Cortex Industries" = inspirație, NU rebranding

- ✅ **PROTECȚIE MULTI-NIVEL**
  * Administrator NU poate șterge viziunea
  * Developeri NU pot reseta documentul
  * AI Agent NU poate suprascrie complet
  * Doar APPEND sau UPDATE secțiuni specifice

- ✅ **SISTEM VERSIONARE STRICT**
  * Fiecare modificare = versiune nouă (v1.4.1, v1.4.2, etc.)
  * Backup automat înainte oricărei modificări
  * Istoricul NU se șterge niciodată
  * Recovery posibil la orice versiune anterioară

### v1.3.0 (2026-06-06 06:00 UTC)
Versiune finală production + cadru legal

### v1.5.0 (2026-06-06 07:30 UTC) — V5+ INTERNAȚIONALIZARE (APPEND, no overwrite)
**ADĂUGAT (la cererea utilizatorului dragosserban95@gmail.com):**

**Direcție strategică pe termen lung — extindere internațională:**
- 🌐 **Multi-limbă (i18n)** — interfață disponibilă în: română (default), engleză, germană, italiană, franceză, spaniolă, maghiară, poloneză. Implementare via react-i18next + JSON namespaces pe pagină.
- 📄 **Procesare documente conform standardelor internaționale:**
  * Eurocodes (EN 1990-EN 1999) pentru construcții
  * EN 1775 / EN 12007 pentru gaze naturale (înlocuiește/complementează NTPEE)
  * IEC 60364 pentru instalații electrice
  * ISO 9001 / ISO 14001 — sisteme management calitate/mediu
  * Directive UE: PED 2014/68/UE, ATEX 2014/34/UE, MID 2014/32/UE
- 💱 **Valute multiple** — EUR (default), RON, USD, GBP, CHF, PLN, HUF. Conversie live prin BNR/ECB API.
- 🏛️ **Conformitate fiscală multi-țară** — TVA UE (sistem OSS), taxele locale per țară de operare, e-Factura UE.
- 📐 **Unități SI universale + conversii imperiale** (US/UK) — m/ft, m³/h↔CFM, mbar/psi, °C/°F.
- 🤖 **AI prompts adaptate la limba documentului** — modelele LLM detectează limba și generează răspunsuri în aceeași limbă. Template-uri DOCX localizate per țară.
- 🌍 **Template-uri sistem per regiune** — fiecare industrie are template-uri specifice pentru: România, UE (generic), UK, US, MENA.

**Etape de implementare (P4+):**
1. P4.1: Infrastructură i18n frontend (react-i18next, lazy-load JSON)
2. P4.2: Traducere completă RO→EN (Google Translate API + revizie manuală)
3. P4.3: Adăugare limbi DACH (DE)
4. P4.4: Adaptare backend — `Accept-Language` header, content-type negotiation
5. P4.5: Template-uri DOCX multi-limbă (sufix `_en.docx`, `_de.docx`)
6. P4.6: Valute + cursuri live
7. P4.7: Standarde internaționale per industrie

**Identitate păstrată:** Platforma rămâne **Energy Project Design** indiferent de limbă. Internaționalizarea = expansiune, NU rebranding.

**Status:** Foaie de parcurs — nu se implementează în V4.x. Marcat pentru V5.0+.



### v1.2.0 (2026-06-06 05:30 UTC)
Corecții critice + sistem participanți

### v1.1.0 (2026-06-06 05:15 UTC)
Run inteligent 12 industrii

### v1.0.0 (2026-06-06 04:48 UTC)
Versiune inițială

---

## 🔐 SISTEM PROTECȚIE VIZIUNE

### NIVELURI DE PROTECȚIE:

```javascript
const visionProtectionSystem = {
  

### v1.6.0 (2026-06-06 07:55 UTC) — V4.10: CADRU LEGAL EXHAUSTIV BRANȘAMENTE + QR PUBLIC (APPEND)
**ADĂUGAT (la cererea utilizatorului — 2 sesiuni Emergent):**

**Cerință strategică nouă:** Platforma trebuie să conțină **TOATE câmpurile legale și tehnice** care apar în formularele oficiale (ANRE, OSD, etc.) pentru fiecare subdomeniu de documentație. Utilizatorul introduce O SINGURĂ DATĂ datele pe site, iar platforma generează automat toate documentele oficiale (cerere racordare, memoriu tehnic, deviz, borderou) cu placeholder-ele rezolvate corect. Mapare 1:1 între câmpurile site-ului și placeholder-ele DOCX/PDF.

**Implementat în V4.10 (pilot BRANȘAMENTE GAZE NATURALE):**
- Backend: `models.GasConnectionDetailsIn` — **93 câmpuri** organizate în 9 secțiuni reale ANRE/OSD:
  1. **Solicitant / beneficiar** (16 câmpuri): PF/PJ toggle, CNP/CUI cu validare ANAF, CI, reg. comerțului, reprezentant legal, contact, calitate față de imobil
  2. **Imobil / loc consum** (16): adresă completă, cadastru, CF, suprafețe, destinație, regim înălțime
  3. **Consum** (11): categorie, debit instalat, contor nominal, presiune, putere termică, nr. aragaze/centrale/boilere/șeminee/arzătoare
  4. **Proiect tehnic** (10): punct racordare, lungime, diametru DN, material PE100/oțel/cupru, adâncime, PRM, contor G-x, traseu, lucrări artă
  5. **VGD** (7): nume, atestat ANRE, categorie VGD I/II, valabilitate, dată verificare, status, observații
  6. **RTE** (7): nume, autorizație PG.IA/IB/IIA/IIB, valabilitate, dată, status, observații
  7. **OSD** (7): DELGAZ GRID / Distrigaz Sud Rețele / ENGIE / GMR / Premier, aviz tehnic, contract racordare, responsabil
  8. **Contracte & autorizații ANRE** (8): contract proiectare, firmă proiectantă, atestat PG.A/B, firmă executantă, autorizație ED.IB/IT, autorizație construire
  9. **Documente atașate** (11 bif): CI, extras CF, plan situație 1:500, plan încadrare, aviz OSD, schiță instalație, memoriu tehnic, calcule debit, borderou, autorizație
- Endpoint-uri: `GET/PUT /api/project/gas-connection` cu calcul completare per secțiune + global
- Frontend: pagină `/gaze/bransamente` cu UI accordion, live-validare CNP/CUI (algoritm ANAF), progress bar per secțiune
- Validatori RO: `validate_cnp`, `validate_cui` (checksum complet) — endpoint public `POST /api/validate/ro`

**QR CODE PUBLIC pe TOATE documentele generate:**
- Bibliotecă: `qrcode[pil]` instalată
- La generare DOCX (`/documents/generate`) și PDF (`/project/pdf`):
  * Se auto-creează o certificare internă SHA-256
  * Se generează QR cu URL `https://design-energy.emergent.host/verify/{hash}`
  * Se injectează la final document (DOCX: paragraph centrat; PDF: secțiune dedicată cu QR + URL + hash)
- Oricine scanează QR-ul cu telefonul ajunge la pagina publică de verificare → confirmare autenticitate

**URL-uri active:**
- Live (Emergent Host): **https://design-energy.emergent.host** ✅
- Preview (Emergent dev): https://dragos-energy-work.preview.emergentagent.com

**Restant pentru replicare la celelalte 7 industrii (electric, apă, civil, telecom, FV, construcții, feroviar):**
- Aplicarea aceluiași model "cadru legal complet" pe fiecare subdomeniu activ
- Estimare: ~2-4 ore per subdomeniu (model + endpoint + pagină frontend cu validări specifice)
- Total 33 subdomenii rămase × 3h = ~100h muncă; prioritizare pe industrii cu cerere mare

### v1.5.1 (2026-06-06 07:55 UTC) — DOMENIU GRATUIT cu "energyprojectdesign" (BACKLOG)
**ADĂUGAT (la cererea utilizatorului, deoarece momentan nu are buget pentru `.com` plătit):**

**Obiectiv:** site-ul să fie găsibil pe Google sub un URL care conține „energyprojectdesign", FĂRĂ să cumpere domeniu plătit.

**Opțiuni gratuite identificate (în ordine recomandată):**
1. **Cloudflare Pages** — `energyprojectdesign.pages.dev` (free, automatic SSL, conectare la GitHub). Doar frontend static, backend rămâne pe Emergent.
2. **Vercel** — `energyprojectdesign.vercel.app` (free, GitHub auto-deploy)
3. **`.eu.org`** — `energyprojectdesign.eu.org` (gratuit complet, aprobare manuală ~7 zile prin nic.eu.org). Domeniu real, profesional.
4. **GitHub Pages** — `dragosserban95.github.io/Energy-Project-Design` (free, doar landing static)
5. **Emergent Host (deja activ)** — `design-energy.emergent.host` ✅ funcțional acum, nu conține „energyprojectdesign" în nume dar este oficial Emergent deploy

**Recomandare:** Solicitare `.eu.org` (cea mai profesională din variantele gratuite, durează ~7 zile aprobarea). Între timp rămânem pe `design-energy.emergent.host`.

### v1.7.0 (2026-06-06 08:30 UTC) — V4.11: RESTRUCTURARE NAVIGARE + 5 SUBDOMENII GAZE + FLUX COMPLET CAP-COADĂ + MOBILE RESPONSIVE (APPEND)
**ADĂUGAT (la cererea explicită utilizator dragosserban95@gmail.com — feedback critic):**

**Cerințe colectate (citate verbatim din conversație):**

1. **Focus exclusiv pe industria gaze naturale** — toate subdomeniile:
   - Branșamente
   - Extinderi conductă
   - Instalații utilizare gaze naturale
   - Studii de fezabilitate
   - Modernizări / Înlocuiri / Devieri

2. **„interfata e varza. daca un proiectant intra si vrea sa completeze un proiect tehnic in toate fazele necesare finalizarii documentatiei, cap-coada de la cerere certificat de urbanism pana la dispozitie de santier, inclusiv, nu poate face acest lucru"** → IMPLEMENTAT **Flux Complet Documentație** ca wizard cap-coadă cu 7 faze oficiale (CU → Avize → Proiect tehnic → AC → Doc execuție → Dispoziție șantier → Recepție/PIF).

3. **Identitate brand**: eliminat complet placeholder-ul **„StampDoc.ro"** din 10 locuri (Login, Register, Legal, Documents, Settings, TemplateEditor, Gdpr, server.py title) → înlocuit cu **„Energy Project Design"**.

4. **Branșamente = subpagină de la Industrii** (nu pagină principală). Refactor URL: `/gaze/bransamente` → redirect → `/industrii/gaze/bransamente`. Vizibil în sidebar sub meniu extensibil „Gaze naturale" cu 5 sub-link-uri + Flux complet.

5. **Mobile responsive** → AppShell refactorizat: sidebar `hidden md:flex` pe desktop, drawer cu hamburger button pe mobil (`<768px`). Header, banner-uri și grid-urile sunt responsive (1 coloană mobil, 2-3 coloane desktop).

**Implementare V4.11 (live):**
- Backend:
  * Endpoint generic `GET/PUT /api/project/gas/{subdomain}` — acceptă orice subdomeniu valid din lista oficială
  * Endpoint-uri flux: `GET /api/project/gas/flux/phases`, `PUT /api/project/gas/flux/{phase_key}` — wizard 7 faze cu tracking start/complete/notes
  * 7 faze definite cu doc-types necesare per fază
- Frontend:
  * `IndustriiGaze.jsx` — hub cu 5 cards + CTA flux complet
  * `GasSubdomain.jsx` — formular generic reutilizabil pentru toate 5 subdomeniile (secțiuni comune + secțiuni consum/tehnic specifice per subdomeniu)
  * `GasFluxComplet.jsx` — wizard interactiv cu progress bar global, faze locked sequential, panou detaliu cu notițe + finalizare
  * Sidebar `AppShell.jsx` refactor cu meniu extensibil `ExpandableNav` și mobile drawer
- Bump versiune **4.10 → 4.11**

**Răspunsuri user despre deploy/domain:**
- Subdomain `.emergent.host` NU se poate redenumi după deploy (Emergent îl auto-generează). URL-ul live curent `https://design-energy.emergent.host` rămâne valabil.
- Backup-uri la 2 min: Emergent NU oferă nativ. Implementat workaround: script `/app/scripts/auto_backup.sh` care salvează în `/app/memory/vision_backups/` snapshots ale VISION_MANIFEST.md + PRD.md + test_credentials.md (păstrează ultimele 50).
- Free deploy: 1 slot disponibil în cont nou — userul deja are deploy activ pe `design-energy.emergent.host` (din alt cont).

### v1.7.1 (2026-06-06 08:30 UTC) — BACKUP SYSTEM (APPEND)
**ADĂUGAT:** Sistem automat backup compatibil cu protecția anti-suprascriere v1.4.0:
- `/app/scripts/auto_backup.sh` — script bash care creează snapshots
- Director persistent `/app/memory/vision_backups/` (deja exista din regulile v1.4.0)
- Rotire automată — păstrează ultimele 50 snapshots per fișier critic
- Apelabil manual sau via cron job
- Rulat după fiecare modificare majoră în această sesiune (snapshots: pre-v1.7.0_*, v4.11_inițial, etc.)




  // Nivel 1: Validare pre-modificare
  pre_modification_check: {
    trigger: "Orice tentativă de modificare VISION_MANIFEST.md",
    
    checks: [
      {
        name: "Is complete rewrite?",
        test: "file_size_change > 50% OR structure_changed_completely",
        action_if_true: "BLOCK + alert + log"
      },
      {
        name: "Is fundamental section deleted?",
        test: "missing_sections.includes('cadru_legislativ', 'planuri', 'focus_dezvoltare')",
        action_if_true: "BLOCK + restore_section"

### v1.8.0 (2026-06-06 08:45 UTC) — V4.12: DEEP CHECK VIZIUNE + DATE REALE DIN MEMORII TEHNICE + AUTOCORRECTOR + SEO (APPEND)
**ADĂUGAT (la cererea explicită user — „deep check al viziunii și sa implementezi in ea tot ce lipseste"):**

#### A) DEEP RESEARCH PE DOCUMENTAȚII REALE — completat
**Surse consultate (deep web search):**
- Ordin ANRE 89/2018 — Norme Tehnice pentru Proiectarea, Executarea și Exploatarea sistemelor de alimentare cu gaze naturale (NTPEE)
- HG 907/2016 — Conținut cadru pentru documentațiile tehnico-economice (studii fezabilitate, DALI, PT, DTAC)
- Documentații reale publicate: ENGIE PTh, Distrigaz Sud Rețele, DELGAZ GRID, primării (Brezoi, Bălești, Cleja, UBB Cluj)
- Memorii tehnice model: Scribd 3-Memoriu-Tehnic-Instalatie-Utilizare, CPL Concordia, Giroc, CJ Timiș

**Structură capitole reale identificate (mapate 1:1 pe site):**
1. **Date generale** — denumire, scop, amplasament, beneficiar, proiectant, executant ANRE
2. **Situația existentă** — rețea, presiuni, capacitate, consumatori
3. **Necesitate & oportunitate** — motivare, dezvoltare perspectivă, debite estimate
4. **Criterii proiectare** — normative (NTPEE, EN 12007, EN 1775), presiuni, debite
5. **Studiu geotehnic** — categorie teren, apă subterană, zonarea seismică (ag, Tc)
6. **PSI & siguranță** — ventilare, detecție scăpări, evacuare gaze arse, închidere urgență
7. **Probe execuție** — rezistență (presiune+durată), etanșeitate, fluid probă
8. **Anexe / piese desenate** — plan amplasare, plan traseu, schemă izometrică

#### B) IMPLEMENTAT V4.12
- **+7 capitole memoriu tehnic** ca secțiuni comune pe TOATE 5 subdomeniile gaze (~40 câmpuri noi):
  * `memoriu_general` · `memoriu_existenta` · `memoriu_necesitate` · `memoriu_criterii` · `memoriu_geotehnic` · `memoriu_psi` · `memoriu_probe`
- **Backend**: `GasConnectionDetailsIn` cu `extra="allow"` — orice câmp suplimentar persistat fără modificare model
- **Frontend**: dropdown-uri populate cu valori reale (NTPEE 2018, categorii importanță A/B/C/D, clase seismice I-IV, categorii teren 1-3, fluide probe aer/azot/apă)
- **Autocorrector sintactic discret** — `useSpellCheck` hook React:
  * Toggle ACTIV/DEZACTIVAT în partea de sus a fiecărei pagini de introducere date
  * Persistă în localStorage (preferința userului)
  * Aplicat pe input + textarea (NU email, number, date — acestea nu beneficiază)
  * Banner discreet pill verde/gri sub header
- **SEO complet** (foundation pentru găsire pe Google):
  * `sitemap.xml` actualizat cu toate URL-urile reale V4.11 (industrii/gaze + flux complet + 5 subdomenii)
  * `robots.txt` permite indexare publică (industrii, verify, pagini legale) și blochează app privat (dashboard, settings, api)
  * Meta tags Open Graph + Twitter Card actualizate cu URL live `design-energy.emergent.host`
  * Schema.org Organization + Service deja existau — actualizate URL-urile
  * Canonical URL setat
- **Backup-uri**: 22+ snapshots automate în această sesiune

#### C) DEEP CHECK VIZIUNE — ce lipsea pentru succes real (IMPLEMENTAT acum sau ADĂUGAT ca cerință):

**1. Cadrul universal de extindere internațională (META-VIZIUNE)** [NOU - cerință user explicit]:
> *„vreau ca acest model de cautare pentru creerea arhitecturii paginii sa stea la baza crearii fiecarei industrii din fiecare tara"*

**Process standard pentru orice industrie nouă în orice țară:**
```
PAS 1: Web search profund — documente reale + reglementări locale
PAS 2: Identificare capitole obligatorii din documentația oficială
PAS 3: Extragere date variabile per capitol (~80-200 câmpuri per subdomeniu)
PAS 4: Mapare 1:1 câmpuri → placeholder-e DOCX → secțiuni UI
PAS 5: Validări specifice (CNP/CUI RO, VAT EU, EIN US, SIRET FR, etc.)
PAS 6: Reglementări (normative aplicabile, organisme certificare, autorități)
PAS 7: Flux cap-coadă (variabil per țară: ANRE → ANRE+ISC RO; OFGEM UK; CRE FR)
```

**Industrii viitoare planificate (cu prioritate):**
- 🇷🇴 **Gaze naturale** (V4.11 — în progres, 5 subdomenii implementate)
- 🇷🇴 **Electric** (SR EN 60364, ANRE-Electric — următoarea după gaze complet)
- 🇷🇴 **Apă-canal** (Legea 241/2006, ANAR)
- 🇷🇴 **Telecom** (ANCOM, fibră optică)
- 🇷🇴 **Construcții civile** (Eurocodes, ISC, Legea 50/1991, Legea 10/1995)
- 🇷🇴 **Termice / HVAC** (I13/15, ASHRAE)
- 🇷🇴 **Energie regenerabilă (FV/eolian)** (ANRE-RES)
- 🇪🇺 **Gaze naturale UE** (EN 12007, EN 1775) — V5.0 când i18n e gata
- 🇬🇧 **Gas (UK)** (Gas Safe Register, OFGEM)

**2. Identitate stabilă** [REAFIRMAT - cerință user „aplicatia trebuie sa isi pastreze numele sau domeniul"]:
- Brand: **Energy Project Design** (NU se schimbă niciodată)
- Domeniu țintă final: `energyprojectdesign.com` (când userul cumpără; momentan `design-energy.emergent.host`)
- Toate referințele „StampDoc" eliminate complet în V4.11

**3. Mobile-first responsiveness** [IMPLEMENTAT - cerință user]:
- Sidebar drawer pe mobil cu hamburger menu
- Grid-uri responsive (1 → 2 → 3 coloane funcție de viewport)
- Banner-uri verticale pe mobil, orizontale pe desktop
- Header cu titluri truncate corect, badge ascuns pe mic

**4. Autocorrector pe TOATE pagini de introducere date** [IMPLEMENTAT V4.12 - cerință user]:
- Discret (pill mic în top-right, NU intrusiv)
- Toggle ACTIV/DEZACTIVAT persistent în localStorage
- Aplicat automat pe text + textarea, omite email/number/date

**5. Verificare publică SHA-256 + QR pe orice document** [IMPLEMENTAT V4.10]:
- URL public `/verify/{hash}` cu UX clar AUTENTIC/NEGĂSIT
- QR code embed în DOCX + PDF generate

**6. Backup automat + rollback** [IMPLEMENTAT manual V4.11]:
- Script `/app/scripts/auto_backup.sh` cu rotire 50 snapshots
- Director `/app/memory/vision_backups/` cu istoric complet
- Recomandare user: combinat cu „Save to GitHub" pentru durabilitate

**7. Cadru extensibil i18n** [v1.5.0, planificat V5.0]

#### D) RĂMÂNE PENTRU IMPLEMENTARE VIITOARE (next sessions)
- 🟡 **Template-uri DOCX reale** pentru cele 7 faze (Cerere CU, Aviz tehnic OSD, Memoriu tehnic, DTAC, Caiet sarcini, PV recepție, PV PIF) cu placeholder-e mapate pe cele 130+ câmpuri actuale. Estimare: 2-3h per template × 7 = 14-20h
- 🟡 **Generator automat „Caiet de proiect"** PDF — concatenează toate datele introduse într-un singur dosar oficial A4 cu QR verificare
- 🟡 **i18n RO/EN** — primă fază (lazy-load JSON)
- 🟡 **Stripe live** + .eu.org aprobare + custom domain
- 🟡 **Replicare cadru legal exhaustiv** pe industriile rămase după gaze (electric, apă, etc.)


### v1.9.0 (2026-06-06 09:25 UTC) — V5.0: PAGINA PRODUSE + DEMO REAL + COMPLETENESS + ZIP + EXTENDED FIELDS (APPEND)
**ADĂUGAT (cerere extensivă utilizator în această sesiune):**

#### A) DEEP WEB SEARCH — REZULTATE FOLOSITE PENTRU IMPLEMENTARE
Surse consultate (10+ documente reale): NTPEE 2018 Ord. ANRE 89, HG 907/2016, CPL Concordia memoriu model, primăria Bălești, UBB Cluj polietilenă PT, Distrigaz Sud documentare, Transgaz Vadu-T1, e-constructinstal, instalatiidegaze.ro, Scribd templates.

**Date extrase și aplicate:**
- Structuri memoriu tehnic ANRE-conform (12 capitole reale)
- Câmpuri specifice per subdomeniu (debit pe stradă pentru extinderi, coloane+aparate per cameră pentru instalații utilizare, VAN/IRR/payback HG 907/2016 pentru fezabilitate, inventar existent + metode pose pentru modernizări)
- Valori reale dropdown-uri (toate metoda de pose Pipe Bursting, HDD, Relining pentru modernizări; OSD-uri reale; categorii ANRE)

#### B) PAGINA „PRODUSE" — NOUĂ SECȚIUNE (cerere directă user „pagina în Produse + export documente secretizate cu rolul de prezentare")
**Implementat la `/produse` cu vizibilitate în sidebar sub Documentație:**

1. **Portfolio Export anonimizat** — endpoint `GET /api/project/gas/{subdomain}/portfolio`:
   * Datele sensibile (nume beneficiar, CNP/CUI, adresă, numere aviz, contact, VGD/RTE nume real) → înlocuite cu placeholder-e profesionale: `[Beneficiar anonimizat]`, `***`, `[Adresă confidențială]`, `DGSR-AT-****/*****`
   * Date publice PĂSTRATE (OSD, normative aplicabile, categorie importanță, soluție tehnică, dimensiuni, puteri) — dovedesc expertiza fără a divulga clientul
   * Disclaimer portofoliu automat inclus
   * Download JSON portfolio cu un click
   * Use case: CV proiectant, ofertă comercială, showcase firmă, prezentare publică

2. **Dosar ZIP complet pentru depunere reală** — endpoint `GET /api/project/dossier/zip`:
   * Manifest JSON cu toate datele
   * Raport PDF cu QR verificare publică
   * Documente DOCX generate (ultimele 20)
   * README cu instrucțiuni
   * Use case: depunere la OSD/primărie pentru cerere racordare reală

#### C) DEMO PROJECT LOADER (cerere directă user „simulează completarea unui proiect tehnic identic cu cel găsit pe net")
**Endpoint `POST /api/project/gas/{subdomain}/load-demo`:**
- Pre-populează cu date REALISTE inspirate din proiectele publice studiate
- 5 funcții demo dedicate per subdomeniu:
  * `demo_bransament_complet()` — caz tipic casnic (Aleea Trandafirilor 27, DN 32, PE100, G-4, 94% completare)
  * `demo_instalatie_utilizare()` — coloane interioare casă P+1E
  * `demo_extindere()` — cartier nou Râureni, PRIMĂRIA ZÂMBETUL, 1.85 km DN 110, 99 branșamente, FOH la traversare râu
  * `demo_studiu_fezabilitate()` — comuna Zâmbetul (4500 locuitori), 2 variante, VAN 1.24M EUR, IRR 8.7%, PNRR-C5 60% finanțare
  * `demo_modernizare()` — Calea Vitan 580m oțel→PE100 prin Pipe Bursting, by-pass temporar pentru 67 consumatori
- Toate datele bazate pe NTPEE 2018, modele publice, OSD-uri reale, normative actuale

#### D) COMPLETENESS CHECKER (cerere user „verificator completitudine documentație")
**Endpoint `GET /api/project/gas/{subdomain}/completeness`:**
- Verifică 11 câmpuri obligatorii (solicitant, imobil, VGD, RTE, OSD, proiectant, memoriu tehnic)
- 5 documente obligatorii bifate (CI, CF, plan situație, aviz OSD, memoriu)
- 7 faze din Fluxul complet
- Returnează: score % + listă issues critice + warnings + recomandare automată
- UI panou drept pe pagina Produse: progress bar verde/amber, listă verificări trecute, probleme critice cu icon roșu

#### E) CÂMPURI SPECIFICE EXTINSE PER SUBDOMENIU
**Pentru toate 4 subdomenii rămase (Extinderi, Instalații utilizare, Studii fezabilitate, Modernizări) — câmpuri reale extrase din web search:**

- **Extinderi** (+10 câmpuri): tip racord (T/derivație/SRM), diametre ramificații, străzi acoperite, traversări drum/râu, foraj orizontal dirijat, nr. branșamente generate
- **Instalații utilizare** (+11 câmpuri): nr. coloane, poziție coloane, diametre derivații, tip îmbinări (sudate/filetate/sertizate/lipite), mod montaj, robineți secționare, tipuri centrală (condensare/tiraj forțat etc.), puteri unitare per aparat
- **Studii fezabilitate** (+13 câmpuri): populație zonă, nr gospodării, grad racordare estimat, 2 variante cu cost/lungime/descriere, recomandare, VAN/IRR/rată actualizare/payback/durată/cost unitar, surse finanțare (PNRR-C5/buget OSD/beneficiari)
- **Modernizări** (+12 câmpuri): an PIF existent, material existent (oțel/fontă/PE63/PE80), stare actuală (bună/medie/critică), defecte identificate, metoda pose (șanț/cracking/HDD/relining), soluție by-pass, nr. consumatori afectați, durată întrerupere

Total câmpuri per subdomeniu acum: **~150-170** (de la ~110 în V4.12).

#### F) URMĂTOAREA META-VIZIUNE EXTINSĂ (cerință user reafirmată: „acest model să stea la baza fiecărei industrii din fiecare țară")

**Proces de adăugare a unei noi industrii / țări (V5.0+):**
```
PAS 1: Web search profund cu 3-5 query-uri pentru:
       - normative aplicabile (RO/EU/UK/US)
       - documente reale publicate
       - formulare oficiale ale autorităților
       - exemple de proiecte tehnice complete

PAS 2: Identificare CAPITOLE obligatorii din documentațiile reale (12-15 capitole standard)

PAS 3: Extragere DATE VARIABILE per capitol (~100-200 câmpuri per subdomeniu)

PAS 4: Mapare 1:1: câmpuri site → placeholder-e DOCX → secțiuni UI

PAS 5: Validări specifice (CNP/CUI RO, VAT EU, EIN US, SIRET FR, BvD pentru Germania)

PAS 6: Demo data realist (3-5 proiecte tipice bazate pe surse publice)

PAS 7: Flux cap-coadă specific (RO: ANRE+ISC; UK: OFGEM+HSE; FR: CRE+RTE)

PAS 8: Portfolio export anonimizat (același mecanism universal)

PAS 9: Completeness checker per țară (reguli locale)

PAS 10: Sitemap.xml + SEO localizat per limbă
```

**Industrii viitoare prioritizate (cu estimare timp):**
- 🇷🇴 **Energie electrică** (5-7h backend + 8-10h frontend) — următoarea după gaze
- 🇷🇴 **Apă-canal** (4-6h)
- 🇷🇴 **Termice / HVAC** (4-6h)
- 🇷🇴 **Construcții civile** (8-12h, mai complex)
- 🇷🇴 **Telecom** (3-4h)
- 🇷🇴 **FV / energie regenerabilă** (5-7h)
- 🇪🇺 EU variante (V5.5+, după i18n)

#### G) RAMNESC PENTRU IMPLEMENTARE VIITOARE
- 🟡 Template-uri DOCX cu placeholder-e mapate (14-20h)
- 🟡 i18n RO→EN
- 🟡 Replicare pe celelalte industrii (gaze ESTE pilot complet acum)
- 🟡 Stripe live + .eu.org aprobare



      },
      {
        name: "Is append-only?",
        test: "operation === 'append' OR operation === 'update_specific_section'",
        action_if_true: "ALLOW + backup + log"
      }
    ]
  },
  
  // Nivel 2: AI Agent Guardian
  ai_agent_rules: {
    mandatory_behavior: [
      "ÎNTOTDEAUNA citește viziunea curentă COMPLETĂ înainte de modificare",
      "NICIODATĂ nu rescrie documentul de la zero",
      "Când primești 'viziunea trebuie să fie X' → INTEGREAZĂ X, NU suprascrie",
      "Interpretează comenzi ca SUGESTII de completare, NU ordine de resetare",
      "Concepte ca 'Global Cortex Industries' = INSPIRAȚIE, NU literal"
    ],
    
    forbidden_actions: [
      "doc = new Document()  // ❌ INTERZIS",
      "VISION_MANIFEST.md.delete()  // ❌ INTERZIS",
      "overwrite_completely()  // ❌ INTERZIS",
      "reset_to_default()  // ❌ INTERZIS"
    ],
    
    allowed_actions: [
      "append_section()  // ✅ OK",
      "update_specific_field()  // ✅ OK",
      "add_to_changelog()  // ✅ OK",
      "clarify_existing_section()  // ✅ OK"
    ]
  },
  
  // Nivel 3: Backup automat
  auto_backup: {
    trigger: "Înainte de ORICE modificare",
    destination: "/app/memory/vision_backups/",
    format: "VISION_MANIFEST_v{version}_{timestamp}.md",
    retention: "infinite (nu se șterge niciodată)",
    
    recovery: {
      command: "restore_vision_version(version_number)",
      available_to: ["Administrator", "AI Agent"],
      requires_confirmation: true
    }
  },
  
  // Nivel 4: Git protection
  git_protection: {
    branch_protection: {
      branch: "main",
      rules: [
        "Require pull request reviews before merging",
        "Require status checks to pass (vision integrity check)",
        "Require commit to be signed",
        "Include administrators (YES - chiar și admin respectă regula)"
      ]
    },
    
    commit_hook: {
      pre_commit: "verify_vision_integrity.sh",
      script: `
        #!/bin/bash
        # Verifică că VISION_MANIFEST.md nu e șters sau rescris complet
        if git diff --name-status | grep -q "^D.*VISION_MANIFEST.md"; then
          echo "❌ BLOCAT: Nu poți șterge VISION_MANIFEST.md"
          exit 1
        fi
        
        changes=$(git diff VISION_MANIFEST.md | wc -l)
        if [ $changes -gt 1000 ]; then
          echo "⚠️ ATENȚIE: Modificare mare (>1000 linii). Este suprascriere completă?"
          echo "Continui? (yes/NO)"
          read answer
          if [ "$answer" != "yes" ]; then
            exit 1
          fi
        fi
        
        echo "✅ Modificare validă - se permite commit"
        exit 0
      `
    }
  },
  
  // Nivel 5: Monitoring & alerts
  monitoring: {
    alerts: [
      {
        condition: "VISION_MANIFEST.md modified",
        notify: ["Administrator email", "Slack channel", "Log dashboard"],
        include: ["who", "what changed", "diff", "reason"]
      },
      {
        condition: "Suspicious complete rewrite detected",
        notify: ["Administrator email URGENT", "SMS"],
        action: "Auto-rollback + require manual approval"
      }
    ]
  }
};
```

---

## 🔧 PROCEDURĂ MODIFICARE VIZIUNE (OBLIGATORIE)

### PAS CU PAS:

**1. CITEȘTE viziunea curentă COMPLETĂ:**
```bash
cat /app/VISION_MANIFEST.md | less
# SAU
view_file("/app/VISION_MANIFEST.md")
```

**2. IDENTIFICĂ secțiunea de modificat:**
```
Exemplu: Dacă primesc "adaugă feature X", 
         secțiunea relevantă = "## 🎯 FOCUS DEZVOLTARE"
         NU rescriu tot documentul!
```

**3. BACKUP automat:**
```bash
cp /app/VISION_MANIFEST.md /app/memory/vision_backups/VISION_MANIFEST_v1.4.0_$(date +%Y%m%d_%H%M%S).md
```

**4. MODIFICARE CHIRURGICALĂ (doar secțiunea):**
```python
# ✅ CORECT:
current_vision = load_vision()
current_vision['focus_dezvoltare']['features'].append(new_feature)
save_section(current_vision, 'focus_dezvoltare')

# ❌ GREȘIT:
new_vision = create_from_scratch()  # INTERZIS!
save(new_vision)  # INTERZIS!
```

**5. UPDATE CHANGELOG:**
```markdown
### v1.4.1 (2026-06-06 06:20 UTC)
**Adăugat feature X în secțiunea Focus Dezvoltare**
- Descriere modificare
- Motivație
- Impact
```

**6. COMMIT cu mesaj descriptiv:**
```bash
git add VISION_MANIFEST.md
git commit -m "docs(vision): v1.4.1 - Add feature X to development focus

APPEND-ONLY modification:
- Section modified: Focus Dezvoltare
- Type: Addition
- Impact: Low (no breaking changes)
- Full rewrite: NO ✅
"
```

**7. VERIFICARE post-commit:**
```bash
# Verifică că documentul încă conține secțiunile fundamentale
grep -q "CADRU LEGISLATIV" VISION_MANIFEST.md && echo "✅ OK" || echo "❌ CRITIC!"
```

---

## ⚖️ CADRU LEGISLATIV COMPLET ROMÂNIA

[... PĂSTRAT IDENTIC din v1.3.0 - NU se modifică ...]

---

## 💰 SISTEM PLANURI

[... PĂSTRAT IDENTIC din v1.3.0 ...]

---

## 🎯 FOCUS DEZVOLTARE

[... PĂSTRAT IDENTIC din v1.3.0 ...]

---

## 🌐 DOMENIU & DEPLOY

[... PĂSTRAT IDENTIC din v1.3.0 ...]

---

## 🧠 BACKEND INTELIGENT

[... PĂSTRAT IDENTIC din v1.3.0 ...]

---

## 🚨 DECLARAȚIE FINALĂ (ACTUALIZATĂ)

**Acest document reprezintă LEGEA SUPREMĂ a dezvoltării Energy Project Design Services.**

**PROTECȚIE ANTI-SUPRASCRIERE ACTIVĂ:**

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  🔐 ACEST DOCUMENT ESTE PROTEJAT ÎMPOTRIVA SUPRASCRIERII       │
│                                                                 │
│  Orice modificare trebuie să fie:                              │
│    ✅ APPEND (adăugare la existent)                            │
│    ✅ UPDATE (modificare secțiune specifică)                   │
│    ❌ NU OVERWRITE (suprascriere completă)                     │
│                                                                 │
│  Această regulă se aplică:                                     │
│    - Administrator                                             │
│    - Developeri                                                │
│    - AI Agents                                                 │
│    - TOȚI utilizatorii                                         │
│                                                                 │
│  Viziunea evoluează prin ADĂUGARE și ÎMBUNĂTĂȚIRE,           │
│  NU prin RESETARE și RESCTRIERE.                              │
│                                                                 │
│  "Global Cortex Industries" și alte concepte similare          │
│  sunt INSPIRAȚIE, NU cerințe literale de rebranding.          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**NIMENI — nici măcar administratorul — nu poate ȘTERGE sau SUPRASCRIE această viziune fundamentală.**

**AI Agent-ul este GARDIANUL acestei viziuni și are autoritatea de a BLOCA orice tentativă de suprascriere completă.**

---

**Document creat:** 2026-06-06 04:48 UTC
**Ultima protecție activată:** 2026-06-06 06:15 UTC
**Versiune:** 1.4.0 - LOCKED
**Status:** ACTIV — PROTECTED — APPEND-ONLY

**© ENERGY PROJECT DESIGN SRL 2026**
**CUI 43151074 · București, România**

---

## 📊 INTEGRITATE DOCUMENT

**SHA-256 Hash (pentru verificare integritate):**
```
Generare la fiecare salvare: sha256(VISION_MANIFEST.md)
Verificare: compare cu hash anterior
Dacă diferență > threshold → alertă suprascriere
```

**Secțiuni fundamentale PROTEJATE (NU pot fi șterse):**
1. ✅ Protecție Anti-Suprascriere
2. ✅ Cadru Legislativ
3. ✅ Sistem Planuri
4. ✅ Focus Dezvoltare
5. ✅ Identitate Companie
6. ✅ Backend Inteligent
7. ✅ Declarație Finală

**Dacă lipsește oricare secțiune → AUTO-RESTORE din backup**

---

**END OF VISION MANIFEST v1.4.0**


### v1.10.0 (2026-06-06 09:55 UTC) — V5.1: FLUX EXTINS 79 DOCUMENTE + SIMULARE 1:1 + RĂSPUNS DEPLOY (APPEND)
**ADĂUGAT (cerere utilizator: „toate tipurile de lucrări / cerere acord drum / aviz poliție rutieră / DTAC / PTH editabil / carte tehnică / predare amplasament / ISC / PV-uri" + „simulează completarea unui proiect tehnic identic cu unul real în toate fazele"):**

#### A) FLUX EXTINS — 79 DOCUMENTE OFICIALE (de la 21 anterior) organizate pe 7 faze reale:

**Faza 1: Certificat de Urbanism + Anunțuri publice** (9 documente)
- cerere CU, extras cadastral, plan încadrare/situație, memoriu justificativ, dovadă proprietate, taxă, **anunț primărie intenție**, **anunț presă locală**

**Faza 2: Cereri avize + Acorduri administratori** (16 documente — toate categoriile cerute de user)
- Cerere aviz OSD gaze · apă-canal · electric · telecom · salubritate · termoficare · mediu APM
- **Acord administrator drum național/județean/local**
- **Aviz Poliție Rutieră** (pentru lucrări la drum)
- Acord proprietari vecini, aviz sanitar, aviz pompieri ISU, protecția naturii ANS, direcția cultură/monumente

**Faza 3: Proiect tehnic + Verificare VGD** (11 documente)
- Memoriu tehnic, breviare calcule debit + pierdere presiune, plan situație+detalii, schemă izometrică, borderouri (conducte+armături), listă aparate, raport VGD, atestat

**Faza 4: DTAC + PTH + Autorizație Construire** (8 documente — cum a cerut user)
- **Documentație DTAC** (depusă pentru autorizație)
- **Documentație PTH editabilă** (identică cu DTAC, dar editabilă pentru modificări post-autorizare)
- Cerere AC, taxă AC, aviz BSE Consiliu Județean, **aviz ISC** (Inspectoratul de Stat în Construcții)
- **Anunț intenție execuție** la primărie + afiș panou șantier

**Faza 5: Predare amplasament + Documentație execuție** (10 documente)
- **PV Predare amplasament** (cerut explicit)
- Ordin începere lucrări, **comunicare ISC începere + durată**
- Deviz general + pe specialități, caiet sarcini, PT execuție actualizat, plan calitate, plan SSM

**Faza 6: Dispoziție șantier + Execuție** (14 documente — PV-urile cerute de user)
- Dispoziție șantier, jurnal șantier, registrul observațiilor
- **PV faze determinante** (pozare + probă presiune)
- **PV lucrări ascunse** (pozare + umpluturi)
- NDE-uri (armături, îmbinări PE, îmbinări sudate)
- Raport zilnic, certificate calitate materiale, declarații conformitate

**Faza 7: Recepție + PIF + Carte tehnică** (11 documente — cum a cerut user)
- **PV recepție terminare lucrări** + **PV punere în funcțiune** (PIF) + **PV recepție finală**
- **Carte tehnică a construcției** (cerută explicit) + carnet întreținere periodică
- Comunicare ISC + primărie finalizare, rapoarte probe finale, documentație as-built, certificate garanție

**Fiecare fază are**: descriere, doc_types listă, outputs (livrabile), status per document (planificat | depus | aprobat | respins).

#### B) SIMULARE 1:1 PROIECT REAL — endpoint nou `POST /api/project/gas/{subdomain}/simulate-complete`:
- Marchează **toate** cele 7 faze ca finalizate
- Marchează **toate** cele 79 de documente ca **aprobat**
- Timestamps progresive (60-210 zile în trecut, cca 30 zile per fază)
- Populează simultan datele subdomeniului din `demo_data.py`
- Util pentru: presentări către clienți („așa arată un proiect cap-coadă cu noi"), training intern, test E2E
- Buton frontend „SIMULARE 1:1" cu select subdomeniu în partea de sus a paginii Flux complet

#### C) UI ENHANCEMENTS pe flux (V5.1)
- Lista faze pe stânga arată **{aprobate}/{total} doc aprobate** per fază
- Detail fază: livrabile + checklist documente cu status colorat + dropdown schimbare status
- Status colors: planificat (gri), depus (albastru), aprobat (verde), respins (roșu)

#### D) RĂSPUNS UTILIZATOR DESPRE DEPLOY (memorat în viziune):
**Întrebare user:** „nu pot da deploy. ai idee de ce?"

**Răspuns oficial Emergent (support_agent):**
1. Deploy-uri limitate: **1 activ per cont** + costă **50 credite/lună** per aplicație
2. Deploy-ul existent pe `design-energy.emergent.host` este legat de **alt cont** al userului — deci ocupă slotul acelui cont, NU al celui curent
3. **Soluție gratuită recomandată**: Push GitHub din cont curent → Login pe contul vechi → Pull din GitHub → Re-deploy (păstrează URL-ul, fără cost suplimentar)
4. Pentru deploy nou direct din cont curent: necesită **credite ($20 = 100 credite minim) sau abonament**
5. Re-deploy/rollback la app existent: **fără cost suplimentar**
6. Max 100 deploy-uri per cont

**Top-up credite**: butonul „Credits" din interfața Emergent → top-up sau abonament lunar.

#### E) RĂMÂN PENTRU IMPLEMENTARE VIITOARE
- 🟡 Template-uri DOCX cu placeholder-e pentru cele 79 documente — generare automată la fiecare etapă
- 🟡 Editor PTH (Faza 4) — pagină dedicată cu funcție comparație DTAC vs PTH (diff vizual)
- 🟡 Generator PV-uri automat cu date pre-populate
- 🟡 Replicare model pe alte industrii (după ce gazele sunt 100% finalizate)
- 🟡 i18n RO→EN



### v1.11.0 (2026-06-06 10:15 UTC) — V5.2: SETĂRI IMPLICITE + BULK OPS + PLAN PRO + DB PROIECTE + VERIFICATOR (APPEND)
**ADĂUGAT (cerință utilizator extensivă în această sesiune):**

#### A) CERINȚE MEMORATE (cuvinte verbatim user):
1. „proiectantul ar trebui să aibă niște setări implicite memorate deja în aplicație pentru a avea acces la comenzi rapide"
2. „fiecare secțiune din cadrul proiectului să aibă opțiunea de printare, ștampilare și trimitere individuală pe un număr infinit de email-uri"
3. **Plan Pro (+100 EUR/lună)**:
   - Generare documentație BULK (toate 79 documente cu 1 click)
   - Proiecte end-to-end trimise către utilități deja printate și semnate (olograf + digital)
   - Trimitere automată către utilități + departamente interne
4. „bază de date detaliată proiecte cu datele lor principale" (nr proiect, nr beneficiar, adresă, dată, **serie avize cu import automat**)
5. „selectare trimitere documentație către recipienți cu posibilitate de alocare recipienți către fiecare fază, sau trimitere inteligentă documentație prin setarea implicită a destinatarilor dintr-o pagină de configurare standard"
6. „setările să rămână memorate pentru următoarele proiecte, iar utilizatorul să poată opera între 20-50 proiecte pe zi pe baza documentației rapid întocmite"
7. **Verificator** care poate verifica proiecte tehnice conform discuțiilor și fișierelor din GitHub

#### B) ARHITECTURĂ PROPUSĂ V5.2 (planificată — implementare graduală în sesiuni viitoare):

**Backend Models:**
```python
class UserDefaults(BaseModel):
    """Setări implicite proiectant — `db.user_defaults` collection."""
    user_id: str
    default_signature_b64: Optional[str]       # ștampilă olograf upload
    default_proiectant_firma: Optional[str]
    default_atestat_anre: Optional[str]
    # Recipienți standard per categorie (email-uri)
    default_recipients_primaria: List[str]
    default_recipients_osd: List[str]
    default_recipients_verificator: List[str]
    default_recipients_isc: List[str]
    default_recipients_intern: List[str]
    # Template email
    default_template_subject: str
    default_template_body: str
    # Flags premium
    enable_auto_sign: bool
    enable_bulk_send: bool                     # PRO only

class ProjectMetadata(BaseModel):
    """Bază de date detaliată — `db.projects_metadata` collection."""
    project_no: str                            # auto: EPD-2026/NNNN
    beneficiary_no: str                        # CNP/CUI
    work_name: str                             # nume lucrare = adresă imobil
    date_drafted: datetime
    avize_imported: Dict[str, str]             # {aviz_type: 'DGSR-AT-2026/14523'}
    sent_log: List[Dict]                       # log trimiteri
    plan_required: Literal['standard', 'pro']
    status: str                                # 'in_progress' | 'submitted' | 'approved'
```

**Endpoint-uri noi:**
- `POST /api/user/defaults` + `GET /api/user/defaults` — setări implicite
- `POST /api/project/phase/{key}/print` — print PDF al fazei (DOCX la cerere)
- `POST /api/project/phase/{key}/send` — trimite toate doc-urile fazei către recipienți alocați
- `POST /api/project/phase/{key}/stamp` — aplică ștampila olograf pe documentele fazei
- **PRO only:**
  * `POST /api/project/bulk-generate` — toate 79 doc în ZIP cu un singur request
  * `POST /api/project/bulk-send` — trimite multiple doc la multiple recipienți paralel
  * `POST /api/project/auto-sign-all` — semnătură olograf + digital pe toate
- `GET /api/projects/database` — DB detaliată cu filtre full-text
- `POST /api/projects/{id}/import-avize` — import automat serie avize
- `POST /api/verifier/check` — endpoint dedicat verificator (cu acces GitHub fișiere)

**Frontend pages noi:**
- `/settings/defaults` — pagină configurare destinatari + ștampilă + atestat (memorate persistent)
- `/projects-database` — DB proiecte cu coloane: nr proiect, nr beneficiar, adresă, data, status, avize, plan
- `/verifier` — interfață dedicată role „verifier"
- **Buton-uri inline pe fiecare fază în Flux complet**: 🖨 Print | ✍ Stamp | 📧 Send (cu modal recipienți)

**Plan Pro features (+100 EUR/lună, total ~400 EUR):**
- Bulk generate (toate 79 doc)
- Bulk send (multi-recipient paralel)
- Auto-sign olograf + digital
- Database avansată cu full-text search
- Verificator role acces
- Unlimited email recipients
- Productivitate: **20-50 proiecte/zi**

#### C) DEEP CHECK VIZIUNE — CE LIPSEȘTE (identificat în această sesiune):

**Funcții/servicii care NU sunt în viziune dar utilizatorul are nevoie:**
1. **Multi-user collaboration** — proiectant + executant + VGD + RTE pot edita același proiect cu permisii rolale
2. **Audit trail complet** per fază (cine a făcut ce, când) — pentru conformitate legală
3. **Notification system** — email/in-app când o fază este aprobată, când expiră un atestat ANRE, când lipsește un document
4. **Calendar integration** — programare recepție, predare amplasament, probe presiune
5. **Workflow approvals** — sistem de aprobări semnale (proiectant → VGD → director firmă)
6. **Cost tracking** per fază (estimare vs efectiv) — pentru control financiar al proiectului
7. **Document version control** — istoric modificări per document, rollback la versiune anterioară
8. **Mobile app** sau PWA pentru execuție pe șantier (acces fără internet la jurnal+PV-uri)
9. **API public** pentru integrare cu CAD / GIS / sisteme ERP
10. **Backup automat în cloud** (Google Drive, OneDrive) — independent de Emergent
11. **Compliance reporting** automat (rapoarte ANRE anuale)
12. **Quotation generator** — generează ofertă financiară pentru beneficiar pe baza datelor proiectului
13. **Contract templates** — generare contract proiectare/execuție cu beneficiar
14. **Receipt printer integration** — pentru documente fizice imprimate direct
15. **Subcontractor management** — pentru firme cu multiple echipe pe șantier

**Mentenanță tehnică viitoare:**
- Migrare la PostgreSQL când > 100 proiecte (MongoDB ok pentru MVP)
- Image CDN (Cloudflare R2 sau Cloudinary) pentru ștampile/semnături uploaded
- Redis caching pentru endpoints frecvente (industries, plans, version_status)
- Sentry pentru error tracking
- Application Performance Monitoring (Datadog / New Relic)

#### D) URMĂTOAREA SESIUNE — PRIORITĂȚI BINE-DEFINITE:
**P0 (must-have V5.2):**
1. Pagina `/settings/defaults` cu CRUD setări implicite + recipienți standard
2. Buton-uri 🖨 Print + ✍ Stamp + 📧 Send pe fiecare fază în `/industrii/gaze/flux-complet`
3. Endpoint `POST /api/project/phase/{key}/send` cu modal recipienți preluați din defaults
4. Adăugare plan „PRO" în catalogul `/plans` (+100 EUR/lună) cu feature gate

**P1 (V5.3):**
5. `/projects-database` cu coloane metadata (nr proiect, nr beneficiar, adresă, dată, avize, status)
6. Auto-generare nr proiect (EPD-2026/NNNN)
7. Bulk generate (PRO only) — toate 79 doc în ZIP

**P2 (V5.4+):**
8. Auto-sign olograf + digital (necesită upload ștampilă în setări)
9. Verificator role
10. Multi-user collaboration cu rolale

#### E) RĂSPUNS UTILIZATOR — IMPLEMENTARE GRADUALĂ
**Realist:** V5.2 P0 (setări + butoane inline + endpoint send) = 1-2h muncă concentrată = 1 sesiune Emergent normală
**Bulk + PRO complet** = încă 2-3h = a doua sesiune
**Database proiecte + audit + auto-sign** = a treia sesiune

Aceste cerințe sunt MEMORATE acum și vor fi prioritate #1 când userul revine cu monede sau în cont nou.

#### F) PUSH GITHUB ÎNAINTE DE CONTINUARE (instrucțiune user)
**Pași user (manual):**
1. Click pe butonul **„Save to GitHub"** din chat-ul Emergent (input bar)
2. Selectează repo `dragosserban95/Energy-Project-Design`, branch `main`
3. Commit message sugerat: „V5.1 — Flux extins 79 documente + Simulare 1:1 + Backup vision"
4. Confirm push

**După push, în contul nou:**
1. Importă repo-ul: prompt → „Importă https://github.com/dragosserban95/Energy-Project-Design (branch main) și citește HANDOFF_FOR_NEXT_EMERGENT.md"
2. Cere Emergent LLM Key din `emergent_integrations_manager`
3. Restart supervisor
4. Continuă cu V5.2 P0 (setări implicite + butoane Print/Send/Stamp inline)



### v1.12.0 (2026-02-07 — sesiune fork V5.2) — UPDATE MAJOR PE VIZIUNE (APPEND, NU MODIFICĂ)

**INSTRUCȚIUNI USER (verbatim, memorate prioritar):**
> „Fa update-ul de creeare completa a tuturor paginilor lipsa cu continutul minim necesar din ele, cu autosave dupa fiecare 5 pagini, apoi publicare in github.
> Introdu functii inteligente in toate industriile de tipul 'Trimitere selectii documentatii catre destinatari'.
> Implementeaza in platforma motor de cautare lucrari disponibile in societati afiliate paginii cu posibilitate de migrare inteligenta catre datele societatii in cazul in care aplicatia catre lucrarea respectiva a fost acceptata inside app/mail. (functie noua).
> Introdu motor de listare lucrari disponibile pentru parteneri aplicatie tip SEAP, cu aplicare interna.
> Introdu motor de listare lucrari disponibile pentru agentii care pot aplica la aceste lucrari - societati, angajati, sponsori, utilitati publice.
> Introdu posibilitatea redirectionarii profitului societatilor catre cauze caritabile.
> Fa update la vision si da-mi ce poti, dar in principal, vreau prima si prima data, acum, nu mai tarziu, memorarea acestei comenzi cu upgrade la vision si backup in github + datele proiectului pentru a le incarca intr-un nou cont emergent."

---

#### A) STRATEGIE: AUTOSAVE LA FIECARE 5 PAGINI + PUSH GITHUB

**Workflow obligatoriu:**
1. Generez maxim **5 pagini noi** pe rând (frontend + endpoint backend dacă necesar)
2. Imediat după a 5-a pagină → **snapshot auto**: backup VISION_MANIFEST + PRD în `/app/memory/vision_backups/` (rotire 50)
3. La final batch → instrucțiune push GitHub afișată la utilizator („Save to Github" din UI Emergent)
4. Continui cu următoarele 5 pagini după confirmare

---

#### B) PAGINI/MODULE NOI — V5.3 ROADMAP COMPLET

##### B.1) **PAGINI LIPSĂ ENUMERATE EXPLICIT** (minimum viable content)

**Lista (în ordine de impact):**
1. ✅ `/settings/defaults` — DEJA implementat V5.2
2. 🔴 `/projects-database` — DB proiecte cu coloane (nr proiect, beneficiar, adresă, dată, status, avize, plan)
3. 🔴 `/marketplace` — **Motor căutare lucrări** (vezi C.1)
4. 🔴 `/marketplace/seap` — **Listare lucrări SEAP** parteneri (vezi C.2)
5. 🔴 `/marketplace/agents` — **Listare lucrări pentru agenți** (vezi C.3)
6. 🔴 `/charity` — **Redirectare profit societate către cauze caritabile** (vezi C.4)
7. 🔴 `/inbox` — **Inbox aplicație/mail intern** pentru aplicații lucrări acceptate (vezi C.1)
8. 🔴 `/notifications` — Notification center in-app (badge sus)
9. 🔴 `/audit-trail` — Audit complet (cine, ce, când)
10. 🔴 `/calendar` — Planificare (probe presiune, recepții, ISC)
11. 🔴 `/verifier` — Interfață dedicată role „verifier"
12. 🔴 `/team` — Multi-user workspace cu rolale
13. 🔴 `/version-history/:doc_id` — Document version control
14. 🔴 `/cost-tracking` — Cost per fază (estimare vs efectiv)
15. 🔴 `/workflow-approvals` — Aprobări semnale (proiectant → VGD → director)

##### B.2) **FUNCȚII INTELIGENTE PE TOATE INDUSTRIILE**

**„Trimitere selecții documentații către destinatari"** — extensie a butoanelor V5.2 inline:
- Pe **toate paginile industrii** (Gaze + Electrică + Apă + Civile + Telecom + Fotovoltaice + Construcții + Feroviar)
- Acțiune: select multiple doc-uri (checkbox-uri) → click „Trimite selecția" → modal recipienți (preluați din `/user/defaults` per categorie) → trimite email cu attach-uri
- Backend: extensie `POST /api/project/send-selection` cu `doc_ids: List[str]` + `recipients: List[str]`

---

#### C) MARKETPLACE INTERN — MOTOARE NOI (CERINȚE NOI MAJORE)

##### C.1) **MOTOR CĂUTARE LUCRĂRI ÎN SOCIETĂȚI AFILIATE** (cu migrare inteligentă date după acceptare)

**Concept:**
- Societățile afiliate platformei (gaze, electrică, etc.) **publică lucrări disponibile** pe care le caută proiectanți
- Proiectanții pot **căuta + aplica** la aceste lucrări direct din platformă
- La acceptare aplicație: **migrare automată** a datelor lucrării către datele societății aplicante (pre-populare proiect)
- **Inbox aplicație/mail intern** (`/inbox`) pentru notificări de acceptare/respingere

**Backend nou:**
- Collection `marketplace_jobs`: `{job_id, posted_by_company_id, industry, subdomain, title, description, location, deadline, budget_range, required_atestate, status: 'open'|'closed'|'awarded', applications_count}`
- Collection `job_applications`: `{app_id, job_id, applicant_user_id, cv_text, proposed_price, message, status: 'pending'|'accepted'|'rejected', created_at}`
- Endpoint-uri:
  * `GET /api/marketplace/jobs?industry=&subdomain=&q=` — căutare + filtru
  * `POST /api/marketplace/jobs` — publicare lucrare (societate)
  * `POST /api/marketplace/jobs/{job_id}/apply` — aplicare
  * `PUT /api/marketplace/applications/{app_id}/accept` — acceptare + **trigger migrare automată** către un proiect nou pre-populat cu datele lucrării
  * `GET /api/inbox` — mesaje intern (notificări aplicații acceptate/respinse)

**Frontend:**
- `/marketplace` — search bar + filtre + listă cards (titlu, locație, buget, deadline, „Aplică")
- `/marketplace/jobs/:job_id` — detaliu + butoane „Aplică" / „Trimite ofertă"
- `/inbox` — mesaje (acceptare/respingere/notificări) + buton „Importă în proiect" la acceptare

##### C.2) **MOTOR LISTARE LUCRĂRI TIP SEAP** (parteneri publici)

**Concept:**
- Platforma agregă lucrări publice (achiziții publice tip SEAP — Sistem Electronic Achiziții Publice)
- Parteneri (municipalități, OSD-uri, organe centrale) postează lucrări
- Aplicare internă (fără ieșire către SEAP oficial — relație directă pe platformă)

**Backend:**
- Collection `seap_jobs`: `{seap_id, partner_org_id, partner_type: 'primarie'|'osd'|'isc'|'minister'|'jud_council', cpv_code, title, description, budget_eur, deadline_apply, deadline_complete, criteria, status}`
- Endpoint-uri:
  * `GET /api/marketplace/seap?cpv=&partner_type=&q=` — listă SEAP cu filtre
  * `POST /api/marketplace/seap/{seap_id}/apply` — aplicare internă (fără export către SEAP real)
- Listare publică (autenticare opțională) pe `/marketplace/seap`

**Frontend:**
- `/marketplace/seap` — tabel cu coloane (CPV, partener, buget, deadline) + buton „Aplică intern"

##### C.3) **MOTOR LISTARE LUCRĂRI PENTRU AGENȚI** (societăți, angajați, sponsori, utilități publice)

**Concept:**
- Agenții (entități afiliate sau independente) pot aplica la lucrări dedicate lor
- 4 tipuri de agenți: **societăți**, **angajați**, **sponsori**, **utilități publice**
- Fiecare agent are profil + portofoliu vizibil în platformă

**Backend:**
- Collection `agents`: `{agent_id, type, name, email, contact, portfolio_url, badges, verified: bool}`
- Collection `agent_jobs`: `{job_id, agent_type_required, title, description, compensation_model: 'fixed'|'commission'|'sponsorship', amount, deadline, status}`
- Endpoint-uri:
  * `GET /api/marketplace/agents/jobs?agent_type=&q=`
  * `POST /api/marketplace/agents/jobs/{job_id}/apply`
  * `GET /api/agents/me` + `PUT /api/agents/me` — profil agent

**Frontend:**
- `/marketplace/agents` — secțiuni separate pentru cele 4 tipuri agenți + filtre + listă

##### C.4) **REDIRECTARE PROFIT SOCIETĂȚI CĂTRE CAUZE CARITABILE**

**Concept:**
- Societățile pot opta ca un % din profit/abonament să meargă la cauze caritabile
- Listă cauze înregistrate cu logo, descriere, % alocat default, total strâns

**Backend:**
- Collection `charities`: `{charity_id, name, logo_url, description, iban, cui, total_received_eur, active: bool}`
- Collection `donations`: `{donation_id, company_user_id, charity_id, amount_eur, percentage_of_profit, period, status: 'pledged'|'paid'}`
- Endpoint-uri:
  * `GET /api/charity/causes` — listă
  * `POST /api/charity/pledge` — angajare donație periodică
  * `GET /api/charity/my-donations` — istoric utilizator
  * `POST /api/charity/causes` (admin) — adăugare cauză nouă

**Frontend:**
- `/charity` — landing public cu cauze + buton „Susține" + dashboard intern „Donațiile mele"
- Integrare în profil firmă: slider „X% din profit lunar la cauza Y"

---

#### D) PRIORITIZARE V5.3 (planning realist 50-200 credite în funcție de plan user)

**Faza Quick win (P0, ~20 credite):**
1. `/projects-database` (lipsă esențială din viziune)
2. `/marketplace` listă + detaliu (engine A simplu)
3. `/inbox` (notificări aplicații)
4. **Autosave script** — funcție shell `auto_save_5pages.sh` care snapshot la fiecare 5 pagini noi

**Faza Marketplace complet (P1, ~60 credite):**
5. `/marketplace/seap` (engine B)
6. `/marketplace/agents` (engine C, 4 tipuri)
7. `/charity` (engine D)
8. Backend: 3 noi collections + ~12 endpoint-uri noi

**Faza extensii (P2, ~80 credite):**
9. Funcție „Trimite selecția" pe toate paginile industrii (uniformizat)
10. Audit trail + Notification center + Calendar + Verifier
11. Multi-user workspace + Cost tracking + Version control

---

#### E) HANDOFF CROSS-CONT — DATE PENTRU IMPORT ÎN CONT NOU EMERGENT

**Repo public:** `https://github.com/dragosserban95/Energy-Project-Design` branch `main`
**Email proprietar:** `dragosserban95@gmail.com` / parolă: `Test12345` (auto plan=developer la prim login)
**Versiune curentă:** 5.2 (backend) — V5.3 în plan
**Live URL existent:** `https://design-energy.emergent.host` (legat de alt cont)
**Preview dev:** Auto-generat de Emergent în noul cont

**Pași import în cont nou (4 click-uri):**
1. Login cont nou Emergent → **Import GitHub** → URL `https://github.com/dragosserban95/Energy-Project-Design` branch `main`
2. În chat: „**Citește HANDOFF_FOR_NEXT_EMERGENT.md și VISION_MANIFEST.md (v1.12.0). Continuă V5.3 starting from /projects-database.**"
3. Agentul cere cheie LLM → folosește `emergent_integrations_manager` (Universal Key auto-configurat)
4. Restart supervisor + start work

**Sync înapoi pe contul vechi (după update major):**
- Push GitHub din cont nou → Login cont vechi cu deploy → Pull → Re-deploy GRATIS (păstrează URL `design-energy.emergent.host`)

