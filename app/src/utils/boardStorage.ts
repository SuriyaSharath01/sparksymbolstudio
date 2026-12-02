import { CORE_CARDS, type CoreCardId } from '../data/core-cards';
import type { QuickCard } from '../data/studio-presets';

const STORAGE_KEY = 'spark_saved_boards';
const DRAFT_STORAGE_KEY = 'spark_current_draft';

export interface SavedBoard {
  id: string;
  title: string;
  updatedAt: string;
  cards: QuickCard[];
  pinned?: boolean;
}

export interface CurrentBoardDraft {
  title: string;
  updatedAt: string;
  cards: QuickCard[];
}

interface SharedBoardCard {
  symbolId: string;
  label: string;
  imagePath: string;
}

interface SharedBoardPayload {
  title: string;
  cards: SharedBoardCard[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCoreCardId(value: unknown): value is CoreCardId {
  return typeof value === 'string' && Object.hasOwn(CORE_CARDS, value);
}

function isShareableImagePath(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    (value === '' ||
      (value.startsWith('/') && !value.startsWith('//')) ||
      /^https:\/\//i.test(value))
  );
}

function isSharedBoardCard(value: unknown): value is SharedBoardCard {
  return (
    isRecord(value) &&
    typeof value.symbolId === 'string' &&
    value.symbolId.trim() !== '' &&
    typeof value.label === 'string' &&
    isShareableImagePath(value.imagePath)
  );
}

function encodeBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64Url(value: string): string {
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error('The shared board link is invalid.');
  }
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = window.atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function encodeBoardShare(title: string, cards: QuickCard[]): string {
  const payload: SharedBoardPayload = {
    title,
    cards: cards.map((card) => {
      if (!isShareableImagePath(card.imageSrc)) {
        throw new Error('A board image cannot be included in a share link.');
      }
      return {
        symbolId: card.coreCardId || card.id,
        label: card.title,
        imagePath: card.imageSrc,
      };
    }),
  };
  return encodeBase64Url(JSON.stringify(payload));
}

export function decodeBoardShare(encoded: string): { title: string; cards: QuickCard[] } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(decodeBase64Url(encoded));
  } catch {
    throw new Error('The shared board link could not be decoded.');
  }

  if (!isRecord(parsed) || typeof parsed.title !== 'string' || !Array.isArray(parsed.cards)) {
    throw new Error('The shared board link has an invalid format.');
  }
  const sharedCards = parsed.cards.filter(isSharedBoardCard);
  if (sharedCards.length !== parsed.cards.length) {
    throw new Error('The shared board link has an invalid format.');
  }

  return {
    title: parsed.title,
    cards: sharedCards.map((card, index) => {
      const coreCardId = isCoreCardId(card.symbolId)
        ? card.symbolId
        : undefined;
      return {
        id: `${card.symbolId}-${index}`,
        title: card.label,
        actionText: card.label,
        keywords: [],
        imageSrc: card.imagePath,
        ...(coreCardId ? { coreCardId } : {}),
      };
    }),
  };
}

function isQuickCard(value: unknown): value is QuickCard {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.actionText === 'string' &&
    typeof value.imageSrc === 'string' &&
    Array.isArray(value.keywords) &&
    value.keywords.every((keyword) => typeof keyword === 'string') &&
    (value.coreCardId === undefined || isCoreCardId(value.coreCardId)) &&
    (value.waitSeconds === undefined || typeof value.waitSeconds === 'number')
  );
}

function isSavedBoard(value: unknown): value is SavedBoard {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.updatedAt === 'string' &&
    !Number.isNaN(Date.parse(value.updatedAt)) &&
    Array.isArray(value.cards) &&
    value.cards.every(isQuickCard) &&
    (value.pinned === undefined || typeof value.pinned === 'boolean')
  );
}

function copyCards(cards: QuickCard[]): QuickCard[] {
  return cards.map((card) => ({ ...card, keywords: [...card.keywords] }));
}

