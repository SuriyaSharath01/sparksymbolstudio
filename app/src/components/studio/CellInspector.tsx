import React, { useMemo, useState } from 'react';
import { Trash2, Copy, X, Layers, RotateCcw, Shuffle } from 'lucide-react';
import { searchMulberrySymbols, type MulberrySymbol } from '../../data/symbols';
import { searchHybridSymbols } from '../../utils/hybridSymbolFactory';
import type {
  CellBorderStyle,
  CellCompositeConfig,
  CellDisplayMode,
  StudioCell,
} from '../../types/studio';
import { SparkCompositeSymbol } from '../common/SparkCompositeSymbol';
import {
  COMPOSITE_LAYOUT_OPTIONS,
  COMPOSITE_OVERLAY_OPTIONS,
  COMPOSITE_QUALIFIER_PRESETS,
  type SymbolOverlay,
} from '../../utils/symbolComposite';

interface Props {
  cell: StudioCell | null;
  symbols: MulberrySymbol[];
  onUpdate: (patch: Partial<StudioCell>) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onSaveWordBinding?: (cell: StudioCell) => void;
  savedBindingNotice?: boolean;
  onClose?: () => void;
}

const DISPLAY_MODES: { value: CellDisplayMode; label: string }[] = [
  { value: 'symbol-text-below', label: 'Symbol + Text Below' },
  { value: 'symbol-text-above', label: 'Symbol + Text Above' },
  { value: 'symbol-only', label: 'Symbol Only (Guess / AAC)' },
  { value: 'text-only', label: 'Text Only' },
];

const SKIN_TONE_SWATCHES = [
  { label: 'Default', color: '' },
  { label: 'Light', color: '#FDE2D2' },
  { label: 'Medium-Light', color: '#E8B89A' },
  { label: 'Medium', color: '#C68642' },
  { label: 'Medium-Dark', color: '#8D5524' },
  { label: 'Deep', color: '#5C3824' },
  { label: 'Yellow Bus', color: '#FACC15' },
  { label: 'Sky Blue', color: '#38BDF8' },
];

const FITZGERALD_SWATCHES = [
  { label: 'Person (Amber)', color: '#D97706', bg: '#FFFBEB' },
  { label: 'Verb (Emerald)', color: '#059669', bg: '#ECFDF5' },
  { label: 'Noun (Orange)', color: '#E36C2B', bg: '#FFF7ED' },
  { label: 'Descriptor (Sky)', color: '#0284C7', bg: '#F0F9FF' },
  { label: 'Social (Rose)', color: '#E11D48', bg: '#FFF1F2' },
  { label: 'Neutral Slate', color: '#334155', bg: '#FFFFFF' },
];

