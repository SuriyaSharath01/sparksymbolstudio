import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Eye, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { SparkAsset } from './SparkAsset';
import { SensoryCheckIn } from './SensoryCheckIn';
import { CoRegulationBreath } from './CoRegulationBreath';
import { useCalmState, type SensoryLevel } from '../../context/CalmStateContext';

interface RoutineStep {
  id: string;
  label: string;
  note: string;
}

interface CalmRoutine {
  key: string;
  title: string;
  subtitle: string;
  steps: RoutineStep[];
}

const ROUTINES: CalmRoutine[] = [
  {
    key: 'sensory_reset',
    title: 'Sensory Reset',
    subtitle: 'Lower stimulation, step back, and settle at your own pace',
    steps: [
      { id: 'quiet_break', label: 'Quiet Space', note: 'Move away from bright or noisy spots' },
      { id: 'feeling_much_better', label: 'Steady Breath', note: 'Slow down together—no rush' },
      { id: 'need_help_now', label: 'Ask for Help', note: 'Let a trusted person know what you need' },
    ],
  },
  {
    key: 'outing_prep',
    title: 'Heading Out',
    subtitle: 'Predictable steps before leaving home or getting on transport',
    steps: [
      { id: 'feeling_much_better', label: 'Check How I Feel', note: 'Notice energy and comfort first' },
      { id: 'need_help_now', label: 'Pack Essentials', note: 'Keys, water, headphones, and board' },
      { id: 'quiet_break', label: 'Calm Transition', note: 'Take one quiet moment at the door' },
    ],
  },
  {
    key: 'daily_pause',
    title: 'Midday Pause',
    subtitle: 'A short reset between tasks, food, or activities',
    steps: [
      { id: 'feeling_much_better', label: 'Sip & Sit', note: 'Take a drink and rest your shoulders' },
      { id: 'anxious_worried', label: 'Name the Feeling', note: 'Just right, a bit much, or too much' },
      { id: 'quiet_break', label: 'Next Simple Step', note: 'Pick only one thing to do next' },
    ],
  },
];

const RESIDENT_CHECK_IN_BUTTONS: Array<{
  state: Exclude<SensoryLevel, null>;
  assetId: string;
  ariaLabel: string;
  ringClass: string;
}> = [
  {
    state: 'calm',
    assetId: 'feeling_much_better',
    ariaLabel: 'Just Right',
    ringClass: 'bg-emerald-100 border-emerald-500',
  },
  {
    state: 'anxious',
    assetId: 'anxious_worried',
    ariaLabel: 'A Bit Much',
    ringClass: 'bg-amber-100 border-amber-500',
  },
  {
    state: 'overwhelmed',
    assetId: 'sensory_meltdown',
    ariaLabel: 'Too Much',
    ringClass: 'bg-rose-100 border-rose-500',
  },
];

function createSoftBrownNoiseNode(ctx: AudioContext): AudioNode {
  const bufferSize = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;

  for (let i = 0; i < bufferSize; i += 1) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.02 * white) / 1.02;
    lastOut = data[i];
    data[i] *= 0.14;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;

  source.connect(filter);
  source.start();
  return filter;
}

