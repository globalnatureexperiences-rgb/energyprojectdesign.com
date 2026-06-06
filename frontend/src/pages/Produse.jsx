/**
 * Pagina „Produse" (V5.0) — Showcase / Portfolio.
 * Export anonimizat al proiectelor pentru:
 *   - portfolio profesional (CV proiectant)
 *   - ofertă comercială către clienți noi
 *   - prezentare publică firmă
 *
 * Datele sensibile (nume beneficiar, CNP/CUI, adresă, numere aviz, contact) sunt
 * automatic înlocuite cu placeholder-e. Date publice (OSD, normative, soluție
 * tehnică) sunt păstrate ca dovadă a expertizei.
 *
 * + Buton „Descarcă dosar complet ZIP" pentru depunere reală la OSD.
 */
import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import {
  Package, Download, ShieldOff, Eye, ChevronRight, CheckCircle2, AlertCircle, Info,
  Briefcase, Archive, Sparkles, FileBadge, FlaskConical,
} from 'lucide-react';

const SUBDOMAINS = [
  { key: 'bransamente', label: 'Branșamente gaze naturale' },
  { key: 'extinderi', label: 'Extinderi conductă' },
  { key: 'instalatii-utilizare', label: 'Instalații utilizare' },
  { key: 'studii-fezabilitate', label: 'Studii de fezabilitate' },
  { key: 'modernizari', label: 'Modernizări / Înlocuiri / Devieri' },
];

