export interface RoomEnv {
  DB: D1Database;
  CV_BUCKET: R2Bucket;
  ADMIN_USER?: string;
  ADMIN_PASS_HASH?: string;
  SESSION_SECRET?: string;
}

export const SESSION_COOKIE = 'senalogy_room_session';
const SESSION_TTL_SEC = 60 * 60 * 12; // 12 hours

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const data = new TextEncoder().encode(salt + password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return timingSafeEqual(toHex(digest), expectedHex);
}

async function hmacSign(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return toHex(sig);
}

export async function createSessionToken(username: string, secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const payload = `${username}|${exp}`;
  const sig = await hmacSign(payload, secret);
  return `${btoa(payload)}.${sig}`;
}

export async function verifySessionCookie(request: Request, secret?: string): Promise<string | null> {
  if (!secret) return null;
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  if (!match) return null;

  const [b64, sig] = match[1].split('.');
  if (!b64 || !sig) return null;

  let payload = '';
  try {
    payload = atob(b64);
  } catch {
    return null;
  }

  const [username, expStr] = payload.split('|');
  const exp = Number(expStr);
  if (!username || !exp || Math.floor(Date.now() / 1000) > exp) {
    return null;
  }

  const expectedSig = await hmacSign(payload, secret);
  return timingSafeEqual(sig, expectedSig) ? username : null;
}

export function jsonResponse(body: Record<string, unknown>, status = 200, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}
