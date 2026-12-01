import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface CoRegulationBreathProps {
  variant?: 'staff' | 'resident';
}

export const CoRegulationBreath: React.FC<CoRegulationBreathProps> = ({
  variant = 'staff',
}) => {
  const [isBreathing, setIsBreathing] = useState(variant === 'resident');
  const [isCalmMode, setIsCalmMode] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState<'Start' | 'Inhale' | 'Hold' | 'Exhale' | 'Still'>(
    variant === 'resident' ? 'Inhale' : 'Start',
  );
  const prefersReducedMotion = useReducedMotion();

  const isAnimationActive = isBreathing && !isCalmMode && !prefersReducedMotion;
  const isResident = variant === 'resident';

  useEffect(() => {
    if (!isBreathing) {
      setPhaseLabel('Start');
      return;
    }
    if (!isAnimationActive) {
      setPhaseLabel('Still');
      return;
    }

    let holdTimeout: number | undefined;
    let exhaleTimeout: number | undefined;
    let cycleHoldTimeout: number | undefined;
    let cycleExhaleTimeout: number | undefined;

    const runStepSequence = (
      setHold: (id: number) => void,
      setExhale: (id: number) => void,
    ) => {
      setPhaseLabel('Inhale');
      const hId = window.setTimeout(() => setPhaseLabel('Hold'), 3200);
      const eId = window.setTimeout(() => setPhaseLabel('Exhale'), 4000);
      setHold(hId);
      setExhale(eId);
    };

    runStepSequence(
      (id) => {
        holdTimeout = id;
      },
      (id) => {
        exhaleTimeout = id;
      },
    );

    const intervalId: number = window.setInterval(() => {
      if (cycleHoldTimeout) window.clearTimeout(cycleHoldTimeout);
      if (cycleExhaleTimeout) window.clearTimeout(cycleExhaleTimeout);
      runStepSequence(
        (id) => {
          cycleHoldTimeout = id;
        },
        (id) => {
          cycleExhaleTimeout = id;
        },
      );
    }, 8000);

    return () => {
      if (holdTimeout) window.clearTimeout(holdTimeout);
      if (exhaleTimeout) window.clearTimeout(exhaleTimeout);
      if (cycleHoldTimeout) window.clearTimeout(cycleHoldTimeout);
      if (cycleExhaleTimeout) window.clearTimeout(cycleExhaleTimeout);
      window.clearInterval(intervalId);
    };
  }, [isBreathing, isAnimationActive]);

  return (
    <div
      className={`flex flex-col items-center justify-center bg-teal-50 rounded-3xl border border-teal-100 mx-auto ${
        isResident ? 'p-8 sm:p-10 w-full max-w-md' : 'p-8 max-w-sm'
      }`}
    >
      <div className="w-full flex justify-between items-center mb-6 gap-2">
        {!isResident ? (
          <h3 className="text-lg font-bold text-teal-900">Co-Regulation</h3>
        ) : (
          <span className="sr-only">Co-Regulation Breathing</span>
        )}
        <button
          type="button"
          onClick={() => setIsCalmMode((prev) => !prev)}
          className={`min-h-11 px-4 py-2.5 rounded-full text-xs font-bold transition-colors touch-manipulation ${
            isResident ? 'ml-auto' : ''
          } ${isCalmMode ? 'bg-teal-800 text-white' : 'bg-teal-200 text-teal-900'}`}
        >
          {isCalmMode ? 'Calm Mode ON' : 'Calm Mode OFF'}
        </button>
      </div>

      <button
        type="button"
        onClick={() => setIsBreathing((prev) => !prev)}
        aria-label={`Breathing guide: ${phaseLabel}`}
        className={`relative rounded-full flex items-center justify-center overflow-hidden border-4 border-teal-200 bg-white shadow-inner touch-manipulation ${
          isResident ? 'w-64 h-64 sm:w-72 sm:h-72' : 'w-48 h-48'
        }`}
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
        <span
          className={`relative z-10 text-teal-900 font-bold text-center ${
            isResident ? 'text-2xl sm:text-3xl' : 'text-xl'
          }`}
        >
          {phaseLabel}
        </span>
      </button>
    </div>
  );
};
