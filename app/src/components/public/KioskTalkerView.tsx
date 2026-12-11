import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Accessibility,
  ArrowLeft,
  CornerUpLeft,
  Eye,
  Globe,
  Moon,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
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

type SwitchScanMode = 'off' | '1-switch' | '2-switch';
type ScanPhase = 'row' | 'cell';

interface ScanDeckItem {
  id: string;
  scanLabel: string;
  onActivate: () => void;
}

const MAX_ROW_SWEEPS = 2;
const MAX_CELL_SWEEPS = 2;

export const KioskTalkerView: React.FC = () => {
  const navigate = useNavigate();
  const { lowArousal, recordStopTap, resetStopTaps } = useCalmState();
  const [nightSurface, setNightSurface] = useState<boolean>(false);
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

  const lastFullSpeakAtRef = useRef<number>(0);

  const speakScanCue = useCallback((cueText: string) => {
    const clean = cueText.replace(/\[[A-Z_]+\]/g, '').trim();
    if (!clean || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    // Never interrupt a user-triggered full phrase within 1.8s of selection
    if (Date.now() - lastFullSpeakAtRef.current < 1800) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'en-GB';
    utter.rate = 1.08;
    utter.volume = 0.72;
    window.speechSynthesis.speak(utter);
  }, []);

  const speak = useCallback(
    (phrase: string, lang: ParamedicLang = 'en-GB', displayLabel?: string) => {
      const clean = phrase.replace(/\[[A-Z_]+\]/g, '').trim();
      if (!clean) return;
      lastFullSpeakAtRef.current = Date.now();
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
    },
    [recordStopTap]
  );

  // Sprint 10B: Deterministic 1-Switch & 2-Switch Row-Column Accessibility Scanner
  const [scanMode, setScanMode] = useState<SwitchScanMode>('off');
  const [scanIntervalMs, setScanIntervalMs] = useState<number>(() => (lowArousal ? 2400 : 1800));
  const [auditoryCue, setAuditoryCue] = useState<boolean>(true);
  const [scanPaused, setScanPaused] = useState<boolean>(false);
  const [scanPhase, setScanPhase] = useState<ScanPhase>('row');
  const [scanRowIdx, setScanRowIdx] = useState<number>(0);
  const [scanColIdx, setScanColIdx] = useState<number>(0);
  const [activatedItemId, setActivatedItemId] = useState<string | null>(null);
  const sweepCountRef = useRef<number>(0);

  const cardGridRef = useRef<HTMLDivElement | null>(null);
  const [gridCols, setGridCols] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (isParamedicBridge) return window.innerWidth >= 640 ? 3 : 2;
    if (window.innerWidth >= 1024) return 4;
    return window.innerWidth >= 640 ? 3 : 2;
  });

  useEffect(() => {
    const computeCols = () => {
      const width = cardGridRef.current?.clientWidth ?? (typeof window !== 'undefined' ? window.innerWidth : 900);
      if (isParamedicBridge) {
        setGridCols(width >= 560 ? 3 : 2);
      } else if (width >= 900) {
        setGridCols(4);
      } else if (width >= 560) {
        setGridCols(3);
      } else {
        setGridCols(2);
      }
    };
    computeCols();
    if (typeof ResizeObserver !== 'undefined' && cardGridRef.current) {
      const observer = new ResizeObserver(computeCols);
      observer.observe(cardGridRef.current);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', computeCols);
    return () => window.removeEventListener('resize', computeCols);
  }, [isParamedicBridge]);

  const scanMatrix: ScanDeckItem[][] = useMemo(() => {
    const rows: ScanDeckItem[][] = [];

    if (qrSheet && qrSheet.l.length > 0 && !isParamedicBridge) {
      qrSheet.l.forEach((line, idx) => {
        rows.push([
          {
            id: `sentence-${idx}`,
            scanLabel: `Sentence ${idx + 1}: ${line}`,
            onActivate: () => speak(line),
          },
        ]);
      });
    }

    const cardItems: ScanDeckItem[] = isParamedicBridge
      ? CRITICAL_AE_CARDS.map((card) => {
          const localized = card.translations[paramedicLang];
          const bannerLabel =
            paramedicLang === 'en-GB'
              ? localized.speakText
              : `${localized.label} (${card.english})`;
          return {
            id: `ae-${card.id}`,
            scanLabel: card.english,
            onActivate: () => speak(localized.speakText, paramedicLang, bannerLabel),
          };
        })
      : qrSheet && qrSheet.c.length > 0
        ? qrSheet.c.map((card, idx) => ({
            id: `qr-${card.w}-${idx}`,
            scanLabel: card.w,
            onActivate: () => speak(card.w),
          }))
        : DEFAULT_CARDS.map((card) => ({
            id: `default-${card.label}`,
            scanLabel: card.label,
            onActivate: () => speak(card.phrase),
          }));

    const cols = Math.max(1, gridCols);
    for (let i = 0; i < cardItems.length; i += cols) {
      rows.push(cardItems.slice(i, i + cols));
    }
    return rows;
  }, [qrSheet, isParamedicBridge, paramedicLang, gridCols, speak]);

  const safeRowIdx = scanMatrix.length > 0 ? Math.min(scanRowIdx, scanMatrix.length - 1) : 0;
  const activeRowItems = scanMatrix[safeRowIdx] ?? [];
  const safeColIdx = activeRowItems.length > 0 ? Math.min(scanColIdx, activeRowItems.length - 1) : 0;

  const configureScanMode = useCallback(
    (nextMode: SwitchScanMode) => {
      setScanMode(nextMode);
      setScanPhase('row');
      setScanRowIdx(0);
      setScanColIdx(0);
      setScanPaused(false);
      sweepCountRef.current = 0;
      if (nextMode !== 'off' && auditoryCue && scanMatrix.length > 0) {
        const firstRow = scanMatrix[0];
        const preview = firstRow.map((item) => item.scanLabel).slice(0, 3).join(', ');
        speakScanCue(
          nextMode === '1-switch'
            ? `1-switch scan active. Row 1: ${preview}`
            : `2-switch step scan active. Row 1: ${preview}`
        );
      }
    },
    [auditoryCue, scanMatrix, speakScanCue]
  );

  const stepScanner = useCallback(() => {
    if (scanMatrix.length === 0) return;
    setScanPaused(false);

    if (scanPhase === 'row') {
      const nextRow = (safeRowIdx + 1) % scanMatrix.length;
      if (nextRow === 0) {
        sweepCountRef.current += 1;
        if (scanMode === '1-switch' && sweepCountRef.current >= MAX_ROW_SWEEPS) {
          setScanPaused(true);
          if (auditoryCue) speakScanCue('Scan paused. Press switch to resume.');
          return;
        }
      }
      setScanRowIdx(nextRow);
      setScanColIdx(0);
      if (auditoryCue) {
        const rowItems = scanMatrix[nextRow] ?? [];
        const cue =
          rowItems.length === 1
            ? rowItems[0].scanLabel
            : `Row ${nextRow + 1}: ${rowItems.map((i) => i.scanLabel).join(', ')}`;
        speakScanCue(cue);
      }
    } else {
      const rowItems = scanMatrix[safeRowIdx] ?? [];
      if (rowItems.length === 0) {
        setScanPhase('row');
        return;
      }
      const nextCol = (safeColIdx + 1) % rowItems.length;
      if (nextCol === 0) {
        sweepCountRef.current += 1;
        if (scanMode === '1-switch' && sweepCountRef.current >= MAX_CELL_SWEEPS) {
          sweepCountRef.current = 0;
          setScanPhase('row');
          setScanColIdx(0);
          if (auditoryCue) speakScanCue(`Back to rows. Row ${safeRowIdx + 1}`);
          return;
        }
      }
      setScanColIdx(nextCol);
      if (auditoryCue) {
        speakScanCue(rowItems[nextCol]?.scanLabel ?? '');
      }
    }
  }, [scanMatrix, scanPhase, safeRowIdx, safeColIdx, scanMode, auditoryCue, speakScanCue]);

  const selectScanner = useCallback(() => {
    if (scanMatrix.length === 0) return;
    if (scanPaused) {
      setScanPaused(false);
      sweepCountRef.current = 0;
      if (auditoryCue) speakScanCue(`Resumed. Row ${safeRowIdx + 1}`);
      return;
    }

    const rowItems = scanMatrix[safeRowIdx] ?? [];
    if (rowItems.length === 0) return;

    if (scanPhase === 'row') {
      if (rowItems.length === 1) {
        const single = rowItems[0];
        single.onActivate();
        setActivatedItemId(single.id);
        window.setTimeout(() => setActivatedItemId(null), 550);
        sweepCountRef.current = 0;
        setScanRowIdx(0);
        setScanColIdx(0);
        return;
      }
      sweepCountRef.current = 0;
      setScanPhase('cell');
      setScanColIdx(0);
      if (auditoryCue) {
        speakScanCue(`Row ${safeRowIdx + 1} selected. ${rowItems[0].scanLabel}`);
      }
    } else {
      const target = rowItems[safeColIdx];
      if (target) {
        target.onActivate();
        setActivatedItemId(target.id);
        window.setTimeout(() => setActivatedItemId(null), 550);
      }
      sweepCountRef.current = 0;
      setScanPhase('row');
      setScanRowIdx(0);
      setScanColIdx(0);
    }
  }, [scanMatrix, scanPaused, auditoryCue, speakScanCue, safeRowIdx, scanPhase, safeColIdx]);

  const exitCellToRow = useCallback(() => {
    sweepCountRef.current = 0;
    setScanPhase('row');
    setScanColIdx(0);
    if (auditoryCue) speakScanCue(`Row ${safeRowIdx + 1}`);
  }, [auditoryCue, speakScanCue, safeRowIdx]);

  // Auto-scan interval for 1-Switch mode
  useEffect(() => {
    if (scanMode !== '1-switch' || scanPaused || scanMatrix.length === 0) return;
    const timer = window.setInterval(() => {
      stepScanner();
    }, scanIntervalMs);
    return () => window.clearInterval(timer);
  }, [scanMode, scanPaused, scanMatrix.length, scanIntervalMs, stepScanner]);

  // Global Bluetooth HID / Keyboard Switch listener (Space / Enter / Escape)
  useEffect(() => {
    if (scanMode === 'off') return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName ?? '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'A') {
        return;
      }
      if (tag === 'BUTTON' && !target?.dataset.switchDeck) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        if (scanPhase === 'cell') {
          exitCellToRow();
        } else {
          setScanPaused((prev) => !prev);
        }
        return;
      }

      if (scanMode === '1-switch') {
        if (event.code === 'Space' || event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          selectScanner();
        }
      } else if (scanMode === '2-switch') {
        if (event.code === 'Space' || event.key === ' ' || event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          stepScanner();
        } else if (event.key === 'Enter') {
          event.preventDefault();
          selectScanner();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scanMode, scanPhase, selectScanner, stepScanner, exitCellToRow]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakWholeSheet = () => {
    if (!qrSheet) return;
    const text = [qrSheet.t, ...qrSheet.l].join('. ');
    speak(text);
  };

  const isHC = theme === 'high-contrast';
  const isNight = !isHC && nightSurface && !lowArousal;

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div
      style={{
        backgroundImage:
          isHC || lowArousal
            ? undefined
            : isNight
              ? 'radial-gradient(ellipse 65% 48% at 50% 32%, rgba(20, 184, 166, 0.14) 0%, rgba(15, 23, 42, 0) 74%)'
              : 'radial-gradient(ellipse 68% 50% at 50% 34%, rgba(13, 148, 136, 0.08) 0%, rgba(212, 90, 26, 0.04) 48%, rgba(244, 243, 239, 0) 76%)',
      }}
      className={`relative overflow-hidden min-h-screen p-5 sm:p-8 flex flex-col justify-between transition-colors duration-300 ${
        isHC
          ? 'bg-black text-[#FFF04B]'
          : isNight
            ? 'bg-[#07090E] text-slate-100'
            : lowArousal
              ? 'bg-[#EFECE4] text-slate-950'
              : 'bg-[#EFECE6] text-slate-950'
      }`}
    >
      {/* Multi-Layer Fading Studio Backdrop */}
      {!isHC && !lowArousal && (
        <>
          <div
            aria-hidden="true"
            style={{
              backgroundImage: isNight
                ? 'radial-gradient(ellipse 56% 48% at 28% 36%, rgba(20, 184, 166, 0.24) 0%, transparent 72%), radial-gradient(ellipse 58% 50% at 74% 56%, rgba(212, 90, 26, 0.20) 0%, transparent 72%)'
                : 'radial-gradient(ellipse 56% 48% at 24% 34%, rgba(13, 148, 136, 0.14) 0%, transparent 72%), radial-gradient(ellipse 58% 50% at 76% 52%, rgba(212, 90, 26, 0.13) 0%, transparent 72%), radial-gradient(ellipse 50% 38% at 50% 18%, rgba(245, 158, 11, 0.10) 0%, transparent 70%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          <div
            aria-hidden="true"
            style={{
              backgroundImage: isNight
                ? 'linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(15, 23, 42, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.05) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
              maskImage:
                'radial-gradient(ellipse 76% 66% at 50% 48%, black 22%, transparent 80%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 76% 66% at 50% 48%, black 22%, transparent 80%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <div
              className={`h-[620px] w-[620px] sm:h-[840px] sm:w-[840px] rounded-full border ${
                isNight ? 'border-white/[0.07]' : 'border-slate-900/[0.06]'
              }`}
            />
          </div>

          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b ${
              isNight
                ? 'from-transparent to-[#07090E]'
                : 'from-transparent to-white'
            }`}
          />
        </>
      )}

      <div className="relative z-10 max-w-5xl mx-auto w-full space-y-6">
        {/* Header Bar with Top-Left Back Symbol Pill */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${
            isHC
              ? 'border-[#FFF04B]'
              : isNight
                ? 'border-slate-800'
                : 'border-slate-300/80'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Back to previous page"
              className={`inline-flex min-h-12 shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs sm:text-sm font-extrabold transition touch-manipulation ${
                isHC
                  ? 'border-[#FFF04B] bg-black text-[#FFF04B] hover:bg-[#FFF04B] hover:text-black'
                  : isNight
                    ? 'border-slate-700 bg-slate-900 text-slate-100 hover:border-slate-500'
                    : 'border-slate-300 bg-white text-slate-900 shadow-2xs hover:border-slate-500'
              }`}
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>Back</span>
            </button>

            <div>
              <div
                className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider ${
                  isHC
                    ? 'text-[#FFF04B]'
                    : isNight
                      ? 'text-amber-400'
                      : 'text-[#B84710]'
                }`}
              >
                {isParamedicBridge ? (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>Paramedic &amp; A&amp;E Triage Bridge • Zero-PII</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      {qrSheet
                        ? 'QR-Bridge Mobile Talker • Zero-PII'
                        : 'Rupam Live Touch Talker'}
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-xl sm:text-3xl font-black mt-0.5 tracking-tight">
                {isParamedicBridge
                  ? qrSheet?.t || 'Critical A&E Communication Board'
                  : qrSheet
                    ? qrSheet.t
                    : 'Touch-to-Speak Communication Board'}
              </h1>
              {qrSheet?.sub && !isParamedicBridge && (
                <p
                  className={`text-xs font-semibold mt-0.5 ${
                    isHC
                      ? 'text-yellow-200'
                      : isNight
                        ? 'text-slate-400'
                        : 'text-slate-600'
                  }`}
                >
                  {qrSheet.sub}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Visual Theme Switcher */}
            <div
              className={`inline-flex items-center rounded-xl border p-1 text-xs font-bold ${
                isHC
                  ? 'border-[#FFF04B] bg-black'
                  : isNight
                    ? 'border-slate-800 bg-slate-900'
                    : 'border-slate-300/90 bg-white/90 shadow-2xs'
              }`}
            >
              <Eye className="h-3.5 w-3.5 mx-1.5 opacity-65" />
              {([
                { id: 'color', label: 'Colour' },
                { id: 'high-contrast', label: 'High-Contrast' },
                { id: 'mono', label: 'Mono' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setThemeOverride(opt.id)}
                  className={`min-h-10 rounded-lg px-3 py-1.5 transition touch-manipulation ${
                    theme === opt.id
                      ? isHC
                        ? 'bg-[#FFF04B] text-black font-black'
                        : isNight
                          ? 'bg-amber-400 text-slate-950 font-black'
                          : 'bg-slate-950 text-white font-black'
                      : isHC
                        ? 'text-[#FFF04B] hover:bg-neutral-900'
                        : isNight
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Calm Daylight / Night Bedroom Backdrop Switch */}
            {!isHC && !lowArousal && (
              <div
                className={`inline-flex items-center rounded-xl border p-1 text-xs font-bold ${
                  isNight
                    ? 'border-slate-800 bg-slate-900 text-slate-300'
                    : 'border-slate-300/90 bg-white/90 text-slate-700 shadow-2xs'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setNightSurface(false)}
                  className={`inline-flex min-h-10 items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                    !isNight ? 'bg-slate-950 text-white font-black' : 'hover:text-white'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>Daylight</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNightSurface(true)}
                  className={`inline-flex min-h-10 items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                    isNight ? 'bg-teal-600 text-white font-black' : 'hover:text-slate-950'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span>Night</span>
                </button>
              </div>
            )}

            {qrSheet && qrSheet.l.length > 0 && !isParamedicBridge && (
              <button
                type="button"
                onClick={speakWholeSheet}
                className={`inline-flex min-h-12 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition ${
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
              className={`inline-flex min-h-12 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
                isHC
                  ? 'border-[#FFF04B] text-[#FFF04B] hover:bg-neutral-900'
                  : isNight
                    ? 'border-teal-700/60 bg-teal-950/70 text-teal-200 hover:bg-teal-900/70'
                    : 'border-teal-300 bg-teal-50 text-teal-950 hover:bg-teal-100'
              }`}
            >
              <Wind className="h-3.5 w-3.5 text-teal-700" />
              <span>Calm Space</span>
            </Link>

            <Link
              to="/studio"
              className={`inline-flex min-h-12 items-center rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
                isHC
                  ? 'border-[#FFF04B] text-[#FFF04B] hover:bg-neutral-900'
                  : isNight
                    ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                    : 'border-slate-950 bg-slate-950 text-white hover:bg-slate-800'
              }`}
            >
              Open Studio
            </Link>
          </div>
        </div>

        {/* Paramedic Home-Language Toggle Bar */}
        {isParamedicBridge && (
          <div
            className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
              isHC
                ? 'border-2 border-[#FFF04B] bg-neutral-950'
                : isNight
                  ? 'border-slate-800 bg-slate-900'
                  : 'border-slate-300 bg-white shadow-2xs'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
              <Globe className="h-4 w-4 text-[#D45A1A]" />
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
                    className={`min-h-11 rounded-xl border px-4 py-2 text-xs font-black transition touch-manipulation ${
                      active
                        ? isHC
                          ? 'border-[#FFF04B] bg-[#FFF04B] text-black'
                          : 'border-slate-950 bg-slate-950 text-white'
                        : isHC
                          ? 'border-[#FFF04B]/50 bg-black text-[#FFF04B] hover:border-[#FFF04B]'
                          : isNight
                            ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-slate-500'
                            : 'border-slate-300 bg-[#F7F7F5] text-slate-800 hover:border-slate-500'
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
            className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
              isHC
                ? 'border-2 border-[#FFF04B] bg-black text-[#FFF04B]'
                : isNight
                  ? 'border-teal-600/60 bg-teal-950/80 text-teal-100'
                  : 'border-teal-300 bg-teal-50 text-teal-950 shadow-2xs'
            }`}
          >
            <div className="flex items-center gap-2.5 text-sm font-bold">
              <Wind className="h-5 w-5 shrink-0 text-teal-700" />
              <span>Need a quiet break or steady breathing?</span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/calm"
                onClick={() => resetStopTaps()}
                className={`min-h-11 rounded-xl px-4 py-2.5 text-xs font-black inline-flex items-center justify-center transition touch-manipulation ${
                  isHC
                    ? 'bg-[#FFF04B] text-black'
                    : 'bg-teal-700 text-white hover:bg-teal-800'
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
                className="min-h-11 rounded-xl px-4 py-2.5 text-xs font-bold opacity-80 hover:opacity-100 touch-manipulation"
              >
                Stay Here
              </button>
            </div>
          </div>
        )}

        {/* Live Speech Banner — Primary Focal Strip */}
        <div
          className={`rounded-2xl border p-4 sm:p-5 flex items-center justify-between gap-4 ${
            isHC
              ? 'border-2 border-[#FFF04B] bg-[#FFF04B] text-black'
              : isNight
                ? 'border-slate-800 bg-slate-900/90 text-white'
                : 'border-slate-300/90 bg-white text-slate-950 shadow-xs'
          }`}
        >
          <div className="flex items-center gap-3">
            <Volume2 className={`h-6 w-6 shrink-0 ${isHC ? 'text-black' : 'text-[#D45A1A]'}`} />
            <span className="text-lg sm:text-xl font-extrabold leading-snug">{spoken}</span>
          </div>
          <button
            type="button"
            onClick={() => speak(spoken, isParamedicBridge ? paramedicLang : 'en-GB')}
            title="Repeat last phrase"
            className={`min-h-12 min-w-12 shrink-0 rounded-xl border p-3 flex items-center justify-center transition touch-manipulation ${
              isHC
                ? 'border-black bg-black text-[#FFF04B]'
                : isNight
                  ? 'border-slate-700 bg-slate-800 text-amber-300 hover:bg-slate-700'
                  : 'border-slate-200 bg-[#F7F7F5] text-slate-800 hover:border-slate-400 hover:bg-white'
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
                isHC ? 'text-[#FFF04B]' : isNight ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Tap a step to hear it aloud
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {qrSheet.l.map((line, idx) => {
                const isRowActive = scanMode !== 'off' && safeRowIdx === idx;
                const isCellActive = isRowActive && scanPhase === 'cell';
                const isJustActivated = activatedItemId === `sentence-${idx}`;
                return (
                  <button
                    key={idx}
                    type="button"
                    data-switch-deck="true"
                    aria-current={isRowActive ? 'true' : undefined}
                    onClick={() => speak(line)}
                    className={`w-full rounded-2xl border px-5 py-4 text-left flex items-center justify-between gap-4 transition ${
                      isHC
                        ? 'border-2 border-[#FFF04B] bg-black text-[#FFF04B] hover:bg-[#FFF04B] hover:text-black'
                        : isNight
                          ? 'border-slate-800 bg-slate-900 text-white hover:border-slate-600'
                          : 'border-slate-200/95 bg-white text-slate-950 shadow-2xs hover:border-slate-400'
                    } ${
                      isJustActivated
                        ? 'ring-3 ring-teal-500'
                        : isCellActive
                          ? isHC
                            ? 'ring-4 ring-[#FFF04B] bg-[#FFF04B] text-black'
                            : 'ring-3 ring-teal-600 border-teal-600'
                          : isRowActive
                            ? isHC
                              ? 'ring-4 ring-[#FFF04B]'
                              : 'ring-3 ring-amber-500 border-amber-500'
                            : ''
                    }`}
                  >
                    <span className="text-base sm:text-lg font-bold leading-snug">{line}</span>
                    <Volume2 className="h-5 w-5 shrink-0 opacity-70" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tap-to-Speak Visual Symbol Cards */}
        <div className="space-y-2.5">
          <p
            className={`text-[11px] font-extrabold uppercase tracking-wider ${
              isHC ? 'text-[#FFF04B]' : isNight ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {isParamedicBridge
              ? 'Critical A&E Triage Symbols (6 Core Responses)'
              : qrSheet
                ? 'Key Word & Symbol Cards'
                : 'Quick Communication Cards'}
          </p>
          <div
            ref={cardGridRef}
            className={
              isParamedicBridge
                ? 'grid grid-cols-2 sm:grid-cols-3 gap-4'
                : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4'
            }
          >
            {isParamedicBridge
              ? CRITICAL_AE_CARDS.map((card, cardIdx) => {
                  const sentenceRowOffset =
                    qrSheet && qrSheet.l.length > 0 && !isParamedicBridge ? qrSheet.l.length : 0;
                  const cols = Math.max(1, gridCols);
                  const rowIdx = sentenceRowOffset + Math.floor(cardIdx / cols);
                  const colIdx = cardIdx % cols;
                  const isRowFocused = scanMode !== 'off' && safeRowIdx === rowIdx;
                  const isCellFocused = isRowFocused && scanPhase === 'cell' && safeColIdx === colIdx;
                  const isJustActivated = activatedItemId === `ae-${card.id}`;
                  const scanHighlightClass = isJustActivated
                    ? 'ring-3 ring-teal-500'
                    : isCellFocused
                      ? isHC
                        ? 'ring-4 ring-white outline-4 outline-[#FFF04B]'
                        : 'ring-3 ring-teal-600 border-teal-600'
                      : isRowFocused
                        ? isHC
                          ? 'ring-4 ring-[#FFF04B]/85'
                          : 'ring-3 ring-amber-500 border-amber-500'
                        : '';
                  const localized = card.translations[paramedicLang];
                  const bannerLabel =
                    paramedicLang === 'en-GB'
                      ? localized.speakText
                      : `${localized.label} (${card.english})`;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      data-switch-deck="true"
                      aria-current={isCellFocused ? 'true' : undefined}
                      onClick={() => speak(localized.speakText, paramedicLang, bannerLabel)}
                      className={`relative rounded-3xl border p-5 flex flex-col items-center justify-between gap-3 min-h-[190px] transition-colors active:scale-[0.99] touch-manipulation ${
                        isHC
                          ? 'border-2 border-[#FFF04B] bg-[#FFF04B] text-black hover:bg-yellow-300'
                          : isNight
                            ? 'border-slate-800 bg-slate-900 text-white hover:border-slate-600'
                            : 'border-slate-200/95 bg-white text-slate-950 shadow-xs hover:border-slate-400'
                      } ${scanHighlightClass}`}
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
                ? qrSheet.c.map((card, idx) => {
                    const sentenceRowOffset = qrSheet.l.length;
                    const cols = Math.max(1, gridCols);
                    const rowIdx = sentenceRowOffset + Math.floor(idx / cols);
                    const colIdx = idx % cols;
                    const isRowFocused = scanMode !== 'off' && safeRowIdx === rowIdx;
                    const isCellFocused = isRowFocused && scanPhase === 'cell' && safeColIdx === colIdx;
                    const isJustActivated = activatedItemId === `qr-${card.w}-${idx}`;
                    const scanHighlightClass = isJustActivated
                      ? 'ring-3 ring-teal-500'
                      : isCellFocused
                        ? isHC
                          ? 'ring-4 ring-white outline-4 outline-[#FFF04B]'
                          : 'ring-3 ring-teal-600 border-teal-600'
                        : isRowFocused
                          ? isHC
                            ? 'ring-4 ring-[#FFF04B]/85'
                            : 'ring-3 ring-amber-500 border-amber-500'
                          : '';
                    return (
                      <button
                        key={`${card.w}-${idx}`}
                        type="button"
                        data-switch-deck="true"
                        aria-current={isCellFocused ? 'true' : undefined}
                        onClick={() => speak(card.w)}
                        className={`relative rounded-3xl border p-5 flex flex-col items-center justify-between gap-3 min-h-[168px] transition-colors active:scale-[0.99] ${
                          isHC
                            ? 'border-2 border-[#FFF04B] bg-[#FFF04B] text-black hover:bg-yellow-300'
                            : isNight
                              ? 'border-slate-800 bg-slate-900 text-white hover:border-slate-600'
                              : 'border-slate-200/95 bg-white text-slate-950 shadow-xs hover:border-slate-400'
                        } ${scanHighlightClass}`}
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
                    );
                  })
                : DEFAULT_CARDS.map((card, idx) => {
                    const cols = Math.max(1, gridCols);
                    const rowIdx = Math.floor(idx / cols);
                    const colIdx = idx % cols;
                    const isRowFocused = scanMode !== 'off' && safeRowIdx === rowIdx;
                    const isCellFocused = isRowFocused && scanPhase === 'cell' && safeColIdx === colIdx;
                    const isJustActivated = activatedItemId === `default-${card.label}`;
                    const scanHighlightClass = isJustActivated
                      ? 'ring-3 ring-teal-500'
                      : isCellFocused
                        ? isHC
                          ? 'ring-4 ring-white outline-4 outline-[#FFF04B]'
                          : 'ring-3 ring-teal-600 border-teal-600'
                        : isRowFocused
                          ? isHC
                            ? 'ring-4 ring-[#FFF04B]/85'
                            : 'ring-3 ring-amber-500 border-amber-500'
                          : '';
                    return (
                      <button
                        key={card.label}
                        type="button"
                        data-switch-deck="true"
                        aria-current={isCellFocused ? 'true' : undefined}
                        onClick={() => speak(card.phrase)}
                        className={`relative rounded-3xl border p-5 flex flex-col items-center justify-between gap-3 min-h-[176px] transition-colors active:scale-[0.99] ${
                          isHC
                            ? 'border-2 border-[#FFF04B] bg-[#FFF04B] text-black hover:bg-yellow-300'
                            : isNight
                              ? 'border-slate-800 bg-slate-900 text-white hover:border-slate-600'
                              : 'border-slate-200/95 bg-white text-slate-950 shadow-xs hover:border-slate-400'
                        } ${scanHighlightClass}`}
                      >
                        <div className="h-20 w-20 flex items-center justify-center">
                          <SparkSymbol src={card.svgPath} alt={card.label} theme={theme} className="h-20 w-20" />
                        </div>
                        <span className="text-lg font-black text-center leading-tight">{card.label}</span>
                      </button>
                    );
                  })}
          </div>
        </div>

        {/* Motor AAC Switch Scanning Dock (Quiet single-row bar when Off; expands when active) */}
        <section
          aria-label="Switch accessibility scanning controls"
          className={`rounded-2xl border p-3.5 sm:p-4 space-y-3 transition-colors ${
            isHC
              ? 'border-2 border-[#FFF04B] bg-black text-[#FFF04B]'
              : isNight
                ? 'border-slate-800 bg-slate-900/90 text-slate-200'
                : 'border-slate-200/95 bg-white/90 text-slate-800 shadow-2xs'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Accessibility
                className={`h-4 w-4 shrink-0 ${
                  isHC ? 'text-[#FFF04B]' : isNight ? 'text-amber-400' : 'text-slate-700'
                }`}
              />
              <span className="text-xs font-extrabold uppercase tracking-wider">
                Switch Scanning (Motor AAC)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'off', label: 'Touch / Off' },
                  { id: '1-switch', label: '1-Switch Auto' },
                  { id: '2-switch', label: '2-Switch Step' },
                ] as const
              ).map((mode) => {
                const active = scanMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => configureScanMode(mode.id)}
                    className={`min-h-10 rounded-xl border px-3 py-1.5 text-xs font-black transition touch-manipulation ${
                      active
                        ? isHC
                          ? 'border-[#FFF04B] bg-[#FFF04B] text-black'
                          : isNight
                            ? 'border-amber-400 bg-amber-400 text-slate-950'
                            : 'border-slate-950 bg-slate-950 text-white'
                        : isHC
                          ? 'border-[#FFF04B]/50 bg-black text-[#FFF04B] hover:border-[#FFF04B]'
                          : isNight
                            ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-slate-500'
                            : 'border-slate-200 bg-[#F7F7F5] text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>

          {scanMode !== 'off' && (
            <div
              className={`space-y-3 border-t pt-3 ${
                isNight ? 'border-slate-800' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div
                  role="status"
                  aria-live="polite"
                  className={`font-extrabold ${
                    isHC ? 'text-[#FFF04B]' : isNight ? 'text-amber-300' : 'text-slate-900'
                  }`}
                >
                  {scanPaused
                    ? 'Paused — Press Space, Enter, or Select Switch to resume'
                    : scanPhase === 'row'
                      ? `Row Scan: Row ${safeRowIdx + 1} of ${scanMatrix.length} (${
                          scanMode === '1-switch'
                            ? 'Space / Switch locks row'
                            : 'Space steps row · Enter locks row'
                        })`
                      : `Column Scan (Row ${safeRowIdx + 1}): Item ${safeColIdx + 1} of ${
                          activeRowItems.length
                        } — “${activeRowItems[safeColIdx]?.scanLabel ?? ''}”`}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {scanMode === '1-switch' && (
                    <div
                      className={`inline-flex items-center gap-1 rounded-xl border p-1 ${
                        isNight ? 'border-slate-700 bg-slate-950' : 'border-slate-200 bg-[#F7F7F5]'
                      }`}
                    >
                      {[
                        { label: '1.2s', ms: 1200 },
                        { label: '1.8s', ms: 1800 },
                        { label: '2.5s', ms: 2500 },
                      ].map((spd) => (
                        <button
                          key={spd.ms}
                          type="button"
                          onClick={() => setScanIntervalMs(spd.ms)}
                          className={`min-h-9 rounded-lg px-2.5 py-1 text-[11px] font-black transition ${
                            scanIntervalMs === spd.ms
                              ? isHC
                                ? 'bg-[#FFF04B] text-black'
                                : 'bg-slate-950 text-white'
                              : isNight
                                ? 'text-slate-300 hover:text-white'
                                : 'text-slate-600 hover:text-slate-950'
                          }`}
                        >
                          {spd.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    aria-pressed={auditoryCue}
                    onClick={() => setAuditoryCue((v) => !v)}
                    title="Toggle spoken row and cell auditory scan cues"
                    className={`min-h-10 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      auditoryCue
                        ? isHC
                          ? 'border-[#FFF04B] bg-[#FFF04B] text-black'
                          : 'border-teal-300 bg-teal-50 text-teal-950'
                        : isNight
                          ? 'border-slate-700 bg-slate-800 text-slate-400'
                          : 'border-slate-200 bg-[#F7F7F5] text-slate-500'
                    }`}
                  >
                    {auditoryCue ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                    <span>Audio Cue</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {scanMode === '2-switch' ? (
                  <button
                    type="button"
                    data-switch-deck="true"
                    onClick={stepScanner}
                    className={`min-h-12 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition touch-manipulation ${
                      isHC
                        ? 'border-2 border-[#FFF04B] bg-black text-[#FFF04B] hover:bg-neutral-900'
                        : 'border-sky-300 bg-sky-50 text-sky-950 hover:bg-sky-100'
                    }`}
                  >
                    <SkipForward className="h-4 w-4" />
                    <span>Switch 1: Step (Space)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-switch-deck="true"
                    onClick={() => setScanPaused((p) => !p)}
                    className={`min-h-12 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition touch-manipulation ${
                      isHC
                        ? 'border-2 border-[#FFF04B] bg-black text-[#FFF04B] hover:bg-neutral-900'
                        : 'border-slate-300 bg-[#F7F7F5] text-slate-900 hover:bg-white'
                    }`}
                  >
                    {scanPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    <span>{scanPaused ? 'Resume Auto-Scan' : 'Pause Auto-Scan'}</span>
                  </button>
                )}

                <button
                  type="button"
                  data-switch-deck="true"
                  onClick={selectScanner}
                  className={`min-h-12 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition touch-manipulation ${
                    isHC
                      ? 'border-2 border-[#FFF04B] bg-[#FFF04B] text-black hover:bg-yellow-300'
                      : 'border-[#D45A1A] bg-[#D45A1A] text-white hover:bg-[#b84710]'
                  }`}
                >
                  <Volume2 className="h-4 w-4" />
                  <span>
                    {scanPhase === 'row'
                      ? scanMode === '2-switch'
                        ? 'Switch 2: Lock Row (Enter)'
                        : 'Switch: Lock Row (Space)'
                      : scanMode === '2-switch'
                        ? 'Switch 2: Speak Cell (Enter)'
                        : 'Switch: Speak Cell (Space)'}
                  </span>
                </button>

                <button
                  type="button"
                  data-switch-deck="true"
                  disabled={scanPhase === 'row'}
                  onClick={exitCellToRow}
                  className={`min-h-12 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition touch-manipulation ${
                    scanPhase === 'row'
                      ? 'cursor-not-allowed border-slate-200 bg-slate-100/60 text-slate-400'
                      : isHC
                        ? 'border-2 border-[#FFF04B] bg-black text-[#FFF04B] hover:bg-neutral-900'
                        : 'border-slate-300 bg-white text-slate-900 hover:border-slate-500'
                  }`}
                >
                  <CornerUpLeft className="h-4 w-4" />
                  <span>Back to Rows (Esc)</span>
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <footer
        className={`relative z-10 max-w-5xl mx-auto w-full pt-8 mt-8 border-t text-xs flex flex-wrap justify-between gap-2 ${
          isHC
            ? 'border-neutral-800 text-yellow-200'
            : isNight
              ? 'border-slate-800 text-slate-400'
              : 'border-slate-300/80 text-slate-600'
        }`}
      >
        <span>Rupam • Offline Zero-PII Touch Talker</span>
        <Link to="/" className="font-bold hover:underline">
          Platform Home
        </Link>
      </footer>
    </div>
  );
};
