import React from 'react';
import { getCachedSparkSvg, type SymbolTheme } from '../components/common/SparkSymbol';

export type CompositeLayout = 'single' | 'badge-br' | 'badge-tr' | 'split-horizontal';

export type SymbolOverlay =
  | 'none'
  | 'negation'
  | 'question'
  | 'past'
  | 'future'
  | 'plural'
  | 'urgent'
  | 'more'
  | 'less'
  | 'pain';

export interface SymbolCompositeSpec {
  layout: CompositeLayout;
  secondarySrc?: string;
  secondaryLabel?: string;
  overlay?: SymbolOverlay;
}

export const COMPOSITE_LAYOUT_OPTIONS: {
  id: CompositeLayout;
  label: string;
  shortLabel: string;
}[] = [
  { id: 'single', label: 'Single Symbol', shortLabel: 'Single' },
  { id: 'badge-br', label: 'Bottom-Right Badge', shortLabel: 'Badge ↘' },
  { id: 'badge-tr', label: 'Top-Right Badge', shortLabel: 'Badge ↗' },
  { id: 'split-horizontal', label: 'Side-by-Side Compound', shortLabel: 'Split ◫' },
];

export const COMPOSITE_OVERLAY_OPTIONS: {
  id: SymbolOverlay;
  label: string;
  badge: string;
}[] = [
  { id: 'none', label: 'None', badge: '—' },
  { id: 'negation', label: 'Not / No', badge: '⊘' },
  { id: 'question', label: 'Question', badge: '?' },
  { id: 'past', label: 'Past', badge: '←' },
  { id: 'future', label: 'Future', badge: '→' },
  { id: 'plural', label: 'Plural', badge: '++' },
  { id: 'urgent', label: 'Urgent', badge: '!' },
  { id: 'more', label: 'More', badge: '+' },
  { id: 'less', label: 'Less', badge: '−' },
  { id: 'pain', label: 'Pain / Alert', badge: '⚡' },
];

export const COMPOSITE_QUALIFIER_PRESETS: {
  id: string;
  label: string;
  src: string;
}[] = [
  { id: 'none', label: 'None', src: '' },
  { id: 'help', label: 'Help', src: '/symbols/spark-core/help.svg' },
  { id: 'calm', label: 'Calm', src: '/symbols/spark-core/calm.svg' },
  { id: 'loud', label: 'Loud', src: '/symbols/spark-core/ear_defenders.webp' },
  { id: 'meds', label: 'Meds', src: '/symbols/spark-core/medicine.webp' },
  { id: 'stop', label: 'Stop', src: '/symbols/spark-core/stop.webp' },
  { id: 'time', label: 'Time', src: '/symbols/spark-core/time.svg' },
  { id: 'water', label: 'Water', src: '/symbols/spark-core/water.webp' },
  { id: 'home', label: 'Home', src: '/symbols/spark-core/home.svg' },
  { id: 'hospital', label: 'Hospital', src: '/symbols/spark-core/hospital.webp' },
  { id: 'choice', label: 'Choice', src: '/symbols/spark-core/choice.webp' },
];

export function normaliseSymbolAssetSrc(src: string, preserveLabelled = false): string {
  if (!src) return src;
  const decoded = src.startsWith('/') ? decodeURI(src) : src;
  if (
    !preserveLabelled &&
    /^\/symbols\/spark-core\/.+_labelled\.webp$/i.test(decoded) &&
    !/\/londis_labelled\.webp$/i.test(decoded)
  ) {
    return decoded.replace(/_labelled\.webp$/i, '.webp');
  }
  return decoded;
}

export function resolvePersonaAssetSrc(
  src: string,
  resolvePersonaSymbol: (slug: string) => string
): string {
  if (!src) return src;
  const decoded = normaliseSymbolAssetSrc(src);
  const sparkMatch = decoded.match(/^\/symbols\/spark-core\/([^/]+)\.(svg|webp)$/i);
  if (!sparkMatch) return decoded;
  const baseSlug = sparkMatch[1];
  const origExt = sparkMatch[2].toLowerCase();
  const resolvedSlug = resolvePersonaSymbol(baseSlug);
  return resolvedSlug !== baseSlug
    ? `/symbols/spark-core/${resolvedSlug}.svg`
    : `/symbols/spark-core/${baseSlug}.${origExt}`;
}

interface OverlayVisualConfig {
  text: string;
  bg: string;
  fg: string;
  border?: string;
}

