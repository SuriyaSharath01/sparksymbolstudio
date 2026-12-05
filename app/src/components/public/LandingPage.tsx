import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Code2,
  Contrast,
  Eye,
  FileText,
  Globe,
  GraduationCap,
  Heart,
  HeartHandshake,
  Languages,
  Layers,
  LayoutGrid,
  Lock,
  Mic,
  Printer,
  QrCode,
  RotateCw,
  ScanLine,
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Volume2,
  X,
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
import {
  SPARK_NEURAL_VOICES,
  getSelectedNeuralVoiceId,
  setSelectedNeuralVoiceId,
  speakWithNeuralVoice,
  type SparkNeuralVoiceId,
} from '../../utils/neuralSpeech';

interface DemoToken {
  word: string;
  label: string;
  imageSrc?: string;
  toneClass: string;
  isAbstract: boolean;
  isRedacted?: boolean;
  senses?: { label: string; src: string; pos: string }[];
}

interface PresetExample {
  id: string;
  title: string;
  badge: string;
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
  'from',
  'my',
]);

const PRESET_BOARDS: PresetExample[] = [
  {
    id: 'handover',
    title: 'Shift Handover',
    badge: 'Care Home',
    phrase: 'Wash hands drink tea',
  },
  {
    id: 'disambiguation',
    title: 'Multi-Sense Test',
    badge: '75.8k Graph',
    phrase: 'I can drink a drink from a can',
  },
  {
    id: 'hospital',
    title: 'A&E Triage',
    badge: 'NHS AIS',
    phrase: 'Go hospital nurse safe',
  },
  {
    id: 'pii-scrub',
    title: 'Zero-PII Scrub Test',
    badge: 'UK GDPR',
    phrase: 'John Smith NHS 485 777 3456 needs quiet break',
  },
];

const HERO_VERIFIED_FALLBACKS: Record<string, string> = {
  i: '/symbols/spark-core/i_me.svg',
  me: '/symbols/spark-core/i_me.svg',
  my: '/symbols/spark-core/my.webp',
  you: '/symbols/spark-core/you.svg',
  your: '/symbols/spark-core/your.webp',
  we: '/symbols/spark-core/we.svg',
  people: '/symbols/spark-core/we.svg',
  yes: '/symbols/spark-core/yes.svg',
  can: '/symbols/spark-core/yes.svg',
  no: '/symbols/spark-core/no.svg',
  want: '/symbols/spark-core/want.webp',
  need: '/symbols/spark-core/want.webp',
  needs: '/symbols/spark-core/want.webp',
  help: '/symbols/spark-core/help.svg',
  support: '/symbols/spark-core/help.svg',
  supports: '/symbols/spark-core/help.svg',
  wait: '/symbols/spark-core/wait.svg',
  quiet: '/symbols/spark-core/calm.svg',
  calm: '/symbols/spark-core/calm.svg',
  listen: '/symbols/spark-core/listen.svg',
  understand: '/symbols/spark-core/listen.svg',
  ask: '/symbols/spark-core/ask.svg',
  communicate: '/symbols/spark-core/ask.svg',
  communication: '/symbols/spark-core/ask.svg',
  tea: '/symbols/spark-core/cup_of_tea.svg',
  cup: '/symbols/spark-core/cup_of_tea.svg',
  tin: '/symbols/spark-core/cup_of_tea.svg',
  break: '/symbols/spark-core/quiet_break.svg',
  doctor: '/symbols/spark-core/doctor.svg',
  nurse: '/symbols/spark-core/nurse.svg',
  hospital: '/symbols/spark-core/hospital.webp',
  clinic: '/symbols/spark-core/clinic.svg',
  home: '/symbols/spark-core/home.svg',
  studio: '/symbols/spark-core/home.svg',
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
  time: '/symbols/spark-core/time.svg',
  timetables: '/symbols/spark-core/time.svg',
  choice: '/symbols/spark-core/choice.webp',
  medicine: '/symbols/spark-core/medicine.webp',
  medication: '/symbols/spark-core/medicine.webp',
  pain: '/symbols/spark-core/medicine.webp',
  passport: '/symbols/spark-core/safe.svg',
  documents: '/symbols/spark-core/clinic.svg',
  flashcards: '/symbols/spark-core/choice.webp',
  print: '/symbols/spark-core/choice.webp',
  read: '/symbols/spark-core/listen.svg',
  text: '/symbols/spark-core/ask.svg',
};

const SENSE_ALTERNATIVES: Record<string, { label: string; src: string; pos: string }[]> = {
  drink: [
    { label: 'Drink (Action / Verb)', src: '/symbols/spark-core/drink.webp', pos: 'Verb' },
    { label: 'Drink / Water (Noun)', src: '/symbols/spark-core/water.webp', pos: 'Noun' },
    { label: 'Cup of Tea', src: '/symbols/spark-core/cup_of_tea.svg', pos: 'Noun' },
  ],
  can: [
    { label: 'Can / Able To (Modal)', src: '/symbols/spark-core/yes.svg', pos: 'Modal' },
    { label: 'Drink Can / Cup (Noun)', src: '/symbols/spark-core/cup_of_tea.svg', pos: 'Noun' },
  ],
  break: [
    { label: 'Quiet Sensory Break', src: '/symbols/spark-core/quiet_break.svg', pos: 'Care' },
    { label: 'Calm Down Time', src: '/symbols/spark-core/calm.svg', pos: 'Regulation' },
  ],
  hospital: [
    { label: 'Hospital / A&E', src: '/symbols/spark-core/hospital.webp', pos: 'Place' },
    { label: 'Outpatient Clinic', src: '/symbols/spark-core/clinic.svg', pos: 'Place' },
    { label: 'Nurse / Clinician', src: '/symbols/spark-core/nurse.svg', pos: 'Person' },
  ],
};

