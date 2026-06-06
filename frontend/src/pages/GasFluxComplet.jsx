/**
 * Flux complet documentație gaze naturale (V5.1).
 *
 * V5.1 — ÎMBUNĂTĂȚIRI:
 *  - Checklist documente per fază cu status individual (planificat | depus | aprobat | respins)
 *  - Faze reale extinse: cerere CU + anunțuri, avize (incl. drum/poliție rutieră),
 *    DTAC + PTH editabil, predare amplasament + ISC, recepție + carte tehnică
 *  - Buton „SIMULARE 1:1 PROIECT REAL" care marchează toate fazele complete cu doc-uri aprobate
 *  - Selector subdomeniu (1 din 5) pentru a alege ce simulare să încarce
 */
import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import {
  CheckCircle2, Circle, Lock, FileText, ChevronRight, Save, Calendar, FlaskConical, ArrowRight,
  AlertCircle, Clock, XCircle, RefreshCw,
} from 'lucide-react';

const SUBDOMAINS = [
  { key: 'bransamente', label: 'Branșamente' },
  { key: 'extinderi', label: 'Extinderi conductă' },
  { key: 'instalatii-utilizare', label: 'Instalații utilizare' },
  { key: 'studii-fezabilitate', label: 'Studii fezabilitate' },
  { key: 'modernizari', label: 'Modernizări/Înloc./Devieri' },
];

