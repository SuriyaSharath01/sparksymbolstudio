import type { CoreCardId } from '../data/core-cards';
import type { CellCompositeConfig } from '../types/studio';

export interface ObfExportTileInput {
  id: string;
  label: string;
  vocalization?: string;
  imageSrc?: string;
  coreCardId?: CoreCardId;
  composite?: CellCompositeConfig;
}

export interface OpenBoardDocument {
  format: 'open-board-0.1';
  id: string;
  locale: 'en-GB';
  name: string;
  description_html: string;
  default_layout: {
    enlarge_to_fit: boolean;
    author_id?: string;
    columns: number;
    rows: number;
    order: (string | null)[][];
  };
  buttons: {
    id: string;
    label: string;
    vocalization?: string;
    image_id?: string;
    action?: string;
    spark_composite?: CellCompositeConfig;
  }[];
  images: {
    id: string;
    width: number;
    height: number;
    content_type: string;
    url?: string;
    data_url?: string;
  }[];
  license: {
    type: string;
    copyright_notice_url?: string;
  };
}

function isUsableImageSrc(src?: string): src is string {
  if (!src) return false;
  const trimmed = src.trim();
  if (!trimmed || trimmed.startsWith('lucide:')) return false;
  return trimmed.startsWith('/') || trimmed.startsWith('data:');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function detectImageContentType(src: string): string {
  if (src.startsWith('data:')) {
    const match = src.match(/^data:([a-zA-Z0-9/+.-]+)[;,]/);
    if (match?.[1]) return match[1].toLowerCase();
    return 'image/png';
  }
  if (src.toLowerCase().endsWith('.svg')) return 'image/svg+xml';
  if (src.toLowerCase().endsWith('.jpg') || src.toLowerCase().endsWith('.jpeg')) return 'image/jpeg';
  if (src.toLowerCase().endsWith('.webp')) return 'image/webp';
  return 'image/png';
}

export function buildOpenBoardJson(
  title: string,
  description: string,
  tiles: ObfExportTileInput[]
): OpenBoardDocument {
  const safeTiles = tiles.length > 0 ? tiles : [];
  const columns = Math.min(4, Math.max(1, safeTiles.length || 1));
  const rows = Math.max(1, Math.ceil(safeTiles.length / columns));

  const buttons: OpenBoardDocument['buttons'] = [];
  const images: OpenBoardDocument['images'] = [];
  const order: (string | null)[][] = [];

  let cursor = 0;
  for (let r = 0; r < rows; r += 1) {
    const rowIds: (string | null)[] = [];
    for (let c = 0; c < columns; c += 1) {
      const tile = safeTiles[cursor];
      cursor += 1;
      if (!tile) {
        rowIds.push(null);
        continue;
      }

      const buttonId = `btn_${r}_${c}_${tile.id}`;
      rowIds.push(buttonId);

      let imageId: string | undefined;
      if (isUsableImageSrc(tile.imageSrc)) {
        imageId = `img_${r}_${c}_${tile.id}`;
        const isDataUrl = tile.imageSrc.startsWith('data:');
        images.push({
          id: imageId,
          width: 256,
          height: 256,
          content_type: detectImageContentType(tile.imageSrc),
          ...(isDataUrl ? { data_url: tile.imageSrc } : { url: tile.imageSrc }),
        });
      }

      buttons.push({
        id: buttonId,
        label: tile.label,
        vocalization: tile.vocalization || tile.label,
        ...(imageId ? { image_id: imageId } : {}),
        ...(tile.composite ? { spark_composite: { ...tile.composite } } : {}),
      });
    }
    order.push(rowIds);
  }

  return {
    format: 'open-board-0.1',
    id: `spark_${Date.now()}`,
    locale: 'en-GB',
    name: title || 'Spark Support Board',
    description_html: `<p>${escapeHtml(description)}</p>`,
    default_layout: {
      enlarge_to_fit: true,
      columns,
      rows,
      order,
    },
    buttons,
    images,
    license: {
      type: 'CC BY-SA 4.0',
    },
  };
}

export function downloadOpenBoardFile(
  title: string,
  description: string,
  tiles: ObfExportTileInput[]
): void {
  const doc = buildOpenBoardJson(title, description, tiles);
  const blob = new Blob([JSON.stringify(doc, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const slug =
    (title || 'spark-board')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'spark-board';
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug}.obf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface ParsedOpenBoardResult {
  title: string;
  tiles: ObfExportTileInput[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCellCompositeConfig(value: unknown): value is CellCompositeConfig {
  if (!isRecord(value)) return false;
  const config = value;
  return (
    typeof config.layout === 'string' &&
    ['single', 'badge-br', 'badge-tr', 'split-horizontal'].includes(config.layout) &&
    (config.secondarySrc === undefined || typeof config.secondarySrc === 'string') &&
    (config.secondaryLabel === undefined || typeof config.secondaryLabel === 'string') &&
    (config.overlay === undefined ||
      (typeof config.overlay === 'string' &&
        ['none', 'negation', 'question', 'past', 'future', 'plural', 'urgent', 'more', 'less', 'pain'].includes(config.overlay)))
  );
}

export async function parseOpenBoardFile(file: File): Promise<ParsedOpenBoardResult> {
  const text = await file.text();
  const data = JSON.parse(text) as {
    name?: string;
    default_layout?: {
      order?: (string | null)[][];
    };
    buttons?: {
      id: string;
      label?: string;
      vocalization?: string;
      image_id?: string;
      spark_composite?: unknown;
    }[];
    images?: {
      id: string;
      url?: string;
      data_url?: string;
    }[];
  };

  const imageMap = new Map<string, string>();
  for (const img of data.images || []) {
    const candidate = img.data_url || img.url || '';
    if (isUsableImageSrc(candidate)) {
      imageMap.set(img.id, candidate);
    }
  }

  const rawButtons = Array.isArray(data.buttons) ? data.buttons : [];
  const byId = new Map(rawButtons.map((b) => [b.id, b]));
  const orderedIds: string[] = [];

  if (Array.isArray(data.default_layout?.order)) {
    for (const row of data.default_layout.order) {
      if (!Array.isArray(row)) continue;
      for (const cellId of row) {
        if (cellId && byId.has(cellId) && !orderedIds.includes(cellId)) {
          orderedIds.push(cellId);
        }
      }
    }
  }

  for (const btn of rawButtons) {
    if (!orderedIds.includes(btn.id)) {
      orderedIds.push(btn.id);
    }
  }

  const orderedButtons = orderedIds.map((id) => byId.get(id)!).filter(Boolean);
  const tiles: ObfExportTileInput[] = orderedButtons.map((btn, idx) => {
    const label = (btn.label || btn.vocalization || `Item ${idx + 1}`).trim();
    const resolvedSrc = btn.image_id ? imageMap.get(btn.image_id) : undefined;
    return {
      id: btn.id || `obf_btn_${idx}_${Date.now()}`,
      label,
      vocalization: (btn.vocalization || label).trim(),
      imageSrc: resolvedSrc,
      ...(isCellCompositeConfig(btn.spark_composite)
        ? { composite: { ...btn.spark_composite } }
        : {}),
    };
  });

  const fallbackTitle = file.name.replace(/\.(obf|json)$/i, '').replace(/[-_]+/g, ' ').trim();
  return {
    title: (data.name || fallbackTitle || 'Imported OBF Board').trim(),
    tiles,
  };
}
