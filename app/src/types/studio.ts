export type CellDisplayMode =
  | 'symbol-text-below'
  | 'symbol-text-above'
  | 'symbol-only'
  | 'text-only';

export type CellBorderStyle = 'solid' | 'dashed' | 'dotted';

export interface CellStyle {
  borderColor: string;
  borderWidth: number;
  borderStyle: CellBorderStyle;
  borderRadius: number;
  backgroundColor: string;
}

export type CellCompositeLayout = 'single' | 'badge-br' | 'badge-tr' | 'split-horizontal';

export type CellSymbolOverlay =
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

export interface CellCompositeConfig {
  layout: CellCompositeLayout;
  secondarySrc?: string;
  secondaryLabel?: string;
  overlay?: CellSymbolOverlay;
}

export interface StudioCell {
  id: string;
  symbolId: string;
  symbolSrc: string;
  caption: string;
  displayMode: CellDisplayMode;
  negated?: boolean;
  symbolTintColor?: string;
  composite?: CellCompositeConfig;
  style: CellStyle;
}

export interface StudioPage {
  id: string;
  title: string;
  orientation: 'portrait' | 'landscape';
  background: string;
  columns: 2 | 3 | 4 | 5;
  gapPx: number;
  templateBadge?: string;
  cells: StudioCell[];
}
