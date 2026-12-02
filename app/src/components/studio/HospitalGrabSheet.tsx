import React from 'react';

export interface HospitalPassportData {
  communication: string;
  sensory: string;
  pain: string;
  safetyDiet: string;
}

export const DEFAULT_HOSPITAL_PASSPORT: HospitalPassportData = {
  communication:
    'I understand best with short, plain-English sentences and visual symbols. Please give me 5–10 seconds to process before repeating a question. I communicate using pointing, facial expression, and my symbol lanyard.',
  sensory:
    'Bright ward lights, sudden alarms, and crowded waiting areas can cause sensory overload. Dimming lights, speaking calmly one person at a time, and offering a quiet corner helps me stay regulated.',
  pain:
    'I may not tell you verbally when I am in pain. Look out for changes in my behaviour—such as withdrawal, restlessness, guarding my stomach/head, or refusing food and drink.',
  safetyDiet:
    'Check my IDDSI food and fluid consistency level before offering meals or drinks. Keep essential comfort items within reach and explain any clinical observation before touching.',
};

interface HospitalGrabSheetProps {
  title: string;
  createdDate: string;
  data: HospitalPassportData;
}

const PASSPORT_SECTIONS: {
  key: keyof HospitalPassportData;
  title: string;
  tag: string;
  iconSrc: string;
  accentBorder: string;
  badgeBg: string;
}[] = [
  {
    key: 'communication',
    title: '1. How I Communicate',
    tag: 'NHS AIS · Understanding & Expression',
    iconSrc: '/symbols/spark-core/ask.svg',
    accentBorder: 'border-amber-500',
    badgeBg: 'bg-amber-50 text-amber-950',
  },
  {
    key: 'sensory',
    title: '2. Sensory & Calming Needs',
    tag: 'Triggers & Co-Regulation',
    iconSrc: '/symbols/spark-core/calm.svg',
    accentBorder: 'border-sky-600',
    badgeBg: 'bg-sky-50 text-sky-950',
  },
  {
    key: 'pain',
    title: '3. How I Show Pain or Distress',
    tag: 'Behavioural & Physical Signs',
    iconSrc: '/symbols/spark-core/help.svg',
    accentBorder: 'border-rose-600',
    badgeBg: 'bg-rose-50 text-rose-950',
  },
  {
    key: 'safetyDiet',
    title: '4. Safety, Diet (IDDSI) & Allergies',
    tag: 'Clinical & Swallow Safety',
    iconSrc: '/symbols/spark-core/eat.webp',
    accentBorder: 'border-emerald-600',
    badgeBg: 'bg-emerald-50 text-emerald-950',
  },
];

export const HospitalGrabSheet: React.FC<HospitalGrabSheetProps> = ({
  title,
  createdDate,
  data,
}) => {
  return (
    <div className="hospital-grab-sheet space-y-4 text-slate-950">
      <div className="flex items-center justify-between gap-4 rounded-xl border-2 border-slate-900 bg-slate-50 px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src="/symbols/spark-core/hospital.webp"
            alt="Hospital Passport"
            className="h-12 w-12 object-contain shrink-0"
          />
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-[#B84710]">
              Urgent Transfer &amp; Triage Grab Sheet · NHS Accessible Information Standard
            </p>
            <h1 className="text-xl font-black tracking-tight text-slate-950">
              {title || 'Hospital Communication Passport'}
            </h1>
          </div>
        </div>
        <div className="text-right text-[11px] font-bold text-slate-600 shrink-0">
          <div>Zero-PII Clinical Handover</div>
          <div>{createdDate}</div>
        </div>
      </div>

      <div className="hospital-passport-grid grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {PASSPORT_SECTIONS.map((sec) => (
          <section
            key={sec.key}
            className={`hospital-passport-card flex flex-col justify-between rounded-xl border-2 ${sec.accentBorder} bg-white p-4`}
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
                  <h2 className="mt-0.5 text-sm font-black text-slate-950">{sec.title}</h2>
                </div>
              </div>
              <p className="whitespace-pre-line text-xs leading-relaxed font-medium text-slate-800">
                {data[sec.key]}
              </p>
            </div>
          </section>
        ))}
      </div>

      <div className="rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-[11px] font-semibold text-slate-700">
        <strong>Ward &amp; Paramedic Note:</strong> Keep this laminated sheet visible at bedside or
        on wheelchair/mobility bag. Pair with verbal handover from accompanying support staff.
      </div>
    </div>
  );
};
