import React from 'react';
import { SparkSymbol, type SymbolTheme } from './SparkSymbol';
import { usePersona } from '../../context/PersonaContext';
import { useCalmState } from '../../context/CalmStateContext';
import {
  renderCompositeOverlaySvg,
  resolvePersonaAssetSrc,
  type CompositeLayout,
  type SymbolOverlay,
} from '../../utils/symbolComposite';

export interface SparkCompositeSymbolProps {
  primarySrc: string;
  alt: string;
  secondarySrc?: string;
  secondaryAlt?: string;
  layout?: CompositeLayout;
  overlay?: SymbolOverlay;
  tintColor?: string;
  theme?: SymbolTheme;
  lowArousalOverride?: boolean;
  className?: string;
}

export const SparkCompositeSymbol: React.FC<SparkCompositeSymbolProps> = ({
  primarySrc,
  alt,
  secondarySrc,
  secondaryAlt = '',
  layout = 'single',
  overlay = 'none',
  tintColor,
  theme = 'color',
  lowArousalOverride,
  className = 'h-full w-full',
}) => {
  const { resolvePersonaSymbol } = usePersona();
  const { lowArousal: contextLowArousal } = useCalmState();
  const lowArousal = lowArousalOverride ?? contextLowArousal;
  const highContrast = theme === 'high-contrast';

  const resolvedPrimary = resolvePersonaAssetSrc(primarySrc, resolvePersonaSymbol);
  const resolvedSecondary = secondarySrc
    ? resolvePersonaAssetSrc(secondarySrc, resolvePersonaSymbol)
    : undefined;
  const hasSecondary = Boolean(resolvedSecondary) && layout !== 'single';

  const ariaLabel = [
    alt,
    secondaryAlt && hasSecondary ? `with ${secondaryAlt}` : '',
    overlay !== 'none' ? `(${overlay})` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      role="img"
      aria-label={ariaLabel}
      className={`spark-composite-symbol relative inline-flex items-center justify-center select-none ${className}`}
    >
      {!hasSecondary ? (
        <SparkSymbol
          src={resolvedPrimary}
          alt=""
          theme={theme}
          className="h-full w-full"
        />
      ) : layout === 'split-horizontal' ? (
        <span className="grid h-full w-full grid-cols-[1fr_auto_1fr] items-center gap-0.5">
          <SparkSymbol
            src={resolvedPrimary}
            alt=""
            theme={theme}
            className="h-full w-full"
          />
          <span
            aria-hidden="true"
            className={`h-[66%] w-[1.5px] rounded-full ${
              highContrast ? 'bg-black' : 'bg-slate-300'
            }`}
          />
          <SparkSymbol
            src={resolvedSecondary!}
            alt=""
            theme={theme}
            className="h-full w-full"
          />
        </span>
      ) : (
        <span className="relative h-full w-full">
          <span
            className={`flex h-full w-full items-center justify-center ${
              layout === 'badge-tr' ? 'pt-[12%] pr-[12%]' : 'pr-[12%] pb-[12%]'
            }`}
          >
            <SparkSymbol
              src={resolvedPrimary}
              alt=""
              theme={theme}
              className="h-full w-full"
            />
          </span>
          <span
            aria-hidden="true"
            className={`absolute ${
              layout === 'badge-tr' ? 'top-0 right-0' : 'right-0 bottom-0'
            } flex h-[44%] w-[44%] min-h-[18px] min-w-[18px] items-center justify-center rounded-full border p-0.5 shadow-2xs ${
              highContrast
                ? 'border-black bg-[#FFF04B]'
                : 'border-slate-300 bg-white'
            }`}
          >
            <SparkSymbol
              src={resolvedSecondary!}
              alt=""
              theme={theme}
              className="h-full w-full"
            />
          </span>
        </span>
      )}

      {tintColor && !highContrast && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: tintColor }}
          className="pointer-events-none absolute inset-0 rounded-xl mix-blend-multiply opacity-35"
        />
      )}

      {renderCompositeOverlaySvg(overlay, {
        highContrast,
        lowArousal,
        avoidTopRight: hasSecondary && layout === 'badge-tr',
      })}
    </span>
  );
};
