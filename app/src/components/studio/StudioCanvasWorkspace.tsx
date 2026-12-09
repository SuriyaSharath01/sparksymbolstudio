import React, { useEffect, useMemo, useState } from 'react';
import { ClipboardCheck, Copy, FilePlus2, Grid3X3, Layers, LayoutGrid, Plus, Printer, Search, Shuffle, Signpost, Sparkles, Trash2 } from 'lucide-react';
import { searchMulberrySymbols, type MulberrySymbol } from '../../data/symbols';
import { lookupHybridConcept, searchHybridSymbols, type HybridSymbolMatch } from '../../utils/hybridSymbolFactory';
import {
  STUDIO_CLINICAL_TEMPLATES,
  instantiateStudioTemplate,
  type StudioTemplateSpec,
} from '../../data/studioTemplates';
import type { CommunicationPassport } from '../../types/passport';
import type { StudioAuthoringMode, StudioCell, StudioPage, SymbolisationTier } from '../../types/studio';
import { loadStudioPages, saveStudioPages } from '../../utils/boardStorage';
import { StudioCellCard } from './StudioCellCard';
import { CellInspector } from './CellInspector';
import { LiveTalkerOverlay } from './LiveTalkerOverlay';
import { getAllWordMappings, saveWordMapping, type CustomWordMapping } from '../../utils/wordListDb';

interface Props {
  symbols: MulberrySymbol[];
  activePassport: CommunicationPassport | null;
  careInitials: string;
  careReviewNote: string;
}

interface SheetThemeSpec {
  id: string;
  name: string;
  swatch: string;
  pageBg: string;
  cardBgs: string[];
  borders: string[];
  borderWidth: number;
  borderRadius: number;
}

const SHEET_THEMES: SheetThemeSpec[] = [
  {
    id: 'crisp',
    name: 'Crisp White',
    swatch: 'bg-white border-slate-400',
    pageBg: '#FFFFFF',
    cardBgs: ['#FFFFFF'],
    borders: ['#1E293B'],
    borderWidth: 2,
    borderRadius: 14,
  },
  {
    id: 'vibrant',
    name: 'Vibrant Classroom',
    swatch: 'bg-gradient-to-tr from-amber-300 via-emerald-300 to-sky-300 border-amber-500',
    pageBg: '#FFFBEB',
    cardBgs: ['#FEF3C7', '#DCFCE7', '#E0F2FE', '#FCE7F3', '#FFEDD5', '#EDE9FE'],
    borders: ['#D97706', '#059669', '#0284C7', '#DB2777', '#EA580C', '#7C3AED'],
    borderWidth: 3,
    borderRadius: 18,
  },
  {
    id: 'pastel',
    name: 'Pastel Calm',
    swatch: 'bg-gradient-to-tr from-stone-200 via-teal-100 to-amber-100 border-teal-400',
    pageBg: '#FAF8F5',
    cardBgs: ['#F5F5F4', '#ECFDF5', '#F0F9FF', '#FEFCE8'],
    borders: ['#78716C', '#0D9488', '#0369A1', '#CA8A04'],
    borderWidth: 2,
    borderRadius: 16,
  },
  {
    id: 'nhs',
    name: 'NHS Clinical',
    swatch: 'bg-teal-600 border-teal-800',
    pageBg: '#F0FDFA',
    cardBgs: ['#FFFFFF'],
    borders: ['#0F766E'],
    borderWidth: 2,
    borderRadius: 12,
  },
  {
    id: 'contrast',
    name: 'High-Contrast',
    swatch: 'bg-[#FFF04B] border-black',
    pageBg: '#FFFFFF',
    cardBgs: ['#FFF04B'],
    borders: ['#000000'],
    borderWidth: 3,
    borderRadius: 10,
  },
];

interface CreativeLayoutPreset {
  id: string;
  badge: string;
  title: string;
  description: string;
  columns: 2 | 3 | 4 | 5;
  pageBg: string;
  previewAccent: string;
  cells: {
    caption: string;
    src: string;
    bg: string;
    border: string;
    borderStyle?: 'solid' | 'dashed';
  }[];
}

