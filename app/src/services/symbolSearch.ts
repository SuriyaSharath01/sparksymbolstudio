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
}
