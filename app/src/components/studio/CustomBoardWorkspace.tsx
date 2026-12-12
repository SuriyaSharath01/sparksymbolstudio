import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WidgitSentenceStrip, type StripSymbolItem } from '../WidgitSentenceStrip';
import { TemplateGrid, type TemplatePillAction } from '../TemplateGrid';
import { persistRemoteSymbolOffline, searchSymbolsCommercialSafe } from '../../utils/remoteSymbolSearch';
import { speakWithNeuralVoice } from '../../utils/neuralSpeech';
import type { SymbolAsset } from '../../types/symbols';
import type { CellCompositeConfig } from '../../types/studio';
import type { FitzgeraldKeyColor } from '../../data/symbols';

export interface BoardTileItem<TCoreId extends string = string> {
  id: string;
  title: string;
  actionText?: string;
  keywords?: string[];
  imageSrc?: string;
  coreCardId?: TCoreId;
  composite?: CellCompositeConfig;
  fitzgeraldColor?: FitzgeraldKeyColor;
}

export interface SymbolCatalogItem {
  id: string;
  label: string;
  svgPath: string;
  category?: string;
}

export interface BoardTemplateInfo {
  id?: string;
  name?: string;
  slots: { slotLabel?: string }[];
}

export interface CustomBoardWorkspaceProps<
  TCoreId extends string = string,
  TTemplateId extends string = string,
> {
  customBoard: BoardTileItem<TCoreId>[];
  boardTitle: string;
  setBoardTitle: React.Dispatch<React.SetStateAction<string>>;
  removeBoardTile: (id: string) => void;
  addTileToBoard: (card: {
    id: string;
    title: string;
    actionText: string;
    keywords: string[];
    imageSrc: string;
  }) => void;
  symbolSearch: string;
  setSymbolSearch: React.Dispatch<React.SetStateAction<string>>;
  selectedCategory: string;
  setSelectedCategory: React.Dispatch<React.SetStateAction<string>>;
  symbolError: string;
  loadingSymbols: boolean;
  symbols: SymbolCatalogItem[];
  filteredSymbols: SymbolCatalogItem[];
  setTopSearch?: React.Dispatch<React.SetStateAction<string>>;
  renderSearchIcon?: () => React.ReactNode;
  categories?: string[];
  selectedTemplateId: TTemplateId;
  activeTemplate: BoardTemplateInfo;
  getSlotBadgeLabel: (
    index: number,
    total: number,
    templateId: TTemplateId,
    slotLabel?: string
  ) => string;
  renderTileVisual: (params: {
    src?: string;
    alt: string;
    label: string;
    coreCardId?: TCoreId;
    composite?: CellCompositeConfig;
    sizeClass?: string;
  }) => React.ReactNode;
  renderCloseIcon?: () => React.ReactNode;
  renderHeaderIcon?: () => React.ReactNode;
  handleTemplatePillAction: (action: TemplatePillAction) => void;
  setActiveTab: (tab: 'focus') => void;
  setCustomBoard: (tiles: never[]) => void;
  sentenceStripItems: StripSymbolItem[];
  setSentenceStripItems: React.Dispatch<React.SetStateAction<StripSymbolItem[]>>;
  sequenceMode: 'full' | 'now_next' | 'now_next_then';
  setSequenceMode: React.Dispatch<React.SetStateAction<'full' | 'now_next' | 'now_next_then'>>;
  viewMode: 'two_card' | 'grid';
  setViewMode: React.Dispatch<React.SetStateAction<'two_card' | 'grid'>>;
}

type GridPreset = '2x1' | '2x2' | '3x2' | '3x3';

const PEOPLE_WORDS = new Set([
  'i', 'me', 'my', 'you', 'he', 'she', 'we', 'they', 'mum', 'dad', 'doctor',
  'nurse', 'staff', 'carer', 'friend', 'family', 'grandma', 'brother', 'sister', 'person', 'people',
]);

const VERB_WORDS = new Set([
  'go', 'stop', 'wait', 'listen', 'eat', 'drink', 'wash', 'brush', 'dress', 'dressed',
  'walk', 'help', 'want', 'like', 'look', 'read', 'sleep', 'play', 'sit', 'stand',
  'come', 'give', 'take', 'open', 'close', 'finish', 'dry', 'make', 'cook',
]);

const FEELING_WORDS = new Set([
  'happy', 'sad', 'angry', 'tired', 'pain', 'hurt', 'sick', 'scared', 'worried',
  'calm', 'quiet', 'loud', 'hot', 'cold', 'big', 'small', 'good', 'bad', 'safe',
  'ready', 'more', 'all done', 'break',
]);

