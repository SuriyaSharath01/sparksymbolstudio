import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const CoRegulationBreath: React.FC = () => {
  const [isBreathing, setIsBreathing] = useState(false);
  const [isCalmMode, setIsCalmMode] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState<'Start' | 'Inhale' | 'Hold' | 'Exhale' | 'Still'>('Start');
  const prefersReducedMotion = useReducedMotion();

  const isAnimationActive = isBreathing && !isCalmMode && !prefersReducedMotion;

  useEffect(() => {
    if (!isBreathing) {
      setPhaseLabel('Start');
      return;
    }
    if (!isAnimationActive) {
      setPhaseLabel('Still');
      return;
    }

    setPhaseLabel('Inhale');
    const tHold = window.setTimeout(() => setPhaseLabel('Hold'), 3200);
    const tExhale = window.setTimeout(() => setPhaseLabel('Exhale'), 4000);
    const intervalId: ReturnType<typeof setInterval> = window.setInterval(() => {
      setPhaseLabel('Inhale');
      window.setTimeout(() => setPhaseLabel('Hold'), 3200);
      window.setTimeout(() => setPhaseLabel('Exhale'), 4000);
    }, 8000);

    return () => {
      window.clearTimeout(tHold);
      window.clearTimeout(tExhale);
      window.clearInterval(intervalId);
    };
  }, [isBreathing, isAnimationActive]);

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-teal-50 rounded-3xl border border-teal-100 max-w-sm mx-auto">
      <div className="w-full flex justify-between items-center mb-6 gap-2">
        <h3 className="text-lg font-bold text-teal-900">Co-Regulation</h3>
        <button
          type="button"
          onClick={() => setIsCalmMode((prev) => !prev)}
          className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
            isCalmMode ? 'bg-teal-800 text-white' : 'bg-teal-200 text-teal-900'
          }`}
        >
          {isCalmMode ? 'Calm Mode ON' : 'Calm Mode OFF'}
        </button>
      </div>

      <button
        type="button"
        onClick={() => setIsBreathing((prev) => !prev)}
        className="relative w-48 h-48 rounded-full flex items-center justify-center overflow-hidden border-4 border-teal-200 bg-white shadow-inner"
      >
        {isAnimationActive && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 bg-teal-400/30"
            initial={{ height: '0%' }}
            animate={{ height: ['0%', '100%', '100%', '0%'] }}
            transition={{
              duration: 8,
              times: [0, 0.4, 0.5, 0.9],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
        <span className="relative z-10 text-teal-900 font-bold text-xl text-center">
          {phaseLabel}
        </span>
      </button>
    </div>
  );
};
