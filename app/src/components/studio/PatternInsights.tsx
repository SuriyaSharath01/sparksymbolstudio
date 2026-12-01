import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Clock,
  Trash2,
  Download,
  Zap,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  SunMoon,
} from 'lucide-react';
import {
  clearPBSLogsForProfile,
  getPBSLogs,
  sanitizeCSVValue,
  seedSampleShiftData,
  type PBSEvent,
} from '../../utils/pbsLogger';
import { useCalmState } from '../../context/CalmStateContext';

const SHIFTS: PBSEvent['shiftWindow'][] = [
  'Morning (06-11)',
  'Midday (11-16)',
  'Evening (16-21)',
  'Night (21-06)',
];

export const PatternInsights: React.FC<{
  activeProfileId: string;
  onPrescribeCalmBoard: (triggerWindow: string) => void;
}> = ({ activeProfileId, onPrescribeCalmBoard }) => {
  const { lowArousal, setLowArousal } = useCalmState();
  const [logs, setLogs] = useState<PBSEvent[]>(() =>
    getPBSLogs().filter((l) => l.profileId === activeProfileId),
  );
  const [copiedHandover, setCopiedHandover] = useState<boolean>(false);

  useEffect(() => {
    setLogs(getPBSLogs().filter((l) => l.profileId === activeProfileId));
  }, [activeProfileId]);

  const { shiftStats, maxCount, peakShift, recoveryRate, totalDistress } = useMemo(() => {
    const stats = SHIFTS.map((shift) => {
      const items = logs.filter((l) => l.shiftWindow === shift);
      const distress = items.filter((l) =>
        ['overwhelmed', 'anxious', 'stop_tap_repeated'].includes(l.type),
      ).length;
      const settled = items.filter((l) => l.type === 'settled').length;
      return { shift, distress, settled };
    });

    const highest = Math.max(1, ...stats.map((s) => s.distress));
    const topShift = [...stats].sort((a, b) => b.distress - a.distress)[0];

    const distressTotal = stats.reduce((acc, curr) => acc + curr.distress, 0);
    const settledTotal = stats.reduce((acc, curr) => acc + curr.settled, 0);
    const recovery =
      distressTotal > 0 ? Math.min(100, Math.round((settledTotal / distressTotal) * 100)) : 0;

    return {
      shiftStats: stats,
      maxCount: highest,
      peakShift: topShift.distress > 0 ? topShift.shift : null,
      recoveryRate: recovery,
      totalDistress: distressTotal,
    };
  }, [logs]);

  const handleExportCSV = () => {
    const headers = ['Timestamp', 'Shift Window', 'Event Type', 'Profile ID'];
    const rows = logs.map((l) => [
      sanitizeCSVValue(new Date(l.timestamp).toISOString()),
      sanitizeCSVValue(l.shiftWindow),
      sanitizeCSVValue(l.type),
      sanitizeCSVValue(l.profileId),
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PBS_Log_${activeProfileId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    clearPBSLogsForProfile(activeProfileId);
    setLogs([]);
  };

  const handleSeedSample = () => {
    const updated = seedSampleShiftData(activeProfileId);
    setLogs(updated);
  };

  const handleCopyHandover = async () => {
    const windowLabel = peakShift ?? 'General';
    const summary = `Zero-PII PBS Summary (Profile ${activeProfileId.slice(0, 8)}): ${totalDistress} sensory check-ins/break events; peak window ${windowLabel}; settled recovery rate ${recoveryRate}%.`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedHandover(true);
      window.setTimeout(() => setCopiedHandover(false), 2000);
    } catch {}
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Shift Analytics · {activeProfileId.slice(0, 8)}</span>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Zero-PII local shift windows &amp; de-escalation recovery.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLowArousal(!lowArousal)}
            className={`min-h-9 px-2.5 py-1 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 transition-colors ${
              lowArousal
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
            title="Toggle global Low-Arousal mode"
          >
            <SunMoon className="h-3.5 w-3.5" />
            <span>{lowArousal ? 'Calm ON' : 'Calm'}</span>
          </button>
          {logs.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleCopyHandover}
                className="min-h-9 min-w-9 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 inline-flex items-center justify-center"
                title="Copy handover note"
              >
                {copiedHandover ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                className="min-h-9 min-w-9 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-teal-700 inline-flex items-center justify-center"
                title="Export CSV for CQC/AIS"
              >
                <Download className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="min-h-9 min-w-9 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-rose-600 inline-flex items-center justify-center"
                title="Clear profile logs"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-2.5">
          <p className="text-sm font-bold text-slate-800">No shift logs for this profile yet</p>
          <p className="text-xs text-slate-600 max-w-xs mx-auto">
            Check-ins in Calm Space, Sanctuary, or 3 break taps in Kiosk build local shift patterns automatically.
          </p>
          <button
            type="button"
            onClick={handleSeedSample}
            className="min-h-10 inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3.5 py-2 text-xs font-extrabold text-teal-900 hover:bg-teal-100 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Load Sample Shift Data</span>
          </button>
        </div>
      ) : (
        <>
          {peakShift && (
            <div className="flex flex-col gap-2 rounded-xl bg-teal-50 border border-teal-200/80 px-3.5 py-3 text-teal-950">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Clock className="h-4 w-4 shrink-0 text-teal-700" />
                <span>
                  Highest window: <strong>{peakShift}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Settled recovery: <strong>{recoveryRate}%</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => onPrescribeCalmBoard(peakShift)}
                className="min-h-11 mt-1 flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-teal-800 transition-colors"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>Build Pre-emptive Board for {peakShift.split(' ')[0]}</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-4 gap-2 items-end h-36 pt-4 px-1 border-b border-slate-100">
            {shiftStats.map((item) => {
              const heightPct =
                item.distress === 0 ? 6 : Math.max(16, Math.round((item.distress / maxCount) * 100));
              return (
                <div
                  key={item.shift}
                  className="flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <span className="text-[10px] font-bold text-slate-500">
                    {item.distress > 0 ? item.distress : ''}
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full max-w-[28px] rounded-t-lg ${
                      item.distress > 2
                        ? 'bg-rose-500'
                        : item.distress > 0
                          ? 'bg-amber-400'
                          : 'bg-slate-200'
                    }`}
                  />
                  <span className="text-[10px] font-bold text-slate-700 text-center leading-tight">
                    {item.shift.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};
