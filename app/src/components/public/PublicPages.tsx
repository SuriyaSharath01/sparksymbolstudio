import { KioskTalkerView } from './KioskTalkerView';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FileSpreadsheet,
  Lock,
  Printer,
  ShieldCheck,
  Clock,
  Compass,
  Heart,
  Sparkles,
  X,
} from 'lucide-react';
import { PublicLayout } from './PublicLayout';
import { SparkSymbol } from '../common/SparkSymbol';
import { CORE_CARDS } from '../../data/core-cards';
import { RESOURCE_REGISTRY_LIST, type SupportPack } from '../../data/resource-registry';
import { exportCQCEvidence } from '../../utils/cqcExport';

const NON_READER_WORDS = [
  { term: 'förberedelse', clue: 'Getting ready before a change', plain: 'Prepare' },
  { term: 'vårdplan', clue: 'Daily care and support guide', plain: 'Care Plan' },
  { term: 'överkänslighet', clue: 'Strong reaction to noise or light', plain: 'Sensory Overload' },
  { term: 'tillgänglighet', clue: 'Easy to reach and understand', plain: 'Accessibility' },
  { term: 'samtycke', clue: 'Clear agreement and choice', plain: 'Consent' },
  { term: 'återhämtning', clue: 'Rest and calm recovery time', plain: 'Calm Down' },
];

