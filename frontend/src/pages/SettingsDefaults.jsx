/**
 * Pagina Setări implicite proiectant (V5.2) — `/settings/defaults`.
 *
 * Memorează: identitate firmă/atestat, ștampilă olograf, recipienți standard per
 * categorie (primării, OSD, verificator, ISC, intern, executant, beneficiar) cu
 * email-uri nelimitate, template email, mapping fază → categorii recipienți.
 *
 * Folosit la trimiterea documentației per fază în 1 click, în loc să tastezi
 * email-urile de fiecare dată. Permite operare „20-50 proiecte/zi".
 */
import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import { Save, Plus, X, Mail, Building2, Wrench, BadgeCheck, ShieldCheck, Users, FileSignature, Crown } from 'lucide-react';
import { useSpellCheck } from '../hooks/useSpellCheck';

const RECIPIENT_CATEGORIES = [
  { key: 'default_recipients_primaria', label: 'Primării', icon: Building2,
    hint: 'Email-uri primării (Sector 3, Sector 4, Zâmbetul...)', placeholder: 'primaria.sector3@bucuresti.ro' },
  { key: 'default_recipients_osd', label: 'OSD', icon: Wrench,
    hint: 'Operatori distribuție (Distrigaz, DELGAZ, ENGIE, GMR)', placeholder: 'racordari@distrigazsud.ro' },
  { key: 'default_recipients_verificator', label: 'Verificator VGD', icon: BadgeCheck,
    hint: 'Verificatori autorizați ANRE', placeholder: 'andrei.popescu@vgd.ro' },
  { key: 'default_recipients_isc', label: 'ISC', icon: ShieldCheck,
    hint: 'Inspectoratul de Stat în Construcții', placeholder: 'isc.bucuresti@gov.ro' },
  { key: 'default_recipients_intern', label: 'Departamente interne', icon: Users,
    hint: 'DTP, contabilitate, ofertare, ofițer date GDPR', placeholder: 'contabilitate@energyprojectdesign.ro' },
  { key: 'default_recipients_executant', label: 'Executant', icon: Wrench,
    hint: 'Firma de execuție / responsabil RTE', placeholder: 'maria.constantin@gazinstalpro.ro' },
  { key: 'default_recipients_beneficiar', label: 'Beneficiari (uzual)', icon: Users,
    hint: 'Email-uri uzuale ale beneficiarilor recurenți', placeholder: 'beneficiar@example.com' },
];