export default function Produse() {
  const [active, setActive] = useState('bransamente');
  const [portfolio, setPortfolio] = useState(null);
  const [completeness, setCompleteness] = useState(null);
  const [loadingPortfolio, setLoadingPortfolio] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [loadingZip, setLoadingZip] = useState(false);

  const loadPortfolio = async (sub) => {
    setLoadingPortfolio(true);
    setPortfolio(null);
    try {
      const { data } = await api.get(`/project/gas/${sub}/portfolio`);
      setPortfolio(data);
    } catch (e) {
      if (e?.response?.status === 404) {
        toast.error('Nu există date pentru acest subdomeniu — încarcă întâi un demo sau completează formularul');
      } else {
        toast.error(e?.response?.data?.detail || 'Eroare portfolio');
      }
    } finally { setLoadingPortfolio(false); }
  };

  const loadCompleteness = async (sub) => {
    try {
      const { data } = await api.get(`/project/gas/${sub}/completeness`);
      setCompleteness(data);
    } catch { /* silent */ }
  };

  const loadDemo = async (sub) => {
    setLoadingDemo(true);
    try {
      const { data } = await api.post(`/project/gas/${sub}/load-demo`);
      toast.success(`Demo încărcat — ${data.completion.overall_percent}% completat`);
      await loadPortfolio(sub);
      await loadCompleteness(sub);
    } catch (e) {
      toast.error(e?.response?.data?.detail || 'Eroare load demo');
    } finally { setLoadingDemo(false); }
  };

  const downloadZip = async () => {
    setLoadingZip(true);
    try {
      const res = await api.get('/project/dossier/zip', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dossier_${active}_${new Date().toISOString().slice(0,10)}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success('Dosar ZIP descărcat');
    } catch (e) {
      toast.error('Eroare descărcare ZIP');
    } finally { setLoadingZip(false); }
  };

  useEffect(() => {
    loadPortfolio(active);
    loadCompleteness(active);
  }, [active]);

  return (
    <AppShell title="Produse — Showcase & Portfolio" subtitle="Export documente anonimizate pentru prezentare + Dosar ZIP complet pentru depunere reală (V5.0)">
      {/* Top intro */}
      <div className="bg-gradient-to-br from-black via-gray-900 to-black text-white p-6 md:p-8 mb-6 rounded-sm">
        <div className="grid md:grid-cols-2 gap-6 items-center">
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// produse & livrabile</div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mt-2">
              Două export-uri pentru orice proiect
            </h2>
            <p className="text-gray-300 text-sm mt-3 leading-relaxed">
              <strong>Portfolio</strong> (anonimizat) — pentru CV, ofertă comercială, showcase firmă.<br/>
              <strong>Dosar ZIP complet</strong> — JSON+PDF+DOCX-uri pentru depunere reală la OSD/primărie.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-black/40 backdrop-blur p-4 rounded-sm border border-gray-700">
              <ShieldOff className="w-5 h-5 text-[#FFB300] mb-2" />
              <div className="text-xs font-mono uppercase tracking-wider text-gray-400">portfolio</div>
              <div className="text-sm mt-1">Date sensibile auto-redactate</div>
            </div>
            <div className="bg-black/40 backdrop-blur p-4 rounded-sm border border-gray-700">
              <Archive className="w-5 h-5 text-[#FFB300] mb-2" />
              <div className="text-xs font-mono uppercase tracking-wider text-gray-400">zip dosar</div>
              <div className="text-sm mt-1">Manifest + PDF + DOCX-uri</div>
            </div>
          </div>
        </div>
      </div>

      {/* Subdomain selector */}
      <div className="flex flex-wrap gap-2 mb-6" data-testid="subdomain-tabs">
        {SUBDOMAINS.map(s => (
          <button
            key={s.key}
            data-testid={`tab-${s.key}`}
            onClick={() => setActive(s.key)}
            className={`px-4 py-2 text-sm font-medium rounded-sm transition border ${
              active === s.key
                ? 'bg-black text-[#FFB300] border-black'
                : 'bg-white text-gray-700 border-gray-200 hover:border-black'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        {/* Portfolio preview */}
        <div className="bg-white border border-gray-200 rounded-sm">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileBadge className="w-5 h-5 text-[#FFB300]" />
              <div>
                <div className="font-semibold">Preview portfolio (anonimizat)</div>
                <div className="text-xs text-gray-500">Datele sensibile sunt înlocuite cu placeholder-e *** sau [Confidențial]</div>
              </div>
            </div>
            {portfolio && (
              <button
                onClick={() => {
                  const blob = new Blob([JSON.stringify(portfolio, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `portfolio_${active}_${new Date().toISOString().slice(0,10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                data-testid="download-portfolio-json"
                className="text-xs px-3 py-1.5 border border-gray-300 hover:bg-gray-50 rounded-sm flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                JSON
              </button>
            )}
          </div>
          <div className="p-5">
            {loadingPortfolio ? (
              <div className="text-center text-gray-400 py-10 text-sm">Se încarcă...</div>
            ) : !portfolio ? (
              <div className="text-center py-10">
                <Info className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm mb-4">Nu există date pentru acest subdomeniu</p>
                <button
                  onClick={() => loadDemo(active)}
                  disabled={loadingDemo}
                  data-testid="load-demo-btn-empty"
                  className="amber-btn disabled:opacity-50 mx-auto"
                >
                  <FlaskConical className="w-4 h-4" />
                  Încarcă proiect demo pre-populat
                </button>
              </div>
            ) : (
              <>
                <div className="bg-amber-50 border-l-4 border-[#FFB300] p-3 mb-4 text-xs text-gray-700">
                  <strong className="text-amber-900">Disclaimer portofoliu:</strong> {portfolio.data._portfolio_disclaimer}
                </div>
                <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm" data-testid="portfolio-grid">
                  <Field label="Subdomeniu" value={portfolio.subdomain_label} />
                  <Field label="Denumire obiectiv" value={portfolio.data.mem_denumire_obiectiv} mono />
                  <Field label="Beneficiar" value={portfolio.data.solicitant_nume} mono />
                  <Field label="Amplasament" value={portfolio.data.mem_amplasament} mono />
                  <Field label="OSD" value={portfolio.data.osd_denumire} />
                  <Field label="Verificator" value={portfolio.data.vgd_nume} mono />
                  <Field label="RTE" value={portfolio.data.rte_nume} mono />
                  <Field label="Proiectant" value={portfolio.data.proiectant_firma} />
                  <Field label="Categorie importanță" value={portfolio.data.mem_categoria_importanta} />
                  <Field label="Normativ" value={portfolio.data.mem_normativ_principal} />
                  <Field label="Diametru conductă" value={portfolio.data.tehnic_diametru_conducta} />
                  <Field label="Material" value={portfolio.data.tehnic_material_conducta} />
                  <Field label="Lungime totală (m)" value={portfolio.data.tehnic_lungime_bransament} />
                  <Field label="Debit instalat (m³/h)" value={portfolio.data.consum_debit_instalat} />
                  <Field label="Putere termică (kW)" value={portfolio.data.consum_putere_termica} />
                  <Field label="Tip contor" value={portfolio.data.tehnic_tip_contor} />
                </div>
                <div className="mt-5 pt-4 border-t border-gray-200 text-xs text-gray-500">
                  <strong>Export generat:</strong> {new Date(portfolio.export_date).toLocaleString('ro-RO')} ·{' '}
                  <strong>De către:</strong> {portfolio.exported_by}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right panel: completeness + actions */}
        <div className="space-y-4">
          {/* Completeness check */}
          <div className="bg-white border border-gray-200 rounded-sm p-5" data-testid="completeness-panel">
            <div className="flex items-center gap-2 mb-3">
              <Briefcase className="w-4 h-4 text-[#FFB300]" />
              <div className="font-semibold text-sm">Verificare completitudine</div>
            </div>
            {completeness ? (
              <>
                <div className="flex items-baseline gap-2 mb-2">
                  <div className="text-3xl font-bold">{completeness.score}%</div>
                  <div className={`text-xs px-2 py-0.5 rounded-sm font-mono ${
                    completeness.ready ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {completeness.ready ? 'GATA' : 'ÎN PROGRES'}
                  </div>
                </div>
                <div className="h-1.5 bg-gray-100 mb-3">
                  <div className={`h-1.5 transition-all ${completeness.ready ? 'bg-emerald-500' : 'bg-[#FFB300]'}`}
                       style={{ width: `${completeness.score}%` }} />
                </div>
                <div className="text-xs text-gray-600 mb-3 leading-relaxed">
                  {completeness.recommendation}
                </div>
                {completeness.issues?.length > 0 && (
                  <div className="space-y-1 mb-3">
                    <div className="text-[10px] uppercase tracking-wider font-mono text-red-600">// probleme critice</div>
                    {completeness.issues.map((i, k) => (
                      <div key={k} className="flex items-start gap-1.5 text-xs text-red-700">
                        <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" /> {i.msg}
                      </div>
                    ))}
                  </div>
                )}
                {completeness.warnings?.length > 0 && (
                  <div className="space-y-1 mb-3">
                    <div className="text-[10px] uppercase tracking-wider font-mono text-amber-600">// avertismente</div>
                    {completeness.warnings.map((w, k) => (
                      <div key={k} className="flex items-start gap-1.5 text-xs text-amber-700">
                        <Info className="w-3 h-3 mt-0.5 shrink-0" /> {w.msg}
                      </div>
                    ))}
                  </div>
                )}
                <div className="text-[10px] uppercase tracking-wider font-mono text-emerald-600 mb-1">
                  // {completeness.completed?.length || 0} verificări trecute
                </div>
                <div className="space-y-0.5 max-h-32 overflow-y-auto pr-2">
                  {completeness.completed?.slice(0, 8).map((c, k) => (
                    <div key={k} className="flex items-start gap-1.5 text-[11px] text-gray-600">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" /> {c}
                    </div>
                  ))}
                  {completeness.completed?.length > 8 && (
                    <div className="text-[11px] text-gray-400 italic">... și încă {completeness.completed.length - 8}</div>
                  )}
                </div>
              </>
            ) : (
              <div className="text-xs text-gray-400">—</div>
            )}
          </div>

          {/* Actions */}
          <div className="bg-white border border-gray-200 rounded-sm p-5 space-y-2">
            <div className="text-[10px] uppercase tracking-wider font-mono text-gray-500 mb-2">// acțiuni</div>
            <button
              onClick={() => loadDemo(active)}
              disabled={loadingDemo}
              data-testid="load-demo-btn"
              className="w-full outline-btn disabled:opacity-50 justify-center"
            >
              <FlaskConical className="w-4 h-4" />
              {loadingDemo ? 'Se încarcă...' : 'Încarcă demo pre-populat'}
            </button>
            <button
              onClick={downloadZip}
              disabled={loadingZip}
              data-testid="download-zip-btn"
              className="w-full amber-btn disabled:opacity-50 justify-center"
            >
              <Download className="w-4 h-4" />
              {loadingZip ? 'Se generează...' : 'Descarcă dosar ZIP complet'}
            </button>
            <p className="text-[10px] text-gray-500 mt-2 leading-relaxed">
              ZIP conține: manifest JSON cu toate datele, raport PDF cu QR public de verificare, și toate documentele DOCX generate.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Field({ label, value, mono }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-mono">{label}</div>
      <div className={`text-gray-900 font-medium ${mono ? 'font-mono text-xs' : 'text-sm'}`} data-testid={`portfolio-field-${label}`}>
        {value || <span className="text-gray-300">—</span>}
      </div>
    </div>
  );
}