const SOCIAL_WORDS = new Set([
  'yes', 'no', 'please', 'thank you', 'thanks', 'hello', 'goodbye', 'sorry',
  'excuse me', 'what', 'where', 'when', 'who', 'why', 'how',
]);

function getFitzgeraldColorClass(color: FitzgeraldKeyColor): string {
  switch (color) {
    case 'pink':
      return 'border-[3px] border-pink-500 bg-pink-50/35';
    case 'yellow':
      return 'border-[3px] border-amber-400 bg-amber-50/45';
    case 'blue':
      return 'border-[3px] border-blue-500 bg-blue-50/35';
    case 'green':
      return 'border-[3px] border-emerald-500 bg-emerald-50/35';
    case 'orange':
    default:
      return 'border-[3px] border-orange-500 bg-orange-50/30';
  }
}

function getFitzgeraldCardStyle(label: string): string {
  const normalized = label.trim().toLowerCase();
  const tokens = normalized.split(/\s+/);
  if (SOCIAL_WORDS.has(normalized) || tokens.some((t) => SOCIAL_WORDS.has(t))) {
    return getFitzgeraldColorClass('pink');
  }
  if (PEOPLE_WORDS.has(normalized) || tokens.some((t) => PEOPLE_WORDS.has(t))) {
    return getFitzgeraldColorClass('yellow');
  }
  if (FEELING_WORDS.has(normalized) || tokens.some((t) => FEELING_WORDS.has(t))) {
    return getFitzgeraldColorClass('blue');
  }
  if (VERB_WORDS.has(normalized) || tokens.some((t) => VERB_WORDS.has(t))) {
    return getFitzgeraldColorClass('green');
  }
  return getFitzgeraldColorClass('orange');
}

export function CustomBoardWorkspace<
  TCoreId extends string = string,
  TTemplateId extends string = string,
