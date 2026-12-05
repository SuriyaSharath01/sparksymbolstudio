import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  LayoutGrid,
  Lock,
  Printer,
  QrCode,
  RotateCw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Volume2,
  Play,
} from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { usePersona } from '../../context/PersonaContext';
import { useCalmState } from '../../context/CalmStateContext';
import {
  getMulberryCatalog,
  loadOpenMojiCatalog,
  searchLocalSymbols,
} from '../../utils/symbolSearch';
import type { SymbolAsset } from '../../types/symbols';

interface DemoToken {
  word: string;
  label: string;
  imageSrc?: string;
  toneClass: string;
  isAbstract: boolean;
}

interface PresetExample {
  title: string;
  phrase: string;
}

const ABSTRACT_WORDS = new Set([
  'a',
  'an',
  'the',
  'to',
  'of',
  'in',
  'on',
  'at',
  'for',
  'with',
  'is',
  'are',
  'was',
  'were',
  'and',
]);

const PRESET_BOARDS: PresetExample[] = [
  { title: 'Morning Routine', phrase: 'Wash hands drink tea' },
  { title: 'Now & Next', phrase: 'Wait quiet listen help' },
  { title: 'Choice Board', phrase: 'I want cup tea' },
  { title: 'Hospital Visit', phrase: 'Go hospital nurse safe' },
];

const HERO_VERIFIED_FALLBACKS: Record<string, string> = {
  i: '/symbols/spark-core/i_me.svg',
  me: '/symbols/spark-core/i_me.svg',
  my: '/symbols/spark-core/my.webp',
  you: '/symbols/spark-core/you.svg',
  your: '/symbols/spark-core/your.webp',
  we: '/symbols/spark-core/we.svg',
  yes: '/symbols/spark-core/yes.svg',
  no: '/symbols/spark-core/no.svg',
  want: '/symbols/spark-core/want.webp',
  help: '/symbols/spark-core/help.svg',
  wait: '/symbols/spark-core/wait.svg',
  quiet: '/symbols/spark-core/calm.svg',
  calm: '/symbols/spark-core/calm.svg',
  listen: '/symbols/spark-core/listen.svg',
  ask: '/symbols/spark-core/ask.svg',
  tea: '/symbols/spark-core/cup_of_tea.svg',
  cup: '/symbols/spark-core/cup_of_tea.svg',
  break: '/symbols/spark-core/quiet_break.svg',
  doctor: '/symbols/spark-core/doctor.svg',
  nurse: '/symbols/spark-core/nurse.svg',
  hospital: '/symbols/spark-core/hospital.webp',
  clinic: '/symbols/spark-core/clinic.svg',
  home: '/symbols/spark-core/home.svg',
  safe: '/symbols/spark-core/safe.svg',
  stop: '/symbols/spark-core/stop.webp',
  go: '/symbols/spark-core/go.webp',
  drink: '/symbols/spark-core/drink.webp',
  eat: '/symbols/spark-core/eat.webp',
  wash: '/symbols/spark-core/wash.webp',
  hands: '/symbols/spark-core/handwashing.webp',
  breakfast: '/symbols/spark-core/breakfast.webp',
  water: '/symbols/spark-core/water.webp',
  toilet: '/symbols/spark-core/toilet.webp',
};

const IMPACT_STATS = [
  { value: '20,500+', label: 'Commercial-Safe Symbols', sub: 'Spark Core + Open Libraries' },
  { value: '100%', label: 'Offline & Zero-PII', sub: 'Runs locally inside NHS firewalls' },
  { value: '£0', label: 'Sharing & Print Caps', sub: 'Zero 100-symbol royalty limits' },
  { value: '60s', label: 'From Idea to Laminated A4', sub: 'Wall sheets, lanyards & 5cm PECS' },
];

const ROLE_PROFILES = [
  {
    id: 'manager',
    role: 'Care Manager',
    badge: 'Adult Social Care & CQC',
    headline: 'Generate CQC Regulation 9 evidence and Hospital Passports in 60 seconds.',
    detail: 'Every A4 board prints with a 3-month review footer, zero resident PII stored in the cloud, and instant CSV audit exports.',
    artifacts: ['Morning & Mealtime A4 Boards', '1-Page Hospital Grab Sheet + QR'],
    launchLabel: 'Launch Shift Board',
    launchTo: '/studio?sentence=Wash%20hands%20drink%20tea',
    guideLabel: 'Adult Social Care Guide',
    guideTo: '/sectors/adult-social-care',
  },
  {
    id: 'salt',
    role: 'Speech & Language (SALT)',
    badge: 'NHS & Acute Clinics',
    headline: 'Build Fitzgerald Key sentence strips, Hospital Passports, and multilingual A&E talkers.',
    detail: 'Deploy high-contrast 6-tile Kiosk boards (EN, PL, RO, PA) and pocket lanyard keyrings without waiting on IT software installs.',
    artifacts: ['Paramedic Scan-to-Talk Kiosk', 'Pocket Lanyard Keyring Cards'],
    launchLabel: 'Open Live Kiosk Talker',
    launchTo: '/kiosk',
    guideLabel: 'NHS & Health Guide',
    guideTo: '/sectors/nhs-health',
  },
  {
    id: 'senco',
    role: 'SENCO & Teachers',
    badge: 'SEND, Primary & Early Years',
    headline: 'Create Easy Read worksheets, Now & Next strips, and 5cm PECS tiles with zero symbol caps.',
    detail: 'Type plain English in Symbol Writer A4 and watch consistent symbols attach above every word with OpenDyslexic font support.',
    artifacts: ['Symbol Writer A4 Sheets', '5cm × 5cm PECS / Velcro Tiles'],
    launchLabel: 'Open Symbol Writer A4',
    launchTo: '/studio?tab=easyread',
    guideLabel: 'Education Sector Guide',
    guideTo: '/sectors/send-education',
  },
  {
    id: 'family',
    role: 'Families & Carers',
    badge: 'Home & Outings',
    headline: 'Use the exact same clear symbols at home as in school or care—offline on any iPad.',
    detail: 'No subscriptions, no watermarks, and portable Open Board Format (.obf) files saved straight onto your own device.',
    artifacts: ['Home Choice & Routine Grid', 'Outing & Appointment Prep Strip'],
    launchLabel: 'Start Building at Home',
    launchTo: '/studio?sentence=I%20want%20cup%20tea',
    guideLabel: 'Families & Carers Guide',
    guideTo: '/sectors/families-carers',
  },
];

