import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SparkLogo from '../SparkLogo';
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileCheck2,
  FileText,
  FolderOpen,
  GraduationCap,
  HeartHandshake,
  LayoutGrid,
  LogOut,
  Printer,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  User,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { SparkShowcaseReel } from './SparkShowcaseReel';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export interface StaffSession {
  name: string;
  role: string;
  signedInAt: string;
}

const STAFF_SESSION_KEY = 'spark_staff_session';

const STAFF_ROLES = [
  'Support Worker',
  'Senior Support Worker / Shift Lead',
  'Service Manager / Deputy',
  'Speech & Language Therapist (SaLT)',
  'Teacher / SENCO',
  'IT / Admin Lead',
];

function readStaffSession(): StaffSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STAFF_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StaffSession>;
    if (parsed.name && parsed.role) {
      return {
        name: parsed.name,
        role: parsed.role,
        signedInAt: parsed.signedInAt || new Date().toISOString(),
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

type MegaMenuKey = 'studio' | 'sectors' | 'symbols' | 'resources' | null;

interface MegaItem {
  title: string;
  desc: string;
  to: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MEGA_MENUS: Record<Exclude<MegaMenuKey, null>, { heading: string; summary: string; items: MegaItem[] }> = {
  studio: {
    heading: 'Spark Authoring Suite',
    summary: 'Browser-first publishing tools built for UK shifts, classrooms, and clinics—zero installs.',
    items: [
      {
        title: 'Board Builder (A4 Studio)',
        desc: '2×1, 2×2, 3×2 & 3×3 visual boards with Fitzgerald Key borders and inline editing.',
        to: '/studio',
        badge: 'Core',
        icon: LayoutGrid,
      },
      {
        title: 'Symbol Writer A4',
        desc: 'Type plain English and watch Spark symbols attach live above every word.',
        to: '/studio?tab=easyread',
        badge: 'Easy Read',
        icon: FileText,
      },
      {
        title: 'Clinical Print & Lanyard Engine',
        desc: '1:1 A4 wall sheets, 6-up lanyard cards with punch guides, and 5cm PECS tiles.',
        to: '/studio?sentence=Go%20hospital%20nurse%20safe',
        icon: Printer,
      },
      {
        title: 'Calm Space & Co-Regulation',
        desc: 'Low-arousal check-ins, sensory reset steps, and guided breathing strips.',
        to: '/calm',
        icon: HeartHandshake,
      },
      {
        title: 'Touch-to-Speak Kiosk Talker',
        desc: 'Full-screen offline voice board in Colour, High-Contrast, or Crisp Mono.',
        to: '/kiosk',
        icon: Volume2,
      },
      {
        title: 'Social Stories & Schedules',
        desc: 'Step-by-step outing sequences and personalised transition narratives.',
        to: '/studio?tab=stories',
        icon: BookOpen,
      },
    ],
  },
  sectors: {
    heading: 'Where Symbols Make the Difference',
    summary: 'Tailored pathways for UK care homes, NHS trusts, schools, and families.',
    items: [
      {
        title: 'Adult Social Care & CQC',
        desc: 'Regulation 9 person-centred boards, shift handovers, and 3-month review footers.',
        to: '/sectors/adult-social-care',
        badge: 'CQC Ready',
        icon: Building2,
      },
      {
        title: 'NHS & Acute Healthcare',
        desc: 'Accessible Information Standard (AIS) triage cards, A&E passports, and clinic lanyards.',
        to: '/sectors/nhs-health',
        badge: 'NHS AIS',
        icon: Stethoscope,
      },
      {
        title: 'SEND, Primary & Early Years',
        desc: 'Visual timetables, Colourful Semantics, vocabulary mats, and EAL dual-language aids.',
        to: '/sectors/send-education',
        icon: GraduationCap,
      },
      {
        title: 'Families & Home Carers',
        desc: 'Everyday routines, calm-down strips, and outing prompts on any phone or iPad.',
        to: '/sectors/families-carers',
        icon: Users,
      },
    ],
  },
  symbols: {
    heading: 'About Symbol Literacy',
    summary: 'Evidence-based visual language, structured schemas, and UK legal accessibility duties.',
    items: [
      {
        title: 'What Are Symbols & Who Uses Them?',
        desc: 'How visual language bridges barriers for autism, aphasia, dyslexia, and EAL.',
        to: '/about-symbols',
        icon: Sparkles,
      },
      {
        title: 'Try the Non-Reader Experience',
        desc: 'Put yourself in a non-reader’s shoes with our interactive unfamiliar-text test.',
        to: '/about-symbols#non-reader-test',
        badge: 'Interactive',
        icon: Compass,
      },
      {
        title: 'Symbol-Friendly Organisation Criteria',
        desc: 'The 5-step Define → Create → Onboard → Embed → Embrace framework.',
        to: '/trust',
        icon: CheckCircle2,
      },
      {
        title: 'Zero-PII & UK GDPR Governance',
        desc: 'Offline-first local storage, DPIA summary, and open .obf portability.',
        to: '/trust',
        icon: ShieldCheck,
      },
    ],
  },
  resources: {
    heading: 'Templates, Packs & Guides',
    summary: 'Ready-made UK shift boards, hospital packs, and clinical governance evidence.',
    items: [
      {
        title: 'All Templates & Support Packs',
        desc: 'Browse ready-to-print routines, hospital visits, mealtime choices, and sensory packs.',
        to: '/resources',
        badge: 'Library',
        icon: FolderOpen,
      },
      {
        title: 'Care & Hospital Packs in Studio',
        desc: 'Jump straight into pre-built clinical packs ready to edit and print in seconds.',
        to: '/studio?tab=packs',
        icon: FileCheck2,
      },
      {
        title: 'Visual Schedules & Choice Boards',
        desc: 'Now/Next strips, morning routines, and outing prep boards with Spark Core art.',
        to: '/studio?tab=community',
        icon: LayoutGrid,
      },
      {
        title: 'Procurement, DPIA & CQC Hub',
        desc: 'Everything service managers and IT leads need for zero-risk UK deployment.',
        to: '/trust',
        icon: ShieldCheck,
      },
    ],
  },
};

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const [openMenu, setOpenMenu] = useState<MegaMenuKey>(null);
  const [reelOpen, setReelOpen] = useState(false);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [staffSession, setStaffSession] = useState<StaffSession | null>(() => readStaffSession());
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState(STAFF_ROLES[0]);
  const closeTimerRef = useRef<number | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpenMenu(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStaffModalOpen(false);
        setOpenMenu(null);
        setReelOpen(false);
      }
    };
    const onOpenReel = () => setReelOpen(true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('spark:open-reel', onOpenReel);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('spark:open-reel', onOpenReel);
    };
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpenMenu = (key: Exclude<MegaMenuKey, null>) => {
    clearCloseTimer();
    setOpenMenu(key);
  };

  const handleScheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 150);
  };

  const handleStaffSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = staffName.trim();
    if (!trimmed) return;
    const session: StaffSession = {
      name: trimmed,
      role: staffRole,
      signedInAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore storage errors
    }
    setStaffSession(session);
    setStaffModalOpen(false);
    setStaffName('');
    navigate('/studio');
  };

  const handleStaffSignOut = () => {
    try {
      window.localStorage.removeItem(STAFF_SESSION_KEY);
    } catch {
      // ignore storage errors
    }
    setStaffSession(null);
  };

  const handleContinueAsGuest = () => {
    setStaffModalOpen(false);
    navigate('/studio');
  };

  const activeMega = openMenu ? MEGA_MENUS[openMenu] : null;


  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D11] text-slate-900">
      {/* Sticky Glassmorphic Header with Hover Mega-Menus */}
      <header
        onMouseLeave={handleScheduleClose}
        className="sticky top-0 z-50 border-b border-white/10 bg-[#0B0D11]/90 text-white backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-5 lg:gap-3 lg:px-6">
          <Link
            to="/"
            onClick={(e) => {
              if (location.pathname === '/') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            title="Spark Symbol Studio"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl px-1.5 py-1 text-left transition hover:bg-white/5 group"
          >
            <SparkLogo className="h-8 w-8 lg:h-9 lg:w-9 transition-transform duration-300 group-hover:scale-105" />
            <span className="flex flex-col leading-none">
              <span className="text-sm lg:text-[15px] font-black tracking-[0.18em] text-white group-hover:text-amber-200 transition">
                SPARK
              </span>
              <span className="hidden xl:block mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-amber-300/80">
                Symbol Studio
              </span>
            </span>
          </Link>

          {/* Primary Icon Hover Navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex min-w-0 items-center gap-0.5 xl:gap-1">
            {(
              [
                { key: 'studio', label: 'Studio', icon: LayoutGrid },
                { key: 'sectors', label: 'Sectors', icon: Building2 },
                { key: 'symbols', label: 'Symbols', icon: Sparkles },
                { key: 'resources', label: 'Packs', shortLabel: 'Packs', fullLabel: 'Guides & Packs', icon: FolderOpen },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isOpen = openMenu === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onMouseEnter={() => handleOpenMenu(item.key)}
                  onFocus={() => handleOpenMenu(item.key)}
                  onClick={() => setOpenMenu((prev) => (prev === item.key ? null : item.key))}
                  aria-expanded={isOpen}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 xl:gap-1.5 rounded-lg px-2 xl:px-3 py-2 text-[11px] xl:text-xs font-bold tracking-wide transition ${
                    isOpen
                      ? 'bg-white/10 text-amber-300'
                      : 'text-slate-200 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className={`hidden lg:inline h-3.5 w-3.5 ${isOpen ? 'text-amber-400' : 'text-amber-400/80'}`} />
                  {'fullLabel' in item ? (
                    <>
                      <span className="xl:hidden">{item.shortLabel}</span>
                      <span className="hidden xl:inline">{item.fullLabel}</span>
                    </>
                  ) : (
                    <span>{item.label}</span>
                  )}
                  <ChevronDown
                    className={`h-3 w-3 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-amber-400' : 'text-slate-400'
                    }`}
                  />
                </button>
              );
            })}
            <Link
              to="/trust"
              onMouseEnter={() => setOpenMenu(null)}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 xl:gap-1.5 rounded-lg px-2 xl:px-3 py-2 text-[11px] xl:text-xs font-bold tracking-wide text-slate-200 transition hover:bg-white/5 hover:text-white"
            >
              <ShieldCheck className="hidden lg:inline h-3.5 w-3.5 text-emerald-400" />
              <span>Trust &amp; CQC</span>
            </Link>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            {staffSession ? (
              <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] xl:text-xs font-bold text-emerald-300">
                <User className="h-3.5 w-3.5" />
                <span className="max-w-24 xl:max-w-36 truncate">{staffSession.name}</span>
                <button
                  type="button"
                  onClick={handleStaffSignOut}
                  title="Sign out local staff session"
                  className="ml-0.5 rounded p-0.5 text-emerald-200/80 hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setStaffModalOpen(true)}
                className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2.5 xl:px-3 py-2 text-[11px] xl:text-xs font-bold text-slate-100 transition hover:border-amber-400/40 hover:bg-white/10"
              >
                <User className="h-3.5 w-3.5 text-amber-400" />
                <span>Staff Sign In</span>
              </button>
            )}

            <Link
              to="/studio"
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E36C2B] to-[#D45A1A] px-3 xl:px-3.5 py-2 text-[11px] xl:text-xs font-extrabold text-white shadow-[0_0_24px_rgba(227,108,43,0.35)] transition hover:brightness-110"
            >
              <span>Open Studio</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Compact Hover Bar for Narrow Viewports */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-white/10 px-4 py-1.5">
          {(
            [
              { key: 'studio', label: 'Studio', icon: LayoutGrid },
              { key: 'sectors', label: 'Sectors', icon: Building2 },
              { key: 'symbols', label: 'Symbols', icon: Sparkles },
              { key: 'resources', label: 'Packs', icon: FolderOpen },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isOpen = openMenu === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onMouseEnter={() => handleOpenMenu(item.key)}
                onClick={() => setOpenMenu((prev) => (prev === item.key ? null : item.key))}
                className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                  isOpen ? 'bg-white/15 text-amber-300' : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <Icon className="h-3 w-3 text-amber-400" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <Link
            to="/trust"
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:bg-white/5"
          >
            <ShieldCheck className="h-3 w-3 text-emerald-400" />
            <span>Trust &amp; CQC</span>
          </Link>
        </div>

        {/* Full-Width Hover Mega-Menu Panel */}
        {activeMega && (
          <div
            onMouseEnter={clearCloseTimer}
            onMouseLeave={handleScheduleClose}
            className="absolute inset-x-0 top-full border-b border-white/10 bg-[#11141B]/98 shadow-2xl backdrop-blur-xl"
          >
            <div className="mx-auto max-w-7xl px-6 py-7">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-3 flex flex-col justify-between border-b border-white/10 pb-5 lg:border-b-0 lg:border-r lg:pr-6 lg:pb-0">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-400">
                      Explore Spark
                    </p>
                    <h3 className="mt-2 text-lg font-black tracking-tight text-white">
                      {activeMega.heading}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      {activeMega.summary}
                    </p>
                  </div>
                  <Link
                    to="/studio"
                    onClick={() => setOpenMenu(null)}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-400 hover:text-amber-300"
                  >
                    <span>Launch Staff Studio</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="lg:col-span-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {activeMega.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.title}
                        to={item.to}
                        onClick={() => setOpenMenu(null)}
                        className="group flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3.5 transition hover:border-amber-400/40 hover:bg-white/[0.07]"
                      >
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/20 bg-amber-500/10 text-amber-400 transition group-hover:bg-amber-500/20">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-white group-hover:text-amber-300 transition">
                              {item.title}
                            </span>
                            {item.badge && (
                              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-300">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-slate-400">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-white">{children}</main>

      {/* Editorial Footer */}
      <footer className="border-t border-white/10 bg-[#0B0D11] text-slate-300">
        <div className="mx-auto max-w-7xl px-6 py-14 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E36C2B] text-white font-black text-sm">
                S
              </span>
              <div>
                <div className="text-base font-black tracking-tight text-white">
                  Spark Symbol Studio
                </div>
                <div className="text-[11px] font-semibold text-slate-400">
                  Accessible Communication OS for UK Care, NHS &amp; Education
                </div>
              </div>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-slate-400">
              Offline-first visual communication, Easy Read A4 publishing, and touch-to-speak
              talkers designed with zero PII transmission and zero 100-symbol distribution caps.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Open Board Format (.obf) · Zero-PII Offline PWA</span>
            </div>
          </div>

          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 mb-3">
              Studio Tools
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/studio" className="hover:text-white transition">Board Builder (A4)</Link></li>
              <li><Link to="/studio?tab=easyread" className="hover:text-white transition">Symbol Writer A4</Link></li>
              <li><Link to="/calm" className="hover:text-white transition">Calm Space &amp; Check-In</Link></li>
              <li><Link to="/kiosk" className="hover:text-white transition">Live Kiosk Talker</Link></li>
              <li><Link to="/resources" className="hover:text-white transition">Templates &amp; Packs</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 mb-3">
              Sectors
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/sectors/adult-social-care" className="hover:text-white transition">Adult Social Care &amp; CQC</Link></li>
              <li><Link to="/sectors/nhs-health" className="hover:text-white transition">NHS &amp; Acute Care</Link></li>
              <li><Link to="/sectors/send-education" className="hover:text-white transition">SEND, Primary &amp; Early Years</Link></li>
              <li><Link to="/sectors/families-carers" className="hover:text-white transition">Families &amp; Carers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 mb-3">
              Governance &amp; Standards
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about-symbols" className="hover:text-white transition">About Symbols</Link></li>
              <li><Link to="/about-symbols#non-reader-test" className="hover:text-white transition">Non-Reader Test</Link></li>
              <li><Link to="/trust" className="hover:text-white transition">DPIA &amp; UK GDPR Hub</Link></li>
              <li><Link to="/trust" className="hover:text-white transition">CQC Reg 9 &amp; NHS AIS</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 px-6 text-center text-[11px] text-slate-500">
          Spark Symbol Studio · Built in the UK for dignity, clarity, and inclusive communication.
        </div>
      </footer>

      <SparkShowcaseReel isOpen={reelOpen} onClose={() => setReelOpen(false)} />

      {/* Local Staff Session Sign-In Modal */}
      {staffModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setStaffModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Local Staff Sign In"
        >
          <div
            className="spark-lanyard-unfold w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Tactile Lanyard Punch-Hole & Clip Header */}
            <div className="flex flex-col items-center border-b border-slate-100 bg-slate-950 px-6 py-3 text-white">
              <span className="h-2 w-12 rounded-full bg-slate-700 ring-1 ring-white/15" aria-hidden="true" />
              <div className="mt-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300">
                <SparkLogo className="h-4 w-4" />
                <span>Spark Staff Lanyard Pass</span>
              </div>
            </div>
            <div className="p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                  <ShieldCheck className="h-3 w-3" />
                  100% Local Device Session
                </span>
                <h2 className="mt-2 text-lg font-black text-slate-950">Staff Authoring Sign In</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Stamps your name &amp; role onto optional CQC review footers. Stored only on this device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStaffModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleStaffSignIn} className="space-y-4">
              <div>
                <label htmlFor="staff-name-input" className="block text-xs font-bold text-slate-700 mb-1">
                  Your Name or Initials
                </label>
                <input
                  id="staff-name-input"
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="e.g. Sarah T. or Shift Lead"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#D45A1A] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="staff-role-select" className="block text-xs font-bold text-slate-700 mb-1">
                  Role
                </label>
                <select
                  id="staff-role-select"
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#D45A1A] focus:outline-none"
                >
                  {STAFF_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="submit"
                  className="min-h-12 w-full rounded-xl bg-[#D45A1A] py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#b84710]"
                >
                  Continue to Staff Studio →
                </button>
                <button
                  type="button"
                  onClick={handleContinueAsGuest}
                  className="min-h-12 w-full rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
                >
                  Continue without signing in
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
