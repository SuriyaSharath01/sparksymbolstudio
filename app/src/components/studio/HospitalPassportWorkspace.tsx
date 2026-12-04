import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eraser,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { buildKioskQrUrl, generateQrDataUrl } from '../../utils/qrBridge';
import {
  DEFAULT_HOSPITAL_PASSPORT,
  type HospitalPassportData,
} from './HospitalGrabSheet';

export interface HospitalPassportWorkspaceProps {
  initialTitle?: string;
  initialData?: HospitalPassportData;
  showPrintButton?: boolean;
  onPassportChange?: (title: string, data: HospitalPassportData) => void;
  onRequestPrint?: (title: string, data: HospitalPassportData) => void;
  onPrintComplete?: () => void;
}

const MAX_SECTION_CHARS = 340;
const WARN_SECTION_CHARS = 290;

const PASSPORT_QUADRANTS: {
  key: keyof HospitalPassportData;
  title: string;
  tag: string;
  placeholder: string;
  iconSrc: string;
  accentBorder: string;
  badgeBg: string;
}[] = [
  {
    key: 'communication',
    title: '1. How I Communicate',
    tag: 'NHS AIS · Understanding & Expression',
    placeholder:
      'Describe preferred communication style, processing time, gestures, or lanyard/symbol aids...',
    iconSrc: '/symbols/spark-core/ask.svg',
    accentBorder: 'border-amber-500',
    badgeBg: 'bg-amber-50 text-amber-950',
  },
  {
    key: 'sensory',
    title: '2. Sensory & Calming Needs',
    tag: 'Triggers & Co-Regulation',
    placeholder:
      'Note lighting, noise, waiting room triggers, and what helps keep the person regulated...',
    iconSrc: '/symbols/spark-core/calm.svg',
    accentBorder: 'border-sky-600',
    badgeBg: 'bg-sky-50 text-sky-950',
  },
  {
    key: 'pain',
    title: '3. How I Show Pain or Distress',
    tag: 'Behavioural & Physical Signs',
    placeholder:
      'Explain non-verbal pain cues, guarding behaviours, facial changes, or vocalisations...',
    iconSrc: '/symbols/spark-core/help.svg',
    accentBorder: 'border-rose-600',
    badgeBg: 'bg-rose-50 text-rose-950',
  },
  {
    key: 'safetyDiet',
    title: '4. Safety, Diet (IDDSI) & Allergies',
    tag: 'Clinical & Swallow Safety',
    placeholder:
      'Record IDDSI food/fluid levels, swallow precautions, essential comfort items, or clinical alerts...',
    iconSrc: '/symbols/spark-core/eat.webp',
    accentBorder: 'border-emerald-600',
    badgeBg: 'bg-emerald-50 text-emerald-950',
  },
];

function formatUkDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const HospitalPassportWorkspace: React.FC<HospitalPassportWorkspaceProps> = ({
  initialTitle = 'Hospital Communication Passport',
  initialData,
  showPrintButton = true,
  onPassportChange,
  onRequestPrint,
  onPrintComplete,
}) => {
  const [title, setTitle] = useState<string>(initialTitle);
  const [data, setData] = useState<HospitalPassportData>(() => ({
    ...(initialData || DEFAULT_HOSPITAL_PASSPORT),
  }));
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [memoryStatus, setMemoryStatus] = useState<'active' | 'cleared'>('active');

  const { issuedDateLabel, reviewDateLabel } = useMemo(() => {
    const now = new Date();
    const review = new Date(now);
    review.setMonth(review.getMonth() + 3);
    return {
      issuedDateLabel: formatUkDate(now),
      reviewDateLabel: formatUkDate(review),
    };
  }, []);

  // STRICT ZERO-PII LOCK: Never pass user-typed title or clinical text into the QR payload.
  const staticParamedicQrUrl = useMemo(
    () =>
      buildKioskQrUrl({
        t: 'Hospital Communication Passport',
        sub: 'paramedic-triage',
        th: 'high-contrast',
        l: [],
        c: [
          { w: 'Yes', s: '/symbols/spark-core/yes.svg' },
          { w: 'No', s: '/symbols/spark-core/no.svg' },
          { w: 'Pain', s: '/symbols/spark_pain_scale.svg' },
          { w: 'Toilet', s: '/symbols/spark-core/toilet.webp' },
          { w: 'Help', s: '/symbols/spark-core/help.svg' },
          { w: 'Finished', s: '/symbols/finish.svg' },
        ],
      }),
    [],
  );

  useEffect(() => {
    let active = true;
    generateQrDataUrl(staticParamedicQrUrl)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [staticParamedicQrUrl]);

  const handleFieldChange = (key: keyof HospitalPassportData, value: string) => {
    setMemoryStatus('active');
    setData((prev) => {
      const next = { ...prev, [key]: value };
      onPassportChange?.(title, next);
      return next;
    });
  };

  const handleClearMemory = () => {
    const resetTitle = 'Hospital Communication Passport';
    const emptyData: HospitalPassportData = {
      communication: '',
      sensory: '',
      pain: '',
      safetyDiet: '',
    };
    setTitle(resetTitle);
    setData(emptyData);
    setMemoryStatus('cleared');
    onPassportChange?.(resetTitle, emptyData);
  };

  const handleRestoreDefaults = () => {
    const defaultTitle = 'Hospital Communication Passport';
    const restoredData: HospitalPassportData = { ...DEFAULT_HOSPITAL_PASSPORT };
    setTitle(defaultTitle);
    setData(restoredData);
    setMemoryStatus('active');
    onPassportChange?.(defaultTitle, restoredData);
  };

  const handlePrint = () => {
    if (onRequestPrint) {
      onRequestPrint(title, data);
    } else {
      window.print();
    }
    onPrintComplete?.();
  };

  const anyOverflow = PASSPORT_QUADRANTS.some(
    (q) => data[q.key].length > MAX_SECTION_CHARS,
  );

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 sm:px-6 print:block print:min-h-0 print:bg-white print:p-0">
      {/* Top Studio Action Bar (Hidden on Print) */}
      <div className="no-print mx-auto mb-5 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-900">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {memoryStatus === 'cleared'
                ? 'Zero-PII Verified · Memory Wiped'
                : 'Zero-PII Verified · RAM Only'}
            </span>
          </span>

          {anyOverflow && (
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Trim long boxes to stay on 1 A4 page</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Load Template</span>
          </button>

          <button
            type="button"
            onClick={handleClearMemory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Clear Memory &amp; Reset</span>
          </button>

          {showPrintButton && (
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-xl bg-[#E36C2B] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#c85a1e]"
            >
              <Printer className="h-4 w-4" />
              <span>Print Passport (A4)</span>
            </button>
          )}
        </div>
      </div>

      {/* WYSIWYG A4 Paper Sheet (210mm × 297mm) */}
      <article
        aria-label="WYSIWYG A4 Hospital Communication Passport"
        className="mx-auto flex w-full max-w-[210mm] min-h-[297mm] flex-col justify-between rounded-xl border border-slate-300 bg-white p-6 sm:p-[12mm] text-slate-950 shadow-xl print:max-w-none print:min-h-0 print:rounded-none print:border-0 print:p-0 print:shadow-none"
      >
        <div className="space-y-4">
          {/* Header Banner + Hard-Locked Paramedic QR */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border-2 border-slate-900 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <img
                src="/symbols/spark-core/hospital.webp"
                alt="Hospital Passport"
                className="h-12 w-12 object-contain shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#B84710]">
                  Urgent Transfer &amp; Triage Grab Sheet · NHS Accessible Information Standard
                </p>
                <label htmlFor="wysiwyg-passport-title" className="sr-only">
                  Hospital Passport Title
                </label>
                <textarea
                  id="wysiwyg-passport-title"
                  rows={2}
                  value={title}
                  maxLength={64}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setMemoryStatus('active');
                    setTitle(nextTitle);
                    onPassportChange?.(nextTitle, data);
                  }}
                  placeholder="Hospital Communication Passport"
                  className="mt-0.5 w-full resize-none rounded border-0 bg-transparent p-0 text-lg sm:text-xl font-black leading-tight tracking-tight text-slate-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                <p className="mt-0.5 text-[11px] font-bold text-slate-600">
                  Zero-PII Handover · Issued {issuedDateLabel} · Review Due {reviewDateLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl border-2 border-slate-900 bg-white px-2.5 py-2 shrink-0 self-start sm:self-auto">
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="Scan for Paramedic Critical A&E Talker"
                  className="h-16 w-16 shrink-0 [image-rendering:pixelated]"
                />
              )}
              <div className="text-left leading-tight">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-950">
                  Scan to Talk
                </div>
                <div className="mt-0.5 text-[10px] font-bold text-[#B84710]">
                  A&amp;E Critical Board
                </div>
                <div className="mt-0.5 text-[9px] font-semibold text-slate-500">
                  EN · PL · RO · PA
                  <br />
                  Zero-PII · Offline
                </div>
              </div>
            </div>
          </div>

          {/* 4 Clinical Controlled Textarea Quadrants */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {PASSPORT_QUADRANTS.map((sec) => {
              const value = data[sec.key];
              const charCount = value.length;
              const isOver = charCount > MAX_SECTION_CHARS;
              const isNear = !isOver && charCount >= WARN_SECTION_CHARS;

              return (
                <section
                  key={sec.key}
                  className={`flex flex-col justify-between rounded-xl border-2 ${sec.accentBorder} bg-white p-4`}
                >
                  <div>
                    <div className="flex items-center gap-3 border-b border-slate-200 pb-2.5 mb-2.5">
                      <img
                        src={sec.iconSrc}
                        alt=""
                        aria-hidden="true"
                        className="h-10 w-10 object-contain shrink-0"
                      />
                      <div>
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${sec.badgeBg}`}
                        >
                          {sec.tag}
                        </span>
                        <h2 className="mt-0.5 text-sm font-black text-slate-950">
                          {sec.title}
                        </h2>
                      </div>
                    </div>

                    <label htmlFor={`passport-field-${sec.key}`} className="sr-only">
                      {sec.title}
                    </label>
                    <textarea
                      id={`passport-field-${sec.key}`}
                      rows={6}
                      value={value}
                      onChange={(e) => handleFieldChange(sec.key, e.target.value)}
                      placeholder={sec.placeholder}
                      className="w-full resize-none border-0 bg-transparent p-0 text-xs font-medium leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-0"
                    />
                  </div>

                  {/* Live A4 Fit Counter (Never Prints) */}
                  <div className="no-print mt-2 flex items-center justify-between border-t border-slate-100 pt-1.5 text-[10px] font-bold">
                    <span className="text-slate-400">Direct A4 edit</span>
                    <span
                      className={
                        isOver
                          ? 'text-rose-700'
                          : isNear
                            ? 'text-amber-700'
                            : 'text-slate-400'
                      }
                    >
                      {charCount}/{MAX_SECTION_CHARS} chars
                      {isOver ? ' · Over 1-page fit' : ''}
                    </span>
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        {/* Bottom Clinical & CQC Review Footer */}
        <div className="mt-4 space-y-2">
          <div className="rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-[11px] font-semibold text-slate-700">
            <strong>Ward &amp; Paramedic Note:</strong> Scan the top-right QR code with any phone
            for instant high-contrast touch-to-speak A&amp;E triage symbols (Yes, No, Pain,
            Toilet, Help, Finished) with home-language voice support.
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-[10px] font-bold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              <span>CQC Regulation 9 &amp; NHS Accessible Information Standard (AIS Step 6)</span>
            </span>
            <span>Next 3-Month Review: {reviewDateLabel}</span>
          </div>
        </div>
      </article>
    </div>
  );
};
