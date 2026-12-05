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
    'SELECT salary_proof_file_name, salary_proof_r2_key FROM applications WHERE id = ?',
  )
    .bind(id)
    .first<{ salary_proof_file_name: string | null; salary_proof_r2_key: string | null }>();

  if (!row || !row.salary_proof_r2_key) {
    return jsonResponse({ ok: false, error: 'Bukti gaji tidak ditemukan' }, 404);
  }

  const obj = await context.env.CV_BUCKET.get(row.salary_proof_r2_key);
  if (!obj) {
    return jsonResponse({ ok: false, error: 'File bukti gaji tidak ditemukan di R2' }, 404);
  }

  const safeName = (row.salary_proof_file_name || 'bukti-gaji').replace(/[^a-zA-Z0-9._-]/g, '_');
  const contentType = obj.httpMetadata?.contentType || 'application/octet-stream';
  return new Response(obj.body, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `inline; filename="${safeName}"`,
      'Cache-Control': 'no-store',
    },
  });
};
