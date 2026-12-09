import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  FileText,
  GraduationCap,
  Heart,
  Layers,
  LayoutGrid,
  Moon,
  Printer,
  QrCode,
  Scissors,
  ShieldCheck,
  Sparkles,
  Stethoscope,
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
  label: string;
  imageSrc?: string;
  secondarySrc?: string;
  secondaryLabel?: string;
  compositeLayout?: CompositeLayout;
  overlay?: SymbolOverlay;
  toneClass: string;
  isAbstract: boolean;
  isRedacted?: boolean;
  senses?: { label: string; src: string; pos: string }[];
}

interface SpatialStageCard {
  id: string;
  mode: 'sentence' | 'a4' | 'lanyard' | 'qr';
  watermark: string;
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
]);

/* 7-item symmetric 3D perspective arc (-3, -2, -1, 0, +1, +2, +3) */
const SPATIAL_STAGE_CARDS: SpatialStageCard[] = [
  {
    id: 'disambiguation',
    mode: 'sentence',
    watermark: 'CONTEXT',
    title: 'Context Sense Engine',
    badge: '75.8k Concept Graph',
    subtitle: 'Distinguishes "drink" (verb) from "a drink" (cup) live above every word.',
    phrase: 'I can drink a drink from a can',
    accentHex: '#D45A1A',
    daylightGlow:
      'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(212, 90, 26, 0.16) 0%, rgba(251, 191, 36, 0.08) 42%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 62% 50% at 50% 48%, rgba(227, 108, 43, 0.34) 0%, rgba(180, 83, 9, 0.14) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/drink.webp',
  },
  {
    id: 'handover',
    mode: 'a4',
    watermark: 'CARE A4',
    title: 'Morning Care Board',
    badge: 'CQC 2026 KLOEs',
    subtitle: '1:1 A4 laminated bedroom & kitchen routine with +3-month review footer.',
    phrase: 'Wash hands drink tea',
    accentHex: '#0D9488',
    daylightGlow:
      'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(13, 148, 136, 0.16) 0%, rgba(45, 212, 191, 0.08) 42%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 62% 50% at 50% 48%, rgba(20, 184, 166, 0.32) 0%, rgba(15, 118, 110, 0.14) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/handwashing.webp',
  },
  {
    id: 'hospital',
    mode: 'qr',
    watermark: 'NHS AIS',
    title: 'Hospital Passport + QR',
    badge: 'Offline Scan-to-Talk',
    subtitle: 'Paramedics scan the top-right QR for a 6-tile talker with zero cloud login.',
    phrase: 'Go hospital nurse safe',
    accentHex: '#0284C7',
    daylightGlow:
      'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(2, 132, 199, 0.16) 0%, rgba(56, 189, 248, 0.08) 42%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 62% 50% at 50% 48%, rgba(14, 165, 233, 0.32) 0%, rgba(3, 105, 161, 0.14) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/hospital.webp',
  },
  {
    id: 'pii-scrub',
    mode: 'lanyard',
    watermark: 'ZERO PII',
    title: 'Lanyard & GDPR Scrub',
    badge: 'UK GDPR Firewall',
    subtitle: 'Names & 10-digit NHS numbers are scrubbed locally before 6-up printing.',
    phrase: 'John Smith NHS 485 777 3456 needs quiet break',
    accentHex: '#D97706',
    daylightGlow:
      'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(217, 119, 6, 0.16) 0%, rgba(251, 191, 36, 0.08) 42%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 62% 50% at 50% 48%, rgba(245, 158, 11, 0.30) 0%, rgba(180, 83, 9, 0.14) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/safe.svg',
  },
  {
    id: 'calm-regulation',
    mode: 'a4',
    watermark: 'CALM',
    title: 'Sensory Co-Regulation',
    badge: 'Low-Arousal PBS',
    subtitle: 'Predictable quiet-break prompts that de-escalate overload before crisis.',
    phrase: 'Wait quiet listen help',
    accentHex: '#059669',
    daylightGlow:
      'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(5, 150, 105, 0.16) 0%, rgba(52, 211, 153, 0.08) 42%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 62% 50% at 50% 48%, rgba(16, 185, 129, 0.32) 0%, rgba(4, 120, 87, 0.14) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/calm.svg',
  },
  {
    id: 'easy-read-clinic',
    mode: 'sentence',
    watermark: 'EASY READ',
    title: 'GP & Clinic Easy Read',
    badge: '≤8 Symbols / Line',
    subtitle: 'Plain-English appointment guides with British neural voice read-aloud.',
    phrase: 'Doctor listen and help me',
    accentHex: '#E11D48',
    daylightGlow:
      'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(225, 29, 72, 0.14) 0%, rgba(251, 113, 133, 0.07) 42%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 62% 50% at 50% 48%, rgba(244, 63, 94, 0.32) 0%, rgba(190, 18, 60, 0.14) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/doctor.svg',
  },
  {
    id: 'meal-choice',
    mode: 'lanyard',
    watermark: 'CHOICE',
    title: 'Mealtime & Drink Strip',
    badge: 'Keyring & Mat Ready',
    subtitle: 'High-contrast choice cards so non-speaking adults choose independently.',
    phrase: 'I want eat breakfast water',
    accentHex: '#7C3AED',
    daylightGlow:
      'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(124, 58, 237, 0.14) 0%, rgba(167, 139, 250, 0.07) 42%, rgba(242, 243, 245, 0) 76%)',
    obsidianGlow:
      'radial-gradient(ellipse 62% 50% at 50% 48%, rgba(139, 92, 246, 0.32) 0%, rgba(109, 40, 217, 0.14) 45%, rgba(7, 9, 14, 0) 76%)',
    previewSymbol: '/symbols/spark-core/breakfast.webp',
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

const ANATOMY_CALLOUTS = [
  {
    pin: '01 · Concept Graph',
    title: '75,800-Lemma UK Sense Engine',
    detail: 'Resolves verb vs noun meaning live with Fitzgerald Key grammar borders.',
    tone: 'border-amber-300 bg-amber-50/95 text-amber-950',
  },
  {
    pin: '02 · Local Firewall',
    title: 'Zero-PII Browser Scrubbing',
    detail: 'Resident names & 10-digit NHS numbers redact in RAM before print.',
    tone: 'border-teal-300 bg-teal-50/95 text-teal-950',
  },
  {
    pin: '03 · Print Geometry',
    title: '1:1 Millimetre A4 & Lanyards',
    detail: 'Exact A4 grids, 58×112mm keyring cards & 50mm Velcro PECS tiles.',
    tone: 'border-orange-300 bg-orange-50/95 text-orange-950',
  },
  {
    pin: '04 · Clinical Audit',
    title: 'NHS AIS & +3m Review Stamp',
    detail: 'Offline #v1= fragment QR bridge + CQC Regulation 9 review footer.',
    tone: 'border-sky-300 bg-sky-50/95 text-sky-950',
  },
];

const SCROLL_STORY_CHAPTERS = [
  {
    id: 'chapter-context',
    step: '01 / 04',
    tag: 'Semantic Disambiguation',
    heading: 'Symbols appear above every word—with clinical sense precision.',
    body: 'Instead of crude keyword matching, Rupam analyses sentence grammar in real time—separating actions from objects and letting SaLTs or support workers switch symbol senses in one click.',
    metric: '75.8k UK lemmas · ≤8 symbols/line Easy Read linter',
  },
  {
    id: 'chapter-xray',
    step: '02 / 04',
    tag: 'X-Ray Clinical & DPIA Anatomy',
    heading: 'Four built-in safeguards engineered for locked-down UK care & NHS PCs.',
    body: 'Every printed sheet and digital talker carries automatic PII redaction, Fitzgerald Key colour coding, 1:1 millimetre cut guides, and a +3-month CQC Regulation 9 review stamp.',
    metric: 'Zero Windows installers · Zero cloud PII uploads',
  },
  {
    id: 'chapter-kinetic',
    step: '03 / 04',
    tag: 'Architecture Guarantee',
    heading: 'Zero server storage. 100% offline PWA continuity.',
    body: 'Hospital basements, community outings, and locked-down care home workstations stay completely operational without Wi-Fi or per-seat activation keys—backed by open .obf portability.',
    metric: 'Open Board Format (.obf) · Zero 100-symbol caps',
  },
  {
    id: 'chapter-faq',
    step: '04 / 04',
    tag: 'Governance & Procurement FAQ',
    heading: 'Answers for Registered Managers, SENCOs & IG Leads.',
    body: 'Everything your inspection, safeguarding, and finance teams ask before standardising on Rupam across a care home, school, or NHS ward.',
    metric: 'HMRC-compliant Quote PDF in 10 seconds',
  },
];

const GOVERNANCE_FAQS = [
  {
    q: 'Are resident names or NHS numbers ever uploaded to external servers?',
    a: 'Never. Rupam runs 100% locally in the browser using IndexedDB and volatile screen RAM. Personal identifiers are scrubbed on-device before printing, and QR codes encode compressed symbol IDs inside the URL fragment (#v1=), which browsers never send over HTTP.',
  },
  {
    q: 'How does Rupam support CQC Regulation 9 and NHS AIS Step 6 inspections?',
    a: 'Every A4 board and Hospital Passport automatically stamps prepared-by role, creation date, and a +3-month review due date, paired with 1-click AIS Step 6 CSV audit exports and a printable Manager DPIA Brief.',
  },
  {
    q: 'Do we need IT admin rights or separate licences for Writer, Studio, and Kiosk?',
    a: 'No. Rupam runs immediately in Chrome, Edge, or Safari with zero .exe/.msi installation, and every plan includes Rupam Writer (Easy Read), Rupam Studio (A4 boards, lanyards, signage & PECS), and the offline Touch Talker together.',
  },
  {
    q: 'Are there 100-symbol distribution caps on public leaflets or signage?',
    a: 'Zero caps. Organisations and charities can print and publish unlimited Easy Read guides, venue wayfinding signage, and open .obf boards without paying per-symbol royalties.',
  },
];

const SECTOR_CARDS = [
  {
    id: 'care',
    tier: 'Tier 1 · Primary Focus',
    title: 'Adult Social Care & Supported Living',
    badge: 'CQC 2026 KLOEs',
    buyers: 'For Registered Managers, Service Managers, PBS Leads & Shift Leads',
    summary:
      'Turn Nourish & Datix shift notes into person-centred choice boards, Hospital Grab Sheets, and +3-month review footers on any locked-down work PC.',
    guideLabel: 'Explore Care & CQC Sector',
    guideTo: '/sectors/adult-social-care',
    icon: Building2,
  },
  {
    id: 'schools',
    tier: 'Tier 2 · Schools & SaLT',
    title: 'SEND Schools, Primary & SaLTs',
    badge: 'Instant Activation',
    buyers: 'For SENCOs, Teaching Assistants & Speech and Language Therapists',
    summary:
      'Build Now/Next transition boards, visual timetables, 5-point feelings scales, and 5cm Velcro PECS tiles in seconds — no waiting days for licence codes.',
    guideLabel: 'Explore Schools & SaLT Sector',
    guideTo: '/sectors/send-education',
    icon: GraduationCap,
  },
  {
    id: 'nhs',
    tier: 'Tier 3 · NHS & Public Sector',
    title: 'NHS Clinics, Wards & Councils',
    badge: 'NHS AIS 6-Step',
    buyers: 'For Acute Wards, Outpatient Clinics, Local Authorities & Accessibility Leads',
    summary:
      'One-page Hospital Passports with offline paramedic QR codes, Easy Read tenancy/patient letters, and ward triage boards with zero cloud PII.',
    guideLabel: 'Explore NHS & Health Sector',
    guideTo: '/sectors/nhs-health',
    icon: Stethoscope,
  },
  {
    id: 'families',
    tier: 'Bursary & Community',
    title: 'Families, Charities & Venues',
    badge: '£0 Charity & Home Access',
    buyers: 'For Parents, Unpaid Carers, UK Charities & Public Venues',
    summary:
      'Consistent home morning routines, calm check-in strips, accessible venue signage, and free bursary access for UK charities and families.',
    guideLabel: 'Explore Family & Home Sector',
    guideTo: '/sectors/families-carers',
    icon: Heart,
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

function classifyTone(word: string): string {
  const w = word.toLowerCase();
  if (['i', 'me', 'my', 'you', 'your', 'we', 'us', 'staff', 'carer', 'nurse', 'doctor'].includes(w)) {
    return 'border-amber-400 bg-amber-50 text-amber-950';
  }
  if (
    [
      'want',
      'need',
      'needs',
      'go',
      'wash',
      'eat',
      'drink',
      'help',
      'wait',
      'stop',
      'open',
      'take',
      'listen',
      'can',
    ].includes(w)
  ) {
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

  // 2026 Spatial Stage State
  const [stageSurface, setStageSurface] = useState<'daylight' | 'obsidian'>('daylight');
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [scanPulseKey, setScanPulseKey] = useState<number>(0);
  const [inputText, setInputText] = useState<string>(SPATIAL_STAGE_CARDS[0].phrase);
  const [heroViewMode, setHeroViewMode] = useState<'sentence' | 'a4' | 'lanyard' | 'qr'>('sentence');
  const [symbolPalette, setSymbolPalette] = useState<'color' | 'mono' | 'high-contrast'>('color');
  const [anatomyOpen, setAnatomyOpen] = useState<boolean>(false);
  const [pointReaderEnabled, setPointReaderEnabled] = useState<boolean>(false);
  const [selectedWordSense, setSelectedWordSense] = useState<string | null>(null);
  const [senseOverrides, setSenseOverrides] = useState<Record<string, string>>({});
  const [voiceId, setVoiceId] = useState<SparkNeuralVoiceId>(() => getSelectedNeuralVoiceId());

  // Scroll-Choreographed Sticky Showcase State (video_1.mp4 00:05-00:12)
  const scrollStoryRef = useRef<HTMLElement | null>(null);
  const wheelCooldownRef = useRef<number>(0);
  const [storyChapterIndex, setStoryChapterIndex] = useState<number>(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  // HMRC-compliant Manager Quote PDF modal state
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

  // Scroll-driven choreography observer for the sticky storytelling showcase
  useEffect(() => {
    const onScroll = () => {
      const el = scrollStoryRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progressed = Math.min(1, Math.max(0, -rect.top / scrollable));
      const idx = Math.min(
        SCROLL_STORY_CHAPTERS.length - 1,
        Math.floor(progressed * SCROLL_STORY_CHAPTERS.length),
      );
      setStoryChapterIndex(idx);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const triggerScanBeam = () => {
    if (!lowArousal) {
      setScanPulseKey((prev) => prev + 1);
    }
  };

  const selectSpatialCard = (idx: number) => {
    const total = SPATIAL_STAGE_CARDS.length;
    const normalized = ((idx % total) + total) % total;
    const next = SPATIAL_STAGE_CARDS[normalized];
    setActiveCardIndex(normalized);
    setSelectedWordSense(null);
    setInputText(next.phrase);
    setHeroViewMode(next.mode);
    triggerScanBeam();
  };

  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 18) {
      e.preventDefault();
      const now = Date.now();
      if (now - wheelCooldownRef.current < 260) return;
      wheelCooldownRef.current = now;
      selectSpatialCard(activeCardIndex + (e.deltaX > 0 ? 1 : -1));
    }
  };

  const activeStage = SPATIAL_STAGE_CARDS[activeCardIndex] || SPATIAL_STAGE_CARDS[0];
  const isObsidian = stageSurface === 'obsidian' && !lowArousal;

  // Compute symmetric 7-slot 3D orbit offsets (-3, -2, -1, 0, +1, +2, +3)
  const orbitSlots = useMemo(() => {
    const total = SPATIAL_STAGE_CARDS.length;
    return [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
      const cardIdx = (((activeCardIndex + offset) % total) + total) % total;
      return {
        offset,
        cardIdx,
        card: SPATIAL_STAGE_CARDS[cardIdx],
      };
    });
  }, [activeCardIndex]);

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
    let graphAlternates: { label: string; src: string; pos: string }[] = [];

    if (!isAbstract && !isRedacted) {
      if (senseOverrides[`${index}-${lower}`]) {
        contextualSrc = senseOverrides[`${index}-${lower}`];
      } else if (lower === 'drink' && (prevWord === 'a' || prevWord === 'the')) {
        contextualSrc = '/symbols/spark-core/water.webp';
      } else if (lower === 'can' && (prevWord === 'a' || prevWord === 'the')) {
        contextualSrc = '/symbols/spark-core/cup_of_tea.svg';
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
          graphAlternates = studioMatch.alternates.map((alt) => ({
            label: alt.label,
            src: alt.svgPath,
            pos: alt.pos,
          }));
        }
      }
    }

    const resolvedSrc = contextualSrc
      ? resolvePersonaAssetSrc(contextualSrc, resolvePersonaSymbol)
      : undefined;

    const mergedSenses =
      SENSE_ALTERNATIVES[lower] ||
      (graphAlternates.length > 0 && resolvedSrc
        ? [{ label: clean || rawWord, src: resolvedSrc, pos: 'Primary' }, ...graphAlternates]
        : undefined);

    return {
      word: clean || rawWord,
      label: clean || rawWord,
      imageSrc: resolvedSrc,
      secondarySrc,
      secondaryLabel,
      compositeLayout,
      overlay,
      toneClass: isRedacted
        ? 'border-teal-600 bg-teal-50 text-teal-950'
        : classifyTone(clean || rawWord),
      isAbstract,
      isRedacted,
      senses: mergedSenses,
    };
  });

  const boardTiles = tokens
    .filter((t) => (!t.isAbstract && Boolean(t.imageSrc)) || t.isRedacted)
    .slice(0, 4);

  const speakSentence = () => {
    void speakWithNeuralVoice(scrubbedText, { voiceId });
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
          12% { opacity: 1; }
          88% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        @keyframes rupamWipeReveal {
          0% { clip-path: inset(0 0 100% 0); }
          100% { clip-path: inset(0 0 0% 0); }
        }
        .rupam-scan-line {
          animation: rupamScanLine 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .rupam-wipe-reveal {
          animation: rupamWipeReveal 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div className="spark-landing-body bg-[#F7F7F5] text-slate-900">
        {/* ========================================================================
            1. 2026 SPATIAL STUDIO CONFIGURATOR & 7-CARD 3D PERSPECTIVE ARC
            Combines video_2.mp4 daylight studio horizon + scan-beam wipe + bottom dock
            with video_1.mp4 7-item curved 3D perspective fan & radial spotlight glow
           ======================================================================== */}
        <section
          onWheel={handleStageWheel}
          onKeyDown={(e) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
            if (e.key === 'ArrowLeft') selectSpatialCard(activeCardIndex - 1);
            if (e.key === 'ArrowRight') selectSpatialCard(activeCardIndex + 1);
          }}
          style={{
            backgroundImage: lowArousal
              ? undefined
              : isObsidian
                ? activeStage.obsidianGlow
                : activeStage.daylightGlow,
          }}
          className={`relative overflow-hidden border-b px-4 sm:px-6 pt-6 pb-12 lg:pt-9 lg:pb-14 transition-colors duration-500 ${
            isObsidian
              ? 'border-slate-800 bg-[#07090E] text-white'
              : 'border-slate-200 bg-[#F2F3F5] text-slate-950'
          }`}
        >
          {/* Studio Horizon Floor Plane (video_2.mp4 architectural studio depth) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[38%] border-t transition-colors duration-500 ${
              isObsidian
                ? 'border-white/[0.06] bg-gradient-to-b from-white/[0.02] to-black/60'
                : 'border-slate-300/60 bg-gradient-to-b from-white/50 to-[#E7E9ED]/80'
            }`}
          />

          {/* Giant Architectural Watermark Typography (video_2.mp4 "FIT" / video_1.mp4 kinetic type) */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-x-0 top-20 sm:top-16 flex justify-center overflow-hidden"
          >
            <span
              className={`text-[21vw] lg:text-[15.5rem] font-black tracking-tighter leading-none uppercase whitespace-nowrap transition-colors duration-500 ${
                isObsidian ? 'text-white/[0.055]' : 'text-slate-900/[0.055]'
              }`}
            >
              {activeStage.watermark}
            </span>
          </div>

          <div className="relative mx-auto max-w-7xl space-y-6">
            {/* Top Editorial Title + Frosted Category/Surface Capsule (video_2.mp4 top pill bar) */}
            <div className="flex flex-col items-center text-center space-y-3.5 max-w-3xl mx-auto">
              {pointReaderEnabled && (
                <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-1.5 text-slate-900 shadow-2xs backdrop-blur-md">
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
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-extrabold backdrop-blur-xs ${
                    isObsidian
                      ? 'border-teal-400/30 bg-teal-950/70 text-teal-200'
                      : 'border-teal-200 bg-white/85 text-teal-900'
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
                        : 'border-slate-300/80 bg-white/85 text-slate-700'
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
                      <span>Daylight Studio</span>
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
                      <span>Obsidian Stage</span>
                    </button>
                  </div>
                )}
              </div>

              <h1
                className={`text-3xl sm:text-5xl lg:text-[3.4rem] font-black tracking-tight leading-[1.04] ${
                  isObsidian ? 'text-white' : 'text-slate-950'
                }`}
              >
                Visual symbols that help{' '}
                <span className="text-[#D45A1A]">everyone understand.</span>
              </h1>

              {/* Frosted Glass Output Mode Switcher Pill Capsule */}
              <div
                className={`inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border p-1.5 shadow-sm backdrop-blur-xl ${
                  isObsidian
                    ? 'border-white/15 bg-white/[0.07]'
                    : 'border-white/90 bg-white/80'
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
                      ? 'border-[#D45A1A] bg-[#D45A1A] text-white'
                      : isObsidian
                        ? 'border-white/15 bg-white/5 text-slate-200 hover:border-[#D45A1A]'
                        : 'border-slate-200/90 bg-white/90 text-slate-800 hover:border-[#D45A1A]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>{anatomyOpen ? 'Hide X-Ray Pins' : 'X-Ray Anatomy'}</span>
                </button>
              </div>
            </div>

            {/* ====================================================================
                SYMMETRIC 7-CARD 3D PERSPECTIVE ORBIT STAGE (-3, -2, -1, 0, +1, +2, +3)
               ==================================================================== */}
            <div className="relative flex items-center justify-center py-2 [perspective:1600px]">
              {/* Outer Left Orbit Cards (-3 and -2) on Wide Viewports */}
              <div className="hidden xl:flex items-center gap-3 mr-3 shrink-0">
                {orbitSlots
                  .filter((s) => s.offset === -3 || s.offset === -2)
                  .map(({ offset, cardIdx, card }) => {
                    const isFar = offset === -3;
                    return (
                      <button
                        key={`orbit-${offset}-${card.id}`}
                        type="button"
                        onClick={() => selectSpatialCard(cardIdx)}
                        aria-label={`Orbit to ${card.title}`}
                        className={`group text-left rounded-2xl border p-3.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop-blur-md ${
                          isFar
                            ? 'w-[128px] opacity-45 hover:opacity-85 [transform:rotateY(24deg)_translateY(16px)_scale(0.82)]'
                            : 'w-[152px] opacity-70 hover:opacity-100 [transform:rotateY(18deg)_translateY(8px)_scale(0.9)]'
                        } ${
                          isObsidian
                            ? 'border-white/10 bg-white/[0.05] text-white hover:border-[#D45A1A]'
                            : 'border-white/80 bg-white/65 text-slate-900 shadow-xs hover:bg-white hover:border-[#D45A1A]'
                        }`}
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 border border-slate-200/80 p-1.5 mb-2">
                          <SparkSymbol src={card.previewSymbol} alt="" className="h-7 w-7" />
                        </div>
                        <div className="text-[11px] font-black leading-tight line-clamp-1">
                          {card.title}
                        </div>
                        <div
                          className={`mt-0.5 text-[9px] font-bold truncate ${
                            isObsidian ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          {card.badge}
                        </div>
                      </button>
                    );
                  })}
              </div>

              {/* Inner Left Orbit Card (-1) — Visible on Split-Screen md+ */}
              {(() => {
                const leftSlot = orbitSlots.find((s) => s.offset === -1)!;
                return (
                  <button
                    type="button"
                    onClick={() => selectSpatialCard(leftSlot.cardIdx)}
                    aria-label={`Previous scenario: ${leftSlot.card.title}`}
                    className={`hidden md:flex flex-col justify-between text-left w-[176px] lg:w-[205px] shrink-0 mr-3 lg:mr-4 rounded-3xl border p-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop-blur-md ${
                      lowArousal
                        ? ''
                        : '[transform:rotateY(14deg)_translateY(4px)_scale(0.94)] hover:[transform:rotateY(6deg)_scale(0.98)]'
                    } ${
                      isObsidian
                        ? 'border-white/15 bg-white/[0.07] text-white hover:border-[#D45A1A]'
                        : 'border-white/90 bg-white/80 text-slate-900 shadow-sm hover:bg-white hover:border-[#D45A1A]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-extrabold uppercase tracking-wider opacity-70 mb-2.5">
                      <span>{leftSlot.card.badge}</span>
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-slate-200/90 p-2 mb-2.5">
                      <SparkSymbol src={leftSlot.card.previewSymbol} alt="" className="h-8 w-8" />
                    </div>
                    <div>
                      <div className="text-xs font-black leading-snug">{leftSlot.card.title}</div>
                      <p
                        className={`mt-1 text-[10px] leading-snug line-clamp-2 ${
                          isObsidian ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {leftSlot.card.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })()}

              {/* CENTER FOCAL STAGE ARTEFACT (Slot 0) WITH LUMINOUS SCAN-BEAM WIPE */}
              <div className="relative w-full max-w-[560px] shrink-0 z-10">
                {/* Ambient Floor Reflection Ellipse beneath Central Artefact */}
                <div
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(ellipse at center, ${activeStage.accentHex}44 0%, transparent 72%)`,
                  }}
                  className="pointer-events-none absolute -bottom-5 inset-x-10 h-10 blur-xl"
                />

                <div
                  className={`relative overflow-hidden rounded-[28px] border-2 bg-white p-5 sm:p-7 text-slate-950 transition-all duration-500 ${
                    anatomyOpen
                      ? 'border-[#D45A1A] shadow-[0_28px_70px_-18px_rgba(212,90,26,0.35)] ring-4 ring-[#D45A1A]/15'
                      : isObsidian
                        ? 'border-white/20 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)]'
                        : 'border-slate-200/95 shadow-[0_26px_65px_-20px_rgba(15,23,42,0.18)]'
                  }`}
                >
                  {/* Top-to-Bottom Horizontal Scan-Beam Sweep (video_2.mp4 00:00.5-00:01.8) */}
                  {scanPulseKey > 0 && !lowArousal && (
                    <div
                      key={`beam-${scanPulseKey}`}
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${activeStage.accentHex} 50%, transparent 100%)`,
                        boxShadow: `0 -14px 28px 4px ${activeStage.accentHex}55`,
                      }}
                      className="rupam-scan-line pointer-events-none absolute inset-x-0 h-[3px] z-30"
                    />
                  )}

                  {/* Top Sheet Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-900 pb-3 mb-5">
                    <div className="flex items-center gap-2">
                      <span
                        style={{ backgroundColor: activeStage.accentHex }}
                        className="h-2.5 w-2.5 rounded-full"
                      />
                      <span className="text-xs font-black uppercase tracking-wider text-slate-950">
                        {activeStage.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] font-extrabold text-teal-900">
                        {words.length <= 8 ? '✓ Easy Read ≤8 Words' : `${words.length} Words`}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-slate-400">
                        1:1 A4 READY
                      </span>
                    </div>
                  </div>

                  {/* Wipe-Revealed Interactive Artefact Body */}
                  <div
                    key={`content-${scanPulseKey}`}
                    className={scanPulseKey > 0 && !lowArousal ? 'rupam-wipe-reveal' : ''}
                  >
                    {heroViewMode === 'sentence' ? (
                      <div
                        aria-live="polite"
                        className="flex flex-wrap items-end justify-center gap-x-2.5 gap-y-3.5 min-h-[178px] py-2"
                      >
                        {tokens.map((tok, idx) => {
                          const hasAltSenses = Boolean(tok.senses && tok.senses.length > 1);
                          const senseKey = `${idx}-${tok.word.toLowerCase()}`;
                          return tok.isRedacted ? (
                            <div
                              key={senseKey}
                              className="inline-flex flex-col items-center rounded-2xl border-2 border-teal-500 bg-teal-50 px-3.5 py-2.5 text-center shadow-2xs"
                            >
                              <span className="flex h-12 items-center justify-center text-[10px] font-mono font-black uppercase text-teal-800">
                                PII SCRUBBED
                              </span>
                              <span className="mt-1 text-xs font-mono font-extrabold text-teal-950">
                                {tok.word}
                              </span>
                            </div>
                          ) : tok.imageSrc ? (
                            <button
                              key={senseKey}
                              type="button"
                              onClick={() =>
                                hasAltSenses
                                  ? setSelectedWordSense((prev) =>
                                      prev === senseKey ? null : senseKey,
                                    )
                                  : undefined
                              }
                              className={`inline-flex flex-col items-center rounded-2xl border bg-[#F7F7F5] px-3.5 py-2.5 transition-all ${activeCardSurfaceClass} ${
                                hasAltSenses
                                  ? 'border-amber-400 hover:-translate-y-0.5 hover:border-[#D45A1A] hover:bg-white cursor-pointer shadow-xs'
                                  : 'border-slate-200/90'
                              }`}
                            >
                              <span className="h-12 w-12 flex items-center justify-center">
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
                              <span className="mt-1.5 text-xs font-black tracking-tight text-slate-950">
                                {tok.word}
                              </span>
                              {hasAltSenses && (
                                <span className="mt-0.5 text-[9px] font-extrabold text-[#D45A1A]">
                                  Sense ▾
                                </span>
                              )}
                            </button>
                          ) : (
                            <div
                              key={senseKey}
                              className="inline-flex flex-col items-center justify-end px-1.5 py-2.5"
                            >
                              <span className="h-12 flex items-center text-[10px] font-semibold text-slate-300">
                                ·
                              </span>
                              <span className="mt-1.5 text-xs font-bold text-slate-500">
                                {tok.word}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : heroViewMode === 'a4' ? (
                      <div className="grid grid-cols-2 gap-3.5 min-h-[178px]">
                        {boardTiles.map((tok, idx) => (
                          <div
                            key={`${tok.word}-${idx}`}
                            className={`border-2 rounded-2xl flex flex-col items-center justify-center p-3.5 h-28 shadow-2xs ${tok.toneClass} ${activeCardSurfaceClass}`}
                          >
                            {tok.isRedacted ? (
                              <span className="rounded bg-teal-700 px-2.5 py-1 text-[10px] font-mono font-extrabold text-white mb-1.5">
                                NAME HIDDEN
                              </span>
                            ) : (
                              <span className="h-12 w-12 mb-1.5 flex items-center justify-center">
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
                              {tok.word}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : heroViewMode === 'lanyard' ? (
                      <div className="grid grid-cols-2 gap-3.5 min-h-[178px]">
                        {boardTiles.map((tok, idx) => (
                          <div
                            key={`${tok.word}-${idx}`}
                            className="relative border-2 border-dashed border-slate-400 rounded-2xl bg-[#F7F7F5] flex flex-col items-center justify-center p-3 pt-5 h-28"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute top-2 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full border border-slate-400 bg-white"
                            />
                            {tok.isRedacted ? (
                              <span className="text-[10px] font-mono font-extrabold text-teal-800">
                                {tok.word}
                              </span>
                            ) : (
                              <span className="h-11 w-11 mb-1.5 flex items-center justify-center">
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
                            <span className="text-xs font-black text-slate-950 uppercase tracking-tight">
                              {tok.word}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-slate-200 bg-[#F7F7F5] p-5 min-h-[178px]">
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
                            Encodes symbol IDs directly inside the local URL hash—zero server upload,
                            zero app install, and instant multilingual voice on arrival.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Inline Sense Disambiguation Popover */}
                  {selectedWordSense &&
                    (() => {
                      const dashIdx = selectedWordSense.indexOf('-');
                      const idxStr = selectedWordSense.slice(0, dashIdx);
                      const wKey = selectedWordSense.slice(dashIdx + 1);
                      const matchedTok = tokens[Number(idxStr)];
                      const alts = SENSE_ALTERNATIVES[wKey] || matchedTok?.senses;
                      if (!alts) return null;
                      return (
                        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-left">
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-950 mb-2">
                            Choose Concept Graph meaning for &ldquo;{wKey}&rdquo;:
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
                                  triggerScanBeam();
                                }}
                                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 hover:border-[#D45A1A]"
                              >
                                <SparkSymbol
                                  src={alt.src}
                                  alt=""
                                  theme={symbolPalette}
                                  className="h-6 w-6 shrink-0"
                                />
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

                  {/* X-Ray Clinical & Zero-PII Anatomy Callout Pins */}
                  {anatomyOpen && (
                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-slate-200 pt-4 text-left">
                      {ANATOMY_CALLOUTS.map((pin) => (
                        <div
                          key={pin.pin}
                          className={`rounded-xl border p-3 shadow-2xs ${pin.tone}`}
                        >
                          <div className="text-[10px] font-mono font-black uppercase tracking-wider opacity-80">
                            {pin.pin}
                          </div>
                          <div className="text-xs font-black mt-0.5">{pin.title}</div>
                          <p className="text-[11px] leading-snug mt-0.5 opacity-90">{pin.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Paper Footer Strip with Orbit Step Controls */}
                  <div className="mt-5 border-t border-slate-200 pt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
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
                        onClick={() => selectSpatialCard(activeCardIndex - 1)}
                        aria-label="Previous scenario"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#D45A1A]"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono text-[10px] font-bold text-slate-700">
                        {activeCardIndex + 1} / {SPATIAL_STAGE_CARDS.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => selectSpatialCard(activeCardIndex + 1)}
                        aria-label="Next scenario"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#D45A1A]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Inner Right Orbit Card (+1) — Visible on Split-Screen md+ */}
              {(() => {
                const rightSlot = orbitSlots.find((s) => s.offset === 1)!;
                return (
                  <button
                    type="button"
                    onClick={() => selectSpatialCard(rightSlot.cardIdx)}
                    aria-label={`Next scenario: ${rightSlot.card.title}`}
                    className={`hidden md:flex flex-col justify-between text-left w-[176px] lg:w-[205px] shrink-0 ml-3 lg:ml-4 rounded-3xl border p-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop-blur-md ${
                      lowArousal
                        ? ''
                        : '[transform:rotateY(-14deg)_translateY(4px)_scale(0.94)] hover:[transform:rotateY(-6deg)_scale(0.98)]'
                    } ${
                      isObsidian
                        ? 'border-white/15 bg-white/[0.07] text-white hover:border-[#D45A1A]'
                        : 'border-white/90 bg-white/80 text-slate-900 shadow-sm hover:bg-white hover:border-[#D45A1A]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-extrabold uppercase tracking-wider opacity-70 mb-2.5">
                      <span>{rightSlot.card.badge}</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-slate-200/90 p-2 mb-2.5">
                      <SparkSymbol src={rightSlot.card.previewSymbol} alt="" className="h-8 w-8" />
                    </div>
                    <div>
                      <div className="text-xs font-black leading-snug">{rightSlot.card.title}</div>
                      <p
                        className={`mt-1 text-[10px] leading-snug line-clamp-2 ${
                          isObsidian ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {rightSlot.card.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })()}

              {/* Outer Right Orbit Cards (+2 and +3) on Wide Viewports */}
              <div className="hidden xl:flex items-center gap-3 ml-3 shrink-0">
                {orbitSlots
                  .filter((s) => s.offset === 2 || s.offset === 3)
                  .map(({ offset, cardIdx, card }) => {
                    const isFar = offset === 3;
                    return (
                      <button
                        key={`orbit-${offset}-${card.id}`}
                        type="button"
                        onClick={() => selectSpatialCard(cardIdx)}
                        aria-label={`Orbit to ${card.title}`}
                        className={`group text-left rounded-2xl border p-3.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop-blur-md ${
                          isFar
                            ? 'w-[128px] opacity-45 hover:opacity-85 [transform:rotateY(-24deg)_translateY(16px)_scale(0.82)]'
                            : 'w-[152px] opacity-70 hover:opacity-100 [transform:rotateY(-18deg)_translateY(8px)_scale(0.9)]'
                        } ${
                          isObsidian
                            ? 'border-white/10 bg-white/[0.05] text-white hover:border-[#D45A1A]'
                            : 'border-white/80 bg-white/65 text-slate-900 shadow-xs hover:bg-white hover:border-[#D45A1A]'
                        }`}
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 border border-slate-200/80 p-1.5 mb-2">
                          <SparkSymbol src={card.previewSymbol} alt="" className="h-7 w-7" />
                        </div>
                        <div className="text-[11px] font-black leading-tight line-clamp-1">
                          {card.title}
                        </div>
                        <div
                          className={`mt-0.5 text-[9px] font-bold truncate ${
                            isObsidian ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          {card.badge}
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* ====================================================================
                FLOATING GLASSMORPHIC COMMAND DOCK (video_2.mp4 bottom pill bar)
                Shows active thumbnail, 7 scenario pills, live colour swatches, voice & Studio CTA
               ==================================================================== */}
            <div
              className={`relative z-20 mx-auto max-w-4xl rounded-3xl border p-4 sm:p-5 shadow-xl backdrop-blur-xl space-y-3.5 transition-colors ${
                isObsidian
                  ? 'border-white/15 bg-slate-950/85 text-white'
                  : 'border-white/95 bg-white/92 text-slate-950'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* 7 Scenario Selector Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {SPATIAL_STAGE_CARDS.map((card, idx) => {
                    const active = idx === activeCardIndex;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => selectSpatialCard(idx)}
                        className={`inline-flex min-h-8 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition ${
                          active
                            ? isObsidian
                              ? 'border-white bg-white text-slate-950'
                              : 'border-slate-950 bg-slate-950 text-white'
                            : isObsidian
                              ? 'border-white/10 bg-white/5 text-slate-300 hover:border-[#D45A1A]'
                              : 'border-slate-200 bg-[#F7F7F5] text-slate-700 hover:border-[#D45A1A]'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: card.accentHex }}
                          className="h-2 w-2 rounded-full shrink-0"
                        />
                        <span>{card.title}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Theme Swatch Dots (video_2.mp4 swatch selector) */}
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-[#F7F7F5] px-2.5 py-1 text-[11px] font-extrabold text-slate-800">
                  {(
                    [
                      { id: 'color', label: 'Colour', dotClass: 'bg-[#D45A1A]' },
                      { id: 'mono', label: 'Mono', dotClass: 'bg-slate-900' },
                      { id: 'high-contrast', label: 'High Contrast', dotClass: 'bg-[#FFF04B] border border-black' },
                    ] as const
                  ).map((pal) => (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => {
                        setSymbolPalette(pal.id);
                        triggerScanBeam();
                      }}
                      className={`inline-flex min-h-7 items-center gap-1.5 rounded-lg px-2 py-0.5 transition ${
                        symbolPalette === pal.id
                          ? 'bg-white text-slate-950 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${pal.dotClass}`} />
                      <span>{pal.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Sentence Input + UK Neural Voice + Open in Studio */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <label htmlFor="hero-live-sentence-input" className="sr-only">
                  Type a sentence to preview live symbols above text
                </label>
                <input
                  id="hero-live-sentence-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => {
                    setSelectedWordSense(null);
                    setInputText(e.target.value);
                  }}
                  placeholder="Type any care note or sentence (e.g. I can drink a drink from a can)..."
                  className={`min-h-12 flex-1 rounded-2xl border px-4 py-2.5 text-sm font-semibold focus:border-[#D45A1A] focus:outline-none ${
                    isObsidian
                      ? 'border-white/15 bg-white/10 text-white placeholder:text-slate-400 focus:bg-white/15'
                      : 'border-slate-300 bg-[#F7F7F5] text-slate-950 focus:bg-white'
                  }`}
                />

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                  <select
                    aria-label="Choose UK Voice"
                    value={voiceId}
                    onChange={(e) => {
                      const nextId = e.target.value as SparkNeuralVoiceId;
                      setVoiceId(nextId);
                      setSelectedNeuralVoiceId(nextId);
                    }}
                    className={`min-h-12 rounded-2xl border px-3 py-2 text-xs font-extrabold ${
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
                    onClick={speakSentence}
                    className={`inline-flex min-h-12 items-center gap-1.5 rounded-2xl border px-4 py-2.5 text-xs font-extrabold transition ${
                      isObsidian
                        ? 'border-white/15 bg-white/10 text-white hover:border-[#D45A1A]'
                        : 'border-slate-300 bg-white text-slate-900 hover:border-[#D45A1A]'
                    }`}
                  >
                    <Volume2 className="h-4 w-4 text-[#D45A1A]" />
                    <span>Speak</span>
                  </button>

                  <button
                    type="button"
                    onClick={openInStudio}
                    className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#D45A1A] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-xs hover:bg-[#b84710] transition"
                  >
                    <span>Open in Studio</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================
            2. SCROLL-CHOREOGRAPHED STICKY PRODUCT STORY (video_1.mp4 00:05 – 00:12)
            Glides the Rupam artefact across 4 interactive chapters:
            (1) Semantic Disambiguation -> (2) X-Ray Governance Anatomy ->
            (3) Full-Bleed Kinetic Banner "ZERO PII · OFFLINE" -> (4) UK FAQ Accordion
           ======================================================================== */}
        <section
          ref={scrollStoryRef}
          className="relative border-b border-slate-200 bg-white px-6 py-16 lg:py-24"
        >
          <div className="mx-auto max-w-6xl space-y-10">
            {/* Chapter Stepper Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A]">
                  Interactive Architecture Walkthrough
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  From raw shift note to CQC-ready visual support in four layers
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SCROLL_STORY_CHAPTERS.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setStoryChapterIndex(idx)}
                    className={`min-h-9 rounded-xl border px-3 py-1 text-xs font-extrabold transition ${
                      storyChapterIndex === idx
                        ? 'border-slate-950 bg-slate-950 text-white'
                        : 'border-slate-200 bg-[#F7F7F5] text-slate-700 hover:border-[#D45A1A]'
                    }`}
                  >
                    {ch.step}
                  </button>
                ))}
              </div>
            </div>

            {/* Choreographed Split / Full-Bleed Stage */}
            <div className="relative overflow-hidden rounded-[32px] border border-slate-200 bg-[#F7F7F5] p-6 sm:p-10 shadow-xs">
              {/* Chapter 3 Full-Bleed Kinetic Display Banner ("ZERO PII · OFFLINE" like video_1.mp4 00:10) */}
              {storyChapterIndex === 2 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden bg-teal-950/[0.04]"
                >
                  <span className="text-[14vw] lg:text-[9.5rem] font-black tracking-tighter leading-none text-teal-800/15 uppercase whitespace-nowrap">
                    ZERO PII · OFFLINE
                  </span>
                </div>
              )}

              <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left 6 Cols: Dynamic Chapter Narrative / Interactive FAQ Accordion */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#B84710]">
                    <span>{SCROLL_STORY_CHAPTERS[storyChapterIndex].step}</span>
                    <span>·</span>
                    <span>{SCROLL_STORY_CHAPTERS[storyChapterIndex].tag}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 leading-tight">
                    {SCROLL_STORY_CHAPTERS[storyChapterIndex].heading}
                  </h3>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {SCROLL_STORY_CHAPTERS[storyChapterIndex].body}
                  </p>

                  {storyChapterIndex === 3 ? (
                    /* Interactive UK Governance & Procurement FAQ Accordion (video_1.mp4 00:11.5) */
                    <div className="space-y-2 pt-1">
                      {GOVERNANCE_FAQS.map((faq, fIdx) => {
                        const open = openFaqIndex === fIdx;
                        return (
                          <div
                            key={faq.q}
                            className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                          >
                            <button
                              type="button"
                              onClick={() => setOpenFaqIndex(open ? -1 : fIdx)}
                              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs sm:text-sm font-black text-slate-950 hover:bg-slate-50"
                            >
                              <span>{faq.q}</span>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-[#D45A1A] transition-transform ${
                                  open ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                            {open && (
                              <div className="border-t border-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-600">
                                {faq.a}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-extrabold text-teal-900">
                      ✓ {SCROLL_STORY_CHAPTERS[storyChapterIndex].metric}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {storyChapterIndex < SCROLL_STORY_CHAPTERS.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setStoryChapterIndex((prev) => prev + 1)}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#D45A1A] transition"
                      >
                        <span>Next Layer ({SCROLL_STORY_CHAPTERS[storyChapterIndex + 1].step})</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <Link
                        to="/services"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#D45A1A] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#b84710] transition"
                      >
                        <span>Explore Signage, Surveys &amp; OEM API</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Right 6 Cols: Dynamically Angled & Morphing Rupam Product Artefact */}
                <div className="lg:col-span-6 flex justify-center">
                  <div
                    className={`w-full max-w-[440px] rounded-3xl border-2 bg-white p-6 shadow-xl transition-all duration-500 ${
                      lowArousal
                        ? 'border-slate-300'
                        : storyChapterIndex === 0
                          ? 'border-slate-200 lg:-rotate-3'
                          : storyChapterIndex === 1
                            ? 'border-[#D45A1A] ring-4 ring-[#D45A1A]/15 rotate-0'
                            : storyChapterIndex === 2
                              ? 'border-teal-600 lg:rotate-3 shadow-teal-950/10'
                              : 'border-slate-300 lg:-rotate-2'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2.5 mb-4">
                      <span className="text-xs font-black uppercase tracking-wider text-slate-950">
                        {storyChapterIndex === 0 && 'Easy Read Clinical Note'}
                        {storyChapterIndex === 1 && 'X-Ray DPIA & CQC Inspection Sheet'}
                        {storyChapterIndex === 2 && 'Offline Hospital Passport + QR'}
                        {storyChapterIndex === 3 && 'Site-Wide Governance Summary'}
                      </span>
                      <span className="rounded bg-teal-50 px-2 py-0.5 text-[10px] font-extrabold text-teal-900">
                        {SCROLL_STORY_CHAPTERS[storyChapterIndex].step}
                      </span>
                    </div>

                    {storyChapterIndex === 1 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {ANATOMY_CALLOUTS.map((pin) => (
                          <div key={pin.pin} className={`rounded-xl border p-3 ${pin.tone}`}>
                            <div className="text-[9px] font-mono font-black uppercase">
                              {pin.pin}
                            </div>
                            <div className="text-xs font-black mt-0.5">{pin.title}</div>
                            <p className="text-[10px] leading-snug mt-0.5 opacity-90">
                              {pin.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : storyChapterIndex === 2 ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-4 rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border-2 border-slate-950 bg-white">
                            <QrCode className="h-12 w-12 text-slate-950" />
                          </div>
                          <div className="text-xs space-y-1">
                            <div className="font-black text-slate-950">
                              Zero-Server #v1= URL Fragment
                            </div>
                            <p className="text-[11px] text-slate-700 leading-snug">
                              Paramedics scan offline in ambulances or A&amp;E bays—no cloud account,
                              no patient database, instant multilingual speech.
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          {[
                            { label: 'Hospital', src: '/symbols/spark-core/hospital.webp' },
                            { label: 'Pain / Meds', src: '/symbols/spark-core/medicine.webp' },
                            { label: 'Safe Care', src: '/symbols/spark-core/safe.svg' },
                          ].map((tile) => (
                            <div
                              key={tile.label}
                              className="rounded-xl border border-slate-200 bg-[#F7F7F5] p-2.5"
                            >
                              <SparkSymbol src={tile.src} alt="" className="mx-auto h-9 w-9" />
                              <div className="mt-1 text-[11px] font-black text-slate-950">
                                {tile.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Clinic', src: '/symbols/spark-core/clinic.svg', border: 'border-orange-300 bg-orange-50/60' },
                          { label: 'Quiet Break', src: '/symbols/spark-core/quiet_break.svg', border: 'border-sky-300 bg-sky-50/60' },
                          { label: 'Listen', src: '/symbols/spark-core/listen.svg', border: 'border-emerald-300 bg-emerald-50/60' },
                          { label: 'Safe & Calm', src: '/symbols/spark-core/safe.svg', border: 'border-amber-300 bg-amber-50/60' },
                        ].map((tile) => (
                          <div
                            key={tile.label}
                            className={`flex flex-col items-center rounded-2xl border-2 p-3.5 text-center ${tile.border}`}
                          >
                            <SparkSymbol src={tile.src} alt="" className="h-11 w-11 mb-1.5" />
                            <span className="text-xs font-black text-slate-950">{tile.label}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 border-t border-slate-200 pt-2 flex items-center justify-between text-[10px] font-bold text-slate-500">
                      <span>CQC Reg 9 · +3-Month Review Stamped</span>
                      <span>.obf Portable</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================
            3. AUTHORING MODES & TRANSPARENT UK SITE PLANS
           ======================================================================== */}
        <section className="border-b border-slate-200 bg-[#F7F7F5] px-6 py-16">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="max-w-3xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                Two Authoring Modes · One Browser Platform
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                Symbol-above-text documents and custom A4 boards included together
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                No split licences between online templates, desktop printing, and tablet talkers.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
                    <FileText className="h-3.5 w-3.5 text-[#D45A1A]" />
                    <span>Template-Driven &amp; Easy Read</span>
                  </span>
                  <h3 className="text-2xl font-black text-slate-950">Rupam Writer</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Type plain English and attach canonical UK symbols above every word. Includes
                    ≤8 symbols/line Easy Read linting, Hide-Text checks, and British neural voice
                    read-aloud.
                  </p>
                  <ul className="space-y-2 pt-2 text-xs font-bold text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Automatic symbol-above-text with SaLT sense disambiguation</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>OpenDyslexic typography &amp; calm cream/pastel paper tints</span>
                    </li>
                  </ul>
                </div>

                <Link
                  to="/studio?tab=easyread"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-[#F7F7F5] px-5 py-3 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] hover:bg-white transition"
                >
                  <span>Open Rupam Writer</span>
                  <ArrowRight className="h-4 w-4 text-[#D45A1A]" />
                </Link>
              </div>

              <div className="rounded-3xl border-2 border-[#D45A1A] bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#B84710]">
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span>Full Bespoke Resource Editor</span>
                    </span>
                    <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-teal-900">
                      Most Popular
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-950">Rupam Studio</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Build custom A4 choice grids, 6-up punch-hole staff lanyards, 5cm Velcro PECS
                    tiles, Hospital Passports with offline QR, and dual-language EAL sheets.
                  </p>
                  <ul className="space-y-2 pt-2 text-xs font-bold text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Fitzgerald Key grammar borders &amp; CQC +3-month review stamps</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Portable Open Board Format (.obf) export — zero vendor lock-in</span>
                    </li>
                  </ul>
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

            {/* Compact UK Procurement & Pricing Bar */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                  <FileCheck2 className="h-4 w-4" />
                  <span>Transparent UK Plans · £0 Starter · £8/mo Individual · £29/mo Site</span>
                </span>
                <h3 className="text-xl font-black text-slate-950">
                  Equip an entire care home or school site with zero IT admin tickets
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Download an HMRC-compliant A4 Manager Quote PDF in 10 seconds or compare all UK
                  tiers, charity bursaries, and multi-site trust packs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuoteModalOpen(true)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D45A1A] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#b84710] transition"
                >
                  <Printer className="h-4 w-4" />
                  <span>Download Manager Quote (PDF)</span>
                </button>
                <Link
                  to="/pricing"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-[#F7F7F5] px-5 py-3 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] hover:bg-white transition"
                >
                  <span>Compare All UK Plans</span>
                  <ArrowRight className="h-4 w-4 text-[#D45A1A]" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================
            4. 4 INTENT-ROUTED SECTOR CARDS
           ======================================================================== */}
        <section className="border-b border-slate-200 bg-white px-6 py-16">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="max-w-3xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                Built for UK Frontline Teams &amp; Families
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                Choose your setting for tailored templates &amp; compliance workflows
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SECTOR_CARDS.map((sector) => {
                const Icon = sector.icon;
                const isPrimary = sector.id === 'care';
                return (
                  <div
                    key={sector.id}
                    className={`rounded-3xl border bg-[#F7F7F5] p-6 flex flex-col justify-between space-y-5 shadow-2xs ${
                      isPrimary ? 'border-[#D45A1A] ring-1 ring-[#D45A1A]/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-orange-200 text-[#D45A1A]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-teal-900">
                          {sector.badge}
                        </span>
                      </div>
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#B84710]">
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
                          : 'bg-slate-900 hover:bg-[#D45A1A]'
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

        {/* ========================================================================
            5. QUIET INCLUSION EVIDENCE & NON-READER TEST
           ======================================================================== */}
        <section className="px-6 py-16 bg-[#F7F7F5]">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-2">
                <div className="text-3xl font-black text-slate-950">20%</div>
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  of the UK population experience communication difficulties at some point in their
                  lives.
                </p>
                <p className="text-[11px] text-slate-500">Royal College of Speech &amp; Language Therapists</p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-2">
                <div className="text-3xl font-black text-slate-950">1 in 6</div>
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  adults in England (7.1 million people) struggle with everyday written text and
                  benefit from Easy Read.
                </p>
                <p className="text-[11px] text-slate-500">National Literacy Trust</p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-2">
                <div className="text-3xl font-black text-slate-950">6 Steps</div>
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  of the NHS Accessible Information Standard require providers to identify, record,
                  flag, share, meet, and review needs.
                </p>
                <p className="text-[11px] text-slate-500">NHS England AIS &amp; CQC 2026 Guidance</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D45A1A]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Communication Is About Understanding</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  Experience what it feels like to read without symbol support
                </h2>
                <p className="text-sm text-slate-600">
                  Try our 10-second non-reader empathy check or inspect our Zero-PII DPIA and CQC
                  Regulation 9 governance documentation.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/about-symbols#non-reader-test"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-extrabold text-white hover:bg-[#D45A1A] transition"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Try 10-Second Non-Reader Test</span>
                </Link>
                <Link
                  to="/trust"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-[#F7F7F5] px-5 py-3 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
                >
                  <Award className="h-4 w-4 text-teal-700" />
                  <span>View DPIA &amp; CQC Governance</span>
                </Link>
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
