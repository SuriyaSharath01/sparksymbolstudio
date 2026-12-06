import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  GraduationCap,
  Heart,
  LayoutGrid,
  Play,
  Printer,
  QrCode,
  Scissors,
  ShieldCheck,
  Sparkles,
  Square,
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
    id: 'disambiguation',
    title: 'Context Sense Test',
    badge: 'Smart Meaning',
    phrase: 'I can drink a drink from a can',
  },
  {
    id: 'handover',
    title: 'Morning Routine',
    badge: 'Care Home',
    phrase: 'Wash hands drink tea',
  },
  {
    id: 'hospital',
    title: 'Hospital Visit',
    badge: 'NHS AIS',
    phrase: 'Go hospital nurse safe',
  },
  {
    id: 'pii-scrub',
    title: 'Privacy Scrub Test',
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

const BUILD_WALKTHROUGH_STEPS = [
  {
    step: 1,
    time: '0–2s',
    title: 'Type or paste plain English',
    detail: 'Staff write everyday care notes or routines — resident names are scrubbed locally.',
    caption: '“Morning check-in: wash hands, drink water, quiet break.”',
  },
  {
    step: 2,
    time: '2–4s',
    title: 'Consistent UK symbols appear',
    detail: 'Context-aware symbols and Fitzgerald Key grammar borders map automatically.',
    caption: '4 canonical tiles arranged on a calm A4 grid',
  },
  {
    step: 3,
    time: '4–6s',
    title: 'Review date & QR added',
    detail: 'NHS AIS 6-Step review footer and offline Scan-to-Talk QR stamp into place.',
    caption: 'CQC 2026 KLOE ready · +3-month review date stamped',
  },
  {
    step: 4,
    time: '6–8s',
    title: 'Print A4, lanyards, or speak aloud',
    detail: 'Export 1:1 A4 wall sheets, 6-up pocket lanyards, or open on any ward tablet.',
    caption: 'Ready to print & laminate in under 60 seconds',
  },
];

const PRODUCT_COMPARISON_ROWS = [
  {
    feature: 'Symbols appear as you type (context-aware)',
    free: true,
    individual: true,
    site: true,
  },
  {
    feature: 'Colour, Mono, High-Contrast & skin-tone options',
    free: true,
    individual: true,
    site: true,
  },
  {
    feature: 'Editable UK care, NHS & classroom templates',
    free: 'Starter packs',
    individual: 'Full library',
    site: 'Full library + shared',
  },
  {
    feature: 'Custom A4 grids, 6-up lanyards & 5cm PECS tiles',
    free: 'Up to 3 boards',
    individual: 'Unlimited',
    site: 'Unlimited',
  },
  {
    feature: 'Hospital Passport + offline Scan-to-Talk QR',
    free: true,
    individual: true,
    site: true,
  },
  {
    feature: 'Dual-language EAL print & UK neural voices',
    free: 'Standard voice',
    individual: 'All UK voices + EAL',
    site: 'All UK voices + EAL',
  },
  {
    feature: 'CQC 3-month review footer & manager quote PDF',
    free: false,
    individual: false,
    site: true,
  },
  {
    feature: 'Zero 100-symbol distribution caps & .obf export',
    free: true,
    individual: true,
    site: true,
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
    launchLabel: 'Open Care Routine Board',
    launchTo: '/studio?sentence=Wash%20hands%20drink%20tea',
    guideLabel: 'Care & CQC Sector Guide',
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
    launchLabel: 'Open Visual Timetable',
    launchTo: '/studio?sentence=Wait%20quiet%20listen%20help',
    guideLabel: 'Schools & SaLT Guide',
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
    launchLabel: 'Open Hospital Passport',
    launchTo: '/studio?tab=hospital-passport',
    guideLabel: 'NHS & Health Guide',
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
    launchLabel: 'Open Calm Check-In',
    launchTo: '/calm',
    guideLabel: 'Charities & Bursaries',
    guideTo: '/charities',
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
      'Unlimited Spark Online + Spark Studio + Kiosk Talker, CQC 3-month review stamps, Hospital Passport QR, zero 100-symbol distribution caps.',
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
  const location = useLocation();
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
  const [inputText, setInputText] = useState<string>(PRESET_BOARDS[0].phrase);
  const [heroViewMode, setHeroViewMode] = useState<'a4' | 'writer' | 'lanyard' | 'qr'>('a4');
  const [symbolPalette, setSymbolPalette] = useState<'color' | 'mono' | 'high-contrast'>('color');
  const [pointReaderEnabled, setPointReaderEnabled] = useState<boolean>(false);
  const [selectedWordSense, setSelectedWordSense] = useState<string | null>(null);
  const [senseOverrides, setSenseOverrides] = useState<Record<string, string>>({});
  const [voiceId, setVoiceId] = useState<SparkNeuralVoiceId>(() => getSelectedNeuralVoiceId());

  // Opt-in 8-second build walkthrough (off by default for sensory safety)
  const [walkthroughPlaying, setWalkthroughPlaying] = useState<boolean>(false);
  const [walkthroughStep, setWalkthroughStep] = useState<number>(0);

  // HMRC-compliant Manager Quote PDF modal state
  const [quoteModalOpen, setQuoteModalOpen] = useState<boolean>(false);
  const [quoteOrgName, setQuoteOrgName] = useState<string>('Meadowview Care Home');
  const [quoteManagerRole, setQuoteManagerRole] = useState<string>('Registered Manager');
  const [quotePoRef, setQuotePoRef] = useState<string>('');
  const [quotePlanId, setQuotePlanId] = useState<string>(QUOTE_PLANS[0].id);

  useEffect(() => {
    if (location.hash === '#products') {
      const el = document.getElementById('products');
      if (el) {
        el.scrollIntoView({ behavior: lowArousal ? 'auto' : 'smooth' });
      }
    }
  }, [location.hash, lowArousal]);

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
    if (!walkthroughPlaying) return;
    const timer = window.setInterval(() => {
      setWalkthroughStep((prev) => {
        if (prev >= BUILD_WALKTHROUGH_STEPS.length - 1) {
          setWalkthroughPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [walkthroughPlaying]);

  const { cleaned: scrubbedText, redactedCount } = scrubPreviewText(inputText);

  const matchedPreset = PRESET_BOARDS.find(
    (p) => p.phrase.toLowerCase() === inputText.trim().toLowerCase(),
  );
  const previewBoardTitle = matchedPreset ? matchedPreset.title : 'Visual Support Board';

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
        {/* 1. PAPER-FIRST SPLIT HERO */}
        <section className="border-b border-slate-200 bg-white px-6 py-12 lg:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              {/* Left 5 Cols: Plain-English Outcome + Dual CTAs + Single-Line Trust Strip */}
              <div className="lg:col-span-5 space-y-6">
                {pointReaderEnabled && (
                  <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                    {[
                      { label: 'Write', src: '/symbols/spark-core/ask.svg' },
                      { label: 'Print A4', src: '/symbols/spark-core/choice.webp' },
                      { label: 'Hospital QR', src: '/symbols/spark-core/hospital.webp' },
                      { label: 'Safe Care', src: '/symbols/spark-core/safe.svg' },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 border border-slate-200/80"
                      >
                        <SparkSymbol
                          src={item.src}
                          alt=""
                          className="h-5 w-5 shrink-0"
                        />
                        <span className="text-[10px] font-extrabold text-slate-700">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.08] text-slate-900">
                  Simple symbol tools that help{' '}
                  <span className="text-[#D45A1A]">everyone understand.</span>
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                  Create clear, print-ready symbol boards, Easy Read guides, and visual aids in
                  minutes. Built for UK care homes, NHS teams, schools, and families. No IT
                  installs required.
                </p>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={openInStudio}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D45A1A] px-6 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#b84710]"
                  >
                    <span>Try Spark Free</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href="#products"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-extrabold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
                  >
                    <span>Explore Products</span>
                  </a>
                </div>

                {/* Single-line quiet Dec 2026 compliance strip */}
                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                  <span>
                    NHS AIS 6-Step Ready · CQC 2026 KLOE Aligned · Zero-PII Offline · Open .obf
                    Standard
                  </span>
                </div>

                <ul className="space-y-2.5 border-t border-slate-200 pt-5 text-xs font-bold text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>
                      Runs in any browser — works offline on locked-down NHS, school &amp; care PCs
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>
                      100% private on-device — names &amp; NHS numbers scrubbed locally before
                      printing
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                    <span>
                      One unified platform — zero 100-symbol distribution caps or per-seat lock-in
                    </span>
                  </li>
                </ul>
              </div>

              {/* Right 7 Cols: Flat, Print-Accurate A4 Paper Stage + Opt-in 8s Build Walkthrough */}
              <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-[#F7F7F5] p-5 sm:p-6 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
                    {(
                      [
                        { id: 'a4', label: 'A4 Care Board', icon: Printer },
                        { id: 'writer', label: 'Easy Read Sheet', icon: FileText },
                        { id: 'lanyard', label: '6-Up Lanyard', icon: Scissors },
                        { id: 'qr', label: 'Hospital QR', icon: QrCode },
                      ] as const
                    ).map((mode) => {
                      const Icon = mode.icon;
                      const active = !walkthroughPlaying && heroViewMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => {
                            setWalkthroughPlaying(false);
                            setHeroViewMode(mode.id);
                          }}
                          className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${
                            active
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:text-slate-950'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 text-[#D45A1A]" />
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setWalkthroughStep(0);
                      setWalkthroughPlaying((prev) => !prev);
                    }}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                      walkthroughPlaying
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-[#D45A1A]'
                    }`}
                  >
                    {walkthroughPlaying ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>Stop Demo</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 text-[#D45A1A] fill-current" />
                        <span>Watch 8s Build</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Tactile Paper Canvas */}
                <div className="rounded-2xl border border-slate-200 bg-[#ECECE6] p-4 sm:p-6 flex flex-col items-center justify-center min-h-[300px]">
                  {walkthroughPlaying ? (
                    <div className="bg-white w-full max-w-[460px] shadow-md border border-slate-300 rounded-md p-5 text-slate-900 space-y-4">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                          8-Second Build Walkthrough · Step {walkthroughStep + 1} of 4
                        </span>
                        <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-extrabold text-[#B84710]">
                          {BUILD_WALKTHROUGH_STEPS[walkthroughStep].time}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5">
                        {BUILD_WALKTHROUGH_STEPS.map((s, i) => (
                          <button
                            key={s.step}
                            type="button"
                            onClick={() => setWalkthroughStep(i)}
                            className={`h-2 rounded-full transition ${
                              i <= walkthroughStep ? 'bg-[#D45A1A]' : 'bg-slate-200'
                            }`}
                            aria-label={`Jump to step ${s.step}`}
                          />
                        ))}
                      </div>

                      <div className="space-y-1">
                        <h2 className="text-base font-black text-slate-950">
                          {BUILD_WALKTHROUGH_STEPS[walkthroughStep].title}
                        </h2>
                        <p className="text-xs text-slate-600">
                          {BUILD_WALKTHROUGH_STEPS[walkthroughStep].detail}
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 pt-1">
                        {[
                          { label: 'Wash Hands', src: '/symbols/spark-core/handwashing.webp' },
                          { label: 'Drink Water', src: '/symbols/spark-core/water.webp' },
                          { label: 'Quiet Break', src: '/symbols/spark-core/quiet_break.svg' },
                        ].map((tile) => (
                          <div
                            key={tile.label}
                            className="flex flex-col items-center rounded-xl border-2 border-emerald-500/50 bg-emerald-50/40 p-2.5 text-center"
                          >
                            <SparkSymbol
                              src={tile.src}
                              alt=""
                              className="h-10 w-10 mb-1"
                            />
                            <span className="text-[11px] font-extrabold text-slate-900">
                              {tile.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="border-t border-slate-200 pt-2 flex items-center justify-between text-[10px] font-bold text-slate-500">
                        <span>{BUILD_WALKTHROUGH_STEPS[walkthroughStep].caption}</span>
                        <span>Review: +3 Months</span>
                      </div>
                    </div>
                  ) : heroViewMode === 'a4' ? (
                    <div className="bg-white w-full max-w-[430px] shadow-md border border-slate-300 rounded-md p-5 text-slate-900">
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
                            className={`border-2 rounded-xl flex flex-col items-center justify-center p-3 h-24 ${tok.toneClass} ${activeCardSurfaceClass}`}
                          >
                            {tok.isRedacted ? (
                              <span className="rounded bg-teal-700 px-2 py-1 text-[10px] font-mono font-extrabold text-white mb-1.5">
                                NAME HIDDEN
                              </span>
                            ) : (
                              <span className="h-10 w-10 mb-1.5 flex items-center justify-center">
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
                          Easy Read A4 Sheet
                        </span>
                        <span className="rounded bg-teal-50 px-2 py-0.5 text-[9px] font-extrabold text-teal-800 border border-teal-200">
                          {words.length <= 8 ? '✓ Easy Read Length' : 'Short Lines Recommended'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-end gap-x-2 gap-y-3 min-h-[145px] py-2">
                        {tokens.map((tok, idx) => {
                          const senseKey = `${idx}-${tok.word.toLowerCase()}`;
                          return tok.isRedacted ? (
                            <span
                              key={senseKey}
                              className="inline-flex items-center rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-2 text-xs font-mono font-extrabold text-teal-900"
                            >
                              {tok.word}
                            </span>
                          ) : tok.imageSrc ? (
                            <div
                              key={senseKey}
                              className={`inline-flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 ${activeCardSurfaceClass}`}
                            >
                              <span className="h-9 w-9 flex items-center justify-center">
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
                              <span className="mt-1 text-xs font-extrabold text-slate-900">
                                {tok.word}
                              </span>
                            </div>
                          ) : (
                            <span key={senseKey} className="pb-2 text-xs font-bold text-slate-500">
                              {tok.word}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ) : heroViewMode === 'lanyard' ? (
                    <div className="bg-white w-full max-w-[430px] shadow-md border border-slate-300 rounded-md p-4 text-slate-900">
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">
                        <span>6-Up Staff Lanyard Cards (58×112mm)</span>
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
                            {tok.isRedacted ? (
                              <span className="text-[10px] font-mono font-extrabold text-teal-800">
                                {tok.word}
                              </span>
                            ) : (
                              <span className="h-10 w-10 mb-1.5 flex items-center justify-center">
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
                            <span className="text-[11px] font-extrabold text-slate-900 uppercase tracking-tight">
                              {tok.word}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white w-full max-w-[430px] shadow-md border border-slate-300 rounded-md p-5 text-slate-900">
                      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-3">
                        <span className="font-black text-slate-900 uppercase text-xs tracking-wider">
                          Hospital Passport + Offline QR
                        </span>
                        <span className="rounded bg-teal-50 px-2 py-0.5 text-[10px] font-extrabold text-teal-800">
                          NO LOGIN NEEDED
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
                            Phrase: &ldquo;{scrubbedText}&rdquo;
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 font-medium">
                    {redactedCount > 0
                      ? `Privacy check: ${redactedCount} personal identifier${
                          redactedCount > 1 ? 's' : ''
                        } hidden automatically.`
                      : 'Print-accurate 1:1 A4 & lanyard geometry — ready for any standard office printer.'}
                  </span>
                  <button
                    type="button"
                    onClick={openInStudio}
                    className="inline-flex items-center gap-1 font-extrabold text-[#D45A1A] hover:underline"
                  >
                    <span>Edit &amp; Print This Sheet</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. WIDGIT-STYLE "TYPE & WATCH SYMBOLS APPEAR" INTERACTIVE STRIP */}
        <section className="border-b border-slate-200 bg-[#F7F7F5] px-6 py-14">
          <div className="mx-auto max-w-6xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1">
                  Try It Live in Your Browser
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  Type a sentence and watch symbols appear
                </h2>
                <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                  Spark understands context automatically — distinguishing <em>&ldquo;drink&rdquo;</em>{' '}
                  (an action) from <em>&ldquo;a drink&rdquo;</em> (a cup), and hiding names or NHS
                  numbers before you print.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-extrabold">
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
                      className={`min-h-10 rounded-lg px-3 py-1.5 transition ${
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
                  aria-label="Choose UK Voice"
                  value={voiceId}
                  onChange={(e) => {
                    const nextId = e.target.value as SparkNeuralVoiceId;
                    setVoiceId(nextId);
                    setSelectedNeuralVoiceId(nextId);
                  }}
                  className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold text-slate-800"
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
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-[#D45A1A] transition"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Read Aloud</span>
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-2xs space-y-5">
              {/* Preset pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mr-1">
                  Try an example:
                </span>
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
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#D45A1A] hover:bg-white'
                      }`}
                    >
                      <span>{preset.title}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] uppercase ${
                          active
                            ? 'bg-white/15 text-amber-300'
                            : 'bg-white text-slate-500 border border-slate-200'
                        }`}
                      >
                        {preset.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Input + Open in Studio */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <label htmlFor="live-symbol-input" className="sr-only">
                  Type a sentence to preview symbols
                </label>
                <input
                  id="live-symbol-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => {
                    setSelectedWordSense(null);
                    setInputText(e.target.value);
                  }}
                  placeholder="Type a sentence (e.g. I can drink a drink from a can)..."
                  className="min-h-12 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 focus:border-[#D45A1A] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={openInStudio}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D45A1A] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#b84710] transition shrink-0"
                >
                  <span>Open on A4 Sheet</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Symbol Strip Output */}
              <div className="flex flex-wrap items-end gap-2.5 rounded-2xl border border-slate-200 bg-[#F7F7F5] p-4 min-h-[124px]">
                {tokens.map((tok, idx) => {
                  const hasAltSenses = Boolean(tok.senses && tok.senses.length > 1);
                  const senseKey = `${idx}-${tok.word.toLowerCase()}`;
                  return tok.isRedacted ? (
                    <span
                      key={senseKey}
                      className="inline-flex items-center rounded-xl border border-teal-300 bg-teal-50 px-3 py-2.5 text-xs font-mono font-extrabold text-teal-900"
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
                      className={`inline-flex flex-col items-center rounded-xl border bg-white px-3 py-2.5 transition ${activeCardSurfaceClass} ${
                        hasAltSenses
                          ? 'border-amber-300 hover:border-[#D45A1A] cursor-pointer shadow-2xs'
                          : 'border-slate-200'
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
                      <span className="mt-1.5 text-xs font-extrabold text-slate-900">
                        {tok.word}
                      </span>
                      {hasAltSenses && (
                        <span className="mt-0.5 text-[9px] font-bold text-[#D45A1A]">
                          Change meaning ▾
                        </span>
                      )}
                    </button>
                  ) : (
                    <span key={senseKey} className="pb-3 px-1 text-sm font-bold text-slate-500">
                      {tok.word}
                    </span>
                  );
                })}
              </div>

              {selectedWordSense &&
                (() => {
                  const dashIdx = selectedWordSense.indexOf('-');
                  const idxStr = selectedWordSense.slice(0, dashIdx);
                  const wKey = selectedWordSense.slice(dashIdx + 1);
                  const matchedTok = tokens[Number(idxStr)];
                  const alts = SENSE_ALTERNATIVES[wKey] || matchedTok?.senses;
                  if (!alts) return null;
                  return (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-3.5">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900 mb-2">
                        Choose symbol meaning for &ldquo;{wKey}&rdquo;:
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
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-bold text-slate-900 hover:border-[#D45A1A]"
                          >
                            <SparkSymbol src={alt.src} alt="" theme={symbolPalette} className="h-7 w-7 shrink-0" />
                            <div>
                              <div>{alt.label}</div>
                              <div className="text-[10px] text-slate-500">{alt.pos}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}
            </div>
          </div>
        </section>

        {/* 3. FLAGSHIP PRODUCTS & FEATURE COMPARISON MATRIX */}
        <section id="products" className="scroll-mt-20 border-b border-slate-200 bg-white px-6 py-16">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="max-w-3xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                Products &amp; UK Plans
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                Two ways to create — included together in one browser platform
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Unlike legacy symbol software that splits online templates, desktop printing, and
                tablet talkers into separate licences, Spark gives your team everything in one place.
              </p>
            </div>

            {/* Two Flagship Product Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-[#F7F7F5] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
                    <FileText className="h-3.5 w-3.5 text-[#D45A1A]" />
                    <span>Template-Driven &amp; Easy Read</span>
                  </span>
                  <h3 className="text-2xl font-black text-slate-950">Spark Online</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Fast, browser-based symbol documents and ready-made templates for support
                    workers, teaching assistants, and families. Type plain English and print clean
                    Easy Read sheets in seconds.
                  </p>
                  <ul className="space-y-2 pt-2 text-xs font-bold text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Automatic symbols as you type with context sense switching</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Ready-made UK routines, mealtime boards, and Easy Read guides</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Warm British neural voice read-aloud on any tablet or laptop</span>
                    </li>
                  </ul>
                </div>

                <Link
                  to="/studio?tab=easyread"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
                >
                  <span>Open Spark Online Writer</span>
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
                  <h3 className="text-2xl font-black text-slate-950">Spark Studio</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Complete creative control for service managers, SENCOs, and Speech &amp; Language
                    Therapists. Build custom grids, compound symbols, Hospital Passports, lanyards,
                    and signage.
                  </p>
                  <ul className="space-y-2 pt-2 text-xs font-bold text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Custom A4 layouts, 6-up punch-hole lanyards &amp; 5cm PECS tiles</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Hospital Passport with offline Scan-to-Talk emergency QR</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                      <span>Dual-language EAL print &amp; CQC 3-month review stamps</span>
                    </li>
                  </ul>
                </div>

                <Link
                  to="/studio"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D45A1A] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#b84710] transition"
                >
                  <span>Launch Spark Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Compare Product Features Table */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <h3 className="text-lg font-black text-slate-950">
                  Compare product features &amp; transparent UK pricing
                </h3>
                <Link
                  to="/charities"
                  className="text-xs font-extrabold text-[#D45A1A] hover:underline"
                >
                  Registered charity or parent? Apply for £0 bursary access →
                </Link>
              </div>

              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-950">
                        <th className="p-4 font-black">Feature</th>
                        <th className="p-4 font-extrabold">
                          <div>Free Starter</div>
                          <div className="text-xs font-semibold text-slate-500">£0 / forever</div>
                        </th>
                        <th className="p-4 font-extrabold">
                          <div>Individual / Carer</div>
                          <div className="text-xs font-semibold text-slate-500">£8 / month</div>
                        </th>
                        <th className="p-4 font-black bg-orange-50/60 text-slate-950">
                          <div>Care Home / School Site</div>
                          <div className="text-xs font-bold text-[#B84710]">
                            £29 / month (Unlimited site staff)
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {PRODUCT_COMPARISON_ROWS.map((row) => (
                        <tr key={row.feature}>
                          <td className="p-4 font-bold text-slate-900">{row.feature}</td>
                          {([row.free, row.individual, row.site] as const).map((val, colIdx) => (
                            <td
                              key={colIdx}
                              className={`p-4 ${colIdx === 2 ? 'bg-orange-50/30 font-bold' : 'text-slate-700'}`}
                            >
                              {typeof val === 'boolean' ? (
                                val ? (
                                  <Check className="h-4 w-4 text-teal-700" aria-label="Included" />
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )
                              ) : (
                                <span>{val}</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. 4 INTENT-ROUTED SECTOR CARDS + MANAGER QUOTE PDF */}
        <section className="border-b border-slate-200 bg-[#F7F7F5] px-6 py-16">
          <div className="mx-auto max-w-6xl space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-3xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
                  Built for UK Frontline Teams &amp; Families
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
                  Choose your setting to open ready-made UK templates
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Purpose-built for UK Adult Social Care first, with dedicated pathways for SEND
                  schools, Speech &amp; Language Therapists, NHS teams, and families.
                </p>
              </div>
              <Link
                to="/symbol-friendly"
                className="inline-flex min-h-11 items-center gap-1.5 self-start lg:self-auto rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
              >
                <Award className="h-4 w-4 text-teal-700" />
                <span>5-Step Symbol-Friendly Pathway →</span>
              </Link>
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

                    <div className="space-y-2 pt-2">
                      <Link
                        to={sector.launchTo}
                        className={`inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold text-white transition ${
                          isPrimary
                            ? 'bg-[#D45A1A] hover:bg-[#b84710]'
                            : 'bg-slate-900 hover:bg-[#D45A1A]'
                        }`}
                      >
                        <span>{sector.launchLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        to={sector.guideTo}
                        className="inline-flex min-h-10 w-full items-center justify-center gap-1 text-xs font-bold text-slate-600 hover:text-[#D45A1A] transition"
                      >
                        <span>{sector.guideLabel} →</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* UK B2B Procurement Bar: 1-Click Manager Quote PDF */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                  <FileCheck2 className="h-4 w-4" />
                  <span>For Registered Managers, SENCOs &amp; Finance Leads</span>
                </span>
                <h3 className="text-xl font-black text-slate-950">
                  Consolidating separate online, desktop &amp; tablet symbol licences?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Generate an instant, HMRC-compliant A4 quote PDF with annual site-wide pricing,
                  Open Board Format (.obf) portability, and CQC / DPIA sign-off in 10 seconds.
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
                  to="/trust"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3 text-sm font-extrabold text-slate-900 hover:bg-white transition"
                >
                  <ShieldCheck className="h-4 w-4 text-teal-700" />
                  <span>DPIA &amp; CQC Pack</span>
                </Link>
              </div>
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
                  Try our 10-second non-reader empathy check, explore how symbols work, or explore
                  becoming a Symbol-Friendly organisation.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/about-symbols"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-extrabold text-white hover:bg-[#D45A1A] transition"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>About Symbols &amp; Non-Reader Test</span>
                </Link>
                <Link
                  to="/symbol-friendly"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
                >
                  <Award className="h-4 w-4 text-teal-700" />
                  <span>Symbol-Friendly Criteria</span>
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
                <p className="text-xs text-slate-500">Date: {todayUk} · Valid for 30 days · care@rupam.co.uk · accounts@rupam.co.uk</p>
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

            {/* Printable Quote Summary */}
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
