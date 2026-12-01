export type PBSEventType = 'overwhelmed' | 'anxious' | 'sanctuary_opened' | 'stop_tap_repeated' | 'settled';

export interface PBSEvent {
  profileId: string;
  timestamp: number;
  dayOfWeek: number;
  hourOfDay: number;
  shiftWindow: 'Morning (06-11)' | 'Midday (11-16)' | 'Evening (16-21)' | 'Night (21-06)';
  type: PBSEventType;
}

const STORAGE_KEY = 'spark_pbs_anonymous_logs';
const MAX_LOGS = 1000;

export const getShiftWindow = (hour: number): PBSEvent['shiftWindow'] => {
  if (hour >= 6 && hour < 11) return 'Morning (06-11)';
  if (hour >= 11 && hour < 16) return 'Midday (11-16)';
  if (hour >= 16 && hour < 21) return 'Evening (16-21)';
  return 'Night (21-06)';
};

export const logPBSEvent = (type: PBSEventType, profileId: string = 'default'): void => {
  if (typeof window === 'undefined') return;
  const now = new Date();
  const entry: PBSEvent = {
    profileId,
    timestamp: now.getTime(),
    dayOfWeek: now.getDay(),
    hourOfDay: now.getHours(),
    shiftWindow: getShiftWindow(now.getHours()),
    type,
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const logs: PBSEvent[] = raw ? JSON.parse(raw) : [];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...logs, entry].slice(-MAX_LOGS)));
  } catch {}
};

export const getPBSLogs = (): PBSEvent[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

export const clearPBSLogsForProfile = (profileId: string): void => {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const logs: PBSEvent[] = raw ? JSON.parse(raw) : [];
    const filtered = logs.filter((log) => log.profileId !== profileId);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch {}
};

export const sanitizeCSVValue = (value: string | number): string => {
  const str = String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const seedSampleShiftData = (profileId: string = 'default'): PBSEvent[] => {
  if (typeof window === 'undefined') return [];
  const now = Date.now();
  const sample: PBSEvent[] = [
    {
      profileId,
      timestamp: now - 3 * 3600 * 1000,
      dayOfWeek: new Date(now).getDay(),
      hourOfDay: 14,
      shiftWindow: 'Midday (11-16)',
      type: 'anxious',
    },
    {
      profileId,
      timestamp: now - 2 * 3600 * 1000,
      dayOfWeek: new Date(now).getDay(),
      hourOfDay: 17,
      shiftWindow: 'Evening (16-21)',
      type: 'overwhelmed',
    },
    {
      profileId,
      timestamp: now - 90 * 60 * 1000,
      dayOfWeek: new Date(now).getDay(),
      hourOfDay: 17,
      shiftWindow: 'Evening (16-21)',
      type: 'stop_tap_repeated',
    },
    {
      profileId,
      timestamp: now - 60 * 60 * 1000,
      dayOfWeek: new Date(now).getDay(),
      hourOfDay: 18,
      shiftWindow: 'Evening (16-21)',
      type: 'settled',
    },
  ];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const existing: PBSEvent[] = raw ? JSON.parse(raw) : [];
    const next = [...existing, ...sample].slice(-MAX_LOGS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next.filter((item) => item.profileId === profileId);
  } catch {
    return sample;
  }
};
