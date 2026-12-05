export type SparkNeuralVoiceId = 'bf_emma' | 'bf_isabella' | 'bm_george' | 'bm_fable';

export interface SparkNeuralVoiceOption {
  id: SparkNeuralVoiceId;
  label: string;
  shortLabel: string;
  gender: 'female' | 'male';
  tone: string;
  fallbackPitch: number;
  fallbackRate: number;
  preferredOsNames: string[];
}

export type NeuralEngineStatus = 'idle' | 'loading' | 'ready' | 'speaking' | 'fallback';

export const SPARK_NEURAL_VOICES: SparkNeuralVoiceOption[] = [
  {
    id: 'bf_emma',
    label: 'Emma · Warm UK Female',
    shortLabel: 'Emma (UK F)',
    gender: 'female',
    tone: 'Warm, expressive British female',
    fallbackPitch: 1.04,
    fallbackRate: 0.94,
    preferredOsNames: ['Google UK English Female', 'Serena', 'Kate', 'Martha', 'Stephanie', 'Libby', 'Sonia'],
  },
  {
    id: 'bf_isabella',
    label: 'Isabella · Calm Care Female',
    shortLabel: 'Isabella (UK F)',
    gender: 'female',
    tone: 'Gentle, low-arousal reassurance',
    fallbackPitch: 0.98,
    fallbackRate: 0.9,
    preferredOsNames: ['Serena', 'Google UK English Female', 'Kate', 'Fiona', 'Libby'],
  },
  {
    id: 'bm_george',
    label: 'George · Reassuring UK Male',
    shortLabel: 'George (UK M)',
    gender: 'male',
    tone: 'Warm, grounded British male',
    fallbackPitch: 0.95,
    fallbackRate: 0.94,
    preferredOsNames: ['Google UK English Male', 'Daniel', 'Arthur', 'Oliver', 'Ryan'],
  },
  {
    id: 'bm_fable',
    label: 'Fable · Clear UK Male',
    shortLabel: 'Fable (UK M)',
    gender: 'male',
    tone: 'Crisp, articulate clinical guidance',
    fallbackPitch: 1.0,
    fallbackRate: 0.95,
    preferredOsNames: ['Daniel', 'Google UK English Male', 'Arthur', 'Oliver'],
  },
];

const VOICE_STORAGE_KEY = 'spark_neural_voice_id';
const KOKORO_MODEL_ID = 'onnx-community/Kokoro-82M-ONNX';

interface KokoroAudioResult {
  audio: Float32Array;
  sampling_rate: number;
}

interface KokoroInstance {
  generate: (text: string, options: { voice: string; speed?: number }) => Promise<KokoroAudioResult>;
}

let cachedKokoro: KokoroInstance | null = null;
let kokoroLoadPromise: Promise<KokoroInstance | null> | null = null;
let activeAudioCtx: AudioContext | null = null;
let activeSourceNode: AudioBufferSourceNode | null = null;
let currentStatus: NeuralEngineStatus = 'idle';

const statusListeners = new Set<(status: NeuralEngineStatus) => void>();

function emitStatus(next: NeuralEngineStatus) {
  currentStatus = next;
  statusListeners.forEach((fn) => fn(next));
}

export function subscribeNeuralStatus(listener: (status: NeuralEngineStatus) => void): () => void {
  statusListeners.add(listener);
  listener(currentStatus);
  return () => {
    statusListeners.delete(listener);
  };
}

