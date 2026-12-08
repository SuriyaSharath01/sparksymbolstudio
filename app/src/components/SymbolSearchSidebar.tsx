import React, { useEffect, useState } from 'react';
import { searchSymbols, type SymbolResult, type SymbolSource } from '../services/symbolSearch';
import {
  getHybridFactoryStats,
  loadHybridFactory,
  searchHybridSymbols,
  subscribeHybridFactory,
  type HybridSymbolMatch,
} from '../utils/hybridSymbolFactory';
import { SparkCompositeSymbol } from './common/SparkCompositeSymbol';

interface Props {
  onSelectSymbol: (item: SymbolResult) => void;
  onClose?: () => void;
}

type SidebarFilter = SymbolSource | 'all' | 'hybrid';

interface SidebarSymbolItem extends SymbolResult {
  hybrid?: HybridSymbolMatch;
}

const SOURCE_TABS: { key: SidebarFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'hybrid', label: 'Compounds' },
  { key: 'spark_core', label: 'Rupam Core' },
  { key: 'mulberry', label: 'Mulberry' },
  { key: 'open_food_facts', label: 'UK Foods' },
];

function hybridToSidebarItem(m: HybridSymbolMatch): SidebarSymbolItem {
  const isSparkCore = m.primarySrc.startsWith('/symbols/spark-core/');
  const isCompound = Boolean(m.secondarySrc) || m.overlay !== 'none';
  return {
    id: m.id,
    label: m.label,
    image_url: m.primarySrc,
    source: isSparkCore ? 'spark_core' : 'mulberry',
    license: isCompound ? 'Compound · CC BY-SA 4.0' : 'CC BY-SA 4.0',
    category: m.category,
    hybrid: m,
  };
}

export const SymbolSearchSidebar: React.FC<Props> = ({ onSelectSymbol, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeSource, setActiveSource] = useState<SidebarFilter>('all');
  const [results, setResults] = useState<SidebarSymbolItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [factoryTick, setFactoryTick] = useState(0);

  useEffect(() => {
    void loadHybridFactory();
    return subscribeHybridFactory(() => setFactoryTick((t) => t + 1));
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setNotice(null);

      const rawHybrid = searchHybridSymbols(trimmed, 48);
      const filteredHybrid = rawHybrid
        .filter((m) => {
          if (activeSource === 'hybrid') {
            return Boolean(m.secondarySrc) || m.overlay !== 'none';
          }
          if (activeSource === 'spark_core') {
            return m.primarySrc.startsWith('/symbols/spark-core/');
          }
          if (activeSource === 'mulberry') {
            return (
              !m.primarySrc.startsWith('/symbols/spark-core/') &&
              !m.primarySrc.startsWith('/symbols/openmoji/')
            );
          }
          return true;
        })
        .slice(0, 36)
        .map(hybridToSidebarItem);

      if (activeSource === 'hybrid') {
        setResults(filteredHybrid);
        setLoading(false);
        return;
      }

      const apiSource: SymbolSource | 'all' =
        activeSource === 'open_food_facts' ||
        activeSource === 'spark_core' ||
        activeSource === 'mulberry'
          ? activeSource
          : 'all';

      try {
        const remote = await searchSymbols({
          q: trimmed,
          source: apiSource,
          limit: 24,
          signal: controller.signal,
        });
        const merged: SidebarSymbolItem[] = [];
        const seen = new Set<string>();
        const primaryList =
          activeSource === 'open_food_facts'
            ? [...remote, ...filteredHybrid]
            : [...filteredHybrid, ...remote];

        for (const item of primaryList) {
          const dedupeKey = `${item.label.toLowerCase()}::${item.image_url}`;
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);
          merged.push(item);
        }
        setResults(merged.slice(0, 42));
      } catch (err: unknown) {
        if ((err as { name?: string })?.name !== 'AbortError') {
          setResults(filteredHybrid);
          if (activeSource === 'open_food_facts') {
            setNotice('Offline mode: showing local food & drink symbols (UK barcode API offline).');
          }
        }
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, activeSource, factoryTick]);

  const hybridTotal = getHybridFactoryStats()?.totalHybrid ?? 25626;

  return (
    <aside className="fixed inset-y-14 right-0 z-30 flex w-80 max-w-[calc(100vw-1rem)] shrink-0 flex-col border-l border-slate-200 bg-white p-3 shadow-2xl lg:static lg:inset-auto lg:z-auto lg:h-full lg:shadow-none">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
          {hybridTotal.toLocaleString('en-GB')} Hybrid Symbol Engine
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 min-w-12 rounded-md px-2 py-0.5 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            ✕
          </button>
        )}
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => {
          const next = e.target.value;
          setQuery(next);
          if (!next.trim()) {
            setResults([]);
            setNotice(null);
            setLoading(false);
          }
        }}
        placeholder="Search cold water, dentist, not hungry..."
        className="min-h-12 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
      />

      <div className="mt-2 flex gap-1 overflow-x-auto pb-1">
        {SOURCE_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveSource(tab.key)}
            className={`min-h-10 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
              activeSource === tab.key
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && (
        <p className="mt-3 text-xs text-slate-500">
          Searching {hybridTotal.toLocaleString('en-GB')} offline &amp; compound symbols...
        </p>
      )}
      {notice && (
        <p className="mt-2 rounded-md bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900">
          {notice}
        </p>
      )}

      {!query.trim() && !loading && (
        <p className="mt-4 text-xs text-slate-500">
          Try typing <strong className="text-slate-700">cold water</strong>,{' '}
          <strong className="text-slate-700">not hungry</strong>, or{' '}
          <strong className="text-slate-700">dentist</strong> to add straight onto your board.
        </p>
      )}

      <div className="mt-3 grid flex-1 grid-cols-2 gap-2 overflow-y-auto pr-1">
        {results.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectSymbol(item)}
            className="flex min-h-24 flex-col items-center rounded-lg border border-slate-200 p-2 text-center hover:border-[#E36C2B] hover:bg-orange-50/40"
          >
            {item.hybrid && (item.hybrid.secondarySrc || item.hybrid.overlay !== 'none') ? (
              <div className="h-16 w-16">
                <SparkCompositeSymbol
                  primarySrc={item.hybrid.primarySrc}
                  alt={item.label}
                  secondarySrc={item.hybrid.secondarySrc}
                  secondaryAlt={item.hybrid.secondaryLabel}
                  layout={item.hybrid.layout}
                  overlay={item.hybrid.overlay}
                />
              </div>
            ) : (
              <img
                src={item.image_url}
                alt={item.label}
                loading="lazy"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                className="h-16 w-16 object-contain"
              />
            )}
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
