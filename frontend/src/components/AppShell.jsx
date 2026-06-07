import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ActiveProjectBar from './ActiveProjectBar';
import LicenseTimer from './LicenseTimer';
import {
  LayoutDashboard, ClipboardList, Settings2, Calculator, FileText, FileCheck2,
  Stamp, ShieldCheck, Mail, BadgeCheck, GaugeCircle, CreditCard, Settings, LogOut,
  Sparkles, Wrench, ListChecks, Flame, ChevronRight, ChevronDown, FolderKanban, Github,
  Factory, Workflow, Network, FileSearch, RefreshCcw, Route, Menu, X, Package,
  Database, Briefcase, Inbox, Heart, Bell,
} from 'lucide-react';

/**
 * Structură navigare (V4.11):
 *  - Operațional       — Dashboard, Proiecte, Date proiect, Tehnice, Calcul
 *  - Industrii         — meniu extensibil. „Gaze naturale" cu 5 subdomenii oficiale + Flux complet cap-coadă
 *  - Documentație      — Șabloane, Documente, Ștampile, Certificate PKI, Certificări interne
 *  - Comunicare        — Email, Verificare, AI, Audit
 *  - Cont              — Planuri, Setări
 *  - // Intern         — vizibil doar developer
 *
 * Mobile: sidebar devine drawer (hamburger menu în header).
 */

const SECTIONS = [
  {
    title: 'Operațional',
    items: [
      { to: '/dashboard',  label: 'Panou principal',    icon: LayoutDashboard, tid: 'nav-dashboard' },
      { to: '/proiecte',   label: 'Proiecte',           icon: FolderKanban,    tid: 'nav-proiecte' },
      { to: '/proiect',    label: 'Date proiect activ', icon: ClipboardList,   tid: 'nav-proiect' },
      { to: '/tehnice',    label: 'Date tehnice',       icon: Settings2,       tid: 'nav-tehnice' },
      { to: '/calcul',     label: 'Calcul inteligent',  icon: Calculator,      tid: 'nav-calcul' },
    ],
  },
  {
    title: 'Industrii',
    items: [
      {
        key: 'gaze', label: 'Gaze naturale', icon: Flame, tid: 'nav-industrii-gaze',
        expandable: true,
        defaultOpen: true,
        children: [
          { to: '/industrii/gaze/bransamente',        label: 'Branșamente',                 icon: Network,    tid: 'nav-gaze-bransamente' },
          { to: '/industrii/gaze/extinderi',          label: 'Extinderi conductă',          icon: Workflow,   tid: 'nav-gaze-extinderi' },
          { to: '/industrii/gaze/instalatii-utilizare', label: 'Instalații utilizare',      icon: Factory,    tid: 'nav-gaze-instalatii' },
          { to: '/industrii/gaze/studii-fezabilitate', label: 'Studii fezabilitate',        icon: FileSearch, tid: 'nav-gaze-studii' },
          { to: '/industrii/gaze/modernizari',        label: 'Moderniz. / Înloc. / Devieri', icon: RefreshCcw, tid: 'nav-gaze-modernizari' },
          { to: '/industrii/gaze/flux-complet',       label: 'Flux complet documentație',   icon: Route,      tid: 'nav-gaze-flux' },
        ],
      },
    ],
  },
  {
    title: 'Documentație',
    items: [
      { to: '/produse',     label: 'Produse & Portfolio', icon: Package,     tid: 'nav-produse' },
      { to: '/projects-database', label: 'Bază date proiecte', icon: Database, tid: 'nav-projects-db' },
      { to: '/templates',   label: 'Șabloane',            icon: FileText,    tid: 'nav-templates' },
      { to: '/documents',   label: 'Documente',           icon: FileCheck2,  tid: 'nav-documents' },
      { to: '/stamps',      label: 'Ștampile',            icon: Stamp,       tid: 'nav-stamps' },
      { to: '/certificate', label: 'Certificate PKI',     icon: ShieldCheck, tid: 'nav-certificate' },
      { to: '/certificari', label: 'Certificări interne', icon: BadgeCheck,  tid: 'nav-certificari' },
    ],
  },
  {
    title: 'Comunicare & Control',
    items: [
      { to: '/email',    label: 'Email-uri',            icon: Mail,         tid: 'nav-email' },
      { to: '/inbox',    label: 'Inbox aplicație',      icon: Inbox,        tid: 'nav-inbox' },
      { to: '/verifica', label: 'Verifică documentație', icon: GaugeCircle, tid: 'nav-verifica' },
      { to: '/ai',       label: 'AI Assistant',         icon: Sparkles,     tid: 'nav-ai' },
      { to: '/audit',    label: 'Audit interfață',      icon: ListChecks,   tid: 'nav-audit' },
    ],
  },
  {
    title: 'Marketplace ★ V5.3',
    items: [
      { to: '/marketplace', label: 'Lucrări afiliați',  icon: Briefcase,    tid: 'nav-marketplace' },
      { to: '/charity',     label: 'Caritate & impact', icon: Heart,        tid: 'nav-charity' },
    ],
  },
  {
    title: 'Cont',
    items: [
      { to: '/pricing',          label: 'Planuri & achiziții', icon: CreditCard, tid: 'nav-pricing' },
      { to: '/settings/defaults', label: 'Setări implicite ★', icon: Settings,   tid: 'nav-settings-defaults' },
      { to: '/settings',         label: 'Setări cont',         icon: Settings,   tid: 'nav-settings' },
    ],
  },
];

