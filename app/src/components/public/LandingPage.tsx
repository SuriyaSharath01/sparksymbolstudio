import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  FileText,
  GraduationCap,
  Heart,
  Layers,
  LayoutGrid,
  Printer,
  Scissors,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Volume2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { usePersona } from '../../context/PersonaContext';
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

const SECTOR_CARDS = [
  {
    icon: Building2,
    badge: 'Care & Support',
    title: 'Adult Social Care & CQC',
    desc: 'Person-centred Now/Next boards, mealtime choices, and built-in CQC Reg 9 / 3-month review footers.',
    subLinks: [
      { label: 'Launch Morning Routine', to: '/studio?sentence=Wash%20hands%20drink%20tea' },
      { label: 'Calm Space Check-In', to: '/calm' },
      { label: 'Adult Social Care Guide', to: '/sectors/adult-social-care' },
    ],
  },
  {
    icon: Stethoscope,
    badge: 'Healthcare',
    title: 'NHS & Acute Hospitals',
    desc: 'Accessible Information Standard (AIS) triage cards, A&E communication passports, and keyring lanyards.',
    subLinks: [
      { label: 'Launch Hospital Pack', to: '/studio?sentence=Go%20hospital%20nurse%20safe' },
      { label: 'Touch-to-Speak Kiosk', to: '/kiosk' },
      { label: 'NHS & Health Guide', to: '/sectors/nhs-health' },
    ],
  },
  {
    icon: GraduationCap,
    badge: 'Education',
    title: 'SEND, Primary & Early Years',
    desc: 'Visual timetables, Colourful Semantics, Tier 2/3 vocabulary mats, and dual-language EAL support.',
    subLinks: [
      { label: 'Open Symbol Writer A4', to: '/studio?tab=easyread' },
      { label: 'Browse Classroom Packs', to: '/resources' },
      { label: 'Education Sector Guide', to: '/sectors/send-education' },
    ],
  },
  {
    icon: Users,
    badge: 'Home & Outings',
    title: 'Families & Carers',
    desc: 'Consistent visual routines from home to school or hospital—working offline on any iPad or phone.',
    subLinks: [
      { label: 'Build a Now & Next Strip', to: '/studio?sentence=Wait%20quiet%20listen%20help' },
      { label: 'Try Non-Reader Test', to: '/about-symbols#non-reader-test' },
      { label: 'Families & Carers Guide', to: '/sectors/families-carers' },
    ],
  },
];

const SYMBOL_METHODS = [
  {
    step: '01',
    title: 'Key Symbols',
    desc: '1–2 clear symbols per concept for door signage, flashcards, and quick clinic prompts.',
  },
  {
    step: '02',
    title: 'Symbol Highlights',
    desc: '3–6 headline symbols summarising a display board, leaflet, or care notice at a glance.',
  },
  {
    step: '03',
    title: 'Symbol Summaries',
    desc: 'Up to four plain-English symbol sentences explaining formal letters or consent forms.',
  },
  {
    step: '04',
    title: 'Fully Symbolised',
    desc: 'Every information-carrying word paired with a consistent symbol—built live in Symbol Writer A4.',
  },
];

const SYMBOL_FRIENDLY_STEPS = [
  { num: '01', title: 'Define', desc: 'Establish communication needs across residents, patients, or pupils.' },
  { num: '02', title: 'Create', desc: 'Build consistent A4 boards, lanyards, and Easy Read sheets in minutes.' },
  { num: '03', title: 'Onboard', desc: 'Equip every shift worker and teacher with zero-install browser access.' },
  { num: '04', title: 'Embed', desc: 'Deploy printed wall sheets alongside scannable QR live talkers.' },
  { num: '05', title: 'Embrace', desc: 'Review every 3 months with built-in CQC Reg 9 & NHS AIS evidence.' },
];