function classifyTone(word: string): string {
  const w = word.toLowerCase();
  if (['i', 'me', 'my', 'you', 'your', 'we', 'us', 'staff', 'carer', 'nurse', 'doctor'].includes(w)) {
    return 'border-amber-400 bg-amber-50/80 text-amber-950';
  }
  if (['want', 'need', 'go', 'wash', 'eat', 'drink', 'help', 'wait', 'stop', 'open', 'take', 'listen'].includes(w)) {
    return 'border-emerald-500 bg-emerald-50/80 text-emerald-950';
  }
  if (['quiet', 'calm', 'happy', 'sad', 'pain', 'sore', 'tired', 'hot', 'cold', 'safe'].includes(w)) {
    return 'border-sky-400 bg-sky-50/80 text-sky-950';
  }
  return 'border-orange-400 bg-orange-50/70 text-slate-900';
}

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { resolvePersonaSymbol } = usePersona();
  const { lowArousal } = useCalmState();
  const [symbols, setSymbols] = useState<SymbolAsset[]>(() => getMulberryCatalog());
  const [inputText, setInputText] = useState<string>(PRESET_BOARDS[0].phrase);
  const [heroViewMode, setHeroViewMode] = useState<'a4' | 'writer' | 'lanyard'>('a4');
  const [showIntroSymbols, setShowIntroSymbols] = useState<boolean>(true);
  const [activeIntroLine, setActiveIntroLine] = useState<number | null>(null);
  const [activeIntroWordIdx, setActiveIntroWordIdx] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>('manager');
  const [breezeChunk, setBreezeChunk] = useState<number>(0);
  const [portfolioIdx, setPortfolioIdx] = useState<number>(2);
  const [passportFlipped, setPassportFlipped] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const motionDisabled = lowArousal || prefersReducedMotion;

  const launchWithTransition = (to: string) => {
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (!motionDisabled && typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(() => navigate(to));
    } else {
      navigate(to);
    }
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setKineticIdx((i) => (i + 1) % KINETIC_PHRASES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeIntroLine !== null) return;
    const timer = window.setInterval(() => {
      setBreezeChunk((c) => (c + 1) % 30);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [activeIntroLine]);
  // Rotate Mist-to-Crystal phrases smoothly
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setKineticIdx((i) => (i + 1) % KINETIC_PHRASES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const KINETIC_PHRASES = [
    { label: 'Manifesto', text: 'Watch first. Build second.' },
    { label: 'Shift Routine', text: 'Wash hands and drink tea.' },
    { label: 'Calm Support', text: 'I need a quiet break.' },
    { label: 'NHS Handover', text: 'Hospital communication passport.' },
  ];
  const [kineticIdx, setKineticIdx] = useState<number>(0);

  const resolveIntroIcon = (lookup: string): string | undefined => {
    const key = lookup.toLowerCase();
    if (HERO_VERIFIED_FALLBACKS[key]) return HERO_VERIFIED_FALLBACKS[key];
    return searchLocalSymbols(lookup, symbols)[0]?.imagePath;
  };

  const playSymbolisedIntro = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const lines = [
      'Spark Studio uses symbols to support text.',
      'These symbols help people read, understand and communicate.',
      'Use our studio to create visual supports like documents, flashcards,',
      'timetables or Spark can print packs for you.',
    ];
    window.speechSynthesis.cancel();
    lines.forEach((line, idx) => {
      const utter = new SpeechSynthesisUtterance(line);
      utter.lang = 'en-GB';
      utter.rate = 0.9;
      utter.onstart = () => {
        setActiveIntroLine(idx);
        setActiveIntroWordIdx(0);
      };
      utter.onboundary = (ev) => {
        if (ev.name === 'word') {
          const spokenPrefix = line.slice(0, ev.charIndex).trim();
          const wIdx = spokenPrefix ? spokenPrefix.split(/\s+/).length : 0;
          setActiveIntroWordIdx(wIdx);
        }
      };
      if (idx === lines.length - 1) {
        utter.onend = () => {
          setActiveIntroLine(null);
          setActiveIntroWordIdx(null);
        };
      }
      window.speechSynthesis.speak(utter);
    });
  };

  useEffect(() => {
    let active = true;
    loadOpenMojiCatalog()
      .then((extra) => {
        if (active && extra.length > 0) {
          setSymbols([...getMulberryCatalog(), ...extra]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const matchedPreset = PRESET_BOARDS.find(
    (p) => p.phrase.toLowerCase() === inputText.trim().toLowerCase(),
  );
  const previewBoardTitle = matchedPreset ? matchedPreset.title : 'Visual Support Board';

  const words = inputText
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 10);

  const tokens: DemoToken[] = words.map((rawWord) => {
    const clean = rawWord.replace(/^[^\w]+|[^\w]+$/g, '');
    const lower = (clean || rawWord).toLowerCase();
    const isAbstract = ABSTRACT_WORDS.has(lower);
    const match = isAbstract ? undefined : searchLocalSymbols(clean || rawWord, symbols)[0];
    const rawSrc = isAbstract ? undefined : HERO_VERIFIED_FALLBACKS[lower] || match?.imagePath;
    const sparkMatch = rawSrc?.match(/^\/symbols\/spark-core\/([^/]+)\.svg$/);
    const resolvedSrc = sparkMatch
      ? `/symbols/spark-core/${resolvePersonaSymbol(sparkMatch[1])}.svg`
      : rawSrc;
    return {
      word: clean || rawWord,
      label: match?.label || clean || rawWord,
      imageSrc: resolvedSrc,
      toneClass: classifyTone(clean || rawWord),
      isAbstract,
    };
  });

  const boardTiles = tokens.filter((t) => !t.isAbstract && Boolean(t.imageSrc)).slice(0, 4);

  const speakSentence = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const textToSpeak = inputText.trim();
    if (!textToSpeak) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = 'en-GB';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  const openInStudio = () => {
    const phrase = inputText.trim();
    if (heroViewMode === 'writer') {
      navigate('/studio?tab=easyread');
      return;
    }
    navigate(phrase ? `/studio?sentence=${encodeURIComponent(phrase)}` : '/studio');
  };

  return (
    <PublicLayout>
      {/* 1. CINEMATIC DARK-AMBER HERO (Inspired by High-Craft Editorial Studios) */}
      <section className="relative overflow-hidden bg-[#0B0D11] text-white border-b border-white/10">
        {/* Warm Radial Glow & Subtle Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 h-[540px] w-[920px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(227,108,43,0.22)_0%,rgba(227,108,43,0.06)_45%,transparent_75%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]"
        />

        <div className="relative mx-auto max-w-7xl px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy Column */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-amber-300 mb-6">
                <Sparkles className="h-3.5 w-3.5" />
                <span>NHS AIS Step 6 · CQC Reg 9 · Offline-first · Zero-PII</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-[1.04] text-white mb-6">
                <span className="block text-white">SYMBOLS THAT SPEAK.</span>
                <span className="spark-liquid-text block">
                  CARE THAT CONNECTS.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
                Everything UK care homes, NHS Speech &amp; Language teams, and schools rely on from
                traditional desktop symbol software—rebuilt as an offline-first browser studio for A4 boards,
                Symbol Writer sheets, and pocket lanyard cards.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 mb-8">
                <Link
                  to="/studio?sentence=Wash%20hands%20drink%20tea"
                  className="inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E36C2B] to-[#D45A1A] px-7 py-4 text-sm font-extrabold uppercase tracking-wider text-white shadow-[0_0_32px_rgba(227,108,43,0.4)] transition hover:brightness-110"
                >
                  <span>Try a Care Board</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/resources"
                  className="inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-4 text-sm font-bold text-white transition hover:border-amber-400/40 hover:bg-white/10"
                >
                  <LayoutGrid className="h-4 w-4 text-amber-400" />
                  <span>Explore Templates &amp; Packs</span>
                </Link>
              </div>

              <div className="mb-6">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('spark:open-reel'))}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-1.5 text-xs font-extrabold text-amber-300 transition hover:bg-amber-500/20"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Watch 60-Second Studio Walkthrough Reel</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Zero Windows installs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Zero print watermarks
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Hover any top tab to jump straight in
                </span>
              </div>
            </div>

            {/* Right Column: Viewfinder-Framed Interactive Studio Sandbox */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl border border-white/15 bg-[#121620]/95 p-5 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl">
                {/* Editorial Viewfinder Corner Brackets */}
                <span aria-hidden="true" className="pointer-events-none absolute -top-2 -left-2 h-6 w-6 border-t-2 border-l-2 border-amber-400/80 rounded-tl-md" />
                <span aria-hidden="true" className="pointer-events-none absolute -top-2 -right-2 h-6 w-6 border-t-2 border-r-2 border-amber-400/80 rounded-tr-md" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-2 -left-2 h-6 w-6 border-b-2 border-l-2 border-amber-400/80 rounded-bl-md" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-2 -right-2 h-6 w-6 border-b-2 border-r-2 border-amber-400/80 rounded-br-md" />

                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="inline-flex rounded-xl border border-white/10 bg-black/40 p-1">
                    {(
                      [
                        { id: 'a4', label: 'A4 Sheet', icon: Printer },
                        { id: 'writer', label: 'Symbol Writer', icon: FileText },
                        { id: 'lanyard', label: 'Lanyard', icon: Scissors },
                      ] as const
                    ).map((mode) => {
                      const Icon = mode.icon;
                      const active = heroViewMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setHeroViewMode(mode.id)}
                          className={`inline-flex min-h-12 min-w-12 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            active
                              ? 'bg-[#E36C2B] text-white shadow-sm'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={speakSentence}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-white/10 transition"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                    <span>Hear UK Voice</span>
                  </button>
                </div>

                {/* Preset Chips */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {PRESET_BOARDS.map((preset) => {
                    const active = preset.phrase.toLowerCase() === inputText.trim().toLowerCase();
                    return (
                      <button
                        key={preset.title}
                        type="button"
                        onClick={() => setInputText(preset.phrase)}
                        className={`min-h-12 min-w-12 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                          active
                            ? 'bg-amber-400 text-slate-950'
                            : 'border border-white/10 bg-white/5 text-slate-300 hover:border-amber-400/40 hover:text-white'
                        }`}
                      >
                        {preset.title}
                      </button>
                    );
                  })}
                </div>

                {/* Live Crisp White A4 / Writer / Lanyard Stage */}
                <div className="rounded-2xl border border-white/10 bg-[#1B202C] p-4 sm:p-5 flex items-center justify-center min-h-[290px]">
                  {heroViewMode === 'a4' ? (
                    <div className="bg-white w-full max-w-[360px] shadow-2xl border border-slate-200 rounded-md p-5 text-slate-900">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-4">
                        <span className="font-black text-slate-900 uppercase text-xs tracking-wider">
                          {previewBoardTitle}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">A4 · 1:1 PRINT</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {boardTiles.map((tok, idx) => (
                          <div
                            key={`${tok.word}-${idx}`}
                            className={`border-2 rounded-xl flex flex-col items-center justify-center p-3 h-24 ${tok.toneClass}`}
                          >
                            <img
                              src={tok.imageSrc}
                              alt={tok.label}
                              className="h-10 w-10 object-contain mb-1.5"
                            />
                            <span className="text-[11px] font-extrabold text-slate-900 text-center uppercase tracking-tight">
                              {tok.word}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : heroViewMode === 'writer' ? (
                    <div className="bg-white w-full max-w-[390px] shadow-2xl border border-slate-200 rounded-md p-5 text-slate-900">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-4">
                        <span className="font-black text-slate-900 text-xs tracking-tight">
                          Symbolised Easy Read
                        </span>
                        <span className="text-[10px] font-bold text-[#D45A1A]">LIVE TEXT → SYMBOLS</span>
                      </div>
                      <div className="flex flex-wrap items-end gap-x-2.5 gap-y-3 min-h-[150px] py-2">
                        {tokens.map((tok, idx) =>
                          tok.imageSrc ? (
                            <div
                              key={`${tok.word}-${idx}`}
                              className="inline-flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
                            >
                              <img
                                src={tok.imageSrc}
                                alt={tok.label}
                                className="h-9 w-9 object-contain"
                              />
                              <span className="mt-1 text-xs font-extrabold text-slate-900">
                                {tok.word}
                              </span>
                            </div>
                          ) : (
                            <span
                              key={`${tok.word}-${idx}`}
                              className="pb-2 text-xs font-bold text-slate-500"
                            >
                              {tok.word}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white w-full max-w-[360px] shadow-2xl border border-slate-200 rounded-md p-4 text-slate-900">
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">
                        <span>Lanyard Keyring Sheet</span>
                        <span className="inline-flex items-center gap-1 text-[#D45A1A]">
                          <Scissors className="h-3 w-3" /> Cut &amp; Punch Guides
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {boardTiles.map((tok, idx) => (
                          <div
                            key={`${tok.word}-${idx}`}
                            className="relative border-2 border-dashed border-slate-400 rounded-xl bg-white flex flex-col items-center justify-center p-3 pt-5 h-28"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute top-2 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border border-slate-400 bg-slate-100"
                            />
                            <img
                              src={tok.imageSrc}
                              alt={tok.label}
                              className="h-10 w-10 object-contain mb-1.5"
                            />
                            <span className="text-[11px] font-extrabold text-slate-900 uppercase tracking-tight">
                              {tok.word}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Input Bar */}
                <div className="mt-4 flex gap-2">
                  <label htmlFor="hero-phrase-input" className="sr-only">
                    Type words to preview symbols as you type
                  </label>
                  <input
                    id="hero-phrase-input"
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type words e.g. Wash hands drink tea..."
                    className="flex-1 rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm font-medium text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={openInStudio}
                    className="min-h-12 min-w-12 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 shrink-0"
                  >
                    Open in Studio →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Glowing Editorial Stat Strip */}
          <div className="mt-16 grid grid-cols-2 gap-6 border-t border-white/10 pt-10 lg:grid-cols-4">
            {IMPACT_STATS.map((stat) => (
              <div key={stat.label} className="group">
                <div className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                  {stat.value}
                </div>
                <div className="mt-1 h-0.5 w-10 bg-gradient-to-r from-[#E36C2B] to-amber-300 transition-all duration-300 group-hover:w-20" />
                <div className="mt-2.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  {stat.label}
                </div>
                <div className="mt-0.5 text-xs text-slate-400">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WATCH FIRST. BUILD SECOND. (Kinetic Letter-by-Letter Symbol Print Stage + Reel) */}
      <section className="border-b border-white/10 bg-[#0E1117] px-6 py-14 text-white">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono font-extrabold uppercase tracking-[0.2em] text-amber-400">
                Live Kinetic Symbol Typesetter · Letter-by-Letter Print Preview
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Watch every letter print onto the rail and snap into accessible visual symbols in real time.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {KINETIC_PHRASES.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setKineticIdx(idx)}
                  className={`rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                    kineticIdx === idx
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Left 7 Cols: Mist-to-Crystal Symbol Stream */}
            <div className="lg:col-span-7 relative flex flex-col justify-center rounded-2xl border border-white/12 bg-gradient-to-br from-[#141925] to-[#0E121B] p-8 shadow-2xl overflow-hidden min-h-[340px]">
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-8">
                {KINETIC_PHRASES[kineticIdx].text.split(' ').map((word, wIdx) => {
                  const cleanWord = word.replace(/^[^\w]+|[^\w]+$/g, '').toLowerCase();
                  const symSrc = resolveIntroIcon(cleanWord);

                  return (
                    <div
                      key={`${kineticIdx}-${wIdx}`}
                      className="spark-mist-word flex flex-col items-center rounded-xl bg-white px-4 py-3 shadow-md border border-slate-100"
                      style={{ animationDelay: `${wIdx * 550}ms` }}
                    >
                      <div className="h-12 w-12 mb-2 flex items-center justify-center">
                        {symSrc ? (
                          <img src={symSrc} alt="" className="h-full w-full object-contain" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-slate-300 block" />
                        )}
                      </div>
                      <span className="text-lg font-black text-slate-900">{word}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Cols: 4-Chapter Interactive Video-Editor Reel */}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('spark:open-reel'))}
              className="lg:col-span-5 group relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#181D29] via-[#121620] to-[#0B0D11] p-6 sm:p-7 text-left shadow-2xl transition hover:border-amber-400/60"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono font-bold text-amber-300">
                <span>REEL · 04 CHAPTERS</span>
                <span>00:00:20:00</span>
              </div>

              <div className="my-6 flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E36C2B] text-white shadow-[0_0_30px_rgba(227,108,43,0.55)] transition group-hover:scale-110">
                  <Play className="h-6 w-6 fill-current ml-0.5" />
                </span>
                <div>
                  <div className="text-lg sm:text-xl font-black tracking-tight text-white group-hover:text-amber-300 transition">
                    Full 4-Scene Studio Walkthrough
                  </div>
                  <div className="mt-1 text-xs text-slate-400">
                    A4 Boards · Symbol Writer · NHS Passport · QR Talker
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-300">
                <span className="rounded bg-white/10 px-2.5 py-1">01 A4 Boards</span>
                <span className="rounded bg-white/10 px-2.5 py-1">02 Symbol Writer</span>
                <span className="rounded bg-white/10 px-2.5 py-1">03 NHS Passport</span>
                <span className="rounded bg-white/10 px-2.5 py-1">04 QR Talker</span>
              </div>
            </button>
          </div>
          </div>
        </section>

      {/* 5-ARTEFACT CLINICAL PORTFOLIO COVERFLOW (Hospital Passport Hero + Live Previews) */}
      <section
        aria-label="Spark Clinical Portfolio Showcase"
        className="relative overflow-hidden border-b border-white/10 bg-[#0B0D11] px-6 py-16 text-white"
      >
        {(() => {
          const artefacts = [
            {
              id: 'a4-board',
              title: 'A4 Visual Care Board',
              badge: 'CQC Reg 9 · Fitzgerald Key',
              summary: '2×2 & 3×3 laminated wall boards with automatic 3-month review stamps.',
              to: '/studio?sentence=Wash%20hands%20drink%20tea',
              cta: 'Open A4 Board Builder',
              glow: 'from-amber-500/25 via-orange-500/10 to-transparent',
              ring: 'border-amber-400/50',
              symbols: [
                { src: '/symbols/spark-core/home.svg', label: 'Home' },
                { src: '/symbols/spark-core/water.webp', label: 'Drink' },
                { src: '/symbols/spark-core/calm.svg', label: 'Calm' },
                { src: '/symbols/spark-core/help.svg', label: 'Help' },
              ],
            },
            {
              id: 'symbol-writer',
              title: 'Symbol Writer (Easy Read)',
              badge: '75.8k Concept Graph',
              summary: 'Paste any care note — local Zero-PII scrubbing + ≤8 symbols/line linter.',
              to: '/studio?tab=easyread',
              cta: 'Open Symbol Writer',
              glow: 'from-sky-500/25 via-cyan-500/10 to-transparent',
              ring: 'border-sky-400/50',
              symbols: [
                { src: '/symbols/spark-core/i_me.svg', label: 'I' },
                { src: '/symbols/spark-core/time.svg', label: 'Today' },
                { src: '/symbols/spark-core/hospital.webp', label: 'Clinic' },
                { src: '/symbols/spark-core/choice.webp', label: 'Choice' },
              ],
            },
            {
              id: 'hospital-passport',
              title: 'NHS Hospital Passport + QR',
              badge: 'Hero Artefact · Scan-to-Talk',
              summary: 'WYSIWYG A4 Grab Sheet with instant Paramedic QR bridge — zero app install.',
              to: '/studio?tab=hospital-passport',
              cta: 'Open Hospital Passport',
              glow: 'from-emerald-500/30 via-teal-500/15 to-transparent',
              ring: 'border-emerald-400/60',
              symbols: [
                { src: '/symbols/spark-core/hospital.webp', label: 'A&E Triage' },
                { src: '/symbols/spark-core/medicine.webp', label: 'Medication' },
                { src: '/symbols/spark-core/calm.svg', label: 'Sensory Needs' },
                { src: '/symbols/spark-core/help.svg', label: 'Pain Alert' },
              ],
            },
            {
              id: 'lanyard-pecs',
              title: '6-Up Lanyards & 5cm PECS',
              badge: 'Guillotine Cut-Guides',
              summary: '6-up staff keyring cards with punch-hole guides and 50mm Velcro tiles.',
              to: '/studio?sentence=Go%20hospital%20nurse%20safe',
              cta: 'Print Lanyard & PECS',
              glow: 'from-orange-500/25 via-amber-500/10 to-transparent',
              ring: 'border-orange-400/50',
              symbols: [
                { src: '/symbols/spark-core/help.svg', label: 'Help' },
                { src: '/symbols/spark-core/calm.svg', label: 'Break' },
                { src: '/symbols/spark-core/water.webp', label: 'Water' },
                { src: '/symbols/spark-core/home.svg', label: 'Safe Space' },
              ],
            },
            {
              id: 'kiosk-talker',
              title: 'Touch-to-Speak Kiosk',
              badge: 'Offline UK Voice',
              summary: 'Full-screen iPad talker in Calm Colour, High-Contrast, or Crisp Mono.',
              to: '/kiosk',
              cta: 'Launch Kiosk Talker',
              glow: 'from-indigo-500/25 via-purple-500/10 to-transparent',
              ring: 'border-indigo-400/50',
              symbols: [
                { src: '/symbols/spark-core/i_me.svg', label: 'I Want' },
                { src: '/symbols/spark-core/choice.webp', label: 'Yes / No' },
                { src: '/symbols/spark-core/medicine.webp', label: 'Pain' },
                { src: '/symbols/spark-core/calm.svg', label: 'Quiet' },
              ],
            },
          ];

          const activeItem = artefacts[portfolioIdx] ?? artefacts[2];

          return (
            <div className="mx-auto max-w-6xl space-y-8">
              {/* Ambient Stage Spotlight */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-1/4 top-12 h-72 rounded-full bg-gradient-to-b ${activeItem.glow} blur-3xl transition-all duration-500`}
              />

              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-mono font-extrabold uppercase tracking-[0.2em] text-amber-400">
                    Clinical Artefact Portfolio · 5 Outputs, 1 Zero-PII Studio
                  </p>
                  <h2 className="mt-1.5 text-2xl sm:text-3xl font-black tracking-tight text-white">
                    Inspect Every Printable &amp; Live Clinical Output
                  </h2>
                </div>

                {/* 48px Carousel Controls */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPassportFlipped(false);
                      setPortfolioIdx((i) => (i - 1 + artefacts.length) % artefacts.length);
                    }}
                    aria-label="Previous clinical artefact"
                    className="min-h-12 min-w-12 inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-amber-400/50 hover:bg-white/10"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPassportFlipped(false);
                      setPortfolioIdx((i) => (i + 1) % artefacts.length);
                    }}
                    aria-label="Next clinical artefact"
                    className="min-h-12 min-w-12 inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-amber-400/50 hover:bg-white/10"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Quick Artefact Selector Pills */}
              <div className="relative flex flex-wrap gap-2">
                {artefacts.map((item, idx) => {
                  const isCurrent = idx === portfolioIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPassportFlipped(false);
                        setPortfolioIdx(idx);
                      }}
                      className={`min-h-12 inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
                        isCurrent
                          ? 'border-amber-400 bg-amber-400 text-slate-950 shadow-md'
                          : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {item.id === 'hospital-passport' && <Stethoscope className="h-3.5 w-3.5" />}
                      <span>{item.title}</span>
                    </button>
                  );
                })}
              </div>

              {/* 5-Card Stage (Coverflow in Standard Mode; Flat Calm Grid in Calm Mode) */}
              <div
                className={
                  motionDisabled
                    ? 'relative grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5'
                    : 'relative flex items-center justify-center gap-3 py-4 [perspective:1400px]'
                }
              >
                {artefacts.map((item, idx) => {
                  const offset = idx - portfolioIdx;
                  const absOffset = Math.abs(offset);
                  const isCenter = offset === 0;
                  const isPassport = item.id === 'hospital-passport';

                  if (!motionDisabled && absOffset > 2) return null;

                  const transformStyle = motionDisabled
                    ? undefined
                    : {
                        transform: isCenter
                          ? 'translate3d(0, 0, 28px) rotateY(0deg) scale(1)'
                          : `translate3d(${offset * -10}px, 0, ${-absOffset * 36}px) rotateY(${
                              offset * -14
                            }deg) scale(${isCenter ? 1 : absOffset === 1 ? 0.91 : 0.82})`,
                        opacity: isCenter ? 1 : absOffset === 1 ? 0.78 : 0.48,
                        zIndex: 10 - absOffset,
                      };

                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (!isCenter) {
                          setPassportFlipped(false);
                          setPortfolioIdx(idx);
                        }
                      }}
                      style={transformStyle}
                      className={`${
                        motionDisabled
                          ? 'w-full'
                          : isCenter
                          ? 'w-full max-w-md shrink-0'
                          : 'hidden md:block w-56 shrink-0 cursor-pointer'
                      } rounded-2xl border ${
                        isCenter ? `${item.ring} bg-[#131823]` : 'border-white/10 bg-[#10141D]'
                      } p-5 shadow-2xl transition-transform duration-300 ease-out`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                          {item.badge}
                        </span>
                        {isPassport && isCenter && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPassportFlipped((f) => !f);
                            }}
                            className="min-h-12 inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-extrabold text-emerald-200 hover:bg-emerald-500/25"
                          >
                            <RotateCw className="h-3.5 w-3.5" />
                            <span>{passportFlipped ? 'Front Sheet' : 'Flip for QR Back'}</span>
                          </button>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-black text-white">{item.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.summary}</p>

                      {/* Live Mini Artefact Preview */}
                      {isPassport && isCenter && passportFlipped ? (
                        <div className="mt-4 rounded-xl border border-emerald-400/40 bg-white p-4 text-slate-900">
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800">
                              Paramedic Scan-to-Talk Bridge
                            </span>
                            <QrCode className="h-5 w-5 text-slate-900" />
                          </div>
                          <div className="mt-3 flex items-center gap-3">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-slate-50">
                              <QrCode className="h-10 w-10 text-slate-900" />
                            </div>
                            <div className="text-[11px] leading-snug text-slate-700">
                              <strong className="block text-slate-950">Zero-PII Offline Payload</strong>
                              Opens touch-to-speak A&amp;E board on any NHS phone with zero cloud login.
                            </div>
                          </div>
                          <div className="mt-3 border-t border-slate-200 pt-2 text-[10px] font-bold text-slate-500">
                            CQC Reg 9 Audit Stamp · Next Review: +3 Months
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3 text-slate-900">
                          {item.symbols.map((sym) => (
                            <div
                              key={sym.label}
                              className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50/70 p-2 text-center"
                            >
                              <img
                                src={sym.src}
                                alt=""
                                aria-hidden="true"
                                className="h-9 w-9 object-contain"
                                loading="lazy"
                              />
                              <span className="mt-1 text-[10px] font-extrabold text-slate-900">
                                {sym.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {isCenter && (
                        <button
                          type="button"
                          onClick={() => launchWithTransition(item.to)}
                          className="mt-4 min-h-12 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E36C2B] to-[#D45A1A] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110"
                        >
                          <span>{item.cta}</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </section>

      {/* WIDGIT-STYLE SYMBOLISED INTRO STATEMENT (Walking the Talk on Page 1) */}
      <section
        aria-label="Symbolised introduction to Spark"
        className="border-b border-slate-200 bg-slate-50/90 px-6 py-14"
      >
        <div className="mx-auto max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-7">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#E36C2B] text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Symbol-Supported Reading · Experience It Live
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowIntroSymbols((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
              >
                <Eye className="h-3.5 w-3.5 text-[#D45A1A]" />
                <span>{showIntroSymbols ? 'Symbols: ON' : 'Plain Text Only'}</span>
              </button>

              <button
                type="button"
                onClick={playSymbolisedIntro}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#E36C2B] transition"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Read &amp; Highlight</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {[
              [
                { text: "Spark's", lookup: 'want', badge: 'Spark' },
                { text: 'studio', lookup: 'home' },
                { text: 'uses', lookup: 'hand' },
                { text: 'symbols', lookup: 'board' },
                { text: 'to' },
                { text: 'support', lookup: 'help' },
                { text: 'text.', lookup: 'book', badge: 'ABC' },
              ],
              [
                { text: 'These' },
                { text: 'symbols', lookup: 'board' },
                { text: 'help', lookup: 'help' },
                { text: 'people', lookup: 'we' },
                { text: 'read,', lookup: 'read' },
                { text: 'understand', lookup: 'listen' },
                { text: 'and', badge: '+' },
                { text: 'communicate.', lookup: 'ask' },
              ],
              [
                { text: 'Use', lookup: 'hand' },
                { text: 'our' },
                { text: 'software', lookup: 'clinic' },
                { text: 'to' },
                { text: 'create', lookup: 'write' },
                { text: 'visual supports', lookup: 'safe' },
                { text: 'like', badge: '=' },
                { text: 'documents,', lookup: 'hospital' },
                { text: 'flashcards,', lookup: 'tea' },
              ],
              [
                { text: 'timetables', lookup: 'clock' },
                { text: 'or' },
                { text: 'Spark', lookup: 'want', badge: 'Spark' },
                { text: 'can', lookup: 'yes' },
                { text: 'print', lookup: 'print' },
                { text: 'packs', lookup: 'bag' },
                { text: 'for' },
                { text: 'you.', lookup: 'you' },
              ],
            ].map((line, lineIdx) => (
              <div
                key={lineIdx}
                className={`flex flex-wrap items-end gap-x-4 gap-y-3 rounded-2xl px-3 py-2 transition ${
                  activeIntroLine === lineIdx ? 'bg-amber-50/90 ring-1 ring-amber-300' : ''
                }`}
              >
                {line.map((chunk, cIdx) => {
                  const iconSrc = chunk.lookup ? resolveIntroIcon(chunk.lookup) : undefined;
                  const flatIdx = lineIdx * 8 + cIdx;
                  const isSpokenWord = activeIntroLine === lineIdx && activeIntroWordIdx === cIdx;
                  const isBreezing = activeIntroLine === null && breezeChunk === flatIdx;
                  return (
                    <div
                      key={`${lineIdx}-${cIdx}`}
                      style={
                        motionDisabled
                          ? undefined
                          : { animationDelay: `${(flatIdx % 10) * 260}ms` }
                      }
                      className={`spark-float-word inline-flex flex-col items-center text-center rounded-xl border px-2.5 py-1.5 transition-transform duration-500 ease-out ${
                        isSpokenWord
                          ? 'scale-105 border-[#E36C2B] bg-amber-100/90 shadow-xs'
                          : isBreezing
                          ? 'border-transparent spark-breeze-active'
                          : 'border-transparent'
                      }`}
                    >
                      {showIntroSymbols && (
                        <div className="mb-1.5 flex h-11 min-w-[44px] items-center justify-center">
                          {chunk.badge ? (
                            <span
                              className={`rounded-lg px-2 py-1 text-xs font-black tracking-tight ${
                                chunk.badge === 'Spark'
                                  ? 'bg-[#E36C2B] text-white'
                                  : 'bg-slate-100 text-slate-800 border border-slate-200'
                              }`}
                            >
                              {chunk.badge}
                            </span>
                          ) : iconSrc ? (
                            <img
                              src={iconSrc}
                              alt=""
                              aria-hidden="true"
                              className="h-10 w-10 object-contain"
                            />
                          ) : null}
                        </div>
                      )}
                      <span
                        aria-label={chunk.text}
                        className="inline-flex text-base sm:text-lg font-bold tracking-tight text-slate-900"
                      >
                        {Array.from(chunk.text).map((ch, chIdx) => (
                          <span
                            key={chIdx}
                            aria-hidden="true"
                            style={
                              motionDisabled
                                ? undefined
                                : { animationDelay: `${(flatIdx * 3 + chIdx) * 110}ms` }
                            }
                            className="spark-float-char inline-block"
                          >
                            {ch === ' ' ? '\u00A0' : ch}
                          </span>
                        ))}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE ROLE PICKER (Personalised Fast-Track Without Brochure Clutter) */}
      <section className="py-16 bg-white border-b border-slate-200 px-6">
        <div className="mx-auto max-w-5xl space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                Tailored To Your Role
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                One studio. Built for how you work.
              </h2>
            </div>

            <div role="tablist" aria-label="Choose your role" className="flex flex-wrap gap-2">
              {ROLE_PROFILES.map((item) => {
                const active = selectedRole === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedRole(item.id)}
                    className={`min-h-12 min-w-12 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                      active
                        ? 'bg-slate-950 text-white shadow-sm'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 hover:bg-white'
                    }`}
                  >
                    {item.role}
                  </button>
                );
              })}
            </div>
          </div>

          {(() => {
            const current = ROLE_PROFILES.find((r) => r.id === selectedRole) || ROLE_PROFILES[0];
            return (
              <div className="rounded-3xl border border-slate-200 bg-slate-50/80 p-6 sm:p-9 shadow-2xs transition-all">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-3">
                    <span className="inline-flex rounded-full bg-orange-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#B84710]">
                      {current.badge}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-950 leading-snug">
                      {current.headline}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{current.detail}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {current.artifacts.map((art) => (
                        <span
                          key={art}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span>{art}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
                    <Link
                      to={current.launchTo}
                      className="inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl bg-[#E36C2B] px-6 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-[#c85a1e] transition"
                    >
                      <span>{current.launchLabel}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={current.guideTo}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-800 hover:bg-slate-100 transition"
                    >
                      <span>{current.guideLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 4. MINIMALIST 3-PILL TRUST ANCHOR */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
            <Link
              to="/trust"
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 hover:border-amber-400 transition"
            >
              <Lock className="h-4 w-4 text-emerald-600 shrink-0" />
              <div>
                <div className="text-xs font-black text-slate-950">Zero-PII Local Storage</div>
                <div className="text-[11px] text-slate-500">UK GDPR · No cloud resident data</div>
              </div>
            </Link>
            <Link
              to="/resources"
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 hover:border-amber-400 transition"
            >
              <Sparkles className="h-4 w-4 text-[#D45A1A] shrink-0" />
              <div>
                <div className="text-xs font-black text-slate-950">No 100-Symbol Caps</div>
                <div className="text-[11px] text-slate-500">Unlimited A4 &amp; lanyard printing</div>
              </div>
            </Link>
            <Link
              to="/trust"
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 hover:border-amber-400 transition"
            >
              <ShieldCheck className="h-4 w-4 text-sky-600 shrink-0" />
              <div>
                <div className="text-xs font-black text-slate-950">NHS AIS Step 6 Ready</div>
                <div className="text-[11px] text-slate-500">CQC Reg 9 3-month review stamps</div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. FINAL CURTAIN CTA */}
      <section className="py-16 bg-[#0B0D11] text-white px-6">
        <div className="mx-auto max-w-5xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-3xl border border-amber-400/25 bg-gradient-to-r from-amber-500/10 via-[#E36C2B]/10 to-transparent p-7 sm:p-9">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Ready to build your first A4 board or Hospital Passport?
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              No sign-up wall, no per-PC software keys, and zero watermarks on your printouts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/studio?sentence=Wash%20hands%20drink%20tea"
              className="inline-flex min-h-12 min-w-12 items-center gap-2 rounded-xl bg-[#E36C2B] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg hover:bg-[#c85a1e] transition"
            >
              <span>Open Staff Studio</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/trust"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition"
            >
              <ShieldCheck className="h-4 w-4 text-amber-300" />
              <span>Manager DPIA Brief</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
