import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Volume2,
  Printer,
  Scissors,
  ShieldCheck,
  Image as ImageIcon,
  Palette,
  Type,
  Search,
  UserCheck,
  Sparkles,
  FileText,
  LayoutGrid,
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
  hospital: '/symbols/spark-core/hospital_passport.svg',
  clinic: '/symbols/spark-core/clinic.svg',
  home: '/symbols/spark-core/home.svg',
  safe: '/symbols/spark-core/safe.svg',
  stop: '/symbols/spark-core/stop.webp',
  go: '/symbols/spark-core/go.webp',
  drink: '/symbols/spark-core/drink.webp',
  eat: '/symbols/spark-core/eat.webp',
  wash: '/symbols/spark-core/wash.webp',
  hands: '/symbols/clean_hands.svg',
};

const CORE_AUTHORING_FEATURES = [
  {
    icon: Sparkles,
    title: 'Symbols as you type',
    desc: 'Type plain English sentences and watch clear UK symbols attach automatically—ideal for Easy Read letters, care notes, and visual schedules.',
  },
  {
    icon: ImageIcon,
    title: 'Use your own photos',
    desc: 'Drop real photos of familiar staff, dining rooms, meals, or equipment straight into any cell alongside symbols—stored locally on your device.',
  },
  {
    icon: UserCheck,
    title: 'Customise skin tones & personas',
    desc: 'Switch people symbols to match the individual you support so every sheet feels respectful, inclusive, and age-appropriate.',
  },
  {
    icon: Palette,
    title: 'Change symbol colour & contrast',
    desc: 'Apply Fitzgerald Key colour coding, low-arousal soft tints, or crisp black-and-white high contrast for clear photocopying.',
  },
  {
    icon: Type,
    title: 'Customise symbol text',
    desc: 'Edit labels above or below any tile, simplify small joining words, and switch to clear accessible fonts in one click.',
  },
  {
    icon: Search,
    title: 'Context-sensitive symbols',
    desc: 'Search across your complete Spark Core library and swap any symbol instantly so the exact clinical or everyday meaning is shown.',
  },
];

const TEMPLATE_SHOWCASE = [
  {
    title: 'Visual Timetables',
    tag: 'A4 Portrait / Landscape',
    desc: 'Structured morning, afternoon, and evening shift schedules ready to print and laminate.',
    to: '/studio',
  },
  {
    title: 'Colourful Semantics & Easy Read',
    tag: 'Symbol Writer (A4)',
    desc: 'Colour-coded sentence strips and plain-English care explanations for SaLT and support teams.',
    to: '/studio?tab=easyread',
  },
  {
    title: 'Now & Next / Choice Boards',
    tag: '2, 4, 6 or 12 Cells',
    desc: 'Clear transition prompts and mealtime choice grids with consistent borders and large labels.',
    to: '/studio',
  },
  {
    title: 'Pocket Lanyard & Hospital Cards',
    tag: 'Cut-Line Ready',
    desc: 'Compact keyring communication cards with dashed trim guides for outings and acute appointments.',
    to: '/resources',
  },
];

