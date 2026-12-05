import React, { useEffect, useState } from 'react';
import { SparkSymbol } from '../common/SparkSymbol';
import { useOptionalPersona } from '../../context/PersonaContext';
import { resolvePersonaAssetSrc } from '../../utils/symbolComposite';

interface SparkPointTooltip {
  word: string;
  src: string;
  top: number;
  left: number;
}

const SPARKPOINT_EXCLUDED_WORDS = new Set([
  'OS',
  'AI',
  'NHS',
  'CQC',
  'PDF',
  'API',
  'PII',
  'KLOE',
  'UK',
  'EAL',
  'OBF',
]);

const SPARKPOINT_SYMBOLS: Record<string, string> = {
  support: '/symbols/spark-core/help.svg',
  supports: '/symbols/spark-core/help.svg',
  communication: '/symbols/spark-core/ask.svg',
  communicate: '/symbols/spark-core/ask.svg',
  help: '/symbols/spark-core/help.svg',
  safe: '/symbols/spark-core/safe.svg',
  care: '/symbols/spark-core/safe.svg',
  hospital: '/symbols/spark-core/hospital.webp',
  clinic: '/symbols/spark-core/clinic.svg',
  doctor: '/symbols/spark-core/doctor.svg',
  nurse: '/symbols/spark-core/nurse.svg',
  calm: '/symbols/spark-core/calm.svg',
  quiet: '/symbols/spark-core/calm.svg',
  listen: '/symbols/spark-core/listen.svg',
  choice: '/symbols/spark-core/choice.webp',
  choices: '/symbols/spark-core/choice.webp',
  home: '/symbols/spark-core/home.svg',
  yes: '/symbols/spark-core/yes.svg',
  no: '/symbols/spark-core/no.svg',
  wait: '/symbols/spark-core/wait.svg',
  time: '/symbols/spark-core/time.svg',
};

interface SparkPointProviderProps {
  enabled?: boolean;
  children: React.ReactNode;
}

export const SparkPointProvider: React.FC<SparkPointProviderProps> = ({
  enabled = false,
  children,
}) => {
  const personaCtx = useOptionalPersona();
  const [tooltip, setTooltip] = useState<SparkPointTooltip | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerMove = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const block = target?.closest('h1, h2, h3, p, li, a, button') as HTMLElement | null;
      if (!block || block.closest('[data-spark-point-ignore="true"]')) {
        setTooltip(null);
        return;
      }

      const range = document.caretRangeFromPoint(event.clientX, event.clientY);
      const textNode = range?.startContainer;
      if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
        setTooltip(null);
        return;
      }

      const text = textNode.textContent ?? '';
      const offset = range.startOffset;
      const wordMatches = text.matchAll(/[A-Za-z]+/g);
      let hoveredWord: string | null = null;
      for (const match of wordMatches) {
        const start = match.index ?? 0;
        if (offset >= start && offset <= start + match[0].length) {
          hoveredWord = match[0];
          break;
        }
      }

      if (!hoveredWord) {
        setTooltip(null);
        return;
      }

      const normalizedWord = hoveredWord.toLowerCase();
      const matchedSrc = SPARKPOINT_SYMBOLS[normalizedWord];
      if (
        SPARKPOINT_EXCLUDED_WORDS.has(hoveredWord.toUpperCase()) ||
        !matchedSrc
      ) {
        setTooltip(null);
        return;
      }

      const resolvedSrc = personaCtx
        ? resolvePersonaAssetSrc(matchedSrc, personaCtx.resolvePersonaSymbol)
        : matchedSrc;

      setTooltip({
        word: hoveredWord,
        src: resolvedSrc,
        top: event.clientY + window.scrollY + 12,
        left: event.clientX + window.scrollX + 12,
      });
    };

    document.addEventListener('mousemove', handlePointerMove, { passive: true });
    return () => document.removeEventListener('mousemove', handlePointerMove);
  }, [enabled, personaCtx]);

  const activeTooltip = enabled ? tooltip : null;

  return (
    <>
      {children}
      {activeTooltip && (
        <div
          data-spark-point-ignore="true"
          role="tooltip"
          className="pointer-events-none absolute z-50 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-semibold text-slate-900 shadow-lg"
          style={{ top: activeTooltip.top, left: activeTooltip.left }}
        >
          <SparkSymbol src={activeTooltip.src} alt="" className="h-6 w-6 shrink-0" />
          <span>{activeTooltip.word}</span>
        </div>
      )}
    </>
  );
};
