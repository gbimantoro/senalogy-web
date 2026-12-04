import { jsonResponse, verifySessionCookie, type RoomEnv } from '../../lib/roomAuth';

export const onRequest = async (context: { request: Request; env: RoomEnv }) => {
  if (context.request.method !== 'GET') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const user = await verifySessionCookie(context.request, context.env.SESSION_SECRET);
  if (!user) {
    return jsonResponse({ ok: false, error: 'Unauthorized' }, 401);
  }

  const url = new URL(context.request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) {
    return jsonResponse({ ok: false, error: 'Missing application id' }, 400);
  }

  const row = await context.env.DB.prepare(
    'SELECT cv_file_name, cv_r2_key FROM applications WHERE id = ?',
  )
    .bind(id)
    .first<{ cv_file_name: string; cv_r2_key: string }>();

  if (!row) {
    return jsonResponse({ ok: false, error: 'Not found' }, 404);
  }

  const obj = await context.env.CV_BUCKET.get(row.cv_r2_key);
  if (!obj) {
    return jsonResponse({ ok: false, error: 'CV file not found in R2' }, 404);
  }

  const safeName = row.cv_file_name.replace(/[^a-zA-Z0-9._-]/g, '_');
  return new Response(obj.body, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${safeName}"`,
      'Cache-Control': 'no-store',
    },
  });
};
