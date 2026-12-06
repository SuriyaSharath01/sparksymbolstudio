import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  FileCheck2,
  Heart,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { SparkSymbol } from '../common/SparkSymbol';

export type SeoLandingKey =
  | 'easy-read-maker-uk'
  | 'visual-timetable-generator'
  | 'cqc-communication-boards'
  | 'hospital-passport-template'
  | 'widgit-online-alternative';

function usePageMeta(title: string, description: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') ?? null;
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc !== null) {
        metaDesc.setAttribute('content', prevDesc);
      }
    };
  }, [title, description]);
}

const PRICING_TIERS = [
  {
    id: 'free',
    name: 'Free Starter',
    price: '£0',
    cadence: 'Forever · No card needed',
    audience: 'Try Spark immediately in any browser',
    highlight: false,
    ctaLabel: 'Start Free in Studio',
    ctaTo: '/studio',
    features: [
      'Automatic symbols as you type',
      'Starter UK care, NHS & school templates',
      'Up to 3 saved custom boards locally',
      '1-page Hospital Passport + offline QR',
      'Zero watermarks & Open .obf export',
    ],
  },
  {
    id: 'individual',
    name: 'Individual / Carer',
    price: '£8',
    cadence: 'per month · or £84/year',
    audience: 'For parents, independent SaLTs & tutors',
    highlight: false,
    ctaLabel: 'Open Studio & Upgrade Anytime',
    ctaTo: '/studio',
    features: [
      'Unlimited A4 boards, lanyards & 5cm PECS',
      'Full Easy Read writer & sense switcher',
      'All British neural voices + dual-language EAL',
      'Colour, Mono & High-Contrast themes',
      'Offline PWA works on iPad, Mac & Windows',
    ],
  },
  {
    id: 'single-site',
    name: 'Care Home / School Site',
    price: '£29',
    cadence: 'per month · billed £348/year',
    audience: 'Unlimited staff on one UK site',
    highlight: true,
    ctaLabel: 'Download Manager Quote (PDF)',
    ctaTo: '',
    features: [
      'Unlimited staff across one care home or school',
      'Spark Online + Spark Studio + Kiosk Talker',
      'CQC 2026 KLOE +3-month review stamps & CSV',
      'Zero IT installs — runs on locked-down PCs',
      'Zero 100-symbol distribution caps',
    ],
  },
  {
    id: 'multi-site',
    name: 'Multi-Site Group / Trust',
    price: '£89',
    cadence: 'per month · billed £1,068/year',
    audience: 'Up to 5 care homes, schools or clinics',
    highlight: false,
    ctaLabel: 'Download Group Quote (PDF)',
    ctaTo: '',
    features: [
      'Everything in Single Site across 5 locations',
      'Shared regional template packs & branding',
      'Symbol-Friendly Organisation badge kit',
      'DPIA & NHS AIS 6-Step governance pack',
      'Priority UK onboarding & induction cards',
    ],
  },
];

