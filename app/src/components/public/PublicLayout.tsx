import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SparkLogo from '../SparkLogo';
import {
  Eye,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SparkShowcaseReel } from './SparkShowcaseReel';
import { SparkPointProvider } from './SparkPointProvider';
import { Breadcrumbs } from './Breadcrumbs';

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

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const [reelOpen, setReelOpen] = useState(false);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [staffSession, setStaffSession] = useState<StaffSession | null>(() => readStaffSession());
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState(STAFF_ROLES[0]);
  const [pointSymbolsOn, setPointSymbolsOn] = useState<boolean>(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStaffModalOpen(false);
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

  const togglePointReader = () => {
    setPointSymbolsOn((prev) => {
      const next = !prev;
      window.dispatchEvent(new CustomEvent('spark:point-reader', { detail: next }));
      return next;
    });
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

  return (
    <SparkPointProvider enabled={pointSymbolsOn}>
      <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-slate-900">
        {/* Daylight Clinical Paper Sticky Header — 6 unique destinations, zero duplicates */}
        <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/95 text-slate-900 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-5 lg:gap-3 lg:px-6">
            <Link
              to="/"
              onClick={(e) => {
                if (location.pathname === '/') {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              title="Rupam"
              className="inline-flex min-h-12 min-w-12 shrink-0 items-center gap-2.5 rounded-xl px-1.5 py-1 text-left transition hover:bg-slate-100 group"
            >
              <SparkLogo className="h-8 w-8 lg:h-9 lg:w-9 transition-transform duration-300 group-hover:scale-105" />
              <span className="flex flex-col leading-none">
                <span className="text-base lg:text-[17px] font-black tracking-tight text-slate-950 group-hover:text-[#D45A1A] transition">
                  Rupam
                </span>
                <span className="hidden xl:block mt-0.5 text-[10px] font-semibold tracking-wide text-slate-500">
                  Communication OS
                </span>
              </span>
            </Link>

            <nav aria-label="Main navigation" className="hidden md:flex min-w-0 flex-1 items-center justify-center gap-3 lg:gap-6">
              <Link to="/resources" className="inline-flex min-h-12 shrink-0 items-center whitespace-nowrap px-1 text-xs font-semibold text-slate-700 hover:text-slate-950 xl:text-sm">Care Packs</Link>
              <Link to="/trust" className="inline-flex min-h-12 shrink-0 items-center whitespace-nowrap px-1 text-xs font-semibold text-slate-700 hover:text-slate-950 xl:text-sm">Clinical Governance</Link>
              <Link to="/pricing" className="inline-flex min-h-12 shrink-0 items-center whitespace-nowrap px-1 text-xs font-semibold text-slate-700 hover:text-slate-950 xl:text-sm">Pricing</Link>
              <Link to="/kiosk" className="inline-flex min-h-12 shrink-0 items-center whitespace-nowrap px-1 text-xs font-semibold text-slate-700 hover:text-slate-950 xl:text-sm">Touch Talker</Link>
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setStaffModalOpen(true)}
                className="hidden sm:inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                {staffSession ? staffSession.name : 'Staff Sign In'}
              </button>
              {staffSession && (
                <button
                  type="button"
                  onClick={handleStaffSignOut}
                  className="hidden md:inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
                >
                  Sign Out
                </button>
              )}
              <Link
                to="/studio"
                className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl bg-slate-950 px-4 sm:px-5 py-2 text-xs sm:text-sm font-extrabold text-white shadow-xs transition hover:bg-slate-800"
              >
                Open Studio
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <Breadcrumbs />
        <main className="flex-1 bg-[#F7F7F5]">{children}</main>

        {/* Consolidated Ecosystem Footer — Zero duplicate links + full @rupam.co.uk directory */}
        <footer className="border-t border-slate-200 bg-white text-slate-700">
          <div className="mx-auto max-w-7xl px-6 py-14 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <SparkLogo className="h-8 w-8" />
                <div>
                  <div className="text-base font-black tracking-tight text-slate-950">
                    Rupam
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

            <div className="lg:col-span-2">
              <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-950 mb-3">
                Tools &amp; Services
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><Link to="/studio?tab=easyread" className="hover:text-[#D45A1A] transition">Symbol Writer A4</Link></li>
                <li><Link to="/studio?tab=hospital-passport" className="hover:text-[#D45A1A] transition">Hospital Passport + QR</Link></li>
                <li><Link to="/calm" className="hover:text-[#D45A1A] transition">Calm Sensory Check-In</Link></li>
                <li><Link to="/services" className="hover:text-[#D45A1A] transition">Signage, Surveys &amp; OEM API</Link></li>
                <li><Link to="/symbol-friendly" className="hover:text-[#D45A1A] transition">Symbol-Friendly Accreditation</Link></li>
                <li><Link to="/read" className="hover:text-[#D45A1A] transition">Rupam Reader Stories</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-950 mb-3">
                All 8 UK Sectors &amp; Global
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><Link to="/sectors/adult-social-care" className="hover:text-[#D45A1A] transition">1. Adult Social Care &amp; CQC</Link></li>
                <li><Link to="/sectors/nhs-health" className="hover:text-[#D45A1A] transition">2. NHS &amp; Acute Health</Link></li>
                <li><Link to="/sectors/send-education" className="hover:text-[#D45A1A] transition">3. SEND, Primary &amp; Early Years</Link></li>
                <li><Link to="/sectors/families-carers" className="hover:text-[#D45A1A] transition">4. Families &amp; Unpaid Carers</Link></li>
                <li><Link to="/sectors/local-authorities" className="hover:text-[#D45A1A] transition">5. Local Authorities &amp; Housing</Link></li>
                <li><Link to="/sectors/charities-community" className="hover:text-[#D45A1A] transition">6. Charities &amp; Community</Link></li>
                <li><Link to="/sectors/venues-transport" className="hover:text-[#D45A1A] transition">7. Venues, Museums &amp; Transport</Link></li>
                <li><Link to="/sectors/architects-signage" className="hover:text-[#D45A1A] transition">8. Architects &amp; Signage</Link></li>
                <li><Link to="/international" className="hover:text-[#D45A1A] transition">International &amp; Dual-Language EAL</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-5">
              <div>
                <h4 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-950 mb-3">
                  Guides &amp; Bursaries
                </h4>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li><Link to="/charities" className="hover:text-[#D45A1A] transition">Charities &amp; £0 Bursaries</Link></li>
                  <li><Link to="/training" className="hover:text-[#D45A1A] transition">Staff Training &amp; 15m Induction</Link></li>
                  <li><Link to="/about-symbols" className="hover:text-[#D45A1A] transition">About Symbols &amp; Non-Reader Test</Link></li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#F7F7F5] p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-950">
                  <Mail className="h-3.5 w-3.5 text-[#D45A1A]" />
                  <span>Direct UK Desks</span>
                </div>
                <ul className="space-y-1.5 text-xs">
                  <li>
                    <span className="font-bold text-slate-800">Care &amp; Onboarding: </span>
                    <a href="mailto:care@rupam.co.uk" className="font-semibold text-[#B84710] hover:underline">
                      care@rupam.co.uk
                    </a>
                  </li>
                  <li>
                    <span className="font-bold text-slate-800">Accounts &amp; Quotes: </span>
                    <a href="mailto:accounts@rupam.co.uk" className="font-semibold text-[#B84710] hover:underline">
                      accounts@rupam.co.uk
                    </a>
                  </li>
                  <li>
                    <span className="font-bold text-slate-800">Info Governance / DPIA: </span>
                    <a href="mailto:ig@rupam.co.uk" className="font-semibold text-[#B84710] hover:underline">
                      ig@rupam.co.uk
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 py-5 px-6 text-center text-[11px] text-slate-500 space-y-2">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-semibold text-slate-600">
              <Link to="/easy-read-maker-uk" className="hover:text-[#D45A1A]">Easy Read Maker UK</Link>
              <Link to="/visual-timetable-generator" className="hover:text-[#D45A1A]">Visual Timetable Generator</Link>
              <Link to="/cqc-communication-boards" className="hover:text-[#D45A1A]">CQC Communication Boards</Link>
              <Link to="/hospital-passport-template" className="hover:text-[#D45A1A]">Hospital Passport Template</Link>
              <Link to="/SEND Symbol Boards-online-alternative" className="hover:text-[#D45A1A]">SEND & School Symbol Boards</Link>
            </div>
            <div>
              Rupam · Built in the UK for dignity, clarity, and inclusive communication.
            </div>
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
                <div className="mt-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-300">
                  <SparkLogo className="h-4 w-4" />
                  <span>Rupam Staff Lanyard Pass</span>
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
