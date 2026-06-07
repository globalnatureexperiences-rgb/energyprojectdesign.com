/**
 * V5.3 — Marketplace lucrări (`/marketplace`).
 *
 * Listă publică intra-platformă a lucrărilor postate de societăți afiliate.
 * Proiectanții pot căuta + filtra + aplica. La acceptare → migrare automată
 * date în proiect nou (vezi `/inbox`).
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import { Search, MapPin, Calendar, Euro, Briefcase, Plus, X } from 'lucide-react';

export default function Marketplace() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [industry, setIndustry] = useState('');
  const [showPost, setShowPost] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', location: '', industry: 'gaze', subdomain: 'bransamente',
    deadline: '', budget_eur_min: '', budget_eur_max: '', contact_email: '',
  });

  const load = async () => {
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (industry) params.set('industry', industry);
      const { data } = await api.get(`/marketplace/jobs?${params.toString()}`);
      setItems(data.items || []);
    } catch { toast.error('Eroare încărcare marketplace'); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [industry]);

  const postJob = async () => {
    if (!form.title.trim()) return toast.error('Titlu obligatoriu');
    try {
      const payload = { ...form };
      if (payload.budget_eur_min) payload.budget_eur_min = Number(payload.budget_eur_min);
      if (payload.budget_eur_max) payload.budget_eur_max = Number(payload.budget_eur_max);
      await api.post('/marketplace/jobs', payload);
      toast.success('Lucrare postată');
      setShowPost(false);
      setForm({ title: '', description: '', location: '', industry: 'gaze', subdomain: 'bransamente', deadline: '', budget_eur_min: '', budget_eur_max: '', contact_email: '' });
      load();
    } catch (e) { toast.error(e?.response?.data?.detail || 'Eroare postare'); }
  };

  return (
    <AppShell title="Marketplace lucrări" subtitle="Lucrări disponibile în societăți afiliate · Aplică intern · Migrare automată date (V5.3)">
      <div className="bg-gradient-to-br from-black to-gray-900 text-white p-5 mb-5 rounded-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3" data-testid="mkt-header">
        <div className="flex items-center gap-3">
          <Briefcase className="w-7 h-7 text-[#FFB300]" />
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// marketplace afiliați</div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight">{items.length} lucrări deschise spre aplicare</h2>
            <p className="text-gray-400 text-xs mt-1">La acceptare aplicație → datele se migrează automat în proiect nou</p>
          </div>
        </div>
        <button onClick={() => setShowPost(true)} data-testid="post-job-btn"
          className="bg-[#FFB300] hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-sm flex items-center gap-2 whitespace-nowrap">
          <Plus className="w-4 h-4" /> Postează lucrare
        </button>
      </div>

      <div className="bg-white border border-gray-200 p-4 mb-4 rounded-sm flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()}
            data-testid="mkt-search"
            placeholder="Caută după titlu, descriere, locație..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 text-sm rounded-sm focus:outline-none focus:border-[#FFB300]" />
        </div>
        <select value={industry} onChange={e => setIndustry(e.target.value)}
          data-testid="mkt-industry-filter"
          className="px-3 py-2 border border-gray-300 text-sm rounded-sm">
          <option value="">Toate industriile</option>
          <option value="gaze">Gaze naturale</option>
          <option value="electrica">Electrică</option>
          <option value="apa">Apă & canalizare</option>
          <option value="civile">Construcții civile</option>
          <option value="telecom">Telecom</option>
          <option value="fotovoltaice">Fotovoltaice</option>
        </select>
        <button onClick={load} data-testid="mkt-search-btn" className="outline-btn">Caută</button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.length === 0 ? (
          <div className="col-span-full bg-white border border-dashed border-gray-300 p-10 text-center text-gray-400 rounded-sm">
            <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-30" />
            Nicio lucrare disponibilă acum. Verifică din nou mai târziu sau postează una.
          </div>
        ) : items.map(job => (
          <Link to={`/marketplace/jobs/${job.job_id}`} key={job.job_id} data-testid={`job-card-${job.job_id}`}
            className="bg-white border border-gray-200 hover:border-[#FFB300] transition rounded-sm p-4 flex flex-col">
            <div className="text-[10px] uppercase tracking-wider text-[#FFB300] font-mono">{job.industry} / {job.subdomain || '—'}</div>
            <h3 className="font-semibold text-base mt-1 line-clamp-2">{job.title}</h3>
            <p className="text-xs text-gray-600 mt-2 line-clamp-3">{job.description}</p>
            <div className="mt-auto pt-3 space-y-1 text-xs text-gray-500">
              {job.location && <div className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</div>}
              {job.deadline && <div className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {job.deadline}</div>}
              {(job.budget_eur_min || job.budget_eur_max) && (
                <div className="flex items-center gap-1"><Euro className="w-3 h-3" />
                  {job.budget_eur_min || '?'} – {job.budget_eur_max || '?'} EUR
                </div>
              )}
              <div className="text-[10px] mt-1">{job.applications_count || 0} aplicații</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Post job modal */}
      {showPost && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" data-testid="post-modal">
          <div className="bg-white rounded-sm max-w-lg w-full p-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Postează lucrare</h3>
              <button onClick={() => setShowPost(false)} data-testid="close-post"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <Inp label="Titlu *" value={form.title} onChange={v => setForm({ ...form, title: v })} testid="post-title" />
              <Inp label="Locație" value={form.location} onChange={v => setForm({ ...form, location: v })} testid="post-location" />
              <Inp label="Descriere" value={form.description} onChange={v => setForm({ ...form, description: v })} multiline testid="post-desc" />
              <div className="grid grid-cols-2 gap-3">
                <Inp label="Industrie" value={form.industry} onChange={v => setForm({ ...form, industry: v })} testid="post-industry" />
                <Inp label="Subdomeniu" value={form.subdomain} onChange={v => setForm({ ...form, subdomain: v })} testid="post-subdomain" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Inp label="Buget min EUR" value={form.budget_eur_min} onChange={v => setForm({ ...form, budget_eur_min: v })} type="number" testid="post-bmin" />
                <Inp label="Buget max EUR" value={form.budget_eur_max} onChange={v => setForm({ ...form, budget_eur_max: v })} type="number" testid="post-bmax" />
              </div>
              <Inp label="Deadline" value={form.deadline} onChange={v => setForm({ ...form, deadline: v })} type="date" testid="post-deadline" />
              <Inp label="Email contact" value={form.contact_email} onChange={v => setForm({ ...form, contact_email: v })} type="email" testid="post-email" />
              <button onClick={postJob} data-testid="submit-post-btn" className="amber-btn w-full justify-center">Postează</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function Inp({ label, value, onChange, type = 'text', multiline, testid }) {
  return (
    <div>
      <label className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">{label}</label>
      {multiline ? (
        <textarea rows={3} value={value} onChange={e => onChange(e.target.value)} data-testid={testid}
          className="mt-1 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300]" />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} data-testid={testid}
          className="mt-1 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300]" />
      )}
    </div>
  );
}
