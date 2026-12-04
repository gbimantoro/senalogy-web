import {
  createSessionToken,
  jsonResponse,
  SESSION_COOKIE,
  timingSafeEqual,
  verifyPassword,
  type RoomEnv,
} from '../../lib/roomAuth';

export const onRequest = async (context: { request: Request; env: RoomEnv }) => {
  if (context.request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const { ADMIN_USER, ADMIN_PASS_HASH, SESSION_SECRET } = context.env;
  if (!ADMIN_USER || !ADMIN_PASS_HASH || !SESSION_SECRET) {
    return jsonResponse({ ok: false, error: 'Konfigurasi admin belum lengkap.' }, 500);
  }

  let body: { username?: string; password?: string };
  try {
    body = await context.request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Body JSON tidak valid.' }, 400);
  }

  const username = String(body.username ?? '').trim();
  const password = String(body.password ?? '');

  const userOk = timingSafeEqual(username, ADMIN_USER);
  const passOk = await verifyPassword(password, ADMIN_PASS_HASH);

  if (!userOk || !passOk) {
    return jsonResponse({ ok: false, error: 'Username atau password salah.' }, 401);
  }

  const token = await createSessionToken(username, SESSION_SECRET);
  return jsonResponse(
    { ok: true, username },
    200,
    {
      'Set-Cookie': `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=43200`,
    },
  );
};
