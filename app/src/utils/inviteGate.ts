export const ACCESS_ENV_KEY = 'VITE_RUPAM_ACCESS_CODES';
export const ACCESS_SESSION_KEY = 'rupam_invite_access_v1';

export function getAllowedAccessCodes(): string[] {
  const plural = (import.meta.env.VITE_RUPAM_ACCESS_CODES as string | undefined) || '';
  const singular = (import.meta.env.VITE_RUPAM_ACCESS_CODE as string | undefined) || '';
  return `${plural},${singular}`
    .split(',')
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean);
}

export function isAccessGateEnabled(): boolean {
  return getAllowedAccessCodes().length > 0;
}

export function hasValidInviteSession(): boolean {
  if (!isAccessGateEnabled()) return true;
  try {
    const saved = (sessionStorage.getItem(ACCESS_SESSION_KEY) || '').trim().toUpperCase();
    return Boolean(saved && getAllowedAccessCodes().includes(saved));
  } catch {
    return false;
  }
}

export function unlockWithInviteCode(code: string): boolean {
  const allowed = getAllowedAccessCodes();
  const normalized = code.trim().toUpperCase();
  if (!normalized || !allowed.includes(normalized)) return false;
  try {
    sessionStorage.setItem(ACCESS_SESSION_KEY, normalized);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return true;
}

export function clearInviteSession(): void {
  try {
    sessionStorage.removeItem(ACCESS_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
