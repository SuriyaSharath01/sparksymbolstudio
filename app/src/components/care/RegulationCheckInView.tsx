import React, { useState } from 'react';
import { SensoryCheckIn } from './SensoryCheckIn';
import { CoRegulationBreath } from './CoRegulationBreath';

type SensoryState = 'calm' | 'anxious' | 'overwhelmed';

const SUPPORT_GUIDANCE: Record<
  SensoryState,
  { heading: string; detail: string; badgeClass: string }
> = {
  calm: {
    heading: 'Steady & settled',
    detail: 'Things feel manageable right now. Keep routines predictable and unhurried.',
    badgeClass: 'bg-emerald-50 border-emerald-200 text-emerald-950',
  },
  anxious: {
    heading: 'Gentle support suggested',
    detail: 'A slow breath or quieter space can help take the edge off before things build up.',
    badgeClass: 'bg-amber-50 border-amber-200 text-amber-950',
  },
  overwhelmed: {
    heading: 'Low-demand calm space',
    detail: 'Reduce noise and demands right away. Offer quiet space or steady breathing at their pace.',
    badgeClass: 'bg-rose-50 border-rose-200 text-rose-950',
  },
};

export const RegulationCheckInView: React.FC = () => {
  const [currentState, setCurrentState] = useState<SensoryState | null>(null);
  const [showBreathPrompt, setShowBreathPrompt] = useState<boolean>(false);

  const handleStateSelect = (stateId: SensoryState) => {
    setCurrentState(stateId);
    if (stateId === 'anxious' || stateId === 'overwhelmed') {
      setShowBreathPrompt(true);
    }
  };

  const activeGuidance = currentState ? SUPPORT_GUIDANCE[currentState] : null;

  return (
    <section
      aria-label="Sensory check-in and co-regulation"
      className="w-full max-w-4xl mx-auto px-4 py-8 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Calm Check-In &amp; Breathing</h2>
          <p className="text-sm text-slate-600">
            Simple visual check-in with optional unhurried breathing support.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowBreathPrompt((prev) => !prev)}
          className="px-4 py-2 rounded-full text-sm font-semibold border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors"
        >
          {showBreathPrompt ? 'Hide Breathing Guide' : 'Open Breathing Guide'}
        </button>
      </div>

      {activeGuidance && (
        <div className={`rounded-2xl border p-4 ${activeGuidance.badgeClass}`}>
          <p className="text-sm font-bold">{activeGuidance.heading}</p>
          <p className="text-sm mt-0.5">{activeGuidance.detail}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <SensoryCheckIn onSelectState={handleStateSelect} />
        {showBreathPrompt ? (
          <CoRegulationBreath />
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-slate-600 flex flex-col items-center justify-center min-h-[260px]">
            <p className="font-semibold text-slate-800">Breathing guide ready</p>
            <p className="text-sm mt-1 max-w-xs">
              Select &ldquo;A Bit Much&rdquo; or &ldquo;Too Much&rdquo;, or tap &ldquo;Open Breathing Guide&rdquo; whenever needed.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
