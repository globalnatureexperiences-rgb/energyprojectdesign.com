/**
 * Flux complet documentație gaze naturale (V4.11).
 * Wizard cap-coadă cu 7 faze oficiale, fiecare cu propriul stage + notes + doc-uri.
 *
 * Faze (Legea 50/1991 + Cod gaze ANRE):
 *   1. Certificat de Urbanism (CU)
 *   2. Avize și acorduri (OSD gaze, electric, apă/canal, telecom, mediu, ISC)
 *   3. Proiect tehnic + verificare VGD
 *   4. Autorizație de Construire (AC)
 *   5. Documentație de execuție
 *   6. Dispoziție de șantier + execuție
 *   7. Recepție lucrări + PV punere în funcțiune (PIF)
 */
import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import { CheckCircle2, Circle, Lock, FileText, ChevronRight, Save, Calendar } from 'lucide-react';

export default function GasFluxComplet() {
  const [data, setData] = useState({ phases: [], completed: 0, total: 7, percent: 0 });
  const [activeKey, setActiveKey] = useState(null);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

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
      toast.success('Fază actualizată');
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Eroare update fază');
    } finally { setBusy(false); }
  };

  const fmt = (iso) => iso ? new Date(iso).toLocaleString('ro-RO', { dateStyle: 'short', timeStyle: 'short' }) : '—';

  return (
    <AppShell
      title="Flux complet documentație gaze naturale"
      subtitle="Wizard cap-coadă: 7 faze de la Certificat Urbanism până la Recepție lucrări"
    >
      {/* Progress header */}
      <div className="bg-black text-white p-5 md:p-6 mb-6 rounded-sm">
        <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// progres documentație</div>
        <div className="flex items-baseline gap-4 mt-2">
          <div className="text-3xl md:text-4xl font-bold">{data.percent}%</div>
          <div className="text-sm text-gray-400">{data.completed}/{data.total} faze finalizate</div>
        </div>
        <div className="h-2 bg-gray-800 mt-4">
          <div className="h-2 bg-[#FFB300] transition-all" style={{ width: `${data.percent}%` }} />
        </div>
      </div>

      <div className="grid md:grid-cols-[320px_1fr] gap-4 md:gap-6">
        {/* Phases sidebar */}
        <div className="space-y-2" data-testid="flux-phases-list">
          {data.phases.map((phase, idx) => {
            const prev = idx === 0 || data.phases[idx - 1].completed;
            const locked = !prev && !phase.completed; // strict sequential
            const isActive = phase.key === activeKey;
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
                  <div className="font-semibold text-[14px] truncate">{phase.title}</div>
                  {phase.completed_at && (
                    <div className="text-[10px] mt-1 opacity-70 flex items-center gap-1">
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
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mt-2 mb-2">{activePhase.title}</h2>
            <p className="text-gray-600 mb-6">{activePhase.description}</p>

            {/* Doc types needed */}
            <div className="mb-6">
              <div className="text-xs uppercase tracking-wider text-gray-500 font-mono mb-3">
                // Documente necesare în această fază
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {activePhase.doc_types.map(dt => (
                  <div key={dt} className="flex items-center gap-2 p-2.5 border border-gray-200 rounded-sm bg-gray-50">
                    <FileText className="w-4 h-4 text-gray-500 shrink-0" />
                    <span className="text-sm">{dt.replaceAll('_', ' ')}</span>
                  </div>
                ))}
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
                rows={4}
                placeholder="Ex: Cerere CU depusă la Primăria Sector 3 pe 12.06.2026, nr. dosar 4567..."
                className="w-full border border-gray-300 px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-[#FFB300] focus:ring-2 focus:ring-[#FFB300]/30"
                data-testid="flux-phase-notes"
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
                  <Circle className="w-4 h-4" /> Redeschide faza
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