function NavLink({ item, location, onClick }) {
  const Icon = item.icon;
  const active = location.pathname === item.to || (item.to !== '/dashboard' && location.pathname.startsWith(item.to));
  return (
    <Link
      to={item.to}
      data-testid={item.tid}
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2 text-[13px] transition-colors rounded-sm ${
        active ? 'bg-black text-white' : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span className="flex-1 truncate">{item.label}</span>
      {active && <ChevronRight className="w-3 h-3" />}
    </Link>
  );
}

function ExpandableNav({ item, location, onClickItem }) {
  const Icon = item.icon;
  const childMatch = item.children?.some(c => location.pathname.startsWith(c.to));
  const [open, setOpen] = useState(item.defaultOpen || childMatch);
  useEffect(() => { if (childMatch) setOpen(true); }, [childMatch]);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        data-testid={item.tid}
        className={`w-full flex items-center gap-3 px-3 py-2 text-[13px] transition-colors rounded-sm ${
          childMatch ? 'text-black font-semibold' : 'text-gray-700 hover:bg-gray-100'
        }`}
      >
        <Icon className={`w-3.5 h-3.5 shrink-0 ${childMatch ? 'text-[#FFB300]' : ''}`} />
        <span className="flex-1 text-left">{item.label}</span>
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>
      {open && (
        <div className="ml-3 mt-0.5 pl-3 border-l border-gray-200 space-y-0.5" data-testid={`${item.tid}-children`}>
          {item.children.map(child => (
            <NavLink key={child.to} item={child} location={location} onClick={onClickItem} />
          ))}
        </div>
      )}
    </div>
  );
}

function SidebarContent({ user, logout, navigate, location, onCloseMobile }) {
  return (
    <>
      <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <div className="w-9 h-9 bg-black text-[#FFB300] flex items-center justify-center">
            <Flame className="w-5 h-5" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-bold tracking-tight text-[15px] leading-tight">Energy Project<span className="text-[#FFB300]"> Design</span></div>
            <div className="text-[9px] uppercase tracking-[0.22em] text-gray-500 mt-0.5">v5.2 · Services</div>
          </div>
        </Link>
        {onCloseMobile && (
          <button onClick={onCloseMobile} className="md:hidden p-1 hover:bg-gray-100 rounded" data-testid="mobile-close-btn">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-5">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <div className="px-3 mb-2 text-[10px] uppercase tracking-[0.2em] text-gray-400">{section.title}</div>
            <div className="space-y-0.5">
              {section.items.map((n) => (
                n.expandable
                  ? <ExpandableNav key={n.key} item={n} location={location} onClickItem={onCloseMobile} />
                  : <NavLink key={n.to} item={n} location={location} onClick={onCloseMobile} />
              ))}
            </div>
          </div>
        ))}

        {user?.is_developer && (
          <div>
            <div className="px-3 mb-2 text-[10px] uppercase tracking-[0.2em] text-[#FFB300]">// Intern</div>
            <NavLink item={{ to: '/developer', label: 'AI Developer Plan', icon: Wrench, tid: 'nav-developer' }} location={location} onClick={onCloseMobile} />
            <NavLink item={{ to: '/developer/chat', label: 'AI Developer Chat', icon: Sparkles, tid: 'nav-developer-chat' }} location={location} onClick={onCloseMobile} />
            <NavLink item={{ to: '/developer/github', label: 'Push pe GitHub', icon: Github, tid: 'nav-developer-github' }} location={location} onClick={onCloseMobile} />
          </div>
        )}
      </nav>

      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center gap-3 mb-3">
          {user?.picture ? (
            <img src={user.picture} alt="" className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <div className="w-9 h-9 bg-[#FFB300] text-black font-bold flex items-center justify-center rounded-full text-sm">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium truncate" data-testid="user-name">{user?.name}</div>
            <div className="text-[10px] text-gray-500 uppercase tracking-wider">Plan: {user?.plan}</div>
          </div>
        </div>
        <button
          data-testid="logout-btn"
          onClick={async () => { onCloseMobile?.(); await logout(); navigate('/'); }}
          className="w-full flex items-center gap-2 text-sm text-gray-700 hover:text-black px-3 py-2 hover:bg-gray-100 rounded-sm"
        >
          <LogOut className="w-4 h-4" /> Deconectare
        </button>
      </div>
    </>
  );
}

export default function AppShell({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex">
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col sticky top-0 h-screen overflow-y-auto"
        data-testid="app-sidebar"
      >
        <SidebarContent user={user} logout={logout} navigate={navigate} location={location} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 bg-black/40 z-50"
            onClick={() => setMobileOpen(false)}
            data-testid="mobile-overlay"
          />
          <aside
            className="md:hidden fixed inset-y-0 left-0 w-72 bg-white border-r border-gray-200 z-50 flex flex-col overflow-y-auto"
            data-testid="app-sidebar-mobile"
          >
            <SidebarContent
              user={user} logout={logout} navigate={navigate} location={location}
              onCloseMobile={() => setMobileOpen(false)}
            />
          </aside>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 bg-white border-b border-gray-200 px-4 md:px-8 py-3 md:py-4 flex items-center justify-between gap-3">
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2 -ml-2 hover:bg-gray-100 rounded"
            data-testid="mobile-menu-btn"
            aria-label="Deschide meniu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg md:text-xl font-semibold tracking-tight truncate" data-testid="page-title">{title}</h1>
            {subtitle && <div className="text-[11px] md:text-xs text-gray-500 mt-0.5 hidden sm:block truncate">{subtitle}</div>}
          </div>
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <div className="hidden md:block"><LicenseTimer /></div>
            <ActiveProjectBar />
            <div className="text-xs text-gray-500 uppercase tracking-[0.2em] hidden xl:block">{user?.email}</div>
          </div>
        </header>
        <main className="flex-1 px-4 md:px-8 py-6 md:py-8 page-enter">{children}</main>
      </div>
    </div>
  );
}
