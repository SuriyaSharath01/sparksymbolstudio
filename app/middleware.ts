export const config = {
  matcher: '/:path*',
};

const COOKIE_NAME = 'spark_pilot';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const SHOWCASE_PUBLIC_PATHS = new Set([
  '/',
  '/about-symbols',
  '/sectors/adult-social-care',
  '/sectors/nhs-health',
  '/sectors/send-education',
  '/sectors/families-carers',
  '/resources',
  '/trust',
  '/favicon.svg',
  '/icons.svg',
  '/robots.txt',
  '/sitemap.xml',
  '/googlee5685bd7868ef3d0.html',
]);

const SHOWCASE_LANDING_SYMBOLS = new Set([
  '/symbols/spark-core/i_me.svg',
  '/symbols/spark-core/my.webp',
  '/symbols/spark-core/you.svg',
  '/symbols/spark-core/your.webp',
  '/symbols/spark-core/we.svg',
  '/symbols/spark-core/yes.svg',
  '/symbols/spark-core/no.svg',
  '/symbols/spark-core/want.webp',
  '/symbols/spark-core/help.svg',
  '/symbols/spark-core/wait.svg',
  '/symbols/spark-core/calm.svg',
  '/symbols/spark-core/listen.svg',
  '/symbols/spark-core/ask.svg',
  '/symbols/spark-core/cup_of_tea.svg',
  '/symbols/spark-core/quiet_break.svg',
  '/symbols/spark-core/doctor.svg',
  '/symbols/spark-core/nurse.svg',
  '/symbols/spark-core/hospital.webp',
  '/symbols/spark-core/clinic.svg',
  '/symbols/spark-core/home.svg',
  '/symbols/spark-core/safe.svg',
  '/symbols/spark-core/stop.webp',
]);

function getEnv(key: string): string {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return (proc?.env?.[key] ?? '').trim();
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return toBase64Url(new Uint8Array(sig));
}

async function createSessionToken(secret: string): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = String(expiresAt);
  const sig = await signPayload(payload, secret);
  return `${payload}.${sig}`;
}

async function verifySessionToken(token: string | undefined, secret: string): Promise<boolean> {
  if (!token) return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const payload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expectedSig = await signPayload(payload, secret);
  return timingSafeEqual(providedSig, expectedSig);
}

function readCookie(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    if (part.slice(0, eqIdx).trim() === name) {
      return decodeURIComponent(part.slice(eqIdx + 1).trim());
    }
  }
  return undefined;
}

function sanitizeNextPath(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/__spark_')) {
    return '/';
  }
  return raw;
}

