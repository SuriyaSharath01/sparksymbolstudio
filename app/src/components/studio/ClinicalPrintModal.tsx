import { useEffect, useState } from 'react';
import { Printer, X } from 'lucide-react';

export type ClinicalPrintFormat = 'a4' | 'lanyard' | 'pecs-5cm';

interface ClinicalPrintModalProps {
  initialFormat: ClinicalPrintFormat;
  initialTitle: string;
  onClose: () => void;
  onPrint: (
    format: ClinicalPrintFormat,
    includeClinicalReviewFooter: boolean,
    title: string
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
];

export function ClinicalPrintModal({
  initialFormat,
  initialTitle,
  onClose,
  onPrint,
}: ClinicalPrintModalProps) {
  const [format, setFormat] = useState<ClinicalPrintFormat>(initialFormat);
  const [title, setTitle] = useState(initialTitle);
  const [includeClinicalReviewFooter, setIncludeClinicalReviewFooter] = useState(true);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="no-print fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="clinical-print-modal-title"
        aria-modal="true"
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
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
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className="mt-5 block text-xs font-bold text-slate-700" htmlFor="clinical-print-title">
          Sheet header
        </label>
        <input
          id="clinical-print-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
        />

        <fieldset className="mt-5 space-y-2">
          <legend className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
            Physical format
          </legend>
          {PRINT_FORMATS.map((option) => (
            <label
              key={option.id}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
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
                onChange={() => setFormat(option.id)}
                className="mt-0.5 accent-orange-600"
              />
              <span>
                <span className="block text-sm font-bold text-slate-900">{option.title}</span>
                <span className="mt-0.5 block text-xs text-slate-600">{option.description}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <label className="mt-5 flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 p-3">
          <input
            type="checkbox"
            checked={includeClinicalReviewFooter}
            onChange={(event) => setIncludeClinicalReviewFooter(event.target.checked)}
            className="mt-0.5 accent-orange-600"
          />
          <span>
            <span className="block text-xs font-bold text-slate-800">
              Include Clinical Review Footer
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-500">
              Governance dates and staff role only; no service-user details are added.
            </span>
          </span>
        </label>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onPrint(format, includeClinicalReviewFooter, title)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E36C2B] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#c85a1e]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Sheet Now
          </button>
        </div>
      </section>
    </div>
  );
}
