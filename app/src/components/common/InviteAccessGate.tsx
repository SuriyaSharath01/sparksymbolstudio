import React, { useState } from 'react';
import { KeyRound, Lock, ArrowRight } from 'lucide-react';
import { redeemInviteCode } from '../../utils/inviteGate';

interface InviteAccessGateProps {
  onUnlocked: () => void;
  title?: string;
  subtitle?: string;
}

export const InviteAccessGate: React.FC<InviteAccessGateProps> = ({
  onUnlocked,
  title = 'Private Preview Access',
  subtitle = 'Enter your single-use invite code to open this preview.',
}) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const result = await redeemInviteCode(code);
      if (result.ok) {
        onUnlocked();
      } else {
        setError(result.reason || 'Invalid or already used invite code.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-lg space-y-5">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-[#FAF9F6] text-[#D45A1A]">
          <Lock className="h-5 w-5" />
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#D45A1A]">
            Rupam · One-Time Invite
          </p>
          <h1 className="text-2xl font-black tracking-tight text-slate-950">{title}</h1>
          <p className="text-sm text-slate-600 leading-relaxed">{subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label htmlFor="rupam-invite-code-input" className="block text-xs font-bold text-slate-700">
            Single-Use Invite Code
          </label>
          <div className="relative">
            <KeyRound className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="rupam-invite-code-input"
              type="text"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. RUPAM-01-8K4M"
              className="min-h-12 w-full rounded-2xl border border-slate-300 bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-sm font-bold tracking-wider uppercase text-slate-950 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-bold text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#D45A1A] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#b84710] disabled:opacity-60 transition cursor-pointer"
          >
            <span>{submitting ? 'Checking Code…' : 'Unlock Preview'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