>(props: CustomBoardWorkspaceProps<TCoreId, TTemplateId>) {
  const {
    customBoard,
    boardTitle,
    setBoardTitle,
    removeBoardTile,
    addTileToBoard,
    symbolSearch,
    setSymbolSearch,
    selectedCategory,
    setSelectedCategory,
    symbolError,
    loadingSymbols,
    symbols,
    filteredSymbols,
    setTopSearch,
    categories = [],
    renderTileVisual,
    renderHeaderIcon,
    handleTemplatePillAction,
    setActiveTab,
    setCustomBoard,
    sentenceStripItems,
    setSentenceStripItems,
    sequenceMode,
    setSequenceMode,
    setViewMode,
  } = props;

  type BoardSheetTheme = 'white' | 'vibrant' | 'pastel' | 'nhs' | 'contrast';
  const BOARD_THEMES: {
    id: BoardSheetTheme;
    label: string;
    swatch: string;
    paperBg: string;
    cardStyle: string;
    textStyle: string;
  }[] = [
    {
      id: 'white',
      label: 'White',
      swatch: 'bg-white border-slate-400',
      paperBg: '#FFFFFF',
      cardStyle: 'bg-white',
      textStyle: 'text-slate-950',
    },
    {
      id: 'vibrant',
      label: 'Vibrant',
      swatch: 'bg-gradient-to-tr from-amber-300 via-emerald-300 to-sky-300 border-amber-500',
      paperBg: '#FFFBEB',
      cardStyle: 'bg-gradient-to-b from-white to-amber-50/70 shadow-xs',
      textStyle: 'text-slate-950',
    },
    {
      id: 'pastel',
      label: 'Pastel',
      swatch: 'bg-gradient-to-tr from-stone-200 via-teal-100 to-amber-100 border-teal-400',
      paperBg: '#FAF8F5',
      cardStyle: 'bg-[#FDFCFB]',
      textStyle: 'text-slate-900',
    },
    {
      id: 'nhs',
      label: 'NHS',
      swatch: 'bg-teal-600 border-teal-800',
      paperBg: '#F0FDFA',
      cardStyle: 'bg-white !border-teal-700',
      textStyle: 'text-slate-950',
    },
    {
      id: 'contrast',
      label: 'Contrast',
      swatch: 'bg-[#FFF04B] border-black',
      paperBg: '#FFFFFF',
      cardStyle: '!bg-[#FFF04B] !border-black !border-[3px]',
      textStyle: '!text-black',
    },
  ];

  const [gridPreset, setGridPreset] = useState<GridPreset>('3x2');
  const [fitzgeraldKey, setFitzgeraldKey] = useState<boolean>(true);
  const [uppercaseLabels, setUppercaseLabels] = useState<boolean>(false);
  const [boardTheme, setBoardTheme] = useState<BoardSheetTheme>('vibrant');
  const activeBoardTheme = BOARD_THEMES.find((t) => t.id === boardTheme) ?? BOARD_THEMES[0];
  const [extendedSymbols, setExtendedSymbols] = useState<(SymbolCatalogItem & { asset?: SymbolAsset })[]>([]);
  const [searchingExtended, setSearchingExtended] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const q = symbolSearch.trim();
    if (selectedCategory !== 'All' || q.length < 2) {
      setExtendedSymbols([]);
      setSearchingExtended(false);
      return;
    }
    let cancelled = false;
    setSearchingExtended(true);
    const timer = window.setTimeout(async () => {
      try {
        const hits = await searchSymbolsCommercialSafe(q, { includeRemote: true, timeoutMs: 4000 });
        if (cancelled) return;
        const localPaths = new Set(filteredSymbols.map((s) => s.svgPath));
        const mapped: (SymbolCatalogItem & { asset?: SymbolAsset })[] = [];
        for (const hit of hits) {
          if (localPaths.has(hit.imagePath)) continue;
          localPaths.add(hit.imagePath);
          mapped.push({
            id: hit.id,
            label: hit.label,
            svgPath: hit.imagePath,
            category: hit.source === 'openmoji' ? 'OpenMoji' : 'OpenSymbols',
            asset: hit,
          });
          if (mapped.length >= 48) break;
        }
        setExtendedSymbols(mapped);
      } finally {
        if (!cancelled) setSearchingExtended(false);
      }
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [selectedCategory, symbolSearch, filteredSymbols]);

  const dockSymbols = useMemo(() => {
    const combined: (SymbolCatalogItem & { asset?: SymbolAsset })[] = [
      ...filteredSymbols,
      ...extendedSymbols,
    ].filter((s) => {
      const p = s.svgPath.toLowerCase();
      if (p.includes('_labelled')) return false;
      if (!symbolSearch.trim() && p.includes('/healthicons/symbols/')) return false;
      return true;
    });

    const PRIORITY_SLUGS = [
      'cup_of_tea', 'water', 'eat', 'breakfast', 'wash', 'handwashing',
      'toilet', 'medicine', 'help', 'quiet_break', 'calm', 'yes', 'no',
      'wait', 'stop', 'go', 'home', 'hospital', 'doctor', 'nurse',
      'safe', 'listen', 'ask', 'choice', 'i_me', 'you', 'we', 'time',
      'toothbrushing', 'clothes', 'bag', 'ear_defenders',
      'christmas_tree', 'christmas_dinner', 'christmas_cracker', 'fireworks',
      'bubble_tube', 'fibre_optics', 'weighted_blanket', 'sensory_projector',
      'local_park', 'pub_cafe', 'garden_centre', 'barber_hairdresser',
      'guitar', 'piano_keys', 'baking_bowl', 'painting_palette',
      'mandir', 'gurdwara', 'mosque', 'church_cross', 'synagogue',
      'ganesh', 'krishna', 'shiva', 'lakshmi', 'hanuman',
      'puja_diya', 'diwali', 'khanda', 'langar', 'dastar',
      'prayer_mat', 'wudu', 'halal_meal', 'eid', 'menorah', 'shabbat_candles',
    ];

    const priorityRank = (src: string) => {
      const lower = src.toLowerCase();
      const idx = PRIORITY_SLUGS.findIndex((slug) => lower.includes(`/spark-core/${slug}.`));
      if (idx !== -1) return idx;
      if (lower.includes('/symbols/spark-core/')) return 100;
      return 200;
    };

    return [...combined].sort((a, b) => priorityRank(a.svgPath) - priorityRank(b.svgPath));
  }, [filteredSymbols, extendedSymbols, symbolSearch]);

  const handleSelectGridPreset = (preset: GridPreset) => {
    setGridPreset(preset);
    setViewMode('grid');
    if (preset === '2x1') {
      setSequenceMode('now_next');
    } else {
      setSequenceMode('full');
    }
  };

  const handleRenameTile = (id: string, nextTitle: string) => {
    const updated = customBoard.map((tile) =>
      tile.id === id ? { ...tile, title: nextTitle, actionText: nextTitle } : tile
    );
    setCustomBoard(updated as never[]);
  };

  const handleMoveTile = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= customBoard.length) return;
    const updated = [...customBoard];
    const [moved] = updated.splice(index, 1);
    updated.splice(target, 0, moved);
    setCustomBoard(updated as never[]);
  };

  const handleSearchChange = (value: string) => {
    setSymbolSearch(value);
    if (setTopSearch) {
      setTopSearch(value);
    }
  };

  const activePreset: GridPreset = sequenceMode === 'now_next' ? '2x1' : gridPreset;
  const visibleTiles = activePreset === '2x1' ? customBoard.slice(0, 2) : customBoard;

  const gridClass =
    activePreset === '2x1' || activePreset === '2x2'
      ? 'grid grid-cols-1 gap-5 sm:grid-cols-2'
      : activePreset === '3x3'
        ? 'grid grid-cols-2 gap-3.5 sm:grid-cols-3'
        : 'grid grid-cols-2 gap-4 sm:grid-cols-3';

  const visualSizeClass =
    activePreset === '2x1' || activePreset === '2x2'
      ? 'h-32 w-32'
      : activePreset === '3x3'
        ? 'h-24 w-24'
        : 'h-28 w-28';

  const autoResizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  return (
    <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,1fr)_270px] lg:grid-cols-[minmax(0,1fr)_310px] xl:grid-cols-[minmax(0,1fr)_340px]">
      {/* CENTRE: Crisp A4 Paper Stage + Sentence Strip Below */}
      <div className="min-w-0 space-y-5">
        <section
          aria-label="A4 Communication Board Sheet"
          style={{ backgroundColor: activeBoardTheme.paperBg }}
          className="spark-canvas-paper transition-colors"
        >
          <div className="mb-5 space-y-3 border-b-2 border-slate-900 pb-3.5">
            {/* Row 1: Full-width Wrapping Editable A4 Board Title */}
            <div className="flex w-full items-start gap-2.5">
              <span className="mt-1 shrink-0">
                {renderHeaderIcon ? renderHeaderIcon() : <span aria-hidden="true">📋</span>}
              </span>
              <textarea
                ref={autoResizeTextarea}
                rows={1}
                value={boardTitle}
                onChange={(e) => {
                  setBoardTitle(e.target.value);
                  autoResizeTextarea(e.currentTarget);
                }}
                aria-label="A4 board title"
                placeholder="Untitled Communication Board"
                className="w-full min-w-0 resize-none overflow-hidden bg-transparent text-lg sm:text-xl font-black leading-snug tracking-tight text-slate-950 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {/* Row 2: SEND Symbol Boards Card Formatting & Grid Density Controls */}
            <div className="no-print flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label="A4 grid density"
                className="inline-flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 text-xs font-bold"
              >
                {(
                  [
                    { id: '2x1', label: '2×1' },
                    { id: '2x2', label: '2×2' },
                    { id: '3x2', label: '3×2' },
                    { id: '3x3', label: '3×3' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectGridPreset(opt.id)}
                    className={`min-h-11 rounded-lg px-3.5 text-xs font-extrabold transition ${
                      activePreset === opt.id
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFitzgeraldKey((v) => !v)}
                  aria-pressed={fitzgeraldKey}
                  title="Colour-code card borders by part of speech (Fitzgerald Key)"
                  className={`min-h-11 rounded-xl border px-3.5 text-xs font-extrabold transition ${
                    fitzgeraldKey
                      ? 'border-amber-400 bg-amber-50 text-amber-950'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Key: {fitzgeraldKey ? 'ON' : 'OFF'}
                </button>

                <button
                  type="button"
                  onClick={() => setUppercaseLabels((v) => !v)}
                  aria-pressed={uppercaseLabels}
                  title="Switch card text between Title Case and UPPERCASE"
                  className={`min-h-11 rounded-xl border px-3.5 text-xs font-extrabold transition ${
                    uppercaseLabels
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {uppercaseLabels ? 'AA' : 'Aa'}
                </button>

                <div
                  role="group"
                  aria-label="Board theme"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1"
                >
                  {BOARD_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setBoardTheme(t.id)}
                      title={`${t.label} sheet theme`}
                      className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-extrabold transition ${
                        boardTheme === t.id
                          ? 'bg-slate-900 text-white shadow-2xs'
                          : 'text-slate-700 hover:bg-white'
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full border ${t.swatch}`} />
                      <span className="hidden xl:inline">{t.label}</span>
                    </button>
                  ))}
                </div>

                {customBoard.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        void speakWithNeuralVoice(
                          visibleTiles.map((t) => t.title).join('. ')
                        )
                      }
                      className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-xs font-extrabold text-slate-800 transition hover:border-[#D45A1A]"
                    >
                      Read Aloud
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('focus')}
                      className="min-h-11 rounded-xl bg-emerald-700 px-3.5 text-xs font-extrabold text-white transition hover:bg-emerald-800"
                    >
                      Focus View
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {visibleTiles.length === 0 ? (
            <div
              className={
                activePreset === '2x1' || activePreset === '2x2'
                  ? 'grid grid-cols-2 gap-4'
                  : 'grid grid-cols-2 gap-3.5 sm:grid-cols-3'
              }
            >
              {Array.from({
                length:
                  activePreset === '2x1'
                    ? 2
                    : activePreset === '2x2'
                      ? 4
                      : activePreset === '3x3'
                        ? 9
                        : 6,
              }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => searchInputRef.current?.focus()}
                  className="flex min-h-[156px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 text-center transition hover:border-[#E36C2B] hover:bg-orange-50/40"
                >
                  <span className="text-xs font-bold text-slate-500">Cell {idx + 1}</span>
                  <span className="mt-1 text-[11px] text-slate-400">
                    Click a symbol on the right →
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className={gridClass}>
              {visibleTiles.map((tile, idx) => (
                <div
                  key={tile.id}
                  className={`group relative flex min-h-[188px] flex-col items-center justify-between rounded-2xl p-3.5 text-center transition hover:-translate-y-0.5 hover:shadow-md ${
                    tile.fitzgeraldColor
                      ? getFitzgeraldColorClass(tile.fitzgeraldColor)
                      : fitzgeraldKey
                        ? getFitzgeraldCardStyle(tile.title)
                        : 'border-2 border-slate-900 bg-white hover:border-[#E36C2B]'
                  } ${activeBoardTheme.cardStyle}`}
                >
                  {/* Subtle hover controls — hidden during print */}
                  <div className="no-print absolute top-1.5 right-1.5 left-1.5 flex items-center justify-between opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100">
                    <div className="flex items-center gap-0.5 rounded-md border border-slate-200 bg-white/95 p-0.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => handleMoveTile(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${tile.title} left`}
                        className="rounded px-1.5 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveTile(idx, 1)}
                        disabled={idx === visibleTiles.length - 1}
                        aria-label={`Move ${tile.title} right`}
                        className="rounded px-1.5 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                      >
                        →
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeBoardTile(tile.id)}
                      aria-label={`Remove ${tile.title}`}
                      className="rounded-md border border-slate-200 bg-white/95 px-1.5 py-0.5 text-xs font-bold text-slate-500 shadow-2xs hover:bg-red-50 hover:text-red-600"
                    >
                      ×
                    </button>
                  </div>

                  {activePreset === '2x1' ? (
                    <span className="rounded bg-slate-900 px-2.5 py-0.5 text-[10px] font-black tracking-widest text-white uppercase">
                      {idx === 0 ? 'NOW' : 'NEXT'}
                    </span>
                  ) : (
                    <span className="h-2" aria-hidden="true" />
                  )}

                  <button
                    type="button"
                    onClick={() => void speakWithNeuralVoice(tile.title)}
                    title={`Click to speak "${tile.title}"`}
                    className="my-1 flex flex-1 items-center justify-center rounded-xl p-1 transition hover:scale-105 cursor-pointer"
                  >
                    {renderTileVisual({
                      src: tile.imageSrc,
                      alt: tile.title,
                      label: tile.title,
                      coreCardId: tile.coreCardId as TCoreId,
                      composite: tile.composite,
                      sizeClass: visualSizeClass,
                    })}
                  </button>

                  <textarea
                    ref={autoResizeTextarea}
                    rows={1}
                    value={tile.title}
                    onChange={(e) => {
                      handleRenameTile(tile.id, e.target.value);
                      autoResizeTextarea(e.currentTarget);
                    }}
                    aria-label={`Caption for ${tile.title}`}
                    className={`mt-1.5 w-full resize-none overflow-hidden rounded-lg bg-transparent px-1 py-0.5 text-center text-xs sm:text-sm font-black leading-snug transition hover:bg-white/80 focus:bg-orange-50 focus:outline-none ${activeBoardTheme.textStyle} ${
                      uppercaseLabels ? 'uppercase' : ''
                    }`}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Sentence Strip & Resource Templates neatly below the paper */}
        <WidgitSentenceStrip
          items={sentenceStripItems}
          onRemoveLast={() => setSentenceStripItems((prev) => prev.slice(0, -1))}
          onRemoveAt={(idx) =>
            setSentenceStripItems((prev) => prev.filter((_, i) => i !== idx))
          }
          onClearAll={() => setSentenceStripItems([])}
          onAddSymbol={(sym) =>
            setSentenceStripItems((prev) => [
              ...prev,
              { id: sym.id, label: sym.label, imageSrc: sym.svgPath, imageAlt: sym.label },
            ])
          }
          symbols={symbols}
          onSwapSymbol={(idx, sym) =>
            setSentenceStripItems((prev) =>
              prev.map((tile, i) =>
                i === idx ? { ...tile, imageSrc: sym.svgPath, imageAlt: sym.label } : tile
              )
            )
          }
          onSendToBoard={(tiles) => {
            tiles.forEach((tile, i) => {
              addTileToBoard({
                id: `${tile.id}-a4-${Date.now()}-${i}`,
                title: tile.label,
                actionText: tile.label,
                keywords: [tile.label.toLowerCase()],
                imageSrc: tile.imageSrc,
              });
            });
          }}
        />

        <details className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs">
          <summary className="cursor-pointer select-none text-xs font-bold text-slate-600 hover:text-slate-900">
            Browse Resource Templates by Area of Support
          </summary>
          <div className="mt-3">
            <TemplateGrid onSelectAction={handleTemplatePillAction} />
          </div>
        </details>
      </div>

      {/* RIGHT: SEND Symbol Boards-Style Docked Symbol Library */}
      <aside
        aria-label="Symbol Library"
        className="no-print rounded-xl border border-slate-300 bg-white p-3.5 shadow-sm md:sticky md:top-4"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
            Symbol Library
          </h2>
          <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#B84710]">
            {symbols.length} Verified
          </span>
        </div>

        <div className="relative mb-2.5">
          <input
            ref={searchInputRef}
            type="text"
            value={symbolSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search tea, wash, quiet, bus..."
            aria-label="Search symbol library"
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 pr-12 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#E36C2B] focus:bg-white focus:outline-none"
          />
          {symbolSearch && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[11px] font-bold text-slate-500 hover:bg-slate-200"
            >
              Clear
            </button>
          )}
        </div>

        {categories.length > 0 && (
          <div className="mb-2.5 flex gap-1 overflow-x-auto pb-1">
            {categories.slice(0, 6).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-md px-2 py-1 text-[11px] font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {symbolError && (
          <p className="mb-2 rounded bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700">
            {symbolError}
          </p>
        )}

        {loadingSymbols ? (
          <p className="py-8 text-center text-xs text-slate-500">Loading symbols...</p>
        ) : dockSymbols.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500">
            No symbols matched “{symbolSearch}”.
          </p>
        ) : (
          <div className="grid max-h-[600px] grid-cols-3 gap-2 overflow-y-auto pr-0.5">
            {dockSymbols.slice(0, 90).map((sym) => {
              const isSpark = sym.svgPath.includes('/symbols/spark-core/');
              return (
                <button
                  key={`${sym.id}-${sym.svgPath}`}
                  type="button"
                  onClick={() => {
                    addTileToBoard({
                      id: sym.id,
                      title: sym.label,
                      actionText: sym.label,
                      keywords: [sym.label.toLowerCase()],
                      imageSrc: sym.svgPath,
                    });
                    if (sym.asset && !isSpark) {
                      void persistRemoteSymbolOffline(sym.asset);
                    }
                  }}
                  title={`Add ${sym.label} to board`}
                  className={`flex min-h-[88px] flex-col items-center justify-between rounded-xl border p-2.5 text-center transition ${
                    isSpark
                      ? 'border-orange-200/80 bg-orange-50/20 hover:border-[#E36C2B] hover:bg-orange-50/60'
                      : 'border-slate-200 bg-white hover:border-[#E36C2B] hover:bg-slate-50'
                  }`}
                >
                  {renderTileVisual({
                    src: sym.svgPath,
                    alt: sym.label,
                    label: sym.label,
                    sizeClass: 'h-11 w-11',
                  })}
                  <span className="mt-1.5 line-clamp-2 text-[11px] font-bold leading-tight text-slate-800">
                    {sym.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {searchingExtended && (
          <p className="mt-2 text-center text-[11px] font-medium text-slate-400">
            Searching 60,000+ open symbols...
          </p>
        )}
      </aside>
    </div>
  );
}