export const AboutSymbolsPage: React.FC = () => {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const toggleReveal = (term: string) => {
    setRevealed((prev) => ({ ...prev, [term]: !prev[term] }));
  };

  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-[#F7F7F5] text-slate-900 border-b border-slate-200 py-16 px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(227,108,43,0.12)_0%,transparent_72%)] blur-2xl"
        />
        <div className="relative mx-auto max-w-5xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#9A3D12] mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Symbol Literacy &amp; Clinical Practice</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.04] mb-4 text-slate-900">
            About Symbols, Comprehension &amp; UK Legal Duties
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
            Symbols pair clear visual concepts with concise text so adults, children, and patients
            with communication or literacy barriers can understand information and make informed choices.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-14 space-y-16">
        {/* 6-Card Visual Hub (SEND Symbol Boards-style plain-English orientation) */}
        <section aria-label="Explore symbol topics" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A]">
                Start Here
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-slate-950">
                Everything you need to know about symbols
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Plain-English guides for care teams, schools &amp; families
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: 'Introduction to Symbols',
                desc: 'What symbols are, why they stay permanent unlike spoken words, and how they reduce overload.',
                src: '/symbols/spark-core/listen.svg',
                href: '#clinical-rules',
              },
              {
                title: 'The Rupam Symbol System',
                desc: 'Four graded levels of support — from single doorway prompts to full Easy Read care plans.',
                src: '/symbols/spark-core/choice.webp',
                href: '#symbol-levels',
              },
              {
                title: 'Who Uses Symbols',
                desc: 'Supporting autism, learning disabilities, aphasia, dyslexia, and English as an Additional Language.',
                src: '/symbols/spark-core/we.svg',
                href: '#who-uses',
              },
              {
                title: "What's It Like to Be a Non-Reader?",
                desc: 'Try our 10-second interactive empathy check to experience unfamiliar text without symbols.',
                src: '/symbols/spark-core/ask.svg',
                href: '#non-reader-test',
              },
              {
                title: 'How Symbols Are Used',
                desc: 'Five practical steps to embed visual boards, lanyards, and QR talkers across your service.',
                src: '/symbols/spark-core/home.svg',
                href: '#organisation-pathway',
              },
              {
                title: 'Free Printable Packs & Guides',
                desc: 'Download ready-made UK hospital passports, routine boards, and CQC/AIS practice guides.',
                src: '/symbols/spark-core/clinic.svg',
                to: '/resources',
              },
            ].map((card) =>
              card.to ? (
                <Link
                  key={card.title}
                  to={card.to}
                  className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-[#D45A1A]"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#F7F7F5] p-2">
                    <SparkSymbol src={card.src} alt="" className="h-10 w-10" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-black text-slate-950 group-hover:text-[#D45A1A] transition">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{card.desc}</p>
                  </div>
                </Link>
              ) : (
                <a
                  key={card.title}
                  href={card.href}
                  className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-[#D45A1A]"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#F7F7F5] p-2">
                    <SparkSymbol src={card.src} alt="" className="h-10 w-10" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-black text-slate-950 group-hover:text-[#D45A1A] transition">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{card.desc}</p>
                  </div>
                </a>
              ),
            )}
          </div>
        </section>

        <section id="who-uses" className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              title: 'Adults & Children with Learning Disabilities or Autism',
              text: 'Visual supports reduce reliance on dense written text or fleeting spoken instructions, supporting autonomy, routine predictability, and emotional regulation.',
            },
            {
              title: 'People with Aphasia, Stroke or Neuro-Conditions',
              text: 'Clear symbol boards and touch-to-speak talkers help individuals express pain, choices, and everyday needs when speech is limited or fatigued.',
            },
            {
              title: 'Dyslexia & Low Functional Literacy',
              text: 'Pairing structured text with calm layouts, dyslexia-friendly fonts (OpenDyslexic / Lexend), and symbols lowers cognitive load.',
            },
            {
              title: 'English as an Additional Language (EAL)',
              text: 'Shared visual concepts bridge language gaps in care homes, clinics, and classrooms while supporting bilingual understanding.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
              <h2 className="text-base font-extrabold text-slate-900 mb-2">{item.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </section>

        <section id="non-reader-test" className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#D45A1A]">
                Interactive Experience
              </div>
              <h2 className="text-2xl font-black text-slate-950">
                What does unfamiliar text feel like?
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Tap any card below to reveal plain-English meaning and visual context.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const allOpen = NON_READER_WORDS.every((w) => revealed[w.term]);
                const next: Record<string, boolean> = {};
                NON_READER_WORDS.forEach((w) => {
                  next[w.term] = !allOpen;
                });
                setRevealed(next);
              }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 transition"
            >
              Toggle All Meanings
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {NON_READER_WORDS.map((item) => {
              const isOpen = Boolean(revealed[item.term]);
              return (
                <button
                  key={item.term}
                  type="button"
                  onClick={() => toggleReveal(item.term)}
                  className={`text-left rounded-2xl border-2 p-4 transition ${
                    isOpen
                      ? 'border-emerald-500 bg-white shadow-sm'
                      : 'border-slate-200 bg-white hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-base font-extrabold text-slate-900">{item.term}</span>
                    {isOpen ? (
                      <Eye className="h-4 w-4 text-emerald-700 shrink-0" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                  </div>
                  {isOpen ? (
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-emerald-800">{item.plain}</div>
                      <div className="text-xs text-slate-600">{item.clue}</div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500">Tap to decode meaning</div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section id="clinical-rules" className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-xl font-extrabold text-slate-900">Good Symbol Content Rules</h2>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D45A1A] mt-0.5 shrink-0" />
                <span>Use plain, direct English and keep sentences concise (ideally 8 symbols or fewer per line).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D45A1A] mt-0.5 shrink-0" />
                <span>Hide or simplify abstract filler words when they clutter comprehension.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D45A1A] mt-0.5 shrink-0" />
                <span>Keep symbol choices consistent across routines, care plans, and signage.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-xl font-extrabold text-slate-900">UK Legal &amp; Standard Alignment</h2>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
                <span><strong>Equality Act 2010:</strong> Reasonable adjustments to make information and services accessible.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
                <span><strong>NHS Accessible Information Standard (AIS):</strong> Identifying, recording, meeting, and reviewing accessible communication needs.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
                <span><strong>CQC Regulation 9:</strong> Person-centred care tailored to individual communication preferences.</span>
              </li>
            </ul>
          </div>
        </section>

        <section id="symbol-levels" className="space-y-6">
          <div className="max-w-2xl">
            <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-1.5">
              Good Symbol Content Standard
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
              Four clinical levels of symbol support—built into one studio
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Match the right level of visual support to the reader—from single key symbols on signage to fully symbolised Easy Read care plans.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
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
            ].map((m) => (
              <div key={m.step} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <span className="text-xs font-black tracking-widest text-[#D45A1A]">{m.step}</span>
                <h3 className="mt-1.5 text-base font-extrabold text-slate-950">{m.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{m.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {[
              { icon: Clock, title: 'Permanent, Not Fleeting', desc: 'Spoken words vanish the second they are said; symbols stay visible for processing.' },
              { icon: Heart, title: 'Lowers Anxiety & Distress', desc: 'Predictable visual transitions calm sensory overload before escalation starts.' },
              { icon: Eye, title: 'Zero Unwanted Clutter', desc: 'Unlike busy photographs, symbols isolate a single clear meaning without tone.' },
              { icon: Compass, title: 'Builds Real Independence', desc: 'Empowers people to make genuine choices and navigate rooms or appointments.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-[#D45A1A]">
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
        </section>

        <section id="organisation-pathway" className="rounded-3xl bg-white text-slate-900 p-7 sm:p-9 border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#9A3D12] mb-1.5">
                Symbol-Friendly Organisation Criteria
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                Five steps to embed accessible communication across your service
              </h2>
            </div>
            <Link
              to="/trust"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#9A3D12] hover:bg-orange-50 transition shrink-0"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Governance &amp; DPIA Hub</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {[
              { num: '01', title: 'Define', desc: 'Establish communication needs across residents, patients, or pupils.' },
              { num: '02', title: 'Create', desc: 'Build consistent A4 boards, lanyards, and Easy Read sheets in minutes.' },
              { num: '03', title: 'Onboard', desc: 'Equip every shift worker and teacher with zero-install browser access.' },
              { num: '04', title: 'Embed', desc: 'Deploy printed wall sheets alongside scannable QR live talkers.' },
              { num: '05', title: 'Embrace', desc: 'Review every 3 months with built-in CQC Reg 9 & NHS AIS evidence.' },
            ].map((step) => (
              <div key={step.num} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-black tracking-widest text-[#9A3D12]">{step.num}</div>
                <h3 className="mt-1.5 text-base font-black text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white text-slate-900 p-7 border border-slate-200">
          <div>
            <h3 className="text-lg font-black">Ready to build symbol supports in practice?</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Open Rupam Studio or browse ready-made care and routine packs.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/resources"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 transition"
            >
              Browse Resources
            </Link>
            <Link
              to="/studio"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E36C2B] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#c85a1e] transition"
            >
              <span>Open Rupam Studio</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

interface SectorPageProps {
  sectorKey: 'adult-social-care' | 'nhs-health' | 'send-education' | 'families-carers';
}

const SECTOR_NAV_TABS: { key: SectorPageProps['sectorKey']; label: string; to: string }[] = [
  { key: 'adult-social-care', label: 'Adult Social Care', to: '/sectors/adult-social-care' },
  { key: 'nhs-health', label: 'NHS & Acute Health', to: '/sectors/nhs-health' },
  { key: 'send-education', label: 'SEND & Schools', to: '/sectors/send-education' },
  { key: 'families-carers', label: 'Families & Carers', to: '/sectors/families-carers' },
];

const SECTOR_CONTENT: Record<
  SectorPageProps['sectorKey'],
  {
    badge: string;
    title: string;
    lead: string;
    bullets: string[];
    ctaLabel: string;
    studioSeedTo: string;
    secondaryTo: string;
    secondaryLabel: string;
    useCases: { title: string; detail: string; launchTo: string }[];
  }
> = {
  'adult-social-care': {
    badge: 'Adult Social Care & Supported Living',
    title: 'Built for Registered Managers, PBS Leads & frontline support teams',
    lead: 'Turn daily Nourish and Datix shift notes into person-centred A4 routine boards, Hospital Grab Sheets, and dated CQC Reg 9 review evidence in under 60 seconds.',
    bullets: [
      'Runs in any browser on locked-down care home and supported-living PCs — zero Windows installs or per-seat licence keys.',
      'Built-in +3-month review stamps and one-click CQC Regulation 9 / NHS AIS Step 6 evidence CSV exports.',
      'Zero-PII local browser storage with portable Open Board Format (.obf) exports so resident preferences stay with your service.',
    ],
    ctaLabel: 'Launch Shift Board in Studio',
    studioSeedTo: '/studio?sentence=Wash%20hands%20drink%20tea',
    secondaryTo: '/trust',
    secondaryLabel: 'Manager DPIA & CQC Hub',
    useCases: [
      {
        title: 'Shift Handover & Morning Routine',
        detail: '2×2 or 3×2 A4 visual schedules laminated for bedrooms and communal kitchens.',
        launchTo: '/studio?sentence=Wash%20hands%20drink%20tea',
      },
      {
        title: 'Urgent Hospital Transfer Passport',
        detail: '1-page NHS AIS handover with a scannable Paramedic Scan-to-Talk QR bridge.',
        launchTo: '/studio?sentence=Go%20hospital%20nurse%20safe',
      },
      {
        title: 'Sensory & Co-Regulation Check-In',
        detail: 'Low-arousal check-in flow for quiet spaces and de-escalation.',
        launchTo: '/calm',
      },
    ],
  },
  'nhs-health': {
    badge: 'NHS, Acute Care & Emergency',
    title: 'Clear visual communication under clinical & sensory pressure',
    lead: 'Help patients communicate pain, symptoms, and preferences during outpatient clinics, diagnostics, ambulance transfers, and ward stays.',
    bullets: [
      '1-page A4 Hospital Grab Sheets paired with a high-contrast 6-tile Paramedic Kiosk Talker (EN, PL, RO, PA).',
      'Now / Next / Then procedure sequences to lower anxiety before blood tests, scans, or observations.',
      'Works offline inside NHS trust firewalls without external cloud accounts or patient data uploads.',
    ],
    ctaLabel: 'Launch Hospital Pack in Studio',
    studioSeedTo: '/studio?sentence=Go%20hospital%20nurse%20safe',
    secondaryTo: '/kiosk',
    secondaryLabel: 'Open Live Kiosk Talker',
    useCases: [
      {
        title: 'A&E & Ward Triage Talker',
        detail: 'High-contrast Yes, No, Pain, Toilet, Help & Finished board with multilingual voice.',
        launchTo: '/kiosk',
      },
      {
        title: 'Clinic Visit Symbol Writer',
        detail: 'Plain-English appointment letters and Easy Read discharge summaries on A4.',
        launchTo: '/studio?tab=easyread',
      },
      {
        title: 'Pocket Lanyard Keyring Cards',
        detail: '6-up cut-and-punch keyring cards for triage nurses and liaison teams.',
        launchTo: '/studio?sentence=Wait%20quiet%20listen%20help',
      },
    ],
  },
  'send-education': {
    badge: 'SEND, Primary, SaLT & Early Years',
    title: 'Visual timetables, Now/Next boards & SaLT Easy Read authoring',
    lead: 'Built for SENCOs, Teaching Assistants, and Speech & Language Therapists who need instant UK vocabulary, Colourful Semantics, and printable classroom aids without waiting days for activation codes.',
    bullets: [
      'Fitzgerald Key grammar borders, 5-point feelings scales, and live Symbol Writer A4 with ≤8 symbols/line linting.',
      'OpenDyslexic font toggle and calm cream/pastel paper tints for visual stress reduction.',
      'Unlimited classroom and parent-home printing with zero 100-symbol distribution caps or watermarks.',
    ],
    ctaLabel: 'Open Symbol Writer A4',
    studioSeedTo: '/studio?tab=easyread',
    secondaryTo: '/resources',
    secondaryLabel: 'Browse Classroom Packs',
    useCases: [
      {
        title: 'Symbol Writer Easy Read Sheets',
        detail: 'Type stories or instructions and watch Rupam symbols attach above every word.',
        launchTo: '/studio?tab=easyread',
      },
      {
        title: 'Now & Next Transition Boards',
        detail: 'Clear two-step visual prompts to support smooth classroom transitions.',
        launchTo: '/studio?sentence=Wait%20quiet%20listen%20help',
      },
      {
        title: '5cm × 5cm PECS / Velcro Tiles',
        detail: 'True-size square communication tiles with dashed guillotine cut-lines.',
        launchTo: '/studio',
      },
    ],
  },
  'families-carers': {
    badge: 'Families, Carers & Home',
    title: 'Practical communication tools at home without subscription lock-in',
    lead: 'Create personalised home routines, choice boards, and touch-to-speak tablet talkers that run offline on any iPad, phone, or laptop.',
    bullets: [
      'Use the exact same clear symbols at home as in school or care settings for total consistency.',
      'Turn any iPad or phone into a high-contrast touch-to-speak talker in one tap.',
      'Save portable .obf files onto your own device—never locked behind a recurring paywall.',
    ],
    ctaLabel: 'Start Building at Home',
    studioSeedTo: '/studio?sentence=I%20want%20cup%20tea',
    secondaryTo: '/about-symbols#non-reader-test',
    secondaryLabel: 'Try Non-Reader Test',
    useCases: [
      {
        title: 'Mealtime & Drink Choice Board',
        detail: 'Simple 2×2 visual choice grid so non-verbal family members can point or tap.',
        launchTo: '/studio?sentence=I%20want%20cup%20tea',
      },
      {
        title: 'Outing & Appointment Prep Strip',
        detail: 'Step-by-step visual sequence before doctor, dentist, or shopping trips.',
        launchTo: '/studio?sentence=Go%20hospital%20nurse%20safe',
      },
      {
        title: 'Tablet Touch-to-Speak Talker',
        detail: 'Full-screen offline communication board with natural UK English voice.',
        launchTo: '/kiosk',
      },
    ],
  },
};

const SECTOR_QUOTE_PLANS = [
  {
    id: 'single-site',
    name: 'Single Site Licence (Care Home / School / Clinic)',
    billing: 'Annual Site Licence (Unlimited Staff on Site)',
    priceLabel: '£348.00 / year (£29/month equivalent)',
    includes:
      'Unlimited Rupam Writer + Rupam Studio + Kiosk Talker, CQC Reg 9 3-month review stamps, Hospital Passport QR, zero 100-symbol caps.',
  },
  {
    id: 'multi-site',
    name: 'Multi-Site Organisation Pack (Up to 5 Sites)',
    billing: 'Annual Group Licence',
    priceLabel: '£1,068.00 / year (£89/month equivalent)',
    includes:
      'Everything in Single Site across up to 5 locations, shared sector packs, Symbol-Friendly badge kit, and priority onboarding.',
  },
];

export const SectorPage: React.FC<SectorPageProps> = ({ sectorKey }) => {
  const data = SECTOR_CONTENT[sectorKey];
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteOrgName, setQuoteOrgName] = useState('Meadowview Care Service');
  const [quoteManagerRole, setQuoteManagerRole] = useState('Registered Manager / Lead');
  const [quotePoRef, setQuotePoRef] = useState('');
  const [quotePlanId, setQuotePlanId] = useState(SECTOR_QUOTE_PLANS[0].id);

  const selectedPlan =
    SECTOR_QUOTE_PLANS.find((p) => p.id === quotePlanId) || SECTOR_QUOTE_PLANS[0];
  const todayUk = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <PublicLayout>
      <div className="spark-sector-body">
        <section className="border-b border-slate-200 bg-white py-14 px-6">
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-wrap gap-2 mb-6">
              {SECTOR_NAV_TABS.map((tab) => {
                const active = tab.key === sectorKey;
                return (
                  <Link
                    key={tab.key}
                    to={tab.to}
                    className={`min-h-10 inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-[#F7F7F5] text-slate-700 hover:border-[#D45A1A] hover:text-slate-950'
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-3">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
              <span>{data.badge} · NHS AIS 6-Step &amp; CQC Reg 9 Ready</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.06] text-slate-950 mb-4">
              {data.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl mb-7">
              {data.lead}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={data.studioSeedTo}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D45A1A] px-6 py-3.5 text-sm font-extrabold text-white shadow-xs hover:bg-[#b84710] transition"
              >
                <span>{data.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setQuoteModalOpen(true)}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-extrabold text-slate-900 hover:border-[#D45A1A] transition"
              >
                <Printer className="h-4 w-4 text-[#D45A1A]" />
                <span>Download Manager Quote (PDF)</span>
              </button>
              <Link
                to={data.secondaryTo}
                className="inline-flex min-h-12 items-center rounded-xl border border-slate-200 bg-[#F7F7F5] px-5 py-3.5 text-sm font-bold text-slate-800 hover:bg-slate-100 transition"
              >
                {data.secondaryLabel}
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-14 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {data.useCases.map((uc) => (
              <Link
                key={uc.title}
                to={uc.launchTo}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#D45A1A] hover:shadow-md"
              >
                <div>
                  <h3 className="text-base font-black text-slate-950 group-hover:text-[#D45A1A] transition mb-2">
                    {uc.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{uc.detail}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#D45A1A]">
                  <span>Open template</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
            <h2 className="text-xl font-black text-slate-950">Key Operational &amp; Clinical Benefits</h2>
            <ul className="space-y-3 text-sm text-slate-700">
              {data.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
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
                <label htmlFor="sector-quote-org" className="block text-xs font-bold text-slate-700 mb-1">
                  Service / School / Trust Name
                </label>
                <input
                  id="sector-quote-org"
                  type="text"
                  value={quoteOrgName}
                  onChange={(e) => setQuoteOrgName(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="sector-quote-role" className="block text-xs font-bold text-slate-700 mb-1">
                  Prepared For (Role)
                </label>
                <input
                  id="sector-quote-role"
                  type="text"
                  value={quoteManagerRole}
                  onChange={(e) => setQuoteManagerRole(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="sector-quote-plan" className="block text-xs font-bold text-slate-700 mb-1">
                  Licence Tier
                </label>
                <select
                  id="sector-quote-plan"
                  value={quotePlanId}
                  onChange={(e) => setQuotePlanId(e.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
                >
                  {SECTOR_QUOTE_PLANS.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sector-quote-po" className="block text-xs font-bold text-slate-700 mb-1">
                  Purchase Order Ref (Optional)
                </label>
                <input
                  id="sector-quote-po"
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

export const ResourcesPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const filtered: SupportPack[] = RESOURCE_REGISTRY_LIST.filter((r) => {
    const sectorMatch =
      selectedSector === 'All' ||
      r.sector === selectedSector ||
      (selectedSector === 'Dual-Language / EAL' && Array.isArray(r.languages) && r.languages.length > 0);
    if (!sectorMatch) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      (r.sector ? r.sector.toLowerCase().includes(q) : false) ||
      (r.languages ? r.languages.some((l) => l.toLowerCase().includes(q)) : false) ||
      r.steps.some((s) => s.label.toLowerCase().includes(q) || s.instruction.toLowerCase().includes(q))
    );
  });

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white text-slate-900 py-14 px-6">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D45A1A] mb-2">
              Ready-Made Care &amp; Routine Library
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
              Symbol Resource Packs
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
              Explore structured communication routines and open any pack directly inside Rupam Studio to customise, print A4/Pocket sheets, or run in Kiosk mode.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/studio?tab=packs"
                className="inline-flex min-h-12 min-w-12 items-center gap-2 rounded-xl bg-[#D45A1A] px-5 py-3 text-xs font-extrabold text-white hover:bg-[#b84710] transition"
              >
                <span>Open Resource Packs</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/studio?tab=easyread"
                className="inline-flex min-h-12 min-w-12 items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-xs font-bold text-slate-900 hover:border-[#D45A1A] hover:bg-white transition"
              >
                <span>Create Easy Read</span>
                <ArrowRight className="h-4 w-4 text-[#D45A1A]" />
              </Link>
            </div>
          </div>
          <div className="w-full md:w-80">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter packs (e.g. routine, NHS, Telugu)..."
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#D45A1A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
        <div className="mx-auto max-w-7xl mt-6 flex flex-wrap gap-2">
          {['All', 'Adult Social Care', 'NHS & Health', 'SEND Education', 'Dual-Language / EAL'].map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSelectedSector(sec)}
              className={`min-h-10 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                selectedSector === sec
                  ? 'bg-[#D45A1A] text-white'
                  : 'border border-slate-200 bg-[#F7F7F5] text-slate-700 hover:border-[#D45A1A] hover:text-slate-950'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 pt-10 pb-2">
        <div className="rounded-3xl border border-orange-200 bg-white p-6 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#D45A1A]">
                Instant Printable Starter Packs
              </p>
              <h2 className="text-xl font-black text-slate-950">
                Print Free in 60 Seconds — Zero Sign-Up Required
              </h2>
            </div>
            <Link
              to="/pricing"
              className="text-xs font-extrabold text-[#D45A1A] hover:underline"
            >
              Need site-wide access for your team? View UK Pricing →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {[
              {
                title: 'Hospital Passport',
                sub: '1-Page A4 + Offline QR',
                src: '/symbols/spark-core/hospital.webp',
                to: '/studio?tab=hospital-passport',
              },
              {
                title: 'Morning Routine',
                sub: 'Laminate A4 Care Grid',
                src: '/symbols/spark-core/handwashing.webp',
                to: '/studio?sentence=Wash%20hands%20drink%20tea',
              },
              {
                title: 'Pain & Feelings Scale',
                sub: '5-Point Visual Check',
                src: '/symbols/spark-core/medicine.webp',
                to: '/studio?tab=packs',
              },
              {
                title: 'Calm Space Check-In',
                sub: 'Low-Arousal Co-Regulation',
                src: '/symbols/spark-core/calm.svg',
                to: '/calm',
              },
              {
                title: 'Non-Reader Test',
                sub: '10-Sec Team Empathy Tool',
                src: '/symbols/spark-core/ask.svg',
                to: '/about-symbols#non-reader-test',
              },
            ].map((lead) => (
              <Link
                key={lead.title}
                to={lead.to}
                className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F7F7F5] p-3.5 transition hover:border-[#D45A1A] hover:bg-white"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5">
                  <SparkSymbol src={lead.src} alt={lead.title} className="h-8 w-8" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black leading-snug text-slate-950 group-hover:text-[#D45A1A]">
                    {lead.title}
                  </div>
                  <div className="truncate text-[11px] font-semibold text-slate-500">
                    {lead.sub}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pack) => {
            return (
              <div
                key={pack.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4 hover:border-[#E36C2B]/60 hover:shadow-md transition"
              >
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#B84710] mb-1">
                    {pack.category}
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900">{pack.title}</h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {pack.steps[0]?.instruction || 'Structured visual support sequence ready for studio customisation and A4/Pocket printing.'}
                  </p>
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {pack.steps.slice(0, 4).map((step) => {
                      const stepSrc =
                        step.symbol ||
                        (step.coreCardId ? CORE_CARDS[step.coreCardId]?.imageSrc : undefined);
                      return (
                        <div
                          key={step.id}
                          className="flex flex-col items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50/80 p-2 text-center"
                        >
                          <div className="flex h-10 w-10 items-center justify-center">
                            {stepSrc ? (
                              <SparkSymbol
                                src={stepSrc}
                                alt={step.label}
                                className="h-10 w-10"
                              />
                            ) : (
                              <Sparkles aria-hidden="true" className="h-6 w-6 text-[#D45A1A]" />
                            )}
                          </div>
                          <span className="mt-1.5 line-clamp-1 w-full text-[11px] font-bold text-slate-800">
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {pack.steps.length > 4 && (
                    <div className="mt-2 text-[11px] font-semibold text-slate-500">
                      +{pack.steps.length - 4} additional symbol steps included in pack
                    </div>
                  )}
                </div>

                <Link
                  to="/studio?tab=packs"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#E36C2B] transition"
                >
                  <span>Open in Rupam Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </PublicLayout>
  );
};

const AIS_COMPLIANCE_MATRIX = [
  {
    step: 'AIS Step 1 · Identify',
    requirement: 'Identify communication & sensory support needs at admission or shift handover.',
    sparkEvidence: 'Resident DNA & Visual Format Selector (Colour, High-Contrast, Crisp Mono, OpenDyslexic).',
  },
  {
    step: 'AIS Step 2 · Record',
    requirement: 'Record communication preferences consistently without exposing unnecessary PII.',
    sparkEvidence: 'Zero-PII local profiles using initials/codes only; portable Open Board Format (.obf) files.',
  },
  {
    step: 'AIS Step 3 · Flag',
    requirement: 'Make urgent communication & swallow safety visible across teams and ambulance transfers.',
    sparkEvidence: '1-Page A4 Hospital Grab Sheet with top-right Scan-to-Talk Paramedic QR Bridge (EN/PL/RO/PA).',
  },
  {
    step: 'AIS Step 4 & 5 · Share & Meet',
    requirement: 'Provide information in accessible formats during daily care, clinics, and hospital visits.',
    sparkEvidence: '1:1 A4 Wall Boards, Symbol Writer Easy Read sheets, 6-up Lanyards, and offline Kiosk Talker.',
  },
  {
    step: 'AIS Step 6 · Review (CQC Reg 9)',
    requirement: 'Evidence regular 3-month reviews of person-centred communication supports for CQC inspection.',
    sparkEvidence: 'Automatic +3-month Clinical Review Footer on printouts & 1-click AIS Step 6 CSV audit export.',
  },
];

export const TrustPage: React.FC = () => {
  const [sampleExported, setSampleExported] = useState(false);
  const [briefExported, setBriefExported] = useState(false);

  const handleSampleCsvExport = () => {
    const today = new Date().toISOString().slice(0, 10);
    exportCQCEvidence([
      {
        id: 'ais-sample-1',
        residentInitials: 'R.A.',
        createdAt: today,
        lastReviewedAt: today,
        nextReviewDue: '2027-03-02',
        profile: {
          fontFamily: 'opendyslexic',
          pageBackground: '#F5F0E6',
          symbolSet: 'mixed',
          requiresLowArousal: true,
          requiresHighContrast: false,
          customPhotoBindings: {},
        },
        reviewLog: [
          {
            reviewedAt: today,
            reviewedBy: 'Care Lead',
            notes: 'AIS Step 6 communication review verified',
          },
        ],
      },
    ]);
    setSampleExported(true);
  };

  const handleDownloadManagerBrief = () => {
    setBriefExported(true);
    window.setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white text-slate-900 py-14 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900 mb-4">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
            <span>Procurement, Information Governance &amp; CQC Reg 9 Compliance</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.06] text-slate-950 mb-4">
            Zero-PII Architecture, DPIA Readiness &amp; CQC / AIS Support
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl mb-7">
            Built for UK care directors, NHS clinical leads, and IT governance officers who need
            zero-risk UK GDPR compliance, offline ward resilience, and inspection-ready audit proof.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadManagerBrief}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D45A1A] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-xs hover:bg-[#b84710] transition"
            >
              <Download className="h-4 w-4" />
              <span>{briefExported ? 'Manager Brief Opened' : 'Print / Save 1-Page Manager DPIA Brief'}</span>
            </button>
            <button
              type="button"
              onClick={handleSampleCsvExport}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs sm:text-sm font-bold text-slate-800 hover:border-[#D45A1A] transition"
            >
              <FileSpreadsheet className="h-4 w-4 text-teal-700" />
              <span>{sampleExported ? 'Sample AIS CSV Downloaded' : 'Download Sample CQC / AIS CSV'}</span>
            </button>
            <Link
              to="/studio?tab=packs"
              className="inline-flex min-h-12 min-w-12 items-center gap-2 rounded-xl border border-slate-200 bg-[#F7F7F5] px-5 py-3 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-100 transition"
            >
              <Sparkles className="h-4 w-4 text-[#D45A1A]" />
              <span>Open Resource Packs</span>
            </Link>
            <Link
              to="/studio?tab=easyread"
              className="inline-flex min-h-12 min-w-12 items-center gap-2 rounded-xl border border-slate-200 bg-[#F7F7F5] px-5 py-3 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-100 transition"
            >
              <FileCheck2 className="h-4 w-4 text-[#D45A1A]" />
              <span>Create Easy Read</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-14 space-y-12">
        <section id="zero-pii" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <Lock className="h-6 w-6 text-slate-900 mb-3" />
            <h2 className="text-base font-extrabold text-slate-900 mb-2">Zero-PII Local Processing</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Resident profiles, custom word lists, and local photos stay in browser storage / IndexedDB on the staff device rather than being uploaded to external servers.
            </p>
          </div>
          <div id="cqc-ais" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <ShieldCheck className="h-6 w-6 text-emerald-700 mb-3" />
            <h2 className="text-base font-extrabold text-slate-900 mb-2">AIS Step 6 &amp; CQC Reg 9</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Record communication format preferences, +3-month review dates, and resident initials so care teams can demonstrate ongoing Accessible Information Standard compliance.
            </p>
          </div>
          <div id="licensing" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <FileCheck2 className="h-6 w-6 text-[#D45A1A] mb-3" />
            <h2 className="text-base font-extrabold text-slate-900 mb-2">Open Standards &amp; Licensing</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Combines commercial-safe open symbol sets (CC BY-SA 4.0 and OpenMoji) with portable Open Board Format (.obf) exports—zero 100-symbol distribution caps.
            </p>
          </div>
        </section>

        {/* NHS AIS Steps 1-6 & CQC Regulation 9 Mapping Table */}
        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#D45A1A]">
              Inspection &amp; Clinical Governance Matrix
            </div>
            <h2 className="mt-1 text-xl font-black text-slate-950">
              How Rupam Maps to NHS AIS (DCB1605) &amp; CQC Regulation 9
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-slate-700">
                  <th className="py-3.5 px-6 font-extrabold">Standard Requirement</th>
                  <th className="py-3.5 px-6 font-extrabold">What Inspectors Look For</th>
                  <th className="py-3.5 px-6 font-extrabold text-slate-950">How Rupam Delivers It</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {AIS_COMPLIANCE_MATRIX.map((row) => (
                  <tr key={row.step}>
                    <td className="py-4 px-6 font-extrabold text-slate-900 whitespace-nowrap">
                      {row.step}
                    </td>
                    <td className="py-4 px-6 text-slate-600">{row.requirement}</td>
                    <td className="py-4 px-6 font-semibold text-slate-900">{row.sparkEvidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* IT & DPIA Technical Safeguards */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-950">
                IT Security &amp; Data Protection Impact Assessment (DPIA) Summary
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Designed to pass NHS Trust and care provider Information Governance sign-off without complex vendor onboarding:
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
            >
              <Printer className="h-4 w-4" />
              <span>Print Governance Page</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <strong className="block text-slate-900 mb-1">1. Data Minimisation by Design</strong>
              Staff use initials or care reference codes rather than full names or NHS numbers. Hospital Grab Sheet clinical notes stay in volatile RAM only and clear immediately after printing.
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <strong className="block text-slate-900 mb-1">2. Offline Service Worker Continuity</strong>
              Core assets, fonts, and symbol manifests cache locally on first load so wards, ambulances, and community outings stay 100% operational without Wi-Fi.
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <strong className="block text-slate-900 mb-1">3. Zero-PII QR Bridge Encoding</strong>
              QR codes printed on A4 sheets encode compressed symbol identifiers inside the URL fragment (<code className="text-xs">#v1=...</code>), which browsers never transmit to HTTP servers.
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <strong className="block text-slate-900 mb-1">4. Zero Vendor Lock-In (.obf Standard)</strong>
              Every board exports and imports using the open <code className="text-xs">.obf</code> communication standard—your service owns its communication assets forever.
            </div>
          </div>
        </section>
      </div>

      {/* PRINT-ONLY A4 MANAGER BRIEF */}
      <div className="hidden print:block w-full max-w-4xl mx-auto p-8 bg-white text-slate-950">
        <div className="border-b-4 border-slate-900 pb-4 mb-6">
          <h1 className="text-3xl font-black uppercase tracking-tight">Rupam</h1>
          <h2 className="text-lg font-bold text-slate-700 mt-1">
            Executive Procurement, DPIA &amp; CQC Governance Brief
          </h2>
          <p className="text-xs font-semibold text-slate-500 mt-1.5">
            Generated: {new Date().toLocaleDateString('en-GB')}
          </p>
        </div>

        <div className="space-y-5 text-xs leading-relaxed text-slate-800">
          <section>
            <h3 className="font-black text-sm text-slate-900 mb-1.5 border-b border-slate-300 pb-1">
              1. Zero-PII &amp; UK GDPR Data Architecture
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Zero Server Storage:</strong> No resident names, NHS numbers, dates of birth,
                or care notes are transmitted to or stored on external servers.
              </li>
              <li>
                <strong>Local Device Processing:</strong> Boards, photos, and preferences stay in local
                browser storage / IndexedDB and export as open <code className="text-[11px]">.obf</code> files.
              </li>
              <li>
                <strong>Memory-Only Hospital Grab Sheets:</strong> Clinical handover notes stay in
                temporary screen memory for that single printout only and are never persisted.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-black text-sm text-slate-900 mb-1.5 border-b border-slate-300 pb-1">
              2. Regulatory &amp; Inspection Alignment
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>CQC Regulation 9 (Person-Centred Care):</strong> Automatic +3-month review
                footer on A4 sheets and 1-click CSV export for inspection evidence.
              </li>
              <li>
                <strong>NHS Accessible Information Standard (DCB1605):</strong> Supports Steps 1–6
                (Identify, Record, Flag, Share, Meet, and Review) including 1-page Hospital Transfer Grab Sheets.
              </li>
              <li>
                <strong>Equality Act 2010:</strong> Delivers immediate reasonable adjustments without
                per-PC desktop installs.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-black text-sm text-slate-900 mb-1.5 border-b border-slate-300 pb-1">
              3. Commercial &amp; IT Deployment Advantages
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Zero Windows .exe/.msi installs; runs in Chrome, Edge, or Safari on Mac, PC &amp; iPad.</li>
              <li>Offline Service Worker continuity for wards, basements, and community outings.</li>
              <li>Zero 100-symbol distribution caps and zero supplier watermarks on printouts.</li>
            </ul>
          </section>
        </div>

        <div className="mt-10 pt-4 border-t border-slate-300 flex justify-between items-center text-[11px] font-bold text-slate-500">
          <span>Rupam · Clinical Governance Document</span>
          <span>Zero-PII · IG Desk: ig@rupam.co.uk</span>
        </div>
      </div>
    </PublicLayout>
  );
};

export const KioskPage: React.FC = () => <KioskTalkerView />;
