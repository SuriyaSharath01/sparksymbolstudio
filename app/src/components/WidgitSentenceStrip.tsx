import { SymbolPointPopover, findSymbolMatches, type PointPopoverSymbol } from "./studio/SymbolPointPopover";
import React, { useEffect, useRef, useState } from "react";
import { usePersona } from "../context/PersonaContext";
import { Volume2, Delete, RotateCcw, CaseSensitive, Sparkles, Palette, Plus, Mic, Pencil, X } from "lucide-react";
import type { CellCompositeConfig } from "../types/studio";
import { SparkCompositeSymbol } from "./common/SparkCompositeSymbol";
import { SparkSymbol, type SymbolTheme } from "./common/SparkSymbol";
import { resolvePersonaAssetSrc } from "../utils/symbolComposite";

export interface StripSymbolItem {
  id: string;
  label: string;
  imageSrc: string;
  imageAlt?: string;
  composite?: CellCompositeConfig;
}

interface WidgitSentenceStripProps {
  items: StripSymbolItem[];
  onRemoveLast: () => void;
  onRemoveAt?: (index: number) => void;
  onClearAll: () => void;
  onAddSymbol?: (symbol: PointPopoverSymbol) => void;
  title?: string;
  symbols?: PointPopoverSymbol[];
  onSwapSymbol?: (index: number, symbol: PointPopoverSymbol) => void;
  onSendToBoard?: (tiles: StripSymbolItem[]) => void;
  symbolTheme?: SymbolTheme;
}

interface SpeechRecognitionResultLike {
  readonly length: number;
  readonly [index: number]: { readonly transcript: string };
}

