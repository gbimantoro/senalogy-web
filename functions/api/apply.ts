interface Env {
  RESEND_API_KEY?: string;
  WEBHOOK_URL?: string;
}

const MAX_CV_BYTES = 2 * 1024 * 1024; // 2 MB
const TARGET_EMAIL = 'pt@senalogy.com';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export const onRequest = async (context: { request: Request; env: Env }) => {
  if (context.request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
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
  const hybridReady = getStr('hybridReady', 40);
  const portfolioUrl = getStr('portfolioUrl', 300);
  const troubleshootingCase = getStr('troubleshootingCase', 6000);
  const testScenario1 = getStr('testScenario1', 8000);
  const testScenario2 = getStr('testScenario2', 8000);
  const testScenario3 = getStr('testScenario3', 8000);
  const testScenario4 = getStr('testScenario4', 8000);
  const testStartedAt = getStr('testStartedAt', 60);
  const testDurationFormatted = getStr('testDurationFormatted', 60);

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
  const headerBytes = new Uint8Array(cvBuffer.slice(0, 5));
  const headerStr = String.fromCharCode(...headerBytes);
  if (headerStr !== '%PDF-') {
    return jsonResponse({ ok: false, error: 'File yang diunggah bukan dokumen PDF yang valid.' }, 400);
  }

  const cvBase64 = arrayBufferToBase64(cvBuffer);
  const submittedAt = new Date().toISOString();
  const subject = `Lamaran – IT Technical Support Engineer – ${fullName}`;

  const plainSummary = [
    `Lamaran Baru: IT Technical Support Engineer (Hybrid & Visit)`,
    `Waktu Kirim: ${submittedAt}`,
    ``,
    `=== DATA KANDIDAT ===`,
    `Nama Lengkap: ${fullName}`,
    `Email: ${email}`,
    `No. WhatsApp/HP: ${phone}`,
    `Domisili: ${city}`,
    `Pengalaman IT: ${experienceYears}`,
    `Pendidikan: ${education || '-'}`,
    `Kesiapan Hybrid & Onsite Visit RS: ${hybridReady}`,
    `LinkedIn/GitHub/Portfolio: ${portfolioUrl || '-'}`,
    `File CV: ${fileName} (${Math.round(cvFile.size / 1024)} KB)`,
    `Mulai Tes: ${testStartedAt || '-'} | Durasi Pengerjaan: ${testDurationFormatted || '-'}`,
    ``,
    `=== KASUS INTEGRASI / TROUBLESHOOTING MENANTANG ===`,
    troubleshootingCase,
    ``,
    `=== JAWABAN TES TEKNIS LEVEL 2 ===`,
    `[Skenario 1 — 30%]`,
    testScenario1,
    ``,
    `[Skenario 2 — 25%]`,
    testScenario2,
    ``,
    `[Skenario 3 — 25%]`,
    testScenario3,
    ``,
    `[Skenario 4 — 20%]`,
    testScenario4,
  ].join('\n');

  let deliveredVia: 'email' | 'webhook' | 'mailto_fallback' = 'mailto_fallback';

  if (context.env.RESEND_API_KEY) {
    const htmlBody = `
      <h2>Lamaran Baru: IT Technical Support Engineer (Hybrid &amp; Visit)</h2>
      <p><strong>Waktu Kirim:</strong> ${escapeHtml(submittedAt)}</p>
      <p><strong>Mulai Tes:</strong> ${escapeHtml(testStartedAt || '-')} &bull; <strong>Durasi Pengerjaan:</strong> ${escapeHtml(testDurationFormatted || '-')}</p>
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;">
        <tr><td><strong>Nama</strong></td><td>${escapeHtml(fullName)}</td></tr>
        <tr><td><strong>Email</strong></td><td>${escapeHtml(email)}</td></tr>
        <tr><td><strong>WhatsApp/HP</strong></td><td>${escapeHtml(phone)}</td></tr>
        <tr><td><strong>Domisili</strong></td><td>${escapeHtml(city)}</td></tr>
        <tr><td><strong>Pengalaman</strong></td><td>${escapeHtml(experienceYears)}</td></tr>
        <tr><td><strong>Pendidikan</strong></td><td>${escapeHtml(education || '-')}</td></tr>
        <tr><td><strong>Kesiapan Hybrid &amp; Visit</strong></td><td>${escapeHtml(hybridReady)}</td></tr>
        <tr><td><strong>Portfolio</strong></td><td>${escapeHtml(portfolioUrl || '-')}</td></tr>
      </table>
      <h3>1–2 Kasus Integrasi / Troubleshooting Menantang</h3>
      <pre style="white-space:pre-wrap;font-family:sans-serif;">${escapeHtml(troubleshootingCase)}</pre>
      <h3>Jawaban Tes Teknis Level 2</h3>
      <h4>Skenario 1 (30%)</h4>
      <pre style="white-space:pre-wrap;font-family:sans-serif;">${escapeHtml(testScenario1)}</pre>
      <h4>Skenario 2 (25%)</h4>
      <pre style="white-space:pre-wrap;font-family:sans-serif;">${escapeHtml(testScenario2)}</pre>
      <h4>Skenario 3 (25%)</h4>
      <pre style="white-space:pre-wrap;font-family:sans-serif;">${escapeHtml(testScenario3)}</pre>
      <h4>Skenario 4 (20%)</h4>
      <pre style="white-space:pre-wrap;font-family:sans-serif;">${escapeHtml(testScenario4)}</pre>
    `;

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${context.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Senalogy Karir <karir@senalogy.com>',
        to: [TARGET_EMAIL],
        reply_to: email,
        subject,
        html: htmlBody,
        attachments: [{ filename: fileName, content: cvBase64 }],
      }),
    });

    if (!resendRes.ok) {
      return jsonResponse({ ok: false, error: 'Gagal mengirim email lamaran ke server.' }, 502);
    }
    deliveredVia = 'email';
  }

  if (context.env.WEBHOOK_URL) {
    const webhookRes = await fetch(context.env.WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submittedAt,
        role: 'IT Technical Support Engineer',
        fullName,
        email,
        phone,
        city,
        experienceYears,
        education,
        hybridReady,
        portfolioUrl,
        testStartedAt,
        testDurationFormatted,
        troubleshootingCase,
        testScenario1,
        testScenario2,
        testScenario3,
        testScenario4,
        cvFileName: fileName,
        cvSizeBytes: cvFile.size,
        cvPdfBase64: cvBase64,
      }),
    });
    if (webhookRes.ok && deliveredVia === 'mailto_fallback') {
      deliveredVia = 'webhook';
    }
  }

  const mailtoUrl = `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    plainSummary.slice(0, 1800) + '\n\n[Mohon lampirkan file CV PDF Anda: ' + fileName + ']',
  )}`;

  return jsonResponse({
    ok: true,
    delivery: deliveredVia,
    targetEmail: TARGET_EMAIL,
    fileName,
    fileSizeKb: Math.round(cvFile.size / 1024),
    mailtoUrl,
    plainSummary,
  });
};
