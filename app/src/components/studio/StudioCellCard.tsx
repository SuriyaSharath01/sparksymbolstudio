import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { StudioCell } from '../../types/studio';
import { SparkCompositeSymbol } from '../common/SparkCompositeSymbol';
import type { SymbolOverlay } from '../../utils/symbolComposite';

interface Props {
  cell: StudioCell;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onCaptionChange: (id: string, caption: string) => void;
  index?: number;
  totalCells?: number;
  onMove?: (id: string, direction: 'left' | 'right' | 'up' | 'down') => void;
  onReorder?: (fromIndex: number, toIndex: number) => void;
  onMoveEarlier?: (id: string) => void;
  onMoveLater?: (id: string) => void;
  canMoveEarlier?: boolean;
  canMoveLater?: boolean;
}

export const StudioCellCard: React.FC<Props> = ({
  cell,
  isSelected,
  onSelect,
  onCaptionChange,
  index,
  totalCells,
  onMove,
  onReorder,
  onMoveEarlier,
  onMoveLater,
  canMoveEarlier,
  canMoveLater,
}) => {
  const { displayMode, symbolSrc, caption, style } = cell;

  const hasReorderHandlers = Boolean(
    onMove || onReorder || onMoveEarlier || onMoveLater,
  );

  const isFirst =
    typeof canMoveEarlier === 'boolean'
      ? !canMoveEarlier
      : typeof index === 'number'
        ? index <= 0
        : false;

  const isLast =
    typeof canMoveLater === 'boolean'
      ? !canMoveLater
      : typeof index === 'number' && typeof totalCells === 'number'
        ? index >= totalCells - 1
        : false;

  const handleMoveEarlier = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isFirst) return;
    if (onMoveEarlier) {
      onMoveEarlier(cell.id);
    } else if (onMove) {
      onMove(cell.id, 'left');
    } else if (onReorder && typeof index === 'number' && index > 0) {
      onReorder(index, index - 1);
    }
  };

  const handleMoveLater = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isLast) return;
    if (onMoveLater) {
      onMoveLater(cell.id);
    } else if (onMove) {
      onMove(cell.id, 'right');
    } else if (onReorder && typeof index === 'number') {
      onReorder(index, index + 1);
    }
  };

  const effectiveOverlay: SymbolOverlay =
    cell.composite?.overlay && cell.composite.overlay !== 'none'
      ? cell.composite.overlay
      : cell.negated
        ? 'negation'
        : 'none';

  const renderSymbol = () =>
    displayMode !== 'text-only' && (
      <div className="flex flex-1 items-center justify-center p-1">
        {symbolSrc ? (
          <div className="h-24 w-24 print:h-28 print:w-28">
            <SparkCompositeSymbol
              primarySrc={symbolSrc.startsWith('/') ? encodeURI(symbolSrc) : symbolSrc}
              alt={caption}
              secondarySrc={
                cell.composite?.secondarySrc
                  ? cell.composite.secondarySrc.startsWith('/')
                    ? encodeURI(cell.composite.secondarySrc)
                    : cell.composite.secondarySrc
                  : undefined
              }
              secondaryAlt={cell.composite?.secondaryLabel}
              layout={cell.composite?.layout ?? 'single'}
              overlay={effectiveOverlay}
              tintColor={cell.symbolTintColor}
              className="h-full w-full"
            />
          </div>
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-slate-400">
            No symbol
          </div>
        )}
      </div>
    );

  const renderCaption = () => {
    if (displayMode === 'symbol-only') return null;
    return (
      <input
        type="text"
        value={caption}
        onChange={(e) => onCaptionChange(cell.id, e.target.value)}
        onClick={(e) => e.stopPropagation()}
        aria-label="Cell caption"
        className={`min-w-0 w-full rounded bg-transparent px-1 text-center font-extrabold leading-tight text-slate-900 focus:bg-white/80 focus:outline-none ${
          displayMode === 'text-only' ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
        } ${displayMode === 'symbol-text-below' ? 'mt-2' : ''} ${
          displayMode === 'symbol-text-above' ? 'mb-2' : ''
        }`}
      />
    );
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(cell.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(cell.id);
        }
      }}
      style={{
        borderColor: style.borderColor,
        borderWidth: `${style.borderWidth}px`,
        borderStyle: style.borderStyle,
        borderRadius: `${style.borderRadius}px`,
        backgroundColor: style.backgroundColor,
      }}
      className={`group relative flex min-h-[156px] cursor-pointer flex-col items-center justify-center p-3 transition select-none ${
        isSelected
          ? 'ring-3 ring-[#E36C2B] ring-offset-2 print:ring-0 print:ring-offset-0'
          : 'hover:shadow-sm'
      }`}
    >
      {hasReorderHandlers && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`print:hidden absolute top-1.5 right-1.5 z-10 inline-flex items-center gap-0.5 rounded-lg border border-slate-200/90 bg-white/95 p-0.5 shadow-2xs backdrop-blur-xs transition-opacity ${
            isSelected
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
          }`}
        >
          <button
            type="button"
            disabled={isFirst}
            onClick={handleMoveEarlier}
            title="Move cell earlier"
            aria-label={`Move ${caption || 'cell'} earlier`}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 hover:text-[#D45A1A] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={isLast}
            onClick={handleMoveLater}
            title="Move cell later"
            aria-label={`Move ${caption || 'cell'} later`}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 hover:text-[#D45A1A] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {displayMode === 'symbol-text-above' && renderCaption()}
      {renderSymbol()}
      {displayMode === 'symbol-text-below' && renderCaption()}
      {displayMode === 'text-only' && renderCaption()}
    </div>
  );
};