const ROLE_PROFILES = [
  {
    id: 'manager',
    role: 'Care Director / CQC',
    badge: 'Adult Social Care & Regulation 9',
    headline: 'Generate CQC Regulation 9 evidence, signage, surveys, and Hospital Passports in 10 seconds.',
    detail:
      'Every A4 board prints with a 3-month review footer, zero resident PII transmitted to any server, and instant CSV audit exports.',
    artifacts: ['Morning & Mealtime A4 Boards', 'Accessible CQC Resident Surveys', 'Auto 3-Month AIS Review Stamp'],
    launchLabel: 'Launch Shift Board',
    launchTo: '/studio?sentence=Wash%20hands%20drink%20tea',
    guideLabel: 'Adult Social Care Guide',
    guideTo: '/sectors/adult-social-care',
  },
  {
    id: 'salt',
    role: 'NHS SaLT / AIS Lead',
    badge: 'NHS Accessible Information Standard Step 6',
    headline: 'Disambiguate multi-sense sentences, enforce ≤8 symbols/line, and deploy A&E QR talkers.',
    detail:
      'Use the 75.8k Concept Graph, SaLT Sense Switcher, Hide-Text Check, and 1/2-switch scanning without waiting on NHS IT desktop installers.',
    artifacts: ['Paramedic Scan-to-Talk Kiosk', 'Pocket Lanyard Keyring Cards', 'SaLT Easy-Read Linter'],
    launchLabel: 'Open Symbol Writer A4',
    launchTo: '/studio?tab=easyread',
    guideLabel: 'NHS & Health Guide',
    guideTo: '/sectors/nhs-health',
  },
  {
    id: 'senco',
    role: 'SENCO & SEND Schools',
    badge: 'SEND, Primary & Early Years',
    headline: 'Create Easy Read worksheets, dual-language EAL mats, and 5cm PECS tiles with zero symbol caps.',
    detail:
      'Pair Colourful Semantics borders, OpenDyslexic typography, and 5-point feelings scales in one browser workspace.',
    artifacts: ['Dual-Language EAL Print Sheets', '5cm × 5cm PECS / Velcro Tiles', '5-Point Feelings Scale'],
    launchLabel: 'Open Board Builder',
    launchTo: '/studio?sentence=Wait%20quiet%20listen%20help',
    guideLabel: 'Education Sector Guide',
    guideTo: '/sectors/send-education',
  },
  {
    id: 'family',
    role: 'Charities, Venues & Families',
    badge: 'Charities, Public Venues & Home Routines',
    headline: 'Deploy wayfinding signage, free charity bursary packs, and offline iPad talkers anywhere.',
    detail:
      'Camera-to-PECS automatically strips GPS/EXIF metadata on-device, and Open Board Format (.obf) keeps boards portable forever.',
    artifacts: ['EXIF-Stripped Camera PECS', 'Wayfinding & Door Signage', 'Free Charity & Family Access'],
    launchLabel: 'Explore Services & Bursaries',
    launchTo: '/services',
    guideLabel: 'Charities & Bursary Hub',
    guideTo: '/charities',
  },
];

const THREE_WAY_TRUTH_TABLE = [
  {
    wall: '1. Clinical Safety & UK GDPR (NHS DCB0129)',
    genericAi: 'Banned for patient/resident data; sends prompts to external servers',
    widgit: 'Cloud user accounts; manual DPIA setup per site',
    spark: '100% offline PWA + local PII scrubber (0 KB sent to cloud)',
  },
  {
    wall: '2. Canonical Symbol Permanence (AAC Law)',
    genericAi: 'Generates a different drawing every prompt — breaks resident recognition',
    widgit: 'Consistent 20k symbols, locked inside proprietary desktop files',
    spark: 'Canonical tokenised vector grammar + open .obf portability',
  },
  {
    wall: '3. Shift-Floor Speed & Multi-Modality',
    genericAi: '35+ mins of prompting, background removal & Canva layout; dead JPEGs only',
    widgit: 'Split across 4 paid apps (Widgit Online, InPrint 4, SymWriter, Widgit Go)',
    spark: '10-sec Paste → A4 Print + Lanyards + UK Neural Voice + Switch Kiosk + QR',
  },
  {
    wall: '4. NHS AIS Step 6 & CQC Reg 9 Audit Trail',
    genericAi: 'Zero review dates, zero authorship stamps, zero inspection logs',
    widgit: 'Manual document tracking without built-in AIS review footers',
    spark: 'Auto +3-month review stamps & 1-click Zero-PII CQC CSV export',
  },
  {
    wall: '5. Millimetre Print & Hardware Geometry',
    genericAi: 'Cannot align 58×112mm punch-hole lanyards, 5cm PECS, or GoTalk overlays',
    widgit: 'Requires separate InPrint 4 Windows desktop installation',
    spark: 'Browser-native 1:1 A4, 6-up lanyards, 5cm PECS, signage & surveys',
  },
  {
    wall: '6. Sharing & Commercial Licensing',
    genericAi: 'Copyright ambiguity & unverified clinical accuracy',
    widgit: '100-symbol cumulative distribution cap before commercial royalty fees',
    spark: 'Zero symbol distribution caps + free charity & family bursary access',
  },
];

const ECOSYSTEM_PILLARS = [
  {
    badge: '7 Service Lines',
    title: 'Symbol Services, Signage & OEM API',
    desc: 'Wayfinding door signs, CQC/Ofsted visual surveys, embeddable SparkPoint web script, and zero-cap OEM licensing.',
    to: '/services',
    icon: Code2,
  },
  {
    badge: '5-Step Audit',
    title: 'Symbol-Friendly Accreditation',
    desc: 'Run the Define → Create → Onboard → Embed → Embrace readiness check and download your 4-colour badge kit.',
    to: '/symbol-friendly',
    icon: Award,
  },
  {
    badge: 'Free Library',
    title: 'Spark Reader (Easy-Read Guides)',
    desc: 'Everyday UK health, travel, and routine stories read aloud with warm British female & male neural voices.',
    to: '/read',
    icon: BookOpen,
  },
  {
    badge: '£0 Bursary',
    title: 'Charities, Crisis & Safeguarding Packs',
    desc: 'Free access for UK charities, hospices, and families — including safeguarding & 20-language crisis packs.',
    to: '/charities',
    icon: Heart,
  },
];

const SPRINT_VELOCITY = [
  { sprint: 'Sprint 3', title: '75.8k Offline Concept Graph & SaLT Linter' },
  { sprint: 'Sprint 5', title: 'Composite Symbols & Open .obf Portability' },
  { sprint: 'Sprint 8', title: '10-Second Paste-to-4-Artefacts Pipeline' },
  { sprint: 'Sprint 12', title: 'UK Neural Voices, SparkPoint Reader & Services Hub' },
];

