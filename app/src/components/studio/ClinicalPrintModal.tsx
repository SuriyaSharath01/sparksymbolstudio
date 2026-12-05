import { useEffect, useState } from 'react';
import { Printer, ShieldCheck, X } from 'lucide-react';
import {
  DEFAULT_HOSPITAL_PASSPORT,
  type HospitalPassportData,
} from './HospitalGrabSheet';

export type ClinicalPrintFormat =
  | 'a4'
  | 'lanyard'
  | 'pecs-5cm'
  | 'hospital-passport'
  | 'environmental-signage'
  | 'accessible-survey'
  | 'gotalk-9'
  | 'gotalk-20'
  | 'topic-vocabulary'
  | 'topic-glossary'
  | 'topic-feelings'
  | 'topic-eal';

interface ClinicalPrintModalProps {
  initialFormat: ClinicalPrintFormat;
  initialTitle: string;
  availableFormats?: ClinicalPrintFormat[];
  zeroPii?: boolean;
  onClose: () => void;
  onPrint: (
    format: ClinicalPrintFormat,
    includeClinicalReviewFooter: boolean,
    title: string,
    passportData?: HospitalPassportData
  ) => void;
}

const PRINT_FORMATS: {
  id: ClinicalPrintFormat;
  title: string;
  description: string;
}[] = [
  {
    id: 'a4',
    title: 'A4 Wall Sheet',
    description: 'Full-page communication board with an editable header.',
  },
  {
    id: 'lanyard',
    title: 'Pocket Lanyard Cards',
    description: 'Six cards per A4 sheet with trim and punch-hole guides.',
  },
  {
    id: 'pecs-5cm',
    title: '5cm × 5cm PECS / Velcro Squares',
    description: 'True-size square tiles with dashed cut-lines.',
  },
  {
    id: 'hospital-passport',
    title: 'Hospital Passport (A4 Grab Sheet)',
    description: '1-page NHS AIS emergency handover for Communication, Sensory, Pain & Diet.',
  },
  {
    id: 'environmental-signage',
    title: 'Environmental Door / Room Signage (A4 Plaque)',
    description: 'High-contrast NHS AIS wayfinding and room identification sheet with bold headers.',
  },
  {
    id: 'accessible-survey',
    title: 'Accessible 5-Point Feedback Survey (A4)',
    description: 'Symbolised CQC / service-user feedback sheet with 5-point response strip.',
  },
  {
    id: 'gotalk-9',
    title: 'GoTalk 9+ Overlay (155mm × 145mm Die-Cut)',
    description: 'True-scale 3×3 hardware overlay with trim guides and top pull-tab notch.',
  },
  {
    id: 'gotalk-20',
    title: 'GoTalk 20+ Overlay (210mm × 148mm Die-Cut)',
    description: 'True-scale 5×4 hardware overlay calibrated for GoTalk 20+ devices.',
  },
  {
    id: 'topic-vocabulary',
    title: 'A4 Vocabulary Mat',
    description: 'Central topic tile with surrounding category tiles.',
  },
  {
    id: 'topic-glossary',
    title: '3-Column Symbolised Glossary',
    description: 'Word, plain English definition, and symbol.',
  },
  {
    id: 'topic-feelings',
    title: '5-Point Feelings & Co-Regulation Strip',
    description: 'Five calm regulation prompts with low-arousal visual cues.',
  },
  {
    id: 'topic-eal',
    title: 'Dual-Language EAL Card Sheet',
    description: 'English, selected community-language script, and symbol.',
  },
];

