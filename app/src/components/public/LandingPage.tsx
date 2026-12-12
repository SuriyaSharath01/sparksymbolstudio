import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Layers,
  LayoutGrid,
  Lock,
  Moon,
  Printer,
  QrCode,
  Scissors,
  ShieldCheck,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { usePersona } from '../../context/PersonaContext';
import { useCalmState } from '../../context/CalmStateContext';
import { getMulberryCatalog, loadOpenMojiCatalog } from '../../utils/symbolSearch';
import type { SymbolAsset } from '../../types/symbols';
import type { MulberrySymbol } from '../../data/symbols';
import {
  buildSymbolLookupIndex,
  resolveTokenSymbolDetailed,
} from '../../utils/autoSymbolise';
import { SparkCompositeSymbol } from '../common/SparkCompositeSymbol';
import { SparkSymbol } from '../common/SparkSymbol';
import {
  resolvePersonaAssetSrc,
  type CompositeLayout,
  type SymbolOverlay,
} from '../../utils/symbolComposite';
import {
  SPARK_NEURAL_VOICES,
  getSelectedNeuralVoiceId,
  setSelectedNeuralVoiceId,
  speakWithNeuralVoice,
  type SparkNeuralVoiceId,
} from '../../utils/neuralSpeech';

interface DemoToken {
  word: string;
  boardLabel: string;
  label: string;
  imageSrc?: string;
  secondarySrc?: string;
  secondaryLabel?: string;
  compositeLayout?: CompositeLayout;
  overlay?: SymbolOverlay;
  isAbstract: boolean;
  isRedacted?: boolean;
}

interface StageScenario {
  id: string;
  title: string;
  badge: string;
  subtitle: string;
  phrase: string;
  accentHex: string;
  daylightGlow: string;
  obsidianGlow: string;
  previewSymbol: string;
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
  'will',
  'feel',
  'please',
]);