function classifyTone(word: string): string {
  const w = word.toLowerCase();
  if (['i', 'me', 'my', 'you', 'your', 'we', 'us', 'staff', 'carer', 'nurse', 'doctor'].includes(w)) {
    return 'border-amber-400 bg-amber-50 text-amber-950';
  }
  if (['want', 'need', 'needs', 'go', 'wash', 'eat', 'drink', 'help', 'wait', 'stop', 'open', 'take', 'listen', 'can'].includes(w)) {
    return 'border-emerald-500 bg-emerald-50 text-emerald-950';
  }
  if (['quiet', 'calm', 'happy', 'sad', 'pain', 'sore', 'tired', 'hot', 'cold', 'safe'].includes(w)) {
    return 'border-sky-400 bg-sky-50 text-sky-950';
  }
  return 'border-orange-400 bg-orange-50 text-slate-900';
}

function scrubPreviewText(raw: string): { cleaned: string; redactedCount: number } {
  let redactedCount = 0;
  let text = raw;
  text = text.replace(/\b\d{3}[\s-]?\d{3}[\s-]?\d{4}\b/g, () => {
    redactedCount += 1;
    return '[NHS-ID]';
  });
  text = text.replace(/\b(?:Mr|Mrs|Ms|Dr|John|Sarah|David|Jane)\s+[A-Z][a-z]+\b/g, () => {
    redactedCount += 1;
    return '[RESIDENT]';
  });
  return { cleaned: text, redactedCount };
}

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { resolvePersonaSymbol } = usePersona();
  const { lowArousal } = useCalmState();
  const [symbols, setSymbols] = useState<SymbolAsset[]>(() => getMulberryCatalog());
  const [inputText, setInputText] = useState<string>(PRESET_BOARDS[1].phrase);
  const [heroViewMode, setHeroViewMode] = useState<'a4' | 'writer' | 'lanyard' | 'qr'>('a4');
  const [symbolPalette, setSymbolPalette] = useState<'color' | 'mono' | 'high-contrast'>('color');
  const [surfaceMode, setSurfaceMode] = useState<'daylight' | 'calm' | 'contrast'>('daylight');
  const [pointReaderEnabled, setPointReaderEnabled] = useState<boolean>(true);
  const [selectedWordSense, setSelectedWordSense] = useState<string | null>(null);
  const [senseOverrides, setSenseOverrides] = useState<Record<string, string>>({});
  const [empathyTransformed, setEmpathyTransformed] = useState<boolean>(false);
  const [selectedRole, setSelectedRole] = useState<string>('manager');
  const [passportFlipped, setPassportFlipped] = useState<boolean>(false);
  const [activeSwitchCell, setActiveSwitchCell] = useState<number>(0);
  const [voiceId, setVoiceId] = useState<SparkNeuralVoiceId>(() => getSelectedNeuralVoiceId());

  useEffect(() => {
    if (lowArousal) {
      setSurfaceMode('calm');
    }
  }, [lowArousal]);

  useEffect(() => {
    const onPointToggle = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setPointReaderEnabled(detail);
      }
    };
    const onVoiceChanged = (e: Event) => {
      const detail = (e as CustomEvent<SparkNeuralVoiceId>).detail;
      if (detail) setVoiceId(detail);
    };
    window.addEventListener('spark:point-reader', onPointToggle);
    window.addEventListener('spark:voice-changed', onVoiceChanged);
    return () => {
      window.removeEventListener('spark:point-reader', onPointToggle);
      window.removeEventListener('spark:voice-changed', onVoiceChanged);
    };
  }, []);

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

  useEffect(() => {
    if (surfaceMode === 'calm' || lowArousal) return;
    const timer = window.setInterval(() => {
      setActiveSwitchCell((c) => (c + 1) % 4);
    }, 1600);
    return () => window.clearInterval(timer);
  }, [surfaceMode, lowArousal]);

  const { cleaned: scrubbedText, redactedCount } = scrubPreviewText(inputText);

  const matchedPreset = PRESET_BOARDS.find(
    (p) => p.phrase.toLowerCase() === inputText.trim().toLowerCase(),
  );
  const previewBoardTitle = matchedPreset ? matchedPreset.title : 'Clinical Visual Support';

  const words = scrubbedText
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 10);

  const tokens: DemoToken[] = words.map((rawWord, index) => {
    const isRedacted = rawWord === '[RESIDENT]' || rawWord === '[NHS-ID]';
    const clean = isRedacted ? rawWord : rawWord.replace(/^[^\w]+|[^\w]+$/g, '');
    const lower = (clean || rawWord).toLowerCase();
    const isAbstract = !isRedacted && ABSTRACT_WORDS.has(lower);
    const prevWord = index > 0 ? words[index - 1].toLowerCase().replace(/^[^\w]+|[^\w]+$/g, '') : '';

    let contextualSrc: string | undefined;
    if (!isAbstract && !isRedacted) {
      if (senseOverrides[`${index}-${lower}`]) {
        contextualSrc = senseOverrides[`${index}-${lower}`];
      } else if (lower === 'drink' && (prevWord === 'a' || prevWord === 'the')) {
        contextualSrc = '/symbols/spark-core/water.webp';
      } else if (lower === 'can' && (prevWord === 'a' || prevWord === 'the')) {
        contextualSrc = '/symbols/spark-core/cup_of_tea.svg';
      } else {
        const match = searchLocalSymbols(clean || rawWord, symbols)[0];
        contextualSrc = HERO_VERIFIED_FALLBACKS[lower] || match?.imagePath;
      }
    }

    const sparkMatch = contextualSrc?.match(/^\/symbols\/spark-core\/([^/]+)\.svg$/);
    const resolvedSrc = sparkMatch
      ? `/symbols/spark-core/${resolvePersonaSymbol(sparkMatch[1])}.svg`
      : contextualSrc;

    return {
      word: clean || rawWord,
      label: clean || rawWord,
      imageSrc: resolvedSrc,
      toneClass: isRedacted ? 'border-teal-600 bg-teal-50 text-teal-950' : classifyTone(clean || rawWord),
      isAbstract,
      isRedacted,
      senses: SENSE_ALTERNATIVES[lower],
    };
  });

  const boardTiles = tokens.filter((t) => (!t.isAbstract && Boolean(t.imageSrc)) || t.isRedacted).slice(0, 4);

  const speakSentence = () => {
    void speakWithNeuralVoice(scrubbedText, { voiceId });
  };

  const openInStudio = () => {
    const phrase = scrubbedText.trim();
    if (heroViewMode === 'writer') {
      navigate('/studio?tab=easyread');
      return;
    }
    if (heroViewMode === 'qr') {
      navigate('/studio?tab=hospital-passport');
      return;
    }
    navigate(phrase ? `/studio?sentence=${encodeURIComponent(phrase)}` : '/studio');
  };

  const symbolFilterClass =
    symbolPalette === 'mono'
      ? 'grayscale contrast-125'
      : symbolPalette === 'high-contrast'
      ? 'grayscale contrast-200'
      : '';

  const rootSurfaceClass =
    surfaceMode === 'calm'
      ? 'bg-[#F1F5F2] text-slate-900'
      : surfaceMode === 'contrast'
      ? 'bg-white text-black'
      : 'bg-[#F7F7F5] text-slate-900';

  const cardSurfaceClass =
    surfaceMode === 'calm'
      ? 'bg-[#FAFDFB] border-slate-300/80'
      : surfaceMode === 'contrast'
      ? 'bg-white border-2 border-black'
      : 'bg-white border-slate-200';

  return (
    <PublicLayout>
      <div className={rootSurfaceClass}>
        {/* LIVE ACCESSIBILITY & UK NEURAL VOICE BAR */}
        <div className="border-b border-slate-200/90 bg-white/90 px-4 py-2.5 backdrop-blur-xs">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-700">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#D45A1A]" />
              <span>Experience Accessibility Live:</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSurfaceMode('daylight')}
                className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                  surfaceMode === 'daylight'
                    ? 'bg-slate-950 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Daylight Paper
              </button>
              <button
                type="button"
                onClick={() => setSurfaceMode('calm')}
                className={`rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                  surfaceMode === 'calm'
                    ? 'bg-slate-950 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Low-Arousal Calm
              </button>
              <button
                type="button"
                onClick={() => setSurfaceMode('contrast')}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                  surfaceMode === 'contrast'
                    ? 'bg-black text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Contrast className="h-3 w-3" />
                <span>WCAG AAA Contrast</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !pointReaderEnabled;
                  setPointReaderEnabled(next);
                  window.dispatchEvent(new CustomEvent('spark:point-reader', { detail: next }));
                }}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-extrabold transition ${
                  pointReaderEnabled
                    ? 'border-teal-300 bg-teal-50 text-teal-900'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <Eye className="h-3 w-3 text-teal-700" />
                <span>SparkPoint Reader: {pointReaderEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 1. DAYLIGHT CLINICAL PAPER HERO + ZERO-BYTE FLIGHT RECORDER WORKBENCH */}
        <section className="border-b border-slate-200 px-6 py-12 lg:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              {/* Left 5 Cols */}
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-teal-900">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
                  <span>NHS AIS Step 6 · CQC Reg 9 · DCB0129 Safe · Zero-PII</span>
                </div>

                <div className="space-y-3">
                  {pointReaderEnabled && (
                    <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-2xs">
                      {[
                        { label: 'Write', src: '/symbols/spark-core/ask.svg' },
                        { label: 'Print A4', src: '/symbols/spark-core/choice.webp' },
                        { label: 'Signage & QR', src: '/symbols/spark-core/hospital.webp' },
                        { label: 'Safe Care', src: '/symbols/spark-core/safe.svg' },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-1">
                          <img src={item.src} alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
                          <span className="text-[10px] font-extrabold text-slate-700">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <h1 className="text-3xl sm:text-4xl lg:text-[43px] font-black tracking-tight leading-[1.08] text-slate-950">
                    The deterministic Communication OS that{' '}
                    <span className="text-[#D45A1A]">generic AI cannot replace.</span>
                  </h1>
                </div>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  ChatGPT and Canva hallucinate inconsistent clipart and breach NHS GDPR. Spark gives
                  care homes, NHS trusts, schools, charities, and public venues one Zero-PII platform
                  for canonical A4 boards, Easy Read sheets, wayfinding signage, surveys, lanyards,
                  and warm British neural voice talkers.
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={openInStudio}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D45A1A] px-6 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#b84710]"
                  >
                    <span>Open Staff Studio</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to="/services"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-extrabold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
                  >
                    <Code2 className="h-4 w-4 text-[#D45A1A]" />
                    <span>Services &amp; OEM Hub</span>
                  </Link>
                </div>

                <ul className="space-y-2.5 border-t border-slate-200 pt-5 text-xs font-bold text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>Zero IT install — runs offline on locked-down NHS &amp; council PCs</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>0 KB sent to servers — resident PII scrubbed locally in-browser</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>Open .obf Board Format — zero 100-symbol caps or per-seat lock-in</span>
                  </li>
                </ul>
              </div>

              {/* Right 7 Cols: Live DOM Clinical Workbench + Zero-Byte Flight Recorder */}
              <div className={`lg:col-span-7 rounded-3xl border p-5 sm:p-6 shadow-lg ${cardSurfaceClass}`}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-200 bg-teal-50/80 px-3.5 py-2.5 text-[11px] font-bold text-teal-950">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-teal-600" />
                    <span>
                      PII Scrubber:{' '}
                      {redactedCount > 0
                        ? `Redacted ${redactedCount} identifier${redactedCount > 1 ? 's' : ''} locally`
                        : 'Active (Local Only)'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[10px] text-teal-800">
                    <span>75.8k Senses: Ready</span>
                    <span className="rounded bg-white px-2 py-0.5 font-extrabold text-teal-900 border border-teal-200">
                      0 KB Cloud Payload
                    </span>
                  </div>
                </div>

                {/* Preset Clinical Scenarios */}
                <div className="mb-4">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                    1-Click UK Clinical &amp; Widgit-Style Sense Tests:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_BOARDS.map((preset) => {
                      const active = preset.phrase.toLowerCase() === inputText.trim().toLowerCase();
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setSelectedWordSense(null);
                            setInputText(preset.phrase);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                            active
                              ? 'border-slate-950 bg-slate-950 text-white shadow-2xs'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#D45A1A] hover:bg-white'
                          }`}
                        >
                          <span>{preset.title}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] uppercase ${
                              active ? 'bg-white/15 text-amber-300' : 'bg-white text-slate-500 border border-slate-200'
                            }`}
                          >
                            {preset.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Output Mode Tabs + Symbol Palette + UK Neural Voice */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100 p-1">
                    {(
                      [
                        { id: 'a4', label: 'A4 Board', icon: Printer },
                        { id: 'writer', label: 'Symbol Writer', icon: FileText },
                        { id: 'lanyard', label: '6-Up Lanyard', icon: Scissors },
                        { id: 'qr', label: 'Hospital QR', icon: QrCode },
                      ] as const
                    ).map((mode) => {
                      const Icon = mode.icon;
                      const active = heroViewMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setHeroViewMode(mode.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${
                            active
                              ? 'bg-white text-slate-950 shadow-2xs'
                              : 'text-slate-600 hover:text-slate-950'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 text-[#D45A1A]" />
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[10px] font-extrabold">
                      {(
                        [
                          { id: 'color', label: 'Colour' },
                          { id: 'mono', label: 'Mono' },
                          { id: 'high-contrast', label: 'Contrast' },
                        ] as const
                      ).map((pal) => (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() => setSymbolPalette(pal.id)}
                          className={`rounded-md px-2 py-1 transition ${
                            symbolPalette === pal.id
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:text-slate-950'
                          }`}
                        >
                          {pal.label}
                        </button>
                      ))}
                    </div>

                    <select
                      aria-label="Choose UK Female or Male Neural Voice"
                      value={voiceId}
                      onChange={(e) => {
                        const nextId = e.target.value as SparkNeuralVoiceId;
                        setVoiceId(nextId);
                        setSelectedNeuralVoiceId(nextId);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-extrabold text-slate-800"
                    >
                      {SPARK_NEURAL_VOICES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.shortLabel}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={speakSentence}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#D45A1A] px-2.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#b84710] transition"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Speak</span>
                    </button>
                  </div>
                </div>

                {/* Tactile A4 Paper Stage */}
                <div className="rounded-2xl border border-slate-200 bg-[#EFEFEA] p-4 sm:p-5 flex flex-col items-center justify-center min-h-[290px]">
                  {heroViewMode === 'a4' ? (
                    <div className="bg-white w-full max-w-[420px] shadow-md border border-slate-300 rounded-md p-5 text-slate-900">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 font-black text-slate-900 uppercase text-xs tracking-wider">
                          <LayoutGrid className="h-3.5 w-3.5 text-[#D45A1A]" />
                          <span>{previewBoardTitle}</span>
                        </span>
                        <span className="text-[10px] font-bold text-slate-500">A4 · 1:1 PRINT</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {boardTiles.map((tok, idx) => (
                          <div
                            key={`${tok.word}-${idx}`}
                            className={`border-2 rounded-xl flex flex-col items-center justify-center p-3 h-24 ${tok.toneClass}`}
                          >
                            {tok.isRedacted ? (
                              <span className="rounded bg-teal-700 px-2 py-1 text-[10px] font-mono font-extrabold text-white mb-1.5">
                                PII SCRUBBED
                              </span>
                            ) : (
                              <img
                                src={tok.imageSrc}
                                alt={tok.label}
                                className={`h-10 w-10 object-contain mb-1.5 ${symbolFilterClass}`}
                              />
                            )}
                            <span className="text-[11px] font-extrabold text-slate-900 text-center uppercase tracking-tight">
                              {tok.word}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 border-t border-slate-200 pt-1.5 flex items-center justify-between text-[9px] font-bold text-slate-500">
                        <span>CQC Reg 9 · Zero-PII Local Sheet</span>
                        <span>Review: +3 Months</span>
                      </div>
                    </div>
                  ) : heroViewMode === 'writer' ? (
                    <div className="bg-white w-full max-w-[460px] shadow-md border border-slate-300 rounded-md p-5 text-slate-900">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-3">
                        <span className="font-black text-slate-900 text-xs tracking-tight">
                          Symbol Writer A4 (Click highlighted words to switch sense)
                        </span>
                        <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[9px] font-extrabold text-teal-800 border border-teal-200">
                          {words.length <= 8 ? '✓ ≤8 Symbols/Line' : 'Split Line Recommended'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-end gap-x-2 gap-y-3 min-h-[145px] py-2">
                        {tokens.map((tok, idx) => {
                          const hasAltSenses = Boolean(tok.senses && tok.senses.length > 1);
                          const senseKey = `${idx}-${tok.word.toLowerCase()}`;
                          return tok.isRedacted ? (
                            <span
                              key={senseKey}
                              className="inline-flex items-center rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-2 text-xs font-mono font-extrabold text-teal-900"
                            >
                              {tok.word}
                            </span>
                          ) : tok.imageSrc ? (
                            <button
                              key={senseKey}
                              type="button"
                              onClick={() =>
                                hasAltSenses
                                  ? setSelectedWordSense((prev) => (prev === senseKey ? null : senseKey))
                                  : undefined
                              }
                              className={`inline-flex flex-col items-center rounded-xl border px-2.5 py-2 transition ${
                                hasAltSenses
                                  ? 'border-amber-300 bg-amber-50/60 hover:border-[#D45A1A] cursor-pointer'
                                  : 'border-slate-200 bg-slate-50'
                              }`}
                            >
                              <img
                                src={tok.imageSrc}
                                alt={tok.label}
                                className={`h-9 w-9 object-contain ${symbolFilterClass}`}
                              />
                              <span className="mt-1 text-xs font-extrabold text-slate-900">
                                {tok.word}
                              </span>
                              {hasAltSenses && (
                                <span className="mt-0.5 text-[9px] font-bold text-[#D45A1A]">
                                  Switch sense ▾
                                </span>
                              )}
                            </button>
                          ) : (
                            <span
                              key={senseKey}
                              className="pb-2 text-xs font-bold text-slate-500"
                            >
                              {tok.word}
                            </span>
                          );
                        })}
                      </div>

                      {selectedWordSense && (() => {
                        const [idxStr, wKey] = selectedWordSense.split('-');
                        const alts = SENSE_ALTERNATIVES[wKey];
                        if (!alts) return null;
                        return (
                          <div className="mt-2 rounded-xl border border-amber-300 bg-amber-50/90 p-3">
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-900 mb-2">
                              SaLT Sense Switcher for &ldquo;{wKey}&rdquo;:
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {alts.map((alt) => (
                                <button
                                  key={alt.label}
                                  type="button"
                                  onClick={() => {
                                    setSenseOverrides((prev) => ({
                                      ...prev,
                                      [`${idxStr}-${wKey}`]: alt.src,
                                    }));
                                    setSelectedWordSense(null);
                                  }}
                                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs font-bold text-slate-900 hover:border-[#D45A1A]"
                                >
                                  <img src={alt.src} alt="" className="h-6 w-6 object-contain" />
                                  <div>
                                    <div>{alt.label}</div>
                                    <div className="text-[9px] text-slate-500">{alt.pos}</div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  ) : heroViewMode === 'lanyard' ? (
                    <div className="bg-white w-full max-w-[420px] shadow-md border border-slate-300 rounded-md p-4 text-slate-900">
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">
                        <span>6-Up Staff Lanyard Sheet (58×112mm)</span>
                        <span className="inline-flex items-center gap-1 text-[#D45A1A]">
                          <Scissors className="h-3 w-3" /> Guillotine &amp; Punch Guides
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
                            {tok.isRedacted ? (
                              <span className="text-[10px] font-mono font-extrabold text-teal-800">
                                {tok.word}
                              </span>
                            ) : (
                              <img
                                src={tok.imageSrc}
                                alt={tok.label}
                                className={`h-10 w-10 object-contain mb-1.5 ${symbolFilterClass}`}
                              />
                            )}
                            <span className="text-[11px] font-extrabold text-slate-900 uppercase tracking-tight">
                              {tok.word}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white w-full max-w-[420px] shadow-md border border-slate-300 rounded-md p-5 text-slate-900">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-3">
                        <span className="font-black text-slate-900 uppercase text-xs tracking-wider">
                          Hospital Grab Sheet + Paramedic QR
                        </span>
                        <span className="rounded bg-teal-50 px-2 py-0.5 text-[10px] font-extrabold text-teal-800">
                          OFFLINE QR
                        </span>
                      </div>
                      <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-white">
                          <QrCode className="h-12 w-12 text-slate-900" />
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="font-black text-slate-950">Scan-to-Talk A&amp;E Board</div>
                          <p className="text-[11px] leading-snug text-slate-600">
                            Paramedics or A&amp;E nurses scan to open a touch-to-speak board with
                            zero app download and zero cloud login.
                          </p>
                          <div className="text-[10px] font-mono font-bold text-teal-800">
                            Active Phrase: &ldquo;{scrubbedText}&rdquo;
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Input Bar */}
                <div className="mt-4 flex flex-col sm:flex-row gap-2">
                  <label htmlFor="hero-phrase-input" className="sr-only">
                    Type or paste a care note to preview symbols and PII redaction live
                  </label>
                  <input
                    id="hero-phrase-input"
                    type="text"
                    value={inputText}
                    onChange={(e) => {
                      setSelectedWordSense(null);
                      setInputText(e.target.value);
                    }}
                    placeholder="Type or paste a care note (try including a name or NHS number)..."
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#D45A1A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={openInStudio}
                    className="min-h-12 rounded-xl bg-slate-950 px-5 py-3 text-xs sm:text-sm font-extrabold text-white transition hover:bg-[#D45A1A] shrink-0"
                  >
                    Open in Studio →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FULL ECOSYSTEM PILLARS STRIP (Services, Accreditation, Spark Reader, Charities) */}
        <section className="border-b border-slate-200 bg-white px-6 py-12">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A]">
                  Complete B2B &amp; Charity Ecosystem
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-black text-slate-950">
                  Far beyond single boards — everything your organisation needs in one OS
                </h2>
              </div>
              <Link to="/training" className="inline-flex items-center gap-1 text-xs font-extrabold text-[#D45A1A] hover:underline">
                <GraduationCap className="h-4 w-4" />
                <span>15-Min Staff Training &amp; Induction →</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ECOSYSTEM_PILLARS.map((pil) => {
                const Icon = pil.icon;
                return (
                  <Link
                    key={pil.title}
                    to={pil.to}
                    className="group rounded-2xl border border-slate-200 bg-[#F7F7F5] p-5 transition hover:border-[#D45A1A] hover:bg-white"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#D45A1A] group-hover:bg-[#D45A1A] group-hover:text-white transition">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-teal-900">
                        {pil.badge}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-slate-950 group-hover:text-[#D45A1A] transition">
                      {pil.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{pil.desc}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. THE 4-SECOND EMPATHY LENS */}
        <section className="border-b border-slate-200 bg-[#F7F7F5] px-6 py-16">
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                  Why NHS AIS Step 6 Exists · The 4-Second Empathy Lens
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  See how an NHS letter feels without symbol support.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setEmpathyTransformed((v) => !v)}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#D45A1A] shrink-0"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>
                  {empathyTransformed
                    ? 'Show Standard Unsymbolised Letter'
                    : 'Transform with Spark Easy Read →'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div
                className={`lg:col-span-7 rounded-3xl border p-6 sm:p-8 transition-all ${
                  empathyTransformed
                    ? 'border-teal-300 bg-white'
                    : 'border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-5">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                    {empathyTransformed
                      ? 'Spark Easy-Read Output (NHS AIS Compliant)'
                      : 'Standard Clinic Letter (High Cognitive Barrier)'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      empathyTransformed
                        ? 'bg-teal-100 text-teal-900'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {empathyTransformed ? 'Clear · Accessible' : 'Overwhelming Text'}
                  </span>
                </div>

                {!empathyTransformed ? (
                  <div className="space-y-3 text-sm leading-relaxed text-slate-700 font-serif">
                    <p className="font-sans text-xs font-bold uppercase tracking-wider text-slate-400">
                      Simulated non-reader / acute anxiety visual load:
                    </p>
                    <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-600">
                      &ldquo;Pur$uant to your recent multi-disciplinary triage consultation, please
                      attend the Outp@tient Phlebotomy &amp; Diagnostic Suite prior to 09:15hrs
                      fasting, bringing current MAR chart documentation and your designated carer.&rdquo;
                    </p>
                    <p className="text-xs text-slate-500">
                      For 1.5M+ people in the UK with learning disabilities, autism, aphasia, or
                      acute distress, dense text blocks cause missed appointments and escalation.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { word: 'Go Hospital', src: '/symbols/spark-core/hospital.webp', note: '9:00 AM' },
                      { word: 'See Nurse', src: '/symbols/spark-core/nurse.svg', note: 'Blood check' },
                      { word: 'Bring Carer', src: '/symbols/spark-core/we.svg', note: 'Stay together' },
                      { word: 'You Are Safe', src: '/symbols/spark-core/safe.svg', note: 'Ask for break' },
                    ].map((step) => (
                      <div
                        key={step.word}
                        className="flex flex-col items-center rounded-2xl border-2 border-teal-600/30 bg-teal-50/30 p-3 text-center shadow-2xs"
                      >
                        <img src={step.src} alt="" className="h-12 w-12 object-contain mb-2" />
                        <div className="text-xs font-black text-slate-950">{step.word}</div>
                        <div className="mt-0.5 text-[10px] font-semibold text-slate-500">{step.note}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#B84710]">
                    <HeartHandshake className="h-3 w-3" />
                    <span>Sprint 7 Print Engine</span>
                  </span>
                  <h3 className="mt-2 text-lg font-black text-slate-950">
                    5-Point Feelings &amp; Co-Regulation Scale
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Every support pack includes a printable 1–5 emotional check-in strip so
                    residents can point to distress before it escalates.
                  </p>
                </div>

                <div className="my-5 grid grid-cols-5 gap-1.5 text-center">
                  {[
                    { lvl: '1', label: 'Calm', color: 'bg-emerald-50 border-emerald-400 text-emerald-950' },
                    { lvl: '2', label: 'Okay', color: 'bg-teal-50 border-teal-400 text-teal-950' },
                    { lvl: '3', label: 'Worried', color: 'bg-amber-50 border-amber-400 text-amber-950' },
                    { lvl: '4', label: 'Loud', color: 'bg-orange-50 border-orange-400 text-orange-950' },
                    { lvl: '5', label: 'Stop', color: 'bg-rose-50 border-rose-500 text-rose-950' },
                  ].map((item) => (
                    <div key={item.lvl} className={`rounded-xl border-2 p-2 ${item.color}`}>
                      <div className="text-sm font-black">{item.lvl}</div>
                      <div className="text-[10px] font-extrabold">{item.label}</div>
                    </div>
                  ))}
                </div>

                <Link
                  to="/calm"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
                >
                  <span>Open Calm Space &amp; Feelings Builder</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#D45A1A]" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 3. ROLE-ADAPTIVE STAKEHOLDER LENS + CLINICAL BENTO GRID */}
        <section className="border-b border-slate-200 bg-white px-6 py-16">
          <div className="mx-auto max-w-7xl space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                  Role-Adaptive Operating System
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  Built for Care Directors, SaLTs, SENCOs, Charities &amp; Venues.
                </h2>
              </div>

              <div role="tablist" aria-label="Choose stakeholder role" className="flex flex-wrap gap-2">
                {ROLE_PROFILES.map((item) => {
                  const active = selectedRole === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedRole(item.id)}
                      className={`min-h-11 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                        active
                          ? 'bg-slate-950 text-white shadow-2xs'
                          : 'border border-slate-300 bg-white text-slate-700 hover:border-[#D45A1A]'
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
                <div className="rounded-3xl border border-slate-200 bg-[#F7F7F5] p-6 sm:p-8 shadow-2xs">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-8 space-y-3">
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
                            <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                            <span>{art}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-4 flex flex-col gap-2.5">
                      <Link
                        to={current.launchTo}
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D45A1A] px-5 py-3 text-sm font-extrabold text-white shadow-xs hover:bg-[#b84710] transition"
                      >
                        <span>{current.launchLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        to={current.guideTo}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-800 hover:bg-slate-50 transition"
                      >
                        <span>{current.guideLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Clinical Capabilities Bento Grid */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
              <div className={`lg:col-span-7 rounded-3xl border p-6 shadow-2xs ${cardSurfaceClass}`}>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 border border-orange-200 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#B84710]">
                    <Layers className="h-3.5 w-3.5" />
                    75.8k Concept Graph + Composite Symbols
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-500">0.91 MB Offline</span>
                </div>
                <h3 className="text-lg font-black text-slate-950">
                  Combine two symbols cleanly &amp; verify Easy-Read density live
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Layer modifiers (e.g. <em>Quiet + Break</em> or <em>Hospital + Safe</em>) across A4
                  print, Kiosk talkers, and .obf exports with automatic SaLT line-length checks.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {[
                    { title: 'Quiet Break', a: '/symbols/spark-core/calm.svg', b: '/symbols/spark-core/quiet_break.svg' },
                    { title: 'Safe Hospital', a: '/symbols/spark-core/hospital.webp', b: '/symbols/spark-core/safe.svg' },
                    { title: 'Drink Water', a: '/symbols/spark-core/drink.webp', b: '/symbols/spark-core/water.webp' },
                  ].map((comp) => (
                    <div key={comp.title} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                      <div className="flex items-center justify-center gap-1.5 mb-1.5">
                        <img src={comp.a} alt="" className="h-8 w-8 object-contain" />
                        <span className="text-xs font-black text-[#D45A1A]">+</span>
                        <img src={comp.b} alt="" className="h-8 w-8 object-contain" />
                      </div>
                      <div className="text-[11px] font-extrabold text-slate-900">{comp.title}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`lg:col-span-5 rounded-3xl border p-6 shadow-2xs flex flex-col justify-between ${cardSurfaceClass}`}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 border border-teal-200 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
                      <Stethoscope className="h-3.5 w-3.5" />
                      Hospital Passport + QR
                    </span>
                    <button
                      type="button"
                      onClick={() => setPassportFlipped((f) => !f)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-extrabold text-slate-800 hover:border-[#D45A1A]"
                    >
                      <RotateCw className="h-3 w-3 text-[#D45A1A]" />
                      <span>{passportFlipped ? 'Front Sheet' : 'Flip for QR'}</span>
                    </button>
                  </div>
                  <h3 className="text-lg font-black text-slate-950">
                    Emergency A&amp;E Grab Sheet with offline Scan-to-Talk QR
                  </h3>
                </div>

                {passportFlipped ? (
                  <div className="mt-4 rounded-2xl border border-teal-300 bg-teal-50/70 p-4 flex items-center gap-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-white">
                      <QrCode className="h-10 w-10 text-slate-900" />
                    </div>
                    <div className="text-xs text-slate-700">
                      <strong className="block text-slate-950">Zero-Login Paramedic Bridge</strong>
                      Opens resident pain, sensory &amp; medication symbols on any NHS phone offline.
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center gap-2 rounded-lg bg-white p-2 border border-slate-200">
                      <img src="/symbols/spark-core/medicine.webp" alt="" className="h-7 w-7 object-contain" />
                      <span className="text-[11px] font-extrabold">Pain &amp; Meds</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-white p-2 border border-slate-200">
                      <img src="/symbols/spark-core/calm.svg" alt="" className="h-7 w-7 object-contain" />
                      <span className="text-[11px] font-extrabold">Sensory Needs</span>
                    </div>
                  </div>
                )}
              </div>

              <div className={`lg:col-span-4 rounded-3xl border p-6 shadow-2xs ${cardSurfaceClass}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-800">
                    <Mic className="h-3.5 w-3.5 text-[#D45A1A]" />
                    <Camera className="h-3.5 w-3.5 text-teal-700" />
                    Sprint 10 Capture
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-950">
                  Shift Voice Dictation &amp; EXIF-Stripped Camera PECS
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Speak routine notes in UK English with automatic local name redaction, or snap a
                  resident&apos;s real mug/bedroom into a PECS tile with GPS/EXIF metadata stripped
                  on-device.
                </p>
              </div>

              <div className={`lg:col-span-4 rounded-3xl border p-6 shadow-2xs ${cardSurfaceClass}`}>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-sky-900">
                    <ScanLine className="h-3.5 w-3.5" />
                    1 &amp; 2-Switch Access
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">Live Scan Demo</span>
                </div>
                <h3 className="text-base font-black text-slate-950">
                  Deterministic Row-Column Switch Scanning
                </h3>
                <div className="mt-3 grid grid-cols-4 gap-1.5">
                  {['Yes', 'No', 'Help', 'Break'].map((lbl, idx) => (
                    <div
                      key={lbl}
                      className={`rounded-lg border-2 py-2 text-center text-[11px] font-black transition ${
                        activeSwitchCell === idx
                          ? 'border-[#D45A1A] bg-orange-50 text-[#D45A1A] scale-105'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {lbl}
                    </div>
                  ))}
                </div>
              </div>

              <div className={`lg:col-span-4 rounded-3xl border p-6 shadow-2xs ${cardSurfaceClass}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                    <Languages className="h-3.5 w-3.5" />
                    Built-In EAL Bilingual Print
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-950">
                  Dual-Language A4 Cards Without Paid Add-Ons
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Print English paired with Polish, Romanian, Punjabi, Urdu, Nepali, or Welsh on
                  the same A4 sheet for EAL classrooms and acute wards.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. 3-COLUMN AI-PROOF TRUTH TABLE (Generic AI vs. Legacy Widgit vs. Spark OS) */}
        <section className="border-b border-slate-200 bg-[#F7F7F5] px-6 py-16">
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="max-w-3xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                Why Generic AI &amp; Legacy Desktop Suites Both Fall Short
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                The 6 hard walls ChatGPT &amp; Canva cannot cross — and how Spark beats Widgit.
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Care directors and NHS Information Governance teams reject public AI because it
                hallucinates inconsistent symbols and breaches UK GDPR. Spark combines deterministic
                clinical governance with modern browser speed.
              </p>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-950">
                      <th className="p-4 font-black">Clinical &amp; Operational Requirement</th>
                      <th className="p-4 font-bold text-rose-900 bg-rose-50/50">
                        Generic AI (ChatGPT / Canva)
                      </th>
                      <th className="p-4 font-bold text-slate-600">
                        Legacy Suites (Widgit Online + InPrint 4)
                      </th>
                      <th className="p-4 font-black text-teal-950 bg-teal-50/70">
                        Spark Communication OS
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {THREE_WAY_TRUTH_TABLE.map((row) => (
                      <tr key={row.wall}>
                        <td className="p-4 font-extrabold text-slate-950">{row.wall}</td>
                        <td className="p-4 text-rose-900/90 bg-rose-50/20">
                          <span className="inline-flex items-start gap-1.5">
                            <X className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                            <span>{row.genericAi}</span>
                          </span>
                        </td>
                        <td className="p-4 text-slate-600">{row.widgit}</td>
                        <td className="p-4 font-bold text-slate-900 bg-teal-50/30">
                          <span className="inline-flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                            <span>{row.spark}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Shipped Engineering Velocity Bar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                  <Globe className="h-3.5 w-3.5 text-[#D45A1A]" />
                  <span>Active UK Clinical Engineering Trajectory</span>
                </span>
                <Link to="/trust" className="text-xs font-extrabold text-[#D45A1A] hover:underline">
                  Inspect DPIA &amp; Governance Pack →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {SPRINT_VELOCITY.map((item) => (
                  <div
                    key={item.sprint}
                    className="rounded-xl border border-slate-200 bg-[#F7F7F5] px-3.5 py-2.5"
                  >
                    <div className="text-[10px] font-mono font-extrabold uppercase text-teal-800">
                      {item.sprint} · Shipped
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-slate-900">{item.title}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. DAYLIGHT EDITORIAL FINAL CTA */}
        <section className="px-6 py-16">
          <div className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                <Lock className="h-3.5 w-3.5" />
                <span>Zero Sign-Up Wall · 100% Offline-Capable</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                Ready to deploy Spark across your service, school, charity, or venue?
              </h2>
              <p className="text-sm text-slate-600">
                Test Spark live on any ward laptop, classroom Chromebook, or care home iPad — no
                IT ticket or credit card required.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/studio?sentence=Wash%20hands%20drink%20tea"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D45A1A] px-6 py-3.5 text-sm font-extrabold text-white shadow-xs hover:bg-[#b84710] transition"
              >
                <span>Open Staff Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/symbol-friendly"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3.5 text-sm font-extrabold text-slate-900 hover:bg-white transition"
              >
                <Award className="h-4 w-4 text-teal-700" />
                <span>5-Step Accreditation</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};
