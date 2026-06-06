/**
 * Pagină exhaustivă pentru Branșamente gaze naturale (V4.10).
 * Oglindește 1:1 formularele oficiale ANRE/OSD — 93 câmpuri în 9 secțiuni.
 * Permite salvare incrementală + live-validare CNP/CUI + completion-bar per secțiune.
 */
import { useEffect, useMemo, useState } from 'react';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import {
  Save, CheckCircle2, AlertCircle, User as UserIcon, Home, Gauge, Wrench, BadgeCheck,
  ShieldCheck, Building2, FileSignature, ClipboardCheck, ChevronDown, ChevronUp,
} from 'lucide-react';

// ---- Field schema (mirror of GasConnectionDetailsIn) ----------------------
const SECTIONS = [
  {
    id: 'solicitant',
    title: 'Date solicitant / Beneficiar',
    subtitle: 'Identificare persoană fizică sau juridică care solicită racordarea',
    icon: UserIcon,
    fields: [
      { name: 'solicitant_tip', label: 'Tip solicitant', type: 'select', options: [
        { value: 'persoana_fizica', label: 'Persoană fizică (PF)' },
        { value: 'persoana_juridica', label: 'Persoană juridică (PJ)' },
      ]},
      { name: 'solicitant_nume', label: 'Nume complet / Denumire firmă', col: 2 },
      { name: 'solicitant_cnp_cui', label: 'CNP / CUI', validate: 'cnp_cui',
        hint: 'PF: 13 cifre · PJ: CUI ANAF (cu sau fără prefix RO)' },
      { name: 'solicitant_serie_ci', label: 'Serie CI (PF)', condition: { tip: 'persoana_fizica' } },
      { name: 'solicitant_nr_ci', label: 'Număr CI (PF)', condition: { tip: 'persoana_fizica' } },
      { name: 'solicitant_emitent_ci', label: 'Emitent CI (PF)', condition: { tip: 'persoana_fizica' } },
      { name: 'solicitant_reg_com', label: 'Reg. Comerțului (J.../...)', condition: { tip: 'persoana_juridica' } },
      { name: 'solicitant_reprezentant', label: 'Reprezentant legal', condition: { tip: 'persoana_juridica' } },
      { name: 'solicitant_functie_reprezentant', label: 'Funcție reprezentant', condition: { tip: 'persoana_juridica' } },
      { name: 'solicitant_domiciliu', label: 'Domiciliu / Sediu social', col: 2 },
      { name: 'solicitant_localitate', label: 'Localitate' },
      { name: 'solicitant_judet', label: 'Județ' },
      { name: 'solicitant_telefon', label: 'Telefon', placeholder: '+40 ...' },
      { name: 'solicitant_email', label: 'Email', type: 'email' },
      { name: 'solicitant_calitate', label: 'Calitate față de imobil', type: 'select', options: [
        { value: 'proprietar', label: 'Proprietar' },
        { value: 'chirias', label: 'Chiriaș' },
        { value: 'asociatie', label: 'Asociație proprietari' },
        { value: 'altele', label: 'Altă calitate' },
      ]},
      { name: 'solicitant_dovada_calitate', label: 'Dovada calității (extras CF / contract)', col: 2 },
    ],
  },
  {
    id: 'imobil',
    title: 'Imobil — loc de consum',
    subtitle: 'Adresa, datele cadastrale și caracteristicile imobilului',
    icon: Home,
    fields: [
      { name: 'imobil_adresa', label: 'Strada', col: 2 },
      { name: 'imobil_nr_strada', label: 'Număr' },
      { name: 'imobil_bloc', label: 'Bloc' },
      { name: 'imobil_scara', label: 'Scară' },
      { name: 'imobil_apartament', label: 'Apartament' },
      { name: 'imobil_etaj', label: 'Etaj' },
      { name: 'imobil_cod_postal', label: 'Cod poștal' },
      { name: 'imobil_localitate', label: 'Localitate' },
      { name: 'imobil_sector_comuna', label: 'Sector / Comună' },
      { name: 'imobil_judet', label: 'Județ' },
      { name: 'imobil_nr_cadastral', label: 'Număr cadastral' },
      { name: 'imobil_carte_funciara', label: 'Carte funciară' },
      { name: 'imobil_suprafata_teren', label: 'Suprafață teren (m²)', type: 'number' },
      { name: 'imobil_suprafata_construita', label: 'Suprafață construită (m²)', type: 'number' },
      { name: 'imobil_destinatie', label: 'Destinație imobil', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'casa_unifamiliala', label: 'Casă unifamilială' },
        { value: 'bloc_apartament', label: 'Bloc / apartament' },
        { value: 'spatiu_comercial', label: 'Spațiu comercial' },
        { value: 'spatiu_industrial', label: 'Spațiu industrial' },
        { value: 'institutie', label: 'Instituție publică' },
      ]},
      { name: 'imobil_regim_inaltime', label: 'Regim înălțime', placeholder: 'P / P+1E / P+2E ...' },
    ],
  },
  {
    id: 'consum',
    title: 'Consum și caracteristici instalație',
    subtitle: 'Aparate consum, debit, presiune furnizată — conform RPL ANRE',
    icon: Gauge,
    fields: [
      { name: 'consum_categorie', label: 'Categorie consumator', type: 'select', options: [
        { value: 'casnic', label: 'Casnic' },
        { value: 'non_casnic', label: 'Non-casnic' },
        { value: 'industrial', label: 'Industrial' },
        { value: 'agricol', label: 'Agricol' },
      ]},
      { name: 'consum_debit_instalat', label: 'Debit instalat total (m³/h)', type: 'number', step: '0.1' },
      { name: 'consum_debit_nominal_contor', label: 'Debit nominal contor (m³/h)', type: 'number', step: '0.1' },
      { name: 'consum_presiune_furnizata', label: 'Presiune furnizată', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'joasa', label: 'Joasă presiune (< 100 mbar)' },
        { value: 'medie', label: 'Medie presiune (0.1 – 6 bar)' },
        { value: 'inalta', label: 'Înaltă presiune (> 6 bar)' },
      ]},
      { name: 'consum_putere_termica', label: 'Putere termică totală (kW)', type: 'number', step: '0.1' },
      { name: 'consum_aragaz', label: 'Aragaze (buc.)', type: 'number' },
      { name: 'consum_centrala', label: 'Centrale termice (buc.)', type: 'number' },
      { name: 'consum_boiler', label: 'Boilere (buc.)', type: 'number' },
      { name: 'consum_semineu', label: 'Șeminee gaz (buc.)', type: 'number' },
      { name: 'consum_arzator_industrial', label: 'Arzătoare industriale (buc.)', type: 'number' },
      { name: 'consum_alte_aparate', label: 'Alte aparate', col: 2 },
    ],
  },
  {
    id: 'tehnic',
    title: 'Proiect tehnic branșament',
    subtitle: 'Caracteristici constructive ale branșamentului și PRM',
    icon: Wrench,
    fields: [
      { name: 'tehnic_punct_racordare', label: 'Punct de racordare', col: 2,
        placeholder: 'Adresă/identificator nod rețea' },
      { name: 'tehnic_lungime_bransament', label: 'Lungime branșament (m)', type: 'number', step: '0.1' },
      { name: 'tehnic_diametru_conducta', label: 'Diametru conductă', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'DN 20', label: 'DN 20' },
        { value: 'DN 25', label: 'DN 25' },
        { value: 'DN 32', label: 'DN 32' },
        { value: 'DN 40', label: 'DN 40' },
        { value: 'DN 50', label: 'DN 50' },
        { value: 'DN 63', label: 'DN 63' },
        { value: 'DN 75', label: 'DN 75' },
        { value: 'DN 90', label: 'DN 90' },
        { value: 'DN 110', label: 'DN 110' },
      ]},
      { name: 'tehnic_material_conducta', label: 'Material conductă', type: 'select', options: [
        { value: 'PE100', label: 'PE100 (polietilenă)' },
        { value: 'PE80', label: 'PE80' },
        { value: 'otel', label: 'Oțel' },
        { value: 'cupru', label: 'Cupru' },
      ]},
      { name: 'tehnic_adancime_pozare', label: 'Adâncime pozare (m)', type: 'number', step: '0.05' },
      { name: 'tehnic_post_reglare', label: 'Post Reglare-Măsurare (PRM)', col: 2,
        placeholder: 'Tip + amplasare (ex: BRM-G2.5 pe gard)' },
      { name: 'tehnic_tip_contor', label: 'Tip contor', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'G-1.6', label: 'G-1.6 (până la 2.5 m³/h)' },
        { value: 'G-2.5', label: 'G-2.5 (până la 4 m³/h)' },
        { value: 'G-4', label: 'G-4 (până la 6 m³/h)' },
        { value: 'G-6', label: 'G-6 (până la 10 m³/h)' },
        { value: 'G-10', label: 'G-10 (până la 16 m³/h)' },
        { value: 'G-16', label: 'G-16 (până la 25 m³/h)' },
        { value: 'G-25', label: 'G-25 industrial' },
      ]},
      { name: 'tehnic_traseu', label: 'Descriere traseu', col: 2, textarea: true },
      { name: 'tehnic_lucrari_arta', label: 'Lucrări de artă (treceri drum, ziduri)', col: 2 },
      { name: 'tehnic_observatii', label: 'Observații tehnice', col: 2, textarea: true },
    ],
  },
  {
    id: 'vgd',
    title: 'Verificator Gaze Domeniu (VGD)',
    subtitle: 'Atestat ANRE pentru verificare proiect documentație',
    icon: BadgeCheck,
    fields: [
      { name: 'vgd_nume', label: 'Nume VGD', col: 2 },
      { name: 'vgd_atestat', label: 'Atestat ANRE nr.', placeholder: 'ex: VGD-1234-2024' },
      { name: 'vgd_categorie_atestat', label: 'Categorie atestat', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'VGD I', label: 'VGD I (joasă presiune)' },
        { value: 'VGD II', label: 'VGD II (medie / înaltă)' },
      ]},
      { name: 'vgd_valabilitate', label: 'Valabilitate până la', type: 'date' },
      { name: 'vgd_data_verificare', label: 'Data verificării', type: 'date' },
      { name: 'vgd_status', label: 'Status verificare', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'in_curs', label: 'În curs' },
        { value: 'aprobat', label: 'Aprobat' },
        { value: 'respins', label: 'Respins' },
      ]},
      { name: 'vgd_observatii', label: 'Observații VGD', col: 2, textarea: true },
    ],
  },
  {
    id: 'rte',
    title: 'Responsabil Tehnic Execuție (RTE)',
    subtitle: 'Autorizație ANRE pentru execuția lucrărilor pe șantier',
    icon: ShieldCheck,
    fields: [
      { name: 'rte_nume', label: 'Nume RTE', col: 2 },
      { name: 'rte_autorizatie', label: 'Autorizație ANRE nr.', placeholder: 'ex: PG.IB-5678' },
      { name: 'rte_categorie', label: 'Categorie autorizație', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'PG IA', label: 'PG IA' },
        { value: 'PG IB', label: 'PG IB' },
        { value: 'PG IIA', label: 'PG IIA' },
        { value: 'PG IIB', label: 'PG IIB' },
      ]},
      { name: 'rte_valabilitate', label: 'Valabilitate până la', type: 'date' },
      { name: 'rte_data_verificare', label: 'Data verificării', type: 'date' },
      { name: 'rte_status', label: 'Status', type: 'select', options: [
        { value: '', label: '— selectați —' },
        { value: 'in_curs', label: 'În curs' },
        { value: 'aprobat', label: 'Aprobat' },
        { value: 'respins', label: 'Respins' },
      ]},
      { name: 'rte_observatii', label: 'Observații RTE', col: 2, textarea: true },
    ],
  },
  {
    id: 'osd',
    title: 'Operator Sistem Distribuție (OSD)',
    subtitle: 'Date aviz tehnic și contract de racordare',
    icon: Building2,
    fields: [
      { name: 'osd_denumire', label: 'OSD', type: 'select', col: 2, options: [
        { value: '', label: '— selectați operator —' },
        { value: 'DELGAZ GRID', label: 'DELGAZ GRID' },
        { value: 'Distrigaz Sud Rețele', label: 'Distrigaz Sud Rețele (ENGIE)' },
        { value: 'ENGIE Romania', label: 'ENGIE Romania' },
        { value: 'GMR Energy', label: 'GMR Energy' },
        { value: 'Premier Energy Distribution', label: 'Premier Energy Distribution' },
        { value: 'Altul', label: 'Altul (specificați în observații)' },
      ]},
      { name: 'osd_aviz_tehnic_nr', label: 'Aviz tehnic OSD nr.' },
      { name: 'osd_aviz_tehnic_data', label: 'Data aviz tehnic', type: 'date' },
      { name: 'osd_contract_racordare_nr', label: 'Contract racordare nr.' },
      { name: 'osd_contract_racordare_data', label: 'Data contract', type: 'date' },
      { name: 'osd_responsabil_email', label: 'Email responsabil OSD', type: 'email' },
      { name: 'osd_responsabil_telefon', label: 'Telefon responsabil OSD' },
    ],
  },
  {
    id: 'contract',
    title: 'Contracte și autorizații ANRE',
    subtitle: 'Proiectant, executant, autorizație construire',
    icon: FileSignature,
    fields: [
      { name: 'contract_proiectare_nr', label: 'Contract proiectare nr.' },
      { name: 'contract_proiectare_data', label: 'Data contract proiectare', type: 'date' },
      { name: 'proiectant_firma', label: 'Firmă proiectantă', col: 2 },
      { name: 'proiectant_atestat_anre', label: 'Atestat ANRE proiectant', placeholder: 'PG.A / PG.B' },
      { name: 'executant_firma', label: 'Firmă executantă', col: 2 },
      { name: 'executant_autorizatie_anre', label: 'Autorizație ANRE executant', placeholder: 'ED.IB / ED.IT' },
      { name: 'autorizatie_construire', label: 'Autorizație construire nr.' },
      { name: 'data_autorizatie_construire', label: 'Data autorizație construire', type: 'date' },
    ],
  },
  {
    id: 'documente',
    title: 'Documente atașate (checklist)',
    subtitle: 'Bifați documentele atașate dosarului — toate necesare conform OSD',
    icon: ClipboardCheck,
    fields: [
      { name: 'doc_ci_beneficiar', label: 'Copie CI / pașaport beneficiar', type: 'checkbox' },
      { name: 'doc_extras_cf', label: 'Extras Carte Funciară (max 30 zile)', type: 'checkbox' },
      { name: 'doc_plan_situatie', label: 'Plan situație (sc. 1:500)', type: 'checkbox' },
      { name: 'doc_plan_incadrare', label: 'Plan încadrare (sc. 1:5000–1:10000)', type: 'checkbox' },
      { name: 'doc_aviz_osd', label: 'Aviz tehnic OSD', type: 'checkbox' },
      { name: 'doc_schita_instalatie', label: 'Schiță instalație utilizare', type: 'checkbox' },
      { name: 'doc_memoriu_tehnic', label: 'Memoriu tehnic', type: 'checkbox' },
      { name: 'doc_calcule_debit', label: 'Calcule debit + pierderi presiune', type: 'checkbox' },
      { name: 'doc_borderou_conducte', label: 'Borderou conducte', type: 'checkbox' },
      { name: 'doc_autorizatie_construire_doc', label: 'Autorizație construire (dacă există)', type: 'checkbox' },
      { name: 'doc_observatii', label: 'Observații documente', col: 2, textarea: true },
    ],
  },
];

