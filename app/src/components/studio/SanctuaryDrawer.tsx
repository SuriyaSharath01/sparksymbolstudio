import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, Wind } from 'lucide-react';
import { CoRegulationBreath } from '../care/CoRegulationBreath';
import { SensoryCheckIn } from '../care/SensoryCheckIn';
import { useCalmState } from '../../context/CalmStateContext';

interface SanctuaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SanctuaryDrawer: React.FC<SanctuaryDrawerProps> = ({ isOpen, onClose }) => {
  const { sensoryLevel, lowArousal, setSensoryLevel, setLowArousal } = useCalmState();
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = prefersReducedMotion || lowArousal;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-[100] sanctuary-drawer"
          />

          <motion.aside
            aria-label="Studio Sanctuary"
            initial={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: 'spring', damping: 28, stiffness: 240 }
            }
            className="fixed top-0 right-0 h-full w-full max-w-md bg-slate-50 shadow-2xl z-[110] sanctuary-drawer overflow-y-auto border-l border-slate-200"
          >
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-3 z-10">
              <div className="flex items-center gap-2 text-teal-800">
                <Wind className="h-5 w-5" />
                <h2 className="text-lg font-bold">Studio Sanctuary</h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLowArousal(!lowArousal)}
                  className={`min-h-11 px-3.5 py-2 rounded-full text-xs font-bold border transition-colors touch-manipulation ${
                    lowArousal
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {lowArousal ? 'Low-Arousal ON' : 'Low-Arousal'}
                </button>
                <button
                  type="button"
                  aria-label="Close Sanctuary"
                  onClick={onClose}
                  className="min-h-11 min-w-11 p-2.5 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center transition-colors touch-manipulation"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-8">
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                  Sensory Check-In
                </h3>
                <SensoryCheckIn onSelectState={(state) => setSensoryLevel(state)} />
                {sensoryLevel && (
                  <p className="text-center text-xs font-medium text-slate-600 mt-2">
                    Active state: <span className="font-bold text-slate-900">{sensoryLevel}</span>
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                  Co-Regulation Breath
                </h3>
                <CoRegulationBreath />
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