export function getSelectedNeuralVoiceId(): SparkNeuralVoiceId {
  if (typeof window === 'undefined') return 'bf_emma';
  try {
    const saved = window.localStorage.getItem(VOICE_STORAGE_KEY) as SparkNeuralVoiceId | null;
    if (saved && SPARK_NEURAL_VOICES.some((v) => v.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'bf_emma';
}

export function setSelectedNeuralVoiceId(id: SparkNeuralVoiceId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VOICE_STORAGE_KEY, id);
    window.dispatchEvent(new CustomEvent('spark:voice-changed', { detail: id }));
  } catch {
    // ignore storage errors
  }
}

async function loadKokoroEngine(): Promise<KokoroInstance | null> {
  if (cachedKokoro) return cachedKokoro;
  if (kokoroLoadPromise) return kokoroLoadPromise;

  kokoroLoadPromise = (async () => {
    try {
      emitStatus('loading');
      // Dynamic browser ESM import so zero resident text ever leaves the device;
      // only static Apache 2.0 Kokoro-82M q8 weights are cached once in CacheStorage.
      const runtimeImport = new Function('url', 'return import(url)') as (
        url: string,
      ) => Promise<unknown>;
      const mod = (await runtimeImport('https://esm.sh/kokoro-js@1.2.1?bundle')) as {
        KokoroTTS?: {
          from_pretrained: (
            modelId: string,
            opts: { dtype: string; device?: string },
          ) => Promise<KokoroInstance>;
        };
      };
      if (!mod?.KokoroTTS) {
        emitStatus('fallback');
        return null;
      }
      const instance = await mod.KokoroTTS.from_pretrained(KOKORO_MODEL_ID, {
        dtype: 'q8',
        device: 'wasm',
      });
      cachedKokoro = instance;
      emitStatus('ready');
      return instance;
    } catch {
      emitStatus('fallback');
      return null;
    } finally {
      kokoroLoadPromise = null;
    }
  })();

  return kokoroLoadPromise;
}

export function stopNeuralSpeech(): void {
  if (activeSourceNode) {
    try {
      activeSourceNode.stop();
    } catch {
      // already stopped
    }
    activeSourceNode = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  emitStatus(cachedKokoro ? 'ready' : 'idle');
}

function speakProsodyFallback(text: string, voiceOpt: SparkNeuralVoiceOption, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-GB';
  utter.pitch = voiceOpt.fallbackPitch;
  utter.rate = voiceOpt.fallbackRate;

  const available = window.speechSynthesis.getVoices();
  const matched =
    voiceOpt.preferredOsNames
      .map((name) => available.find((v) => v.name.toLowerCase().includes(name.toLowerCase())))
      .find(Boolean) ||
    available.find((v) => v.lang === 'en-GB') ||
    available.find((v) => v.lang.startsWith('en'));

  if (matched) {
    utter.voice = matched;
  }

  utter.onstart = () => emitStatus('speaking');
  utter.onend = () => {
    emitStatus(cachedKokoro ? 'ready' : 'idle');
    onEnd?.();
  };
  utter.onerror = () => {
    emitStatus(cachedKokoro ? 'ready' : 'idle');
    onEnd?.();
  };
  window.speechSynthesis.speak(utter);
}

export async function speakWithNeuralVoice(
  rawText: string,
  options?: {
    voiceId?: SparkNeuralVoiceId;
    speed?: number;
    onEnd?: () => void;
  },
): Promise<void> {
  const cleanText = rawText
    .replace(/\[RESIDENT\]/g, 'Resident')
    .replace(/\[NHS-ID\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleanText || typeof window === 'undefined') return;

  stopNeuralSpeech();

  const chosenId = options?.voiceId || getSelectedNeuralVoiceId();
  const voiceOpt = SPARK_NEURAL_VOICES.find((v) => v.id === chosenId) || SPARK_NEURAL_VOICES[0];

  // If Kokoro-82M is already cached in memory, synthesize 24kHz neural audio immediately.
  // Otherwise, trigger background warm-up and speak immediately via tuned en-GB voice so there is zero wait.
  if (!cachedKokoro) {
    void loadKokoroEngine();
    speakProsodyFallback(cleanText, voiceOpt, options?.onEnd);
    return;
  }

  try {
    emitStatus('speaking');
    const result = await cachedKokoro.generate(cleanText, {
      voice: voiceOpt.id,
      speed: options?.speed ?? 0.96,
    });

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!activeAudioCtx || activeAudioCtx.state === 'closed') {
      activeAudioCtx = new AudioCtx({ sampleRate: result.sampling_rate });
    }
    if (activeAudioCtx.state === 'suspended') {
      await activeAudioCtx.resume();
    }

    const buffer = activeAudioCtx.createBuffer(1, result.audio.length, result.sampling_rate);
    buffer.getChannelData(0).set(result.audio);

    const source = activeAudioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(activeAudioCtx.destination);
    activeSourceNode = source;
    source.onended = () => {
      activeSourceNode = null;
      emitStatus('ready');
      options?.onEnd?.();
    };
    source.start();
  } catch {
    speakProsodyFallback(cleanText, voiceOpt, options?.onEnd);
  }
}