interface SpeechRecognitionResultEvent extends Event {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

interface SpeechRecognitionWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | undefined {
  if (typeof window === "undefined") return undefined;
  const speechWindow = window as SpeechRecognitionWindow;
  return speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
}

type FitzgeraldCategory = "person" | "verb" | "noun" | "descriptor" | "social";

const PRONOUN_OR_PERSON = new Set(["i", "me", "my", "you", "your", "he", "him", "she", "her", "we", "us", "they", "them", "mum", "dad", "staff", "carer", "doctor", "nurse"]);
const COMMON_VERBS = new Set(["want", "need", "go", "stop", "eat", "drink", "help", "like", "look", "see", "wash", "sleep", "walk", "sit", "give", "take", "open", "close", "play", "listen", "wait", "feel"]);
const DESCRIPTORS = new Set(["happy", "sad", "tired", "hungry", "thirsty", "hot", "cold", "good", "bad", "big", "small", "quiet", "loud", "more", "finished", "hurt", "pain"]);
const ABSTRACT_STRIP_WORDS = new Set(["a", "an", "the", "to", "of", "in", "on", "at", "for", "with", "is", "are", "was", "were", "by", "from"]);
const SOCIAL_WORDS = new Set(["please", "thank", "thanks", "hello", "hi", "bye", "goodbye", "yes", "no", "what", "where", "when", "who", "why", "how"]);

function formatCleanSymbolLabel(rawLabel: string): string {
  const cleanedRaw = rawLabel.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  const commaParts = cleanedRaw.split(",").map((p) => p.trim()).filter(Boolean);
  if (commaParts.length >= 2) {
    const [head, tail] = commaParts;
    if (/^to$/i.test(tail)) {
      return `${tail} ${head}`.trim();
    }
    const goMatch = tail.match(/^go\s+to\s+(?:the\s+)?(.+)$/i);
    if (goMatch) {
      return `Go to ${goMatch[1]}`.trim();
    }
    return `${tail} ${head}`.trim();
  }
  return cleanedRaw;
}

function classifyFitzgerald(label: string): FitzgeraldCategory {
  const primary = label.toLowerCase().trim().split(/[^a-z]+/)[0] || "";
  if (PRONOUN_OR_PERSON.has(primary)) return "person";
  if (COMMON_VERBS.has(primary) || label.toLowerCase().includes(", to")) return "verb";
  if (DESCRIPTORS.has(primary)) return "descriptor";
  if (SOCIAL_WORDS.has(primary)) return "social";
  return "noun";
}

function getFitzgeraldBorderClass(label: string, enabled: boolean): string {
  if (!enabled) return "border-slate-800 bg-white";
  const cat = classifyFitzgerald(label);
  switch (cat) {
    case "person": return "border-amber-400 bg-amber-50/40";
    case "verb": return "border-emerald-600 bg-emerald-50/40";
    case "descriptor": return "border-sky-600 bg-sky-50/40";
    case "social": return "border-rose-500 bg-rose-50/40";
    default: return "border-orange-600 bg-orange-50/30";
  }
}

export const WidgitSentenceStrip: React.FC<WidgitSentenceStripProps> = ({
  items,
  onRemoveLast,
  onRemoveAt,
  onAddSymbol,
  symbols = [],
  onSwapSymbol,
  onSendToBoard,
  symbolTheme = "color",
  onClearAll,
  title = "Communication Sentence Strip",
}) => {
  const { resolvePersonaSymbol } = usePersona();
  const resolveStripSrc = (src: string) =>
    resolvePersonaAssetSrc(src, resolvePersonaSymbol);
  const [isUppercase, setIsUppercase] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [fitzgeraldEnabled, setFitzgeraldEnabled] = useState(true);
  const [phraseInput, setPhraseInput] = useState("");
  const [hideAbstractWords, setHideAbstractWords] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [customLabels, setCustomLabels] = useState<Record<string, string>>({});
  const [editingStripKey, setEditingStripKey] = useState<string | null>(null);
  const [editingStripText, setEditingStripText] = useState("");
  const [editingLiveKey, setEditingLiveKey] = useState<string | null>(null);
  const [editingLiveText, setEditingLiveText] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechRecognitionConstructor = getSpeechRecognitionConstructor();

  useEffect(() => {
    return () => {
      const recognition = recognitionRef.current;
      if (!recognition) return;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.stop();
      recognitionRef.current = null;
    };
  }, []);

  const formatWord = (raw: string) => {
    const clean = formatCleanSymbolLabel(raw);
    return isUppercase ? clean.toUpperCase() : clean;
  };

  const processPhrase = (phrase: string, clearInput = true) => {
    if (!onAddSymbol || !symbols.length) return;
    const raw = phrase.trim().toLowerCase();
    if (!raw) return;

    const SKIP_TOKENS = new Set([
      "a", "an", "the", "and", "or", "to", "of", "in", "on",
      "at", "for", "with", "is", "are", "was", "were", "by", "from",
    ]);
    const KNOWN_PHRASES = ["wash hands", "cup of tea", "go home", "quiet break"];

    const findBest = (token: string) => {
      const matches = findSymbolMatches(token, symbols, 10);
      const sparkOnly = matches.filter((m) => m.svgPath.includes("/symbols/spark-core/"));
      const pick = (pool: PointPopoverSymbol[]) =>
        pool.find((m) => m.label.toLowerCase() === token) ||
        pool.find((m) => m.label.toLowerCase().startsWith(token)) ||
        pool.find((m) =>
          m.label.toLowerCase().split(/[\s,/-]+/).includes(token),
        ) ||
        pool[0];
      return pick(sparkOnly) || pick(matches);
    };

    const tokens: string[] = [];
    let cursor = 0;
    while (cursor < raw.length) {
      if (/\s/.test(raw[cursor])) {
        cursor += 1;
        continue;
      }
      const matchedPhrase = KNOWN_PHRASES.find(
        (p) => raw.startsWith(p, cursor) && Boolean(findBest(p)),
      );
      if (matchedPhrase) {
        tokens.push(matchedPhrase);
        cursor += matchedPhrase.length;
        continue;
      }
      let nextSpace = cursor;
      while (nextSpace < raw.length && !/\s/.test(raw[nextSpace])) {
        nextSpace += 1;
      }
      const word = raw.slice(cursor, nextSpace).replace(/[^a-z0-9'-]/g, "");
      if (word && !SKIP_TOKENS.has(word)) {
        tokens.push(word);
      }
      cursor = nextSpace;
    }

    const resolved = tokens
      .map((t) => findBest(t))
      .filter((sym): sym is PointPopoverSymbol => Boolean(sym));

    resolved.forEach((sym, i) => {
      if (i === 0) {
        onAddSymbol(sym);
      } else {
        window.setTimeout(() => onAddSymbol(sym), i * 20);
      }
    });
    if (clearInput) setPhraseInput("");
  };

  const SKIP_LIVE_TOKENS = new Set([
    "a", "an", "the", "and", "or", "to", "of", "in", "on",
    "at", "for", "with", "is", "are", "was", "were", "by", "from",
  ]);

  const handleRemoveLiveWord = (rawWord: string) => {
    const words = phraseInput.split(/\s+/).filter(Boolean);
    const targetLower = rawWord.toLowerCase();
    const idx = words.findIndex((w) => w.replace(/[^a-z0-9'-]/gi, "").toLowerCase() === targetLower);
    if (idx !== -1) {
      words.splice(idx, 1);
      setPhraseInput(words.join(" "));
    }
  };

  const handleApplyLiveWordEdit = (rawWord: string, nextWord: string) => {
    const cleaned = nextWord.trim();
    const words = phraseInput.split(/\s+/).filter(Boolean);
    const targetLower = rawWord.toLowerCase();
    const idx = words.findIndex((w) => w.replace(/[^a-z0-9'-]/gi, "").toLowerCase() === targetLower);
    if (idx !== -1) {
      if (!cleaned) {
        words.splice(idx, 1);
      } else {
        words[idx] = cleaned;
      }
      setPhraseInput(words.join(" "));
    }
    setEditingLiveKey(null);
    setEditingLiveText("");
  };

  const handleStartStripEdit = (tileKey: string, currentDisplay: string) => {
    setEditingStripKey(tileKey);
    setEditingStripText(currentDisplay);
  };

  const handleSaveStripEdit = (tileKey: string, idx: number) => {
    const trimmed = editingStripText.trim();
    setCustomLabels((prev) => {
      const next = { ...prev };
      if (!trimmed) {
        delete next[tileKey];
      } else {
        next[tileKey] = trimmed;
      }
      return next;
    });
    if (!trimmed && onRemoveAt) {
      onRemoveAt(idx);
    }
    setEditingStripKey(null);
    setEditingStripText("");
  };

  const liveDraftSymbols: (StripSymbolItem & { rawWord: string })[] = (() => {
    const trimmed = phraseInput.trim().toLowerCase();
    if (!trimmed || !symbols.length) return [];
    const rawTokens = trimmed
      .split(/\s+/)
      .map((t) => t.replace(/[^a-z0-9'-]/g, ""))
      .filter((t) => t && !SKIP_LIVE_TOKENS.has(t));
    return rawTokens.map((tok, idx) => {
      const matches = findSymbolMatches(tok, symbols, 8);
      const sparkOnly = matches.filter((m) => m.svgPath.includes("/symbols/spark-core/"));
      const pool = sparkOnly.length > 0 ? sparkOnly : matches;
      const picked =
        pool.find((m) => m.label.toLowerCase() === tok) ||
        pool.find((m) => m.label.toLowerCase().startsWith(tok)) ||
        pool.find((m) => m.label.toLowerCase().split(/[\s,/-]+/).includes(tok)) ||
        pool[0];
      return {
        id: `live-${tok}-${idx}`,
        rawWord: tok,
        label: picked ? picked.label : tok,
        imageSrc: picked ? picked.svgPath : "",
        imageAlt: picked ? picked.label : tok,
      };
    });
  })();

  const handlePhraseInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhraseInput(e.target.value);
  };

  const handlePhraseInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && phraseInput === "" && items.length > 0) {
      onRemoveLast();
    }
  };

  const handlePhraseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processPhrase(phraseInput);
  };

  const handleVoiceCapture = () => {
    if (!speechRecognitionConstructor || isListening) return;
    const recognition = new speechRecognitionConstructor();
    recognition.lang = "en-GB";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const result =
        event.results[event.resultIndex] || event.results[event.results.length - 1];
      const transcript = result?.[0]?.transcript.trim();
      if (!transcript) {
        setVoiceError("No speech was recognized. Try again or type a phrase.");
        return;
      }
      setVoiceError("");
      setPhraseInput(transcript);
      processPhrase(transcript, false);
    };
    recognition.onerror = () => {
      setVoiceError("Voice capture stopped. Try again or type a phrase.");
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    setVoiceError("");
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setVoiceError("Voice capture could not start. Try typing a phrase.");
    }
  };

  const handleReadAloud = () => {
    if (!items.length || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const sentence = items.map((item) => formatCleanSymbolLabel(item.label)).join(" ");
    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.lang = "en-GB";
    utterance.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const ukVoice =
      voices.find((v) => v.lang === "en-GB" && v.name.includes("Natural")) ||
      voices.find((v) => v.lang === "en-GB") ||
      voices.find((v) => v.lang.startsWith("en"));
    if (ukVoice) utterance.voice = ukVoice;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section aria-label={title} className="rounded-xl border-2 border-slate-900 bg-white p-3 shadow-sm sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#D45A1A]" />
          <h2 className="text-xs font-extrabold tracking-wider text-slate-800 uppercase sm:text-sm">{title}</h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
            {items.length} {items.length === 1 ? "symbol" : "symbols"}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setFitzgeraldEnabled((prev) => !prev)}
            title="Toggle Fitzgerald Key word-type colour coding"
            className={`inline-flex min-h-12 min-w-12 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
              fitzgeraldEnabled
                ? "border-amber-400 bg-amber-50 text-amber-950"
                : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            <span>{fitzgeraldEnabled ? "Key: ON" : "Key: OFF"}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsUppercase((prev) => !prev)}
            title="Toggle uppercase or standard labels"
            className="inline-flex min-h-12 min-w-12 items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <CaseSensitive className="h-4 w-4 text-slate-600" />
            <span>{isUppercase ? "ABC" : "Abc"}</span>
          </button>
          <button
            type="button"
            onClick={onRemoveLast}
            disabled={items.length === 0}
            title="Remove last symbol"
            className="inline-flex min-h-12 min-w-12 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-amber-400 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Delete className="h-4 w-4 text-amber-600" />
            <span>Backspace</span>
          </button>
          <button
            type="button"
            onClick={onClearAll}
            disabled={items.length === 0}
            title="Clear sentence strip"
            className="inline-flex min-h-12 min-w-12 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-rose-400 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4 text-rose-600" />
            <span>Clear</span>
          </button>
          {onSendToBoard && items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const resolvedTiles = items.map((item, idx) => {
                  const tileKey = `${item.id}-${idx}`;
                  const finalLabel = customLabels[tileKey] ?? formatCleanSymbolLabel(item.label);
                  return {
                    ...item,
                    label: isUppercase ? finalLabel.toUpperCase() : finalLabel,
                  };
                });
                onSendToBoard(resolvedTiles);
              }}
              title="Place these sentence strip symbols onto the A4 sheet above for printing"
              className="inline-flex min-h-12 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add to A4 Sheet</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReadAloud}
            disabled={items.length === 0}
            className={`inline-flex min-h-12 min-w-12 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
              isSpeaking ? "bg-emerald-600 ring-2 ring-emerald-300" : "bg-[#D45A1A] hover:bg-[#b84a12]"
            }`}
          >
            <Volume2 className="h-4 w-4" />
            <span>{isSpeaking ? "Speaking..." : "Read Aloud"}</span>
          </button>
        </div>
      </div>

      {fitzgeraldEnabled && (
        <div className="mb-2.5 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs border border-amber-500 bg-amber-100" />
            Person / Pronoun
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs border border-emerald-600 bg-emerald-100" />
            Verb / Action
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs border border-orange-600 bg-orange-100" />
            Noun / Object
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs border border-sky-600 bg-sky-100" />
            Descriptor / Feeling
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs border border-rose-500 bg-rose-100" />
            Social / Question
          </span>
        </div>
      )}

      {onAddSymbol && symbols.length > 0 && (
        <div className="mb-3">
          <form onSubmit={handlePhraseSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={phraseInput}
              onChange={handlePhraseInputChange}
              onKeyDown={handlePhraseInputKeyDown}
              placeholder="Type words to auto-build symbols (e.g. hello or want tea)..."
              aria-label="Type words to build symbols"
              className="min-h-12 min-w-12 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#D45A1A] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 min-w-12 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Phrase</span>
            </button>
            <button
              type="button"
              onClick={handleVoiceCapture}
              disabled={!speechRecognitionConstructor || isListening}
              title={
                speechRecognitionConstructor
                  ? "Capture a phrase using your voice"
                  : "Voice capture is not supported in this browser"
              }
              aria-label="Voice capture"
              className="inline-flex min-h-12 min-w-12 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>Voice</span>
            </button>
          </form>
          {liveDraftSymbols.length > 0 && (
            <div
              aria-label="Live typing symbol preview"
              className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-[#FAFAF8] p-2.5"
            >
              <span className="w-full text-[11px] font-bold text-slate-500">
                Live preview while typing (press Enter or Add Phrase to lock into strip):
              </span>
              {liveDraftSymbols.map((sym) => (
                <div
                  key={sym.id}
                  className="relative flex w-28 flex-col items-center rounded-lg border border-slate-200 bg-white p-1.5 text-center shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => handleRemoveLiveWord(sym.rawWord)}
                    title={`Delete "${sym.rawWord}"`}
                    aria-label={`Delete word ${sym.rawWord}`}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  {sym.imageSrc ? (
                    <SparkSymbol
                      src={resolveStripSrc(sym.imageSrc)}
                      alt={sym.imageAlt || sym.label}
                      theme={symbolTheme}
                      className="h-12 w-12"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded bg-slate-100 text-[10px] font-bold text-slate-500">
                      {formatWord(sym.label)}
                    </div>
                  )}
                  {editingLiveKey === sym.id ? (
                    <input
                      type="text"
                      value={editingLiveText}
                      autoFocus
                      onChange={(e) => setEditingLiveText(e.target.value)}
                      onBlur={() => handleApplyLiveWordEdit(sym.rawWord, editingLiveText)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyLiveWordEdit(sym.rawWord, editingLiveText);
                        } else if (e.key === "Escape") {
                          setEditingLiveKey(null);
                          setEditingLiveText("");
                        }
                      }}
                      className="mt-1 w-full rounded border border-[#D45A1A] px-1 py-0.5 text-center text-[11px] font-bold text-slate-900 focus:outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLiveKey(sym.id);
                        setEditingLiveText(formatCleanSymbolLabel(sym.label));
                      }}
                      title="Click word to edit text"
                      className="mt-1 inline-flex w-full items-center justify-center gap-1 text-[11px] font-extrabold text-slate-800 hover:text-[#D45A1A] cursor-pointer"
                    >
                      <span className="line-clamp-1">{formatWord(sym.label)}</span>
                      <Pencil className="h-2.5 w-2.5 shrink-0 text-slate-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          {isListening ? (
            <p role="status" className="mt-1.5 text-xs font-semibold text-rose-700">
              Listening… (speak keywords only, no names)
            </p>
          ) : voiceError ? (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-700">
              {voiceError}
            </p>
          ) : null}
        </div>
      )}

      {(() => {
        const displayItems = hideAbstractWords
          ? items.filter((it) => !ABSTRACT_STRIP_WORDS.has(formatCleanSymbolLabel(it.label).toLowerCase().trim()))
          : items;
        const hiddenCount = items.length - displayItems.length;
        const exceedsLimit = displayItems.length > 8;
        return (
          <>
            {exceedsLimit && (
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
                <div>
                  <span className="font-extrabold">Accessible Symbol Guideline:</span>{" "}
                  This sentence has {displayItems.length} symbols. Keep sentences to 8 symbols or fewer for clear comprehension.
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHideAbstractWords((v) => !v)}
                    className="rounded-lg border border-amber-400 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-950 hover:bg-amber-100 transition"
                  >
                    {hideAbstractWords ? "Show All Words" : "Hide Small Words"}
                  </button>
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100 transition"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
            {!exceedsLimit && items.length > 0 && (
              <div className="mb-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setHideAbstractWords((v) => !v)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    hideAbstractWords
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {hideAbstractWords ? `Small Words Hidden (${hiddenCount})` : "Hide Small Words"}
                </button>
              </div>
            )}
          </>
        );
      })()}

      {items.length === 0 ? (
        <div className="flex min-h-[112px] items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center">
          <p className="text-xs font-semibold text-slate-500 sm:text-sm">
            Tap any symbol below to build a clear word-under-symbol sentence strip.
          </p>
        </div>
      ) : (
        <div role="list" className="flex min-h-[112px] flex-wrap items-end gap-2.5 rounded-lg border border-slate-200 bg-[#FAFAF8] p-3 sm:gap-3">
          {(hideAbstractWords ? items.filter((it) => !ABSTRACT_STRIP_WORDS.has(formatCleanSymbolLabel(it.label).toLowerCase().trim())) : items).map((item, idx) => {
            const tileKey = `${item.id}-${idx}`;
            const baseLabel = formatCleanSymbolLabel(item.label);
            const cleanLabel = customLabels[tileKey] ?? baseLabel;
            const altCount = onSwapSymbol && symbols.length > 0 ? findSymbolMatches(baseLabel, symbols, 5).length : 0;
            const borderTone = getFitzgeraldBorderClass(cleanLabel, fitzgeraldEnabled);
            return (
              <div
                key={tileKey}
                className={`group relative flex w-32 flex-col items-center justify-between overflow-hidden rounded-lg border-2 p-2 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#D45A1A] focus:ring-2 focus:ring-[#D45A1A] focus:outline-none sm:w-36 ${borderTone}`}
              >
                <div className="mb-1 flex w-full items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => handleStartStripEdit(tileKey, cleanLabel)}
                    title="Edit word text on this tile"
                    aria-label={`Edit word ${cleanLabel}`}
                    className="inline-flex h-6 items-center gap-0.5 rounded border border-slate-200 bg-white/90 px-1.5 text-[10px] font-bold text-slate-600 hover:border-[#D45A1A] hover:text-[#D45A1A] cursor-pointer"
                  >
                    <Pencil className="h-2.5 w-2.5" />
                    <span>Edit</span>
                  </button>
                  {onRemoveAt && (
                    <button
                      type="button"
                      onClick={() => onRemoveAt(idx)}
                      title={`Delete "${cleanLabel}"`}
                      aria-label={`Delete ${cleanLabel}`}
                      className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white/90 text-rose-600 hover:border-rose-400 hover:bg-rose-50 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveAt && onRemoveAt(idx)}
                  title={onRemoveAt ? `Tap symbol to remove "${cleanLabel}"` : cleanLabel}
                  className="flex h-16 w-full cursor-pointer items-center justify-center overflow-hidden focus:outline-none sm:h-20"
                >
                  {item.composite &&
                  (item.composite.secondarySrc ||
                    (item.composite.overlay && item.composite.overlay !== "none")) ? (
                    <SparkCompositeSymbol
                      primarySrc={resolveStripSrc(item.imageSrc)}
                      alt={item.imageAlt || cleanLabel}
                      secondarySrc={item.composite.secondarySrc}
                      secondaryAlt={item.composite.secondaryLabel}
                      layout={item.composite.layout}
                      overlay={item.composite.overlay}
                      theme={symbolTheme}
                      className="h-full w-full"
                    />
                  ) : (
                    <SparkSymbol
                      src={resolveStripSrc(item.imageSrc)}
                      alt={item.imageAlt || cleanLabel}
                      theme={symbolTheme}
                      className="h-full w-full"
                    />
                  )}
                </button>
                {editingStripKey === tileKey ? (
                  <input
                    type="text"
                    value={editingStripText}
                    autoFocus
                    onChange={(e) => setEditingStripText(e.target.value)}
                    onBlur={() => handleSaveStripEdit(tileKey, idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveStripEdit(tileKey, idx);
                      } else if (e.key === "Escape") {
                        setEditingStripKey(null);
                        setEditingStripText("");
                      }
                    }}
                    className="mt-1.5 w-full rounded border border-[#D45A1A] bg-white px-1.5 py-1 text-center text-xs font-extrabold text-slate-900 focus:outline-none sm:text-sm"
                  />
                ) : onSwapSymbol && altCount > 0 ? (
                  <div className="mt-1.5 flex w-full items-center justify-center border-t border-slate-200 pt-1">
                    <SymbolPointPopover
                      word={baseLabel}
                      symbols={symbols}
                      maxResults={5}
                      activeSvgPath={item.imageSrc}
                      triggerMode="click"
                      onSelectSymbol={(sym) => onSwapSymbol(idx, sym)}
                      className="max-w-full"
                    >
                      <span
                        title="Tap word to swap symbol meaning, or use Edit above to rename"
                        className="inline-flex max-w-full flex-wrap items-center justify-center gap-0.5 break-words text-center text-xs font-extrabold leading-tight text-slate-900 hover:text-[#C85A1E] sm:text-sm"
                      >
                        <span className="block w-full break-words text-center">{formatWord(cleanLabel)}</span>
                        {altCount > 1 && (
                          <span className="shrink-0 text-[10px] font-bold text-[#E36C2B]" aria-hidden="true">
                            ▾
                          </span>
                        )}
                      </span>
                    </SymbolPointPopover>
                  </div>
                ) : (
                  <span className="mt-1.5 block w-full break-words border-t border-slate-200 pt-1 text-center text-xs font-extrabold leading-tight text-slate-900 sm:text-sm">
                    {formatWord(cleanLabel)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default WidgitSentenceStrip;
