import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Building2,
  FileCheck2,
  ArrowUpRight,
  Wind,
} from 'lucide-react';
import SparkLogo from '../SparkLogo';

interface PublicLayoutProps {
  children: React.ReactNode;
}

type MegaMenuKey = 'platform' | 'sectors' | null;

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const [openMenu, setOpenMenu] = useState<MegaMenuKey>(null);
  const location = useLocation();

  const toggleMenu = (key: MegaMenuKey) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const closeMenus = () => setOpenMenu(null);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 font-sans antialiased">
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200"
        onMouseLeave={closeMenus}
      >
        <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" onClick={closeMenus} className="flex items-center gap-2.5 group">
            <SparkLogo className="h-8 w-8 text-[#D45A1A] transition-transform group-hover:scale-105" />
            <div>
              <div className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">
                Spark
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                Accessible Communication OS
              </div>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('platform')}
                onMouseEnter={() => setOpenMenu('platform')}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                  location.pathname === '/' && openMenu === 'platform'
                    ? 'bg-amber-50 text-[#D45A1A]'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                <span>Platform</span>
                <ChevronDown className="h-4 w-4 opacity-70" />
              </button>
              {openMenu === 'platform' && (
                <div className="absolute left-0 top-full mt-1 w-[420px] rounded-2xl bg-white p-4 shadow-xl border border-slate-200 grid grid-cols-1 gap-2">
                  <Link
                    to="/#live-demo"
                    onClick={closeMenus}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition"
                  >
                    <Sparkles className="h-5 w-5 text-[#D45A1A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-slate-900">Live Sentence Strip Demo</div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Test everyday symbol matching and UK speech right on the page.
                      </p>
                    </div>
                  </Link>
                  <Link
                    to="/about-symbols"
                    onClick={closeMenus}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition"
                  >
                    <BookOpen className="h-5 w-5 text-slate-800 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-slate-900">About Symbols &amp; UK Duties</div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Comprehension guidance, Equality Act 2010, and NHS Accessible Information Standard.
                      </p>
                    </div>
                  </Link>
                  <Link
                    to="/trust"
                    onClick={closeMenus}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition"
                  >
                    <ShieldCheck className="h-5 w-5 text-emerald-700 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-slate-900">Trust, CQC &amp; Governance</div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Zero-PII offline storage, CQC Regulation 9 evidence, and open .obf portability.
                      </p>
                    </div>
                  </Link>
                </div>
              )}
            </div>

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
                <span>Sectors</span>
                <ChevronDown className="h-4 w-4 opacity-70" />
              </button>
              {openMenu === 'sectors' && (
                <div className="absolute left-0 top-full mt-1 w-[400px] rounded-2xl bg-white p-4 shadow-xl border border-slate-200 grid grid-cols-1 gap-1.5">
                  {[
                    {
                      to: '/sectors/adult-social-care',
                      title: 'Adult Social Care & Supported Living',
                      desc: 'Care plans, hospital passports, routines, and CQC / AIS audit readiness.',
                    },
                    {
                      to: '/sectors/nhs-health',
                      title: 'NHS, Acute Care & Emergency',
                      desc: 'Pain scales, clear explanations, and low-stress patient support.',
                    },
                    {
                      to: '/sectors/send-education',
                      title: 'SEND & Inclusive Education',
                      desc: 'Visual timetables, transitions, emotional regulation, and EAL support.',
                    },
                    {
                      to: '/sectors/families-carers',
                      title: 'Families, Carers & Home',
                      desc: 'Everyday routines, choice boards, and talker boards without lock-in.',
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
              to="/resources"
              onClick={closeMenus}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                location.pathname.startsWith('/resources')
                  ? 'bg-amber-50 text-[#D45A1A]'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              Resources
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/calm"
              onClick={closeMenus}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-teal-600/30 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100 transition"
            >
              <Wind className="h-4 w-4 text-teal-700" />
              <span>Calm Space</span>
            </Link>
            <Link
              to="/kiosk"
              onClick={closeMenus}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
            >
              <span>Kiosk Talker</span>
            </Link>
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
              Offline-first visual communication, Easy Read, and touch-to-speak platform designed for UK adult social care, healthcare, and inclusive education.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-[11px] text-emerald-300">
              <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
              <span>Open Board Format (.obf) • Zero-PII Offline PWA</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#E36C2B]" />
              <span>Sectors</span>
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/sectors/adult-social-care" className="hover:text-white transition">Adult Social Care &amp; Care Homes</Link></li>
              <li><Link to="/sectors/nhs-health" className="hover:text-white transition">NHS, Acute Care &amp; Emergency</Link></li>
              <li><Link to="/sectors/send-education" className="hover:text-white transition">SEND &amp; Inclusive Education</Link></li>
              <li><Link to="/sectors/families-carers" className="hover:text-white transition">Families, Carers &amp; Home</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-[#E36C2B]" />
              <span>Symbols &amp; Calm Support</span>
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/calm" className="hover:text-white transition">Calm Space (Check-In &amp; Breathing)</Link></li>
              <li><Link to="/about-symbols" className="hover:text-white transition">What Symbols Are &amp; Who Uses Them</Link></li>
              <li><Link to="/about-symbols#non-reader-test" className="hover:text-white transition">Non-Reader Comprehension Test</Link></li>
              <li><Link to="/resources" className="hover:text-white transition">Ready-Made Care &amp; Routine Packs</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#E36C2B]" />
              <span>Governance &amp; Trust</span>
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/trust" className="hover:text-white transition">Procurement &amp; DPIA Overview</Link></li>
              <li><Link to="/trust#zero-pii" className="hover:text-white transition">Zero-PII &amp; UK GDPR Architecture</Link></li>
              <li><Link to="/trust#cqc-ais" className="hover:text-white transition">CQC Reg 9 &amp; AIS Step 6 Readiness</Link></li>
              <li><Link to="/trust#licensing" className="hover:text-white transition">Symbol Licensing &amp; Open Standards</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/90 bg-slate-950">
          <div className="mx-auto max-w-7xl px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} Spark Symbol Studio. Built for accessible UK communication.</p>
            <p>
              Symbol sets include commercial-safe open symbols (CC BY-SA 4.0 &amp; OpenMoji) with local IndexedDB persistence.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
