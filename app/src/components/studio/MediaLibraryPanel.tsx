import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Aperture,
  Camera,
  CheckCircle2,
  FlipHorizontal,
  ImagePlus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  inferFitzgeraldFromContext,
  saveResidentPhoto,
  updateResidentPhotoFitzgerald,
  type FitzgeraldKeyColor,
  type ResidentPhotoItem,
} from '../../data/symbols';
import { scrubClinicalText } from '../../utils/piiScrubber';
import { useCalmState } from '../../context/CalmStateContext';
import type { QuickCard, AppTab } from '../../App';

export interface MediaLibraryPanelProps {
  photos: ResidentPhotoItem[];
  photoLabel: string;
  setPhotoLabel: React.Dispatch<React.SetStateAction<string>>;
  photoContext: string;
  setPhotoContext: React.Dispatch<React.SetStateAction<string>>;
  savingPhoto: boolean;
  handlePhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void> | void;
  handleDeletePhoto: (id: string) => Promise<void> | void;
  addTileToBoard: (card: QuickCard) => void;
  setActiveTab: React.Dispatch<React.SetStateAction<AppTab>>;
  onPhotoSaved?: (item: ResidentPhotoItem) => void;
  onPhotoUpdated?: (item: ResidentPhotoItem) => void;
}

const FITZGERALD_KEY_OPTIONS: {
  id: FitzgeraldKeyColor;
  name: string;
  grammarHint: string;
  borderClass: string;
  badgeClass: string;
  swatchClass: string;
}[] = [
  {
    id: 'yellow',
    name: 'Yellow · People',
    grammarHint: 'Staff, family, pronouns',
    borderClass: 'border-[3px] border-amber-400 bg-amber-50/45',
    badgeClass: 'bg-amber-100 text-amber-950 border-amber-300',
    swatchClass: 'bg-amber-400',
  },
  {
    id: 'green',
    name: 'Green · Actions',
    grammarHint: 'Verbs, routines, doing',
    borderClass: 'border-[3px] border-emerald-500 bg-emerald-50/35',
    badgeClass: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    swatchClass: 'bg-emerald-500',
  },
  {
    id: 'orange',
    name: 'Orange · Objects / Places',
    grammarHint: 'Mugs, rooms, outings',
    borderClass: 'border-[3px] border-orange-500 bg-orange-50/30',
    badgeClass: 'bg-orange-100 text-orange-950 border-orange-300',
    swatchClass: 'bg-orange-500',
  },
  {
    id: 'blue',
    name: 'Blue · Feelings / Descriptors',
    grammarHint: 'Sensory, mood, states',
    borderClass: 'border-[3px] border-blue-500 bg-blue-50/35',
    badgeClass: 'bg-blue-100 text-blue-950 border-blue-300',
    swatchClass: 'bg-blue-500',
  },
  {
    id: 'pink',
    name: 'Pink · Social / Polite',
    grammarHint: 'Greetings, yes/no, chat',
    borderClass: 'border-[3px] border-pink-500 bg-pink-50/35',
    badgeClass: 'bg-pink-100 text-pink-950 border-pink-300',
    swatchClass: 'bg-pink-500',
  },
];

function getFitzgeraldMeta(color?: FitzgeraldKeyColor) {
  return (
    FITZGERALD_KEY_OPTIONS.find((opt) => opt.id === color) ?? FITZGERALD_KEY_OPTIONS[2]
  );
}


function buildCareVisualPrompt(rawSubject: string, styleMode: 'adult_clear' | 'older_contrast' | 'child_friendly', contextTag: string): string {
  const subject = rawSubject.trim() || 'everyday support item';
  const setting = contextTag.trim() || 'calm care environment';
  if (styleMode === 'older_contrast') {
    return `High-contrast, clear, dignified visual reference of ${subject} in a ${setting}, uncluttered background, natural lighting, easy to distinguish at a glance, UK adult care standard, no text clutter.`;
  }
  if (styleMode === 'child_friendly') {
    return `Clear, friendly, calm illustration of ${subject} in a ${setting}, soft non-overstimulating colours, clean edges, supportive visual aid, no scary or noisy elements.`;
  }
  return `Respectful, realistic, uncluttered visual representation of ${subject} in a ${setting}, calm natural lighting, clear focal object, dignified adult support style, zero text overlays.`;
}