function getOverlayBadgeConfig(
  overlay: Exclude<SymbolOverlay, 'none' | 'negation'>,
  highContrast: boolean,
  lowArousal: boolean
): OverlayVisualConfig {
  if (highContrast) {
    const hcText: Record<Exclude<SymbolOverlay, 'none' | 'negation'>, string> = {
      question: '?',
      past: '←',
      future: '→',
      plural: '++',
      urgent: '!',
      more: '+',
      less: '−',
      pain: '⚡',
    };
    return {
      text: hcText[overlay],
      bg: '#000000',
      fg: '#FFF04B',
      border: '1.5px solid #FFF04B',
    };
  }

  switch (overlay) {
    case 'question':
      return { text: '?', bg: lowArousal ? '#0369A1' : '#0284C7', fg: '#FFFFFF' };
    case 'past':
      return { text: '←', bg: '#334155', fg: '#FFFFFF' };
    case 'future':
      return { text: '→', bg: lowArousal ? '#4338CA' : '#4F46E5', fg: '#FFFFFF' };
    case 'plural':
      return { text: '++', bg: lowArousal ? '#B45309' : '#D97706', fg: '#FFFFFF' };
    case 'urgent':
      return { text: '!', bg: lowArousal ? '#991B1B' : '#DC2626', fg: '#FFFFFF' };
    case 'more':
      return { text: '+', bg: lowArousal ? '#065F46' : '#059669', fg: '#FFFFFF' };
    case 'less':
      return { text: '−', bg: '#475569', fg: '#FFFFFF' };
    case 'pain':
      return { text: '⚡', bg: lowArousal ? '#9A3412' : '#EA580C', fg: '#FFFFFF' };
  }
}

export function renderCompositeOverlaySvg(
  overlay: SymbolOverlay,
  options?: { highContrast?: boolean; lowArousal?: boolean; avoidTopRight?: boolean }
): React.ReactNode {
  if (overlay === 'none') return null;
  const highContrast = Boolean(options?.highContrast);
  const lowArousal = Boolean(options?.lowArousal);

  if (overlay === 'negation') {
    const stroke = highContrast ? '#000000' : lowArousal ? '#991B1B' : '#DC2626';
    const halo = highContrast ? '#FFF04B' : '#FFFFFF';
    return React.createElement(
      'svg',
      {
        viewBox: '0 0 100 100',
        className: 'pointer-events-none absolute inset-0 h-full w-full',
        'aria-hidden': 'true',
      },
      React.createElement('circle', {
        cx: '50',
        cy: '50',
        r: '42',
        fill: 'none',
        stroke: halo,
        strokeWidth: '11',
        opacity: '0.88',
      }),
      React.createElement('line', {
        x1: '16',
        y1: '84',
        x2: '84',
        y2: '16',
        stroke: halo,
        strokeWidth: '13',
        strokeLinecap: 'round',
        opacity: '0.88',
      }),
      React.createElement('circle', {
        cx: '50',
        cy: '50',
        r: '42',
        fill: 'none',
        stroke,
        strokeWidth: '6.5',
        opacity: '0.92',
      }),
      React.createElement('line', {
        x1: '16',
        y1: '84',
        x2: '84',
        y2: '16',
        stroke,
        strokeWidth: '8.5',
        strokeLinecap: 'round',
      })
    );
  }

  const cfg = getOverlayBadgeConfig(overlay, highContrast, lowArousal);
  const posClass = options?.avoidTopRight ? 'top-0 left-0' : 'top-0 right-0';
  return React.createElement(
    'span',
    {
      'aria-hidden': 'true',
      style: {
        backgroundColor: cfg.bg,
        color: cfg.fg,
        border: cfg.border || '1.5px solid #FFFFFF',
      },
      className: `pointer-events-none absolute ${posClass} z-10 inline-flex min-w-[18px] items-center justify-center rounded-md px-1 py-0.5 text-[10px] font-black leading-none shadow-xs`,
    },
    cfg.text
  );
}

