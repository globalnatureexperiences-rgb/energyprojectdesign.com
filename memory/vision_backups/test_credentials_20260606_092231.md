# Test Credentials

## Developer account (lifetime, auto-detected)
- email: dragosserban95@gmail.com
- password: Test12345
- Auto-marked is_developer=true, plan=developer on first register OR login
- Confirmed working in V4.10 session (2026-06-06)

## Backend env
- STRIPE_API_KEY=sk_test_emergent (in /app/backend/.env) — **MOCKED** for dev
  - **Production: replace with `sk_live_...` — NO code changes needed**
- MONGO_URL=mongodb://localhost:27017
- DB_NAME=energy_project_design
- Gmail: per-user via /api/users/me PATCH (not set in dev env)
- OPENAI_API_KEY=Emergent LLM Key (sk-emergent-...) — works for OpenAI text, Gemini, Claude text via emergentintegrations
- FRONTEND_BASE_URL=https://design-energy.emergent.host (used for QR verify URLs)

## App URLs
- **🚀 Live Emergent Host:** https://design-energy.emergent.host
- **🛠 Preview Emergent dev:** https://dragos-energy-work.preview.emergentagent.com
- App: Energy Project Design Services v4.12
- Company: ENERGY PROJECT DESIGN SRL, CUI 43151074, J40/12982/2020

## Auth flow (V4.8+)
- **httpOnly Secure SameSite=None cookies** (XSS-safe — token NEVER in localStorage)
- Login/Register set the `session_token` cookie automatically
- Authorization Bearer header is also supported (backward-compat for curl/testing)
- Logout endpoint clears the cookie and DB session

## Testing examples
```bash
API="$(grep REACT_APP_BACKEND_URL /app/frontend/.env | cut -d= -f2)/api"

# Login + Bearer token (for scripted testing)
TOKEN=$(curl -s -X POST "$API/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"dragosserban95@gmail.com","password":"Test12345"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")
curl -H "Authorization: Bearer $TOKEN" "$API/auth/me"

# Public verification (V4.9+, no auth)
curl "$API/verify/public/<sha256_hash_here>"

# V4.10: Branșamente gaze complet
curl -H "Authorization: Bearer $TOKEN" "$API/project/gas-connection"
curl -X PUT -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  "$API/project/gas-connection" -d '{"solicitant_nume":"Test", "imobil_localitate":"Cluj"}'

# V4.10: Validare CNP/CUI (public)
curl -X POST -H "Content-Type: application/json" "$API/validate/ro" \
  -d '{"kind":"cui","value":"43151074"}'
```

## V4.10 new endpoints
- `GET /api/project/gas-connection` — citește datele complete branșament + completion per secțiune
- `PUT /api/project/gas-connection` — upsert 93 câmpuri ANRE/OSD
- `POST /api/validate/ro` — validare publică CNP/CUI cu checksum
- `GET /api/verify/public/{cert_hash}` — verificare publică (V4.9)
- Frontend routes: `/gaze/bransamente` (deep form), `/verify/:hash` (public verify)

## V4.10 QR code
- Toate documentele DOCX (via `/documents/generate`) și PDF (via `/project/pdf`) primesc automat la final un QR code
- QR-ul redirectează spre `https://design-energy.emergent.host/verify/{hash}` unde oricine poate confirma autenticitatea
- Certificarea internă SHA-256 se creează automat la fiecare generare (`auto_generated: true` în DB)

## Note for testing
- Register endpoint requires `gdpr_consent=true`
- Active project: each user has one active at a time
- System templates seeded at backend startup (4-6 templates for gas engineering + VGD/RTE)
- All 8 industries are now active (34 subdomenii)
- V4.10: Branșamente gaze are formular exhaustiv 93 câmpuri în 9 secțiuni