async function createLocalCardFile(
  label: string,
  contextTag: string,
  styleMode: 'adult_clear' | 'older_contrast' | 'child_friendly'
): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const isDark = styleMode === 'older_contrast';
  ctx.fillStyle = isDark ? '#0f172a' : styleMode === 'child_friendly' ? '#fff7ed' : '#f8fafc';
  ctx.fillRect(0, 0, 640, 640);

  ctx.strokeStyle = isDark ? '#38bdf8' : '#ea580c';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 592, 592);

  // Calm focal badge circle
  ctx.fillStyle = isDark ? '#1e293b' : '#ffffff';
  ctx.beginPath();
  ctx.arc(320, 250, 118, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = isDark ? '#94a3b8' : '#cbd5e1';
  ctx.stroke();

  const initials = (label.trim().slice(0, 2) || 'SP').toUpperCase();
  ctx.fillStyle = isDark ? '#f8fafc' : '#0f172a';
  ctx.font = '800 68px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(initials, 320, 252);

  ctx.fillStyle = isDark ? '#ffffff' : '#0f172a';
  ctx.font = '800 38px system-ui, -apple-system, sans-serif';
  ctx.fillText(label.trim() || 'Custom Card', 320, 445);

  ctx.fillStyle = isDark ? '#cbd5e1' : '#64748b';
  ctx.font = '700 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Context: ${contextTag || 'general'}`, 320, 505);

  return new Promise<File>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to render PNG'));
        return;
      }
      resolve(new File([blob], `${(label || 'custom-card').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, { type: 'image/png' }));
    }, 'image/png');
  });
}

export function MediaLibraryPanel(props: MediaLibraryPanelProps) {
  const {
    photos,
    photoLabel,
    setPhotoLabel,
    photoContext,
    setPhotoContext,
    savingPhoto,
    handlePhotoUpload,
    handleDeletePhoto,
    addTileToBoard,
    setActiveTab,
    onPhotoSaved,
    onPhotoUpdated,
  } = props;

  const { lowArousal } = useCalmState();
  const [fitzgeraldColor, setFitzgeraldColor] = useState<FitzgeraldKeyColor>(() =>
    inferFitzgeraldFromContext(photoContext)
  );
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturingFrame, setCapturingFrame] = useState(false);
  const [captureNotice, setCaptureNotice] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [customSubject, setCustomSubject] = useState('');
  const [styleMode, setStyleMode] = useState<'adult_clear' | 'older_contrast' | 'child_friendly'>('adult_clear');
  const [webhookUrl, setWebhookUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('spark_image_webhook_url') || '';
    } catch {
      return '';
    }
  });
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [studioMessage, setStudioMessage] = useState<string | null>(null);

  const stopCameraStream = useCallback(() => {
    const activeStream = streamRef.current;
    streamRef.current = null;
    if (activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const closeCamera = useCallback(() => {
    stopCameraStream();
    setCameraOpen(false);
  }, [stopCameraStream]);

  const startCamera = useCallback(
    async (requestedFacing: 'environment' | 'user') => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        setCameraError('Live camera preview unavailable here — use Quick Camera / Upload Photo instead.');
        return;
      }

      stopCameraStream();
      setCameraError(null);
      setCaptureNotice(null);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 720 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        streamRef.current = stream;
        setCameraOpen(true);
        requestAnimationFrame(() => {
          if (videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
            void videoRef.current.play().catch(() => {});
          }
        });
      } catch {
        setCameraOpen(false);
        setCameraError(
          'Camera permission blocked or no camera detected — use Quick Camera / Upload Photo below.'
        );
      }
    },
    [stopCameraStream]
  );

  useEffect(() => {
    if (!cameraOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCamera();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cameraOpen, closeCamera]);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  const handleSnapCameraTile = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('Camera frame not ready yet — wait a moment and tap Snap again.');
      return;
    }

    setCapturingFrame(true);
    setCameraError(null);

    try {
      const side = Math.min(video.videoWidth, video.videoHeight);
      const sx = Math.floor((video.videoWidth - side) / 2);
      const sy = Math.floor((video.videoHeight - side) / 2);

      const canvas = document.createElement('canvas');
      canvas.width = 420;
      canvas.height = 420;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      if (facingMode === 'user') {
        ctx.translate(420, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, sx, sy, side, side, 0, 0, 420, 420);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to encode camera frame'))),
          'image/jpeg',
          0.86
        );
      });

      const scrubbedInput = scrubClinicalText(photoLabel).scrubbedText.trim();
      const resolvedLabel = scrubbedInput || 'Custom PECS Photo';
      const file = new File([blob], 'camera-pecs-tile.jpg', { type: 'image/jpeg' });
      const saved = await saveResidentPhoto(file, resolvedLabel, photoContext, fitzgeraldColor);

      onPhotoSaved?.(saved);
      setPhotoLabel('');
      closeCamera();
      setCaptureNotice(
        `Saved “${saved.label}” (${getFitzgeraldMeta(saved.fitzgeraldColor).name}) with EXIF/GPS stripped.`
      );
    } catch (err) {
      setCameraError(err instanceof Error ? err.message : 'Unable to capture PECS photo tile.');
    } finally {
      setCapturingFrame(false);
    }
  };

  const handleTaggedFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (onPhotoSaved) {
      setCapturingFrame(true);
      setCameraError(null);
      try {
        const scrubbedInput = scrubClinicalText(photoLabel).scrubbedText.trim();
        const resolvedLabel =
          scrubbedInput || file.name.replace(/\.[^/.]+$/, '') || 'PECS Photo Tile';
        const saved = await saveResidentPhoto(file, resolvedLabel, photoContext, fitzgeraldColor);
        onPhotoSaved(saved);
        setPhotoLabel('');
        e.target.value = '';
        setCaptureNotice(
          `Saved “${saved.label}” (${getFitzgeraldMeta(saved.fitzgeraldColor).name}) with EXIF/GPS stripped.`
        );
      } catch (err) {
        setCameraError(err instanceof Error ? err.message : 'Could not process local photo.');
      } finally {
        setCapturingFrame(false);
      }
    } else {
      await handlePhotoUpload(e);
    }
  };

  const activeFitzgeraldMeta = getFitzgeraldMeta(fitzgeraldColor);

  return (
          <section
            className={`rounded-xl border border-slate-200 p-5 ${
              lowArousal ? 'bg-[#FAF8F0]' : 'bg-white'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Camera-to-PECS Local Tile Capture
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Snap real mugs, rooms, or trusted staff on-device. Automatic canvas re-encoding strips all EXIF &amp; GPS metadata before saving locally to IndexedDB.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-900">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>EXIF/GPS Stripped · Zero-Cloud</span>
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  PECS Tile Label (Zero-PII)
                </label>
                <input
                  type="text"
                  value={photoLabel}
                  onChange={(e) => setPhotoLabel(scrubClinicalText(e.target.value).scrubbedText)}
                  placeholder="e.g. My blue mug, Sensory room, Cup of tea"
                  className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Support Context
                </label>
                <select
                  value={photoContext}
                  onChange={(e) => {
                    const nextCtx = e.target.value;
                    setPhotoContext(nextCtx);
                    setFitzgeraldColor(inferFitzgeraldFromContext(nextCtx));
                  }}
                  className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  <option value="home">Home / Room / Item</option>
                  <option value="community">Out &amp; About Venue</option>
                  <option value="person">Trusted Person / Staff</option>
                  <option value="action">Routine Action / Activity</option>
                  <option value="feeling">Sensory / Feeling State</option>
                </select>
              </div>
            </div>

            {/* Fitzgerald Key Border Selector */}
            <div className="mt-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Fitzgerald Key Border Tag
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  {activeFitzgeraldMeta.grammarHint}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {FITZGERALD_KEY_OPTIONS.map((opt) => {
                  const selected = fitzgeraldColor === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setFitzgeraldColor(opt.id)}
                      className={`min-h-12 flex items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-xs font-extrabold transition ${
                        selected
                          ? `${opt.borderClass} text-slate-950 shadow-2xs`
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className={`h-3.5 w-3.5 shrink-0 rounded-full ${opt.swatchClass}`} />
                      <span className="leading-tight">{opt.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Capture & Upload Triggers (48px+ Clinical Targets) */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => (cameraOpen ? closeCamera() : void startCamera(facingMode))}
                className={`min-h-12 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                  cameraOpen
                    ? 'border border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200'
                    : 'bg-[#D45A1A] text-white hover:bg-[#B84710] shadow-xs'
                }`}
              >
                {cameraOpen ? <X className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
                <span>{cameraOpen ? 'Close Live Camera' : 'Open Camera Viewfinder'}</span>
              </button>

              <label className="min-h-12 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800">
                <ImagePlus className="h-4 w-4" />
                <span>{savingPhoto || capturingFrame ? 'Stripping EXIF & Saving…' : 'Take / Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleTaggedFileInput}
                  className="hidden"
                />
              </label>
            </div>

            {/* Live Square Viewfinder with Real-Time Fitzgerald Key Frame */}
            {cameraOpen && (
              <div className="mt-4 rounded-2xl border border-slate-300 bg-slate-950 p-4 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
                    <Aperture className="h-4 w-4" />
                    <span>Live PECS Square Framing · {activeFitzgeraldMeta.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
                      setFacingMode(nextFacing);
                      void startCamera(nextFacing);
                    }}
                    className="min-h-12 inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
                  >
                    <FlipHorizontal className="h-4 w-4" />
                    <span>Flip Camera</span>
                  </button>
                </div>

                <div className="mx-auto max-w-xs">
                  <div
                    className={`overflow-hidden rounded-2xl bg-black ${activeFitzgeraldMeta.borderClass}`}
                  >
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className={`aspect-square w-full object-cover ${
                        facingMode === 'user' ? '-scale-x-100' : ''
                      }`}
                    />
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    disabled={capturingFrame}
                    onClick={handleSnapCameraTile}
                    className="min-h-12 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                  >
                    <Camera className="h-4 w-4" />
                    <span>{capturingFrame ? 'Stripping EXIF…' : 'Snap PECS Tile (Auto-Strip EXIF)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeCamera}
                    className="min-h-12 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
                  >
                    Cancel (Esc)
                  </button>
                </div>
              </div>
            )}

            {cameraError && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950"
              >
                {cameraError}
              </div>
            )}

            {captureNotice && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-950"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                <span>{captureNotice}</span>
              </div>
            )}

            {photos.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
                No local PECS photo tiles on this device yet. Enter a plain label, pick a Fitzgerald Key border colour, and open the camera or upload a photo.
              </div>
            ) : (
            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {photos.map((photo) => {
                const tileMeta = getFitzgeraldMeta(
                  photo.fitzgeraldColor ?? inferFitzgeraldFromContext(photo.contextTag)
                );
                return (
                <div
                  key={photo.id}
                  className={`rounded-2xl p-3 text-center transition ${tileMeta.borderClass}`}
                >
                  <div className="relative">
                    <img
                      src={photo.dataUrl}
                      alt={photo.label}
                      className="aspect-square w-full rounded-xl object-cover bg-white"
                    />
                    <span
                      title="EXIF and GPS location metadata removed locally via canvas re-encoding"
                      className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 rounded-md bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300"
                    >
                      <ShieldCheck className="h-3 w-3" />
                      <span>No EXIF</span>
                    </span>
                  </div>

                  <p className="mt-2 truncate text-xs font-black text-slate-950">
                    {photo.label}
                  </p>

                  {/* Quick Fitzgerald Key Border Re-Tagging Dots */}
                  <div className="mt-1.5 flex items-center justify-center gap-1.5">
                    {FITZGERALD_KEY_OPTIONS.map((opt) => {
                      const isCurrent = tileMeta.id === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={`Set border: ${opt.name}`}
                          aria-label={`Set ${photo.label} border to ${opt.name}`}
                          onClick={async () => {
                            const updated = await updateResidentPhotoFitzgerald(photo.id, opt.id);
                            if (updated) onPhotoUpdated?.(updated);
                          }}
                          className={`h-5 w-5 rounded-full transition ${opt.swatchClass} ${
                            isCurrent ? 'ring-2 ring-slate-900 ring-offset-1 scale-110' : 'opacity-65 hover:opacity-100'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-2.5 flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        addTileToBoard({
                          id: photo.id,
                          title: photo.label,
                          actionText: photo.label,
                          keywords: [photo.label],
                          imageSrc: photo.dataUrl,
                          fitzgeraldColor: tileMeta.id,
                        });
                        setActiveTab('templates');
                      }}
                      className="min-h-11 flex-1 rounded-xl bg-slate-900 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-slate-800"
                    >
                      Add to Board
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(photo.id)}
                      aria-label={`Delete ${photo.label}`}
                      className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
            )}
          
        <div className="mt-5 rounded-xl border border-orange-200 bg-orange-50/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Create Custom Care Picture</h3>
              <p className="text-xs text-slate-600">
                Build a calm, age-appropriate card locally on this device or generate via your n8n webhook without storing keys in the browser.
              </p>
            </div>
            <span className="rounded bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">
              Saved locally in IndexedDB
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              placeholder="Subject or card label (e.g. Blue Mug)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            />
            <select
              value={styleMode}
              onChange={(e) => setStyleMode(e.target.value as 'adult_clear' | 'older_contrast' | 'child_friendly')}
              aria-label="Visual style and age calibration"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
            >
              <option value="adult_clear">Adult Clear (Dignified, Low Clutter)</option>
              <option value="older_contrast">Older Adult High-Contrast</option>
              <option value="child_friendly">Child Friendly (Calm Visuals)</option>
            </select>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => {
                setWebhookUrl(e.target.value);
                try {
                  localStorage.setItem('spark_image_webhook_url', e.target.value);
                } catch {}
              }}
              placeholder="Optional n8n webhook URL"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
            />
          </div>

          <div className="mt-3 rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-600">
            <span className="font-bold text-slate-800">Prompt preview: </span>
            {buildCareVisualPrompt(customSubject || photoLabel, styleMode, photoContext)}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={creatingCustom}
              onClick={async () => {
                try {
                  setCreatingCustom(true);
                  setStudioMessage(null);
                  const label = customSubject.trim() || photoLabel.trim() || 'Custom Card';
                  const prompt = buildCareVisualPrompt(label, styleMode, photoContext);
                  let fileToSave: File;

                  if (webhookUrl.trim()) {
                    const res = await fetch(webhookUrl.trim(), {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ prompt, label, contextTag: photoContext, styleMode }),
                    });
                    if (!res.ok) throw new Error(`Webhook returned ${res.status}`);
                    const data = await res.json();
                    const imgSrc: string = data.dataUrl || data.imageBase64 || data.url || '';
                    if (!imgSrc) throw new Error('No image returned from webhook');
                    const blob = await (await fetch(imgSrc)).blob();
                    fileToSave = new File([blob], 'generated-care-card.png', { type: blob.type || 'image/png' });
                  } else {
                    fileToSave = await createLocalCardFile(label, photoContext, styleMode);
                  }

                  const saved = await saveResidentPhoto(fileToSave, label, photoContext, fitzgeraldColor);
                  onPhotoSaved?.(saved);
                  setStudioMessage(`Saved "${saved.label}" (${getFitzgeraldMeta(saved.fitzgeraldColor).name}) to local PECS library.`);
                  setCustomSubject('');
                } catch (err) {
                  setStudioMessage(err instanceof Error ? err.message : 'Could not create custom picture.');
                } finally {
                  setCreatingCustom(false);
                }
              }}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {creatingCustom ? 'Creating...' : webhookUrl.trim() ? 'Generate via Webhook & Save' : 'Create Local Card & Save'}
            </button>

            {studioMessage && (
              <span className="text-xs font-semibold text-slate-700">{studioMessage}</span>
            )}
          </div>
        </div>

      </section>
  );
}
