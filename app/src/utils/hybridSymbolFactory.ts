import type { CompositeLayout, SymbolOverlay } from './symbolComposite';

export interface HybridSymbolMatch {
  id: string;
  key: string;
  label: string;
  primarySrc: string;
  secondarySrc?: string;
  secondaryLabel?: string;
  layout: CompositeLayout;
  overlay: SymbolOverlay;
  category: string;
  pos: string;
}

export interface HybridFactoryStats {
  totalHybrid: number;
  uniqueBaseAssets: number;
  curatedCompounds: number;
  qualifierCompounds: number;
  grammarInflections: number;
  routineCompounds: number;
}

type HybridEntryTuple = [
  key: string,
  label: string,
  primaryAssetIdx: number,
  secondaryAssetIdx: number,
  layoutIdx: number,
  overlayIdx: number,
  categoryIdx: number,
  pos: string,
];

interface HybridFactoryBundle {
  version: string;
  generatedAt: string;
  stats: HybridFactoryStats;
  assets: string[];
  layouts: CompositeLayout[];
  overlays: SymbolOverlay[];
  categories: string[];
  entries: HybridEntryTuple[];
}

let cachedBundle: HybridFactoryBundle | null = null;
let phraseIndex: Map<string, number> | null = null;
let tokenSearchIndex: Map<string, number[]> | null = null;
let loadPromise: Promise<boolean> | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      // ignore subscriber errors
    }
  }
}

export function subscribeHybridFactory(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getHybridFactoryStats(): HybridFactoryStats | null {
  return cachedBundle?.stats ?? null;
}

function buildIndexes(bundle: HybridFactoryBundle) {
  const pMap = new Map<string, number>();
  const tMap = new Map<string, number[]>();

  for (let i = 0; i < bundle.entries.length; i += 1) {
    const row = bundle.entries[i];
    const key = row[0];
    pMap.set(key, i);

    const words = key.split(' ');
    for (const w of words) {
      if (w.length < 2) continue;
      let bucket = tMap.get(w);
      if (!bucket) {
        bucket = [];
        tMap.set(w, bucket);
      }
      if (bucket.length < 180) {
        bucket.push(i);
      }
    }
  }

  phraseIndex = pMap;
  tokenSearchIndex = tMap;
}

function hydrateEntry(bundle: HybridFactoryBundle, idx: number): HybridSymbolMatch | null {
  const row = bundle.entries[idx];
  if (!row) return null;
  const [key, label, pIdx, sIdx, lIdx, oIdx, cIdx, pos] = row;
  const primarySrc = bundle.assets[pIdx];
  if (!primarySrc) return null;
  const secondarySrc = sIdx >= 0 ? bundle.assets[sIdx] : undefined;
  const secondaryLabel = secondarySrc
    ? secondarySrc
        .split('/')
        .pop()
        ?.replace(/\.(svg|webp)$/i, '')
        .replace(/[_-]+/g, ' ')
    : undefined;

  return {
    id: `hybrid_${idx}_${key.replace(/\s+/g, '_')}`,
    key,
    label,
    primarySrc,
    secondarySrc,
    secondaryLabel,
    layout: bundle.layouts[lIdx] || (secondarySrc ? 'badge-br' : 'single'),
    overlay: bundle.overlays[oIdx] || 'none',
    category: bundle.categories[cIdx] || 'Hybrid Factory',
    pos: pos || 'n',
  };
}

export function loadHybridFactory(): Promise<boolean> {
  if (cachedBundle) return Promise.resolve(true);
  if (loadPromise) return loadPromise;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return Promise.resolve(false);
  }

  loadPromise = fetch('/hybrid-symbols.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<HybridFactoryBundle>;
    })
    .then((data) => {
      if (data && Array.isArray(data.assets) && Array.isArray(data.entries)) {
        buildIndexes(data);
        cachedBundle = data;
        notifyListeners();
        return true;
      }
      return false;
    })
    .catch(() => {
      loadPromise = null;
      return false;
    });

  return loadPromise;
}

if (typeof window !== 'undefined') {
  void loadHybridFactory();
}

export function hasHybridPhrase(cleanLower: string): boolean {
  if (!phraseIndex) return false;
  return phraseIndex.has(cleanLower);
}

export function lookupHybridConcept(cleanLower: string): HybridSymbolMatch | null {
  if (!cachedBundle || !phraseIndex) return null;
  const idx = phraseIndex.get(cleanLower);
  if (idx === undefined) return null;
  return hydrateEntry(cachedBundle, idx);
}

export function searchHybridSymbols(query: string, limit = 12): HybridSymbolMatch[] {
  if (!cachedBundle || !tokenSearchIndex || !phraseIndex) return [];
  const q = query
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!q) return [];

  const scored = new Map<number, number>();
  const exactIdx = phraseIndex.get(q);
  if (exactIdx !== undefined) {
    scored.set(exactIdx, 500);
  }

  const terms = q.split(' ').filter((t) => t.length >= 2);
  if (terms.length > 0) {
    const candidateSets = terms.map((t) => tokenSearchIndex!.get(t) || []);
    const primaryPool = candidateSets[0] || [];
    for (const idx of primaryPool) {
      const key = cachedBundle.entries[idx]?.[0] || '';
      if (!terms.every((t) => key.includes(t))) continue;
      let score = 160;
      if (key === q) score = 500;
      else if (key.startsWith(q + ' ')) score = 260;
      else if (key.endsWith(' ' + q)) score = 230;
      const prev = scored.get(idx) ?? 0;
      if (score > prev) scored.set(idx, score);
    }
  }

  return Array.from(scored.entries())
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, limit)
    .map(([idx]) => hydrateEntry(cachedBundle!, idx))
    .filter((m): m is HybridSymbolMatch => m !== null);
}
