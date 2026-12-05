import { jsonResponse, type RoomEnv } from '../lib/roomAuth';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

function detectProofContentType(bytes: Uint8Array, fileName: string): string | null {
  const lower = fileName.toLowerCase();
  if (
    lower.endsWith('.pdf') &&
    bytes.length >= 5 &&
    String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-'
  ) {
    return 'application/pdf';
  }
  if (
    (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) &&
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg';
  }
  if (
    lower.endsWith('.png') &&
    bytes.length >= 4 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'image/png';
  }
  if (
    lower.endsWith('.webp') &&
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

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
  const lastSalary = getStr('lastSalary', 100);
  const expectedSalary = getStr('expectedSalary', 100);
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
    !lastSalary ||
    !expectedSalary ||
    !troubleshootingCase ||
    !testScenario1 ||
    !testScenario2 ||
    !testScenario3 ||
    !testScenario4
  ) {
    return jsonResponse(
      { ok: false, error: 'Mohon lengkapi seluruh data kandidat (termasuk gaji terakhir & ekspektasi pendapatan), kasus troubleshooting, dan jawaban 4 skenario tes.' },
      400,
    );
  }

  const cvFile = form.get('cv');
  if (!(cvFile instanceof File) || cvFile.size === 0) {
    return jsonResponse({ ok: false, error: 'File CV (PDF) wajib diunggah.' }, 400);
  }
  if (cvFile.size > MAX_FILE_BYTES) {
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
    return jsonResponse({ ok: false, error: 'File CV yang diunggah bukan dokumen PDF yang valid.' }, 400);
  }

  const proofFile = form.get('salaryProof');
  if (!(proofFile instanceof File) || proofFile.size === 0) {
    return jsonResponse({ ok: false, error: 'Foto/file bukti gaji terakhir wajib diunggah.' }, 400);
  }
  if (proofFile.size > MAX_FILE_BYTES) {
    return jsonResponse({ ok: false, error: 'Ukuran file bukti gaji melebihi batas maksimal 2 MB.' }, 400);
  }

  const proofFileName = (proofFile.name || 'bukti-gaji.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
  const proofBuffer = await proofFile.arrayBuffer();
  const proofMime = detectProofContentType(new Uint8Array(proofBuffer.slice(0, 16)), proofFileName);
  if (!proofMime) {
    return jsonResponse(
      { ok: false, error: 'Bukti gaji harus berupa foto valid (JPG, PNG, WebP) atau PDF.' },
      400,
    );
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const cvR2Key = `cv/${id}/${fileName}`;
  const proofR2Key = `salary-proof/${id}/${proofFileName}`;

  await Promise.all([
    context.env.CV_BUCKET.put(cvR2Key, cvBuffer, {
      httpMetadata: { contentType: 'application/pdf' },
      customMetadata: { fullName, email, applicationId: id },
    }),
    context.env.CV_BUCKET.put(proofR2Key, proofBuffer, {
      httpMetadata: { contentType: proofMime },
      customMetadata: { fullName, email, applicationId: id },
    }),
  ]);

  await context.env.DB.prepare(
    `INSERT INTO applications (
      id, created_at, role, full_name, email, phone, city, experience_years,
      education, hybrid_ready, portfolio_url, last_salary, expected_salary,
      salary_proof_file_name, salary_proof_size_bytes, salary_proof_r2_key,
      test_started_at, test_duration, troubleshooting_case,
      test_scenario_1, test_scenario_2, test_scenario_3, test_scenario_4,
      cv_file_name, cv_size_bytes, cv_r2_key
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      lastSalary,
      expectedSalary,
      proofFileName,
      proofFile.size,
      proofR2Key,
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
