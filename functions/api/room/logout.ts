import { jsonResponse, SESSION_COOKIE } from '../../lib/roomAuth';

export const onRequest = async (context: { request: Request }) => {
  if (context.request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,
  });
};