export const CellInspector: React.FC<Props> = ({
  cell,
  symbols,
  onUpdate,
  onDuplicate,
  onDelete,
  onSaveWordBinding,
  savedBindingNotice,
  onClose,
}) => {
  const [qualifierQuery, setQualifierQuery] = useState('');
  const hybridCompoundResults = useMemo(() => {
    const query = qualifierQuery.trim();
    if (!query) return [];
    return searchHybridSymbols(query, 6).filter(
      (h) => Boolean(h.secondarySrc) || h.overlay !== 'none'
    );
  }, [qualifierQuery]);
  const qualifierResults = useMemo(() => {
    const query = qualifierQuery.trim();
    if (!query) return [];
    return searchMulberrySymbols(symbols, query, 'All', 8).sort(
      (a, b) =>
        Number(b.svgPath.includes('/symbols/spark-core/')) -
        Number(a.svgPath.includes('/symbols/spark-core/'))
    );
  }, [qualifierQuery, symbols]);

  if (!cell) {
    return (
      <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs print:hidden">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Cell Inspector
          </h3>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close cell inspector"
              aria-label="Close cell inspector"
              className="min-h-12 min-w-12 rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <p className="mt-2 text-xs font-medium leading-relaxed text-slate-600">
          Click any cell on the canvas to switch between <strong>Symbol + Text</strong>,{' '}
          <strong>Symbol Only</strong>, or <strong>Text Only</strong>, edit captions
          independently, or apply Colourful Semantics / Fitzgerald Key borders.
        </p>
      </aside>
    );
  }

  return (
    <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs print:hidden">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
          Cell Inspector
        </h3>
        <div className="flex items-center gap-1">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close cell inspector"
              aria-label="Close cell inspector"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onDuplicate(cell.id)}
            title="Duplicate cell"
            className="min-h-12 min-w-12 rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(cell.id)}
            title="Remove cell"
            className="min-h-12 min-w-12 rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-600">
          Cell Display Mode
        </label>
        <div className="mt-1.5 grid grid-cols-1 gap-1.5">
          {DISPLAY_MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => onUpdate({ displayMode: m.value })}
              className={`min-h-12 rounded-lg border px-2.5 py-1.5 text-left text-xs font-bold transition ${
                cell.displayMode === m.value
                  ? 'border-[#E36C2B] bg-orange-50 text-slate-900'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="block text-[11px] font-bold text-slate-600">
          1-Click Negative, Tense &amp; Plural Qualifiers
        </span>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'negation', badge: '⊘', label: 'Not / No', activeClass: 'border-red-600 bg-red-600 text-white' },
              { id: 'past', badge: '←', label: 'Past Tense', activeClass: 'border-slate-900 bg-slate-900 text-white' },
              { id: 'future', badge: '→', label: 'Future', activeClass: 'border-indigo-700 bg-indigo-700 text-white' },
              { id: 'plural', badge: '++', label: 'Plural (+s)', activeClass: 'border-amber-700 bg-amber-700 text-white' },
            ] as const
          ).map((q) => {
            const currentOverlay: SymbolOverlay =
              cell.composite?.overlay && cell.composite.overlay !== 'none'
                ? cell.composite.overlay
                : cell.negated
                  ? 'negation'
                  : 'none';
            const isActive = currentOverlay === q.id;
            const nextOverlay: SymbolOverlay = isActive ? 'none' : q.id;
            return (
              <button
                key={q.id}
                type="button"
                aria-pressed={isActive}
                onClick={() =>
                  onUpdate({
                    negated: nextOverlay === 'negation',
                    composite: {
                      layout: cell.composite?.layout ?? 'single',
                      secondarySrc: cell.composite?.secondarySrc,
                      secondaryLabel: cell.composite?.secondaryLabel,
                      overlay: nextOverlay,
                    },
                  })
                }
                className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-extrabold transition ${
                  isActive
                    ? q.activeClass
                    : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span>{q.badge}</span>
                <span>{q.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Parametric SVG Compositor */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-[#D45A1A]" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-800">
              SVG Compositor
            </span>
          </div>
          {(cell.composite?.secondarySrc ||
            (cell.composite?.overlay && cell.composite.overlay !== 'none')) && (
            <button
              type="button"
              onClick={() =>
                onUpdate({
                  negated: false,
                  composite: { layout: 'single', overlay: 'none' },
                })
              }
              className="inline-flex min-h-12 min-w-12 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {cell.symbolSrc && (
          <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2">
            <div className="h-14 w-14 shrink-0">
              <SparkCompositeSymbol
                primarySrc={cell.symbolSrc}
                alt={cell.caption}
                secondarySrc={cell.composite?.secondarySrc}
                secondaryAlt={cell.composite?.secondaryLabel}
                layout={cell.composite?.layout ?? 'single'}
                overlay={
                  cell.composite?.overlay && cell.composite.overlay !== 'none'
                    ? cell.composite.overlay
                    : cell.negated
                      ? 'negation'
                      : 'none'
                }
                tintColor={cell.symbolTintColor}
                className="h-full w-full"
              />
            </div>
            <div className="min-w-0 text-[11px]">
              <p className="truncate font-extrabold text-slate-900">{cell.caption || 'Cell Symbol'}</p>
              <p className="mt-0.5 text-[10px] font-medium text-slate-500">
                {cell.composite?.secondaryLabel
                  ? `Compound: + ${cell.composite.secondaryLabel}`
                  : 'Single base symbol'}
              </p>
            </div>
          </div>
        )}

        <div>
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            Composition Layout
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            {COMPOSITE_LAYOUT_OPTIONS.map((opt) => {
              const activeLayout = cell.composite?.layout ?? 'single';
              const isSelected = activeLayout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    const nextComposite: CellCompositeConfig = {
                      layout: opt.id,
                      secondarySrc:
                        opt.id !== 'single' && !cell.composite?.secondarySrc
                          ? COMPOSITE_QUALIFIER_PRESETS[1].src
                          : cell.composite?.secondarySrc,
                      secondaryLabel:
                        opt.id !== 'single' && !cell.composite?.secondarySrc
                          ? COMPOSITE_QUALIFIER_PRESETS[1].label
                          : cell.composite?.secondaryLabel,
                      overlay: cell.composite?.overlay ?? (cell.negated ? 'negation' : 'none'),
                    };
                    onUpdate({ composite: nextComposite });
                  }}
                  className={`min-h-[48px] rounded-xl border px-2 py-1.5 text-[11px] font-bold transition ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            Qualifier / Second Symbol
          </span>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
            {COMPOSITE_QUALIFIER_PRESETS.map((preset) => {
              const isSelected = (cell.composite?.secondarySrc || '') === preset.src;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    const nextLayout =
                      preset.src === ''
                        ? 'single'
                        : (cell.composite?.layout ?? 'single') === 'single'
                          ? 'badge-br'
                          : cell.composite!.layout;
                    onUpdate({
                      composite: {
                        layout: nextLayout,
                        secondarySrc: preset.src || undefined,
                        secondaryLabel: preset.src ? preset.label : undefined,
                        overlay: cell.composite?.overlay ?? (cell.negated ? 'negation' : 'none'),
                      },
                    });
                  }}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border p-1.5 text-[10px] font-bold transition ${
                    isSelected
                      ? 'border-[#E36C2B] bg-orange-50 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {preset.src ? (
                    <img src={preset.src} alt="" className="h-5 w-5 object-contain" />
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                  <span className="mt-0.5 truncate">{preset.label}</span>
                </button>
              );
            })}
          </div>
          <label className="mt-3 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500" htmlFor="composite-symbol-search">
            Search symbols for a compound
          </label>
          <input
            id="composite-symbol-search"
            type="search"
            value={qualifierQuery}
            onChange={(event) => setQualifierQuery(event.target.value)}
            placeholder="Search subject, action, or modifier"
            className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-slate-600 focus:outline-none"
          />
          {hybridCompoundResults.length > 0 && (
            <div className="mt-2">
              <span className="block text-[9px] font-extrabold uppercase tracking-wider text-teal-800">
                Hybrid Factory Compound Matches
              </span>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                {hybridCompoundResults.map((match) => (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() =>
                      onUpdate({
                        negated: match.overlay === 'negation',
                        composite: {
                          layout: match.layout,
                          secondarySrc: match.secondarySrc,
                          secondaryLabel: match.secondaryLabel,
                          overlay: match.overlay,
                        },
                      })
                    }
                    className="flex min-h-12 items-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 p-1.5 text-left text-[10px] font-bold text-slate-900 hover:border-teal-500 hover:bg-teal-50"
                  >
                    <div className="h-8 w-8 shrink-0">
                      <SparkCompositeSymbol
                        primarySrc={match.primarySrc}
                        alt={match.label}
                        secondarySrc={match.secondarySrc}
                        secondaryAlt={match.secondaryLabel}
                        layout={match.layout}
                        overlay={match.overlay}
                      />
                    </div>
                    <span className="line-clamp-2">{match.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {qualifierResults.length > 0 && (
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {qualifierResults.map((symbol) => {
                const isSelected = cell.composite?.secondarySrc === symbol.svgPath;
                return (
                  <button
                    key={`${symbol.id}-${symbol.svgPath}`}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      const currentLayout = cell.composite?.layout ?? 'single';
                      onUpdate({
                        composite: {
                          layout: currentLayout === 'single' ? 'badge-br' : currentLayout,
                          secondarySrc: symbol.svgPath,
                          secondaryLabel: symbol.label,
                          overlay: cell.composite?.overlay ?? (cell.negated ? 'negation' : 'none'),
                        },
                      });
                    }}
                    className={`flex min-h-12 items-center gap-2 rounded-xl border p-1.5 text-left text-[10px] font-bold ${
                      isSelected
                        ? 'border-[#E36C2B] bg-orange-50 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <img src={symbol.svgPath} alt="" className="h-8 w-8 shrink-0 object-contain" />
                    <span className="line-clamp-2">{symbol.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            Grammar &amp; Clinical Overlays
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-1.5">
            {COMPOSITE_OVERLAY_OPTIONS.map((opt) => {
              const currentOverlay: SymbolOverlay =
                cell.composite?.overlay && cell.composite.overlay !== 'none'
                  ? cell.composite.overlay
                  : cell.negated
                    ? 'negation'
                    : 'none';
              const isSelected = currentOverlay === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdate({
                      negated: opt.id === 'negation',
                      composite: {
                        layout: cell.composite?.layout ?? 'single',
                        secondarySrc: cell.composite?.secondarySrc,
                        secondaryLabel: cell.composite?.secondaryLabel,
                        overlay: opt.id,
                      },
                    })
                  }
                  className={`flex min-h-[48px] items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-bold transition ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{opt.badge}</span>
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-600">
          Independent Cell Caption
        </label>
        <input
          type="text"
          value={cell.caption}
          onChange={(e) => onUpdate({ caption: e.target.value })}
          placeholder="Custom label (keeps symbol)"
          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-slate-600 focus:outline-none"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="block text-[11px] font-bold text-slate-600">
            SVG Skin Tone &amp; Object Recolour
          </span>
          <button
            type="button"
            onClick={() => {
              const humanTones = SKIN_TONE_SWATCHES.filter((t) =>
                ['#FDE2D2', '#E8B89A', '#C68642', '#8D5524', '#5C3824'].includes(t.color)
              );
              const candidates = humanTones.filter((t) => t.color !== cell.symbolTintColor);
              const pick = candidates[Math.floor(Math.random() * candidates.length)] || humanTones[0];
              onUpdate({ symbolTintColor: pick.color });
            }}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-extrabold text-slate-700 hover:bg-slate-100"
          >
            <Shuffle className="h-3 w-3 text-[#D45A1A]" />
            <span>Shuffle Tone</span>
          </button>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {SKIN_TONE_SWATCHES.map((tone) => (
            <button
              key={tone.label}
              type="button"
              title={tone.label}
              onClick={() => onUpdate({ symbolTintColor: tone.color || undefined })}
              className={`flex min-h-12 min-w-12 items-center gap-1 rounded-md border px-1.5 text-[10px] font-bold ${(cell.symbolTintColor || '') === tone.color ? 'border-[#E36C2B] bg-orange-50 text-slate-900' : 'border-slate-200 bg-white text-slate-700'}`}
            >
              <span
                className="h-3 w-3 rounded-full border border-slate-300"
                style={{ backgroundColor: tone.color || '#FFFFFF' }}
              />
              <span>{tone.label === 'Default' ? 'Reset' : ''}</span>
            </button>
          ))}
        </div>
      </div>

      {onSaveWordBinding && (
        <div>
          <button
            type="button"
            onClick={() => onSaveWordBinding(cell)}
            className="min-h-12 w-full rounded-lg border border-emerald-600 bg-emerald-50 px-2.5 py-1.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100"
          >
            {savedBindingNotice ? 'Saved to Device Word List ✓' : 'Save Word → Symbol to Device'}
          </button>
        </div>
      )}

      <div>
        <span className="block text-[11px] font-bold text-slate-600">
          Colourful Semantics / Fitzgerald Key
        </span>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
          {FITZGERALD_SWATCHES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() =>
                onUpdate({
                  style: {
                    ...cell.style,
                    borderColor: s.color,
                    backgroundColor: s.bg,
                  },
                })
              }
              className="flex min-h-12 items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-50"
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              <span className="truncate">{s.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold text-slate-600">
            Border Colour
          </label>
          <input
            type="color"
            value={cell.style.borderColor}
            onChange={(e) =>
              onUpdate({ style: { ...cell.style, borderColor: e.target.value } })
            }
            className="mt-1 min-h-12 w-full cursor-pointer rounded border border-slate-300"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600">
            Cell Fill
          </label>
          <input
            type="color"
            value={cell.style.backgroundColor}
            onChange={(e) =>
              onUpdate({
                style: { ...cell.style, backgroundColor: e.target.value },
              })
            }
            className="mt-1 min-h-12 w-full cursor-pointer rounded border border-slate-300"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="block text-[11px] font-bold text-slate-600">
            Width (px)
          </label>
          <input
            type="number"
            min={0}
            max={8}
            value={cell.style.borderWidth}
            onChange={(e) =>
              onUpdate({
                style: { ...cell.style, borderWidth: Number(e.target.value) },
              })
            }
            className="mt-1 min-h-12 w-full rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600">
            Style
          </label>
          <select
            value={cell.style.borderStyle}
            onChange={(e) =>
              onUpdate({
                style: {
                  ...cell.style,
                  borderStyle: e.target.value as CellBorderStyle,
                },
              })
            }
            className="mt-1 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-xs font-semibold"
          >
            <option value="solid">Solid</option>
            <option value="dashed">Dashed</option>
            <option value="dotted">Dotted</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-600">
            Radius
          </label>
          <input
            type="number"
            min={0}
            max={32}
            value={cell.style.borderRadius}
            onChange={(e) =>
              onUpdate({
                style: { ...cell.style, borderRadius: Number(e.target.value) },
              })
            }
            className="mt-1 min-h-12 w-full rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold"
          />
        </div>
      </div>
    </aside>
  );
};
