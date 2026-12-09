import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  FileCheck2,
  FileText,
  GraduationCap,
  Heart,
  Layers,
  LayoutGrid,
  Printer,
  QrCode,
  Scissors,
  ShieldCheck,
  Sparkles,
  Stethoscope,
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
  glowGradient: string;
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

const SPATIAL_STAGE_CARDS: SpatialStageCard[] = [
  {
    id: 'disambiguation',
    mode: 'sentence',
    watermark: 'CONTEXT',
    title: 'Context Sense Engine',
    badge: '75.8k Concept Graph',
    subtitle: 'Distinguishes "drink" (verb) from "a drink" (cup) live above each word.',
    phrase: 'I can drink a drink from a can',
    accentHex: '#D45A1A',
    glowGradient:
      'radial-gradient(circle at 50% 42%, rgba(212, 90, 26, 0.16) 0%, rgba(251, 191, 36, 0.08) 38%, rgba(247, 247, 245, 0) 72%)',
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
    accentHex: '#0F766E',
    glowGradient:
      'radial-gradient(circle at 50% 42%, rgba(15, 118, 110, 0.16) 0%, rgba(45, 212, 191, 0.08) 38%, rgba(247, 247, 245, 0) 72%)',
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
    accentHex: '#0369A1',
    glowGradient:
      'radial-gradient(circle at 50% 42%, rgba(3, 105, 161, 0.16) 0%, rgba(56, 189, 248, 0.08) 38%, rgba(247, 247, 245, 0) 72%)',
    previewSymbol: '/symbols/spark-core/hospital.webp',
  },
  {
    id: 'pii-scrub',
    mode: 'lanyard',
    watermark: 'ZERO PII',
    title: 'Staff Lanyard & GDPR Scrub',
    badge: 'UK GDPR Firewall',
    subtitle: 'Names & 10-digit NHS numbers are scrubbed locally before 6-up printing.',
    phrase: 'John Smith NHS 485 777 3456 needs quiet break',
    accentHex: '#B45309',
    glowGradient:
      'radial-gradient(circle at 50% 42%, rgba(180, 83, 9, 0.15) 0%, rgba(245, 158, 11, 0.08) 38%, rgba(247, 247, 245, 0) 72%)',
    previewSymbol: '/symbols/spark-core/safe.svg',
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
    pin: '01 · Grammar & Sense',
    title: '75.8k Concept Graph',
    detail: 'Resolves verb vs noun context live with Fitzgerald Key colour borders.',
    tone: 'border-amber-300 bg-amber-50/95 text-amber-950',
  },
  {
    pin: '02 · Local Firewall',
    title: 'Zero-PII Browser Scrubbing',
    detail: 'Resident names & 10-digit NHS numbers redacting in RAM before print.',
    tone: 'border-teal-300 bg-teal-50/95 text-teal-950',
  },
  {
    pin: '03 · Print Precision',
    title: '1:1 Millimetre Geometry',
    detail: 'Exact A4 grids, 58×112mm lanyards & 50mm PECS tiles with cut guides.',
    tone: 'border-orange-300 bg-orange-50/95 text-orange-950',
  },
  {
    pin: '04 · Clinical Audit',
    title: 'NHS AIS & +3m Review Stamp',
    detail: 'Offline #v1= fragment QR bridge + CQC Regulation 9 review footer.',
    tone: 'border-sky-300 bg-sky-50/95 text-sky-950',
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

  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [inputText, setInputText] = useState<string>(SPATIAL_STAGE_CARDS[0].phrase);
  const [heroViewMode, setHeroViewMode] = useState<'sentence' | 'a4' | 'lanyard' | 'qr'>('sentence');
  const [symbolPalette, setSymbolPalette] = useState<'color' | 'mono' | 'high-contrast'>('color');
  const [anatomyOpen, setAnatomyOpen] = useState<boolean>(false);
  const [pointReaderEnabled, setPointReaderEnabled] = useState<boolean>(false);
  const [selectedWordSense, setSelectedWordSense] = useState<string | null>(null);
  const [senseOverrides, setSenseOverrides] = useState<Record<string, string>>({});
  const [voiceId, setVoiceId] = useState<SparkNeuralVoiceId>(() => getSelectedNeuralVoiceId());

  // Interactive Cognitive Load Lens (Before vs After Easy Read)
  const [easyReadLensOn, setEasyReadLensOn] = useState<boolean>(true);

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

  const selectSpatialCard = (idx: number) => {
    const normalized = (idx + SPATIAL_STAGE_CARDS.length) % SPATIAL_STAGE_CARDS.length;
    const next = SPATIAL_STAGE_CARDS[normalized];
    setActiveCardIndex(normalized);
    setSelectedWordSense(null);
    setInputText(next.phrase);
    setHeroViewMode(next.mode);
  };

  const activeStage = SPATIAL_STAGE_CARDS[activeCardIndex] || SPATIAL_STAGE_CARDS[0];
  const prevStageIndex =
    (activeCardIndex - 1 + SPATIAL_STAGE_CARDS.length) % SPATIAL_STAGE_CARDS.length;
  const nextStageIndex = (activeCardIndex + 1) % SPATIAL_STAGE_CARDS.length;
  const leftStageCard = SPATIAL_STAGE_CARDS[prevStageIndex];
  const rightStageCard = SPATIAL_STAGE_CARDS[nextStageIndex];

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
      <div className="spark-landing-body bg-[#F7F7F5] text-slate-900">
        {/* 1. 2026 SPATIAL STUDIO HERO — ORBITING SCENARIO STAGE + LIVE SYMBOL-ABOVE-TEXT */}
        <section
          style={{ backgroundImage: lowArousal ? undefined : activeStage.glowGradient }}
          className="relative overflow-hidden border-b border-slate-200 bg-white px-4 sm:px-6 pt-8 pb-12 lg:pt-12 lg:pb-16 transition-all duration-500"
        >
          {/* Giant Editorial Watermark Typography (Daylight Studio Depth) */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-x-0 top-14 flex justify-center overflow-hidden"
          >
            <span className="text-[19vw] lg:text-[15rem] font-black tracking-tighter leading-none text-slate-900/[0.035] uppercase whitespace-nowrap">
              {activeStage.watermark}
            </span>
          </div>

          <div className="relative mx-auto max-w-7xl space-y-7">
            {/* Top Editorial Header + Top Mode Pill Rail */}
            <div className="flex flex-col items-center text-center space-y-4 max-w-3xl mx-auto">
              {pointReaderEnabled && (
                <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-3 py-1.5 shadow-2xs backdrop-blur-md">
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

              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50/90 px-3.5 py-1 text-[11px] font-extrabold text-teal-900 backdrop-blur-xs">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                <span>NHS AIS 6-Step · CQC 2026 KLOEs · Zero-PII Browser Communication OS</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.04] text-slate-950">
                Visual symbols that help{' '}
                <span className="text-[#D45A1A]">everyone understand.</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                Type plain English and watch canonical UK symbols appear directly above every word.
                Switch formats in one click—from Easy Read sheets to 1:1 A4 boards, 6-up lanyards,
                and offline Hospital Passports.
              </p>

              {/* Top Output Format Switcher Pill Bar */}
              <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-slate-200/90 bg-white/90 p-1.5 shadow-xs backdrop-blur-md">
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
                      onClick={() => setHeroViewMode(mode.id)}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                        active
                          ? 'bg-slate-950 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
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
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                    anatomyOpen
                      ? 'border-[#D45A1A] bg-orange-50 text-[#B84710]'
                      : 'border-slate-200 bg-[#F7F7F5] text-slate-800 hover:border-[#D45A1A]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5 text-[#D45A1A]" />
                  <span>{anatomyOpen ? 'Hide X-Ray Pins' : 'X-Ray Clinical Anatomy'}</span>
                </button>
              </div>
            </div>

            {/* 3-COLUMN SPATIAL ORBITING STAGE (Left Flanking Card · Central Focal Canvas · Right Flanking Card) */}
            <div className="grid grid-cols-1 items-center gap-4 lg:gap-5 md:grid-cols-12 [perspective:1400px]">
              {/* Left Flanking Orbit Card (Desktop) */}
              <div className="hidden md:flex md:col-span-3 justify-end">
                <button
                  type="button"
                  onClick={() => selectSpatialCard(prevStageIndex)}
                  aria-label={`Switch to ${leftStageCard.title}`}
                  className={`group w-full max-w-[250px] text-left rounded-3xl border border-slate-200/90 bg-white/80 p-5 shadow-sm backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white hover:border-[#D45A1A] ${
                    lowArousal
                      ? ''
                      : '[transform:rotateY(14deg)_scale(0.9)] hover:[transform:rotateY(6deg)_scale(0.95)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                    <span>{leftStageCard.badge}</span>
                    <ChevronLeft className="h-4 w-4 text-slate-500 group-hover:text-[#D45A1A]" />
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-[#F7F7F5] p-2.5 mb-3">
                    <SparkSymbol src={leftStageCard.previewSymbol} alt="" className="h-9 w-9" />
                  </div>
                  <div className="text-sm font-black text-slate-900 group-hover:text-[#D45A1A] transition">
                    {leftStageCard.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-500 line-clamp-2">
                    {leftStageCard.subtitle}
                  </p>
                </button>
              </div>

              {/* Center Focal Tactile Paper Stage */}
              <div className="md:col-span-6">
                <div
                  className={`relative rounded-[28px] border-2 bg-white p-5 sm:p-7 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.16)] transition-all duration-500 ${
                    anatomyOpen ? 'border-[#D45A1A] ring-4 ring-[#D45A1A]/15' : 'border-slate-200/95'
                  }`}
                >
                  {/* Paper Top Sheet Header */}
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

                  {/* Active Mode Visual Output */}
                  {heroViewMode === 'sentence' ? (
                    <div
                      aria-live="polite"
                      className="flex flex-wrap items-end justify-center gap-x-2.5 gap-y-3.5 min-h-[176px] py-2"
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
                    <div className="grid grid-cols-2 gap-3.5 min-h-[176px]">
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
                    <div className="grid grid-cols-2 gap-3.5 min-h-[176px]">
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
                    <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-slate-200 bg-[#F7F7F5] p-5 min-h-[176px]">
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

                  {/* Inline Sense Disambiguation Drawer */}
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

                  {/* X-Ray Clinical & Zero-PII Anatomy Pins (Reel 1 Choreographed Callouts) */}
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

                  {/* Paper Footer Strip */}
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
                        onClick={() => selectSpatialCard(prevStageIndex)}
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
                        onClick={() => selectSpatialCard(nextStageIndex)}
                        aria-label="Next scenario"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#D45A1A]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Flanking Orbit Card (Desktop) */}
              <div className="hidden md:flex md:col-span-3 justify-start">
                <button
                  type="button"
                  onClick={() => selectSpatialCard(nextStageIndex)}
                  aria-label={`Switch to ${rightStageCard.title}`}
                  className={`group w-full max-w-[250px] text-left rounded-3xl border border-slate-200/90 bg-white/80 p-5 shadow-sm backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white hover:border-[#D45A1A] ${
                    lowArousal
                      ? ''
                      : '[transform:rotateY(-14deg)_scale(0.9)] hover:[transform:rotateY(-6deg)_scale(0.95)]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                    <span>{rightStageCard.badge}</span>
                    <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-[#D45A1A]" />
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-[#F7F7F5] p-2.5 mb-3">
                    <SparkSymbol src={rightStageCard.previewSymbol} alt="" className="h-9 w-9" />
                  </div>
                  <div className="text-sm font-black text-slate-900 group-hover:text-[#D45A1A] transition">
                    {rightStageCard.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-500 line-clamp-2">
                    {rightStageCard.subtitle}
                  </p>
                </button>
              </div>
            </div>

            {/* FLOATING GLASSMORPHIC COMMAND DOCK (Reel 2 Bottom Pill Bar) */}
            <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200/95 bg-white/95 p-4 sm:p-5 shadow-lg backdrop-blur-xl space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {SPATIAL_STAGE_CARDS.map((card, idx) => {
                    const active = idx === activeCardIndex;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => selectSpatialCard(idx)}
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-extrabold transition ${
                          active
                            ? 'border-slate-950 bg-slate-950 text-white'
                            : 'border-slate-200 bg-[#F7F7F5] text-slate-700 hover:border-[#D45A1A]'
                        }`}
                      >
                        <span>{card.title}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex rounded-xl border border-slate-200 bg-[#F7F7F5] p-0.5 text-[11px] font-extrabold">
                  {(
                    [
                      { id: 'color', label: 'Colour' },
                      { id: 'mono', label: 'Mono' },
                      { id: 'high-contrast', label: 'High Contrast' },
                    ] as const
                  ).map((pal) => (
                    <button
                      key={pal.id}
                      type="button"
                      onClick={() => setSymbolPalette(pal.id)}
                      className={`min-h-8 rounded-lg px-2.5 py-1 transition ${
                        symbolPalette === pal.id
                          ? 'bg-white text-slate-950 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {pal.label}
                    </button>
                  ))}
                </div>
              </div>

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
                  className="min-h-12 flex-1 rounded-2xl border border-slate-300 bg-[#F7F7F5] px-4 py-2.5 text-sm font-semibold text-slate-950 focus:border-[#D45A1A] focus:bg-white focus:outline-none"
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
                    className="min-h-12 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-800"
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
                    className="inline-flex min-h-12 items-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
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

        {/* 2. INTERACTIVE COGNITIVE LOAD LENS (BEFORE VS AFTER SYMBOLISATION) */}
        <section className="border-b border-slate-200 bg-[#F7F7F5] px-6 py-16">
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                  Cognitive Load Reduction · NHS AIS &amp; Easy Read
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  See how Rupam transforms dense handover notes into calm visual steps
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setEasyReadLensOn((prev) => !prev)}
                className="inline-flex min-h-11 items-center gap-2 self-start md:self-auto rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-900 shadow-2xs hover:border-[#D45A1A] transition"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#D45A1A]" />
                <span>
                  {easyReadLensOn
                    ? 'Viewing: Rupam Easy Read Output (Click for Raw Text)'
                    : 'Viewing: Raw Clinical Note (Click for Rupam Output)'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
              {/* Raw Input Card */}
              <div
                className={`lg:col-span-5 rounded-3xl border p-6 sm:p-7 flex flex-col justify-between transition ${
                  !easyReadLensOn
                    ? 'border-slate-900 bg-white shadow-sm'
                    : 'border-slate-200 bg-white/70 opacity-85'
                }`}
              >
                <div className="space-y-3">
                  <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                    Before · Standard Handover / Clinic Letter
                  </span>
                  <p className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 font-medium">
                    &ldquo;Service user R.A. experiences heightened auditory sensitivity prior to
                    outpatient clinical observations; please offer a quiet sensory break and check
                    understanding before proceeding.&rdquo;
                  </p>
                </div>
                <div className="pt-4 text-xs font-semibold text-slate-500">
                  24 words · Multi-clause passive phrasing · High working-memory demand
                </div>
              </div>

              {/* Transformed Rupam Output Card */}
              <div
                className={`lg:col-span-7 rounded-3xl border-2 p-6 sm:p-7 flex flex-col justify-between transition ${
                  easyReadLensOn
                    ? 'border-[#D45A1A] bg-white shadow-md'
                    : 'border-slate-200 bg-white/80 opacity-80'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block rounded-full bg-orange-50 border border-orange-200 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#B84710]">
                      After · Rupam ≤8 Symbols/Line Easy Read
                    </span>
                    <span className="text-[11px] font-bold text-teal-800">
                      ✓ Verified Good Symbol Content
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { word: 'Clinic', src: '/symbols/spark-core/clinic.svg' },
                      { word: 'Quiet break', src: '/symbols/spark-core/quiet_break.svg' },
                      { word: 'Listen', src: '/symbols/spark-core/listen.svg' },
                      { word: 'Safe & calm', src: '/symbols/spark-core/safe.svg' },
                    ].map((item) => (
                      <div
                        key={item.word}
                        className="flex flex-col items-center rounded-2xl border border-slate-200 bg-[#F7F7F5] p-3 text-center"
                      >
                        <SparkSymbol src={item.src} alt="" className="h-11 w-11 mb-1.5" />
                        <span className="text-xs font-black text-slate-950">{item.word}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
                  <span>4 concrete visual anchors · Zero jargon · Instant UK voice read-aloud</span>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-1 font-extrabold text-[#D45A1A] hover:underline"
                  >
                    <span>Explore 4-Tier Document &amp; Signage Tools →</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. AUTHORING MODES & TRANSPARENT UK SITE PLANS */}
        <section className="border-b border-slate-200 bg-white px-6 py-16">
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
              <div className="rounded-3xl border border-slate-200 bg-[#F7F7F5] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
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
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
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
            <div className="rounded-3xl border border-slate-200 bg-[#F7F7F5] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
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
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
                >
                  <span>Compare All UK Plans</span>
                  <ArrowRight className="h-4 w-4 text-[#D45A1A]" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4. 4 INTENT-ROUTED SECTOR CARDS */}
        <section className="border-b border-slate-200 bg-[#F7F7F5] px-6 py-16">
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
                    className={`rounded-3xl border bg-white p-6 flex flex-col justify-between space-y-5 shadow-2xs ${
                      isPrimary ? 'border-[#D45A1A] ring-1 ring-[#D45A1A]/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 border border-orange-200 text-[#D45A1A]">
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

        {/* 5. QUIET INCLUSION EVIDENCE & NON-READER TEST */}
        <section className="px-6 py-16 bg-white">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-3xl border border-slate-200 bg-[#F7F7F5] p-6 space-y-2">
                <div className="text-3xl font-black text-slate-950">20%</div>
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  of the UK population experience communication difficulties at some point in their
                  lives.
                </p>
                <p className="text-[11px] text-slate-500">Royal College of Speech &amp; Language Therapists</p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-[#F7F7F5] p-6 space-y-2">
                <div className="text-3xl font-black text-slate-950">1 in 6</div>
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  adults in England (7.1 million people) struggle with everyday written text and
                  benefit from Easy Read.
                </p>
                <p className="text-[11px] text-slate-500">National Literacy Trust</p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-[#F7F7F5] p-6 space-y-2">
                <div className="text-3xl font-black text-slate-950">6 Steps</div>
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  of the NHS Accessible Information Standard require providers to identify, record,
                  flag, share, meet, and review needs.
                </p>
                <p className="text-[11px] text-slate-500">NHS England AIS &amp; CQC 2026 Guidance</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-[#F7F7F5] p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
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
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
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