const WHY_SYMBOLS_WORK = [
  { icon: Clock, title: 'Permanent, Not Fleeting', desc: 'Spoken words vanish the second they are said; symbols stay visible for processing.' },
  { icon: Heart, title: 'Lowers Anxiety & Distress', desc: 'Predictable visual transitions calm sensory overload before escalation starts.' },
  { icon: Eye, title: 'Zero Unwanted Clutter', desc: 'Unlike busy photographs, symbols isolate a single clear meaning without tone.' },
  { icon: Compass, title: 'Builds Real Independence', desc: 'Empowers people to make genuine choices and navigate rooms or appointments.' },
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
  const [symbols, setSymbols] = useState<SymbolAsset[]>(() => getMulberryCatalog());
  const [inputText, setInputText] = useState<string>(PRESET_BOARDS[0].phrase);
  const [heroViewMode, setHeroViewMode] = useState<'a4' | 'writer' | 'lanyard'>('a4');
  const [showIntroSymbols, setShowIntroSymbols] = useState<boolean>(true);
  const [activeIntroLine, setActiveIntroLine] = useState<number | null>(null);

  const KINETIC_PHRASES = [
    { label: 'Manifesto', text: 'Watch first. Build second.' },
    { label: 'Shift Routine', text: 'Wash hands and drink tea.' },
    { label: 'Calm Support', text: 'I need a quiet break.' },
    { label: 'NHS Handover', text: 'Hospital communication passport.' },
  ];
  const [kineticIdx, setKineticIdx] = useState<number>(0);
  const [typedChars, setTypedChars] = useState<number>(0);
  const [isPrinting, setIsPrinting] = useState<boolean>(true);
  const [printRunId, setPrintRunId] = useState<number>(0);

  const activeKineticPhrase = KINETIC_PHRASES[kineticIdx].text;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced && printRunId === 0) {
      setTypedChars(activeKineticPhrase.length);
      setIsPrinting(false);
      return;
    }

    setTypedChars(0);
    setIsPrinting(true);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setTypedChars(current);
      if (current >= activeKineticPhrase.length) {
        window.clearInterval(timer);
        setIsPrinting(false);
      }
    }, 68);

    return () => window.clearInterval(timer);
  }, [activeKineticPhrase, printRunId]);

  const replayKineticPrint = (nextIndex?: number) => {
    if (typeof nextIndex === 'number') {
      setKineticIdx(nextIndex);
    }
    setPrintRunId((n) => n + 1);
  };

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
      'timetables or ready-made care and hospital packs.',
    ];
    window.speechSynthesis.cancel();
    lines.forEach((line, idx) => {
      const utter = new SpeechSynthesisUtterance(line);
      utter.lang = 'en-GB';
      utter.rate = 0.92;
      utter.onstart = () => setActiveIntroLine(idx);
      if (idx === lines.length - 1) {
        utter.onend = () => setActiveIntroLine(null);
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
                <span>NHS AIS Step 6 · CQC Reg 9 · Zero-PII Offline</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-[0.98] text-white mb-6">
                Symbols That Speak.{' '}
                <span className="bg-gradient-to-r from-amber-300 via-[#F28C4B] to-[#E36C2B] bg-clip-text text-transparent">
                  Care That Connects.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
                Everything UK care homes, NHS Speech &amp; Language teams, and schools rely on from
                traditional desktop symbol software—rebuilt as an instant browser studio for A4 boards,
                Symbol Writer sheets, and pocket lanyard cards.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 mb-8">
                <Link
                  to="/studio"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E36C2B] to-[#D45A1A] px-7 py-4 text-sm font-extrabold uppercase tracking-wider text-white shadow-[0_0_32px_rgba(227,108,43,0.4)] transition hover:brightness-110"
                >
                  <span>Launch Staff Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/resources"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-4 text-sm font-bold text-white transition hover:border-amber-400/40 hover:bg-white/10"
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
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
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
                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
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
                    className="rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 shrink-0"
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
                  onClick={() => replayKineticPrint(idx)}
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
            {/* Left 7 Cols: Letter-by-Letter Print Player Stage */}
            <div className="lg:col-span-7 relative flex flex-col justify-between rounded-2xl border border-white/15 bg-[#131823] p-6 sm:p-7 shadow-2xl">
              <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 border-t-2 border-l-2 border-amber-400/70" />
              <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-4 w-4 border-t-2 border-r-2 border-amber-400/70" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-4 w-4 border-b-2 border-l-2 border-amber-400/70" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-4 w-4 border-b-2 border-r-2 border-amber-400/70" />

              {/* Top Transport Controls */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => replayKineticPrint()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E36C2B] px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-white shadow hover:brightness-110 transition"
                  >
                    {isPrinting ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5 animate-spin" />
                        <span>Printing...</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Play Print</span>
                      </>
                    )}
                  </button>
                  <span className="font-mono text-[11px] font-bold text-slate-400">
                    {String(typedChars).padStart(2, '0')}/{String(activeKineticPhrase.length).padStart(2, '0')} CHARS
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                      const u = new SpeechSynthesisUtterance(activeKineticPhrase);
                      u.lang = 'en-GB';
                      u.rate = 0.92;
                      window.speechSynthesis.speak(u);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-white/10 transition"
                >
                  <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                  <span>Speak</span>
                </button>
              </div>

              {/* Letter-by-Letter Kinetic Print Rail + Live Symbol Pop-In */}
              <div
                aria-label={activeKineticPhrase}
                className="my-5 rounded-xl border border-white/10 bg-white p-5 text-slate-950 shadow-inner"
              >
                <div className="flex flex-wrap items-end gap-x-4 gap-y-4 min-h-[128px]">
                  {(() => {
                    const visibleSlice = activeKineticPhrase.slice(0, typedChars);
                    const fullWords = activeKineticPhrase.split(' ');
                    let charOffset = 0;
                    return fullWords.map((fullWord, wIdx) => {
                      const wordStart = charOffset;
                      const wordEnd = wordStart + fullWord.length;
                      charOffset = wordEnd + 1;
                      const printedLetters = visibleSlice.slice(wordStart, Math.min(typedChars, wordEnd));
                      const wordComplete = typedChars >= wordEnd;
                      const cleanWord = fullWord.replace(/^[^\w]+|[^\w]+$/g, '').toLowerCase();
                      const symSrc =
                        wordComplete && !ABSTRACT_WORDS.has(cleanWord)
                          ? resolveIntroIcon(cleanWord)
                          : undefined;

                      if (!printedLetters && typedChars < wordStart) return null;

                      return (
                        <div
                          key={`${wIdx}-${fullWord}`}
                          className="inline-flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-2.5 transition-all"
                        >
                          <div className="h-10 w-10 flex items-center justify-center mb-1.5">
                            {symSrc ? (
                              <img
                                src={symSrc}
                                alt=""
                                aria-hidden="true"
                                className="h-10 w-10 object-contain transition-transform duration-200 scale-100"
                              />
                            ) : (
                              <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
                            )}
                          </div>
                          <div className="flex items-center font-mono text-base sm:text-lg font-black tracking-wider text-slate-950">
                            {printedLetters.split('').map((ch, lIdx) => (
                              <span
                                key={lIdx}
                                className="inline-block border-b-2 border-slate-300 mx-[1px] px-[1px]"
                              >
                                {ch}
                              </span>
                            ))}
                            {typedChars >= wordStart && typedChars <= wordEnd && isPrinting && (
                              <span className="ml-0.5 inline-block h-5 w-1 bg-[#E36C2B] animate-pulse" />
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Timeline Scrubber Bar */}
              <div className="space-y-1.5">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-[#E36C2B] to-amber-300 transition-all duration-75"
                    style={{
                      width: `${Math.round((typedChars / Math.max(1, activeKineticPhrase.length)) * 100)}%`,
                    }}
                  />
                </div>
                <div className="flex justify-between font-mono text-[10px] font-bold text-slate-400">
                  <span>LETTER-BY-LETTER PRINT HEAD</span>
                  <span>AUTO-SYMBOL RESOLUTION</span>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: 4-Chapter Interactive Video-Editor Reel Launcher */}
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
                    Play Full 4-Scene Studio Reel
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
                  return (
                    <div
                      key={`${lineIdx}-${cIdx}`}
                      className="inline-flex flex-col items-center text-center"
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
                      <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900">
                        {chunk.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. HOVER-INTERACTIVE SECTOR GATEWAYS (Every Page Reachable from Entrance) */}
      <section className="py-20 bg-white border-b border-slate-200 px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-2">
                01 · Built For Every Setting
              </p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
                Choose your setting. Jump straight to your tools.
              </h2>
            </div>
            <Link
              to="/about-symbols"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#D45A1A] hover:underline"
            >
              <span>Why symbols work</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {SECTOR_CARDS.map((sector) => {
              const Icon = sector.icon;
              return (
                <div
                  key={sector.title}
                  className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#E36C2B] hover:bg-white hover:shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-amber-400 transition group-hover:bg-[#E36C2B] group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#B84710]">
                        {sector.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-950 mb-2">{sector.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-600">{sector.desc}</p>
                  </div>

                  {/* Direct Sub-Links to Page 2, 3, 4 */}
                  <div className="mt-6 space-y-1.5 border-t border-slate-200 pt-4">
                    {sector.subLinks.map((sub) => (
                      <Link
                        key={sub.label}
                        to={sub.to}
                        className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-orange-50 hover:text-[#D45A1A]"
                      >
                        <span>{sub.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. CLINICAL EVIDENCE: 4 METHODS OF SYMBOLISING + WHY SYMBOLS WORK */}
      <section className="py-20 bg-slate-50 border-b border-slate-200 px-6">
        <div className="mx-auto max-w-7xl space-y-16">
          <div>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-2">
                02 · Good Symbol Content Standard
              </p>
              <h2 className="text-3xl font-black tracking-tight text-slate-950 mb-3">
                Four clinical levels of symbol support—built into one studio
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Match the right level of visual support to the reader—from single key symbols on
                signage to fully symbolised Easy Read care plans.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SYMBOL_METHODS.map((m) => (
                <div
                  key={m.step}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
                >
                  <span className="text-xs font-black tracking-widest text-[#D45A1A]">{m.step}</span>
                  <h3 className="mt-2 text-base font-extrabold text-slate-950">{m.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {WHY_SYMBOLS_WORK.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#D45A1A]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">{item.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. 5-STEP SYMBOL-FRIENDLY ORGANISATION FRAMEWORK (Dark Editorial Band) */}
      <section className="py-20 bg-[#0B0D11] text-white px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-amber-400 mb-2">
                03 · Symbol-Friendly Organisation Pathway
              </p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Five steps to embed accessible communication across your service
              </h2>
            </div>
            <Link
              to="/trust"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-amber-300 transition hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Read Governance &amp; DPIA Hub</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SYMBOL_FRIENDLY_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:border-amber-400/40 hover:bg-white/[0.07]"
              >
                <div className="text-xs font-black tracking-widest text-amber-400">{step.num}</div>
                <h3 className="mt-2 text-lg font-black text-white">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-6 rounded-2xl border border-amber-400/25 bg-gradient-to-r from-amber-500/10 via-[#E36C2B]/10 to-transparent p-7">
            <div className="flex items-start gap-4">
              <span className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E36C2B] text-white">
                <Layers className="h-6 w-6" />
              </span>
              <div>
                <h3 className="text-xl font-black text-white">
                  Ready to build your first A4 board or lanyard sheet?
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  No sign-up wall, no per-PC software keys, and zero watermarks on your printouts.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E36C2B] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-[#c85a1e]"
              >
                <span>Open Staff Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about-symbols#non-reader-test"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                <BookOpen className="h-4 w-4 text-amber-300" />
                <span>Try Non-Reader Test</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
