import React, { useEffect, useState } from 'react';
import { Eye, Sparkles, Volume2, X } from 'lucide-react';
import { getMulberryCatalog, searchLocalSymbols } from '../../utils/symbolSearch';
import type { SymbolAsset } from '../../types/symbols';
import { speakWithNeuralVoice } from '../../utils/neuralSpeech';

interface PointToken {
  word: string;
  src?: string;
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'is', 'are', 'was', 'were',
  'and', 'or', 'but', 'that', 'this', 'from', 'by', 'as', 'be', 'it', 'its', 'into', 'via',
]);

const VERIFIED_POINT_ICONS: Record<string, string> = {
  i: '/symbols/spark-core/i_me.svg',
  we: '/symbols/spark-core/we.svg',
  you: '/symbols/spark-core/you.svg',
  yes: '/symbols/spark-core/yes.svg',
  no: '/symbols/spark-core/no.svg',
  want: '/symbols/spark-core/want.webp',
  need: '/symbols/spark-core/want.webp',
  help: '/symbols/spark-core/help.svg',
  support: '/symbols/spark-core/help.svg',
  wait: '/symbols/spark-core/wait.svg',
  calm: '/symbols/spark-core/calm.svg',
  quiet: '/symbols/spark-core/calm.svg',
  listen: '/symbols/spark-core/listen.svg',
  read: '/symbols/spark-core/listen.svg',
  ask: '/symbols/spark-core/ask.svg',
  communicate: '/symbols/spark-core/ask.svg',
  communication: '/symbols/spark-core/ask.svg',
  tea: '/symbols/spark-core/cup_of_tea.svg',
  break: '/symbols/spark-core/quiet_break.svg',
  doctor: '/symbols/spark-core/doctor.svg',
  nurse: '/symbols/spark-core/nurse.svg',
  hospital: '/symbols/spark-core/hospital.webp',
  nhs: '/symbols/spark-core/hospital.webp',
  clinic: '/symbols/spark-core/clinic.svg',
  home: '/symbols/spark-core/home.svg',
  care: '/symbols/spark-core/safe.svg',
  safe: '/symbols/spark-core/safe.svg',
  cqc: '/symbols/spark-core/safe.svg',
  stop: '/symbols/spark-core/stop.webp',
  go: '/symbols/spark-core/go.webp',
  drink: '/symbols/spark-core/drink.webp',
  eat: '/symbols/spark-core/eat.webp',
  wash: '/symbols/spark-core/wash.webp',
  water: '/symbols/spark-core/water.webp',
  toilet: '/symbols/spark-core/toilet.webp',
  time: '/symbols/spark-core/time.svg',
  choice: '/symbols/spark-core/choice.webp',
  print: '/symbols/spark-core/choice.webp',
  medicine: '/symbols/spark-core/medicine.webp',
  symbols: '/symbols/spark-core/choice.webp',
  symbol: '/symbols/spark-core/choice.webp',
};

interface SparkPointProviderProps {
  enabled: boolean;
  children: React.ReactNode;
}

export const SparkPointProvider: React.FC<SparkPointProviderProps> = ({ enabled, children }) => {
  const [catalog] = useState<SymbolAsset[]>(() => getMulberryCatalog());
  const [hoveredText, setHoveredText] = useState<string>('');
  const [tokens, setTokens] = useState<PointToken[]>([]);
  const [dismissed, setDismissed] = useState<boolean>(false);

  useEffect(() => {
    if (!enabled) {
      setHoveredText('');
      setTokens([]);
      return;
    }

    let lastSample = '';
    const handlePointerOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-spark-point-ignore="true"]')) return;

      const block = target.closest('h1, h2, h3, p, li, a, button') as HTMLElement | null;
      if (!block) return;

      const raw = (block.innerText || '').replace(/\s+/g, ' ').trim();
      if (raw.length < 4 || raw.length > 160 || raw === lastSample) return;
      lastSample = raw;

      const words = raw.split(/\s+/).slice(0, 8);
      const resolved: PointToken[] = [];
      for (const w of words) {
        const clean = w.replace(/^[^\w]+|[^\w]+$/g, '');
        const lower = clean.toLowerCase();
        if (!clean || STOP_WORDS.has(lower)) continue;
        const direct = VERIFIED_POINT_ICONS[lower];
        const fallback = direct || searchLocalSymbols(clean, catalog)[0]?.imagePath;
        if (fallback) {
          resolved.push({ word: clean, src: fallback });
        }
        if (resolved.length >= 5) break;
      }

      if (resolved.length >= 2) {
        setDismissed(false);
        setHoveredText(raw);
        setTokens(resolved);
      }
    };

    document.addEventListener('mouseover', handlePointerOver, { passive: true });
    return () => document.removeEventListener('mouseover', handlePointerOver);
  }, [enabled, catalog]);

  return (
    <>
      {children}
      {enabled && !dismissed && tokens.length > 0 && (
        <aside
          data-spark-point-ignore="true"
          aria-label="SparkPoint live symbol reader"
          className="fixed bottom-4 right-4 z-40 max-w-sm rounded-2xl border border-teal-300 bg-white/98 p-3.5 shadow-xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-900">
              <Eye className="h-3.5 w-3.5 text-teal-700" />
              <span>SparkPoint Live Reader</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => void speakWithNeuralVoice(hoveredText)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#D45A1A] px-2 py-1 text-[10px] font-extrabold text-white hover:bg-[#b84710]"
              >
                <Volume2 className="h-3 w-3" />
                <span>Speak</span>
              </button>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Hide SparkPoint reader"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tokens.map((tok, i) => (
              <div
                key={`${tok.word}-${i}`}
                className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-center"
              >
                <img src={tok.src} alt="" aria-hidden="true" className="h-7 w-7 object-contain" />
                <span className="mt-1 text-[10px] font-extrabold text-slate-900">{tok.word}</span>
              </div>
            ))}
          </div>

          <p className="mt-2 line-clamp-1 text-[10px] font-medium text-slate-500">
            <Sparkles className="inline h-2.5 w-2.5 text-[#D45A1A] mr-1" />
            {hoveredText}
          </p>
        </aside>
      )}
    </>
  );
};
