import React, { useEffect, useState } from 'react';

interface ParkedThought {
  id: string;
  text: string;
  createdAt: string;
}

interface ParkItPocketProps {
  variant?: 'floating' | 'docked';
}

const STORAGE_KEY = 'spark_park_it_thoughts_v1';

export const ParkItPocket: React.FC<ParkItPocketProps> = ({ variant = 'floating' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [thoughts, setThoughts] = useState<ParkedThought[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(thoughts));
    } catch {
      // Ignore storage quota errors
    }
  }, [thoughts]);

  const handleParkThought = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    const now = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setThoughts((prev) => [
      { id: `${Date.now()}`, text: trimmed, createdAt: now },
      ...prev,
    ]);
    setDraft('');
  };

  const removeThought = (id: string) => {
    setThoughts((prev) => prev.filter((t) => t.id !== id));
  };

  const isDocked = variant === 'docked';

  const panel = (
    <div
      className={
        isDocked
          ? 'absolute bottom-full right-0 mb-2 z-50 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:w-96'
          : 'w-80 rounded-2xl border-2 border-slate-900 bg-amber-50 p-4 shadow-2xl sm:w-96'
      }
    >
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900">Park It Pocket</h3>
          <p className="text-[11px] font-medium text-slate-500">
            Drop stray thoughts here so you stay on your current step.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          Hide
        </button>
      </div>

      <form onSubmit={handleParkThought} className="mt-3 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write thought & park it..."
          className="min-h-[38px] flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#D45A1A] focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-[38px] rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white hover:bg-slate-800"
        >
          Park
        </button>
      </form>

      <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
        {thoughts.length === 0 ? (
          <p className="py-3 text-center text-xs text-slate-400">
            Nothing parked yet. Keep your focus clear.
          </p>
        ) : (
          thoughts.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs"
            >
              <div>
                <p className="font-semibold text-slate-900">{item.text}</p>
                <span className="text-[10px] font-semibold text-slate-400">
                  Parked at {item.createdAt}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeThought(item.id)}
                aria-label="Clear parked thought"
                className="rounded px-1.5 py-0.5 text-[11px] font-bold text-slate-500 hover:bg-red-50 hover:text-red-700"
              >
                Done
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );

  if (isDocked) {
    return (
      <div className="relative print:hidden">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
            isOpen
              ? 'border-amber-400 bg-amber-100 text-amber-950'
              : 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
          }`}
        >
          <span>Park It</span>
          {thoughts.length > 0 && (
            <span className="rounded-full bg-slate-900 px-1.5 py-0.2 text-[10px] font-extrabold text-white">
              {thoughts.length}
            </span>
          )}
        </button>
        {isOpen && panel}
      </div>
    );
  }

  return (
    <aside className="fixed bottom-2.5 right-3 z-40 print:hidden">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1.5 rounded-full border border-slate-900 bg-amber-300 px-3.5 py-1.5 text-xs font-black text-slate-950 shadow-md transition hover:bg-amber-200"
        >
          <span>Park It</span>
          {thoughts.length > 0 && (
            <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-white">
              {thoughts.length}
            </span>
          )}
        </button>
      ) : (
        panel
      )}
    </aside>
  );
};
