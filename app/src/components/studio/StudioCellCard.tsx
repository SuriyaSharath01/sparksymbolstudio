import React from 'react';
import type { StudioCell } from '../../types/studio';
import { SparkCompositeSymbol } from '../common/SparkCompositeSymbol';
import type { SymbolOverlay } from '../../utils/symbolComposite';

interface Props {
  cell: StudioCell;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onCaptionChange: (id: string, caption: string) => void;
}

export const StudioCellCard: React.FC<Props> = ({
  cell,
  isSelected,
  onSelect,
  onCaptionChange,
}) => {
  const { displayMode, symbolSrc, caption, style } = cell;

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
      {displayMode === 'symbol-text-above' && renderCaption()}
      {renderSymbol()}
      {displayMode === 'symbol-text-below' && renderCaption()}
      {displayMode === 'text-only' && renderCaption()}
    </div>
  );
};
