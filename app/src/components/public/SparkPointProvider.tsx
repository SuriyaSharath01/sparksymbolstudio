import React, { useEffect, useState } from 'react';

interface SparkPointTooltip {
  word: string;
  src: string;
  top: number;
  left: number;
}

const SPARKPOINT_WHITELIST = new Set([
  'support',
  'communication',
  'help',
  'safe',
  'care',
]);

const SPARKPOINT_EXCLUDED_WORDS = new Set([
  'OS',
  'AI',
  'NHS',
  'CQC',
  'PDF',
  'API',
  'PII',
  'KLOE',
]);

const SPARKPOINT_SYMBOLS: Record<string, string> = {
  support: '/symbols/spark-core/help.svg',
  communication: '/symbols/spark-core/ask.svg',
  help: '/symbols/spark-core/help.svg',
  safe: '/symbols/spark-core/safe.svg',
  care: '/symbols/spark-core/safe.svg',
};

interface SparkPointProviderProps {
  enabled?: boolean;
  children: React.ReactNode;
}

export const SparkPointProvider: React.FC<SparkPointProviderProps> = ({
  enabled = false,
  children,
}) => {
  const [tooltip, setTooltip] = useState<SparkPointTooltip | null>(null);

  useEffect(() => {
    if (!enabled) {
      setTooltip(null);
      return;
    }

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
      if (
        SPARKPOINT_EXCLUDED_WORDS.has(hoveredWord.toUpperCase()) ||
        !SPARKPOINT_WHITELIST.has(normalizedWord)
      ) {
        setTooltip(null);
        return;
      }

      setTooltip({
        word: hoveredWord,
        src: SPARKPOINT_SYMBOLS[normalizedWord],
        top: event.clientY + window.scrollY + 12,
        left: event.clientX + window.scrollX + 12,
      });
    };

    document.addEventListener('mousemove', handlePointerMove, { passive: true });
    return () => document.removeEventListener('mousemove', handlePointerMove);
  }, [enabled]);

  return (
    <>
      {children}
      {enabled && tooltip && (
        <div
          data-spark-point-ignore="true"
          role="tooltip"
          className="pointer-events-none absolute z-50 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-semibold text-slate-900 shadow-lg"
          style={{ top: tooltip.top, left: tooltip.left }}
        >
          <img src={tooltip.src} alt="" aria-hidden="true" className="h-6 w-6 object-contain" />
          <span>{tooltip.word}</span>
        </div>
      )}
    </>
  );
};
