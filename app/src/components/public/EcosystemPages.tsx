import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Code2,
  Download,
  FileCheck2,
  GraduationCap,
  Heart,
  MapPin,
  Printer,
  QrCode,
  Ruler,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { SparkSymbol } from '../common/SparkSymbol';
import { speakWithNeuralVoice } from '../../utils/neuralSpeech';

/* ============================================================================
   1. COMMERCIAL SYMBOL SERVICES & OEM API HUB (/services)
   ============================================================================ */
export const ServicesPage: React.FC = () => {
  const [signText, setSignText] = useState('Quiet Sensory Room');
  const [signArrow, setSignArrow] = useState<'←' | '↑' | '→'>('→');
  const [surveyQuestion, setSurveyQuestion] = useState('Did staff explain your care clearly today?');
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  const embedSnippet = `<script src="https://sparkcare.live/spark-point.js" data-mode="zero-pii" defer></script>`;

  const copyEmbed = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(embedSnippet);
      setCopiedEmbed(true);
      window.setTimeout(() => setCopiedEmbed(false), 2500);
    }
  };

  return (
    <PublicLayout>
      <div className="bg-[#F7F7F5] text-slate-900">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-white px-6 py-14">
          <div className="mx-auto max-w-6xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
              <span>Full-Spectrum Accessibility Services · Zero 100-Symbol Royalty Caps</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 max-w-4xl leading-[1.08]">
              More than boards: an end-to-end Symbol Services, Signage &amp; OEM Ecosystem.
            </h1>
            <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
              Legacy providers force councils, NHS trusts, charities, and venues to pay manual
              consultancy fees and restrictive 100-symbol copyright caps. Spark automates signage,
              accessible surveys, policy adaptation, and web symbolisation out of the box — backed
              by bespoke 48-hour design and commercial OEM licensing.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/studio"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D45A1A] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#b84710] transition"
              >
                <span>Launch Self-Serve Studio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/symbol-friendly"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3 text-sm font-extrabold text-slate-900 hover:bg-white transition"
              >
                <Award className="h-4 w-4 text-teal-700" />
                <span>Symbol-Friendly Accreditation</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive Self-Serve Generators (Signage + Accessible Surveys + SparkPoint Embed) */}
        <section className="border-b border-slate-200 px-6 py-14">
          <div className="mx-auto max-w-6xl space-y-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A]">
                Automated Self-Serve Generators
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-black text-slate-950">
                Try Spark&apos;s Signage, Survey &amp; Web Accessibility tools live
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* 1. Environmental Signage & Wayfinding */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-2.5 py-1 text-[10px] font-extrabold uppercase text-[#B84710]">
                    <MapPin className="h-3.5 w-3.5" />
                    Environmental Wayfinding
                  </span>
                  <h3 className="text-lg font-black text-slate-950">Door &amp; Corridor Signage</h3>
                  <p className="text-xs text-slate-600">
                    High-contrast A3/A4 signs for care homes, hospitals, schools, museums, and leisure venues.
                  </p>
                </div>

                {/* Live Sign Preview */}
                <div className="rounded-2xl border-2 border-slate-900 bg-amber-300 p-4 text-slate-950 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="h-12 w-12 rounded-xl bg-white p-1.5 border border-slate-900 flex items-center justify-center shrink-0">
                      <SparkSymbol src="/symbols/spark-core/calm.svg" alt="" className="h-full w-full" />
                    </span>
                    <div className="font-black text-base leading-tight">{signText}</div>
                  </div>
                  <span className="text-3xl font-black">{signArrow}</span>
                </div>

                <div className="space-y-2">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={signText}
                      onChange={(e) => setSignText(e.target.value)}
                      aria-label="Wayfinding sign label"
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                    />
                    {(['←', '↑', '→'] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setSignArrow(dir)}
                        className={`w-9 rounded-xl border text-xs font-black ${
                          signArrow === dir
                            ? 'border-slate-950 bg-slate-950 text-white'
                            : 'border-slate-300 bg-slate-50'
                        }`}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                  <Link
                    to={`/studio?sentence=${encodeURIComponent(signText)}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-950 py-2.5 text-xs font-extrabold text-white hover:bg-[#D45A1A] transition"
                  >
                    <span>Print A4/A3 Sign in Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* 2. Accessible CQC / Ofsted / NHS Survey Builder */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1 text-[10px] font-extrabold uppercase text-teal-800">
                    <FileCheck2 className="h-3.5 w-3.5" />
                    CQC &amp; Ofsted Consultation
                  </span>
                  <h3 className="text-lg font-black text-slate-950">Accessible Symbol Surveys</h3>
                  <p className="text-xs text-slate-600">
                    Capture genuine service-user feedback for CQC inspections, Ofsted pupil voice, and NHS FFT.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="text-xs font-black text-slate-950">{surveyQuestion}</div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: 'Yes', src: '/symbols/spark-core/yes.svg', cls: 'border-emerald-400 bg-emerald-50' },
                      { label: 'Not Sure', src: '/symbols/spark-core/wait.svg', cls: 'border-amber-400 bg-amber-50' },
                      { label: 'No', src: '/symbols/spark-core/no.svg', cls: 'border-rose-400 bg-rose-50' },
                    ].map((opt) => (
                      <div key={opt.label} className={`rounded-xl border-2 p-2 ${opt.cls}`}>
                        <SparkSymbol src={opt.src} alt="" className="mx-auto h-7 w-7" />
                        <div className="mt-1 text-[10px] font-extrabold">{opt.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={surveyQuestion}
                    onChange={(e) => setSurveyQuestion(e.target.value)}
                    aria-label="Survey question"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold"
                  />
                  <Link
                    to="/studio?tab=easyread"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-950 py-2.5 text-xs font-extrabold text-white hover:bg-[#D45A1A] transition"
                  >
                    <span>Build Full Survey Pack</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* 3. SparkPoint Embeddable Website Accessibility Script */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xs flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-[10px] font-extrabold uppercase text-sky-900">
                    <Code2 className="h-3.5 w-3.5" />
                    SparkPoint Web Accessibility
                  </span>
                  <h3 className="text-lg font-black text-slate-950">Embed Symbols on Any Website</h3>
                  <p className="text-xs text-slate-600">
                    Add hover-to-symbolise + UK neural read-aloud to council portals, NHS pages, and school VLEs with zero cookies or tracking.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-950 p-3.5 text-[11px] font-mono text-amber-300 overflow-x-auto">
                  {embedSnippet}
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={copyEmbed}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-xs font-extrabold text-slate-900 hover:border-[#D45A1A]"
                  >
                    <span>{copiedEmbed ? '✓ Copied Zero-PII Script Tag' : 'Copy Embed Script Tag'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void speakWithNeuralVoice(
                        'SparkPoint adds instant symbol support and British neural voice to any public website.',
                      )
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#D45A1A] py-2.5 text-xs font-extrabold text-white hover:bg-[#b84710]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Hear UK Neural Voice Demo</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* All 7 Commercial & Managed Service Pillars */}
        <section className="px-6 py-14 bg-white">
          <div className="mx-auto max-w-6xl space-y-8">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950">
              7 Complete Service Lines for Organisations &amp; Software Partners
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: '1. Zero-Cap Commercial Copyright',
                  desc: 'Publish unlimited Easy-Read leaflets, websites, and signage across your organisation — zero 100-symbol royalty ceilings.',
                  icon: ShieldCheck,
                },
                {
                  title: '2. 4-Tier Document Adaptation',
                  desc: 'Convert tenancy agreements, care plans, consent forms, and patient letters via Key Symbols, Highlights, Summaries, or Full Easy Read.',
                  icon: BookOpen,
                },
                {
                  title: '3. Architectural & Venue Signage',
                  desc: 'Wayfinding schedules, tactile room plaques, and directional arrows for hospitals, councils, museums, and transport hubs.',
                  icon: Ruler,
                },
                {
                  title: '4. 48-Hour Bespoke Symbol Design',
                  desc: 'Need custom equipment, local landmarks, or specialist clinical procedures? Commission style-locked Spark vector SVGs in 48 hours.',
                  icon: Sparkles,
                },
                {
                  title: '5. Print & Lamination Fulfilment',
                  desc: '1:1 press-ready PDFs with guillotine & punch guides for keyring fans, lanyards, GoTalk overlays, and wipe-clean wall boards.',
                  icon: Printer,
                },
                {
                  title: '6. OEM & EHR Software Licensing',
                  desc: 'Embed Spark’s vector symbol library and .obf engine inside care-management platforms, NHS apps, and EdTech tools.',
                  icon: Code2,
                },
              ].map((srv) => {
                const Icon = srv.icon;
                return (
                  <div key={srv.title} className="rounded-2xl border border-slate-200 bg-[#F7F7F5] p-5 space-y-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#D45A1A]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="text-base font-black text-slate-950">{srv.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-600">{srv.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};

/* ============================================================================
   2. SYMBOL-FRIENDLY ORGANISATION ACCREDITATION (/symbol-friendly)
   ============================================================================ */
const ACCREDITATION_STEPS = [
  {
    step: '01 Define',
    title: 'Establish Communication Needs',
    rec: 'Audit service-user communication profiles across wards, homes, classrooms, or public venues.',
    how: 'Use Spark Hospital Passports & AIS Step 1–2 intake checklists with zero cloud PII.',
    impact: '1 in 5 people in the UK face literacy or communication barriers; teams identify needs immediately.',
  },
  {
    step: '02 Create',
    title: 'Adopt Consistent Symbol Language',
    rec: 'Standardise on one canonical symbol vocabulary across signage, letters, menus, and digital screens.',
    how: 'Lock approved vocabulary in Spark Studio with ≤8 symbols/line and Hide-Text QA checks.',
    impact: 'Eliminates confusing clipart drift and builds instant visual recognition.',
  },
  {
    step: '03 Onboard',
    title: 'Train & Equip Frontline Staff',
    rec: 'Ensure every support worker, nurse, receptionist, and teacher knows how to use symbol aids.',
    how: 'Deploy Spark’s 10-minute shift induction cards and printable 6-up staff lanyard keyrings.',
    impact: 'Staff de-escalate anxiety faster without waiting on specialist referrals.',
  },
  {
    step: '04 Embed',
    title: 'Deploy Physical & QR Signage',
    rec: 'Integrate symbols into doors, timetables, menus, and zero-login QR communication bridges.',
    how: 'Print A3/A4 wayfinding signs, 5-point feelings scales, and Paramedic Scan-to-Talk QR sheets.',
    impact: 'Service users navigate buildings and appointments independently.',
  },
  {
    step: '05 Embrace',
    title: 'Display Badge & 3-Month AIS Review',
    rec: 'Publicly commit to inclusive communication and review aids every 3 months for NHS AIS Step 6.',
    how: 'Display the Spark Symbol-Friendly Organisation mark and export CQC Reg 9 audit stamps.',
    impact: 'Demonstrates Equality Act 2010, CQC Regulation 9, and NHS AIS compliance during inspections.',
  },
];

export const SymbolFriendlyPage: React.FC = () => {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({
    '01 Define': true,
    '02 Create': true,
  });

  const completedCount = Object.values(checkedSteps).filter(Boolean).length;

  const downloadOfficialBadge = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="120" viewBox="0 0 360 120">
      <rect x="2" y="2" width="356" height="116" rx="20" fill="#FFFFFF" stroke="#0F766E" stroke-width="4"/>
      <circle cx="60" cy="60" r="36" fill="#0F766E"/>
      <path d="M60 34L65 53L84 58L65 63L60 82L55 63L36 58L55 53Z" fill="#FCD34D"/>
      <text x="112" y="48" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="800" fill="#0F766E" letter-spacing="1.5">ACCREDITED PATHWAY</text>
      <text x="112" y="74" font-family="Inter, Arial, sans-serif" font-size="21" font-weight="900" fill="#0F172A">Symbol-Friendly</text>
      <text x="112" y="96" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#475569">Verified with Spark Symbol Studio</text>
    </svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spark-symbol-friendly-badge.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PublicLayout>
      <div className="bg-[#F7F7F5] text-slate-900">
        <section className="border-b border-slate-200 bg-white px-6 py-14">
          <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
                <Award className="h-3.5 w-3.5 text-teal-700" />
                <span>5-Step Organisational Inclusion Standard · Equality Act 2010 &amp; NHS AIS</span>
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.08]">
                Become a Certified Symbol-Friendly Organisation.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">
                57% of consumers and families stay loyal to organisations committed to accessibility,
                yet 75% of disabled people have had to leave a service due to poor communication
                support. Follow Spark&apos;s 5-stage pathway to embed visible, CQC-ready symbol
                accessibility across your entire setting.
              </p>
            </div>

            {/* Interactive Readiness Scorecard & Badge Kit */}
            <div className="lg:col-span-4 rounded-3xl border-2 border-teal-700/30 bg-teal-50/50 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-teal-950">
                  Live Readiness Score
                </span>
                <span className="rounded-full bg-teal-800 px-3 py-1 text-xs font-black text-white">
                  {completedCount} / 5 Stages
                </span>
              </div>
              <p className="text-xs text-slate-700">
                Tick your organisation&apos;s completed stages below and download your official
                reception &amp; website badge pack.
              </p>
              <button
                type="button"
                onClick={downloadOfficialBadge}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 py-3 text-xs font-extrabold text-white hover:bg-teal-900 transition"
              >
                <Download className="h-4 w-4" />
                <span>Download 4-Colour Badge SVG</span>
              </button>
              <Link
                to="/studio?sentence=Welcome%20safe%20help%20listen"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-extrabold text-slate-900 hover:border-[#D45A1A]"
              >
                <QrCode className="h-3.5 w-3.5 text-[#D45A1A]" />
                <span>Print Reception QR Poster</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="px-6 py-14">
          <div className="mx-auto max-w-6xl space-y-4">
            {ACCREDITATION_STEPS.map((item) => {
              const checked = Boolean(checkedSteps[item.step]);
              return (
                <div
                  key={item.step}
                  className={`rounded-3xl border p-6 transition ${
                    checked ? 'border-teal-400 bg-white shadow-xs' : 'border-slate-200 bg-white/80'
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-3 flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCheckedSteps((prev) => ({ ...prev, [item.step]: !prev[item.step] }))
                        }
                        aria-label={`Mark ${item.step} complete`}
                        className="mt-1 h-5 w-5 rounded border-slate-300 accent-teal-700"
                      />
                      <div>
                        <span className="text-xs font-mono font-black uppercase text-[#D45A1A]">
                          {item.step}
                        </span>
                        <h3 className="text-base font-black text-slate-950">{item.title}</h3>
                      </div>
                    </div>

                    <div className="lg:col-span-3 text-xs text-slate-700">
                      <strong className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                        Recommendation
                      </strong>
                      {item.rec}
                    </div>

                    <div className="lg:col-span-3 text-xs text-slate-700">
                      <strong className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                        How Spark Meets It
                      </strong>
                      {item.how}
                    </div>

                    <div className="lg:col-span-3 text-xs font-semibold text-teal-950 bg-teal-50/70 rounded-xl p-3">
                      <strong className="block text-[10px] uppercase tracking-wider text-teal-800 mb-1">
                        Measured Impact
                      </strong>
                      {item.impact}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};

/* ============================================================================
   3. CHARITIES, BURSARIES & CRISIS RESPONSE (/charities)
   ============================================================================ */
export const CharitiesPage: React.FC = () => {
  return (
    <PublicLayout>
      <div className="bg-[#F7F7F5] text-slate-900">
        <section className="border-b border-slate-200 bg-white px-6 py-14">
          <div className="mx-auto max-w-6xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#B84710]">
              <Heart className="h-3.5 w-3.5" />
              <span>Social Impact · Free Charity &amp; Family Bursary Programme</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 max-w-4xl leading-[1.08]">
              Communication is a human right — never gated behind per-seat software fees.
            </h1>
            <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
              Spark provides full-featured offline authoring, unlimited printing, and multilingual
              crisis packs at £0 for UK registered charities, hospices, foodbanks, community
              advocacy groups, and families supporting non-verbal loved ones.
            </p>
          </div>
        </section>

        <section className="px-6 py-14">
          <div className="mx-auto max-w-6xl grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                badge: 'Free Bursary',
                title: 'Families & Individual Carers',
                desc: 'Zero subscriptions, zero watermarks, and open .obf files saved directly to your family iPad or laptop.',
                to: '/sectors/families-carers',
                cta: 'Open Family Guide',
              },
              {
                badge: 'Safeguarding & Advocacy',
                title: 'Talk About Abuse & Mental Capacity',
                desc: 'Clear, non-leading visual boards helping vulnerable adults and children disclose harm and express consent.',
                to: '/studio?tab=packs',
                cta: 'Open Safeguarding Packs',
              },
              {
                badge: '20+ Languages',
                title: 'Refugee, Asylum & Crisis Welcome Packs',
                desc: 'Instant bilingual medical triage, housing, school welcome, and everyday essentials for new arrivals.',
                to: '/studio?tab=easyread',
                cta: 'Create Bilingual Pack',
              },
              {
                badge: 'Acute & Hospice',
                title: 'Hospital Bedside & Palliative Boards',
                desc: 'Pain location, breathlessness, family wishes, and sensory comfort charts ready in 10 seconds.',
                to: '/studio?tab=hospital-passport',
                cta: 'Open Hospital Passport',
              },
              {
                badge: 'Neurodiversity',
                title: 'Autism-Friendly Venue & Event Guides',
                desc: 'Visual step-by-step stories for noisy events, clinics, public transport, and community hubs.',
                to: '/resources',
                cta: 'Browse Venue Templates',
              },
              {
                badge: 'Dementia & Stroke',
                title: 'Aphasia & Memory Support Strips',
                desc: 'High-contrast photo + symbol personal communication books that work completely offline.',
                to: '/kiosk',
                cta: 'Launch Touch Talker',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-teal-900">
                    {item.badge}
                  </span>
                  <h3 className="text-lg font-black text-slate-950">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </div>
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D45A1A] hover:underline"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};

/* ============================================================================
   4. SPARK READER (/read — Free Symbol-Supported UK Guides & Stories)
   ============================================================================ */
const READER_ARTICLES = [
  {
    id: 'gp-visit',
    category: 'Health & Wellbeing',
    title: 'Going to see the Doctor or Nurse',
    summary: 'Step-by-step Easy Read guide to help you prepare for a GP or clinic appointment.',
    lines: [
      [
        { word: 'I', src: '/symbols/spark-core/i_me.svg' },
        { word: 'go', src: '/symbols/spark-core/go.webp' },
        { word: 'clinic', src: '/symbols/spark-core/clinic.svg' },
        { word: 'with', src: '/symbols/spark-core/we.svg' },
        { word: 'carer', src: '/symbols/spark-core/help.svg' },
      ],
      [
        { word: 'Nurse', src: '/symbols/spark-core/nurse.svg' },
        { word: 'listen', src: '/symbols/spark-core/listen.svg' },
        { word: 'and', src: '/symbols/spark-core/ask.svg' },
        { word: 'help', src: '/symbols/spark-core/help.svg' },
        { word: 'me', src: '/symbols/spark-core/i_me.svg' },
      ],
      [
        { word: 'I', src: '/symbols/spark-core/i_me.svg' },
        { word: 'can', src: '/symbols/spark-core/yes.svg' },
        { word: 'ask', src: '/symbols/spark-core/ask.svg' },
        { word: 'quiet', src: '/symbols/spark-core/calm.svg' },
        { word: 'break', src: '/symbols/spark-core/quiet_break.svg' },
      ],
    ],
    spokenText: 'I go to the clinic with my carer. The nurse will listen and help me. I can ask for a quiet break.',
    studioPhrase: 'Go clinic nurse safe',
  },
  {
    id: 'morning-routine',
    category: 'Daily Routines',
    title: 'Healthy Morning Routine at Home',
    summary: 'Clear sequence for washing hands, having breakfast, and drinking water.',
    lines: [
      [
        { word: 'Wash', src: '/symbols/spark-core/wash.webp' },
        { word: 'hands', src: '/symbols/spark-core/handwashing.webp' },
        { word: 'with', src: '/symbols/spark-core/water.webp' },
        { word: 'water', src: '/symbols/spark-core/water.webp' },
      ],
      [
        { word: 'Eat', src: '/symbols/spark-core/eat.webp' },
        { word: 'healthy', src: '/symbols/spark-core/breakfast.webp' },
        { word: 'breakfast', src: '/symbols/spark-core/breakfast.webp' },
      ],
      [
        { word: 'Drink', src: '/symbols/spark-core/drink.webp' },
        { word: 'tea', src: '/symbols/spark-core/cup_of_tea.svg' },
        { word: 'feel', src: '/symbols/spark-core/calm.svg' },
        { word: 'calm', src: '/symbols/spark-core/calm.svg' },
      ],
    ],
    spokenText: 'Wash hands with water. Eat a healthy breakfast. Drink tea and feel calm.',
    studioPhrase: 'Wash hands drink tea',
  },
];

export const ReaderPage: React.FC = () => {
  return (
    <PublicLayout>
      <div className="bg-[#F7F7F5] text-slate-900">
        <section className="border-b border-slate-200 bg-white px-6 py-14">
          <div className="mx-auto max-w-5xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
              <BookOpen className="h-3.5 w-3.5 text-teal-700" />
              <span>Spark Reader · Free Symbol-Supported Guides for Everyone</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
              Read, listen, and adapt everyday UK guides in symbols.
            </h1>
            <p className="text-base text-slate-600 max-w-3xl">
              Designed directly for symbol users, families, classrooms, and care homes. Every story
              follows Good Symbol Content rules (≤8 symbols per line, one sentence per line) with
              British neural read-aloud and 1-click editing in Studio.
            </p>
          </div>
        </section>

        <section className="px-6 py-14">
          <div className="mx-auto max-w-5xl space-y-8">
            {READER_ARTICLES.map((art) => (
              <article key={art.id} className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#D45A1A]">
                      {art.category}
                    </span>
                    <h2 className="mt-1 text-2xl font-black text-slate-950">{art.title}</h2>
                    <p className="mt-1 text-xs text-slate-600">{art.summary}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void speakWithNeuralVoice(art.spokenText)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-extrabold text-white hover:bg-[#D45A1A] transition"
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>Read Aloud (UK Neural)</span>
                    </button>
                    <Link
                      to={`/studio?sentence=${encodeURIComponent(art.studioPhrase)}`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-extrabold text-slate-900 hover:border-[#D45A1A]"
                    >
                      <span>Open &amp; Print in Studio</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="space-y-4">
                  {art.lines.map((line, lIdx) => (
                    <div
                      key={lIdx}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      {line.map((tok, tIdx) => (
                        <div
                          key={`${lIdx}-${tIdx}`}
                          className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-center"
                        >
                          <SparkSymbol src={tok.src} alt="" className="h-10 w-10" />
                          <span className="mt-1 text-xs font-extrabold text-slate-950">{tok.word}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};

/* ============================================================================
   5. STAFF TRAINING, INDUCTION & QUICK-START GUIDES (/training)
   ============================================================================ */
export const TrainingPage: React.FC = () => {
  return (
    <PublicLayout>
      <div className="bg-[#F7F7F5] text-slate-900">
        <section className="border-b border-slate-200 bg-white px-6 py-14">
          <div className="mx-auto max-w-6xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#B84710]">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Training &amp; Shift Induction · Zero-Install Learning</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
              Train an entire care home, ward, or school team in 15 minutes.
            </h1>
            <p className="text-base text-slate-600 max-w-3xl">
              Because Spark runs in any browser with zero software keys, new support workers, bank
              staff, and teaching assistants master board building and Easy Read QA in a single
              short induction.
            </p>
          </div>
        </section>

        <section className="px-6 py-14">
          <div className="mx-auto max-w-6xl grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                duration: '5 Mins · Frontline Shift',
                title: 'Module 1: Paste-to-4-Artefacts & Lanyards',
                points: [
                  'Paste a shift handover note with automatic local PII redaction',
                  'Print 1:1 A4 wall sheets and 6-up keyring lanyard cards',
                  'Use Touch-to-Speak Kiosk on ward iPads offline',
                ],
                to: '/studio?sentence=Wash%20hands%20drink%20tea',
                cta: 'Launch Interactive Practice',
              },
              {
                duration: '10 Mins · SaLT & SENCO',
                title: 'Module 2: Good Symbol Content & Sense QA',
                points: [
                  'Disambiguate multi-sense words via the 75.8k Concept Graph',
                  'Enforce ≤8 symbols/line & one sentence per line',
                  'Run the Hide-Text Check before laminating',
                ],
                to: '/studio?tab=easyread',
                cta: 'Open Symbol Writer QA',
              },
              {
                duration: '10 Mins · Managers & IG',
                title: 'Module 3: NHS AIS Step 6 & CQC Reg 9 Audits',
                points: [
                  'Generate WYSIWYG Hospital Passports + Paramedic QR',
                  'Stamp 3-month clinical review dates automatically',
                  'Export Zero-PII inspection logs and .obf backups',
                ],
                to: '/trust',
                cta: 'Open DPIA & Governance Hub',
              },
            ].map((mod) => (
              <div key={mod.title} className="rounded-3xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-3 py-0.5 text-[10px] font-extrabold uppercase text-teal-900">
                    {mod.duration}
                  </span>
                  <h3 className="text-lg font-black text-slate-950">{mod.title}</h3>
                  <ul className="space-y-2 text-xs text-slate-600">
                    {mod.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={mod.to}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#D45A1A] transition"
                >
                  <span>{mod.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};

/* ============================================================================
   6. EXTENDED SECTORS (Local Authorities, Venues, Architects, International)
   ============================================================================ */
export type ExtendedSectorKey =
  | 'local-authorities'
  | 'charities-community'
  | 'venues-transport'
  | 'architects-signage'
  | 'international';

const EXTENDED_SECTOR_DATA: Record<
  ExtendedSectorKey,
  {
    badge: string;
    title: string;
    summary: string;
    bullets: string[];
    launchTo: string;
    launchLabel: string;
  }
> = {
  'local-authorities': {
    badge: 'Local Authorities, Housing & Social Services',
    title: 'Equality Act 2010 compliance across housing, tenancies, and county-wide inclusion.',
    summary:
      'Equip council housing officers, social workers, and county inclusion teams with Easy Read tenancy agreements, accessible consultations, and zero per-PC licensing.',
    bullets: [
      'Symbol summaries alongside statutory tenancy & benefits letters',
      'County-wide browser access with zero Windows MSI deployment',
      '100% Zero-PII local processing compliant with UK GDPR',
    ],
    launchTo: '/studio?tab=easyread',
    launchLabel: 'Open Easy Read Policy Writer',
  },
  'charities-community': {
    badge: 'Charities, Hospices & Advocacy Groups',
    title: 'Free commercial-safe symbol tools for UK charities and community outreach.',
    summary:
      'Create accessible leaflets, safeguarding disclosure boards, and multilingual welcome kits without paying per-seat software licences or symbol royalties.',
    bullets: [
      'Zero 100-symbol distribution caps on public leaflets & web pages',
      'Safeguarding & Mental Capacity visual consent boards',
      '20+ community languages for EAL & refugee outreach',
    ],
    launchTo: '/charities',
    launchLabel: 'Explore Charity Bursary Hub',
  },
  'venues-transport': {
    badge: 'Tourism, Museums, Leisure & Transport',
    title: 'Welcome autistic, learning-disabled, and international visitors with visual clarity.',
    summary:
      'From sensory venue guides and café allergen menus to station wayfinding and exhibit highlights, make public spaces effortless to navigate.',
    bullets: [
      '3–6 symbol highlight strips for museum exhibits & visitor trails',
      'Visual "What to Expect" pre-visit stories downloadable via QR',
      'Allergen & dietary symbol badges for cafés and dining venues',
    ],
    launchTo: '/services',
    launchLabel: 'Open Venue Signage Studio',
  },
  'architects-signage': {
    badge: 'Architects, Wayfinding & Environmental Designers',
    title: 'Tokenised vector signage symbols ready for public buildings, hospitals, and schools.',
    summary:
      'Export crisp, scalable vector symbols and directional room plaques engineered for high-contrast WCAG compliance and dementia-friendly wayfinding.',
    bullets: [
      'Clean vector SVGs with deterministic stroke & contrast tokens',
      'Consistent building, room-function, and directional arrow grammar',
      'Commercial signage licensing with zero per-plaque royalties',
    ],
    launchTo: '/services',
    launchLabel: 'Inspect Signage & Licensing',
  },
  international: {
    badge: 'Global & Multilingual Deployment',
    title: 'Open Board Format (.obf) portability and dual-language EAL publishing worldwide.',
    summary:
      'Built on open standards with offline-first PWA architecture so schools, NGOs, and health teams anywhere in the world can author and share boards without vendor lock-in.',
    bullets: [
      'Dual-language EAL print engine pairing English with 20+ languages',
      'Open .obf export compatible with global AAC ecosystems',
      'Offline-first Service Worker caching for low-connectivity regions',
    ],
    launchTo: '/studio',
    launchLabel: 'Launch Global Studio',
  },
};

export const ExtendedSectorPage: React.FC<{ sectorKey: ExtendedSectorKey }> = ({ sectorKey }) => {
  const data = EXTENDED_SECTOR_DATA[sectorKey];
  return (
    <PublicLayout>
      <div className="bg-[#F7F7F5] text-slate-900">
        <section className="border-b border-slate-200 bg-white px-6 py-14">
          <div className="mx-auto max-w-5xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
              <Building2 className="h-3.5 w-3.5 text-teal-700" />
              <span>{data.badge}</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.08]">
              {data.title}
            </h1>
            <p className="text-base text-slate-600 max-w-3xl leading-relaxed">{data.summary}</p>
            <ul className="space-y-2.5 pt-2 text-sm font-bold text-slate-800">
              {data.bullets.map((b) => (
                <li key={b} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-4">
              <Link
                to={data.launchTo}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D45A1A] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#b84710] transition"
              >
                <span>{data.launchLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/symbol-friendly"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-5 py-3 text-sm font-extrabold text-slate-900 hover:bg-white transition"
              >
                <span>5-Step Accreditation</span>
              </Link>
            </div>
          </div>
        </section>

        {/* All 8 Sectors Quick Switcher */}
        <section className="px-6 py-12">
          <div className="mx-auto max-w-5xl">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Explore All 8 Spark Sectors:
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Adult Social Care & CQC', to: '/sectors/adult-social-care' },
                { label: 'NHS & Acute Health', to: '/sectors/nhs-health' },
                { label: 'SEND & Education', to: '/sectors/send-education' },
                { label: 'Families & Carers', to: '/sectors/families-carers' },
                { label: 'Local Authorities & Housing', to: '/sectors/local-authorities' },
                { label: 'Charities & Community', to: '/sectors/charities-community' },
                { label: 'Venues, Museums & Transport', to: '/sectors/venues-transport' },
                { label: 'Architects & Signage', to: '/sectors/architects-signage' },
                { label: 'International', to: '/international' },
              ].map((nav) => (
                <Link
                  key={nav.to}
                  to={nav.to}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:border-[#D45A1A] hover:text-[#D45A1A] transition"
                >
                  {nav.label}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};