const STAGE_SCENARIOS: StageScenario[] = [
  {
    id: 'person-centred',
    title: 'Person-Centred Care',
    badge: 'Easy Read & A4',
    subtitle: 'Clear, dignified communication that helps everyone feel understood.',
    phrase: 'I feel calm and safe at home',
    accentHex: '#D45A1A',
    daylightGlow:
      'radial-gradient(ellipse 65% 52% at 50% 46%, rgba(212, 90, 26, 0.14) 0%, rgba(251, 191, 36, 0.06) 45%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 60% 48% at 50% 46%, rgba(227, 108, 43, 0.32) 0%, rgba(180, 83, 9, 0.12) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/calm.svg',
  },
  {
    id: 'handover',
    title: 'Morning Care Routine',
    badge: 'CQC 2026 KLOEs',
    subtitle: '1:1 A4 laminated routine with +3-month review footer.',
    phrase: 'Wash hands and drink tea',
    accentHex: '#0D9488',
    daylightGlow:
      'radial-gradient(ellipse 65% 52% at 50% 46%, rgba(13, 148, 136, 0.14) 0%, rgba(45, 212, 191, 0.06) 45%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 60% 48% at 50% 46%, rgba(20, 184, 166, 0.30) 0%, rgba(15, 118, 110, 0.12) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/handwashing.webp',
  },
  {
    id: 'hospital',
    title: 'Hospital Passport + QR',
    badge: 'Offline Scan-to-Talk',
    subtitle: 'Paramedics scan the QR for an instant bedside talker.',
    phrase: 'Please help me go to hospital',
    accentHex: '#0284C7',
    daylightGlow:
      'radial-gradient(ellipse 65% 52% at 50% 46%, rgba(2, 132, 199, 0.14) 0%, rgba(56, 189, 248, 0.06) 45%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 60% 48% at 50% 46%, rgba(14, 165, 233, 0.30) 0%, rgba(3, 105, 161, 0.12) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/hospital.webp',
  },
  {
    id: 'pii-scrub',
    title: 'Lanyard & GDPR Scrub',
    badge: 'UK GDPR Firewall',
    subtitle: 'Names & NHS numbers redact locally before 6-up printing.',
    phrase: 'John Smith NHS 485 777 3456 needs quiet break',
    accentHex: '#D97706',
    daylightGlow:
      'radial-gradient(ellipse 65% 52% at 50% 46%, rgba(217, 119, 6, 0.14) 0%, rgba(251, 191, 36, 0.06) 45%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 60% 48% at 50% 46%, rgba(245, 158, 11, 0.28) 0%, rgba(180, 83, 9, 0.12) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/safe.svg',
  },
  {
    id: 'clinic-support',
    title: 'Clinic & GP Support',
    badge: '≤8 Symbols / Line',
    subtitle: 'Plain-English appointment guides with British neural voice.',
    phrase: 'Doctor will listen and help me',
    accentHex: '#059669',
    daylightGlow:
      'radial-gradient(ellipse 65% 52% at 50% 46%, rgba(5, 150, 105, 0.14) 0%, rgba(52, 211, 153, 0.06) 45%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 60% 48% at 50% 46%, rgba(16, 185, 129, 0.30) 0%, rgba(4, 120, 87, 0.12) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/doctor.svg',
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
  understood: '/symbols/spark-core/listen.svg',
  ask: '/symbols/spark-core/ask.svg',
  communicate: '/symbols/spark-core/ask.svg',
  communication: '/symbols/spark-core/ask.svg',
  tea: '/symbols/spark-core/cup_of_tea.svg',
  cup: '/symbols/spark-core/cup_of_tea.svg',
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

const ANATOMY_CALLOUTS = [
  {
    pin: '01 · Concept Graph',
    title: '75.8k Lemma UK Sense Engine',
    detail: 'Maps plain English to canonical UK symbols automatically.',
    tone: 'border-slate-300 bg-slate-50 text-slate-950',
  },
  {
    pin: '02 · Local Firewall',
    title: 'Zero-PII Browser Scrubbing',
    detail: 'Names & NHS numbers redact in local RAM before print.',
    tone: 'border-teal-300 bg-teal-50/90 text-teal-950',
  },
  {
    pin: '03 · Print Geometry',
    title: '1:1 A4 & Lanyard Scale',
    detail: 'Exact A4 grids, 58×112mm lanyards & 50mm PECS cut guides.',
    tone: 'border-slate-300 bg-slate-50 text-slate-950',
  },
  {
    pin: '04 · Clinical Audit',
    title: 'NHS AIS & +3m Review Stamp',
    detail: 'Offline #v1= fragment QR bridge + CQC Reg 9 review date.',
    tone: 'border-sky-300 bg-sky-50/90 text-sky-950',
  },
];

const COGNITIVE_COMPARISONS = [
  {
    id: 'handover',
    label: 'Care Home Handover',
    rawNote:
      'Service user R.A. experiences heightened auditory sensitivity prior to outpatient clinical observations; please offer a quiet sensory break and check understanding before proceeding.',
    metric: '24 words · Multi-clause passive text → 4 concrete visual anchors',
    tiles: [
      { word: 'Clinic', src: '/symbols/spark-core/clinic.svg' },
      { word: 'Quiet break', src: '/symbols/spark-core/quiet_break.svg' },
      { word: 'Listen', src: '/symbols/spark-core/listen.svg' },
      { word: 'Safe & calm', src: '/symbols/spark-core/safe.svg' },
    ],
  },
  {
    id: 'triage',
    label: 'Hospital A&E Triage',
    rawNote:
      'Patient is non-speaking under acute pain and requires immediate visual pain localisation, reassurance from nursing staff, and swallow-safe hydration guidance.',
    metric: '21 words · Clinical jargon → 4 instant bedside touch tiles',
    tiles: [
      { word: 'Hospital', src: '/symbols/spark-core/hospital.webp' },
      { word: 'Pain / Meds', src: '/symbols/spark-core/medicine.webp' },
      { word: 'Nurse help', src: '/symbols/spark-core/nurse.svg' },
      { word: 'Water', src: '/symbols/spark-core/water.webp' },
    ],
  },
  {
    id: 'classroom',
    label: 'SEND Classroom Transition',
    rawNote:
      'Before moving from morning assembly to lunch hall, provide a two-minute calm transition warning, handwashing prompt, and visual drink choice.',
    metric: '20 words · Verbal sequence → 4 predictable Now/Next steps',
    tiles: [
      { word: 'Wait', src: '/symbols/spark-core/wait.svg' },
      { word: 'Wash hands', src: '/symbols/spark-core/handwashing.webp' },
      { word: 'Eat lunch', src: '/symbols/spark-core/eat.webp' },
      { word: 'Choice', src: '/symbols/spark-core/choice.webp' },
    ],
  },
];

const GOVERNANCE_FAQS = [
  {
    q: 'Are resident names or NHS numbers ever uploaded to external servers?',
    a: 'No. Resident names and NHS numbers are never sent to external servers or stored in a central cloud database. Personal details are removed before printing, and quick-scan talker codes work offline without sending resident information over the internet.',
  },
  {
    q: 'How does Rupam support CQC Regulation 9 and NHS Accessible Information Standard checks?',
    a: 'Every board and passport can include a clear review date and role note so care teams and managers can keep communication plans up to date and show clear person-centred support during inspections.',
  },
  {
    q: 'Do staff need IT admin rights or separate licences for the writer, board builder, and touch talker?',
    a: 'No. Staff can open Rupam straight in a standard web browser without installing extra desktop software, and each plan brings together the symbol writer, printable board builder, and touch-to-speak talker.',
  },
  {
    q: 'Are there strict limits on printing or sharing care sheets, Easy Read guides, or signs?',
    a: 'No. Teams can print and share care sheets, Easy Read guides, and calm signs for day-to-day support without running into restrictive symbol caps.',
  },
];

const SECTOR_CARDS = [
  {
    id: 'care',
    tier: 'Tier 1 · Primary Focus',
    title: 'Adult Social Care & Supported Living',
    badge: 'CQC 2026 KLOEs',
    buyers: 'Registered Managers, Service Managers, PBS & Shift Leads',
    summary:
      'Turn Nourish & Datix shift notes into person-centred choice boards, Hospital Grab Sheets, and +3-month review footers on any locked-down PC.',
    guideLabel: 'Explore Care & CQC Sector',
    guideTo: '/sectors/adult-social-care',
    symbolSrc: '/symbols/spark-core/cup_of_tea.svg',
  },
  {
    id: 'schools',
    tier: 'Tier 2 · Schools & SaLT',
    title: 'SEND Schools, Primary & SaLTs',
    badge: 'Instant Activation',
    buyers: 'SENCOs, Teaching Assistants & Speech & Language Therapists',
    summary:
      'Build Now/Next transition boards, visual timetables, 5-point feelings scales, and 5cm Velcro PECS tiles in seconds — zero licence key delays.',
    guideLabel: 'Explore Schools & SaLT Sector',
    guideTo: '/sectors/send-education',
    symbolSrc: '/symbols/spark-core/time.svg',
  },
  {
    id: 'nhs',
    tier: 'Tier 3 · NHS & Public Sector',
    title: 'NHS Clinics, Wards & Councils',
    badge: 'NHS AIS 6-Step',
    buyers: 'Acute Wards, Outpatient Clinics, Councils & Accessibility Leads',
    summary:
      'One-page Hospital Passports with offline paramedic QR codes, Easy Read patient letters, and ward triage boards with zero cloud PII.',
    guideLabel: 'Explore NHS & Health Sector',
    guideTo: '/sectors/nhs-health',
    symbolSrc: '/symbols/spark-core/hospital.webp',
  },
  {
    id: 'families',
    tier: 'Bursary & Community',
    title: 'Families, Charities & Venues',
    badge: '£0 Charity & Home Access',
    buyers: 'Parents, Unpaid Carers, UK Charities & Public Venues',
    summary:
      'Consistent home morning routines, calm check-in strips, accessible venue signage, and free bursary access for UK charities and families.',
    guideLabel: 'Explore Family & Home Sector',
    guideTo: '/sectors/families-carers',
    symbolSrc: '/symbols/spark-core/home.svg',
  },
];

const QUOTE_PLANS = [
  {
    id: 'single-site',
    name: 'Care Home / School Single Site Licence',
    billing: 'Annual Site Licence (Unlimited Staff on Site)',
    priceLabel: '£348.00 / year (£29/month equivalent)',
    includes:
      'Unlimited Rupam Writer + Rupam Studio + Kiosk Talker, CQC 3-month review stamps, Hospital Passport QR, zero 100-symbol distribution caps.',
  },
  {
    id: 'multi-site',
    name: 'Multi-Site Care Group / Trust Pack (Up to 5 Sites)',
    billing: 'Annual Group Licence',
    priceLabel: '£1,068.00 / year (£89/month equivalent)',
    includes:
      'Everything in Single Site across up to 5 locations, shared template packs, Symbol-Friendly badge kit, and priority onboarding.',
  },
];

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

  const toMulberrySymbol = (asset: SymbolAsset): MulberrySymbol => {
    const ext = asset as SymbolAsset & {
      keywords?: string[];
      tags?: string[];
      category?: string;
    };
    const svgPath = asset.imagePath;
    const filename = svgPath.split('/').pop() || asset.id;
    return {
      id: asset.id,
      label: asset.label,
      filename,
      svgPath,
      tags: ext.tags ?? ext.keywords ?? [],
      category: ext.category ?? (svgPath.includes('/spark-core/') ? 'Spark Core' : 'Symbol'),
    };
  };

  const [symbols, setSymbols] = useState<MulberrySymbol[]>(() =>
    getMulberryCatalog().map(toMulberrySymbol),
  );
  const lookupIndex = useMemo(() => buildSymbolLookupIndex(symbols), [symbols]);

  const [stageSurface, setStageSurface] = useState<'daylight' | 'obsidian'>('daylight');
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [scanPulseKey, setScanPulseKey] = useState<number>(0);
  const [inputText, setInputText] = useState<string>(STAGE_SCENARIOS[0].phrase);
  const [heroViewMode, setHeroViewMode] = useState<'sentence' | 'a4' | 'lanyard' | 'qr'>('sentence');
  const [symbolPalette, setSymbolPalette] = useState<'color' | 'mono' | 'high-contrast'>('color');
  const [anatomyOpen, setAnatomyOpen] = useState<boolean>(false);
  const [pointReaderEnabled, setPointReaderEnabled] = useState<boolean>(false);
  const [voiceId, setVoiceId] = useState<SparkNeuralVoiceId>(() => getSelectedNeuralVoiceId());

  const [speakingWordIdx, setSpeakingWordIdx] = useState<number | null>(null);
  const speechTimersRef = useRef<number[]>([]);

  const [comparisonIdx, setComparisonIdx] = useState<number>(0);
  const [showRawNote, setShowRawNote] = useState<boolean>(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  const [quoteModalOpen, setQuoteModalOpen] = useState<boolean>(false);
  const [quoteOrgName, setQuoteOrgName] = useState<string>('Meadowview Care Home');
  const [quoteManagerRole, setQuoteManagerRole] = useState<string>('Registered Manager');
  const [quotePoRef, setQuotePoRef] = useState<string>('');
  const [quotePlanId, setQuotePlanId] = useState<string>(QUOTE_PLANS[0].id);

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
          setSymbols([...getMulberryCatalog(), ...extra].map(toMulberrySymbol));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      speechTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const triggerScanBeam = () => {
    if (!lowArousal) {
      setScanPulseKey((prev) => prev + 1);
    }
  };

  const selectScenario = (idx: number) => {
    const total = STAGE_SCENARIOS.length;
    const normalized = ((idx % total) + total) % total;
    const next = STAGE_SCENARIOS[normalized];
    setActiveCardIndex(normalized);
    setInputText(next.phrase);
    triggerScanBeam();
  };

  const activeStage = STAGE_SCENARIOS[activeCardIndex] || STAGE_SCENARIOS[0];
  const prevIdx = (activeCardIndex - 1 + STAGE_SCENARIOS.length) % STAGE_SCENARIOS.length;
  const nextIdx = (activeCardIndex + 1) % STAGE_SCENARIOS.length;
  const leftScenario = STAGE_SCENARIOS[prevIdx];
  const rightScenario = STAGE_SCENARIOS[nextIdx];
  const isObsidian = stageSurface === 'obsidian' && !lowArousal;

  const { cleaned: scrubbedText, redactedCount } = scrubPreviewText(inputText);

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
    const prevWord =
      index > 0 ? words[index - 1].toLowerCase().replace(/^[^\w]+|[^\w]+$/g, '') : '';

    let contextualSrc: string | undefined;
    let secondarySrc: string | undefined;
    let secondaryLabel: string | undefined;
    let compositeLayout: CompositeLayout | undefined;
    let overlay: SymbolOverlay | undefined;
    let boardLabel = (clean || rawWord).toUpperCase();

    if (!isAbstract && !isRedacted) {
      if (lower === 'drink' && (prevWord === 'a' || prevWord === 'the')) {
        contextualSrc = '/symbols/spark-core/water.webp';
        boardLabel = 'DRINK (CUP)';
      } else if (lower === 'drink') {
        contextualSrc = '/symbols/spark-core/drink.webp';
      } else if (lower === 'can' && (prevWord === 'a' || prevWord === 'the')) {
        contextualSrc = '/symbols/spark-core/cup_of_tea.svg';
        boardLabel = 'CAN / CUP';
      } else if (HERO_VERIFIED_FALLBACKS[lower]) {
        contextualSrc = HERO_VERIFIED_FALLBACKS[lower];
      } else {
        const studioMatch = resolveTokenSymbolDetailed(
          clean || rawWord,
          lookupIndex,
          'clinical',
        );
        if (studioMatch) {
          contextualSrc = studioMatch.svgPath;
          secondarySrc = studioMatch.secondarySrc;
          secondaryLabel = studioMatch.secondaryLabel;
          compositeLayout = studioMatch.compositeLayout;
          overlay = studioMatch.overlay;
        }
      }
    } else if (isRedacted) {
      boardLabel = rawWord === '[NHS-ID]' ? 'NHS ID HIDDEN' : 'NAME HIDDEN';
    }

    const resolvedSrc = contextualSrc
      ? resolvePersonaAssetSrc(contextualSrc, resolvePersonaSymbol)
      : undefined;

    return {
      word: clean || rawWord,
      boardLabel,
      label: clean || rawWord,
      imageSrc: resolvedSrc,
      secondarySrc,
      secondaryLabel,
      compositeLayout,
      overlay,
      isAbstract,
      isRedacted,
    };
  });

  const boardTiles = tokens
    .filter((t) => (!t.isAbstract && Boolean(t.imageSrc)) || t.isRedacted)
    .slice(0, 4);

  const speakSingleWord = (word: string, idx: number) => {
    speechTimersRef.current.forEach((id) => window.clearTimeout(id));
    setSpeakingWordIdx(idx);
    void speakWithNeuralVoice(word, { voiceId });
    const t = window.setTimeout(() => setSpeakingWordIdx(null), 650);
    speechTimersRef.current = [t];
  };

  const speakFullSentence = () => {
    speechTimersRef.current.forEach((id) => window.clearTimeout(id));
    const readableText = scrubbedText
      .replace(/\[RESIDENT\]/g, 'resident')
      .replace(/\[NHS-ID\]/g, 'NHS number');
    void speakWithNeuralVoice(readableText, { voiceId });

    const timers: number[] = [];
    tokens.forEach((_, idx) => {
      timers.push(
        window.setTimeout(() => {
          setSpeakingWordIdx(idx);
        }, idx * 340),
      );
    });
    timers.push(
      window.setTimeout(() => {
        setSpeakingWordIdx(null);
      }, tokens.length * 340 + 300),
    );
    speechTimersRef.current = timers;
  };

  const openInStudio = () => {
    const phrase = scrubbedText.trim();
    if (heroViewMode === 'sentence') {
      navigate(
        phrase
          ? `/studio?tab=easyread&sentence=${encodeURIComponent(phrase)}`
          : '/studio?tab=easyread',
      );
      return;
    }
    if (heroViewMode === 'qr') {
      navigate('/studio?tab=hospital-passport');
      return;
    }
    navigate(phrase ? `/studio?sentence=${encodeURIComponent(phrase)}` : '/studio');
  };

  const activeCardSurfaceClass =
    symbolPalette === 'high-contrast'
      ? '!bg-[#FFF04B] !border-black !text-black'
      : '';

  const activeComparison = COGNITIVE_COMPARISONS[comparisonIdx] || COGNITIVE_COMPARISONS[0];
  const selectedQuotePlan = QUOTE_PLANS.find((p) => p.id === quotePlanId) || QUOTE_PLANS[0];
  const todayUk = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <PublicLayout>
      <style>{`
        @keyframes rupamScanLine {
          0% { top: 0%; opacity: 0; }
          14% { opacity: 1; }
          86% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        @keyframes rupamWipeReveal {
          0% { clip-path: inset(0 0 100% 0); }
          100% { clip-path: inset(0 0 0% 0); }
        }
        .rupam-scan-line {
          animation: rupamScanLine 0.62s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .rupam-wipe-reveal {
          animation: rupamWipeReveal 0.62s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div className="spark-landing-body bg-[#F7F7F5] text-slate-900">
        {/* 1. CLEAN 3-CARD SPATIAL STAGE + UNHIGHLIGHTED CLINICAL TILES + SINGLE DOCK */}
        <section
          onKeyDown={(e) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
            if (e.key === 'ArrowLeft') selectScenario(activeCardIndex - 1);
            if (e.key === 'ArrowRight') selectScenario(activeCardIndex + 1);
          }}
          style={{
            backgroundImage: lowArousal
              ? undefined
              : isObsidian
                ? activeStage.obsidianGlow
                : activeStage.daylightGlow,
          }}
          className={`relative overflow-hidden border-b px-4 sm:px-6 pt-8 pb-14 lg:pt-10 lg:pb-16 transition-colors duration-500 ${
            isObsidian
              ? 'border-slate-800 bg-[#07090E] text-white'
              : lowArousal
                ? 'border-slate-200 bg-[#EFECE4] text-slate-950'
                : 'border-slate-300/70 bg-[#EFECE6] text-slate-950'
          }`}
        >
          {/* Multi-Layer Fading Studio Backdrop (Daylight & Obsidian) */}
          {!lowArousal && (
            <>
              {/* Rich Mesh Atmospheric Blooms */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage: isObsidian
                    ? 'radial-gradient(ellipse 56% 48% at 28% 36%, rgba(212, 90, 26, 0.28) 0%, transparent 72%), radial-gradient(ellipse 58% 50% at 74% 52%, rgba(20, 184, 166, 0.22) 0%, transparent 72%), radial-gradient(ellipse 46% 38% at 52% 22%, rgba(99, 102, 241, 0.14) 0%, transparent 70%)'
                    : 'radial-gradient(ellipse 56% 48% at 24% 34%, rgba(212, 90, 26, 0.16) 0%, transparent 72%), radial-gradient(ellipse 58% 50% at 76% 48%, rgba(13, 148, 136, 0.15) 0%, transparent 72%), radial-gradient(ellipse 52% 40% at 50% 18%, rgba(245, 158, 11, 0.12) 0%, transparent 70%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Fading Architectural Grid & Dot Matrix */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage: isObsidian
                    ? 'linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px)'
                    : 'linear-gradient(to right, rgba(15, 23, 42, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.055) 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                  maskImage:
                    'radial-gradient(ellipse 76% 64% at 50% 46%, black 20%, transparent 78%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 76% 64% at 50% 46%, black 20%, transparent 78%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Concentric Studio Halo Rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
              >
                <div
                  className={`h-[500px] w-[500px] sm:h-[680px] sm:w-[680px] rounded-full border ${
                    isObsidian ? 'border-white/[0.08]' : 'border-slate-900/[0.07]'
                  }`}
                />
                <div
                  className={`absolute h-[740px] w-[740px] sm:h-[980px] sm:w-[980px] rounded-full border ${
                    isObsidian ? 'border-white/[0.045]' : 'border-slate-900/[0.045]'
                  }`}
                />
              </div>

              {/* Smooth Bottom Edge Fade */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b ${
                  isObsidian
                    ? 'from-transparent to-[#07090E]'
                    : 'from-transparent to-white'
                }`}
              />
            </>
          )}

          <div className="relative mx-auto max-w-6xl space-y-6">
            <div className="flex flex-col items-center text-center space-y-3 max-w-3xl mx-auto">
              {pointReaderEnabled && (
                <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-1.5 text-slate-900 shadow-2xs">
                  {[
                    { label: 'Write', src: '/symbols/spark-core/ask.svg' },
                    { label: 'Print A4', src: '/symbols/spark-core/choice.webp' },
                    { label: 'Hospital QR', src: '/symbols/spark-core/hospital.webp' },
                    { label: 'Safe Care', src: '/symbols/spark-core/safe.svg' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-1.5 rounded-lg bg-[#F7F7F5] px-2 py-1 border border-slate-200/80"
                    >
                      <SparkSymbol src={item.src} alt="" className="h-4 w-4 shrink-0" />
                      <span className="text-[10px] font-extrabold text-slate-700">{item.label}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-extrabold ${
                    isObsidian
                      ? 'border-teal-400/30 bg-teal-950/70 text-teal-200'
                      : 'border-teal-200 bg-white/90 text-teal-900'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                  <span>NHS AIS 6-Step · CQC 2026 KLOEs · Zero-PII Offline OS</span>
                </span>

                {!lowArousal && (
                  <div
                    className={`inline-flex rounded-full border p-0.5 text-[10px] font-extrabold ${
                      isObsidian
                        ? 'border-white/15 bg-white/10 text-slate-200'
                        : 'border-slate-300/80 bg-white/90 text-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setStageSurface('daylight');
                        triggerScanBeam();
                      }}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                        !isObsidian ? 'bg-slate-950 text-white' : 'hover:text-white'
                      }`}
                    >
                      <Sun className="h-3 w-3" />
                      <span>Daylight</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStageSurface('obsidian');
                        triggerScanBeam();
                      }}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                        isObsidian ? 'bg-[#D45A1A] text-white' : 'hover:text-slate-950'
                      }`}
                    >
                      <Moon className="h-3 w-3" />
                      <span>Obsidian</span>
                    </button>
                  </div>
                )}
              </div>

              <h1
                className={`text-3xl sm:text-5xl lg:text-[3.3rem] font-black tracking-tight leading-[1.05] ${
                  isObsidian ? 'text-white' : 'text-slate-950'
                }`}
              >
                Visual symbols that help{' '}
                <span className="text-[#D45A1A]">everyone understand.</span>
              </h1>

              <div
                className={`inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border p-1.5 shadow-sm backdrop-blur-xl ${
                  isObsidian
                    ? 'border-white/15 bg-white/[0.07]'
                    : 'border-white/95 bg-white/90'
                }`}
              >
                {(
                  [
                    { id: 'sentence', label: 'Symbol-Above-Text', icon: FileText },
                    { id: 'a4', label: 'A4 Care Board', icon: Printer },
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
                      onClick={() => {
                        setHeroViewMode(mode.id);
                        triggerScanBeam();
                      }}
                      className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                        active
                          ? isObsidian
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'bg-slate-950 text-white shadow-xs'
                          : isObsidian
                            ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                            : 'text-slate-600 hover:bg-white hover:text-slate-950'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 text-[#D45A1A]" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setAnatomyOpen((prev) => !prev)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-all ${
                    anatomyOpen
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : isObsidian
                        ? 'border-white/15 bg-white/5 text-slate-200 hover:border-white/40'
                        : 'border-slate-200/90 bg-white text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>{anatomyOpen ? 'Hide X-Ray Pins' : 'X-Ray Anatomy'}</span>
                </button>
              </div>
            </div>

            {/* CLEAN 3-CARD FOCAL STAGE */}
            <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12 [perspective:1400px]">
              <div className="hidden md:flex md:col-span-3 justify-end">
                <button
                  type="button"
                  onClick={() => selectScenario(prevIdx)}
                  aria-label={`Switch to ${leftScenario.title}`}
                  className={`group w-full max-w-[235px] text-left rounded-3xl border p-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop-blur-md ${
                    lowArousal
                      ? ''
                      : '[transform:rotateY(14deg)_scale(0.92)] hover:[transform:rotateY(6deg)_scale(0.97)]'
                  } ${
                    isObsidian
                      ? 'border-white/15 bg-white/[0.07] text-white hover:border-white/35'
                      : 'border-white/95 bg-white/85 text-slate-900 shadow-sm hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[9px] font-extrabold uppercase tracking-wider opacity-70 mb-2.5">
                    <span>{leftScenario.badge}</span>
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-slate-200/90 p-2 mb-2.5">
                    <SparkSymbol src={leftScenario.previewSymbol} alt="" className="h-8 w-8" />
                  </div>
                  <div className="text-xs font-black leading-snug">{leftScenario.title}</div>
                  <p
                    className={`mt-1 text-[10px] leading-snug line-clamp-2 ${
                      isObsidian ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {leftScenario.subtitle}
                  </p>
                </button>
              </div>

              <div className="md:col-span-6 relative">
                <div
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(ellipse at center, ${activeStage.accentHex}33 0%, transparent 72%)`,
                  }}
                  className="pointer-events-none absolute -bottom-5 inset-x-10 h-10 blur-xl"
                />

                <div
                  className={`relative overflow-hidden rounded-[28px] border-2 bg-white p-5 sm:p-6 text-slate-950 transition-all duration-500 ${
                    isObsidian
                      ? 'border-white/20 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)]'
                      : 'border-slate-200/95 shadow-[0_26px_65px_-20px_rgba(15,23,42,0.18)]'
                  }`}
                >
                  {scanPulseKey > 0 && !lowArousal && (
                    <div
                      key={`beam-${scanPulseKey}`}
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${activeStage.accentHex} 50%, transparent 100%)`,
                        boxShadow: `0 -14px 28px 4px ${activeStage.accentHex}44`,
                      }}
                      className="rupam-scan-line pointer-events-none absolute inset-x-0 h-[3px] z-30"
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-900 pb-2.5 mb-4">
                    <div className="flex items-center gap-2">
                      <span
                        style={{ backgroundColor: activeStage.accentHex }}
                        className="h-2.5 w-2.5 rounded-full"
                      />
                      <span className="text-xs font-black uppercase tracking-wider text-slate-950">
                        {activeStage.title}
                      </span>
                    </div>
                    <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-extrabold text-slate-700">
                      Tap any tile to speak
                    </span>
                  </div>

                  <div
                    key={`content-${scanPulseKey}`}
                    className={scanPulseKey > 0 && !lowArousal ? 'rupam-wipe-reveal' : ''}
                  >
                    {heroViewMode === 'sentence' ? (
                      <div
                        aria-live="polite"
                        className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2.5 min-h-[178px] py-1"
                      >
                        {tokens.map((tok, idx) => {
                          const senseKey = `${idx}-${tok.word.toLowerCase()}`;
                          const isSpeaking = speakingWordIdx === idx;
                          return tok.isRedacted ? (
                            <button
                              key={senseKey}
                              type="button"
                              onClick={() => speakSingleWord('Personal detail protected', idx)}
                              className={`inline-flex flex-col items-center rounded-2xl border bg-teal-50 px-3 py-2 text-center transition ${
                                isSpeaking ? 'border-slate-900 bg-teal-100' : 'border-teal-300'
                              }`}
                            >
                              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white">
                                <Lock className="h-5 w-5" />
                              </span>
                              <span className="mt-1.5 text-[11px] font-black tracking-tight text-teal-950">
                                {tok.word === '[NHS-ID]' ? 'NHS ID Scrubbed' : 'Name Scrubbed'}
                              </span>
                            </button>
                          ) : tok.imageSrc ? (
                            <button
                              key={senseKey}
                              type="button"
                              onClick={() => speakSingleWord(tok.word, idx)}
                              className={`inline-flex flex-col items-center rounded-2xl border px-3 py-2 transition-colors cursor-pointer ${activeCardSurfaceClass} ${
                                isSpeaking
                                  ? 'border-slate-900 bg-white shadow-xs'
                                  : 'border-slate-200/90 bg-[#F7F7F5] hover:border-slate-400 hover:bg-white'
                              }`}
                            >
                              <span className="h-11 w-11 flex items-center justify-center">
                                <SparkCompositeSymbol
                                  primarySrc={tok.imageSrc}
                                  alt={tok.label}
                                  secondarySrc={tok.secondarySrc}
                                  secondaryAlt={tok.secondaryLabel}
                                  layout={tok.compositeLayout ?? 'single'}
                                  overlay={tok.overlay ?? 'none'}
                                  theme={symbolPalette}
                                  className="h-full w-full"
                                />
                              </span>
                              <span className="mt-1 text-xs font-black tracking-tight text-slate-950">
                                {tok.word}
                              </span>
                            </button>
                          ) : (
                            <span
                              key={senseKey}
                              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-extrabold transition-colors ${
                                isSpeaking
                                  ? 'border-slate-900 bg-white text-slate-950'
                                  : 'border-slate-200 bg-slate-100/80 text-slate-600'
                              }`}
                            >
                              {tok.word}
                            </span>
                          );
                        })}
                      </div>
                    ) : heroViewMode === 'a4' ? (
                      <div className="grid grid-cols-2 gap-3 min-h-[178px]">
                        {boardTiles.map((tok, idx) => {
                          const isSpeaking = speakingWordIdx === idx;
                          return (
                            <button
                              key={`${tok.word}-${idx}`}
                              type="button"
                              onClick={() =>
                                speakSingleWord(tok.isRedacted ? 'Protected' : tok.word, idx)
                              }
                              className={`border rounded-2xl flex flex-col items-center justify-center p-3 h-24 transition-colors cursor-pointer ${activeCardSurfaceClass} ${
                                tok.isRedacted
                                  ? 'border-teal-300 bg-teal-50'
                                  : isSpeaking
                                    ? 'border-slate-900 bg-white shadow-xs'
                                    : 'border-slate-200 bg-[#F7F7F5] hover:border-slate-400 hover:bg-white'
                              }`}
                            >
                              {tok.isRedacted ? (
                                <span className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-[10px] font-extrabold text-white mb-1">
                                  <Lock className="h-3 w-3" />
                                  <span>PII PROTECTED</span>
                                </span>
                              ) : (
                                <span className="h-11 w-11 mb-1 flex items-center justify-center">
                                  <SparkCompositeSymbol
                                    primarySrc={tok.imageSrc!}
                                    alt={tok.label}
                                    secondarySrc={tok.secondarySrc}
                                    secondaryAlt={tok.secondaryLabel}
                                    layout={tok.compositeLayout ?? 'single'}
                                    overlay={tok.overlay ?? 'none'}
                                    theme={symbolPalette}
                                    className="h-full w-full"
                                  />
                                </span>
                              )}
                              <span className="text-xs font-black text-slate-950 text-center uppercase tracking-tight">
                                {tok.boardLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : heroViewMode === 'lanyard' ? (
                      <div className="grid grid-cols-2 gap-3 min-h-[178px]">
                        {boardTiles.map((tok, idx) => {
                          const isSpeaking = speakingWordIdx === idx;
                          return (
                            <button
                              key={`${tok.word}-${idx}`}
                              type="button"
                              onClick={() =>
                                speakSingleWord(tok.isRedacted ? 'Protected' : tok.word, idx)
                              }
                              className={`relative border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-2.5 pt-5 h-24 transition-colors cursor-pointer ${
                                isSpeaking
                                  ? 'border-slate-900 bg-white'
                                  : 'border-slate-300 bg-[#F7F7F5] hover:border-slate-500 hover:bg-white'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className="absolute top-2 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border border-slate-400 bg-white"
                              />
                              {tok.isRedacted ? (
                                <span className="inline-flex items-center gap-1 rounded bg-teal-700 px-2 py-0.5 text-[10px] font-extrabold text-white mb-1">
                                  <Lock className="h-3 w-3" />
                                  <span>LOCAL REDACT</span>
                                </span>
                              ) : (
                                <span className="h-10 w-10 mb-1 flex items-center justify-center">
                                  <SparkCompositeSymbol
                                    primarySrc={tok.imageSrc!}
                                    alt={tok.label}
                                    secondarySrc={tok.secondarySrc}
                                    secondaryAlt={tok.secondaryLabel}
                                    layout={tok.compositeLayout ?? 'single'}
                                    overlay={tok.overlay ?? 'none'}
                                    theme={symbolPalette}
                                    className="h-full w-full"
                                  />
                                </span>
                              )}
                              <span className="text-[11px] font-black text-slate-950 uppercase tracking-tight">
                                {tok.boardLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-slate-200 bg-[#F7F7F5] p-4 min-h-[178px]">
                        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-2 border-slate-950 bg-white shadow-2xs">
                          <QrCode className="h-14 w-14 text-slate-950" />
                        </div>
                        <div className="space-y-1.5 text-left">
                          <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-2.5 py-0.5 text-[10px] font-extrabold text-teal-950">
                            OFFLINE #v1= FRAGMENT BRIDGE
                          </div>
                          <div className="text-base font-black text-slate-950">
                            Paramedic &amp; A&amp;E Scan-to-Talk Board
                          </div>
                          <p className="text-xs leading-relaxed text-slate-600">
                            Encodes symbol IDs directly inside the local URL hash—zero server
                            upload, zero app install, and instant multilingual voice on arrival.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {anatomyOpen && (
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-slate-200 pt-3.5 text-left">
                      {ANATOMY_CALLOUTS.map((pin) => (
                        <div
                          key={pin.pin}
                          className={`rounded-xl border p-2.5 shadow-2xs ${pin.tone}`}
                        >
                          <div className="text-[9px] font-mono font-black uppercase tracking-wider opacity-80">
                            {pin.pin}
                          </div>
                          <div className="text-xs font-black mt-0.5">{pin.title}</div>
                          <p className="text-[10px] leading-snug mt-0.5 opacity-90">{pin.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 border-t border-slate-200 pt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                    <span>
                      {redactedCount > 0
                        ? `UK GDPR Firewall: ${redactedCount} identifier${
                            redactedCount > 1 ? 's' : ''
                          } scrubbed on-device`
                        : 'CQC Reg 9 · Zero-PII Local Sheet · +3-Month Review Ready'}
                    </span>
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => selectScenario(prevIdx)}
                        aria-label="Previous scenario"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono text-[10px] font-bold text-slate-700">
                        {activeCardIndex + 1} / {STAGE_SCENARIOS.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => selectScenario(nextIdx)}
                        aria-label="Next scenario"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="hidden md:flex md:col-span-3 justify-start">
                <button
                  type="button"
                  onClick={() => selectScenario(nextIdx)}
                  aria-label={`Switch to ${rightScenario.title}`}
                  className={`group w-full max-w-[235px] text-left rounded-3xl border p-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop-blur-md ${
                    lowArousal
                      ? ''
                      : '[transform:rotateY(-14deg)_scale(0.92)] hover:[transform:rotateY(-6deg)_scale(0.97)]'
                  } ${
                    isObsidian
                      ? 'border-white/15 bg-white/[0.07] text-white hover:border-white/35'
                      : 'border-white/95 bg-white/85 text-slate-900 shadow-sm hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[9px] font-extrabold uppercase tracking-wider opacity-70 mb-2.5">
                    <span>{rightScenario.badge}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-slate-200/90 p-2 mb-2.5">
                    <SparkSymbol src={rightScenario.previewSymbol} alt="" className="h-8 w-8" />
                  </div>
                  <div className="text-xs font-black leading-snug">{rightScenario.title}</div>
                  <p
                    className={`mt-1 text-[10px] leading-snug line-clamp-2 ${
                      isObsidian ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {rightScenario.subtitle}
                  </p>
                </button>
              </div>
            </div>

            {/* SINGLE SLEEK FLOATING GLASS DOCK */}
            <div
              className={`relative z-20 mx-auto max-w-3xl rounded-3xl border p-3.5 sm:p-4 shadow-xl backdrop-blur-xl space-y-2.5 transition-colors ${
                isObsidian
                  ? 'border-white/15 bg-slate-950/85 text-white'
                  : 'border-white/95 bg-white/95 text-slate-950'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-[#F7F7F5] px-2 py-0.5 text-[10px] font-extrabold text-slate-800">
                  {(
                    [
                      { id: 'color', label: 'Colour', dotClass: 'bg-[#D45A1A]' },
                      { id: 'mono', label: 'Mono', dotClass: 'bg-slate-900' },
                      {
                        id: 'high-contrast',
                        label: 'High Contrast',
                        dotClass: 'bg-[#FFF04B] border border-black',
                      },
                    ] as const
                  ).map((pal) => (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => {
                        setSymbolPalette(pal.id);
                        triggerScanBeam();
                      }}
                      className={`inline-flex min-h-6 items-center gap-1 rounded-full px-2.5 py-0.5 transition ${
                        symbolPalette === pal.id
                          ? 'bg-white text-slate-950 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${pal.dotClass}`} />
                      <span>{pal.label}</span>
                    </button>
                  ))}
                </div>

                <span
                  className={`text-[11px] font-bold ${
                    isObsidian ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  {words.length <= 8 ? '✓ Good Symbol Content (≤8 words)' : `${words.length} words`}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="hero-live-sentence-input" className="sr-only">
                  Type a sentence to preview live symbols above text
                </label>
                <input
                  id="hero-live-sentence-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type any care note or sentence..."
                  className={`min-h-11 flex-1 rounded-2xl border px-3.5 py-2 text-sm font-semibold focus:border-slate-900 focus:outline-none ${
                    isObsidian
                      ? 'border-white/15 bg-white/10 text-white placeholder:text-slate-400 focus:bg-white/15'
                      : 'border-slate-300 bg-[#F7F7F5] text-slate-950 focus:bg-white'
                  }`}
                />

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 shrink-0">
                  <select
                    aria-label="Choose UK Voice"
                    value={voiceId}
                    onChange={(e) => {
                      const nextId = e.target.value as SparkNeuralVoiceId;
                      setVoiceId(nextId);
                      setSelectedNeuralVoiceId(nextId);
                    }}
                    className={`min-h-11 rounded-2xl border px-2.5 py-2 text-xs font-extrabold ${
                      isObsidian
                        ? 'border-white/15 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    {SPARK_NEURAL_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.shortLabel}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={speakFullSentence}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-extrabold transition ${
                      speakingWordIdx !== null
                        ? 'border-slate-900 bg-slate-100 text-slate-950'
                        : isObsidian
                          ? 'border-white/15 bg-white/10 text-white hover:border-white/40'
                          : 'border-slate-300 bg-white text-slate-900 hover:border-slate-500'
                    }`}
                  >
                    <Volume2 className="h-4 w-4 text-[#D45A1A]" />
                    <span>{speakingWordIdx !== null ? 'Speaking…' : 'Speak'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={openInStudio}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-[#D45A1A] px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-xs hover:bg-[#b84710] transition"
                  >
                    <span>Open in Studio</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE COGNITIVE LOAD COMPARISON */}
        <section className="border-b border-slate-200 bg-white px-6 py-16">
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1">
                  Cognitive Load Reduction · NHS AIS &amp; Easy Read
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  See how dense clinical text becomes calm visual steps
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {COGNITIVE_COMPARISONS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setComparisonIdx(idx);
                      setShowRawNote(false);
                    }}
                    className={`min-h-9 rounded-xl border px-3.5 py-1.5 text-xs font-extrabold transition ${
                      comparisonIdx === idx
                        ? 'border-slate-950 bg-slate-950 text-white'
                        : 'border-slate-200 bg-[#F7F7F5] text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
              <div
                onClick={() => setShowRawNote(true)}
                className={`lg:col-span-5 cursor-pointer rounded-3xl border p-6 sm:p-7 flex flex-col justify-between transition ${
                  showRawNote
                    ? 'border-slate-950 bg-white shadow-md'
                    : 'border-slate-200 bg-[#F7F7F5] hover:bg-white'
                }`}
              >
                <div className="space-y-3">
                  <span className="inline-block rounded-full bg-slate-200/80 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
                    Before · Standard Clinical / Handover Text
                  </span>
                  <p className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 font-medium">
                    &ldquo;{activeComparison.rawNote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 text-xs font-semibold text-slate-500">
                  {activeComparison.metric}
                </div>
              </div>

              <div
                onClick={() => setShowRawNote(false)}
                className={`lg:col-span-7 cursor-pointer rounded-3xl border-2 p-6 sm:p-7 flex flex-col justify-between transition ${
                  !showRawNote
                    ? 'border-slate-900 bg-white shadow-md'
                    : 'border-slate-200 bg-[#F7F7F5] hover:bg-white'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-800">
                      After · Rupam ≤8 Symbols/Line Easy Read
                    </span>
                    <span className="text-[11px] font-bold text-teal-800">
                      ✓ Zero-PII Local Sheet
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {activeComparison.tiles.map((tile) => (
                      <div
                        key={tile.word}
                        className="flex flex-col items-center rounded-2xl border border-slate-200 bg-[#F7F7F5] p-3.5 text-center"
                      >
                        <SparkSymbol src={tile.src} alt="" className="h-11 w-11 mb-1.5" />
                        <span className="text-xs font-black text-slate-950">{tile.word}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
                  <span>4 concrete visual anchors · Instant UK neural voice</span>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-1 font-extrabold text-[#D45A1A] hover:underline"
                  >
                    <span>Explore Signage, Surveys &amp; OEM API →</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. AUTHORING MODES, 4 UK SECTORS & MANAGER QUOTE PDF */}
        <section className="border-b border-slate-200 bg-[#F7F7F5] px-6 py-16">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-3xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                  One Browser Platform · Built for UK Frontline Teams
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  Authoring modes, sector packs, and instant site quotes
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setQuoteModalOpen(true)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#D45A1A] transition"
                >
                  <Printer className="h-4 w-4" />
                  <span>Download Manager Quote (PDF)</span>
                </button>
                <Link
                  to="/pricing"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-900 hover:border-slate-500 transition"
                >
                  <span>UK Plans (£0 – £29/mo)</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#D45A1A]" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-2xs">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
                      <FileText className="h-3.5 w-3.5 text-[#D45A1A]" />
                      <span>Easy Read &amp; Templates</span>
                    </span>
                    <span className="text-[11px] font-bold text-teal-800">≤8 Symbols/Line</span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-950">Rupam Writer</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Type plain English and attach canonical UK symbols above every word with
                    OpenDyslexic typography, calm paper tints, and British neural voice.
                  </p>
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-[#F7F7F5] p-3 text-center">
                    {[
                      { label: 'Ask', src: '/symbols/spark-core/ask.svg' },
                      { label: 'Listen', src: '/symbols/spark-core/listen.svg' },
                      { label: 'Understand', src: '/symbols/spark-core/yes.svg' },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl bg-white p-2 border border-slate-200/80">
                        <SparkSymbol src={s.src} alt="" className="mx-auto h-8 w-8" />
                        <div className="mt-1 text-[10px] font-black text-slate-900">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  to="/studio?tab=easyread"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-[#F7F7F5] px-5 py-3 text-sm font-extrabold text-slate-900 hover:border-slate-500 hover:bg-white transition"
                >
                  <span>Open Rupam Writer</span>
                  <ArrowRight className="h-4 w-4 text-[#D45A1A]" />
                </Link>
              </div>

              <div className="lg:col-span-7 rounded-3xl border border-slate-300 bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
                      <LayoutGrid className="h-3.5 w-3.5 text-[#D45A1A]" />
                      <span>Full Bespoke Resource Editor</span>
                    </span>
                    <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-teal-900">
                      Included in All Plans
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-950">Rupam Studio</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Build custom A4 choice grids, 6-up punch-hole staff lanyards, 5cm Velcro PECS
                    tiles, Hospital Passports with offline QR, and dual-language EAL sheets.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 rounded-2xl border border-slate-200 bg-[#F7F7F5] p-3 text-center">
                    {[
                      { label: 'Wash Hands', src: '/symbols/spark-core/handwashing.webp' },
                      { label: 'Cup of Tea', src: '/symbols/spark-core/cup_of_tea.svg' },
                      { label: 'Medication', src: '/symbols/spark-core/medicine.webp' },
                      { label: 'Quiet Break', src: '/symbols/spark-core/quiet_break.svg' },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl bg-white p-2.5 border border-slate-200/80">
                        <SparkSymbol src={s.src} alt="" className="mx-auto h-9 w-9" />
                        <div className="mt-1 text-[10px] font-black text-slate-900">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  to="/studio"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D45A1A] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#b84710] transition"
                >
                  <span>Launch Rupam Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SECTOR_CARDS.map((sector) => {
                const isPrimary = sector.id === 'care';
                return (
                  <div
                    key={sector.id}
                    className="rounded-3xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5 shadow-2xs"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F7F7F5] border border-slate-200 p-2">
                          <SparkSymbol src={sector.symbolSrc} alt="" className="h-7 w-7" />
                        </div>
                        <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-teal-900">
                          {sector.badge}
                        </span>
                      </div>
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                        {sector.tier}
                      </div>
                      <h3 className="text-lg font-black text-slate-950">{sector.title}</h3>
                      <p className="text-[11px] font-bold text-slate-700">{sector.buyers}</p>
                      <p className="text-xs leading-relaxed text-slate-600">{sector.summary}</p>
                    </div>

                    <Link
                      to={sector.guideTo}
                      className={`inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white transition ${
                        isPrimary
                          ? 'bg-[#D45A1A] hover:bg-[#b84710]'
                          : 'bg-slate-900 hover:bg-slate-800'
                      }`}
                    >
                      <span>{sector.guideLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. GOVERNANCE FAQ ACCORDION + UK EVIDENCE & NON-READER TEST */}
        <section className="px-6 py-16 bg-white">
          <div className="mx-auto max-w-6xl space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A]">
                  Governance &amp; IT Sign-Off
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  Questions from Registered Managers, SENCOs &amp; IG Leads
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Built to pass UK GDPR, NHS AIS, and CQC Regulation 9 reviews without Windows
                  installers or cloud patient storage.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <Link
                    to="/about-symbols#non-reader-test"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 transition"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>10-Second Non-Reader Test</span>
                  </Link>
                  <Link
                    to="/trust"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-[#F7F7F5] px-4 py-2.5 text-xs font-extrabold text-slate-900 hover:border-slate-500 transition"
                  >
                    <Award className="h-4 w-4 text-teal-700" />
                    <span>DPIA &amp; CQC Governance</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-2.5">
                {GOVERNANCE_FAQS.map((faq, fIdx) => {
                  const open = openFaqIndex === fIdx;
                  return (
                    <div
                      key={faq.q}
                      className="rounded-2xl border border-slate-200 bg-[#F7F7F5] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(open ? -1 : fIdx)}
                        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-xs sm:text-sm font-black text-slate-950 hover:bg-white transition"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-slate-600 transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <div className="border-t border-slate-200 bg-white px-5 py-3.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-[#F7F7F5] p-6 sm:p-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div>
                <div className="text-3xl font-black text-slate-950">20%</div>
                <p className="mt-1 text-xs sm:text-sm font-bold text-slate-800">
                  of the UK population experience communication barriers at some point in life.
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Royal College of Speech &amp; Language Therapists
                </p>
              </div>
              <div>
                <div className="text-3xl font-black text-slate-950">1 in 6</div>
                <p className="mt-1 text-xs sm:text-sm font-bold text-slate-800">
                  adults in England (7.1M people) struggle with everyday text and benefit from Easy
                  Read.
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">National Literacy Trust</p>
              </div>
              <div>
                <div className="text-3xl font-black text-slate-950">6 Steps</div>
                <p className="mt-1 text-xs sm:text-sm font-bold text-slate-800">
                  of the NHS Accessible Information Standard require providers to identify, flag,
                  meet, and review needs.
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  NHS England AIS &amp; CQC 2026 Guidance
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* MANAGER QUOTE PDF MODAL + PRINTABLE A4 SHEET */}
      {quoteModalOpen && (
        <div
          className="spark-quote-modal fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
          aria-label="Generate Manager Quote PDF"
          onClick={() => setQuoteModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 text-slate-900 shadow-2xl space-y-5 print:max-w-none print:rounded-none print:border-0 print:shadow-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#D45A1A]">
                  Rupam · UK Official Quote
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-950">
                  Formal Site Licence Quotation
                </h2>
                <p className="text-xs text-slate-500">
                  Date: {todayUk} · Valid for 30 days · care@rupam.co.uk · accounts@rupam.co.uk · ig@rupam.co.uk
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteModalOpen(false)}
                aria-label="Close quote modal"
                className="min-h-11 min-w-11 rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 print:hidden"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:hidden">
              <div>
                <label
                  htmlFor="quote-org-name"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Service / School Name
                </label>
                <input
                  id="quote-org-name"
                  type="text"
                  value={quoteOrgName}
                  onChange={(e) => setQuoteOrgName(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="quote-manager-role"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Prepared For (Role)
                </label>
                <input
                  id="quote-manager-role"
                  type="text"
                  value={quoteManagerRole}
                  onChange={(e) => setQuoteManagerRole(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="quote-plan-select"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Licence Tier
                </label>
                <select
                  id="quote-plan-select"
                  value={quotePlanId}
                  onChange={(e) => setQuotePlanId(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
                >
                  {QUOTE_PLANS.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="quote-po-ref"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Purchase Order Ref (Optional)
                </label>
                <input
                  id="quote-po-ref"
                  type="text"
                  value={quotePoRef}
                  onChange={(e) => setQuotePoRef(e.target.value)}
                  placeholder="e.g. PO-2026-104"
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-300 bg-slate-50 p-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">Prepared For:</span>
                <span className="font-extrabold text-slate-950">
                  {quoteManagerRole || 'Service Manager'} · {quoteOrgName || 'UK Care / School Site'}
                </span>
              </div>
              {quotePoRef.trim() && (
                <div className="flex justify-between">
                  <span className="font-bold text-slate-500">PO Reference:</span>
                  <span className="font-mono font-bold text-slate-900">{quotePoRef.trim()}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">Selected Licence:</span>
                <span className="font-extrabold text-slate-950">{selectedQuotePlan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">Billing Terms:</span>
                <span className="font-semibold text-slate-800">{selectedQuotePlan.billing}</span>
              </div>
              <p className="pt-1 text-slate-600 leading-relaxed">{selectedQuotePlan.includes}</p>
              <div className="border-t border-slate-300 pt-2.5 flex items-center justify-between text-sm">
                <span className="font-black text-slate-950">Total Payable:</span>
                <span className="font-black text-[#D45A1A]">{selectedQuotePlan.priceLabel}</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Tax status: Supplier is not UK VAT-registered (no VAT charged). Zero-PII browser-first
                software; Open Board Format (.obf) data portability included.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 print:hidden">
              <button
                type="button"
                onClick={() => setQuoteModalOpen(false)}
                className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#D45A1A] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#b84710]"
              >
                <Printer className="h-4 w-4" />
                <span>Print / Save Quote PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
};