export default function SettingsDefaults() {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newEmail, setNewEmail] = useState({});  // { categoryKey: "input value" }
  const { spellCheckOn, SpellCheckBanner } = useSpellCheck();

  const load = async () => {
    try {
      const { data: res } = await api.get('/user/defaults');
      setData(res);
    } catch { toast.error('Eroare încărcare setări'); }
  };
  useEffect(() => { load(); }, []);

  const set = (key, value) => setData(d => ({ ...d, [key]: value }));

  const addRecipient = (categoryKey) => {
    const email = (newEmail[categoryKey] || '').trim();
    if (!email) return;
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error('Adresă email invalidă');
      return;
    }
    const current = data?.[categoryKey] || [];
    if (current.includes(email)) {
      toast.warning('Email-ul este deja în listă');
      return;
    }
    set(categoryKey, [...current, email]);
    setNewEmail({ ...newEmail, [categoryKey]: '' });
  };

  const removeRecipient = (categoryKey, email) => {
    set(categoryKey, (data?.[categoryKey] || []).filter(e => e !== email));
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/user/defaults', data);
      toast.success('Setări salvate — vor fi folosite la următoarele proiecte');
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Eroare salvare');
    } finally { setSaving(false); }
  };

  if (!data) {
    return <AppShell title="Setări implicite"><div className="p-8 text-gray-400">Se încarcă...</div></AppShell>;
  }

  const totalRecipients = RECIPIENT_CATEGORIES.reduce((sum, c) => sum + (data[c.key]?.length || 0), 0);

  return (
    <AppShell
      title="Setări implicite proiectant"
      subtitle={`Memorate persistent pentru operare 20-50 proiecte/zi · ${totalRecipients} destinatari în total (V5.2)`}
    >
      <SpellCheckBanner />

      {/* Header info + save */}
      <div className="bg-black text-white p-5 md:p-6 mb-6 rounded-sm" data-testid="defaults-header">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// configurare standard</div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight mt-1">Setări care se aplică automat la fiecare proiect nou</h2>
            <p className="text-gray-300 text-xs md:text-sm mt-1 max-w-2xl">
              Identitate firmă · Ștampilă olograf · Recipienți standard per categorie · Template email · Mapping fază → categorii preferate.
              Permite trimiterea documentației în 1 click (în loc de tastat email-urile de fiecare dată).
            </p>
          </div>
          <button onClick={save} disabled={saving} data-testid="save-defaults-btn"
            className="bg-[#FFB300] hover:bg-amber-400 text-black font-semibold px-5 py-2.5 rounded-sm flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap">
            <Save className="w-4 h-4" />
            {saving ? 'Se salvează...' : 'Salvează setări'}
          </button>
        </div>
      </div>

      {/* Identitate firmă */}
      <div className="bg-white border border-gray-200 rounded-sm mb-5">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center gap-2">
          <FileSignature className="w-4 h-4 text-[#FFB300]" />
          <div className="font-semibold">Identitate proiectant (preluat în toate proiectele)</div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 p-5">
          <Field label="Denumire firmă proiectantă" name="default_proiectant_firma" value={data.default_proiectant_firma}
            onChange={v => set('default_proiectant_firma', v)} spellCheck={spellCheckOn} />
          <Field label="Atestat ANRE proiectant" name="default_atestat_anre" value={data.default_atestat_anre}
            onChange={v => set('default_atestat_anre', v)} placeholder="ex: PG.A-1234-2024" />
        </div>
      </div>

      {/* Recipienți per categorie */}
      <div className="bg-white border border-gray-200 rounded-sm mb-5">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center gap-2">
          <Mail className="w-4 h-4 text-[#FFB300]" />
          <div className="font-semibold">Destinatari standard (email-uri NELIMITATE pe PRO)</div>
        </div>
        <div className="p-5 space-y-5">
          {RECIPIENT_CATEGORIES.map(cat => {
            const Icon = cat.icon;
            const list = data[cat.key] || [];
            return (
              <div key={cat.key} data-testid={`recipients-${cat.key}`}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4 text-gray-500" />
                  <div className="text-sm font-semibold">{cat.label}</div>
                  <span className="text-xs text-gray-400">· {list.length} email-uri</span>
                </div>
                <p className="text-xs text-gray-500 mb-2">{cat.hint}</p>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {list.map(email => (
                    <div key={email} className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 transition rounded-sm px-2 py-1 text-xs">
                      <span className="font-mono">{email}</span>
                      <button onClick={() => removeRecipient(cat.key, email)}
                        data-testid={`remove-${cat.key}-${email}`}
                        className="text-gray-400 hover:text-red-500">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input type="email" value={newEmail[cat.key] || ''}
                    onChange={e => setNewEmail({ ...newEmail, [cat.key]: e.target.value })}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addRecipient(cat.key))}
                    placeholder={cat.placeholder}
                    className="flex-1 border border-gray-300 px-3 py-1.5 text-sm rounded-sm focus:outline-none focus:border-[#FFB300]"
                    data-testid={`input-${cat.key}`} />
                  <button onClick={() => addRecipient(cat.key)}
                    data-testid={`add-${cat.key}`}
                    className="px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-sm rounded-sm flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Adaugă
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Template email */}
      <div className="bg-white border border-gray-200 rounded-sm mb-5">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center gap-2">
          <Mail className="w-4 h-4 text-[#FFB300]" />
          <div className="font-semibold">Template email standard</div>
        </div>
        <div className="grid gap-4 p-5">
          <Field label="Subiect" name="default_email_subject" value={data.default_email_subject}
            onChange={v => set('default_email_subject', v)} spellCheck={spellCheckOn} />
          <div>
            <label className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-mono">Corp mesaj</label>
            <textarea rows={6} value={data.default_email_body || ''}
              onChange={e => set('default_email_body', e.target.value)}
              spellCheck={spellCheckOn}
              className="mt-1.5 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm font-mono focus:outline-none focus:border-[#FFB300]"
              data-testid="default-email-body" />
          </div>
        </div>
      </div>

      {/* PRO upgrade hint */}
      <div className="bg-gradient-to-br from-amber-100 to-amber-50 border-2 border-[#FFB300] rounded-sm p-5 md:p-6">
        <div className="flex items-start gap-4">
          <Crown className="w-8 h-8 text-[#FFB300] shrink-0" />
          <div className="flex-1">
            <div className="text-[10px] uppercase tracking-[0.25em] text-amber-700 font-mono">// plan pro — 399 eur/lună</div>
            <h3 className="text-lg md:text-xl font-bold tracking-tight mt-1">Deblochează productivitatea reală: 20-50 proiecte/zi</h3>
            <ul className="text-sm text-gray-800 mt-3 space-y-1">
              <li>• Email-uri <strong>NELIMITATE</strong> per fază (standard: max 3)</li>
              <li>• Generare <strong>BULK</strong> toate 79 documente cu 1 click</li>
              <li>• Auto-semnătură <strong>olograf + digital</strong> (ștampila încărcată)</li>
              <li>• Verificator role cu acces GitHub</li>
              <li>• Bază de date avansată cu căutare full-text</li>
            </ul>
            <a href="/pricing" className="inline-block mt-4 amber-btn" data-testid="upgrade-pro-btn">
              <Crown className="w-4 h-4" /> Upgrade la PRO
            </a>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Field({ label, name, value, onChange, placeholder, spellCheck = true }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-mono">{label}</label>
      <input value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        spellCheck={spellCheck}
        className="mt-1.5 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300]"
        data-testid={`field-${name}`} />
    </div>
  );
}
