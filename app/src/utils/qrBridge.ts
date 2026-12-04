import QRCode from 'qrcode';
import type { SymbolTheme } from '../components/common/SparkSymbol';
import type { CompositeLayout, SymbolOverlay } from './symbolComposite';

export interface QrBridgeCard {
  w: string; // Word / phrase label
  s?: string; // Compact symbol path (e.g. "spark_cup_of_tea" or "healthicons/places/hospital")
  secondarySrc?: string;
  secondaryLabel?: string;
  layout?: CompositeLayout;
  overlay?: SymbolOverlay;
}

export interface QrBridgePayload {
  t: string; // Title
  sub?: string; // Subtitle
  th?: SymbolTheme; // Visual theme
  l: string[]; // Full sentences
  c: QrBridgeCard[]; // Key tap-to-speak cards
}

export function compactSymbolPath(svgPath?: string | null): string | undefined {
  if (!svgPath) return undefined;
  if (svgPath.startsWith('/symbols/') && svgPath.endsWith('.svg')) {
    return svgPath.slice('/symbols/'.length, -'.svg'.length);
  }
  return svgPath;
}

export function expandSymbolPath(compact?: string): string | undefined {
  if (!compact) return undefined;
  if (compact.startsWith('/') || compact.startsWith('http://') || compact.startsWith('https://')) {
    return compact;
  }
  return `/symbols/${compact}.svg`;
}

function encodeBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildKioskQrUrl(payload: QrBridgePayload, origin?: string): string {
  const safePayload: QrBridgePayload = {
    t: (payload.t || 'Spark Sheet').slice(0, 48),
    sub: payload.sub ? payload.sub.slice(0, 64) : undefined,
    th: payload.th && payload.th !== 'color' ? payload.th : undefined,
    l: (payload.l || []).slice(0, 4).map((line) => line.slice(0, 95)),
    c: (payload.c || []).slice(0, 8).map((item) => ({
      w: item.w.slice(0, 22),
      s: compactSymbolPath(item.s),
      secondarySrc: compactSymbolPath(item.secondarySrc),
      secondaryLabel: item.secondaryLabel?.slice(0, 22),
      layout: item.layout,
      overlay: item.overlay,
    })),
  };

  const baseOrigin =
    origin ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://spark-symbol-studio.vercel.app');
  const encoded = encodeBase64Url(JSON.stringify(safePayload));
  return `${baseOrigin}/kiosk#v1=${encoded}`;
}

export function openKioskQrBridge(payload: QrBridgePayload): Window | null {
  if (typeof window === 'undefined') return null;
  return window.open(buildKioskQrUrl(payload), '_blank', 'noopener,noreferrer');
}

export function decodeKioskPayloadFromHash(hash: string): QrBridgePayload | null {
  if (!hash) return null;
  const match = hash.match(/v1=([A-Za-z0-9_-]+)/);
  if (!match) return null;
  try {
    const jsonStr = decodeBase64Url(match[1]);
    const parsed = JSON.parse(jsonStr) as QrBridgePayload;
    if (!parsed || typeof parsed.t !== 'string') return null;
    return {
      t: parsed.t,
      sub: typeof parsed.sub === 'string' ? parsed.sub : undefined,
      th: parsed.th === 'high-contrast' || parsed.th === 'mono' ? parsed.th : 'color',
      l: Array.isArray(parsed.l) ? parsed.l.filter((x) => typeof x === 'string') : [],
      c: Array.isArray(parsed.c)
        ? parsed.c
            .filter((x) => x && typeof x.w === 'string')
            .map((x) => {
              const layout =
                x.layout === 'badge-br' ||
                x.layout === 'badge-tr' ||
                x.layout === 'split-horizontal'
                  ? x.layout
                  : 'single';
              const overlay: SymbolOverlay =
                x.overlay === 'none' ||
                x.overlay === 'negation' ||
                x.overlay === 'question' ||
                x.overlay === 'past' ||
                x.overlay === 'future' ||
                x.overlay === 'plural' ||
                x.overlay === 'urgent' ||
                x.overlay === 'more' ||
                x.overlay === 'less' ||
                x.overlay === 'pain'
                  ? x.overlay
                  : 'none';
              return {
                w: x.w,
                s: expandSymbolPath(x.s),
                secondarySrc: expandSymbolPath(x.secondarySrc),
                secondaryLabel:
                  typeof x.secondaryLabel === 'string' ? x.secondaryLabel : undefined,
                layout,
                overlay,
              };
            })
        : [],
    };
  } catch {
    return null;
  }
}

export async function generateQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: 'L',
    margin: 2,
    width: 320,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });
}