function isPublicInShowcaseMode(pathname: string): boolean {
  if (SHOWCASE_PUBLIC_PATHS.has(pathname)) return true;
  if (pathname.startsWith('/assets/') || pathname.startsWith('/fonts/')) return true;
  if (SHOWCASE_LANDING_SYMBOLS.has(pathname)) return true;
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderGateHtml(nextPath: string, errorMsg: string | null, misconfigured: boolean): string {
  const safeNext = escapeHtml(nextPath);
  const banner = misconfigured
    ? `<div role="alert" class="alert warn">Edge lock active: set <code>SPARK_PILOT_CODE</code> in Vercel Environment Variables to enable sign-in.</div>`
    : errorMsg
      ? `<div role="alert" class="alert err">${escapeHtml(errorMsg)}</div>`
      : '';

  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Spark Symbol Studio — Private Clinical Pilot</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background:
        radial-gradient(600px circle at 50% 18%, rgba(227, 108, 43, 0.14), transparent 70%),
        #0B0D11;
      color: #F8FAFC;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .card {
      width: 100%;
      max-width: 420px;
      background: #11141B;
      border: 1px solid rgba(255, 255, 255, 0.10);
      border-radius: 20px;
      padding: 32px 28px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 22px;
    }
    .wordmark {
      display: flex;
      flex-direction: column;
      line-height: 1;
    }
    .wordmark strong {
      font-size: 15px;
      font-weight: 900;
      letter-spacing: 0.2em;
      color: #FFFFFF;
    }
    .wordmark span {
      margin-top: 5px;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: rgba(252, 211, 77, 0.85);
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.10);
      border: 1px solid rgba(16, 185, 129, 0.28);
      color: #6EE7B7;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      margin-bottom: 14px;
    }
    h1 {
      margin: 0 0 8px 0;
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #FFFFFF;
    }
    p {
      margin: 0 0 22px 0;
      font-size: 13.5px;
      line-height: 1.55;
      color: #94A3B8;
    }
    label {
      display: block;
      font-size: 12px;
      font-weight: 700;
      color: #CBD5E1;
      margin-bottom: 8px;
    }
    input {
      width: 100%;
      min-height: 48px;
      padding: 12px 14px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: #0B0D11;
      color: #FFFFFF;
      font-size: 15px;
      font-weight: 600;
      letter-spacing: 0.06em;
      outline: none;
      margin-bottom: 14px;
    }
    input:focus {
      border-color: #F59E0B;
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.18);
    }
    button {
      width: 100%;
      min-height: 48px;
      border: 0;
      border-radius: 12px;
      background: linear-gradient(90deg, #E36C2B, #D45A1A);
      color: #FFFFFF;
      font-size: 14px;
      font-weight: 800;
      letter-spacing: 0.01em;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(227, 108, 43, 0.32);
    }
    button:hover { filter: brightness(1.07); }
    button:focus-visible { outline: 2px solid #FCD34D; outline-offset: 2px; }
    .alert {
      padding: 10px 12px;
      border-radius: 10px;
      font-size: 12.5px;
      font-weight: 600;
      line-height: 1.45;
      margin-bottom: 16px;
    }
    .alert.err {
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.35);
      color: #FCA5A5;
    }
    .alert.warn {
      background: rgba(245, 158, 11, 0.12);
      border: 1px solid rgba(245, 158, 11, 0.35);
      color: #FCD34D;
    }
    .footer {
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      font-size: 11.5px;
      color: #64748B;
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
  </style>
</head>
<body>
  <main class="card">
    <div class="brand">
      <svg width="40" height="40" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="56" height="56" rx="16" fill="#1C2538" stroke="#F59E0B" stroke-opacity="0.55" stroke-width="1.75"/>
        <path d="M32 13C33.4 25.2 35.8 27.6 48 29C35.8 30.4 33.4 32.8 32 45C30.6 32.8 28.2 30.4 16 29C28.2 27.6 30.6 25.2 32 13Z" fill="#F59E0B"/>
        <path d="M21 49.5C24.5 51.5 28.2 52.5 32 52.5C35.8 52.5 39.5 51.5 43 49.5" stroke="#FBBF24" stroke-opacity="0.8" stroke-width="2.25" stroke-linecap="round"/>
      </svg>
      <div class="wordmark">
        <strong>SPARK</strong>
        <span>Symbol Studio</span>
      </div>
    </div>

    <div class="pill">Zero-PII Offline PWA · UK Clinical Pilot</div>
    <h1>Private Pilot Access</h1>
    <p>Enter your assigned pilot access code to unlock Spark Symbol Studio and clinical symbol packs.</p>

    ${banner}

    <form method="POST" action="/__spark_auth">
      <input type="hidden" name="next" value="${safeNext}" />
      <label for="pilot-code">Pilot Access Code</label>
      <input
        id="pilot-code"
        name="code"
        type="password"
        autocomplete="one-time-code"
        placeholder="Enter access code"
        required
        autofocus
      />
      <button type="submit">Unlock Clinical Studio →</button>
    </form>

    <div class="footer">
      <span>NHS AIS Step 6 · CQC Reg 9</span>
      <span>Edge-Verified Session</span>
    </div>
  </main>
</body>
</html>`;
}

export default async function middleware(request: Request): Promise<Response | undefined> {
  const url = new URL(request.url);
  const lockMode = (getEnv('SPARK_LOCK_MODE') || 'stealth').toLowerCase();

  // Frictionless local development or explicit disable
  if (
    lockMode === 'off' ||
    ((url.hostname === 'localhost' || url.hostname === '127.0.0.1') &&
      getEnv('SPARK_FORCE_LOCAL_LOCK') !== '1')
  ) {
    return undefined;
  }

  const pilotCode = getEnv('SPARK_PILOT_CODE');
  const signingSecret = getEnv('SPARK_COOKIE_SECRET') || (pilotCode ? `spark-edge-gate-v1:${pilotCode}` : '');
  const isHttps = url.protocol === 'https:';
  const secureFlag = isHttps ? 'Secure; ' : '';

  // Logout helper
  if (url.pathname === '/__spark_logout') {
    return new Response(null, {
      status: 303,
      headers: {
        Location: '/',
        'Set-Cookie': `${COOKIE_NAME}=; HttpOnly; ${secureFlag}SameSite=Lax; Path=/; Max-Age=0`,
        'Cache-Control': 'private, no-store',
      },
    });
  }

  // Server-side code verification handler
  if (url.pathname === '/__spark_auth' && request.method === 'POST') {
    let submittedCode = '';
    let rawNext = '/';
    const contentType = request.headers.get('content-type') || '';
    try {
      if (contentType.includes('application/json')) {
        const body = (await request.json()) as { code?: string; next?: string };
        submittedCode = (body.code ?? '').trim();
        rawNext = body.next ?? '/';
      } else {
        const formData = await request.formData();
        submittedCode = String(formData.get('code') ?? '').trim();
        rawNext = String(formData.get('next') ?? '/');
      }
    } catch {
      // fall through as invalid submission
    }

    const nextPath = sanitizeNextPath(rawNext);
    if (pilotCode && signingSecret && timingSafeEqual(submittedCode, pilotCode)) {
      const token = await createSessionToken(signingSecret);
      return new Response(null, {
        status: 303,
        headers: {
          Location: nextPath,
          'Set-Cookie': `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; ${secureFlag}SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}`,
          'Cache-Control': 'private, no-store',
        },
      });
    }

    const redirectUrl = new URL(nextPath, url.origin);
    redirectUrl.searchParams.set('pilot_err', '1');
    return new Response(null, {
      status: 303,
      headers: {
        Location: `${redirectUrl.pathname}${redirectUrl.search}`,
        'Cache-Control': 'private, no-store',
      },
    });
  }

  // Always allow favicons & robots
  if (url.pathname === '/favicon.svg' || url.pathname === '/favicon.ico' || url.pathname === '/robots.txt') {
    return undefined;
  }

  // In showcase mode, allow public marketing pages & landing-page allowlisted symbols
  if (lockMode === 'showcase' && isPublicInShowcaseMode(url.pathname)) {
    return undefined;
  }

  // Verify signed HttpOnly session cookie
  const cookieToken = readCookie(request.headers.get('cookie'), COOKIE_NAME);
  if (signingSecret && (await verifySessionToken(cookieToken, signingSecret))) {
    return undefined;
  }

  // Block unauthenticated requests at the edge
  const accept = request.headers.get('accept') || '';
  const isHtmlNav =
    request.method === 'GET' &&
    (accept.includes('text/html') || !url.pathname.split('/').pop()?.includes('.'));

  if (!isHtmlNav) {
    return new Response('Unauthorized — Spark Private Clinical Pilot', {
      status: 401,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'private, no-store, max-age=0',
        'X-Robots-Tag': 'noindex, nofollow',
        'X-Spark-Gate': 'locked',
      },
    });
  }

  const cleanNext = new URL(url.pathname + url.search, url.origin);
  const hasError = cleanNext.searchParams.get('pilot_err') === '1';
  cleanNext.searchParams.delete('pilot_err');
  const nextPath = sanitizeNextPath(cleanNext.pathname + cleanNext.search);

  return new Response(
    renderGateHtml(
      nextPath,
      hasError ? 'Invalid access code. Check your pilot invite and try again.' : null,
      !pilotCode
    ),
    {
      status: 401,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'private, no-store, max-age=0',
        'X-Robots-Tag': 'noindex, nofollow',
        'X-Spark-Gate': 'locked',
      },
    }
  );
}
