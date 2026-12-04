export interface ConceptSenseOption {
  svgPath: string;
  label: string;
  pos: string;
  gloss: string;
  tier: number;
}

export interface ConceptMatch {
  svgPath: string;
  label: string;
  pos: string;
  source: 'C' | 'E' | 'S';
  confidence: number;
  matchedKey: string;
  alternates: ConceptSenseOption[];
}

export interface ConceptGraphStats {
  symbols: number;
  words: number;
  phrases: number;
  lemmas: number;
}

type CompactSymbolTuple = [
  svgPath: string,
  label: string,
  tier: number,
  pos: string,
  personaSlug: string | null,
];

type PhraseTuple = [symId: number, pos: string, src: 'C' | 'E' | 'S', conf: number];
type AltTuple = [altSymId: number, altPos: string, gloss: string];
type WordTuple = [symId: number, pos: string, src: 'C' | 'E' | 'S', conf: number, alts: AltTuple[]];

interface ConceptGraphBundle {
  version: string;
  generatedAt: string;
  model: string;
  stats: ConceptGraphStats;
  symbols: CompactSymbolTuple[];
  phrases: Record<string, PhraseTuple>;
  words: Record<string, WordTuple>;
  lemmas: Record<string, string>;
}

let cachedGraph: ConceptGraphBundle | null = null;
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

export function subscribeConceptGraph(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getConceptGraphStats(): ConceptGraphStats | null {
  return cachedGraph?.stats ?? null;
}

export function loadConceptGraph(): Promise<boolean> {
  if (cachedGraph) return Promise.resolve(true);
  if (loadPromise) return loadPromise;
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return Promise.resolve(false);
  }

  loadPromise = fetch('/concept-graph.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<ConceptGraphBundle>;
    })
    .then((data) => {
      if (data && Array.isArray(data.symbols) && data.words && typeof data.words === 'object') {
        cachedGraph = data;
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
  void loadConceptGraph();
}

function hydrateAlternates(
  graph: ConceptGraphBundle,
  rawAlts: AltTuple[] | undefined,
  excludeSvgPath?: string
): ConceptSenseOption[] {
  if (!rawAlts || !rawAlts.length) return [];
  const out: ConceptSenseOption[] = [];
  const seenPaths = new Set<string>(excludeSvgPath ? [excludeSvgPath] : []);

  for (const [altId, altPos, gloss] of rawAlts) {
    const sym = graph.symbols[altId];
    if (!sym) continue;
    const [svgPath, label, tier] = sym;
    if (seenPaths.has(svgPath)) continue;
    seenPaths.add(svgPath);
    out.push({
      svgPath,
      label,
      pos: altPos || sym[3] || 'n',
      gloss: gloss || label.toLowerCase(),
      tier,
    });
  }
  return out;
}

export function expandMorphologicalCandidates(word: string): string[] {
  const w = word.toLowerCase().trim();
  if (!w) return [];
  const out: string[] = [w];

  if (w.endsWith('ies') && w.length > 4) out.push(w.slice(0, -3) + 'y');
  if (w.endsWith('es') && w.length > 4) out.push(w.slice(0, -2));
  if (w.endsWith('s') && w.length > 3 && !w.endsWith('ss')) out.push(w.slice(0, -1));

  if (w.endsWith('ing') && w.length > 5) {
    const base = w.slice(0, -3);
    out.push(base, base + 'e');
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      out.push(base.slice(0, -1));
    }
  }

  if (w.endsWith('ed') && w.length > 4) {
    const base = w.slice(0, -2);
    out.push(base, base + 'e');
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      out.push(base.slice(0, -1));
    }
  }

  if (w.endsWith('ier') && w.length > 4) out.push(w.slice(0, -3) + 'y');
  else if (w.endsWith('er') && w.length > 4) {
    const base = w.slice(0, -2);
    out.push(base, base + 'e');
  }

  if (w.endsWith('iest') && w.length > 5) out.push(w.slice(0, -4) + 'y');
  else if (w.endsWith('est') && w.length > 5) {
    const base = w.slice(0, -3);
    out.push(base, base + 'e');
  }

  if (w.endsWith('ily') && w.length > 4) out.push(w.slice(0, -3) + 'y');
  else if (w.endsWith('ly') && w.length > 4) out.push(w.slice(0, -2));

  return Array.from(new Set(out));
}

export function hasConceptPhrase(cleanLower: string): boolean {
  if (!cachedGraph) return false;
  return Boolean(cachedGraph.phrases[cleanLower]);
}

export function lookupConceptPhrase(cleanLower: string): ConceptMatch | null {
  const graph = cachedGraph;
  if (!graph) return null;
  const hit = graph.phrases[cleanLower];
  if (!hit) return null;
  const [symId, pos, src, conf] = hit;
  const sym = graph.symbols[symId];
  if (!sym) return null;

  return {
    svgPath: sym[0],
    label: sym[1],
    pos: pos || sym[3] || 'n',
    source: src,
    confidence: conf,
    matchedKey: cleanLower,
    alternates: [],
  };
}

export function lookupConceptWord(
  cleanLower: string,
  extraCandidates: string[] = []
): ConceptMatch | null {
  const graph = cachedGraph;
  if (!graph) return null;

  const candidates = Array.from(
    new Set([...expandMorphologicalCandidates(cleanLower), ...extraCandidates])
  );

  for (const cand of candidates) {
    const lemma = graph.lemmas[cand] || cand;
    const hit = graph.words[lemma] || graph.words[cand];
    if (!hit) continue;
    const [symId, pos, src, conf, rawAlts] = hit;
    const sym = graph.symbols[symId];
    if (!sym) continue;

    return {
      svgPath: sym[0],
      label: sym[1],
      pos: pos || sym[3] || 'n',
      source: src,
      confidence: conf,
      matchedKey: lemma,
      alternates: hydrateAlternates(graph, rawAlts, sym[0]),
    };
  }

  return null;
}

export function formatPosLabel(pos: string): string {
  switch (pos) {
    case 'n':
      return 'Noun';
    case 'v':
      return 'Verb';
    case 'a':
      return 'Adjective';
    case 'r':
      return 'Adverb';
    case 'p':
      return 'Preposition';
    default:
      return 'Concept';
  }
}
