/**
 * V5.3 — Marketplace SEAP (`/marketplace/seap`).
 *
 * Listare lucrări tip achiziții publice (primării, OSD, ISC, minister, consiliu județean)
 * cu aplicare internă, fără ieșire către SEAP oficial.
 */
import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import { Building2, Search, Plus, X, Send } from 'lucide-react';

const PARTNER_LABEL = {
  primarie: 'Primărie',
  osd: 'OSD',
  isc: 'ISC',
  minister: 'Minister',
  jud_council: 'Consiliu județean',
};

export default function MarketplaceSeap() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [partnerType, setPartnerType] = useState('');
  const [showPost, setShowPost] = useState(false);
  const [applyTo, setApplyTo] = useState(null);
  const [form, setForm] = useState({
    partner_type: 'primarie', partner_name: '', cpv_code: '', title: '', description: '',
    budget_eur: '', deadline_apply: '', deadline_complete: '', criteria: '',
  });
  const [applyForm, setApplyForm] = useState({ cv_text: '', proposed_price_eur: '', message: '' });

  const load = async () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (partnerType) params.set('partner_type', partnerType);
    const { data } = await api.get(`/marketplace/seap?${params.toString()}`);
    setItems(data.items || []);
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [partnerType]);

  const post = async () => {
    if (!form.title.trim()) return toast.error('Titlu obligatoriu');
    const p = { ...form };
    if (p.budget_eur) p.budget_eur = Number(p.budget_eur);
    try {
      await api.post('/marketplace/seap', p);
      toast.success('Lucrare SEAP publicată');
      setShowPost(false);
      load();
    } catch (e) { toast.error(e?.response?.data?.detail || 'Eroare'); }
  };

  const submitApply = async () => {
    const p = { job_id: applyTo, ...applyForm };
    if (p.proposed_price_eur) p.proposed_price_eur = Number(p.proposed_price_eur);
    else delete p.proposed_price_eur;
    try {
      await api.post(`/marketplace/seap/${applyTo}/apply`, p);
      toast.success('Aplicație SEAP trimisă');
      setApplyTo(null);
      setApplyForm({ cv_text: '', proposed_price_eur: '', message: '' });
    } catch (e) { toast.error(e?.response?.data?.detail || 'Eroare aplicare'); }
  };

  return (
    <AppShell title="Marketplace SEAP" subtitle="Achiziții publice ale partenerilor · Aplicare internă (V5.3)">
      <div className="bg-blue-900 text-white p-5 mb-5 rounded-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3" data-testid="seap-header">
        <div className="flex items-center gap-3">
          <Building2 className="w-7 h-7 text-amber-300" />
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-amber-300">// achiziții publice</div>
            <h2 className="text-lg font-bold tracking-tight">{items.length} lucrări SEAP active</h2>
          </div>
        </div>
        <button onClick={() => setShowPost(true)} data-testid="post-seap-btn"
          className="bg-amber-300 hover:bg-amber-400 text-blue-900 font-semibold px-4 py-2 rounded-sm flex items-center gap-2 whitespace-nowrap">
          <Plus className="w-4 h-4" /> Publică SEAP
        </button>
      </div>

      <div className="bg-white border border-gray-200 p-4 mb-4 rounded-sm flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()}
            placeholder="Caută titlu, CPV, partener..." data-testid="seap-search"
            className="w-full pl-9 pr-3 py-2 border border-gray-300 text-sm rounded-sm" />
        </div>
        <select value={partnerType} onChange={e => setPartnerType(e.target.value)}
          data-testid="seap-partner-filter"
          className="px-3 py-2 border border-gray-300 text-sm rounded-sm">
          <option value="">Toți partenerii</option>
          {Object.entries(PARTNER_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button onClick={load} className="outline-btn">Caută</button>
      </div>

      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase text-gray-500">Partener</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase text-gray-500">CPV</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase text-gray-500">Titlu</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase text-gray-500">Buget</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase text-gray-500">Deadline</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase text-gray-500">Acțiuni</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-10 text-gray-400">Nicio lucrare SEAP încă</td></tr>
            ) : items.map(it => (
              <tr key={it.seap_id} className="border-t border-gray-100 hover:bg-gray-50" data-testid={`seap-row-${it.seap_id}`}>
                <td className="px-3 py-2 text-xs">
                  <span className="inline-block px-2 py-0.5 bg-blue-100 text-blue-700 rounded-sm text-[10px] uppercase">{PARTNER_LABEL[it.partner_type] || it.partner_type}</span>
                  <div className="text-gray-500 mt-0.5">{it.partner_name}</div>
                </td>
                <td className="px-3 py-2 font-mono text-xs">{it.cpv_code || '—'}</td>
                <td className="px-3 py-2">{it.title}</td>
                <td className="px-3 py-2 text-xs">{it.budget_eur ? `${it.budget_eur.toLocaleString()} EUR` : '—'}</td>
                <td className="px-3 py-2 text-xs text-gray-600">{it.deadline_apply || '—'}</td>
                <td className="px-3 py-2">
                  <button onClick={() => setApplyTo(it.seap_id)} data-testid={`apply-seap-${it.seap_id}`}
                    className="text-xs text-[#FFB300] hover:underline flex items-center gap-1">
                    <Send className="w-3 h-3" /> Aplică
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Post modal */}
      {showPost && (
        <Modal title="Publică lucrare SEAP" close={() => setShowPost(false)}>
          <Sel label="Tip partener" value={form.partner_type} onChange={v => setForm({ ...form, partner_type: v })} options={PARTNER_LABEL} testid="post-seap-partner-type" />
          <Inp label="Nume partener" value={form.partner_name} onChange={v => setForm({ ...form, partner_name: v })} testid="post-seap-partner-name" />
          <Inp label="Cod CPV" value={form.cpv_code} onChange={v => setForm({ ...form, cpv_code: v })} testid="post-seap-cpv" />
          <Inp label="Titlu *" value={form.title} onChange={v => setForm({ ...form, title: v })} testid="post-seap-title" />
          <Inp label="Descriere" value={form.description} onChange={v => setForm({ ...form, description: v })} multiline testid="post-seap-desc" />
          <Inp label="Buget EUR" value={form.budget_eur} onChange={v => setForm({ ...form, budget_eur: v })} type="number" testid="post-seap-budget" />
          <Inp label="Deadline aplicare" value={form.deadline_apply} onChange={v => setForm({ ...form, deadline_apply: v })} type="date" testid="post-seap-dapply" />
          <Inp label="Criterii" value={form.criteria} onChange={v => setForm({ ...form, criteria: v })} multiline testid="post-seap-criteria" />
          <button onClick={post} data-testid="submit-post-seap" className="amber-btn w-full justify-center">Publică</button>
        </Modal>
      )}

      {/* Apply modal */}
      {applyTo && (
        <Modal title="Aplicare lucrare SEAP" close={() => setApplyTo(null)}>
          <Inp label="CV / Portofoliu" value={applyForm.cv_text} onChange={v => setApplyForm({ ...applyForm, cv_text: v })} multiline testid="apply-seap-cv" />
          <Inp label="Preț propus EUR" value={applyForm.proposed_price_eur} onChange={v => setApplyForm({ ...applyForm, proposed_price_eur: v })} type="number" testid="apply-seap-price" />
          <Inp label="Mesaj" value={applyForm.message} onChange={v => setApplyForm({ ...applyForm, message: v })} multiline testid="apply-seap-msg" />
          <button onClick={submitApply} data-testid="submit-apply-seap" className="amber-btn w-full justify-center">Trimite aplicația</button>
        </Modal>
      )}
    </AppShell>
  );
}

function Modal({ title, close, children }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-sm max-w-lg w-full p-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={close}><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-3">{children}</div>
      </div>
    </div>
  );
}

function Inp({ label, value, onChange, type = 'text', multiline, testid }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">{label}</label>
      {multiline
        ? <textarea rows={3} value={value} onChange={e => onChange(e.target.value)} data-testid={testid}
            className="mt-1 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm" />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} data-testid={testid}
            className="mt-1 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm" />}
    </div>
  );
}

function Sel({ label, value, onChange, options, testid }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} data-testid={testid}
        className="mt-1 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm bg-white">
        {Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </div>
  );
}