function classifyTone(word: string): string {
  const w = word.toLowerCase();
  if (['i', 'me', 'my', 'you', 'your', 'we', 'us', 'staff', 'carer', 'nurse', 'doctor'].includes(w)) {
    return 'border-amber-400 bg-amber-50/70 text-amber-950';
  }
  if (['want', 'need', 'go', 'wash', 'eat', 'drink', 'help', 'wait', 'stop', 'open', 'take', 'listen'].includes(w)) {
    return 'border-emerald-500 bg-emerald-50/70 text-emerald-950';
  }
  if (['quiet', 'calm', 'happy', 'sad', 'pain', 'sore', 'tired', 'hot', 'cold', 'safe'].includes(w)) {
    return 'border-sky-400 bg-sky-50/70 text-sky-950';
  }
  return 'border-orange-400 bg-orange-50/60 text-slate-900';
}

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { resolvePersonaSymbol } = usePersona();
  const [symbols, setSymbols] = useState<SymbolAsset[]>(() => getMulberryCatalog());
  const [inputText, setInputText] = useState<string>(PRESET_BOARDS[0].phrase);
  const [heroViewMode, setHeroViewMode] = useState<'a4' | 'lanyard'>('a4');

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
    .slice(0, 12);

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
    navigate(
      phrase
        ? `/studio?tab=easyread&sentence=${encodeURIComponent(phrase)}`
        : '/studio?tab=easyread',
    );
  };

  return (
    <PublicLayout>
      <section className="bg-slate-50 py-14 lg:py-20 px-6 border-b border-slate-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-[#B84710] text-xs font-bold tracking-wide mb-5">
              Browser-Based · No Windows Installs · No 100-Symbol Sharing Caps
            </div>

            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 leading-[1.08] tracking-tight mb-5">
              Create symbol boards &amp; Easy Read sheets in{' '}
              <span className="text-[#D45A1A]">60 seconds.</span>
            </h1>

            <p className="text-lg text-slate-600 mb-8 max-w-xl leading-relaxed">
              Everything care staff, SaLT clinicians, teachers, and managers expect from desktop
              symbol software—rebuilt as a fast, calm browser studio for A4 sheets, visual
              timetables, and pocket lanyard cards.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 mb-8">
              <Link
                to="/studio"
                className="inline-flex items-center justify-center gap-2 bg-[#D45A1A] text-white px-7 py-4 rounded-xl font-bold text-base hover:bg-[#b84710] transition shadow-md"
              >
                <span>Open Staff Studio</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/resources"
                className="inline-flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-800 px-7 py-4 rounded-xl font-bold text-base hover:bg-slate-100 transition"
              >
                <LayoutGrid className="h-5 w-5 text-slate-600" />
                <span>Browse Templates &amp; Packs</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Works offline on iPad, Mac &amp; Windows
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Zero supplier watermarks on printouts
              </span>
            </div>
          </div>

          <div
            id="live-demo"
            className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 flex flex-col"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setHeroViewMode('a4')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                    heroViewMode === 'a4'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Printer className="h-4 w-4" />
                  <span>A4 Print Sheet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHeroViewMode('lanyard')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                    heroViewMode === 'lanyard'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Scissors className="h-4 w-4" />
                  <span>Pocket Lanyard</span>
                </button>
              </div>

              <button
                type="button"
                onClick={speakSentence}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 transition"
              >
                <Volume2 className="h-4 w-4 text-[#D45A1A]" />
                <span>Hear UK Voice</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {PRESET_BOARDS.map((preset) => {
                const active = preset.phrase.toLowerCase() === inputText.trim().toLowerCase();
                return (
                  <button
                    key={preset.title}
                    type="button"
                    onClick={() => setInputText(preset.phrase)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-amber-50 hover:text-[#B84710]'
                    }`}
                  >
                    {preset.title}
                  </button>
                );
              })}
            </div>

            <div className="bg-slate-100/80 rounded-2xl border border-slate-200 p-5 flex items-center justify-center min-h-[300px]">
              {heroViewMode === 'a4' ? (
                <div className="bg-white w-full max-w-[340px] shadow-md border border-slate-200 rounded-lg p-5">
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
              ) : (
                <div className="bg-white w-full max-w-[340px] shadow-md border border-slate-200 rounded-lg p-4">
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
                className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-900 focus:border-[#D45A1A] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={openInStudio}
                className="bg-slate-900 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold hover:bg-slate-800 transition shrink-0"
              >
                Open in Studio →
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <div className="text-xs font-bold uppercase tracking-wider text-[#D45A1A] mb-2">
            Familiar Clinical Authoring
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-3">
            The exact tools your team already knows—without desktop clutter
          </h2>
          <p className="text-base text-slate-600">
            Designed so staff and SaLT teams moving from traditional desktop symbol software can
            build accurate boards on day one with zero retraining.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CORE_AUTHORING_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs"
              >
                <Icon className="h-7 w-7 text-[#D45A1A] mb-4" />
                <h3 className="text-lg font-extrabold text-slate-900 mb-2">{feat.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-16 bg-slate-50 border-y border-slate-200 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#D45A1A] mb-2">
                Ready-Made Starters
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Start from a clinical template in one click
              </h2>
            </div>
            <Link
              to="/resources"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#D45A1A] hover:underline"
            >
              <span>View all templates &amp; packs</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TEMPLATE_SHOWCASE.map((tpl) => (
              <Link
                key={tpl.title}
                to={tpl.to}
                className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-[#D45A1A]/50 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 mb-3">
                    {tpl.tag}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 group-hover:text-[#D45A1A] transition mb-2">
                    {tpl.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{tpl.desc}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-slate-900 group-hover:text-[#D45A1A]">
                  <span>Use template</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-white px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-3">
              Why UK care &amp; SaLT teams switch to Spark
            </h2>
            <p className="text-base text-slate-600">
              No per-computer software installs, no 100-symbol distribution caps, and no forced
              copyright stamps on your printed sheets.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-4 px-6 font-bold">What Matters</th>
                  <th className="py-4 px-6 font-bold text-[#B84710]">Spark Symbol Studio</th>
                  <th className="py-4 px-6 font-bold text-slate-500">Traditional Desktop Software</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Deployment &amp; Devices</td>
                  <td className="py-4 px-6 text-emerald-800 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Instant browser access on iPad, Mac &amp; Windows (works offline)
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-500">
                    Windows .exe / .msi installs tied to computer counts
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Annual Licensing</td>
                  <td className="py-4 px-6 text-emerald-800 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Free starter access &amp; straightforward site plans
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-500">£104–£1,045/year (ex-VAT) per licence tier</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Sharing &amp; Print Rights</td>
                  <td className="py-4 px-6 text-emerald-800 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Share freely with families &amp; hospitals—no caps or watermarks
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-500">
                    100-symbol cumulative distribution cap &amp; required copyright stamps
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Governance &amp; Portability</td>
                  <td className="py-4 px-6 text-emerald-800 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Zero-PII local storage, CQC Reg 9 / AIS ready &amp; open .obf export
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-500">Proprietary file formats &amp; desktop lock-in</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/studio"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D45A1A] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#b84710] transition shadow-sm"
            >
              <FileText className="h-4 w-4" />
              <span>Launch Staff Studio Now</span>
            </Link>
            <Link
              to="/trust"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-bold text-slate-800 hover:bg-slate-50 transition"
            >
              <ShieldCheck className="h-4 w-4 text-slate-600" />
              <span>Read Governance &amp; DPIA Summary</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