function fieldVisible(field, data) {
  if (!field.condition) return true;
  for (const [k, v] of Object.entries(field.condition)) {
    if (data[`solicitant_${k}`] !== v) return false;
  }
  return true;
}

export default function GasConnection() {
  const [data, setData] = useState({ solicitant_tip: 'persoana_fizica' });
  const [completion, setCompletion] = useState(null);
  const [busy, setBusy] = useState(false);
  const [openSection, setOpenSection] = useState('solicitant');
  const [validation, setValidation] = useState({});

  const load = async () => {
    try {
      const { data: payload } = await api.get('/project/gas-connection');
      setData({ solicitant_tip: 'persoana_fizica', ...(payload.data || {}) });
      setCompletion(payload.completion);
    } catch (e) {
      toast.error('Eroare la încărcarea datelor de branșament');
    }
  };
  useEffect(() => { load(); }, []);

  const set = (name) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked
            : e.target.type === 'number' ? (e.target.value === '' ? null : Number(e.target.value))
            : e.target.value;
    setData((d) => ({ ...d, [name]: v }));
  };

  const validateCnpCui = async (field, value) => {
    if (!value || !value.trim()) {
      setValidation((v) => ({ ...v, [field]: null }));
      return;
    }
    const kind = (data.solicitant_tip === 'persoana_juridica') ? 'cui' : 'cnp';
    try {
      const { data: res } = await api.post('/validate/ro', { kind, value });
      setValidation((v) => ({ ...v, [field]: res }));
    } catch (e) { /* silent */ }
  };

  const save = async () => {
    setBusy(true);
    try {
      const { data: res } = await api.put('/project/gas-connection', data);
      setCompletion(res.completion);
      toast.success(`Salvat — ${res.completion.overall_percent}% completat (${res.completion.filled}/${res.completion.total})`);
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Eroare salvare');
    } finally { setBusy(false); }
  };

  const totalCompletion = completion?.overall_percent ?? 0;

  return (
    <AppShell title="Branșamente gaze naturale" subtitle="Formular exhaustiv ANRE / OSD — 93 câmpuri, 9 secțiuni (V4.10)">
      {/* Global completion header */}
      <div className="bg-black text-white p-6 mb-6" data-testid="gas-completion-banner">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// Completare dosar</div>
            <div className="text-3xl font-bold mt-1 tracking-tight">{totalCompletion}%</div>
            <div className="text-xs text-gray-400 mt-1">
              {completion?.filled || 0} din {completion?.total || 93} câmpuri completate
            </div>
          </div>
          <button
            data-testid="gas-save-btn"
            onClick={save}
            disabled={busy}
            className="bg-[#FFB300] hover:bg-amber-400 text-black font-semibold px-6 py-3 flex items-center gap-2 transition disabled:opacity-50 rounded-sm"
          >
            <Save className="w-4 h-4" />
            {busy ? 'Se salvează...' : 'Salvează formularul'}
          </button>
        </div>
        <div className="h-2 bg-gray-800">
          <div className="h-2 bg-[#FFB300] transition-all" style={{ width: `${totalCompletion}%` }} />
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-3" data-testid="gas-sections">
        {SECTIONS.map((section) => {
          const Icon = section.icon;
          const sc = completion?.sections?.[section.id] || { filled: 0, total: section.fields.length, percent: 0 };
          const isOpen = openSection === section.id;
          return (
            <div key={section.id} className="bg-white border border-gray-200" data-testid={`gas-section-${section.id}`}>
              <button
                type="button"
                onClick={() => setOpenSection(isOpen ? null : section.id)}
                className="w-full px-5 py-4 flex items-center gap-4 hover:bg-gray-50 transition"
              >
                <div className="w-10 h-10 bg-black text-[#FFB300] flex items-center justify-center rounded-sm shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-semibold text-[15px]">{section.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{section.subtitle}</div>
                </div>
                <div className="hidden md:flex flex-col items-end shrink-0">
                  <div className="text-xs font-mono uppercase tracking-wider text-gray-500">
                    {sc.filled}/{sc.total}
                  </div>
                  <div className="w-32 h-1 bg-gray-100 mt-1">
                    <div className="h-1 bg-[#FFB300]" style={{ width: `${sc.percent}%` }} />
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">{sc.percent}%</div>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </button>

              {isOpen && (
                <div className="border-t border-gray-200 grid md:grid-cols-2 gap-px bg-gray-100">
                  {section.fields.filter(f => fieldVisible(f, data)).map((f) => (
                    <FieldRow
                      key={f.name}
                      field={f}
                      value={data[f.name]}
                      onChange={set(f.name)}
                      onBlur={() => f.validate === 'cnp_cui' && validateCnpCui(f.name, data[f.name])}
                      validation={validation[f.name]}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom CTAs */}
      <div className="mt-8 flex items-center gap-3">
        <button onClick={save} disabled={busy} className="amber-btn disabled:opacity-50" data-testid="gas-save-btn-bottom">
          <Save className="w-4 h-4" />
          {busy ? 'Se salvează...' : 'Salvează formularul'}
        </button>
        <span className="text-xs text-gray-500">
          Datele sunt persistate pe proiectul activ. Folosite automat la generarea documentelor (memoriu, cerere, borderou).
        </span>
      </div>
    </AppShell>
  );
}

// ---- Field rendering -----------------------------------------------------
function FieldRow({ field, value, onChange, onBlur, validation }) {
  const isCheckbox = field.type === 'checkbox';
  const isTextarea = field.textarea;
  const isSelect = field.type === 'select';
  const cellClass = `bg-white p-4 ${field.col === 2 ? 'md:col-span-2' : ''}`;

  if (isCheckbox) {
    return (
      <div className={cellClass}>
        <label className="flex items-center gap-3 cursor-pointer" data-testid={`gas-field-${field.name}`}>
          <input
            type="checkbox"
            checked={!!value}
            onChange={onChange}
            className="w-5 h-5 accent-[#FFB300]"
          />
          <span className="text-sm font-medium">{field.label}</span>
        </label>
      </div>
    );
  }

  return (
    <div className={cellClass}>
      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-mono">{field.label}</span>
        {field.hint && <span className="text-[10px] text-gray-400 ml-2">· {field.hint}</span>}
      </label>
      {isTextarea ? (
        <textarea
          rows={3}
          value={value || ''}
          onChange={onChange}
          placeholder={field.placeholder}
          className="mt-1.5 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300] focus:ring-2 focus:ring-[#FFB300]/30"
          data-testid={`gas-field-${field.name}`}
        />
      ) : isSelect ? (
        <select
          value={value ?? ''}
          onChange={onChange}
          className="mt-1.5 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300] focus:ring-2 focus:ring-[#FFB300]/30 bg-white"
          data-testid={`gas-field-${field.name}`}
        >
          {field.options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ) : (
        <input
          type={field.type || 'text'}
          step={field.step}
          value={value ?? ''}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={field.placeholder}
          className={`mt-1.5 w-full border ${
            validation?.valid === false ? 'border-red-500' :
            validation?.valid === true ? 'border-green-500' :
            'border-gray-300'
          } px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300] focus:ring-2 focus:ring-[#FFB300]/30`}
          data-testid={`gas-field-${field.name}`}
        />
      )}
      {validation && (
        <div className={`text-[11px] mt-1 flex items-center gap-1 ${validation.valid ? 'text-green-600' : 'text-red-600'}`}>
          {validation.valid ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
          {validation.message}
        </div>
      )}
    </div>
  );
}