const CREATIVE_VISUAL_PRESETS: CreativeLayoutPreset[] = [
  {
    id: 'five-point-scale',
    badge: 'Regulation Scale',
    title: '5-Point Feelings & Check-In Scale',
    description: 'Colour-graded 1–5 emotional check-in and co-regulation ladder for care & classrooms.',
    columns: 5,
    pageBg: '#FFFFFF',
    previewAccent: 'from-emerald-400 via-amber-300 to-rose-500',
    cells: [
      { caption: '1 · Settled & Calm', src: '/symbols/spark-core/calm.svg', bg: '#DCFCE7', border: '#15803D' },
      { caption: '2 · Doing Okay', src: '/symbols/spark-core/yes.svg', bg: '#E0F2FE', border: '#0284C7' },
      { caption: '3 · Need Quiet Break', src: '/symbols/spark-core/quiet_break.svg', bg: '#FEF9C3', border: '#CA8A04' },
      { caption: '4 · Too Loud / Too Much', src: '/symbols/spark-core/ear_defenders.webp', bg: '#FFEDD5', border: '#EA580C' },
      { caption: '5 · Need Help Now', src: '/symbols/spark-core/help.svg', bg: '#FEE2E2', border: '#DC2626' },
    ],
  },
  {
    id: 'golden-rules',
    badge: 'Wall Poster',
    title: 'Our Golden Rules & Dignity Charter',
    description: 'Bold rounded visual rule cards for shared living rooms, classrooms, and corridors.',
    columns: 2,
    pageBg: '#FFFBEB',
    previewAccent: 'from-amber-400 to-orange-500',
    cells: [
      { caption: 'Listen & Take Time', src: '/symbols/spark-core/listen.svg', bg: '#FEF3C7', border: '#D97706' },
      { caption: 'Respect My Choice', src: '/symbols/spark-core/choice.webp', bg: '#DCFCE7', border: '#059669' },
      { caption: 'Calm & Safe Space', src: '/symbols/spark-core/safe.svg', bg: '#E0F2FE', border: '#0284C7' },
      { caption: 'Ask for Help Anytime', src: '/symbols/spark-core/help.svg', bg: '#FCE7F3', border: '#DB2777' },
    ],
  },
  {
    id: 'topic-word-mat',
    badge: 'Word Mat',
    title: 'Everyday Care & Routine Word Mat',
    description: 'High-visibility vocabulary mat with Fitzgerald Key colour-coded borders.',
    columns: 4,
    pageBg: '#FFFFFF',
    previewAccent: 'from-sky-400 to-indigo-500',
    cells: [
      { caption: 'I / Me', src: '/symbols/spark-core/i_me.svg', bg: '#FEF9C3', border: '#D97706' },
      { caption: 'Want', src: '/symbols/spark-core/want.webp', bg: '#DCFCE7', border: '#059669' },
      { caption: 'Cup of Tea', src: '/symbols/spark-core/cup_of_tea.svg', bg: '#FFEDD5', border: '#EA580C' },
      { caption: 'Water', src: '/symbols/spark-core/water.webp', bg: '#FFEDD5', border: '#EA580C' },
      { caption: 'Wash Hands', src: '/symbols/spark-core/handwashing.webp', bg: '#DCFCE7', border: '#059669' },
      { caption: 'Breakfast', src: '/symbols/spark-core/breakfast.webp', bg: '#FFEDD5', border: '#EA580C' },
      { caption: 'Medication', src: '/symbols/spark-core/medicine.webp', bg: '#FFEDD5', border: '#EA580C' },
      { caption: 'Quiet Break', src: '/symbols/spark-core/quiet_break.svg', bg: '#E0F2FE', border: '#0284C7' },
    ],
  },
  {
    id: 'cutout-fan',
    badge: 'Cut-Out Cards',
    title: 'Pocket Lanyard & Behaviour Fan',
    description: 'Dashed scissor-cut cards for staff keyrings, non-verbal prompts, and outings.',
    columns: 3,
    pageBg: '#F8FAFC',
    previewAccent: 'from-rose-400 to-amber-400',
    cells: [
      { caption: 'Stop & Pause', src: '/symbols/spark-core/stop.webp', bg: '#FEE2E2', border: '#DC2626', borderStyle: 'dashed' },
      { caption: 'Wait', src: '/symbols/spark-core/wait.svg', bg: '#FEF3C7', border: '#D97706', borderStyle: 'dashed' },
      { caption: 'Quiet Time', src: '/symbols/spark-core/calm.svg', bg: '#E0F2FE', border: '#0284C7', borderStyle: 'dashed' },
      { caption: 'Yes', src: '/symbols/spark-core/yes.svg', bg: '#DCFCE7', border: '#059669', borderStyle: 'dashed' },
      { caption: 'No', src: '/symbols/spark-core/no.svg', bg: '#FCE7F3', border: '#DB2777', borderStyle: 'dashed' },
      { caption: 'Home', src: '/symbols/spark-core/home.svg', bg: '#FFEDD5', border: '#EA580C', borderStyle: 'dashed' },
    ],
  },
];

const HUMAN_SKIN_TONES = ['#FDE2D2', '#E8B89A', '#C68642', '#8D5524', '#5C3824'];

const FUNCTION_WORDS = new Set([
  'a', 'an', 'the', 'to', 'in', 'on', 'at', 'for', 'of', 'with', 'and', 'or', 'but', 'is', 'am', 'are', 'was', 'were', 'be', 'my', 'your', 'please', 'thank you',
]);

const SYMBOLISATION_TIERS: { id: SymbolisationTier; label: string; desc: string }[] = [
  { id: 'all', label: 'Tier 1: Full Symbols', desc: 'Show symbols on every cell' },
  { id: 'key-concepts', label: 'Tier 2: Key Concepts', desc: 'Hide glue/function words' },
  { id: 'nouns-verbs', label: 'Tier 3: Nouns & Verbs', desc: 'Core people, actions & objects only' },
  { id: 'text-only', label: 'Tier 4: Text Only', desc: 'Fade symbols for reading transition' },
];

const AUTHORING_MODES: { id: StudioAuthoringMode; label: string; badge: string }[] = [
  { id: 'board', label: 'AAC Board', badge: 'A4 Grid' },
  { id: 'signage', label: 'Environmental Signage', badge: 'Door / Wayfinding' },
  { id: 'survey', label: 'Accessible Survey', badge: '5-Point CQC' },
  { id: 'gotalk-9', label: 'GoTalk 9+ Overlay', badge: '3×3 Hardware' },
  { id: 'gotalk-20', label: 'GoTalk 20+ Overlay', badge: '5×4 Hardware' },
];

