import React, { useState } from 'react';
import { SparkAsset } from './SparkAsset';

interface SensoryCheckInProps {
  onSelectState?: (stateId: 'calm' | 'anxious' | 'overwhelmed') => void;
}

const STATES: Array<{
  id: 'calm' | 'anxious' | 'overwhelmed';
  assetId: string;
  label: string;
  activeClass: string;
}> = [
  {
    id: 'calm',
    assetId: 'feeling_much_better',
    label: 'Just Right',
    activeClass: 'bg-emerald-100 border-emerald-400 text-emerald-950',
  },
  {
    id: 'anxious',
    assetId: 'anxious_worried',
    label: 'A Bit Much',
    activeClass: 'bg-amber-100 border-amber-400 text-amber-950',
  },
  {
    id: 'overwhelmed',
    assetId: 'sensory_meltdown',
    label: 'Too Much',
    activeClass: 'bg-rose-100 border-rose-400 text-rose-950',
  },
];

export const SensoryCheckIn: React.FC<SensoryCheckInProps> = ({ onSelectState }) => {
  const [selected, setSelected] = useState<'calm' | 'anxious' | 'overwhelmed' | null>(null);

  const handlePick = (id: 'calm' | 'anxious' | 'overwhelmed') => {
    setSelected(id);
    onSelectState?.(id);
  };

  return (
    <div className="p-6 bg-white rounded-3xl border border-slate-200 max-w-md mx-auto shadow-sm">
      <h3 className="text-xl font-bold text-slate-800 text-center mb-6">
        How are things feeling?
      </h3>

      <div className="flex flex-col gap-3">
        {STATES.map((state) => {
          const isSelected = selected === state.id;
          return (
            <button
              key={state.id}
              type="button"
              onClick={() => handlePick(state.id)}
              className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
                isSelected
                  ? `${state.activeClass} scale-[1.02] shadow-md`
                  : 'border-slate-100 bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm shrink-0">
                <SparkAsset id={state.assetId} label={state.label} className="w-8 h-8" />
              </div>
              <span
                className={`text-lg font-bold ${isSelected ? '' : 'text-slate-700'}`}
              >
                {state.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
