export const ACCESS_ENV_KEY = 'VITE_RUPAM_ACCESS_CODES';
export const ACCESS_SESSION_KEY = 'rupam_invite_access_v1';

export interface RedeemResult {
  ok: boolean;
  reason?: string;
}

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = ((import.meta.env.VITE_SUPABASE_URL as string | undefined) || 'https://xcwfifeggehiudtnsgnx.supabase.co')
    .trim()
    .replace(/\/+$/, '');
  const anonKey = ((import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '').trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function getAllowedAccessCodes(): string[] {
  const plural = (import.meta.env.VITE_RUPAM_ACCESS_CODES as string | undefined) || '';
  const singular = (import.meta.env.VITE_RUPAM_ACCESS_CODE as string | undefined) || '';
  return `${plural},${singular}`
    .split(',')
    .map((item) => item.trim().toUpperCase())
    .filter(Boolean);
}

export function isAccessGateEnabled(): boolean {
  return Boolean(getSupabaseConfig()) || getAllowedAccessCodes().length > 0;
}

export function hasValidInviteSession(): boolean {
  if (!isAccessGateEnabled()) return true;
  try {
    const saved = (sessionStorage.getItem(ACCESS_SESSION_KEY) || '').trim().toUpperCase();
    return Boolean(saved);
  } catch {
    return false;
  }
}

export async function redeemInviteCode(code: string): Promise<RedeemResult> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { ok: false, reason: 'Enter an invite code to continue.' };
  }

  const supa = getSupabaseConfig();
  if (supa) {
    try {
      const res = await fetch(`${supa.url}/rest/v1/rpc/redeem_invite_code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: supa.anonKey,
          Authorization: `Bearer ${supa.anonKey}`,
        },
        body: JSON.stringify({ input_code: normalized }),
      });

      if (!res.ok) {
        return {
          ok: false,
          reason: 'Could not verify code right now. Please try again in a moment.',
        };
      }

      const data = (await res.json()) as { ok?: boolean; reason?: string };
      if (!data.ok) {
        return {
          ok: false,
          reason: data.reason || 'This invite code has already been used or is invalid.',
        };
      }

      try {
        sessionStorage.setItem(ACCESS_SESSION_KEY, normalized);
      } catch {
        // Ignore storage errors
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        reason: 'Network error checking code. Check your connection and retry.',
      };
    }
  }

  const allowed = getAllowedAccessCodes();
  if (!allowed.includes(normalized)) {
    return { ok: false, reason: 'Invalid invite code. Check spelling and try again.' };
  }
  try {
    sessionStorage.setItem(ACCESS_SESSION_KEY, normalized);
  } catch {
    // Ignore storage errors
  }
  return { ok: true };
}

export function clearInviteSession(): void {
  try {
    sessionStorage.removeItem(ACCESS_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}