function isCoreNounOrVerbCell(cell: StudioCell): boolean {
  const border = cell.style.borderColor.toUpperCase();
  // Fitzgerald Key: Person (#D97706), Verb (#059669), Noun (#E36C2B)
  if (['#D97706', '#059669', '#E36C2B'].includes(border)) return true;
  const clean = cell.caption.trim().toLowerCase();
  if (!clean || FUNCTION_WORDS.has(clean)) return false;
  return !['#0284C7', '#E11D48', '#2563EB'].includes(border);
}

export const StudioCanvasWorkspace: React.FC<Props> = ({
  symbols,
  activePassport,
  careInitials,
  careReviewNote,
}) => {
  const initialCells: StudioCell[] = useMemo(() => {
    const starters = [
      { label: 'I want', fallbackSrc: '/symbols/spark-core/want.webp' },
      { label: 'Tea', fallbackSrc: '/symbols/spark-core/cup_of_tea.svg' },
      { label: 'Toilet', fallbackSrc: '/symbols/spark-core/toilet.webp' },
      { label: 'Break', fallbackSrc: '/symbols/spark-core/quiet_break.svg' },
      { label: 'Happy', fallbackSrc: '/symbols/spark-core/happy.webp' },
      { label: 'Help', fallbackSrc: '/symbols/spark-core/help.svg' },
    ];
    return starters.map((item, idx) => {
      return {
        id: `cell-init-${idx}`,
        symbolId: `starter-${idx}`,
        symbolSrc: item.fallbackSrc,
        caption: item.label,
        displayMode: 'symbol-text-below',
        style: {
          borderColor: idx === 0 ? '#D97706' : idx === 1 || idx === 2 ? '#E36C2B' : '#0284C7',
          borderWidth: 2,
          borderStyle: 'solid',
          borderRadius: 14,
          backgroundColor: '#FFFFFF',
        },
      };
    });
  }, []);

  const [initialPageState] = useState(() => {
    const defaultPages: StudioPage[] = [
      {
        id: 'studio-page-1',
        title: 'Personalised Visual Communication Grid',
        orientation: 'landscape',
        background: activePassport?.profile.requiresLowArousal ? '#FAFAF5' : '#FFFFFF',
        columns: 3,
        gapPx: 16,
        cells: initialCells,
      },
    ];
    try {
      return { pages: loadStudioPages() ?? defaultPages, error: '' };
    } catch (error) {
      return {
        pages: defaultPages,
        error: error instanceof Error ? error.message : 'Could not restore the studio canvas.',
      };
    }
  });
  const [pages, setPages] = useState<StudioPage[]>(initialPageState.pages);
  const [storageError, setStorageError] = useState(initialPageState.error);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);

  const storedPage = pages[activePageIndex] || pages[0];
  const page =
    activePassport?.profile.requiresLowArousal && storedPage.background !== '#FAFAF5'
      ? { ...storedPage, background: '#FAFAF5' }
      : storedPage;

  const commitPages = (nextPages: StudioPage[]) => {
    setPages(nextPages);
    try {
      saveStudioPages(nextPages);
      setStorageError('');
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : 'Could not save the studio canvas.');
    }
  };

  const updateActivePage = (updater: (prev: StudioPage) => StudioPage) => {
    commitPages(
      pages.map((p, idx) => (idx === activePageIndex ? updater(p) : p))
    );
  };

  const [selectedCellId, setSelectedCellId] = useState<string | null>(
    initialCells[0]?.id || null
  );
  const [isInspectorOpen, setIsInspectorOpen] = useState<boolean>(false);
  const [dyslexicFont, setDyslexicFont] = useState<boolean>(false);
  const [symbolQuery, setSymbolQuery] = useState<string>('');
  const [showBulkPaste, setShowBulkPaste] = useState<boolean>(false);
  const [showTemplatesDrawer, setShowTemplatesDrawer] = useState<boolean>(false);
  const [liveTalkerActive, setLiveTalkerActive] = useState<boolean>(false);
  const [bulkText, setBulkText] = useState<string>('');
  const [wordMappings, setWordMappings] = useState<Record<string, CustomWordMapping>>({});
  const [savedBindingNotice, setSavedBindingNotice] = useState<boolean>(false);

  useEffect(() => {
    const loadMappings = () => {
      void getAllWordMappings().then(setWordMappings).catch(() => {});
    };
    loadMappings();
    window.addEventListener('spark:bundle-imported', loadMappings);
    return () => window.removeEventListener('spark:bundle-imported', loadMappings);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('font-dyslexic', dyslexicFont);
    return () => {
      document.body.classList.remove('font-dyslexic');
    };
  }, [dyslexicFont]);

  const selectedCell = useMemo(
    () => page.cells.find((c) => c.id === selectedCellId) || null,
    [page.cells, selectedCellId]
  );

  const { quickSymbolHits, hybridQuickMap } = useMemo(() => {
    const q = symbolQuery.trim();
    if (!q) {
      return {
        quickSymbolHits: symbols.slice(0, 12),
        hybridQuickMap: new Map<string, HybridSymbolMatch>(),
      };
    }
    const hybridMap = new Map<string, HybridSymbolMatch>();
    const hybridAsMulberry: MulberrySymbol[] = searchHybridSymbols(q, 8).map((h) => {
      hybridMap.set(h.id, h);
      return {
        id: h.id,
        label: h.label,
        filename: h.primarySrc.split('/').pop() || h.key,
        svgPath: h.primarySrc,
        tags: [h.key, ...h.key.split(' ')],
        category: h.category,
        secondarySrc: h.secondarySrc,
        secondaryLabel: h.secondaryLabel,
        compositeLayout: h.layout,
        overlay: h.overlay,
      };
    });
    const baseHits = searchMulberrySymbols(symbols, q, 'All', 12);
    const merged: MulberrySymbol[] = [];
    const seen = new Set<string>();
    for (const item of [...hybridAsMulberry, ...baseHits]) {
      const k = `${item.label.toLowerCase()}::${item.svgPath}`;
      if (seen.has(k)) continue;
      seen.add(k);
      merged.push(item);
    }
    return { quickSymbolHits: merged.slice(0, 14), hybridQuickMap: hybridMap };
  }, [symbols, symbolQuery]);

  const updateCell = (id: string, patch: Partial<StudioCell>) => {
    updateActivePage((prev) => ({
      ...prev,
      cells: prev.cells.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const reorderCells = (fromIndex: number, toIndex: number) => {
    updateActivePage((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.cells.length ||
        toIndex >= prev.cells.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const nextCells = [...prev.cells];
      const [moved] = nextCells.splice(fromIndex, 1);
      nextCells.splice(toIndex, 0, moved);
      return { ...prev, cells: nextCells };
    });
  };

  const handleSetSymbolisationTier = (tier: SymbolisationTier) => {
    updateActivePage((prev) => ({
      ...prev,
      symbolisationTier: tier,
      cells: prev.cells.map((cell) => {
        const baseMode =
          cell.baseDisplayMode ??
          (cell.displayMode !== 'text-only' ? cell.displayMode : 'symbol-text-below');
        let nextMode = baseMode;
        if (tier === 'text-only') {
          nextMode = 'text-only';
        } else if (tier === 'key-concepts') {
          const clean = cell.caption.trim().toLowerCase();
          nextMode = FUNCTION_WORDS.has(clean) ? 'text-only' : baseMode;
        } else if (tier === 'nouns-verbs') {
          nextMode = isCoreNounOrVerbCell(cell) ? baseMode : 'text-only';
        }
        return {
          ...cell,
          baseDisplayMode: baseMode,
          displayMode: nextMode,
        };
      }),
    }));
  };

  const handleShuffleBoardSkinTones = () => {
    const offset = Math.floor(Math.random() * HUMAN_SKIN_TONES.length);
    updateActivePage((prev) => ({
      ...prev,
      cells: prev.cells.map((cell, idx) => ({
        ...cell,
        symbolTintColor: HUMAN_SKIN_TONES[(idx + offset) % HUMAN_SKIN_TONES.length],
      })),
    }));
  };

  const handleSwitchAuthoringMode = (mode: StudioAuthoringMode) => {
    if (mode === 'signage') {
      const tpl = STUDIO_CLINICAL_TEMPLATES.find((t) => t.id === 'environmental_signage');
      if (tpl && (page.authoringMode ?? 'board') !== 'signage') {
        const built = instantiateStudioTemplate(tpl, symbols);
        updateActivePage(() => ({
          ...built,
          authoringMode: 'signage',
          signageSubtitle: 'Wayfinding & Accessible Room Identification · NHS AIS / Equality Act 2010',
        }));
        setSelectedCellId(built.cells[0]?.id || null);
        return;
      }
      updateActivePage((p) => ({
        ...p,
        authoringMode: 'signage',
        columns: 2,
        templateBadge: 'Environmental Signage',
        signageSubtitle: p.signageSubtitle || 'Wayfinding & Accessible Room Identification · NHS AIS',
      }));
      return;
    }
    if (mode === 'survey') {
      const tpl = STUDIO_CLINICAL_TEMPLATES.find((t) => t.id === 'accessible_survey');
      if (tpl && (page.authoringMode ?? 'board') !== 'survey') {
        const built = instantiateStudioTemplate(tpl, symbols);
        updateActivePage(() => ({
          ...built,
          authoringMode: 'survey',
          signageSubtitle: 'Circle or point to show how you feel about your care & support today.',
        }));
        setSelectedCellId(built.cells[0]?.id || null);
        return;
      }
      updateActivePage((p) => ({
        ...p,
        authoringMode: 'survey',
        columns: 5,
        templateBadge: 'Accessible Survey',
        signageSubtitle: p.signageSubtitle || 'Circle or point to show how you feel today.',
      }));
      return;
    }
    if (mode === 'gotalk-9') {
      const tpl = STUDIO_CLINICAL_TEMPLATES.find((t) => t.id === 'gotalk_9_overlay');
      if (tpl && (page.authoringMode ?? 'board') !== 'gotalk-9') {
        const built = instantiateStudioTemplate(tpl, symbols);
        updateActivePage(() => ({ ...built, authoringMode: 'gotalk-9' }));
        setSelectedCellId(built.cells[0]?.id || null);
        return;
      }
      updateActivePage((p) => ({
        ...p,
        authoringMode: 'gotalk-9',
        columns: 3,
        orientation: 'portrait',
        templateBadge: 'GoTalk 9+ (3×3)',
      }));
      return;
    }
    if (mode === 'gotalk-20') {
      const tpl = STUDIO_CLINICAL_TEMPLATES.find((t) => t.id === 'gotalk_20_overlay');
      if (tpl && (page.authoringMode ?? 'board') !== 'gotalk-20') {
        const built = instantiateStudioTemplate(tpl, symbols);
        updateActivePage(() => ({ ...built, authoringMode: 'gotalk-20' }));
        setSelectedCellId(built.cells[0]?.id || null);
        return;
      }
      updateActivePage((p) => ({
        ...p,
        authoringMode: 'gotalk-20',
        columns: 5,
        orientation: 'landscape',
        templateBadge: 'GoTalk 20+ (5×4)',
      }));
      return;
    }
    updateActivePage((p) => ({
      ...p,
      authoringMode: 'board',
      templateBadge: undefined,
    }));
  };

  const addSymbolCell = (sym: MulberrySymbol) => {
    const saved = wordMappings[sym.label.trim().toLowerCase()];
    const hybridMatch = hybridQuickMap.get(sym.id);
    const activeTheme = SHEET_THEMES.find((t) => t.id === currentPageThemeId) ?? SHEET_THEMES[0];
    const nextIdx = page.cells.length;
    const hasHybridComposite =
      !saved &&
      Boolean(hybridMatch && (hybridMatch.secondarySrc || hybridMatch.overlay !== 'none'));
    const newCell: StudioCell = {
      id: `cell-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      symbolId: saved?.symbolId || sym.id,
      symbolSrc: saved?.symbolSrc || sym.svgPath,
      caption: saved?.caption || sym.label,
      symbolTintColor: saved?.tintColor,
      displayMode: 'symbol-text-below',
      negated: hybridMatch?.overlay === 'negation',
      composite: hasHybridComposite && hybridMatch
        ? {
            layout: hybridMatch.layout,
            secondarySrc: hybridMatch.secondarySrc,
            secondaryLabel: hybridMatch.secondaryLabel,
            overlay: hybridMatch.overlay,
          }
        : undefined,
      style: {
        borderColor: activeTheme.borders[nextIdx % activeTheme.borders.length],
        borderWidth: activeTheme.borderWidth,
        borderStyle: 'solid',
        borderRadius: activeTheme.borderRadius,
        backgroundColor: activeTheme.cardBgs[nextIdx % activeTheme.cardBgs.length],
      },
    };
    updateActivePage((prev) => ({ ...prev, cells: [...prev.cells, newCell] }));
    setSelectedCellId(newCell.id);
    setIsInspectorOpen(true);
  };

  const selectCell = (id: string) => {
    setSelectedCellId(id);
    setIsInspectorOpen(true);
  };

  const duplicateCell = (id: string) => {
    const target = page.cells.find((c) => c.id === id);
    if (!target) return;
    const copy: StudioCell = {
      ...target,
      id: `cell-${Date.now()}`,
      style: { ...target.style },
    };
    updateActivePage((prev) => ({ ...prev, cells: [...prev.cells, copy] }));
    setSelectedCellId(copy.id);
  };

  const handleBulkPasteGenerate = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    const generated: StudioCell[] = lines.map((line, i) => {
      const lower = line.toLowerCase();
      const saved = wordMappings[lower];
      const hybridHit = saved
        ? undefined
        : lookupHybridConcept(lower) || searchHybridSymbols(line, 1)[0];
      const hit = saved || hybridHit ? undefined : searchMulberrySymbols(symbols, line, 'All', 1)[0];
      const hasHybridComposite = Boolean(
        hybridHit && (hybridHit.secondarySrc || hybridHit.overlay !== 'none')
      );
      return {
        id: `bulk-${Date.now()}-${i}`,
        symbolId: saved?.symbolId || hybridHit?.id || hit?.id || `bulk-sym-${i}`,
        symbolSrc: saved?.symbolSrc || hybridHit?.primarySrc || hit?.svgPath || '',
        caption: line,
        symbolTintColor: saved?.tintColor,
        displayMode: 'symbol-text-below',
        negated: hybridHit?.overlay === 'negation',
        composite: hasHybridComposite && hybridHit
          ? {
              layout: hybridHit.layout,
              secondarySrc: hybridHit.secondarySrc,
              secondaryLabel: hybridHit.secondaryLabel,
              overlay: hybridHit.overlay,
            }
          : undefined,
        style: {
          borderColor: '#334155',
          borderWidth: 2,
          borderStyle: 'solid',
          borderRadius: 14,
          backgroundColor: '#FFFFFF',
        },
      };
    });
    updateActivePage((prev) => ({ ...prev, cells: [...prev.cells, ...generated] }));
    setBulkText('');
    setShowBulkPaste(false);
    if (generated[0]) setSelectedCellId(generated[0].id);
  };

  const handleSaveWordBinding = async (target: StudioCell) => {
    const key = target.caption.trim().toLowerCase();
    if (!key) return;
    const entry: CustomWordMapping = {
      word: key,
      symbolId: target.symbolId,
      symbolSrc: target.symbolSrc,
      caption: target.caption.trim(),
      tintColor: target.symbolTintColor,
      updatedAt: new Date().toISOString(),
    };
    await saveWordMapping(entry);
    setWordMappings((prev) => ({ ...prev, [key]: entry }));
    setSavedBindingNotice(true);
    window.setTimeout(() => setSavedBindingNotice(false), 2200);
  };

  const deleteCell = (id: string) => {
    updateActivePage((prev) => ({
      ...prev,
      cells: prev.cells.filter((c) => c.id !== id),
    }));
    if (selectedCellId === id) {
      setSelectedCellId(null);
      setIsInspectorOpen(false);
    }
  };

  const handleAddBlankPage = () => {
    const newPage: StudioPage = {
      id: `studio-page-${Date.now()}`,
      title: `Page ${pages.length + 1} · Visual Support Sheet`,
      orientation: 'landscape',
      background: activePassport?.profile.requiresLowArousal ? '#FAFAF5' : '#FFFFFF',
      columns: 3,
      gapPx: 16,
      cells: [],
    };
    commitPages([...pages, newPage]);
    setActivePageIndex(pages.length);
    setSelectedCellId(null);
  };

  const handleDuplicatePage = () => {
    const cloned: StudioPage = {
      ...page,
      id: `studio-page-${Date.now()}`,
      title: `${page.title} (Copy)`,
      cells: page.cells.map((c, idx) => ({
        ...c,
        id: `cell-copy-${Date.now()}-${idx}`,
        style: { ...c.style },
      })),
    };
    commitPages([...pages, cloned]);
    setActivePageIndex(pages.length);
  };

  const handleDeletePage = (idx: number) => {
    if (pages.length <= 1) return;
    commitPages(pages.filter((_, i) => i !== idx));
    setActivePageIndex((prevIdx) => Math.max(0, prevIdx >= idx ? prevIdx - 1 : prevIdx));
  };

  const currentPageThemeId = page.themeId ?? 'crisp';

  const handleApplySheetTheme = (theme: SheetThemeSpec) => {
    updateActivePage((prev) => ({
      ...prev,
      themeId: theme.id,
      background: activePassport?.profile.requiresLowArousal ? '#FAFAF5' : theme.pageBg,
      cells: prev.cells.map((cell, idx) => ({
        ...cell,
        style: {
          ...cell.style,
          backgroundColor: theme.cardBgs[idx % theme.cardBgs.length],
          borderColor: theme.borders[idx % theme.borders.length],
          borderWidth: theme.borderWidth,
          borderRadius: theme.borderRadius,
        },
      })),
    }));
  };

  const handleApplyCreativePreset = (preset: CreativeLayoutPreset) => {
    const stamp = Date.now();
    const builtCells: StudioCell[] = preset.cells.map((c, idx) => ({
      id: `creative-${preset.id}-${stamp}-${idx}`,
      symbolId: `creative-sym-${idx}`,
      symbolSrc: c.src,
      caption: c.caption,
      displayMode: 'symbol-text-below',
      style: {
        borderColor: c.border,
        borderWidth: 3,
        borderStyle: c.borderStyle ?? 'solid',
        borderRadius: 16,
        backgroundColor: c.bg,
      },
    }));
    updateActivePage((prev) => ({
      ...prev,
      title: preset.title,
      columns: preset.columns,
      background: activePassport?.profile.requiresLowArousal ? '#FAFAF5' : preset.pageBg,
      templateBadge: preset.badge,
      cells: builtCells,
    }));
    setSelectedCellId(builtCells[0]?.id || null);
    setShowTemplatesDrawer(false);
  };

  const handleApplyClinicalTemplate = (spec: StudioTemplateSpec) => {
    const built = instantiateStudioTemplate(
      spec,
      symbols,
      activePassport?.profile.requiresLowArousal ? '#FAFAF5' : undefined
    );
    updateActivePage(() => built);
    setSelectedCellId(built.cells[0]?.id || null);
    setShowTemplatesDrawer(false);
  };

  return (
    <section className="space-y-4">
      {storageError && (
        <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
          {storageError}
        </p>
      )}
      {/* Multi-Page Document Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-2xs print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            Pages ({pages.length}):
          </span>
          {pages.map((p, idx) => (
            <div key={p.id} className="inline-flex items-center">
              <button
                type="button"
                onClick={() => {
                  setActivePageIndex(idx);
                  setSelectedCellId(p.cells[0]?.id || null);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold transition ${
                  idx === activePageIndex
                    ? 'border-[#E36C2B] bg-orange-50 text-slate-900'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {idx + 1}. {p.title.slice(0, 22)}
                {p.title.length > 22 ? '…' : ''}
              </button>
              {pages.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeletePage(idx)}
                  title="Remove page"
                  className="ml-0.5 rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleAddBlankPage}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Add Page
          </button>
          <button
            type="button"
            onClick={handleDuplicatePage}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
          >
            <Copy className="h-3.5 w-3.5" />
            Duplicate Page
          </button>
        </div>
      </div>

      {/* Studio Document Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs print:hidden">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-extrabold text-[#E36C2B]">
            <Sparkles className="h-3.5 w-3.5" />
            Studio Canvas
          </span>

          <input
            type="text"
            value={page.title}
            onChange={(e) => updateActivePage((p) => ({ ...p, title: e.target.value }))}
            aria-label="Document title"
            className="w-60 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-extrabold text-slate-900 focus:border-slate-600 focus:outline-none"
          />

          <select
            value={page.columns}
            onChange={(e) =>
              updateActivePage((p) => ({
                ...p,
                columns: Number(e.target.value) as 2 | 3 | 4 | 5,
              }))
            }
            aria-label="Grid columns"
            className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-bold text-slate-800"
          >
            <option value={2}>2 Columns</option>
            <option value={3}>3 Columns</option>
            <option value={4}>4 Columns</option>
            <option value={5}>5 Columns (Weekly)</option>
          </select>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1" role="group" aria-label="Sheet visual theme">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mr-0.5">
              Theme:
            </span>
            {SHEET_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleApplySheetTheme(theme)}
                title={`Apply ${theme.name} theme`}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-extrabold transition ${
                  currentPageThemeId === theme.id
                    ? 'border-slate-900 bg-slate-900 text-white shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                }`}
              >
                <span className={`h-3 w-3 rounded-full border ${theme.swatch}`} />
                <span>{theme.name}</span>
              </button>
            ))}
          </div>

          <label className="inline-flex min-h-12 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100">
            <input
              type="checkbox"
              checked={dyslexicFont}
              onChange={(e) => setDyslexicFont(e.target.checked)}
              className="accent-[#E36C2B]"
            />
            OpenDyslexic (Offline)
          </label>

          <button
            type="button"
            onClick={handleShuffleBoardSkinTones}
            title="Assign diverse human skin tones across all symbols on this page"
            className="inline-flex min-h-12 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50/70 px-3 py-1.5 text-xs font-extrabold text-slate-900 transition hover:bg-amber-100"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#D45A1A]" />
            <span>Shuffle Skin Tones</span>
          </button>
        </div>

        {/* Phase 2 Authoring Mode & 4-Tier Symbolisation Strip */}
        <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Studio authoring mode">
            <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              <Signpost className="h-3 w-3 text-[#D45A1A]" />
              Mode:
            </span>
            {AUTHORING_MODES.map((m) => {
              const active = (page.authoringMode ?? 'board') === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSwitchAuthoringMode(m.id)}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {m.id === 'survey' && <ClipboardCheck className="h-3 w-3" />}
                  {(m.id === 'gotalk-9' || m.id === 'gotalk-20') && <Grid3X3 className="h-3 w-3" />}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="4-Tier Symbolisation">
            <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              <Layers className="h-3 w-3 text-teal-700" />
              Symbol Density:
            </span>
            {SYMBOLISATION_TIERS.map((tier) => {
              const active = (page.symbolisationTier ?? 'all') === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  title={tier.desc}
                  aria-pressed={active}
                  onClick={() => handleSetSymbolisationTier(tier.id)}
                  className={`min-h-10 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tier.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowTemplatesDrawer((v) => !v);
              setShowBulkPaste(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E36C2B] bg-orange-50 px-3 py-1.5 text-xs font-extrabold text-[#C85A1E] hover:bg-orange-100"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Clinical Layouts
          </button>
          <button
            type="button"
            onClick={() => {
              setShowBulkPaste((v) => !v);
              setShowTemplatesDrawer(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-slate-800 hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Bulk Paste
          </button>
          <button
            type="button"
            onClick={() => setLiveTalkerActive(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-800"
          >
            Live Talker (PIN)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Studio Sheet
          </button>
        </div>
      </div>

      {/* Purpose-Built Clinical Templates Drawer */}
      {showTemplatesDrawer && (
        <div className="rounded-2xl border border-slate-300 bg-white p-4 shadow-2xs print:hidden">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <span className="text-xs font-extrabold text-slate-900">
                Purpose-Built Clinical &amp; InPrint Layouts
              </span>
              <span className="ml-2 text-[11px] font-medium text-slate-500">
                Loads pre-calibrated grids into the active page
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowTemplatesDrawer(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
          <div className="mt-3 space-y-4">
            <div>
              <p className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-[#D45A1A]">
                Creative Visual Layouts (Canva-Style Colour Posters, Scales &amp; Mats)
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {CREATIVE_VISUAL_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyCreativePreset(preset)}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#E36C2B] hover:shadow-md"
                  >
                    <div>
                      <div className={`mb-2.5 h-2 w-full rounded-full bg-gradient-to-r ${preset.previewAccent}`} />
                      <div className="mb-2.5 grid grid-cols-3 gap-1.5 rounded-xl border border-slate-100 bg-slate-50 p-2">
                        {preset.cells.slice(0, 3).map((mini) => (
                          <div
                            key={mini.caption}
                            style={{ backgroundColor: mini.bg, borderColor: mini.border }}
                            className="flex flex-col items-center rounded-lg border p-1.5"
                          >
                            <img src={mini.src} alt="" className="h-6 w-6 object-contain" />
                            <span className="mt-1 line-clamp-1 text-[8px] font-extrabold text-slate-900">
                              {mini.caption}
                            </span>
                          </div>
                        ))}
                      </div>
                      <span className="inline-block rounded bg-orange-50 px-2 py-0.5 text-[10px] font-extrabold text-[#B84710]">
                        {preset.badge}
                      </span>
                      <p className="mt-1.5 text-xs font-black text-slate-950 group-hover:text-[#D45A1A]">
                        {preset.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-slate-600">
                        {preset.description}
                      </p>
                    </div>
                    <span className="mt-3 text-[11px] font-extrabold text-[#D45A1A]">
                      Open Creative Sheet →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <p className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                Clinical &amp; Hardware Overlays
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {STUDIO_CLINICAL_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyClinicalTemplate(tpl)}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-[#E36C2B] hover:bg-orange-50/40"
                  >
                    <div>
                      <span className="inline-block rounded bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#D45A1A] ring-1 ring-slate-200">
                        {tpl.badge}
                      </span>
                      <p className="mt-2 text-xs font-extrabold text-slate-900">{tpl.name}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {tpl.description}
                      </p>
                    </div>
                    <span className="mt-3 text-[11px] font-extrabold text-[#E36C2B]">
                      Load Layout →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showBulkPaste && (
        <div className="rounded-2xl border border-slate-300 bg-white p-4 shadow-2xs print:hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-900">
              Bulk Paste-to-Grid (One item per line)
            </span>
            <button
              type="button"
              onClick={() => setShowBulkPaste(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'Wash hands\nChoose breakfast\nTake medication\nMorning walk'}
            className="mt-2 w-full rounded-xl border border-slate-300 p-2.5 text-xs font-semibold text-slate-800 focus:border-slate-600 focus:outline-none"
          />
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={handleBulkPasteGenerate}
              className="rounded-lg bg-[#E36C2B] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#c85a1e]"
            >
              Add Lines to Grid
            </button>
          </div>
        </div>
      )}

      {/* Main studio workspace: symbol picker, A4 canvas, and optional inspector */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          {/* Quick symbol adder */}
          <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs print:hidden">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Add Symbols to Grid
            </h3>
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={symbolQuery}
                onChange={(e) => setSymbolQuery(e.target.value)}
                placeholder="Search 60,000+ symbols..."
                className="w-full rounded-lg border border-slate-300 py-1.5 pr-2.5 pl-8 text-xs font-semibold text-slate-800 focus:border-slate-600 focus:outline-none"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {quickSymbolHits.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => addSymbolCell(sym)}
                  className="flex min-w-20 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 text-center transition hover:border-[#E36C2B] hover:bg-orange-50"
                >
                  <img
                    src={sym.svgPath}
                    alt={sym.label}
                    className="h-10 w-10 object-contain"
                  />
                  <span className="mt-1 line-clamp-1 text-[10px] font-bold text-slate-800">
                    {sym.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Center: Live A4 document sheet */}
          <div className="min-w-0 print:col-span-12">
            <div
              style={{ backgroundColor: page.background }}
              className="mx-auto min-h-[65vh] w-full max-w-[920px] rounded-2xl border border-slate-300 p-6 shadow-sm print:border-0 print:p-2 print:shadow-none"
            >
            {page.authoringMode === 'signage' ? (
              <div className="mb-5 rounded-xl border-4 border-slate-950 bg-slate-950 px-5 py-4 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-[#FEF08A] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-slate-950">
                    Environmental Wayfinding Signage · NHS AIS
                  </span>
                  <span className="text-[11px] font-bold text-slate-300">
                    High-Contrast Door &amp; Room Plaque
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {page.title}
                </h2>
                <input
                  type="text"
                  value={page.signageSubtitle ?? ''}
                  onChange={(e) => updateActivePage((p) => ({ ...p, signageSubtitle: e.target.value }))}
                  placeholder="Add directional arrow or room guidance (e.g. Ground Floor · Follow Blue Line →)"
                  aria-label="Signage subtitle"
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-amber-200 placeholder:text-slate-400 focus:border-amber-300 focus:outline-none print:border-0 print:bg-transparent print:px-0"
                />
              </div>
            ) : page.authoringMode === 'survey' ? (
              <div className="mb-5 rounded-xl border-2 border-teal-700 bg-teal-50/70 px-5 py-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-teal-800 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                    Accessible Easy-Read Survey · CQC Reg 9
                  </span>
                  <span className="text-[11px] font-bold text-teal-900">Zero-PII Feedback Sheet</span>
                </div>
                <h2 className="mt-2 text-xl font-black text-slate-950 sm:text-2xl">{page.title}</h2>
                <input
                  type="text"
                  value={page.signageSubtitle ?? ''}
                  onChange={(e) => updateActivePage((p) => ({ ...p, signageSubtitle: e.target.value }))}
                  placeholder="Survey question prompt (e.g. How happy are you with your support today?)"
                  aria-label="Survey prompt question"
                  className="mt-2 w-full rounded-lg border border-teal-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-teal-700 focus:outline-none print:border-0 print:bg-transparent print:px-0"
                />
              </div>
            ) : (
              <div className="mb-4 flex items-baseline justify-between border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    {page.title}
                  </h2>
                  {page.templateBadge && (
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 print:hidden">
                      {page.templateBadge}
                    </span>
                  )}
                </div>
                {(careInitials || careReviewNote) && (
                  <span className="text-[11px] font-semibold text-slate-500">
                    {careInitials ? `${careInitials} · ` : ''}
                    {careReviewNote}
                  </span>
                )}
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${page.columns}, minmax(0, 1fr))`,
                gap: `${page.gapPx}px`,
              }}
            >
              {page.cells.map((cell, idx) => (
                <StudioCellCard
                  key={cell.id}
                  cell={cell}
                  index={idx}
                  totalCells={page.cells.length}
                  isSelected={selectedCellId === cell.id}
                  onSelect={selectCell}
                  onCaptionChange={(id, caption) => updateCell(id, { caption })}
                  onReorder={reorderCells}
                />
              ))}
            </div>

            {page.cells.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 py-12 text-center">
                <Plus className="h-6 w-6 text-slate-400" />
                <p className="mt-1 text-xs font-bold text-slate-600">
                  Click any symbol above or choose a Clinical Layout above
                </p>
              </div>
            )}
            </div>
          </div>
        </div>

        {/* Right: Cell Inspector */}
        {isInspectorOpen && (
          <div className="sticky top-4 h-fit w-80 max-w-full print:hidden">
            <CellInspector
              cell={selectedCell}
              symbols={symbols}
              onUpdate={(patch) => {
                if (selectedCell) updateCell(selectedCell.id, patch);
              }}
              onDuplicate={duplicateCell}
              onDelete={deleteCell}
              onSaveWordBinding={(c) => void handleSaveWordBinding(c)}
              savedBindingNotice={savedBindingNotice}
              onClose={() => setIsInspectorOpen(false)}
            />
          </div>
        )}
      </div>
      {liveTalkerActive && (
        <LiveTalkerOverlay
          page={page}
          onExit={() => setLiveTalkerActive(false)}
        />
      )}
    </section>
  );
};
