import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  WifiOff,
  Volume2,
  Layers,
  UserCheck,
  Printer,
  Monitor,
  Wind,
  ShieldCheck,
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
  'my',
  'your',
]);

const PRESET_BOARDS: PresetExample[] = [
  { title: 'Morning Routine', phrase: 'Wash hands drink tea' },
  { title: 'Choice Board', phrase: 'I want cup tea' },
  { title: 'Sensory Support', phrase: 'Quiet break help calm' },
  { title: 'Health Visit', phrase: 'Go hospital nurse safe' },
];

const HERO_VERIFIED_FALLBACKS: Record<string, string> = {
  i: '/symbols/spark-core/i_me.svg',
  me: '/symbols/spark-core/i_me.svg',
  my: '/symbols/spark-core/i_me.svg',
  you: '/symbols/spark-core/you.svg',
  we: '/symbols/spark-core/we.svg',
  yes: '/symbols/spark-core/yes.svg',
  no: '/symbols/spark-core/no.svg',
  want: '/symbols/spark_want.svg',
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
  stop: '/symbols/stop_sign.svg',
  drink: '/symbols/drink_,_to.svg',
  wash: '/symbols/clean_hands.svg',
  hands: '/symbols/clean_hands.svg',
};

function classifyTone(word: string): string {
  const w = word.toLowerCase();
  if (['i', 'me', 'my', 'you', 'your', 'we', 'us', 'staff', 'carer', 'nurse', 'doctor'].includes(w)) {
    return 'border-amber-400 bg-amber-50/70 text-amber-950';
  }
  if (['want', 'need', 'go', 'wash', 'eat', 'drink', 'help', 'wait', 'stop', 'open', 'take'].includes(w)) {
    return 'border-emerald-500 bg-emerald-50/70 text-emerald-950';
  }
  if (['quiet', 'calm', 'happy', 'sad', 'pain', 'sore', 'tired', 'hot', 'cold', 'good'].includes(w)) {
    return 'border-sky-400 bg-sky-50/70 text-sky-950';
  }
  return 'border-orange-400 bg-orange-50/60 text-slate-900';
}

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { resolvePersonaSymbol } = usePersona();
  const [symbols, setSymbols] = useState<SymbolAsset[]>(() => getMulberryCatalog());
  const [inputText, setInputText] = useState<string>(PRESET_BOARDS[0].phrase);
  const [heroViewMode, setHeroViewMode] = useState<'a4' | 'ipad'>('a4');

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
      <section className="bg-slate-50 py-16 lg:py-20 px-6 border-b border-slate-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-[#B84710] text-xs font-bold tracking-wide mb-6">
              No Windows Installs · No 100-Symbol Sharing Caps
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-[1.08] tracking-tight mb-6">
              Create clear visual boards in <span className="text-[#D45A1A]">60 seconds.</span>
            </h1>

            <p className="text-lg text-slate-600 mb-8 max-w-lg leading-relaxed">
              Built for UK care teams, schools, speech therapists, and families. Make A4 routines,
              pocket lanyard cards, and tap-to-speak iPad boards in one calm workspace.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 mb-8">
              <Link
                to="/studio"
                className="inline-flex items-center justify-center gap-2 bg-[#D45A1A] text-white px-7 py-4 rounded-xl font-bold text-base hover:bg-[#b84710] transition shadow-md"
              >
                <span>Start Designing Free</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/trust"
                className="inline-flex items-center justify-center gap-2 bg-white border border-slate-300 text-slate-800 px-7 py-4 rounded-xl font-bold text-base hover:bg-slate-100 transition"
              >
                <ShieldCheck className="h-5 w-5 text-slate-600" />
                <span>Care &amp; Governance Info</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Free to start, no card needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Works offline on iPad &amp; laptop
              </span>
            </div>
          </div>

          <div id="live-demo" className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 flex flex-col">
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
                  onClick={() => setHeroViewMode('ipad')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                    heroViewMode === 'ipad'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Monitor className="h-4 w-4" />
                  <span>iPad Talker</span>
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
                <div className="bg-white w-full max-w-[330px] shadow-md border border-slate-200 rounded-lg p-5">
                  <div className="text-center font-black text-slate-900 uppercase text-xs tracking-wider border-b-2 border-slate-900 pb-2 mb-4">
                    {previewBoardTitle}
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
                <div className="bg-slate-900 w-full max-w-[330px] rounded-2xl p-4 flex flex-col shadow-lg">
                  <div className="bg-slate-800 rounded-xl py-2.5 px-3.5 mb-3 flex items-center justify-between text-white text-xs font-bold">
                    <span className="truncate">{inputText || 'Tap a card below'}</span>
                    <Volume2 className="h-4 w-4 text-amber-400 shrink-0 ml-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {boardTiles.map((tok, idx) => (
                      <button
                        key={`${tok.word}-${idx}`}
                        type="button"
                        onClick={speakSentence}
                        className="bg-white rounded-xl flex flex-col items-center justify-center p-3 h-24 text-slate-900 hover:bg-amber-50 transition"
                      >
                        <img
                          src={tok.imageSrc}
                          alt={tok.label}
                          className="h-10 w-10 object-contain mb-1.5"
                        />
                        <span className="text-[11px] font-extrabold uppercase tracking-tight">
                          {tok.word}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <label htmlFor="hero-phrase-input" className="sr-only">
                Type words to preview a board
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
                Edit in Studio →
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <div className="text-xs font-bold uppercase tracking-wider text-[#D45A1A] mb-2">
            Built for Everyday Support
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-3">
            Everything your team needs on a busy shift
          </h2>
          <p className="text-base text-slate-600">
            Designed with UK support workers, speech therapists, and teachers so visual supports
            take seconds rather than an afternoon.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <Layers className="h-7 w-7 text-[#D45A1A] mb-4" />
            <h3 className="text-lg font-extrabold text-slate-900 mb-2">Symbols as you type</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Type everyday phrases and match clear, dignified symbols suited to adults and young
              people—not babyish cartoons.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <Printer className="h-7 w-7 text-[#D45A1A] mb-4" />
            <h3 className="text-lg font-extrabold text-slate-900 mb-2">A4 &amp; Pocket Lanyards</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Print clean A4 wall timetables or pocket-sized lanyard cards ready to laminate for
              outings and hospital visits.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <Monitor className="h-7 w-7 text-[#D45A1A] mb-4" />
            <h3 className="text-lg font-extrabold text-slate-900 mb-2">One-Tap Tablet Talker</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Switch any board straight into a full-screen touch-to-speak talker on an iPad or
              tablet without installing another app.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <WifiOff className="h-7 w-7 text-[#D45A1A] mb-4" />
            <h3 className="text-lg font-extrabold text-slate-900 mb-2">Works Without Wi-Fi</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Keep symbols and saved boards working reliably in minibuses, clinics, and care homes
              with patchy signal.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <Wind className="h-7 w-7 text-[#D45A1A] mb-4" />
            <h3 className="text-lg font-extrabold text-slate-900 mb-2">Built-in Calm Space</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Open a quiet, low-glare breathing and check-in screen whenever someone feels
              overwhelmed or needs a break.
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <UserCheck className="h-7 w-7 text-[#D45A1A] mb-4" />
            <h3 className="text-lg font-extrabold text-slate-900 mb-2">Tailored to Each Person</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Save individual reading styles, calm colour tints, and personal photos locally on the
              device with no personal data uploaded.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-slate-50 border-t border-slate-200 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-3">
              Why care &amp; education teams switch to Spark
            </h2>
            <p className="text-base text-slate-600">
              No per-computer software installs, no sharing caps, and no separate apps to juggle.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-4 px-6 font-bold">What Matters</th>
                  <th className="py-4 px-6 font-bold text-[#B84710]">Spark Symbol Studio</th>
                  <th className="py-4 px-6 font-bold text-slate-500">Traditional Symbol Software</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Getting Started</td>
                  <td className="py-4 px-6 text-emerald-800 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Free plan with instant browser access
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-500">£104–£1,045/year per licence tier</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Devices Supported</td>
                  <td className="py-4 px-6 text-emerald-800 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      iPad, Mac, Windows &amp; Chromebook in one app
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-500">Windows-only desktop installation</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Sharing &amp; Printing</td>
                  <td className="py-4 px-6 text-emerald-800 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Share freely with families &amp; teams, £0 royalties
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-500">
                    100-symbol distribution cap &amp; supplier watermarks
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
