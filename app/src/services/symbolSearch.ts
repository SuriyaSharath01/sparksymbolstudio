import { getMulberryCatalog, searchLocalSymbols } from '../utils/symbolSearch';

export type SymbolSource = 'spark_core' | 'mulberry' | 'open_food_facts';

export interface SymbolResult {
  id: string;
  label: string;
  image_url: string;
  source: SymbolSource | string;
  license: string;
  category: string;
}

const API_BASE = import.meta.env.VITE_SYMBOL_API_URL || 'http://127.0.0.1:8000';

export async function searchSymbols(params: {
  q: string;
  source?: SymbolSource | 'all';
  limit?: number;
  signal?: AbortSignal;
}): Promise<SymbolResult[]> {
  const query = params.q.trim();
  if (!query) return [];

  const localFallback = (): SymbolResult[] => {
    const catalog = getMulberryCatalog().filter((item) => {
      if (!params.source || params.source === 'all') return true;
      if (params.source === 'spark_core') return Boolean(item.imagePath?.includes('/spark-core/'));
      return item.source === params.source;
    });
    return searchLocalSymbols(query, catalog)
      .slice(0, params.limit ?? 30)
      .map((item) => ({
        id: item.id,
        label: item.label,
        image_url: item.imagePath,
        source: item.source,
        license: item.license,
        category: 'Spark Core',
      }));
  };

  if (import.meta.env.PROD && !import.meta.env.VITE_SYMBOL_API_URL) {
    return localFallback();
  }

  try {
    const url = new URL(`${API_BASE}/search`);
    url.searchParams.set('q', query);
    url.searchParams.set('limit', String(params.limit ?? 30));
    if (params.source && params.source !== 'all') {
      url.searchParams.set('source', params.source);
    }

    const res = await fetch(url.toString(), { signal: params.signal });
    if (!res.ok) {
      throw new Error(`Search failed (${res.status})`);
    }
    return res.json();
  } catch (err: unknown) {
    if ((err as { name?: string })?.name === 'AbortError') throw err;
    return localFallback();
  }
}
