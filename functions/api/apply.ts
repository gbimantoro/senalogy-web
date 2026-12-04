import { jsonResponse, type RoomEnv } from '../lib/roomAuth';

const MAX_CV_BYTES = 2 * 1024 * 1024; // 2 MB

export const onRequest = async (context: { request: Request; env: RoomEnv }) => {
  if (context.request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  if (!context.env.DB || !context.env.CV_BUCKET) {
    return jsonResponse({ ok: false, error: 'Penyimpanan Cloudflare D1/R2 belum terhubung.' }, 500);
  }

  let form: FormData;
  try {
    form = await context.request.formData();
  } catch {
    return jsonResponse({ ok: false, error: 'Format pengiriman harus multipart/form-data.' }, 400);
  }

  const getStr = (key: string, maxLen = 8000) =>
    String(form.get(key) ?? '')
      .trim()
      .slice(0, maxLen);

  const fullName = getStr('fullName', 150);
  const email = getStr('email', 150);
  const phone = getStr('phone', 50);
  const city = getStr('city', 100);
  const experienceYears = getStr('experienceYears', 40);
  const education = getStr('education', 100);
  const hybridReady = getStr('hybridReady', 60);
  const portfolioUrl = getStr('portfolioUrl', 300);
  const troubleshootingCase = getStr('troubleshootingCase', 6000);
  const testScenario1 = getStr('testScenario1', 8000);
  const testScenario2 = getStr('testScenario2', 8000);
  const testScenario3 = getStr('testScenario3', 8000);
  const testScenario4 = getStr('testScenario4', 8000);
  const testStartedAt = getStr('testStartedAt', 60);
  const testDuration = getStr('testDurationFormatted', 60);

  if (
    !fullName ||
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !phone ||
    !city ||
    !experienceYears ||
    !hybridReady ||
    !troubleshootingCase ||
    !testScenario1 ||
    !testScenario2 ||
    !testScenario3 ||
    !testScenario4
  ) {
    return jsonResponse(
      { ok: false, error: 'Mohon lengkapi seluruh data kandidat, kasus troubleshooting, dan jawaban 4 skenario tes.' },
      400,
    );
  }

  const cvFile = form.get('cv');
  if (!(cvFile instanceof File) || cvFile.size === 0) {
    return jsonResponse({ ok: false, error: 'File CV (PDF) wajib diunggah.' }, 400);
  }
  if (cvFile.size > MAX_CV_BYTES) {
    return jsonResponse({ ok: false, error: 'Ukuran file CV melebihi batas maksimal 2 MB.' }, 400);
  }

  const fileName = (cvFile.name || 'cv.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
  const isPdfExt = fileName.toLowerCase().endsWith('.pdf');
  const isPdfMime = !cvFile.type || cvFile.type === 'application/pdf';
  if (!isPdfExt || !isPdfMime) {
    return jsonResponse({ ok: false, error: 'Format CV harus berupa file PDF (.pdf).' }, 400);
  }

  const cvBuffer = await cvFile.arrayBuffer();
  const headerStr = String.fromCharCode(...new Uint8Array(cvBuffer.slice(0, 5)));
  if (headerStr !== '%PDF-') {
    return jsonResponse({ ok: false, error: 'File yang diunggah bukan dokumen PDF yang valid.' }, 400);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const cvR2Key = `cv/${id}/${fileName}`;

  await context.env.CV_BUCKET.put(cvR2Key, cvBuffer, {
    httpMetadata: { contentType: 'application/pdf' },
    customMetadata: { fullName, email, applicationId: id },
  });

  await context.env.DB.prepare(
    `INSERT INTO applications (
      id, created_at, role, full_name, email, phone, city, experience_years,
      education, hybrid_ready, portfolio_url, test_started_at, test_duration,
      troubleshooting_case, test_scenario_1, test_scenario_2, test_scenario_3,
      test_scenario_4, cv_file_name, cv_size_bytes, cv_r2_key
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id,
      createdAt,
      'IT Technical Support Engineer',
      fullName,
      email,
      phone,
      city,
      experienceYears,
      education,
      hybridReady,
      portfolioUrl,
      testStartedAt,
      testDuration,
      troubleshootingCase,
      testScenario1,
      testScenario2,
      testScenario3,
      testScenario4,
      fileName,
      cvFile.size,
      cvR2Key,
    )
    .run();

  return jsonResponse({
    ok: true,
    applicationId: id,
    fileName,
    fileSizeKb: Math.round(cvFile.size / 1024),
  });
};
