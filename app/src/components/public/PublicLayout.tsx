import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SparkLogo from '../SparkLogo';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  GraduationCap,
  Heart,
  HeartHandshake,
  Landmark,
  LayoutGrid,
  LogOut,
  MapPin,
  Printer,
  Ruler,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { SparkShowcaseReel } from './SparkShowcaseReel';
import { SparkPointProvider } from './SparkPointProvider';
import {
  SPARK_NEURAL_VOICES,
  getSelectedNeuralVoiceId,
  setSelectedNeuralVoiceId,
  speakWithNeuralVoice,
  type SparkNeuralVoiceId,
} from '../../utils/neuralSpeech';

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

type MegaMenuKey = 'studio' | 'services' | 'sectors' | 'symbols' | 'resources' | null;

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
    summary: 'Browser-first publishing tools built for UK shifts, classrooms, and clinics — zero installs.',
    items: [
      {
        title: 'Board Builder (A4 Studio)',
        desc: '2×1, 2×2, 3×2 & 3×3 visual boards with Fitzgerald Key borders and inline editing.',
        to: '/studio',
        badge: 'Core',
        icon: LayoutGrid,
      },
      {
        title: 'Symbol Writer A4 (Easy Read)',
        desc: 'Paste care notes or type plain English with 75.8k Concept Graph disambiguation.',
        to: '/studio?tab=easyread',
        badge: 'Easy Read',
        icon: FileText,
      },
      {
        title: 'Hospital Passport + Paramedic QR',
        desc: 'WYSIWYG A4 Grab Sheet with instant offline Scan-to-Talk emergency QR bridge.',
        to: '/studio?tab=hospital-passport',
        badge: 'NHS AIS',
        icon: Stethoscope,
      },
      {
        title: 'Clinical Print & Lanyard Engine',
        desc: '1:1 A4 wall sheets, 6-up lanyard cards with punch guides, and 5cm PECS tiles.',
        to: '/studio?sentence=Go%20hospital%20nurse%20safe',
        icon: Printer,
      },
      {
        title: 'Touch-to-Speak Kiosk & Switch Scan',
        desc: 'Full-screen offline voice board with 1/2-switch scanning and high-contrast themes.',
        to: '/kiosk',
        icon: Volume2,
      },
      {
        title: 'Calm Space & Co-Regulation',
        desc: 'Low-arousal check-ins, 5-point feelings scales, and guided breathing strips.',
        to: '/calm',
        icon: HeartHandshake,
      },
    ],
  },
  services: {
    heading: 'Symbol Services, Signage & OEM',
    summary: 'Self-serve generators and commercial enterprise services with zero 100-symbol royalty caps.',
    items: [
      {
        title: 'All Symbol Services & OEM API',
        desc: 'Signage, surveys, 48-hour custom symbol design, print specs, and EHR/VLE licensing.',
        to: '/services',
        badge: 'Enterprise',
        icon: Code2,
      },
      {
        title: 'Symbol-Friendly Accreditation',
        desc: '5-step Define → Create → Onboard → Embed → Embrace audit & downloadable badge kit.',
        to: '/symbol-friendly',
        badge: '5-Step Audit',
        icon: Award,
      },
      {
        title: 'Environmental Signage Studio',
        desc: 'High-contrast A3/A4 room plaques, corridor arrows, and accessible wayfinding signs.',
        to: '/services',
        icon: MapPin,
      },
      {
        title: 'Charities & Free Bursary Access',
        desc: 'Zero-cost access for UK registered charities, hospices, foodbanks, and families.',
        to: '/charities',
        badge: '£0 Bursary',
        icon: Heart,
      },
      {
        title: 'Staff Training & Shift Induction',
        desc: '15-minute CQC/AIS team induction modules and quick-start walkthroughs.',
        to: '/training',
        icon: GraduationCap,
      },
      {
        title: 'Spark Reader (Easy Read Library)',
        desc: 'Free symbol-supported UK everyday guides with British neural voice read-aloud.',
        to: '/read',
        badge: 'Free Reader',
        icon: BookOpen,
      },
    ],
  },
  sectors: {
    heading: 'All 8 Sectors & Global Reach',
    summary: 'Tailored pathways across UK care, NHS, education, councils, charities, venues, and design.',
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
        title: 'Local Authorities & Housing',
        desc: 'Equality Act 2010 tenancy agreements, benefits letters, and county-wide inclusion.',
        to: '/sectors/local-authorities',
        icon: Landmark,
      },
      {
        title: 'Charities & Community',
        desc: 'Safeguarding disclosure boards, advocacy packs, and multilingual crisis support.',
        to: '/sectors/charities-community',
        icon: Heart,
      },
      {
        title: 'Venues, Architects & Global',
        desc: 'Museum/transport signage, architectural wayfinding, and international .obf kits.',
        to: '/sectors/venues-transport',
        icon: Ruler,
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
        desc: 'Put yourself in a non-reader’s shoes with our interactive cognitive-load test.',
        to: '/about-symbols#non-reader-test',
        badge: 'Interactive',
        icon: Compass,
      },
      {
        title: 'Symbol-Friendly Organisation Criteria',
        desc: 'The 5-step Define → Create → Onboard → Embed → Embrace framework.',
        to: '/symbol-friendly',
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
    heading: 'Templates, Packs & Reader',
    summary: 'Ready-made UK shift boards, hospital packs, Easy-Read stories, and governance briefs.',
    items: [
      {
        title: 'All Templates & Support Packs',
        desc: 'Browse ready-to-print routines, hospital visits, mealtime choices, and sensory packs.',
        to: '/resources',
        badge: 'Library',
        icon: FolderOpen,
      },
      {
        title: 'Spark Reader (Everyday Stories)',
        desc: 'Free symbol-supported guides with UK neural voice read-aloud and 1-click Studio edit.',
        to: '/read',
        badge: 'Free',
        icon: BookOpen,
      },
      {
        title: 'Care & Hospital Packs in Studio',
        desc: 'Jump straight into pre-built clinical packs ready to edit and print in seconds.',
        to: '/studio?tab=packs',
        icon: FileCheck2,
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
  const [pointSymbolsOn, setPointSymbolsOn] = useState<boolean>(true);
  const [voiceId, setVoiceId] = useState<SparkNeuralVoiceId>(() => getSelectedNeuralVoiceId());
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
    const onVoiceChanged = (e: Event) => {
      const detail = (e as CustomEvent<SparkNeuralVoiceId>).detail;
      if (detail) setVoiceId(detail);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('spark:open-reel', onOpenReel);
    window.addEventListener('spark:voice-changed', onVoiceChanged);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('spark:open-reel', onOpenReel);
      window.removeEventListener('spark:voice-changed', onVoiceChanged);
    };
  }, []);

  const handleVoiceChange = (nextId: SparkNeuralVoiceId) => {
    setVoiceId(nextId);
    setSelectedNeuralVoiceId(nextId);
    const label = SPARK_NEURAL_VOICES.find((v) => v.id === nextId)?.label || 'UK Voice';
    void speakWithNeuralVoice(`Hello, ${label} selected.`, { voiceId: nextId });
  };

  const togglePointReader = () => {
    setPointSymbolsOn((prev) => {
      const next = !prev;
      window.dispatchEvent(new CustomEvent('spark:point-reader', { detail: next }));
      return next;
    });
  };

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
    <SparkPointProvider enabled={pointSymbolsOn}>
      <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-slate-900">
        {/* Daylight Clinical Paper Sticky Header */}
        <header
          onMouseLeave={handleScheduleClose}
          className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 text-slate-900 backdrop-blur-md"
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
              className="inline-flex shrink-0 items-center gap-2.5 rounded-xl px-1.5 py-1 text-left transition hover:bg-slate-100 group"
            >
              <SparkLogo className="h-8 w-8 lg:h-9 lg:w-9 transition-transform duration-300 group-hover:scale-105" />
              <span className="flex flex-col leading-none">
                <span className="text-sm lg:text-[15px] font-black tracking-[0.16em] text-slate-950 group-hover:text-[#D45A1A] transition">
                  SPARK
                </span>
                <span className="hidden xl:block mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  Communication OS
                </span>
              </span>
            </Link>

            {/* Primary Ecosystem Navigation */}
            <nav aria-label="Main navigation" className="hidden md:flex min-w-0 items-center gap-0.5 xl:gap-1">
              {(
                [
                  { key: 'studio', label: 'Studio', icon: LayoutGrid },
                  { key: 'services', label: 'Services & OEM', shortLabel: 'Services', fullLabel: 'Services & OEM', icon: Code2 },
                  { key: 'sectors', label: 'Sectors (8)', shortLabel: 'Sectors', fullLabel: 'All 8 Sectors', icon: Building2 },
                  { key: 'symbols', label: 'About Symbols', shortLabel: 'Symbols', fullLabel: 'About Symbols', icon: Sparkles },
                  { key: 'resources', label: 'Packs & Reader', shortLabel: 'Packs', fullLabel: 'Packs & Reader', icon: FolderOpen },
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
                    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 xl:gap-1.5 rounded-lg px-2 xl:px-2.5 py-2 text-[11px] xl:text-xs font-bold tracking-wide transition ${
                      isOpen
                        ? 'bg-orange-50 text-[#D45A1A]'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                    }`}
                  >
                    <Icon className={`hidden lg:inline h-3.5 w-3.5 ${isOpen ? 'text-[#D45A1A]' : 'text-slate-500'}`} />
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
                        isOpen ? 'rotate-180 text-[#D45A1A]' : 'text-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
              <Link
                to="/trust"
                onMouseEnter={() => setOpenMenu(null)}
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 xl:gap-1.5 rounded-lg px-2 xl:px-2.5 py-2 text-[11px] xl:text-xs font-bold tracking-wide text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
              >
                <ShieldCheck className="hidden lg:inline h-3.5 w-3.5 text-teal-700" />
                <span>Trust &amp; CQC</span>
              </Link>
            </nav>

            {/* Right Action Controls: UK Neural Voice Selector + SparkPoint Toggle + Studio CTA */}
            <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
              <div className="hidden xl:flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                <Volume2 className="h-3.5 w-3.5 text-[#D45A1A]" />
                <label htmlFor="global-uk-voice-select" className="sr-only">
                  Select UK Neural Voice
                </label>
                <select
                  id="global-uk-voice-select"
                  value={voiceId}
                  onChange={(e) => handleVoiceChange(e.target.value as SparkNeuralVoiceId)}
                  className="bg-transparent text-[11px] font-extrabold text-slate-800 focus:outline-none cursor-pointer"
                >
                  {SPARK_NEURAL_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.shortLabel}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={togglePointReader}
                title="Toggle live SparkPoint hover-to-symbolise reader across the website"
                className={`hidden lg:inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-bold transition ${
                  pointSymbolsOn
                    ? 'border-teal-200 bg-teal-50 text-teal-900 hover:bg-teal-100'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Eye className="h-3.5 w-3.5 text-teal-700" />
                <span>Point: {pointSymbolsOn ? 'ON' : 'OFF'}</span>
              </button>

              {staffSession ? (
                <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-[11px] xl:text-xs font-bold text-teal-900">
                  <User className="h-3.5 w-3.5 text-teal-700" />
                  <span className="max-w-20 xl:max-w-28 truncate">{staffSession.name}</span>
                  <button
                    type="button"
                    onClick={handleStaffSignOut}
                    title="Sign out local staff session"
                    className="ml-0.5 rounded p-0.5 text-teal-700 hover:bg-teal-100 hover:text-slate-950"
                  >
                    <LogOut className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setStaffModalOpen(true)}
                  className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] xl:text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <User className="h-3.5 w-3.5 text-[#D45A1A]" />
                  <span>Staff Sign In</span>
                </button>
              )}

              <Link
                to="/studio"
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-[#D45A1A] px-3.5 xl:px-4 py-2 text-[11px] xl:text-xs font-extrabold text-white shadow-xs transition hover:bg-[#b84710]"
              >
                <span>Open Studio</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Compact Navigation Bar for Narrow Viewports */}
          <div className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-200 bg-slate-50 px-4 py-1.5">
            {(
              [
                { key: 'studio', label: 'Studio', icon: LayoutGrid },
                { key: 'services', label: 'Services', icon: Code2 },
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
                    isOpen ? 'bg-orange-100 text-[#D45A1A]' : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  <Icon className="h-3 w-3 text-[#D45A1A]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <Link
              to="/trust"
              className="inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-white"
            >
              <ShieldCheck className="h-3 w-3 text-teal-700" />
              <span>Trust &amp; CQC</span>
            </Link>
          </div>

          {/* Full-Width Daylight Hover Mega-Menu Panel */}
          {activeMega && (
            <div
              onMouseEnter={clearCloseTimer}
              onMouseLeave={handleScheduleClose}
              className="absolute inset-x-0 top-full border-b border-slate-200 bg-white/98 shadow-xl backdrop-blur-xl"
            >
              <div className="mx-auto max-w-7xl px-6 py-7">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-3 flex flex-col justify-between border-b border-slate-200 pb-5 lg:border-b-0 lg:border-r lg:pr-6 lg:pb-0">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#D45A1A]">
                        Explore Spark OS
                      </p>
                      <h3 className="mt-2 text-lg font-black tracking-tight text-slate-950">
                        {activeMega.heading}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {activeMega.summary}
                      </p>
                    </div>
                    <Link
                      to="/studio"
                      onClick={() => setOpenMenu(null)}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D45A1A] hover:text-[#b84710]"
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
                          className="group flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition hover:border-[#D45A1A]/50 hover:bg-orange-50/40"
                        >
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-[#D45A1A] transition group-hover:bg-[#D45A1A] group-hover:text-white">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold text-slate-900 group-hover:text-[#D45A1A] transition">
                                {item.title}
                              </span>
                              {item.badge && (
                                <span className="rounded bg-teal-50 border border-teal-200 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-teal-800">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-[11px] leading-snug text-slate-600">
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
        <main className="flex-1 bg-[#F7F7F5]">{children}</main>

        {/* Editorial Ecosystem Footer */}
        <footer className="border-t border-slate-200 bg-white text-slate-700">
          <div className="mx-auto max-w-7xl px-6 py-14 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                <SparkLogo className="h-8 w-8" />
                <div>
                  <div className="text-base font-black tracking-tight text-slate-950">
                    Spark Symbol Studio
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    Deterministic Communication OS for UK Care, NHS, Schools &amp; Venues
                  </div>
                </div>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-slate-600">
                Offline-first visual communication, Easy Read A4 publishing, environmental signage,
                and Zero-PII neural voice talkers — with zero 100-symbol distribution caps.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-[11px] font-bold text-teal-900">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
                  <span>Open Board Format (.obf) · Zero-PII Offline PWA</span>
                </div>
                <button
                  type="button"
                  onClick={togglePointReader}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Eye className="h-3.5 w-3.5 text-[#D45A1A]" />
                  <span>{pointSymbolsOn ? 'Turn Point Symbols OFF' : 'Turn Point Symbols ON'}</span>
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-950 mb-3">
                Studio &amp; Services
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><Link to="/studio" className="hover:text-[#D45A1A] transition">Board Builder (A4)</Link></li>
                <li><Link to="/studio?tab=easyread" className="hover:text-[#D45A1A] transition">Symbol Writer A4</Link></li>
                <li><Link to="/services" className="hover:text-[#D45A1A] transition">Signage, Surveys &amp; OEM API</Link></li>
                <li><Link to="/symbol-friendly" className="hover:text-[#D45A1A] transition">Symbol-Friendly Accreditation</Link></li>
                <li><Link to="/read" className="hover:text-[#D45A1A] transition">Spark Reader (Free Stories)</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-950 mb-3">
                All 8 Sectors
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><Link to="/sectors/adult-social-care" className="hover:text-[#D45A1A] transition">Adult Social Care &amp; CQC</Link></li>
                <li><Link to="/sectors/nhs-health" className="hover:text-[#D45A1A] transition">NHS &amp; Acute Care</Link></li>
                <li><Link to="/sectors/send-education" className="hover:text-[#D45A1A] transition">SEND, Primary &amp; Early Years</Link></li>
                <li><Link to="/sectors/local-authorities" className="hover:text-[#D45A1A] transition">Local Authorities &amp; Housing</Link></li>
                <li><Link to="/sectors/venues-transport" className="hover:text-[#D45A1A] transition">Venues, Museums &amp; Signage</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-950 mb-3">
                Charities, Training &amp; DPIA
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><Link to="/charities" className="hover:text-[#D45A1A] transition">Charities &amp; Free Bursaries</Link></li>
                <li><Link to="/training" className="hover:text-[#D45A1A] transition">Staff Training &amp; Induction</Link></li>
                <li><Link to="/about-symbols" className="hover:text-[#D45A1A] transition">About Symbols &amp; Non-Reader Test</Link></li>
                <li><Link to="/trust" className="hover:text-[#D45A1A] transition">DPIA, CQC Reg 9 &amp; NHS AIS</Link></li>
                <li><Link to="/international" className="hover:text-[#D45A1A] transition">International &amp; EAL</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-200 bg-slate-50 py-5 px-6 text-center text-[11px] text-slate-500">
            Spark Symbol Studio · Built in the UK for dignity, clarity, and inclusive communication.
          </div>
        </footer>

        <SparkShowcaseReel isOpen={reelOpen} onClose={() => setReelOpen(false)} />

        {/* Local Staff Session Sign-In Modal */}
        {staffModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            onClick={() => setStaffModalOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Local Staff Sign In"
          >
            <div
              className="spark-lanyard-unfold w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-center border-b border-slate-200 bg-slate-900 px-6 py-3 text-white">
                <span className="h-2 w-12 rounded-full bg-slate-600 ring-1 ring-white/15" aria-hidden="true" />
                <div className="mt-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-amber-300">
                  <SparkLogo className="h-4 w-4" />
                  <span>Spark Staff Lanyard Pass</span>
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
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
                      className="min-h-12 w-full rounded-xl bg-[#D45A1A] py-3 text-sm font-extrabold text-white shadow-xs transition hover:bg-[#b84710]"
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
    </SparkPointProvider>
  );
};