export function renderCompositeOverlayPrintHtml(
  overlay: SymbolOverlay,
  options?: { highContrast?: boolean; lowArousal?: boolean; avoidTopRight?: boolean }
): string {
  if (overlay === 'none') return '';
  const highContrast = Boolean(options?.highContrast);
  const lowArousal = Boolean(options?.lowArousal);

  if (overlay === 'negation') {
    const stroke = highContrast ? '#000000' : lowArousal ? '#991B1B' : '#DC2626';
    const halo = highContrast ? '#FFF04B' : '#FFFFFF';
    return `<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;"><circle cx="50" cy="50" r="42" fill="none" stroke="${halo}" stroke-width="11" opacity="0.88"/><line x1="16" y1="84" x2="84" y2="16" stroke="${halo}" stroke-width="13" stroke-linecap="round" opacity="0.88"/><circle cx="50" cy="50" r="42" fill="none" stroke="${stroke}" stroke-width="6.5" opacity="0.92"/><line x1="16" y1="84" x2="84" y2="16" stroke="${stroke}" stroke-width="8.5" stroke-linecap="round"/></svg>`;
  }

  const cfg = getOverlayBadgeConfig(overlay, highContrast, lowArousal);
  const posStyle = options?.avoidTopRight ? 'top:0;left:0;' : 'top:0;right:0;';
  const borderStyle = cfg.border || '1.5px solid #FFFFFF';
  return `<span style="position:absolute;${posStyle}background:${cfg.bg};color:${cfg.fg};border:${borderStyle};font-size:10px;font-weight:900;border-radius:5px;padding:1px 4px;line-height:1.1;">${cfg.text}</span>`;
}

function renderSingleAssetPrintHtml(
  src: string,
  theme: SymbolTheme,
  absUrl: (src: string) => string
): string {
  const cleanSrc = normaliseSymbolAssetSrc(src);
  const legacyFilter =
    theme === 'high-contrast'
      ? 'filter:grayscale(100%) contrast(1.95);'
      : theme === 'mono'
        ? 'filter:grayscale(100%) contrast(1.25);'
        : '';
  const cached = getCachedSparkSvg(cleanSrc);
  if (cached) {
    return `<span class="spark-theme-${theme}" style="box-sizing:border-box;padding:3%;display:flex;width:100%;height:100%;align-items:center;justify-content:center;${legacyFilter}">${cached}</span>`;
  }
  return `<img src="${absUrl(cleanSrc)}" alt="" style="box-sizing:border-box;padding:3%;width:100%;height:100%;object-fit:contain;${legacyFilter}" />`;
}

export function renderCompositeSymbolPrintHtml(params: {
  primarySrc: string;
  secondarySrc?: string;
  layout?: CompositeLayout;
  overlay?: SymbolOverlay;
  theme?: SymbolTheme;
  lowArousal?: boolean;
  absUrl: (src: string) => string;
}): string {
  const {
    primarySrc,
    secondarySrc,
    layout = 'single',
    overlay = 'none',
    theme = 'color',
    lowArousal = false,
    absUrl,
  } = params;
  const highContrast = theme === 'high-contrast';
  const hasSecondary = Boolean(secondarySrc) && layout !== 'single';

  let compositionHtml = '';
  if (!hasSecondary) {
    compositionHtml = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">${renderSingleAssetPrintHtml(primarySrc, theme, absUrl)}</div>`;
  } else if (layout === 'split-horizontal') {
    const dividerColor = highContrast ? '#000000' : '#cbd5e1';
    compositionHtml = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:space-between;gap:3px;">
      <div style="flex:1;height:100%;display:flex;align-items:center;justify-content:center;">${renderSingleAssetPrintHtml(primarySrc, theme, absUrl)}</div>
      <span style="width:1.5px;height:66%;background:${dividerColor};flex-shrink:0;"></span>
      <div style="flex:1;height:100%;display:flex;align-items:center;justify-content:center;">${renderSingleAssetPrintHtml(secondarySrc!, theme, absUrl)}</div>
    </div>`;
  } else {
    const isTopRight = layout === 'badge-tr';
    const primaryPad = isTopRight ? 'padding:12% 12% 0 0;' : 'padding:0 12% 12% 0;';
    const badgePos = isTopRight ? 'top:0;right:0;' : 'bottom:0;right:0;';
    const badgeBg = highContrast ? '#FFF04B' : '#FFFFFF';
    const badgeBorder = highContrast ? '1.5px solid #000000' : '1.5px solid #94a3b8';
    compositionHtml = `<div style="position:relative;width:100%;height:100%;">
      <div style="width:100%;height:100%;box-sizing:border-box;${primaryPad}display:flex;align-items:center;justify-content:center;">${renderSingleAssetPrintHtml(primarySrc, theme, absUrl)}</div>
      <div style="position:absolute;${badgePos}width:44%;height:44%;border-radius:9999px;background:${badgeBg};border:${badgeBorder};padding:2px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;">${renderSingleAssetPrintHtml(secondarySrc!, theme, absUrl)}</div>
    </div>`;
  }

  const overlayHtml = renderCompositeOverlayPrintHtml(overlay, {
    highContrast,
    lowArousal,
    avoidTopRight: hasSecondary && layout === 'badge-tr',
  });

  return `<div style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;">${compositionHtml}${overlayHtml}</div>`;
}