function readBoards(): SavedBoard[] {
  if (typeof window === 'undefined') {
    throw new Error('Saved boards are only available in a browser.');
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Saved boards data is invalid and could not be read.');
  }

  if (!Array.isArray(parsed) || !parsed.every(isSavedBoard)) {
    throw new Error('Saved boards data has an invalid format.');
  }

  return parsed.sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)
  );
}

function writeBoards(boards: SavedBoard[]): void {
  if (typeof window === 'undefined') {
    throw new Error('Saved boards are only available in a browser.');
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
}

function createBoardId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `saved-board-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function saveBoard(title: string, cards: QuickCard[]): SavedBoard {
  const board: SavedBoard = {
    id: createBoardId(),
    title: title.trim() || 'Untitled Board',
    updatedAt: new Date().toISOString(),
    cards: copyCards(cards),
    pinned: false,
  };
  writeBoards([board, ...readBoards()]);
  return board;
}

export function listSavedBoards(): SavedBoard[] {
  return readBoards();
}

export function loadSavedBoard(id: string): SavedBoard {
  const board = readBoards().find((savedBoard) => savedBoard.id === id);
  if (!board) throw new Error('That saved board could not be found.');
  return {
    ...board,
    cards: copyCards(board.cards),
  };
}

export function deleteSavedBoard(id: string): SavedBoard[] {
  const boards = readBoards();
  const remaining = boards.filter((board) => board.id !== id);
  writeBoards(remaining);
  return remaining;
}

export function toggleSavedBoardPin(id: string): SavedBoard[] {
  const boards = readBoards();
  if (!boards.some((board) => board.id === id)) {
    throw new Error('That saved board could not be found.');
  }
  const updated = boards.map((board) =>
    board.id === id ? { ...board, pinned: !board.pinned } : board
  );
  writeBoards(updated);
  return updated;
}

export function saveCurrentDraft(title: string, cards: QuickCard[]): void {
  if (typeof window === 'undefined') {
    throw new Error('Drafts are only available in a browser.');
  }
  const draft: CurrentBoardDraft = {
    title,
    updatedAt: new Date().toISOString(),
    cards: copyCards(cards),
  };
  window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
}

export function loadCurrentDraft(): CurrentBoardDraft | null {
  if (typeof window === 'undefined') {
    throw new Error('Drafts are only available in a browser.');
  }
  const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
  if (!raw) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Current draft data is invalid and could not be read.');
  }
  if (
    !isRecord(parsed) ||
    typeof parsed.title !== 'string' ||
    typeof parsed.updatedAt !== 'string' ||
    Number.isNaN(Date.parse(parsed.updatedAt)) ||
    !Array.isArray(parsed.cards) ||
    !parsed.cards.every(isQuickCard)
  ) {
    throw new Error('Current draft data has an invalid format.');
  }

  return {
    title: parsed.title,
    updatedAt: parsed.updatedAt,
    cards: copyCards(parsed.cards),
  };
}

export function deleteCurrentDraft(): void {
  if (typeof window === 'undefined') {
    throw new Error('Drafts are only available in a browser.');
  }
  window.localStorage.removeItem(DRAFT_STORAGE_KEY);
}

export function draftMatchesSavedBoard(
  draft: CurrentBoardDraft,
  board: SavedBoard
): boolean {
  return (
    draft.title === board.title &&
    draft.cards.length === board.cards.length &&
    draft.cards.every((card, index) => {
      const saved = board.cards[index];
      return (
        card.id === saved.id &&
        card.title === saved.title &&
        card.actionText === saved.actionText &&
        card.imageSrc === saved.imageSrc &&
        card.coreCardId === saved.coreCardId &&
        card.waitSeconds === saved.waitSeconds &&
        card.keywords.length === saved.keywords.length &&
        card.keywords.every((keyword, keywordIndex) => keyword === saved.keywords[keywordIndex])
      );
    })
  );
}
