import { useState } from 'react';
import { ChevronLeft, ChevronRight, Orbit, Shuffle } from 'lucide-react';
import {
  Persona,
  SKIN_TONE_SWATCHES,
  usePersona,
} from '../context/PersonaContext';
import { useCalmState } from '../context/CalmStateContext';
import { SparkSymbol } from './common/SparkSymbol';

const PERSONA_OPTIONS: { id: Persona; label: string; icon: string }[] = [
  { id: 'neutral', label: 'Default', icon: '/symbols/spark-core/i_me.svg' },
  { id: 'girl', label: 'Girl', icon: '/symbols/spark-core/girl.svg' },
  { id: 'boy', label: 'Boy', icon: '/symbols/spark-core/boy.svg' },
  { id: 'woman', label: 'Woman', icon: '/symbols/spark-core/woman.svg' },
  { id: 'man', label: 'Man', icon: '/symbols/spark-core/man.svg' },
  { id: 'older_woman', label: 'Older Woman', icon: '/symbols/spark-core/older_woman.svg' },
  { id: 'older_man', label: 'Older Man', icon: '/symbols/spark-core/older_man.svg' },
];

const ORBITAL_PECS_CONCEPTS: { baseId: string; label: string; badge: string }[] = [
  { baseId: 'i_me', label: 'I / Me', badge: 'Core' },
  { baseId: 'calm', label: 'Calm', badge: 'Regulation' },
  { baseId: 'listen', label: 'Listen', badge: 'Routine' },
  { baseId: 'ask', label: 'Ask', badge: 'Prompt' },
  { baseId: 'doctor', label: 'Doctor', badge: 'Clinical' },
];

export const PersonaSwitcher = () => {
  const {
    activePersona,
    setPersona,
    skinTone,
    setSkinTone,
    shuffleSkinAndPersona,
    resolvePersonaSymbol,
  } = usePersona();
  const { lowArousal } = useCalmState();
  const [orbitIdx, setOrbitIdx] = useState(0);
  const [showOrbitalStage, setShowOrbitalStage] = useState(true);

  const currentPersonaMeta =
    PERSONA_OPTIONS.find((p) => p.id === activePersona) ?? PERSONA_OPTIONS[0];
  const currentSkinMeta =
    SKIN_TONE_SWATCHES.find((s) => s.id === skinTone) ?? SKIN_TONE_SWATCHES[0];

  const stepOrbit = (delta: number) => {
    setOrbitIdx((prev) => (prev + delta + ORBITAL_PECS_CONCEPTS.length) % ORBITAL_PECS_CONCEPTS.length);
  };

  return (
    <div className="space-y-2.5" role="group" aria-label="Board Persona & Skin Tone Controls">
      {/* Primary Persona & Shuffle Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/90 p-1">
          {PERSONA_OPTIONS.map((p) => {
            const active = activePersona === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPersona(p.id)}
                title={p.label}
                aria-pressed={active}
                className={`min-h-12 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs ring-2 ring-[#E36C2B]'
                    : 'text-slate-600 opacity-80 hover:bg-white/70 hover:opacity-100'
                }`}
              >
                <SparkSymbol src={p.icon} alt="" className="h-6 w-6 shrink-0" />
                <span className="hidden sm:inline">{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* SEND Symbol Boards-Parity Shuffle Skin Tones Button */}
        <button
          type="button"
          onClick={shuffleSkinAndPersona}
          title="Cycle inclusive skin tone across inline symbols"
          className="min-h-12 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow-xs transition hover:border-amber-400 hover:bg-amber-50/40"
        >
          <span
            className="h-3.5 w-3.5 rounded-full border border-slate-400/60 shrink-0"
            style={{ backgroundColor: currentSkinMeta.hex }}
            aria-hidden="true"
          />
          <Shuffle className="h-3.5 w-3.5 text-[#D45A1A]" />
          <span>Skin: {currentSkinMeta.label}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowOrbitalStage((v) => !v)}
          aria-expanded={showOrbitalStage}
          className="min-h-12 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
        >
          <Orbit className="h-3.5 w-3.5 text-slate-600" />
          <span>{showOrbitalStage ? 'Hide PECS Orbit' : 'Show PECS Orbit'}</span>
        </button>
      </div>

      {/* Collapsible Orbital Persona & PECS Preview Ring */}
      {showOrbitalStage && (
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-3.5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Centre Active Persona Pedestal */}
            <div className="flex items-center gap-3 rounded-xl border border-amber-500/25 bg-amber-50/50 px-3.5 py-2.5 shrink-0">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/40 bg-white p-1.5 shadow-xs">
                <SparkSymbol
                  src={currentPersonaMeta.icon}
                  alt={currentPersonaMeta.label}
                  className="h-11 w-11"
                />
              </div>
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                  Live Persona Stage
                </div>
                <div className="text-sm font-black text-slate-900">
                  {currentPersonaMeta.label} · {currentSkinMeta.label}
                </div>
                {/* Direct Skin Tone Swatch Bar */}
                <div className="mt-1.5 flex items-center gap-1.5" role="group" aria-label="Skin tone swatches">
                  {SKIN_TONE_SWATCHES.map((sw) => {
                    const isSelected = sw.id === skinTone;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => setSkinTone(sw.id)}
                        title={`Skin tone: ${sw.label}`}
                        aria-label={`Skin tone: ${sw.label}`}
                        aria-pressed={isSelected}
                        className={`h-5 w-5 rounded-full border transition ${
                          isSelected
                            ? 'scale-110 border-slate-950 ring-2 ring-[#E36C2B]'
                            : 'border-slate-400/70 hover:scale-105'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Orbital 5-Card PECS Carousel */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              <button
                type="button"
                onClick={() => stepOrbit(-1)}
                aria-label="Rotate PECS orbit left"
                className="min-h-12 min-w-12 inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2">
                {ORBITAL_PECS_CONCEPTS.map((item, idx) => {
                  const total = ORBITAL_PECS_CONCEPTS.length;
                  const rel = (idx - orbitIdx + total) % total;
                  const isFocused = rel === 0;
                  const resolvedSlug = resolvePersonaSymbol(item.baseId);
                  const resolvedSrc = `/symbols/spark-core/${resolvedSlug}.svg`;

                  return (
                    <button
                      key={item.baseId}
                      type="button"
                      onClick={() => setOrbitIdx(idx)}
                      className={`min-h-12 flex flex-col items-center justify-center rounded-xl border px-3 py-2 text-center ${
                        lowArousal ? '' : 'transition-transform duration-300 ease-out'
                      } ${
                        isFocused
                          ? 'scale-105 border-[#E36C2B] bg-white shadow-xs ring-2 ring-[#E36C2B]/30'
                          : 'border-slate-200 bg-slate-50/80 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <SparkSymbol src={resolvedSrc} alt={item.label} className="h-9 w-9" />
                      <span className="mt-1 text-[11px] font-extrabold text-slate-900">
                        {item.label}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => stepOrbit(1)}
                aria-label="Rotate PECS orbit right"
                className="min-h-12 min-w-12 inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