export const CalmRoutineComposer: React.FC = () => {
  const { sensoryLevel, lowArousal, setSensoryLevel, setLowArousal, resetStopTaps } = useCalmState();
  const [selectedRoutineKey, setSelectedRoutineKey] = useState<string>('sensory_reset');
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [showBreath, setShowBreath] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [isResidentMode, setIsResidentMode] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = prefersReducedMotion || lowArousal;

  const activeRoutine =
    ROUTINES.find((r) => r.key === selectedRoutineKey) ?? ROUTINES[0];

  useEffect(() => {
    resetStopTaps();
  }, [resetStopTaps]);

  useEffect(() => {
    if (!soundEnabled) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }

    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;

    const ctx = new AudioContextCtor();
    const filteredNoise = createSoftBrownNoiseNode(ctx);
    filteredNoise.connect(ctx.destination);
    audioCtxRef.current = ctx;

    return () => {
      ctx.close().catch(() => {});
      audioCtxRef.current = null;
    };
  }, [soundEnabled]);

  const handleRoutineSwitch = (key: string) => {
    setSelectedRoutineKey(key);
    setActiveStepIndex(0);
  };

  const handleCheckIn = (state: Exclude<SensoryLevel, null>) => {
    if (!lowArousal && typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(20);
      } catch {}
    }
    setSensoryLevel(state);
    if (state === 'anxious' || state === 'overwhelmed') {
      setShowBreath(true);
    }
  };

  if (isResidentMode) {
    return (
      <div
        data-low-arousal={lowArousal ? 'true' : undefined}
        className="min-h-dvh w-full flex flex-col items-center justify-between px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:p-10 bg-teal-50/80 text-slate-900"
      >
        <div className="w-full max-w-4xl flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIsResidentMode(false)}
            className="min-h-12 px-5 py-3 rounded-full text-xs sm:text-sm font-bold bg-white/90 text-slate-700 border border-slate-200 hover:bg-white transition-colors touch-manipulation"
          >
            Staff View
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? 'Turn off soft sound' : 'Turn on soft sound'}
            className={`min-h-12 min-w-12 p-3.5 rounded-full border flex items-center justify-center transition-colors touch-manipulation ${
              soundEnabled
                ? 'bg-teal-800 text-white border-teal-800'
                : 'bg-white/90 text-slate-700 border-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
        </div>

        <div className="my-auto py-6 w-full flex flex-col items-center gap-10">
          <CoRegulationBreath variant="resident" />

          <div
            role="group"
            aria-label="How are things feeling?"
            className="flex flex-wrap items-center justify-center gap-6 sm:gap-8"
          >
            {RESIDENT_CHECK_IN_BUTTONS.map((btn) => {
              const isSelected = sensoryLevel === btn.state;
              return (
                <button
                  key={btn.state}
                  type="button"
                  aria-label={btn.ariaLabel}
                  aria-pressed={isSelected}
                  onClick={() => handleCheckIn(btn.state)}
                  className={`w-26 h-26 sm:w-28 sm:h-28 rounded-full border-4 shadow-md flex items-center justify-center transition-transform touch-manipulation ${
                    btn.ringClass
                  } ${isSelected ? 'ring-4 ring-slate-900/20 scale-105' : 'hover:scale-105'}`}
                >
                  <SparkAsset id={btn.assetId} label={btn.ariaLabel} className="w-14 h-14 sm:w-16 sm:h-16" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-4" />
      </div>
    );
  }

  return (
    <div
      data-low-arousal={lowArousal ? 'true' : undefined}
      className={`min-h-screen text-slate-900 transition-colors ${
        lowArousal ? 'bg-stone-100' : 'bg-slate-50'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-800">
              Spark Care · Calm Space
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
              Check-In, Routines &amp; Co-Regulation
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Low-clutter visual support designed for clarity, predictability, and calm.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsResidentMode(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border border-teal-700 bg-teal-50 text-teal-900 hover:bg-teal-100 transition-colors"
            >
              <Eye className="h-4 w-4" />
              <span>Resident Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                soundEnabled
                  ? 'border-teal-700 bg-teal-50 text-teal-900'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              <span>{soundEnabled ? 'Soft Sound ON' : 'Soft Sound'}</span>
            </button>
            <button
              type="button"
              onClick={() => setLowArousal(!lowArousal)}
              className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                lowArousal
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              {lowArousal ? 'Low-Arousal ON' : 'Low-Arousal'}
            </button>
            <button
              type="button"
              onClick={() => setShowBreath((prev) => !prev)}
              className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-teal-800 text-white hover:bg-teal-900 transition-colors"
            >
              {showBreath ? 'Hide Breathing' : 'Breathing Guide'}
            </button>
          </div>
        </header>

        <section
          aria-label="Calm routines"
          className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6"
        >
          <div className="flex flex-wrap gap-2">
            {ROUTINES.map((routine) => {
              const isSelected = routine.key === activeRoutine.key;
              return (
                <button
                  key={routine.key}
                  type="button"
                  onClick={() => handleRoutineSwitch(routine.key)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {routine.title}
                </button>
              );
            })}
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">{activeRoutine.title}</h2>
            <p className="text-sm text-slate-600">{activeRoutine.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <AnimatePresence mode="wait">
              {activeRoutine.steps.map((step, idx) => {
                const isCurrent = idx === activeStepIndex;
                return (
                  <motion.button
                    key={`${activeRoutine.key}-${step.id}-${idx}`}
                    type="button"
                    onClick={() => setActiveStepIndex(idx)}
                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
                    transition={
                      reduceMotion ? { duration: 0 } : { duration: 0.22, delay: idx * 0.05 }
                    }
                    className={`flex flex-col items-center text-center p-5 rounded-2xl border-2 transition-colors ${
                      isCurrent
                        ? 'border-teal-700 bg-teal-50/60'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-500 mb-2">
                      Step {idx + 1}
                    </span>
                    <div className="w-16 h-16 rounded-2xl bg-white border border-slate-100 flex items-center justify-center mb-3">
                      <SparkAsset id={step.id} label={step.label} className="w-12 h-12" />
                    </div>
                    <span className="text-base font-bold text-slate-900">{step.label}</span>
                    <span className="text-xs text-slate-600 mt-1">{step.note}</span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-3">
            <SensoryCheckIn onSelectState={handleCheckIn} />
            {sensoryLevel && (
              <p className="text-center text-xs font-medium text-slate-600 flex items-center justify-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-teal-700" />
                <span>
                  Current check-in:{' '}
                  <span className="font-semibold text-slate-900">{sensoryLevel}</span>
                </span>
              </p>
            )}
          </div>

          {showBreath ? (
            <CoRegulationBreath />
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center flex flex-col items-center justify-center min-h-[260px]">
              <p className="font-bold text-slate-800">Unhurried breathing ready</p>
              <p className="text-sm text-slate-600 mt-1 max-w-xs">
                Tap &ldquo;A Bit Much&rdquo;, &ldquo;Too Much&rdquo;, or &ldquo;Breathing Guide&rdquo; whenever a calm pacing circle helps.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
