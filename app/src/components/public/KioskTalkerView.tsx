import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Globe, Play, RotateCcw, ShieldAlert, Sparkles, Volume2, Wind } from 'lucide-react';
import { SparkSymbol, type SymbolTheme } from '../common/SparkSymbol';
import { SparkCompositeSymbol } from '../common/SparkCompositeSymbol';
import { decodeKioskPayloadFromHash, type QrBridgePayload } from '../../utils/qrBridge';
import { useCalmState } from '../../context/CalmStateContext';

const DEFAULT_CARDS = [
  { label: 'I need help', phrase: 'I need help please', svgPath: '/symbols/spark_help.svg' },
  { label: 'Cup of tea', phrase: 'I would like a cup of tea', svgPath: '/symbols/spark_cup_of_tea.svg' },
  { label: 'Quiet break', phrase: 'I need a quiet break please', svgPath: '/symbols/break_time_1.svg' },
  { label: 'Feel calm', phrase: 'I want to feel calm and safe', svgPath: '/symbols/spark_calm.svg' },
  { label: 'Pain / Sore', phrase: 'Something feels sore or uncomfortable', svgPath: '/symbols/spark_pain_scale.svg' },
  { label: 'All done', phrase: 'I am finished with this now', svgPath: '/symbols/finish.svg' },
];

type ParamedicLang = 'en-GB' | 'pl-PL' | 'ro-RO' | 'pa-IN';