const STATUS_CONFIG = {
  planificat: { label: 'Planificat', color: 'bg-gray-100 text-gray-700', icon: Clock },
  depus:      { label: 'Depus',     color: 'bg-blue-100 text-blue-700',   icon: ArrowRight },
  aprobat:    { label: 'Aprobat',   color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  respins:    { label: 'Respins',   color: 'bg-red-100 text-red-700',     icon: XCircle },
};

export default function GasFluxComplet() {
  const [data, setData] = useState({ phases: [], completed: 0, total: 7, percent: 0 });
  const [activeKey, setActiveKey] = useState(null);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [simSubdomain, setSimSubdomain] = useState('bransamente');
  const [simulating, setSimulating] = useState(false);

  const load = async () => {
    try {
      const { data: res } = await api.get('/project/gas/flux/phases');
      setData(res);
      if (!activeKey && res.phases.length > 0) {
        const firstIncomplete = res.phases.find(p => !p.completed) || res.phases[0];
        setActiveKey(firstIncomplete.key);
        setNotes(firstIncomplete.notes || '');
      }
    } catch { toast.error('Eroare încărcare faze'); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const activePhase = data.phases.find(p => p.key === activeKey);

  const selectPhase = (phase) => {
    setActiveKey(phase.key);
    setNotes(phase.notes || '');
  };

  const updatePhase = async (changes) => {
    if (!activePhase) return;
    setBusy(true);
    try {
      await api.put(`/project/gas/flux/${activePhase.key}`, changes);
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Eroare update fază');
    } finally { setBusy(false); }
  };

  const setDocStatus = async (docKey, newStatus) => {
    await updatePhase({ doc_statuses: { [docKey]: newStatus } });
  };

  const simulateComplete = async () => {
    if (!confirm(
      `Acest lucru va POPULA proiectul activ cu un exemplu 1:1 (toate datele + toate fazele finalizate + ` +
      `toate documentele aprobate) pentru subdomeniul „${simSubdomain}". Continuați?`
    )) return;
    setSimulating(true);
    try {
      const { data: res } = await api.post(`/project/gas/${simSubdomain}/simulate-complete`);
      toast.success(`✓ ${res.message}`);
      await load();
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Eroare simulare');
    } finally { setSimulating(false); }
  };

  const fmt = (iso) => iso ? new Date(iso).toLocaleString('ro-RO', { dateStyle: 'short', timeStyle: 'short' }) : '—';

  return (
    <AppShell
      title="Flux complet documentație gaze naturale"
      subtitle="Wizard cap-coadă: 7 faze oficiale × 60+ documente (V5.1)"
    >
      {/* Simulate banner */}
      <div className="bg-gradient-to-br from-black to-gray-900 text-white p-5 md:p-6 mb-6 rounded-sm" data-testid="simulate-banner">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// simulare proiect real 1:1</div>
            <h3 className="text-lg md:text-xl font-bold tracking-tight mt-1">Încarcă instant un proiect COMPLET (date + 7 faze + toate documentele aprobate)</h3>
            <p className="text-gray-400 text-xs md:text-sm mt-1">Bazat pe modele reale: primăria Bălești, NTPEE Ord. ANRE 89/2018, comuna Zâmbetul, Calea Vitan.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 shrink-0">
            <select
              value={simSubdomain}
              onChange={e => setSimSubdomain(e.target.value)}
              className="px-3 py-2 bg-white text-black text-sm rounded-sm font-medium"
              data-testid="sim-subdomain"
            >
              {SUBDOMAINS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
            <button
              onClick={simulateComplete}
              disabled={simulating}
              data-testid="simulate-complete-btn"
              className="bg-[#FFB300] hover:bg-amber-400 text-black font-semibold px-5 py-2 rounded-sm transition disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <FlaskConical className="w-4 h-4" />
              {simulating ? 'Se simulează...' : 'SIMULARE 1:1'}
            </button>
          </div>
        </div>
      </div>

      {/* Progress header */}
      <div className="bg-white border border-gray-200 p-5 md:p-6 mb-6 rounded-sm" data-testid="flux-progress-header">
        <div className="text-[10px] uppercase tracking-[0.25em] text-gray-500 font-mono">// progres documentație</div>
        <div className="flex items-baseline gap-4 mt-1">
          <div className="text-3xl md:text-4xl font-bold">{data.percent}%</div>
          <div className="text-sm text-gray-500">{data.completed}/{data.total} faze finalizate</div>
        </div>
        <div className="h-2 bg-gray-100 mt-3">
          <div className={`h-2 transition-all ${data.percent === 100 ? 'bg-emerald-500' : 'bg-[#FFB300]'}`}
               style={{ width: `${data.percent}%` }} />
        </div>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-4 md:gap-6">
        {/* Phases sidebar */}
        <div className="space-y-2" data-testid="flux-phases-list">
          {data.phases.map((phase, idx) => {
            const prev = idx === 0 || data.phases[idx - 1].completed;
            const locked = !prev && !phase.completed;
            const isActive = phase.key === activeKey;
            const totalDocs = phase.doc_types?.length || 0;
            const approvedDocs = phase.doc_statuses
              ? Object.values(phase.doc_statuses).filter(s => s === 'aprobat').length
              : 0;
            return (
              <button
                key={phase.key}
                onClick={() => !locked && selectPhase(phase)}
                disabled={locked}
                data-testid={`flux-phase-${phase.key}`}
                className={`w-full text-left p-3 md:p-4 border rounded-sm transition flex items-start gap-3 ${
                  isActive ? 'border-black bg-black text-white' :
                  phase.completed ? 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100' :
                  locked ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed' :
                  'border-gray-200 bg-white hover:border-[#FFB300]'
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  {phase.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> :
                   locked ? <Lock className="w-5 h-5" /> :
                   <Circle className={`w-5 h-5 ${isActive ? 'text-[#FFB300]' : 'text-gray-400'}`} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`text-[10px] uppercase tracking-wider ${isActive ? 'text-[#FFB300]' : phase.completed ? 'text-emerald-700' : 'text-gray-400'}`}>
                    Faza {phase.id}
                  </div>
                  <div className="font-semibold text-[14px] line-clamp-2">{phase.title}</div>
                  <div className={`text-[10px] mt-1 ${isActive ? 'text-gray-300' : 'text-gray-500'}`}>
                    {approvedDocs}/{totalDocs} doc aprobate
                  </div>
                  {phase.completed_at && (
                    <div className="text-[10px] mt-0.5 opacity-70 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {fmt(phase.completed_at)}
                    </div>
                  )}
                </div>
                {isActive && <ChevronRight className="w-4 h-4 shrink-0 mt-1" />}
              </button>
            );
          })}
        </div>

        {/* Active phase detail */}
        {activePhase && (
          <div className="bg-white border border-gray-200 rounded-sm p-5 md:p-8" data-testid="flux-phase-detail">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300] font-mono">
              // Faza {activePhase.id} din 7
            </div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight mt-2 mb-2">{activePhase.title}</h2>
            <p className="text-gray-600 text-sm mb-6">{activePhase.description}</p>

            {/* Outputs / livrabile */}
            {activePhase.outputs?.length > 0 && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-sm">
                <div className="text-[10px] uppercase tracking-wider text-emerald-700 font-mono mb-2">
                  // livrabile faza
                </div>
                <ul className="space-y-1">
                  {activePhase.outputs.map((o, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-emerald-900">
                      <ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {o}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Doc checklist with statuses */}
            <div className="mb-6">
              <div className="text-xs uppercase tracking-wider text-gray-500 font-mono mb-3">
                // {activePhase.doc_types.length} documente necesare în această fază
              </div>
              <div className="space-y-2" data-testid="phase-docs-checklist">
                {activePhase.doc_types.map(docKey => {
                  const status = activePhase.doc_statuses?.[docKey] || 'planificat';
                  const cfg = STATUS_CONFIG[status];
                  const Icon = cfg.icon;
                  return (
                    <div key={docKey} className="flex items-center gap-3 p-3 border border-gray-200 rounded-sm bg-white hover:bg-gray-50 transition" data-testid={`doc-${docKey}`}>
                      <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                      <div className="flex-1 text-sm font-medium truncate">
                        {docKey.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase())}
                      </div>
                      <div className={`flex items-center gap-1.5 px-2 py-1 text-[10px] uppercase tracking-wider font-mono rounded-sm ${cfg.color}`}>
                        <Icon className="w-3 h-3" />
                        {cfg.label}
                      </div>
                      <select
                        value={status}
                        onChange={e => setDocStatus(docKey, e.target.value)}
                        disabled={busy}
                        className="text-xs border border-gray-300 rounded-sm px-2 py-1 bg-white"
                        data-testid={`doc-status-${docKey}`}
                      >
                        {Object.entries(STATUS_CONFIG).map(([k, c]) => (
                          <option key={k} value={k}>{c.label}</option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div className="mb-6">
              <label className="text-xs uppercase tracking-wider text-gray-500 font-mono mb-2 block">
                Notițe pe această fază
              </label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                placeholder="Ex: Cerere CU depusă la Primăria Sector 3 pe 12.06.2026, nr. dosar 4567..."
                className="w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300] focus:ring-2 focus:ring-[#FFB300]/30"
                data-testid="flux-phase-notes"
                spellCheck="true"
              />
            </div>

            {/* Timestamps */}
            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">Început</div>
                <div className="mt-1">{fmt(activePhase.started_at)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">Finalizat</div>
                <div className="mt-1">{fmt(activePhase.completed_at)}</div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 border-t border-gray-200 pt-5">
              <button
                onClick={() => updatePhase({ notes })}
                disabled={busy}
                className="outline-btn disabled:opacity-50 justify-center"
                data-testid="flux-save-notes"
              >
                <Save className="w-4 h-4" /> Salvează notițe
              </button>
              {!activePhase.completed ? (
                <button
                  onClick={() => updatePhase({ notes, completed: true })}
                  disabled={busy}
                  className="amber-btn disabled:opacity-50 justify-center"
                  data-testid="flux-mark-complete"
                >
                  <CheckCircle2 className="w-4 h-4" /> Marchează ca finalizată
                </button>
              ) : (
                <button
                  onClick={() => updatePhase({ completed: false })}
                  disabled={busy}
                  className="px-4 py-2.5 text-sm font-medium text-red-600 border border-red-200 hover:bg-red-50 rounded-sm disabled:opacity-50 flex items-center gap-2 justify-center"
                  data-testid="flux-unmark-complete"
                >
                  <RefreshCw className="w-4 h-4" /> Redeschide faza
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
