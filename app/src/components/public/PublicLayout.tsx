import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ShieldCheck,
  BookOpen,
  Building2,
  FileCheck2,
  ArrowUpRight,
  LayoutGrid,
  FileText,
  User,
  LogOut,
  X,
  CheckCircle2,
} from 'lucide-react';
import SparkLogo from '../SparkLogo';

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

type MegaMenuKey = 'workspace' | 'sectors' | null;

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const [openMenu, setOpenMenu] = useState<MegaMenuKey>(null);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [staffSession, setStaffSession] = useState<StaffSession | null>(() => readStaffSession());
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState(STAFF_ROLES[0]);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStaffModalOpen(false);
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleMenu = (key: MegaMenuKey) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const closeMenus = () => setOpenMenu(null);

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
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans antialiased">
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200"
        onMouseLeave={closeMenus}
      >
        <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" onClick={closeMenus} className="flex items-center gap-2.5 group shrink-0">
            <SparkLogo className="h-8 w-8 text-[#D45A1A] transition-transform group-hover:scale-105" />
            <div>
              <div className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">
                Spark
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                Clinical Authoring Studio
              </div>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('workspace')}
                onMouseEnter={() => setOpenMenu('workspace')}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                  openMenu === 'workspace'
                    ? 'bg-amber-50 text-[#D45A1A]'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <span>Workspace</span>
                <ChevronDown className="h-4 w-4 opacity-70" />
              </button>
              {openMenu === 'workspace' && (
                <div className="absolute left-0 top-full mt-1 w-[420px] rounded-2xl bg-white p-4 shadow-xl border border-slate-200 grid grid-cols-1 gap-1.5">
                  <Link
                    to="/studio"
                    onClick={closeMenus}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition"
                  >
                    <LayoutGrid className="h-5 w-5 text-[#D45A1A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-slate-900">Board &amp; Grid Studio</div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Create A4 timetables, choice boards, and pocket lanyard cards.
                      </p>
                    </div>
                  </Link>
                  <Link
                    to="/studio?tab=easyread"
                    onClick={closeMenus}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition"
                  >
                    <FileText className="h-5 w-5 text-slate-800 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-slate-900">Symbol Writer (Easy Read A4)</div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Type plain English and attach symbols automatically as you write.
                      </p>
                    </div>
                  </Link>
                  <Link
                    to="/about-symbols"
                    onClick={closeMenus}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition"
                  >
                    <BookOpen className="h-5 w-5 text-emerald-700 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-slate-900">About Symbols &amp; UK Standards</div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        How symbols support comprehension under the Equality Act &amp; NHS AIS.
                      </p>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/resources"
              onClick={closeMenus}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                location.pathname.startsWith('/resources')
                  ? 'bg-amber-50 text-[#D45A1A]'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              Templates &amp; Packs
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('sectors')}
                onMouseEnter={() => setOpenMenu('sectors')}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                  location.pathname.startsWith('/sectors')
                    ? 'bg-amber-50 text-[#D45A1A]'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <span>Who It&apos;s For</span>
                <ChevronDown className="h-4 w-4 opacity-70" />
              </button>
              {openMenu === 'sectors' && (
                <div className="absolute left-0 top-full mt-1 w-[400px] rounded-2xl bg-white p-4 shadow-xl border border-slate-200 grid grid-cols-1 gap-1.5">
                  {[
                    {
                      to: '/sectors/adult-social-care',
                      title: 'Adult Social Care & Supported Living',
                      desc: 'Care plans, hospital passports, routines, and CQC / AIS readiness.',
                    },
                    {
                      to: '/sectors/nhs-health',
                      title: 'NHS, SaLT & Clinical Teams',
                      desc: 'Clear explanations, pain scales, and Easy Read clinical sheets.',
                    },
                    {
                      to: '/sectors/send-education',
                      title: 'SEND Schools & Inclusive Education',
                      desc: 'Visual timetables, Colourful Semantics, and transition supports.',
                    },
                    {
                      to: '/sectors/families-carers',
                      title: 'Families & Home Carers',
                      desc: 'Everyday routines and choice boards with zero software lock-in.',
                    },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeMenus}
                      className="block p-2.5 rounded-xl hover:bg-slate-50 transition"
                    >
                      <div className="text-sm font-bold text-slate-900">{item.title}</div>
                      <p className="text-xs text-slate-600 mt-0.5">{item.desc}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/trust"
              onClick={closeMenus}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                location.pathname.startsWith('/trust')
                  ? 'bg-amber-50 text-[#D45A1A]'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              Governance &amp; Licensing
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {staffSession ? (
              <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 pl-3 pr-2 py-1.5">
                <div className="text-right leading-tight">
                  <div className="text-xs font-bold text-slate-900">{staffSession.name}</div>
                  <div className="text-[10px] font-medium text-slate-500">{staffSession.role}</div>
                </div>
                <button
                  type="button"
                  onClick={handleStaffSignOut}
                  title="Sign out"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setStaffModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-50 transition"
              >
                <User className="h-4 w-4 text-slate-600" />
                <span>Staff Sign In</span>
              </button>
            )}

            <Link
              to="/studio"
              onClick={closeMenus}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D45A1A] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#b94b13] transition"
            >
              <span>Open Studio</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <SparkLogo className="h-8 w-8 text-[#E36C2B]" />
              <span className="text-lg font-extrabold text-white">Spark Symbol Studio</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Browser-first, offline-capable symbol authoring platform for UK care staff, SaLT
              clinicians, schools, and managers. No Windows installers and no 100-symbol sharing caps.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-[11px] text-emerald-300">
              <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
              <span>Open Board Format (.obf) · Zero-PII Offline PWA</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-1.5">
              <LayoutGrid className="h-3.5 w-3.5 text-[#E36C2B]" />
              <span>Authoring Tools</span>
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/studio" className="hover:text-white transition">Board &amp; Grid Studio</Link></li>
              <li><Link to="/studio?tab=easyread" className="hover:text-white transition">Symbol Writer (Easy Read A4)</Link></li>
              <li><Link to="/resources" className="hover:text-white transition">Templates &amp; Resource Packs</Link></li>
              <li><Link to="/about-symbols" className="hover:text-white transition">About Symbols &amp; UK Duties</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#E36C2B]" />
              <span>Who It&apos;s For</span>
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/sectors/adult-social-care" className="hover:text-white transition">Adult Social Care &amp; Care Homes</Link></li>
              <li><Link to="/sectors/nhs-health" className="hover:text-white transition">NHS, SaLT &amp; Clinical Teams</Link></li>
              <li><Link to="/sectors/send-education" className="hover:text-white transition">SEND &amp; Inclusive Education</Link></li>
              <li><Link to="/sectors/families-carers" className="hover:text-white transition">Families &amp; Home Carers</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#E36C2B]" />
              <span>Governance &amp; Licensing</span>
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/trust" className="hover:text-white transition">Procurement &amp; DPIA Overview</Link></li>
              <li><Link to="/trust#zero-pii" className="hover:text-white transition">Zero-PII &amp; UK GDPR Architecture</Link></li>
              <li><Link to="/trust#cqc-ais" className="hover:text-white transition">CQC Reg 9 &amp; NHS AIS Readiness</Link></li>
              <li><Link to="/trust#licensing" className="hover:text-white transition">Open Symbol Licensing (No Caps)</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/90 bg-slate-950">
          <div className="mx-auto max-w-7xl px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} Spark Symbol Studio. Built for UK care &amp; clinical teams.</p>
            <p>
              Local-first device storage · Zero resident data uploaded · Open .obf export included.
            </p>
          </div>
        </div>
      </footer>

      {staffModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="staff-signin-title"
          onClick={() => setStaffModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 id="staff-signin-title" className="text-lg font-extrabold text-slate-900">
                  Staff Workspace Sign In
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Saved locally on this device so your role and boards stay organised on shift.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStaffModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close sign in dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleStaffSignIn} className="space-y-4">
              <div>
                <label htmlFor="staff-name" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Your Name or Initials
                </label>
                <input
                  id="staff-name"
                  type="text"
                  required
                  autoFocus
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="e.g. Sarah T. or Shift Lead"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#D45A1A] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="staff-role" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Team Role
                </label>
                <select
                  id="staff-role"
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

              <div className="flex items-center gap-2 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>No password required for local authoring. Zero personal data leaves this device.</span>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#D45A1A] py-3 text-sm font-bold text-white hover:bg-[#b84710] transition"
              >
                Sign In &amp; Open Studio
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={handleContinueAsGuest}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 underline underline-offset-4"
              >
                Continue straight to Studio without signing in →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