const PRICING_QUOTE_PLANS = [
  {
    id: 'single-site',
    name: 'Care Home / School Single Site Licence',
    billing: 'Annual Site Licence (Unlimited Staff on Site)',
    priceLabel: '£348.00 / year (£29/month equivalent)',
    includes:
      'Unlimited Spark Online + Spark Studio + Kiosk Talker, CQC 2026 KLOE 3-month review stamps, Hospital Passport QR, zero 100-symbol distribution caps.',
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

const PRICING_FAQS = [
  {
    q: 'Do we need separate licences for online templates, desktop printing, and tablet talkers?',
    a: 'No. Every Spark plan combines Spark Online (Easy Read & templates), Spark Studio (custom A4 boards, lanyards, signage & PECS), and the offline Kiosk Talker in one browser subscription.',
  },
  {
    q: 'How fast can staff start after a manager approves?',
    a: 'Immediately. There are no Windows installers, no IT admin tickets, and no 5–7 day wait for emailed activation codes.',
  },
  {
    q: 'Is resident or pupil data uploaded to the cloud?',
    a: 'Never. Spark is strictly Zero-PII and offline-first: names and NHS numbers are scrubbed locally before printing, and boards export as open .obf files on your own device.',
  },
  {
    q: 'Are UK charities and low-income families really free?',
    a: 'Yes. UK registered charities, hospices, foodbanks, and families supporting non-speaking loved ones can access our £0 bursary programme without watermarks or symbol caps.',
  },
];

export const PricingPage: React.FC = () => {
  usePageMeta(
    'UK Pricing & Site Licences | Spark Symbol Studio',
    'Transparent UK pricing for care homes, SEND schools, NHS teams, and families. Free starter tier, £8/mo individual, and £29/mo unlimited site licences with instant Manager Quote PDFs.',
  );

  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteOrgName, setQuoteOrgName] = useState('Meadowview Care Home');
  const [quoteManagerRole, setQuoteManagerRole] = useState('Registered Manager');
  const [quotePoRef, setQuotePoRef] = useState('');
  const [quotePlanId, setQuotePlanId] = useState<string>(PRICING_QUOTE_PLANS[0].id);

  const selectedPlan =
    PRICING_QUOTE_PLANS.find((p) => p.id === quotePlanId) || PRICING_QUOTE_PLANS[0];
  const todayUk = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const openQuoteFor = (planId: string) => {
    setQuotePlanId(planId);
    setQuoteModalOpen(true);
  };

  return (
    <PublicLayout>
      <div className="spark-landing-body bg-[#F7F7F5] text-slate-900">
        <section className="border-b border-slate-200 bg-white px-6 py-14">
          <div className="mx-auto max-w-6xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
              <span>Transparent UK Pricing · Instant Activation · Zero Per-Seat Lock-In</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 max-w-4xl leading-[1.08]">
              One calm browser licence for boards, Easy Read &amp; talkers.
            </h1>
            <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
              Start free with zero card required, or equip an entire UK care home or school site
              with unlimited staff access and instant HMRC-compliant manager quotes.
            </p>
          </div>
        </section>

        <section className="px-6 py-14">
          <div className="mx-auto max-w-6xl space-y-12">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {PRICING_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className={`rounded-3xl border bg-white p-6 flex flex-col justify-between space-y-6 shadow-2xs ${
                    tier.highlight
                      ? 'border-2 border-[#D45A1A] shadow-sm'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-black text-slate-950">{tier.name}</h2>
                      {tier.highlight && (
                        <span className="rounded-full bg-orange-50 border border-orange-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#B84710]">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="text-3xl font-black text-slate-950">{tier.price}</div>
                      <div className="text-xs font-semibold text-slate-500">{tier.cadence}</div>
                    </div>
                    <p className="text-xs font-bold text-slate-700">{tier.audience}</p>
                    <ul className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {tier.ctaTo ? (
                    <Link
                      to={tier.ctaTo}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-3 text-xs font-extrabold text-white hover:bg-[#D45A1A] transition"
                    >
                      <span>{tier.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openQuoteFor(tier.id)}
                      className={`inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-extrabold text-white transition ${
                        tier.highlight
                          ? 'bg-[#D45A1A] hover:bg-[#b84710]'
                          : 'bg-slate-900 hover:bg-[#D45A1A]'
                      }`}
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>{tier.ctaLabel}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Charity & Family Bursary Banner */}
            <div className="rounded-3xl border border-teal-200 bg-teal-50/70 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-900">
                  <Heart className="h-4 w-4 text-teal-700" />
                  <span>£0 Charity, Hospice &amp; Family Bursary</span>
                </span>
                <h3 className="text-xl font-black text-slate-950">
                  Registered UK charity or parent supporting a non-speaking loved one?
                </h3>
                <p className="text-xs sm:text-sm text-slate-700">
                  Access full offline board building, multilingual welcome packs, and unlimited
                  printing at £0 with zero watermarks.
                </p>
              </div>
              <Link
                to="/charities"
                className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-teal-800 px-5 py-3 text-xs font-extrabold text-white hover:bg-teal-900 transition"
              >
                <span>View £0 Bursary Programme</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* UK Procurement FAQs */}
            <div className="space-y-4">
              <h2 className="text-2xl font-black text-slate-950">
                Common questions from UK care managers, SENCOs &amp; IT leads
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {PRICING_FAQS.map((item) => (
                  <div
                    key={item.q}
                    className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2"
                  >
                    <h3 className="text-sm font-black text-slate-950">{item.q}</h3>
                    <p className="text-xs leading-relaxed text-slate-600">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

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
                  Spark Symbol Studio · UK Official Quote
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-950">
                  Formal Site Licence Quotation
                </h2>
                <p className="text-xs text-slate-500">Date: {todayUk} · Valid for 30 days</p>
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
                <label htmlFor="pricing-quote-org" className="block text-xs font-bold text-slate-700 mb-1">
                  Service / School Name
                </label>
                <input
                  id="pricing-quote-org"
                  type="text"
                  value={quoteOrgName}
                  onChange={(e) => setQuoteOrgName(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="pricing-quote-role" className="block text-xs font-bold text-slate-700 mb-1">
                  Prepared For (Role)
                </label>
                <input
                  id="pricing-quote-role"
                  type="text"
                  value={quoteManagerRole}
                  onChange={(e) => setQuoteManagerRole(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="pricing-quote-plan" className="block text-xs font-bold text-slate-700 mb-1">
                  Licence Tier
                </label>
                <select
                  id="pricing-quote-plan"
                  value={quotePlanId}
                  onChange={(e) => setQuotePlanId(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
                >
                  {PRICING_QUOTE_PLANS.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pricing-quote-po" className="block text-xs font-bold text-slate-700 mb-1">
                  Purchase Order Ref (Optional)
                </label>
                <input
                  id="pricing-quote-po"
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
                <span className="font-extrabold text-slate-950">{selectedPlan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-500">Billing Terms:</span>
                <span className="font-semibold text-slate-800">{selectedPlan.billing}</span>
              </div>
              <p className="pt-1 text-slate-600 leading-relaxed">{selectedPlan.includes}</p>
              <div className="border-t border-slate-300 pt-2.5 flex items-center justify-between text-sm">
                <span className="font-black text-slate-950">Total Payable:</span>
                <span className="font-black text-[#D45A1A]">{selectedPlan.priceLabel}</span>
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

interface SeoPageConfig {
  metaTitle: string;
  metaDescription: string;
  badge: string;
  h1: string;
  lead: string;
  primaryCtaLabel: string;
  primaryCtaTo: string;
  highlights: { title: string; detail: string; symbolSrc: string }[];
  bullets: string[];
}

const SEO_PAGE_CONFIGS: Record<SeoLandingKey, SeoPageConfig> = {
  'easy-read-maker-uk': {
    metaTitle: 'Easy Read Maker UK | Browser Symbol Writer | Spark Symbol Studio',
    metaDescription:
      'Create NHS AIS and Equality Act compliant Easy Read documents in minutes directly in your browser. Zero IT install, UK vocabulary, and built-in Easy Read line linter.',
    badge: 'Easy Read Maker UK · NHS AIS & Equality Act Ready',
    h1: 'Create clear UK Easy Read documents in minutes — right in your browser.',
    lead: 'Paste appointment letters, care plans, or tenancy notices and watch consistent UK symbols appear automatically. Includes ≤8 symbols/line linting, Hide-Text checks, and local PII scrubbing.',
    primaryCtaLabel: 'Open Easy Read Writer Free',
    primaryCtaTo: '/studio?tab=easyread',
    highlights: [
      {
        title: 'Context-Aware UK Symbols',
        detail: 'Distinguishes everyday British meanings automatically with 1-click SaLT sense switching.',
        symbolSrc: '/symbols/spark-core/ask.svg',
      },
      {
        title: 'Built-In Easy Read Linter',
        detail: 'Flags lines over 8 symbols and lets you hide filler words before printing A4 PDFs.',
        symbolSrc: '/symbols/spark-core/choice.webp',
      },
      {
        title: 'Zero-PII Local Scrubbing',
        detail: 'Names and NHS numbers stay on your device — safe on locked-down NHS and council PCs.',
        symbolSrc: '/symbols/spark-core/safe.svg',
      },
    ],
    bullets: [
      'Four graded levels of support: Key Symbols, Highlights, Summaries, and Full Easy Read.',
      'OpenDyslexic typography and calm cream paper tints built in for visual stress reduction.',
      'Unlimited printing with zero 100-symbol distribution caps or supplier watermarks.',
    ],
  },
  'visual-timetable-generator': {
    metaTitle: 'Visual Timetable Generator UK | SEND, Schools & Home | Spark',
    metaDescription:
      'Build printable A4 visual timetables, Now/Next boards, and 5cm Velcro PECS tiles in 60 seconds. Designed for UK SEND schools, SENCOs, SaLTs, and families.',
    badge: 'Visual Timetable Generator · SEND, Primary & Home',
    h1: 'Build printable A4 visual timetables and Now/Next boards in 60 seconds.',
    lead: 'Equip classrooms and homes with calm, predictable visual schedules, 5-point feelings scales, and true-size 50×50mm PECS tiles with dashed guillotine cut-lines.',
    primaryCtaLabel: 'Build a Visual Timetable Free',
    primaryCtaTo: '/studio?sentence=Wait%20quiet%20listen%20help',
    highlights: [
      {
        title: 'Now, Next & Daily Strips',
        detail: 'Snap routine symbols into 2×1, 2×2, 3×2 or 3×3 A4 grids with Fitzgerald Key borders.',
        symbolSrc: '/symbols/spark-core/time.svg',
      },
      {
        title: 'True-Size 5cm PECS Tiles',
        detail: 'Print exact 50×50mm square Velcro tiles and 6-up staff lanyard cards at 1:1 scale.',
        symbolSrc: '/symbols/spark-core/handwashing.webp',
      },
      {
        title: 'Calm Low-Arousal Mode',
        detail: 'Switch between Colour, Crisp Mono, and High-Contrast Yellow/Black in one click.',
        symbolSrc: '/symbols/spark-core/calm.svg',
      },
    ],
    bullets: [
      'Runs in Chrome, Edge, or Safari on school Chromebooks, Windows PCs, and iPads.',
      'Dual-language EAL print engine pairs English with 20+ community languages.',
      'Save portable Open Board Format (.obf) boards to share between school and home.',
    ],
  },
  'cqc-communication-boards': {
    metaTitle: 'CQC Communication Boards & AIS Step 6 Evidence | Spark UK',
    metaDescription:
      'Print CQC Regulation 9 and 2026 KLOE ready communication boards with automatic +3-month review footers and Zero-PII local processing for UK adult social care.',
    badge: 'UK Adult Social Care · CQC Regulation 9 & 2026 KLOEs',
    h1: 'Person-centred CQC communication boards with dated 3-month review proof.',
    lead: 'Turn daily Nourish and Datix handover notes into laminated A4 choice boards, 6-up staff lanyards, and dated NHS AIS Step 6 review footers ready for CQC inspection.',
    primaryCtaLabel: 'Open Care Routine Board',
    primaryCtaTo: '/studio?sentence=Wash%20hands%20drink%20tea',
    highlights: [
      {
        title: '+3-Month Review Footers',
        detail: 'Every printout stamps prepared-by role, creation date, and +3-month review due date.',
        symbolSrc: '/symbols/spark-core/safe.svg',
      },
      {
        title: 'Frontline Lanyards & Choices',
        detail: 'Print 6-up punch-hole keyring cards for support workers and bedroom mealtime boards.',
        symbolSrc: '/symbols/spark-core/cup_of_tea.svg',
      },
      {
        title: '1-Click CQC & DPIA Pack',
        detail: 'Export sample AIS Step 6 CSV logs and a 1-page Manager DPIA brief for governance sign-off.',
        symbolSrc: '/symbols/spark-core/quiet_break.svg',
      },
    ],
    bullets: [
      'Zero Windows installs — works immediately on locked-down residential and supported-living PCs.',
      'Strict Zero-PII architecture: resident names and NHS numbers never leave the local browser.',
      'Site-wide annual pricing (£29/mo equivalent) covers unlimited support workers on site.',
    ],
  },
  'hospital-passport-template': {
    metaTitle: 'NHS Hospital Passport Template (Free A4 + QR) | Spark UK',
    metaDescription:
      'Build and print a 1-page NHS AIS Hospital Communication Passport with an offline Scan-to-Talk paramedic QR code in under 3 minutes. Strict Zero-PII.',
    badge: 'NHS AIS 6-Step · Acute & Ambulance Transfer Ready',
    h1: 'Build a 1-page NHS Hospital Passport with an offline Scan-to-Talk QR.',
    lead: 'Help paramedics and A&E teams understand communication, sensory needs, and pain cues immediately — with memory-only clinical fields that clear safely after printing.',
    primaryCtaLabel: 'Open Hospital Passport Builder',
    primaryCtaTo: '/studio?tab=hospital-passport',
    highlights: [
      {
        title: '1-Page A4 Grab Sheet',
        detail: 'Structured around how I communicate, sensory & calming triggers, and how I show pain.',
        symbolSrc: '/symbols/spark-core/hospital.webp',
      },
      {
        title: 'Offline Paramedic QR Bridge',
        detail: 'A&E staff scan the top-right QR to open a 6-tile high-contrast talker with no app login.',
        symbolSrc: '/symbols/spark-core/medicine.webp',
      },
      {
        title: 'Memory-Only Privacy',
        detail: 'Sensitive notes remain in temporary screen RAM for printing only — zero server upload.',
        symbolSrc: '/symbols/spark-core/safe.svg',
      },
    ],
    bullets: [
      'Includes multilingual A&E triage voice support (UK English, Polish, Romanian, Punjabi).',
      'Works offline inside NHS hospital basements and ambulances via local Service Worker cache.',
      'Free to build and print immediately with zero account registration.',
    ],
  },
  'widgit-online-alternative': {
    metaTitle: 'Modern UK Alternative to Widgit Online & InPrint 4 | Spark',
    metaDescription:
      'Compare Spark Symbol Studio against split Widgit Online, InPrint 4, and Widgit Go licences. One browser-first UK platform with transparent pricing and Open .obf portability.',
    badge: 'UK Browser-First Alternative · Open .obf Standard',
    h1: 'One modern UK symbol platform — instead of separate online, desktop & tablet licences.',
    lead: 'If your care home, school, or NHS team is tired of juggling separate online templates, Windows desktop installers, per-seat caps, and week-long activation waits, Spark unifies everything in the browser.',
    primaryCtaLabel: 'Try Spark Free (No Install)',
    primaryCtaTo: '/studio',
    highlights: [
      {
        title: 'All 3 Tools in 1 Licence',
        detail: 'Spark Online + Spark Studio (A4, lanyards, signage, PECS) + offline Kiosk Talker included together.',
        symbolSrc: '/symbols/spark-core/choice.webp',
      },
      {
        title: 'Instant Browser Activation',
        detail: 'Zero .exe/.msi desktop installs and zero waiting 5–7 days for emailed licence keys.',
        symbolSrc: '/symbols/spark-core/time.svg',
      },
      {
        title: 'Zero 100-Symbol Caps',
        detail: 'Publish unlimited Easy Read leaflets, signage, and open .obf boards with zero lock-in.',
        symbolSrc: '/symbols/spark-core/safe.svg',
      },
    ],
    bullets: [
      'Transparent site-wide UK pricing: £29/mo (£348/yr) for unlimited staff on one site.',
      'Built from the ground up for UK Adult Social Care (CQC 2026 KLOEs) as well as SEND schools.',
      'Generate an HMRC-compliant Manager Quote PDF in 10 seconds with zero sales friction.',
    ],
  },
};

const ALL_SEO_LINKS: { key: SeoLandingKey; label: string; to: string }[] = [
  { key: 'easy-read-maker-uk', label: 'Easy Read Maker UK', to: '/easy-read-maker-uk' },
  { key: 'visual-timetable-generator', label: 'Visual Timetable Generator', to: '/visual-timetable-generator' },
  { key: 'cqc-communication-boards', label: 'CQC Communication Boards', to: '/cqc-communication-boards' },
  { key: 'hospital-passport-template', label: 'Hospital Passport Template', to: '/hospital-passport-template' },
  { key: 'widgit-online-alternative', label: 'Alternative to Widgit Online', to: '/widgit-online-alternative' },
];

export const SeoLandingPage: React.FC<{ pageKey: SeoLandingKey }> = ({ pageKey }) => {
  const cfg = SEO_PAGE_CONFIGS[pageKey];
  usePageMeta(cfg.metaTitle, cfg.metaDescription);

  return (
    <PublicLayout>
      <div className="bg-[#F7F7F5] text-slate-900">
        <section className="border-b border-slate-200 bg-white px-6 py-14">
          <div className="mx-auto max-w-5xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
              <FileCheck2 className="h-3.5 w-3.5 text-teal-700" />
              <span>{cfg.badge}</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.06]">
              {cfg.h1}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
              {cfg.lead}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={cfg.primaryCtaTo}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D45A1A] px-6 py-3.5 text-sm font-extrabold text-white shadow-xs hover:bg-[#b84710] transition"
              >
                <span>{cfg.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/pricing"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
              >
                <span>View UK Pricing &amp; Quote PDF</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-14 space-y-10">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {cfg.highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-2xs"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-[#F7F7F5] p-2">
                  <SparkSymbol src={item.symbolSrc} alt={item.title} className="h-9 w-9" />
                </div>
                <h2 className="text-base font-black text-slate-950">{item.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 space-y-4">
            <h2 className="text-xl font-black text-slate-950">
              Built for UK frontline reliability &amp; governance
            </h2>
            <ul className="space-y-3 text-sm text-slate-700">
              {cfg.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Explore More UK Guides &amp; Templates:
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_SEO_LINKS.map((link) => (
                <Link
                  key={link.key}
                  to={link.to}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
                    link.key === pageKey
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-[#D45A1A] hover:text-[#D45A1A]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/resources"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:border-[#D45A1A] hover:text-[#D45A1A] transition"
              >
                Free 60-Second Printable Packs →
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};
