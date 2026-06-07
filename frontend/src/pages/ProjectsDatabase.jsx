/**
 * V5.3 — Bază de date proiecte (`/projects-database`).
 *
 * Coloane: nr proiect (auto EPD-YYYY/NNNN), beneficiar, lucrare, adresă,
 * industrie/subdomeniu, status, plan. Filtre + căutare + create + delete.
 */
import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import { Plus, Search, Trash2, Database, FileText, X } from 'lucide-react';

const STATUS_LABEL = {
  in_progress: { label: 'În lucru', color: 'bg-amber-100 text-amber-700' },
  submitted: { label: 'Depus', color: 'bg-blue-100 text-blue-700' },
  approved: { label: 'Aprobat', color: 'bg-emerald-100 text-emerald-700' },
  archived: { label: 'Arhivat', color: 'bg-gray-100 text-gray-600' },
};

export default function ProjectsDatabase() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    beneficiary_name: '', work_name: '', address: '',
    industry: 'gaze', subdomain: 'bransamente', status: 'in_progress',
  });

  const load = async () => {
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/projects-db?${params.toString()}`);
      setItems(data.items || []);
    } catch { toast.error('Eroare încărcare DB proiecte'); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [statusFilter]);

  const create = async () => {
    try {
      const { data } = await api.post('/projects-db', form);
      toast.success(`Proiect creat: ${data.project_metadata.project_no}`);
      setForm({ beneficiary_name: '', work_name: '', address: '', industry: 'gaze', subdomain: 'bransamente', status: 'in_progress' });
      setCreating(false);
      load();
    } catch (e) { toast.error(e?.response?.data?.detail || 'Eroare creare'); }
  };

  const del = async (id) => {
    if (!confirm('Ștergi acest proiect din DB?')) return;
    await api.delete(`/projects-db/${id}`);
    load();
  };

  return (
    <AppShell title="Bază de date proiecte" subtitle="Auto-numerotare EPD-YYYY/NNNN · Filtre · Import avize (V5.3)">
      <div className="bg-black text-white p-5 mb-5 rounded-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3" data-testid="db-header">
        <div className="flex items-center gap-3">
          <Database className="w-6 h-6 text-[#FFB300]" />
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// db proiecte</div>
            <h2 className="text-lg font-bold tracking-tight">{items.length} proiecte în portofoliu</h2>
          </div>
        </div>
        <button onClick={() => setCreating(true)} data-testid="create-project-btn"
          className="bg-[#FFB300] hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-sm flex items-center gap-2 whitespace-nowrap">
          <Plus className="w-4 h-4" /> Proiect nou
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 p-4 mb-4 rounded-sm flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()}
            data-testid="search-input"
            placeholder="Caută după nr proiect, beneficiar, lucrare, adresă..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 text-sm rounded-sm focus:outline-none focus:border-[#FFB300]" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          data-testid="status-filter"
          className="px-3 py-2 border border-gray-300 text-sm rounded-sm">
          <option value="">Toate statusurile</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <button onClick={load} data-testid="apply-filters-btn" className="outline-btn">Aplică</button>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-gray-500">Nr proiect</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-gray-500">Beneficiar</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-gray-500">Lucrare</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-gray-500">Adresă</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-gray-500">Industrie</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-gray-500">Status</th>
              <th className="text-left px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-gray-500">Acțiuni</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr><td colSpan="7" className="text-center py-10 text-gray-400">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
                Niciun proiect — apasă „Proiect nou" pentru a începe
              </td></tr>
            ) : items.map(it => {
              const st = STATUS_LABEL[it.status] || STATUS_LABEL.in_progress;
              return (
                <tr key={it.metadata_id} className="border-t border-gray-100 hover:bg-gray-50" data-testid={`proj-row-${it.metadata_id}`}>
                  <td className="px-3 py-2 font-mono text-xs font-semibold">{it.project_no}</td>
                  <td className="px-3 py-2">{it.beneficiary_name || '—'}</td>
                  <td className="px-3 py-2">{it.work_name || '—'}</td>
                  <td className="px-3 py-2 text-gray-600 text-xs">{it.address || '—'}</td>
                  <td className="px-3 py-2 text-xs">{it.industry || 'gaze'} / {it.subdomain || '—'}</td>
                  <td className="px-3 py-2">
                    <span className={`px-2 py-0.5 text-[10px] uppercase tracking-wider rounded-sm ${st.color}`}>{st.label}</span>
                  </td>
                  <td className="px-3 py-2">
                    <button onClick={() => del(it.metadata_id)} data-testid={`del-${it.metadata_id}`}
                      className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create modal */}
      {creating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" data-testid="create-modal">
          <div className="bg-white rounded-sm max-w-lg w-full p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Proiect nou</h3>
              <button onClick={() => setCreating(false)} data-testid="close-modal"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <Input label="Beneficiar" value={form.beneficiary_name} onChange={v => setForm({ ...form, beneficiary_name: v })} testid="form-beneficiar" />
              <Input label="Lucrare" value={form.work_name} onChange={v => setForm({ ...form, work_name: v })} testid="form-work-name" />
              <Input label="Adresă" value={form.address} onChange={v => setForm({ ...form, address: v })} testid="form-address" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Industrie" value={form.industry} onChange={v => setForm({ ...form, industry: v })} testid="form-industry" />
                <Input label="Subdomeniu" value={form.subdomain} onChange={v => setForm({ ...form, subdomain: v })} testid="form-subdomain" />
              </div>
              <button onClick={create} data-testid="submit-create-btn"
                className="amber-btn w-full justify-center">Creează proiect</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function Input({ label, value, onChange, testid }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} data-testid={testid}
        className="mt-1 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300]" />
    </div>
  );
}
