/**
 * Hub Industrii Gaze Naturale — landing pentru toate subdomeniile + acces flux complet.
 */
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import { Network, Workflow, Factory, FileSearch, RefreshCcw, Route, ArrowRight } from 'lucide-react';

const SUBDOMAINS = [
  { to: '/industrii/gaze/bransamente', label: 'Branșamente', icon: Network, desc: 'Racordare nouă la rețeaua de distribuție gaze naturale — cerere, memoriu, calcule, borderou.' },
  { to: '/industrii/gaze/extinderi', label: 'Extinderi conductă', icon: Workflow, desc: 'Extinderea rețelei de distribuție pentru zone noi, cu multiple branșamente generate.' },
  { to: '/industrii/gaze/instalatii-utilizare', label: 'Instalații utilizare', icon: Factory, desc: 'Instalație interioară: coloane, ramificații, aparate, ventilație, evacuare gaze arse.' },
  { to: '/industrii/gaze/studii-fezabilitate', label: 'Studii de fezabilitate', icon: FileSearch, desc: 'Analiză tehnico-economică pentru sisteme noi sau extinderi majore — variante traseu, costuri, amortizare.' },
  { to: '/industrii/gaze/modernizari', label: 'Modernizări / Înlocuiri / Devieri', icon: RefreshCcw, desc: 'Lucrări pe rețele existente — uzură, relocare, schimbare diametru, interconectări.' },
];

export default function IndustriiGaze() {
  return (
    <AppShell
      title="Industria gaze naturale"
      subtitle="5 subdomenii oficiale + flux complet documentație (V4.11)"
    >
      {/* Flux complet — CTA principal */}
      <Link
        to="/industrii/gaze/flux-complet"
        data-testid="link-flux-complet"
        className="block bg-black text-white p-6 md:p-8 mb-6 rounded-sm hover:bg-gray-900 transition group"
      >
        <div className="flex items-start gap-5">
          <div className="w-14 h-14 bg-[#FFB300] text-black flex items-center justify-center rounded-sm shrink-0">
            <Route className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// pentru proiectanți</div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight mt-1">Flux complet documentație — cap-coadă</h2>
            <p className="text-gray-300 text-sm mt-2 max-w-2xl">
              De la cerere Certificat de Urbanism până la PV recepție și PIF — 7 faze oficiale conform Legea 50/1991 și Cod gaze ANRE.
              Ideală pentru proiectanți care vor să acopere integral fluxul unui proiect tehnic.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 text-[#FFB300] text-sm font-semibold group-hover:gap-3 transition-all">
              Începe fluxul <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </Link>

      {/* Subdomenii grid */}
      <div className="text-[10px] uppercase tracking-[0.25em] text-gray-500 font-mono mb-3">
        // sau alegeți un subdomeniu specific
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SUBDOMAINS.map(s => {
          const Icon = s.icon;
          return (
            <Link
              key={s.to}
              to={s.to}
              data-testid={`link-${s.to.split('/').pop()}`}
              className="block bg-white border border-gray-200 hover:border-black rounded-sm p-5 transition group"
            >
              <div className="w-12 h-12 bg-black text-[#FFB300] flex items-center justify-center rounded-sm mb-3 group-hover:bg-[#FFB300] group-hover:text-black transition">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-[15px] tracking-tight">{s.label}</h3>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">{s.desc}</p>
              <div className="mt-3 text-xs text-gray-500 group-hover:text-black flex items-center gap-1 transition">
                Deschide <ArrowRight className="w-3 h-3" />
              </div>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
