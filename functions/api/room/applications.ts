import { jsonResponse, verifySessionCookie, type RoomEnv } from '../../lib/roomAuth';

export const onRequest = async (context: { request: Request; env: RoomEnv }) => {
  if (context.request.method !== 'GET') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const user = await verifySessionCookie(context.request, context.env.SESSION_SECRET);
  if (!user) {
    return jsonResponse({ ok: false, error: 'Unauthorized' }, 401);
  }

  const { results } = await context.env.DB.prepare(
    `SELECT id, created_at, role, full_name, email, phone, city, experience_years,
            education, hybrid_ready, portfolio_url, last_salary, expected_salary,
            salary_proof_file_name, salary_proof_size_bytes,
            test_started_at, test_duration, troubleshooting_case,
            test_scenario_1, test_scenario_2, test_scenario_3, test_scenario_4,
            cv_file_name, cv_size_bytes
     FROM applications
     ORDER BY created_at DESC
     LIMIT 200`,
  ).all();

  return jsonResponse({ ok: true, user, applications: results ?? [] });
};
