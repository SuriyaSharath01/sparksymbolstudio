import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SparkSymbol } from '../common/SparkSymbol';
import {
  ArrowRight,
  FileText,
  LayoutGrid,
  Pause,
  Play,
  Printer,
  QrCode,
  Scissors,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface SparkShowcaseReelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ReelScene {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  narration: string;
  ctaLabel: string;
  ctaTo: string;
}

const REEL_SCENES: ReelScene[] = [
  {
    id: 'board',
    code: '01 · A4 BOARD BUILDER',
    title: 'Build A4 Communication Boards in 60 Seconds',
    subtitle: 'Tap any verified UK symbol on the right dock—cards snap into 2×1, 2×2, 3×2 or 3×3 grids with Fitzgerald Key borders.',
    narration: 'Build crisp A4 visual schedules and choice boards in sixty seconds, with Fitzgerald Key grammar borders and inline editing.',
    ctaLabel: 'Try Board Builder',
    ctaTo: '/studio?sentence=Wash%20hands%20drink%20tea',
  },
  {
    id: 'writer',
    code: '02 · SYMBOL WRITER A4',
    title: 'Type Plain English. Symbols Appear Live.',
    subtitle: 'Write Easy Read letters, care notes, and hospital guides while symbols attach automatically above every word.',
    narration: 'Type plain English sentences and watch clear UK symbols appear live above every word for Easy Read sheets.',
    ctaLabel: 'Open Symbol Writer',
    ctaTo: '/studio?tab=easyread',
  },
  {
    id: 'print',
    code: '03 · LANYARDS & HOSPITAL PASSPORT',
    title: '1:1 Pocket Lanyards & NHS Hospital Grab Sheets',
    subtitle: 'Print cut-ready keyring cards with punch guides, 5cm PECS tiles, or a 1-page NHS AIS Hospital Communication Passport.',
    narration: 'Print true-size pocket lanyard cards with punch guides, five centimetre PECS tiles, or an urgent NHS Hospital Passport.',
    ctaLabel: 'Explore Print Formats',
    ctaTo: '/studio?sentence=Go%20hospital%20nurse%20safe',
  },
  {
    id: 'qr',
    code: '04 · ZERO-PII QR POCKET TALKER',
    title: 'Scan Any A4 Sheet to Speak on Mobile',
    subtitle: 'Every A4 document generates an offline Zero-PII QR code so any phone becomes a touch-to-speak UK voice talker.',
    narration: 'Scan the QR code on any printed sheet to open an offline pocket talker with natural UK voice output.',
    ctaLabel: 'Build a Talker in Studio',
    ctaTo: '/studio?sentence=I%20want%20help',
  },
];

const WRITER_DEMO_TOKENS = [
  { word: 'I', icon: '/symbols/spark-core/i_me.svg' },
  { word: 'want', icon: '/symbols/spark-core/want.webp' },
  { word: 'cup of tea', icon: '/symbols/spark-core/cup_of_tea.svg' },
  { word: 'and', icon: '' },
  { word: 'quiet break', icon: '/symbols/spark-core/quiet_break.svg' },
];

export const SparkShowcaseReel: React.FC<SparkShowcaseReelProps> = ({ isOpen, onClose }) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [tick, setTick] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateReducedMotion = () => setReducedMotion(mediaQuery.matches);
    updateReducedMotion();
    mediaQuery.addEventListener('change', updateReducedMotion);
    return () => mediaQuery.removeEventListener('change', updateReducedMotion);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    setSceneIdx(0);
    setTick(0);
    setIsPlaying(true);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isPlaying || reducedMotion) return;
    const interval = window.setInterval(() => {
      setTick((prev) => {
        const next = prev + 1;
        if (next % 18 === 0) {
          setSceneIdx((s) => (s + 1) % REEL_SCENES.length);
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [isOpen, isPlaying, reducedMotion]);

  useEffect(() => {
    if (!isOpen || !voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(REEL_SCENES[sceneIdx].narration);
    utter.lang = 'en-GB';
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  }, [isOpen, sceneIdx, voiceEnabled]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const direction = e.key === 'ArrowRight' ? 1 : -1;
        const nextScene = (sceneIdx + direction + REEL_SCENES.length) % REEL_SCENES.length;
        setSceneIdx(nextScene);
        setTick((current) => nextScene * 18 + (current % 18));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, sceneIdx]);

  if (!isOpen) return null;

  const activeScene = REEL_SCENES[sceneIdx];
  const totalSeconds = Math.floor(tick / 4);
  const frames = (tick % 4) * 6;
  const timecode = `00:00:${String(totalSeconds % 60).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
  const typedChars = Math.min(31, ((tick % 18) + 1) * 2);
  const typedPreview = 'I want cup of tea and quiet break'.slice(0, typedChars);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Spark Interactive Showcase Reel"
    >
      <div
        className="relative w-full max-w-4xl rounded-3xl border border-white/15 bg-[#0B0D11] p-5 sm:p-7 text-white shadow-[0_32px_100px_rgba(0,0,0,0.85)] motion-reduce:[&_*]:animate-none motion-reduce:[&_*]:transition-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Amber Viewfinder Corner Brackets */}
        <span aria-hidden="true" className="pointer-events-none absolute -top-2 -left-2 h-6 w-6 border-t-2 border-l-2 border-amber-400 rounded-tl-md" />
        <span aria-hidden="true" className="pointer-events-none absolute -top-2 -right-2 h-6 w-6 border-t-2 border-r-2 border-amber-400 rounded-tr-md" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-2 -left-2 h-6 w-6 border-b-2 border-l-2 border-amber-400 rounded-bl-md" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-2 -right-2 h-6 w-6 border-b-2 border-r-2 border-amber-400 rounded-br-md" />

        {/* Top Viewfinder HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5 mb-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-rose-300">
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              <span>SPARK REEL</span>
            </span>
            <span className="font-mono text-xs font-bold tracking-wider text-amber-300">
              {timecode}
            </span>
            <span className="hidden sm:inline text-xs font-bold text-slate-400">
              {activeScene.code}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setVoiceEnabled((v) => {
                  const next = !v;
                  if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                  return next;
                });
              }}
              className={`inline-flex min-h-12 min-w-12 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                voiceEnabled
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {voiceEnabled ? <Volume2 className="h-3.5 w-3.5 text-amber-400" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{voiceEnabled ? 'UK Voice: ON' : 'Voiceover'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex min-h-12 min-w-12 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/10 transition"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5 text-amber-400" /> : <Play className="h-3.5 w-3.5 text-amber-400" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Spark Showcase Reel"
              className="min-h-12 min-w-12 rounded-lg border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Center Animated Stage */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center min-h-[290px]">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{activeScene.code}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
              {activeScene.title}
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
              {activeScene.subtitle}
            </p>
            <div className="pt-2">
              <Link
                to={activeScene.ctaTo}
                onClick={onClose}
                className="inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E36C2B] to-[#D45A1A] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110"
              >
                <span>{activeScene.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Live Motion Canvas */}
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#151923] p-5 flex items-center justify-center min-h-[260px]">
            {sceneIdx === 0 && (
              <div className="w-full max-w-[360px] rounded-lg bg-white p-4 text-slate-900 shadow-2xl transition-all duration-500">
                <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-3">
                  <span className="text-xs font-black uppercase tracking-wider">Morning Routine</span>
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                    Key: ON · 2×2
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: 'WASH', src: '/symbols/spark-core/wash.webp', border: 'border-emerald-500 bg-emerald-50/50' },
                    { label: 'HANDS', src: '/symbols/spark-core/handwashing.webp', border: 'border-orange-500 bg-orange-50/40' },
                    { label: 'DRINK', src: '/symbols/spark-core/drink.webp', border: 'border-emerald-500 bg-emerald-50/50' },
                    { label: 'CUP OF TEA', src: '/symbols/spark-core/cup_of_tea.svg', border: 'border-orange-500 bg-orange-50/40' },
                  ].map((card, i) => (
                    <div
                      key={card.label}
                      style={{ transitionDelay: `${i * 90}ms` }}
                      className={`flex flex-col items-center justify-center rounded-xl border-2 p-2.5 h-24 transition-all duration-500 ${card.border}`}
                    >
                      <SparkSymbol src={card.src} alt={card.label} className="h-10 w-10 mb-1" />
                      <span className="text-[11px] font-black text-slate-900">{card.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sceneIdx === 1 && (
              <div className="w-full max-w-[390px] rounded-lg bg-white p-5 text-slate-900 shadow-2xl">
                <div className="mb-3 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs font-bold text-slate-800">
                  {typedPreview}
                  <span className="ml-0.5 inline-block h-3.5 w-0.5 bg-[#E36C2B] animate-pulse" />
                </div>
                <div className="flex flex-wrap items-end gap-2.5 pt-2">
                  {WRITER_DEMO_TOKENS.map((tok) =>
                    tok.icon ? (
                      <div
                        key={tok.word}
                        className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2"
                      >
                        <SparkSymbol src={tok.icon} alt={tok.word} className="h-9 w-9" />
                        <span className="mt-1 text-[11px] font-extrabold text-slate-900">{tok.word}</span>
                      </div>
                    ) : (
                      <span key={tok.word} className="pb-2 text-xs font-bold text-slate-500">
                        {tok.word}
                      </span>
                    ),
                  )}
                </div>
              </div>
            )}

            {sceneIdx === 2 && (
              <div className="w-full max-w-[390px] grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white p-3.5 text-slate-900 shadow-xl border-2 border-dashed border-slate-400 flex flex-col items-center text-center">
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-[#D45A1A] mb-2">
                    <Scissors className="h-3 w-3" /> Lanyard Card
                  </span>
                  <SparkSymbol src="/symbols/spark-core/nurse.svg" alt="Nurse" className="h-12 w-12 mb-1.5" />
                  <span className="text-xs font-black uppercase">Nurse / Help</span>
                  <span className="mt-1 text-[10px] text-slate-500">1:1 Keyring Trim</span>
                </div>
                <div className="rounded-xl bg-white p-3.5 text-slate-900 shadow-xl border-2 border-slate-900 flex flex-col justify-between">
                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                    <SparkSymbol src="/symbols/spark-core/hospital.webp" alt="Hospital" className="h-8 w-8" />
                    <span className="text-[11px] font-black leading-tight">NHS Hospital Grab Sheet</span>
                  </div>
                  <div className="mt-2 space-y-1 text-[10px] font-bold text-slate-700">
                    <div className="rounded bg-amber-50 px-2 py-1">1. How I Communicate</div>
                    <div className="rounded bg-sky-50 px-2 py-1">2. Sensory &amp; Calming</div>
                    <div className="rounded bg-rose-50 px-2 py-1">3. How I Show Pain</div>
                  </div>
                </div>
              </div>
            )}

            {sceneIdx === 3 && (
              <div className="w-full max-w-[360px] rounded-2xl bg-white p-5 text-slate-900 shadow-2xl flex items-center gap-4">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 bg-slate-50">
                  <QrCode className="h-16 w-16 text-slate-950" />
                </div>
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                    Zero-PII Offline QR
                  </span>
                  <h3 className="text-sm font-black text-slate-950">Pocket Live Talker</h3>
                  <p className="text-[11px] leading-snug text-slate-600">
                    Point any phone camera at your A4 printout to speak phrases aloud in UK English.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Chapter Timeline Bar */}
        <div className="mt-6 grid grid-cols-2 gap-2 border-t border-white/10 pt-4 sm:grid-cols-4">
          {REEL_SCENES.map((scene, idx) => {
            const Icon = idx === 0 ? LayoutGrid : idx === 1 ? FileText : idx === 2 ? Printer : Volume2;
            const active = idx === sceneIdx;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  setSceneIdx(idx);
                  setTick(idx * 18);
                }}
                className={`flex min-h-12 min-w-12 items-center gap-2 rounded-xl border px-3 py-2 text-left transition ${
                  active
                    ? 'border-amber-400 bg-amber-500/15 text-white'
                    : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                <span className="truncate text-[11px] font-extrabold">{scene.code.split('· ')[1]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
