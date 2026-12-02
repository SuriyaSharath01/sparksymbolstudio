import React, { useEffect, useState } from 'react';
import { searchSymbols, type SymbolResult, type SymbolSource } from '../services/symbolSearch';

interface Props {
  onSelectSymbol: (item: SymbolResult) => void;
  onClose?: () => void;
}

const SOURCE_TABS: { key: SymbolSource | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'spark_core', label: 'Spark Core' },
  { key: 'mulberry', label: 'Mulberry' },
  { key: 'open_food_facts', label: 'UK Foods' },
];

export const SymbolSearchSidebar: React.FC<Props> = ({ onSelectSymbol, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeSource, setActiveSource] = useState<SymbolSource | 'all'>('all');
  const [results, setResults] = useState<SymbolResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await searchSymbols({
          q: trimmed,
          source: activeSource,
          limit: 30,
          signal: controller.signal,
        });
        setResults(data);
      } catch (err: unknown) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setError('Cannot reach search engine on :8000 — check uvicorn is running.');
        }
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, activeSource]);

  return (
    <aside className="fixed inset-y-14 right-0 z-30 flex w-80 max-w-[calc(100vw-1rem)] shrink-0 flex-col border-l border-slate-200 bg-white p-3 shadow-2xl lg:static lg:inset-auto lg:z-auto lg:h-full lg:shadow-none">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
          23k Symbol &amp; UK Food Engine
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-0.5 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            ✕
          </button>
        )}
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search Weetabix, squash, dentist..."
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
      />

      <div className="mt-2 flex gap-1 overflow-x-auto pb-1">
        {SOURCE_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveSource(tab.key)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
              activeSource === tab.key
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && <p className="mt-3 text-xs text-slate-500">Searching 23,484 items...</p>}
      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}

      {!query.trim() && !loading && (
        <p className="mt-4 text-xs text-slate-500">
          Try typing <strong className="text-slate-700">Weetabix</strong>,{' '}
          <strong className="text-slate-700">Robinsons</strong>, or{' '}
          <strong className="text-slate-700">dentist</strong> to add straight onto your board.
        </p>
      )}

      <div className="mt-3 grid flex-1 grid-cols-2 gap-2 overflow-y-auto pr-1">
        {results.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectSymbol(item)}
            className="flex flex-col items-center rounded-lg border border-slate-200 p-2 text-center hover:border-[#E36C2B] hover:bg-orange-50/40"
          >
            <img
              src={item.image_url}
              alt={item.label}
              loading="lazy"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
              className="h-16 w-16 object-contain"
            />
            <span className="mt-1 line-clamp-2 text-xs font-medium text-slate-800">
              {item.label}
            </span>
            <span className="mt-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
              {item.source === 'open_food_facts' ? `UK Food · ${item.license}` : item.license}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
};