export function ClinicalPrintModal({
  initialFormat,
  initialTitle,
  availableFormats,
  zeroPii = false,
  onClose,
  onPrint,
}: ClinicalPrintModalProps) {
  const [format, setFormat] = useState<ClinicalPrintFormat>(initialFormat);
  const [title, setTitle] = useState(initialTitle);
  const [includeClinicalReviewFooter, setIncludeClinicalReviewFooter] = useState(true);
  const [passportData, setPassportData] = useState<HospitalPassportData>({
    ...DEFAULT_HOSPITAL_PASSPORT,
  });
  const isTopicPackFormat = format.startsWith('topic-');
  const printFormats = availableFormats
    ? PRINT_FORMATS.filter((option) => availableFormats.includes(option.id))
    : PRINT_FORMATS;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSelectFormat = (nextFormat: ClinicalPrintFormat) => {
    setFormat(nextFormat);
    if (
      nextFormat === 'hospital-passport' &&
      !title.toLowerCase().includes('passport')
    ) {
      setTitle('Hospital Communication Passport');
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm overflow-y-auto"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="clinical-print-modal-title"
        aria-modal="true"
        className="my-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6 max-h-[92vh] overflow-y-auto"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="clinical-print-modal-title" className="text-lg font-extrabold text-slate-900">
              Clinical Print &amp; Lanyard
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Choose a physical format. Print at 100% / Actual Size for accurate dimensions.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close print options"
            className="min-h-12 min-w-12 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className="mt-4 block text-xs font-bold text-slate-700" htmlFor="clinical-print-title">
          Sheet header
        </label>
        <input
          id="clinical-print-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          readOnly={zeroPii}
          className="mt-1.5 h-12 w-full rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
        />
        {zeroPii && (
          <p className="mt-1 text-[11px] text-slate-600">
            Zero-PII template: the pack title is fixed and no personal details are collected.
          </p>
        )}

        <fieldset className="mt-4 space-y-2">
          <legend className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
            Physical format
          </legend>
          {printFormats.map((option) => (
            <label
              key={option.id}
              className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                format === option.id
                  ? 'border-orange-400 bg-orange-50/70'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="clinical-print-format"
                value={option.id}
                checked={format === option.id}
                onChange={() => handleSelectFormat(option.id)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-orange-600"
              />
              <span>
                <span className="block text-sm font-bold text-slate-900">{option.title}</span>
                <span className="mt-0.5 block text-xs text-slate-600">{option.description}</span>
              </span>
            </label>
          ))}
        </fieldset>

        {format === 'hospital-passport' && (
          <div className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                Edit 1-Page Hospital Grab Sheet Sections
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                <ShieldCheck className="h-3 w-3" />
                Memory-Only · Zero-PII
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              Do not enter full names, dates of birth, or NHS numbers. Notes stay in memory for
              this printout only and clear when closed.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-800 mb-1">
                  1. How I Communicate
                </label>
                <textarea
                  rows={3}
                  value={passportData.communication}
                  onChange={(e) =>
                    setPassportData((prev) => ({ ...prev, communication: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-800 mb-1">
                  2. Sensory &amp; Calming Needs
                </label>
                <textarea
                  rows={3}
                  value={passportData.sensory}
                  onChange={(e) =>
                    setPassportData((prev) => ({ ...prev, sensory: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-800 mb-1">
                  3. How I Show Pain or Distress
                </label>
                <textarea
                  rows={3}
                  value={passportData.pain}
                  onChange={(e) =>
                    setPassportData((prev) => ({ ...prev, pain: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-800 mb-1">
                  4. Safety, Diet (IDDSI) &amp; Allergies
                </label>
                <textarea
                  rows={3}
                  value={passportData.safetyDiet}
                  onChange={(e) =>
                    setPassportData((prev) => ({ ...prev, safetyDiet: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 p-3">
          <input
            type="checkbox"
            checked={isTopicPackFormat || includeClinicalReviewFooter}
            onChange={(event) => setIncludeClinicalReviewFooter(event.target.checked)}
            disabled={isTopicPackFormat}
            className="mt-0.5 accent-orange-600"
          />
          <span>
            <span className="block text-xs font-bold text-slate-800">
              {isTopicPackFormat ? 'Automatic Clinical Review Footer' : 'Include Clinical Review Footer'}
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-500">
              {isTopicPackFormat
                ? 'CQC Regulation 9 / NHS Accessible Information Standard • review every 3 months.'
                : 'Governance dates and staff role only; no service-user details are added.'}
            </span>
          </span>
        </label>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 min-w-12 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() =>
              onPrint(
                format,
                isTopicPackFormat || includeClinicalReviewFooter,
                title,
                format === 'hospital-passport' ? passportData : undefined
              )
            }
            className="inline-flex min-h-12 min-w-12 items-center gap-2 rounded-xl bg-[#E36C2B] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#c85a1e] transition"
          >
            <Printer className="h-4 w-4" />
            <span>Print Sheet Now</span>
          </button>
        </div>
      </section>
    </div>
  );
}