const PARAMEDIC_LANGUAGES: { id: ParamedicLang; label: string; native: string }[] = [
  { id: 'en-GB', label: 'English', native: 'UK English' },
  { id: 'pl-PL', label: 'Polish', native: 'Polski' },
  { id: 'ro-RO', label: 'Romanian', native: 'Română' },
  { id: 'pa-IN', label: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
];

const CRITICAL_AE_CARDS: {
  id: string;
  english: string;
  svgPath: string;
  translations: Record<ParamedicLang, { label: string; speakText: string }>;
}[] = [
  {
    id: 'yes',
    english: 'Yes',
    svgPath: '/symbols/spark-core/yes.svg',
    translations: {
      'en-GB': { label: 'Yes', speakText: 'Yes' },
      'pl-PL': { label: 'Tak', speakText: 'Tak' },
      'ro-RO': { label: 'Da', speakText: 'Da' },
      'pa-IN': { label: 'ਹਾਂ (Haan)', speakText: 'ਹਾਂ' },
    },
  },
  {
    id: 'no',
    english: 'No',
    svgPath: '/symbols/spark-core/no.svg',
    translations: {
      'en-GB': { label: 'No', speakText: 'No' },
      'pl-PL': { label: 'Nie', speakText: 'Nie' },
      'ro-RO': { label: 'Nu', speakText: 'Nu' },
      'pa-IN': { label: 'ਨਹੀਂ (Nahin)', speakText: 'ਨਹੀਂ' },
    },
  },
  {
    id: 'pain',
    english: 'Pain',
    svgPath: '/symbols/spark_pain_scale.svg',
    translations: {
      'en-GB': { label: 'Pain', speakText: 'I am in pain' },
      'pl-PL': { label: 'Ból', speakText: 'Boli mnie' },
      'ro-RO': { label: 'Durere', speakText: 'Am dureri' },
      'pa-IN': { label: 'ਦਰਦ (Dard)', speakText: 'ਮੈਨੂੰ ਦਰਦ ਹੋ ਰਿਹਾ ਹੈ' },
    },
  },
  {
    id: 'toilet',
    english: 'Toilet',
    svgPath: '/symbols/spark-core/toilet.webp',
    translations: {
      'en-GB': { label: 'Toilet', speakText: 'I need the toilet' },
      'pl-PL': { label: 'Toaleta', speakText: 'Potrzebuję do toalety' },
      'ro-RO': { label: 'Toaletă', speakText: 'Am nevoie la toaletă' },
      'pa-IN': { label: 'ਟਾਇਲਟ (Toilet)', speakText: 'ਮੈਨੂੰ ਟਾਇਲਟ ਜਾਣਾ ਹੈ' },
    },
  },
  {
    id: 'help',
    english: 'Help',
    svgPath: '/symbols/spark-core/help.svg',
    translations: {
      'en-GB': { label: 'Help', speakText: 'I need help please' },
      'pl-PL': { label: 'Pomoc', speakText: 'Proszę o pomoc' },
      'ro-RO': { label: 'Ajutor', speakText: 'Am nevoie de ajutor' },
      'pa-IN': { label: 'ਮਦਦ (Madad)', speakText: 'ਕਿਰਪਾ ਕਰਕੇ ਮੇਰੀ ਮਦਦ ਕਰੋ' },
    },
  },
  {
    id: 'finished',
    english: 'Finished',
    svgPath: '/symbols/finish.svg',
    translations: {
      'en-GB': { label: 'Finished', speakText: 'I am finished' },
      'pl-PL': { label: 'Koniec', speakText: 'Skończyłem' },
      'ro-RO': { label: 'Gata', speakText: 'Am terminat' },
      'pa-IN': { label: 'ਖਤਮ (Khatam)', speakText: 'ਮੈਂ ਖਤਮ ਕਰ ਲਿਆ ਹੈ' },
    },
  },
];

const DISTRESS_PATTERN = /\b(stop|break|quiet|help|pain|sore|too much|overwhelmed|no)\b/i;

export const KioskTalkerView: React.FC = () => {
  const { recordStopTap, resetStopTaps } = useCalmState();
  const [hashStr, setHashStr] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.hash : ''
  );
  const [themeOverride, setThemeOverride] = useState<SymbolTheme | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setHashStr(window.location.hash);
      setThemeOverride(null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const qrSheet: QrBridgePayload | null = useMemo(
    () => decodeKioskPayloadFromHash(hashStr),
    [hashStr]
  );

  const isParamedicBridge = useMemo(() => {
    if (qrSheet?.sub === 'paramedic-triage') return true;
    return /paramedic/i.test(hashStr);
  }, [qrSheet, hashStr]);

  const theme =
    themeOverride ?? (isParamedicBridge ? 'high-contrast' : qrSheet?.th || 'color');
  const [paramedicLang, setParamedicLang] = useState<ParamedicLang>('en-GB');
  const [spoken, setSpoken] = useState<string>('Tap any card or sentence to speak aloud');
  const [suggestCalmSpace, setSuggestCalmSpace] = useState<boolean>(false);

  const speak = (phrase: string, lang: ParamedicLang = 'en-GB', displayLabel?: string) => {
    const clean = phrase.replace(/\[[A-Z_]+\]/g, '').trim();
    if (!clean) return;
    setSpoken(displayLabel || clean);

    if (DISTRESS_PATTERN.test(clean)) {
      const repeated = recordStopTap();
      if (repeated) {
        setSuggestCalmSpace(true);
      }
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = lang;
      utter.rate = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find(
          (voice) =>
            voice.lang.toLowerCase() === lang.toLowerCase() &&
            voice.name.toLowerCase().includes('natural')
        ) ||
        voices.find((voice) => voice.lang.toLowerCase() === lang.toLowerCase()) ||
        voices.find((voice) => voice.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
      if (preferredVoice) utter.voice = preferredVoice;
      window.speechSynthesis.speak(utter);
    }
  };

  const speakWholeSheet = () => {
    if (!qrSheet) return;
    const text = [qrSheet.t, ...qrSheet.l].join('. ');
    speak(text);
  };

  const isHC = theme === 'high-contrast';

  return (
    <div
      className={`min-h-screen p-5 sm:p-8 flex flex-col justify-between transition-colors ${
        isHC ? 'bg-black text-[#FFF04B]' : 'bg-slate-950 text-white'
      }`}
    >
      <div className="max-w-5xl mx-auto w-full space-y-6">
        {/* Header Bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${
            isHC ? 'border-[#FFF04B]' : 'border-slate-800'
          }`}
        >
          <div>
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider ${
                isHC ? 'text-[#FFF04B]' : 'text-amber-400'
              }`}
            >
              {isParamedicBridge ? (
                <>
                  <ShieldAlert className="h-4 w-4" />
                  <span>Paramedic &amp; A&amp;E Triage Bridge • Zero-PII</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{qrSheet ? 'QR-Bridge Mobile Talker • Zero-PII' : 'Spark Live Kiosk Talker'}</span>
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black mt-1 tracking-tight">
              {isParamedicBridge
                ? qrSheet?.t || 'Critical A&E Communication Board'
                : qrSheet
                  ? qrSheet.t
                  : 'Touch-to-Speak Communication Board'}
            </h1>
            {qrSheet?.sub && !isParamedicBridge && (
              <p className={`text-xs font-semibold mt-0.5 ${isHC ? 'text-yellow-200' : 'text-slate-400'}`}>
                {qrSheet.sub}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Visual Theme Switcher */}
            <div
              className={`inline-flex items-center rounded-xl border p-1 text-xs font-bold ${
                isHC ? 'border-[#FFF04B] bg-black' : 'border-slate-800 bg-slate-900'
              }`}
            >
              <Eye className="h-3.5 w-3.5 mx-1.5 opacity-70" />
              {([
                { id: 'color', label: 'Colour' },
                { id: 'high-contrast', label: 'High-Contrast' },
                { id: 'mono', label: 'Mono' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setThemeOverride(opt.id)}
                  className={`min-h-12 min-w-12 rounded-lg px-3 py-2 transition touch-manipulation ${
                    theme === opt.id
                      ? isHC
                        ? 'bg-[#FFF04B] text-black font-black'
                        : 'bg-amber-500 text-slate-950 font-black'
                      : isHC
                        ? 'text-[#FFF04B] hover:bg-neutral-900'
                        : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {qrSheet && qrSheet.l.length > 0 && !isParamedicBridge && (
              <button
                type="button"
                onClick={speakWholeSheet}
                className={`inline-flex min-h-12 min-w-12 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition ${
                  isHC
                    ? 'bg-[#FFF04B] text-black hover:bg-yellow-300'
                    : 'bg-[#D45A1A] text-white hover:bg-[#B84710]'
                }`}
              >
                <Play className="h-3.5 w-3.5" />
                <span>Read Whole Sheet</span>
              </button>
            )}

            <Link
              to="/calm"
              className={`inline-flex min-h-12 min-w-12 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                isHC
                  ? 'border-[#FFF04B] text-[#FFF04B] hover:bg-neutral-900'
                  : 'border-teal-700/60 bg-teal-950/70 text-teal-200 hover:bg-teal-900/70'
              }`}
            >
              <Wind className="h-3.5 w-3.5" />
              <span>Calm Space</span>
            </Link>

            <Link
              to="/studio"
              className={`min-h-12 min-w-12 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                isHC
                  ? 'border-[#FFF04B] text-[#FFF04B] hover:bg-neutral-900'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`}
            >
              Open Studio
            </Link>
          </div>
        </div>

        {/* Paramedic Home-Language Toggle Bar */}
        {isParamedicBridge && (
          <div
            className={`rounded-2xl border-2 p-3.5 flex flex-wrap items-center justify-between gap-3 ${
              isHC ? 'border-[#FFF04B] bg-neutral-950' : 'border-slate-800 bg-slate-900'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
              <Globe className="h-4 w-4" />
              <span>Home Language Voice &amp; Labels:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PARAMEDIC_LANGUAGES.map((lang) => {
                const active = paramedicLang === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setParamedicLang(lang.id)}
                    className={`min-h-12 min-w-12 rounded-xl border-2 px-4 py-2 text-xs font-black transition touch-manipulation ${
                      active
                        ? isHC
                          ? 'border-[#FFF04B] bg-[#FFF04B] text-black'
                          : 'border-amber-400 bg-amber-400 text-slate-950'
                        : isHC
                          ? 'border-[#FFF04B]/50 bg-black text-[#FFF04B] hover:border-[#FFF04B]'
                          : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {lang.native}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Gentle, opt-in Calm Space suggestion after repeated break/stop taps */}
        {suggestCalmSpace && (
          <div
            role="status"
            className={`rounded-2xl border-2 p-4 flex flex-wrap items-center justify-between gap-3 ${
              isHC
                ? 'border-[#FFF04B] bg-black text-[#FFF04B]'
                : 'border-teal-600/60 bg-teal-950/80 text-teal-100'
            }`}
          >
            <div className="flex items-center gap-2.5 text-sm font-bold">
              <Wind className="h-5 w-5 shrink-0 text-teal-300" />
              <span>Need a quiet break or steady breathing?</span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/calm"
                onClick={() => resetStopTaps()}
                className={`min-h-12 rounded-xl px-4 py-3 text-xs font-black inline-flex items-center justify-center transition touch-manipulation ${
                  isHC
                    ? 'bg-[#FFF04B] text-black'
                    : 'bg-teal-500 text-slate-950 hover:bg-teal-400'
                }`}
              >
                Open Calm Space
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSuggestCalmSpace(false);
                  resetStopTaps();
                }}
                className="min-h-12 min-w-12 rounded-xl px-4 py-3 text-xs font-bold opacity-80 hover:opacity-100 touch-manipulation"
              >
                Stay Here
              </button>
            </div>
          </div>
        )}

        {/* Live Speech Banner */}
        <div
          className={`rounded-2xl border-2 p-4 sm:p-5 flex items-center justify-between gap-4 ${
            isHC
              ? 'border-[#FFF04B] bg-[#FFF04B] text-black'
              : 'border-slate-800 bg-slate-900/90 text-white'
          }`}
        >
          <div className="flex items-center gap-3">
            <Volume2 className={`h-6 w-6 shrink-0 ${isHC ? 'text-black' : 'text-amber-400'}`} />
            <span className="text-lg sm:text-xl font-extrabold leading-snug">{spoken}</span>
          </div>
          <button
            type="button"
            onClick={() => speak(spoken, isParamedicBridge ? paramedicLang : 'en-GB')}
            title="Repeat last phrase"
            className={`min-h-12 min-w-12 shrink-0 rounded-xl p-3 flex items-center justify-center transition touch-manipulation ${
              isHC ? 'bg-black text-[#FFF04B]' : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Full Sentence Strips (when opened from a standard QR-Bridge A4 Sheet) */}
        {qrSheet && qrSheet.l.length > 0 && !isParamedicBridge && (
          <div className="space-y-2.5">
            <p
              className={`text-[11px] font-extrabold uppercase tracking-wider ${
                isHC ? 'text-[#FFF04B]' : 'text-slate-400'
              }`}
            >
              Tap a step to hear it aloud
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {qrSheet.l.map((line, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => speak(line)}
                  className={`w-full rounded-2xl border-2 px-5 py-4 text-left flex items-center justify-between gap-4 transition ${
                    isHC
                      ? 'border-[#FFF04B] bg-black text-[#FFF04B] hover:bg-[#FFF04B] hover:text-black'
                      : 'border-slate-800 bg-slate-900 text-white hover:border-amber-400 hover:bg-slate-800'
                  }`}
                >
                  <span className="text-base sm:text-lg font-bold leading-snug">{line}</span>
                  <Volume2 className="h-5 w-5 shrink-0 opacity-80" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tap-to-Speak Visual Symbol Cards */}
        <div className="space-y-2.5">
          <p
            className={`text-[11px] font-extrabold uppercase tracking-wider ${
              isHC ? 'text-[#FFF04B]' : 'text-slate-400'
            }`}
          >
            {isParamedicBridge
              ? 'Critical A&E Triage Symbols (6 Core Responses)'
              : qrSheet
                ? 'Key Word & Symbol Cards'
                : 'Quick Communication Cards'}
          </p>
          <div
            className={
              isParamedicBridge
                ? 'grid grid-cols-2 sm:grid-cols-3 gap-4'
                : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4'
            }
          >
            {isParamedicBridge
              ? CRITICAL_AE_CARDS.map((card) => {
                  const localized = card.translations[paramedicLang];
                  const bannerLabel =
                    paramedicLang === 'en-GB'
                      ? localized.speakText
                      : `${localized.label} (${card.english})`;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => speak(localized.speakText, paramedicLang, bannerLabel)}
                      className={`rounded-2xl border-2 p-5 flex flex-col items-center justify-between gap-3 min-h-[190px] transition active:scale-[0.98] touch-manipulation ${
                        isHC
                          ? 'border-[#FFF04B] bg-[#FFF04B] text-black hover:bg-yellow-300'
                          : 'border-slate-800 bg-white text-slate-950 hover:border-amber-400 shadow-sm'
                      }`}
                    >
                      <div className="h-20 w-20 flex items-center justify-center">
                        <SparkSymbol src={card.svgPath} alt={card.english} theme={theme} className="h-20 w-20" />
                      </div>
                      <div className="text-center">
                        <span className="block text-xl font-black leading-tight">
                          {localized.label}
                        </span>
                        {paramedicLang !== 'en-GB' && (
                          <span className="mt-1 block text-xs font-extrabold uppercase tracking-wider opacity-75">
                            {card.english}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              : qrSheet && qrSheet.c.length > 0
                ? qrSheet.c.map((card, idx) => (
                    <button
                      key={`${card.w}-${idx}`}
                      type="button"
                      onClick={() => speak(card.w)}
                      className={`rounded-2xl border-2 p-5 flex flex-col items-center justify-between gap-3 min-h-[168px] transition active:scale-[0.98] ${
                        isHC
                          ? 'border-[#FFF04B] bg-[#FFF04B] text-black hover:bg-yellow-300'
                          : 'border-slate-800 bg-white text-slate-950 hover:border-amber-400 shadow-sm'
                      }`}
                    >
                      <div className="h-20 w-20 flex items-center justify-center">
                        {card.s ? (
                          card.secondarySrc ||
                          (card.overlay && card.overlay !== 'none') ? (
                            <SparkCompositeSymbol
                              primarySrc={card.s}
                              alt={card.w}
                              secondarySrc={card.secondarySrc}
                              secondaryAlt={card.secondaryLabel}
                              layout={card.layout}
                              overlay={card.overlay}
                              theme={theme}
                              className="h-20 w-20"
                            />
                          ) : (
                            <SparkSymbol src={card.s} alt={card.w} theme={theme} className="h-20 w-20" />
                          )
                        ) : (
                          <Volume2 className="h-10 w-10 opacity-40" />
                        )}
                      </div>
                      <span className="text-lg font-black text-center leading-tight">{card.w}</span>
                    </button>
                  ))
                : DEFAULT_CARDS.map((card) => (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => speak(card.phrase)}
                      className={`rounded-2xl border-2 p-5 flex flex-col items-center justify-between gap-3 min-h-[176px] transition active:scale-[0.98] ${
                        isHC
                          ? 'border-[#FFF04B] bg-[#FFF04B] text-black hover:bg-yellow-300'
                          : 'border-slate-800 bg-white text-slate-950 hover:border-amber-400 shadow-sm'
                      }`}
                    >
                      <div className="h-20 w-20 flex items-center justify-center">
                        <SparkSymbol src={card.svgPath} alt={card.label} theme={theme} className="h-20 w-20" />
                      </div>
                      <span className="text-lg font-black text-center leading-tight">{card.label}</span>
                    </button>
                  ))}
          </div>
        </div>
      </div>

      <footer
        className={`max-w-5xl mx-auto w-full pt-8 mt-8 border-t text-xs flex flex-wrap justify-between gap-2 ${
          isHC ? 'border-neutral-800 text-yellow-200' : 'border-slate-900 text-slate-500'
        }`}
      >
        <span>Spark Symbol Studio • Offline Zero-PII Kiosk Talker</span>
        <Link to="/" className="hover:underline">
          Platform Home
        </Link>
      </footer>
    </div>
  );
};
