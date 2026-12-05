import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';

const MAX_CV_BYTES = 2 * 1024 * 1024; // 2 MB

interface SubmitResult {
  ok: boolean;
  applicationId: string;
  fileName: string;
  fileSizeKb: number;
}

const SCENARIOS = [
  {
    id: 'testScenario1',
    title: 'Skenario 1: Data Transaksi/Order Masuk di Sistem A, tetapi Tidak Muncul di Sistem B',
    weight: 'Bobot 30%',
    situation:
      'Pengguna di bagian pendaftaran baru saja membuat order/transaksi baru di Sistem Utama. Secara tampilan di Sistem Utama transaksi berhasil tersimpan, tetapi pada aplikasi/modul tujuan di unit lain data tersebut tidak muncul.',
    questions: [
      'Susun urutan pengecekan Anda secara runtut dari sisi pengirim data, jalur/service integrasi, database, hingga tampilan aplikasi tujuan.',
      'Bagaimana cara Anda membedakan apakah kendala ini disebabkan oleh: (a) service/proses integrasi berhenti atau hang, (b) kesalahan mapping/format data (kode item/ID tidak cocok), atau (c) bug pada logika aplikasi?',
      'Apa langkah kerja sementara (workaround) yang dapat Anda lakukan agar antrean operasional pengguna tidak terhambat selama investigasi berlangsung?',
    ],
    placeholder: 'Tuliskan jawaban sistematis Anda untuk Skenario 1...',
  },
  {
    id: 'testScenario2',
    title: 'Skenario 2: Pengiriman Data/File Gagal dan Ketidaksesuaian Identitas Data',
    weight: 'Bobot 25%',
    situation:
      'Perangkat atau aplikasi pengirim di jaringan lokal melaporkan kegagalan pengiriman paket/file data ke server tujuan (send failed / timeout). Pada kasus terpisah, ada data yang berhasil masuk ke server tujuan tetapi identitas/ID-nya tidak cocok dengan data registrasi awal.',
    questions: [
      'Untuk kasus pengiriman gagal/timeout, aspek jaringan, konfigurasi koneksi, layanan tujuan, dan penyimpanan apa saja yang akan Anda periksa terlebih dahulu?',
      'Untuk kasus data masuk dengan identitas/ID tidak sesuai, mengapa tindakan langsung menimpa atau menghapus data secara sembarangan berisiko tinggi, dan langkah verifikasi apa yang perlu dilakukan sebelum perbaikan data?',
    ],
    placeholder: 'Tuliskan jawaban Anda untuk Skenario 2...',
  },
  {
    id: 'testScenario3',
    title: 'Skenario 3: Aplikasi Terasa Lambat dan Integrasi Layanan Eksternal Gagal',
    weight: 'Bobot 25%',
    situation:
      'Sejumlah pengguna melaporkan bahwa pembukaan/pemrosesan data berukuran besar di aplikasi web berjalan sangat lambat. Di saat yang sama, fitur integrasi menuju layanan eksternal/API pihak ketiga mulai sering mengembalikan error atau timeout.',
    questions: [
      'Bagaimana cara Anda memisahkan apakah lambatnya aplikasi berasal dari jaringan lokal/LAN/bandwidth, performa server/storage/database, atau sisi perangkat/browser pengguna?',
      'Untuk integrasi layanan eksternal yang gagal, parameter dan bukti apa saja yang Anda periksa pertama kali (kredensial/token/konfigurasi, validitas payload, koneksi keluar/DNS/firewall, atau status respons layanan eksternal)?',
    ],
    placeholder: 'Tuliskan jawaban Anda untuk Skenario 3...',
  },
  {
    id: 'testScenario4',
    title: 'Skenario 4: Persiapan Kunjungan Lapangan (Visit) & Eskalasi Level 2',
    weight: 'Bobot 20%',
    situation:
      'Integrasi di lokasi klien berjalan tidak stabil (intermittent) setelah dilakukan perubahan pada jaringan internal klien, sehingga Anda dijadwalkan melakukan kunjungan langsung (visit) dan mungkin perlu berkoordinasi dengan tim engineering internal.',
    questions: [
      'Sebelum berangkat visit, informasi, akses, dan perlengkapan/checklist apa yang Anda siapkan atau konfirmasikan terlebih dahulu agar kunjungan efektif?',
      'Jika masalah memerlukan eskalasi ke tim engineering senior/inti, informasi minimum apa saja yang wajib Anda sertakan dalam laporan eskalasi agar tim penerima bisa langsung menindaklanjuti tanpa mengulang investigasi dari nol?',
    ],
    placeholder: 'Tuliskan jawaban Anda untuk Skenario 4...',
  },
] as const;

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function CareerApplyForm() {
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofError, setProofError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Accordion state: all closed initially
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [startedAtIso, setStartedAtIso] = useState<string>('');
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  useEffect(() => {
    if (startedAtMs === null || result) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAtMs) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [startedAtMs, result]);

  function toggleScenario(id: string) {
    if (startedAtMs === null) {
      const now = Date.now();
      setStartedAtMs(now);
      setStartedAtIso(new Date(now).toISOString());
    }
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setCvError('');
    const file = e.target.files?.[0] || null;
    if (!file) {
      setCvFile(null);
      return;
    }
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setCvFile(null);
      setCvError('Format file harus PDF (.pdf).');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setCvFile(null);
      setCvError(
        `Ukuran file ${(file.size / (1024 * 1024)).toFixed(2)} MB melebihi batas maksimal 2 MB.`,
      );
      e.target.value = '';
      return;
    }
    setCvFile(file);
  }

  function handleProofChange(e: ChangeEvent<HTMLInputElement>) {
    setProofError('');
    const file = e.target.files?.[0] || null;
    if (!file) {
      setProofFile(null);
      return;
    }
    const lower = file.name.toLowerCase();
    const isAllowedExt =
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.png') ||
      lower.endsWith('.webp') ||
      lower.endsWith('.pdf');
    if (!isAllowedExt) {
      setProofFile(null);
      setProofError('Format bukti gaji harus foto (JPG, PNG, WebP) atau PDF.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setProofFile(null);
      setProofError(
        `Ukuran file ${(file.size / (1024 * 1024)).toFixed(2)} MB melebihi batas maksimal 2 MB.`,
      );
      e.target.value = '';
      return;
    }
    setProofFile(file);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError('');

    if (!proofFile) {
      setProofError('Silakan unggah foto/file bukti gaji terakhir (maksimal 2 MB).');
      return;
    }

    if (!cvFile) {
      setCvError('Silakan unggah CV Anda dalam format PDF (maksimal 2 MB).');
      return;
    }

    const formEl = e.currentTarget;
    const formData = new FormData(formEl);

    // Ensure all 4 scenarios are answered (if any accordion was left closed/empty, open it and alert user)
    for (const sc of SCENARIOS) {
      const val = String(formData.get(sc.id) ?? '').trim();
      if (!val) {
        setOpenAccordions((prev) => ({ ...prev, [sc.id]: true }));
        setSubmitError(`Mohon buka dan isi jawaban untuk ${sc.title}.`);
        return;
      }
    }

    const durationSec = startedAtMs ? Math.floor((Date.now() - startedAtMs) / 1000) : elapsedSec;
    const mins = Math.floor(durationSec / 60);
    const secs = durationSec % 60;
    formData.set('testStartedAt', startedAtIso || new Date().toISOString());
    formData.set('testDurationFormatted', `${mins} menit ${secs} detik (${formatElapsed(durationSec)})`);
    formData.set('cv', cvFile);
    formData.set('salaryProof', proofFile);

    setSubmitting(true);
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setSubmitError(data.error || 'Terjadi kesalahan saat memproses lamaran.');
        return;
      }
      setResult(data as SubmitResult);
      setShowModal(true);
    } catch {
      setSubmitError('Koneksi ke server gagal. Silakan coba lagi beberapa saat lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <>
        {showModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="apply-success-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
                <span>LAMARAN TERKIRIM</span>
                <span>&bull;</span>
                <span>{result.fileSizeKb} KB PDF</span>
              </div>

              <h3
                id="apply-success-modal-title"
                className="mt-4 font-display text-2xl font-extrabold text-slate-950"
              >
                Terima Kasih!
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Lamaran, jawaban Tes Teknis Level 2, dan dokumen pendukung Anda telah berhasil kami terima.{' '}
                <strong className="text-slate-900">
                  Hanya kandidat yang terpilih yang akan dipanggil untuk tahap selanjutnya.
                </strong>
              </p>

              <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-500">
                ID Lamaran: {result.applicationId}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="/karir/"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-clinical-teal px-5 py-2.5 text-sm font-bold text-white transition hover:bg-clinical-teal-hover"
                >
                  Kembali ke Karir
                </a>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
            <span>LAMARAN TERSIMPAN</span>
            <span>&bull;</span>
            <span>
              CV: {result.fileName} ({result.fileSizeKb} KB)
            </span>
          </div>

          <h3 className="mt-4 font-display text-2xl font-bold text-slate-950">
            Terima Kasih! Lamaran &amp; Jawaban Tes Anda Berhasil Dikirim
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Data diri, jawaban Tes Teknis Level 2, dan file CV PDF Anda (<strong>{result.fileName}</strong>) telah tersimpan di sistem rekrutmen Senalogy (ID: <code className="font-mono text-xs">{result.applicationId}</code>). <strong>Hanya kandidat yang terpilih yang akan dipanggil untuk tahap selanjutnya.</strong>
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="/karir/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-clinical-teal px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-clinical-teal-hover"
            >
              Kembali ke Halaman Karir
            </a>
          </div>
        </div>
      </>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-8"
      toolname="apply_senalogy_it_support"
      tooldescription="Submit job application, Level 2 system integration technical test answers, and a PDF CV (max 2MB) for IT Technical Support Engineer at Senalogy."
    >
      {/* Bagian 1: Data Kandidat */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-slate-100 pb-4">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-clinical-teal">
            Bagian 1 dari 3
          </span>
          <h3 className="mt-1 font-display text-xl font-bold text-slate-950">
            Data Diri &amp; Pengalaman Kandidat
          </h3>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="block text-xs font-semibold text-slate-800">
              Nama Lengkap *
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              placeholder="Contoh: Budi Santoso"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-slate-800">
              Email Aktif *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="nama@email.com"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-xs font-semibold text-slate-800">
              No. WhatsApp / HP *
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              required
              placeholder="0812xxxxxxxx"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>

          <div>
            <label htmlFor="city" className="block text-xs font-semibold text-slate-800">
              Domisili (Kota) *
            </label>
            <input
              id="city"
              name="city"
              type="text"
              required
              placeholder="Jakarta / Bekasi / Bandung / dst."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>

          <div>
            <label htmlFor="experienceYears" className="block text-xs font-semibold text-slate-800">
              Pilih Lama Pengalaman *
            </label>
            <select
              id="experienceYears"
              name="experienceYears"
              required
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            >
              <option value="">Pilih Lama Pengalaman</option>
              <option value="< 1 tahun">&lt; 1 tahun</option>
              <option value="1-2 tahun">1-2 tahun</option>
              <option value="2-3 tahun">2-3 tahun</option>
              <option value="3-5 tahun">3-5 tahun</option>
              <option value="> 5 tahun">&gt; 5 tahun</option>
            </select>
          </div>

          <div>
            <label htmlFor="education" className="block text-xs font-semibold text-slate-800">
              Pendidikan Terakhir
            </label>
            <input
              id="education"
              name="education"
              type="text"
              placeholder="Contoh: SMK / D3 TI"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>

          <div>
            <label htmlFor="hybridReady" className="block text-xs font-semibold text-slate-800">
              Kesiapan Hybrid (Remote + Onsite Visit RS)? *
            </label>
            <select
              id="hybridReady"
              name="hybridReady"
              required
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            >
              <option value="Siap Hybrid & Onsite Visit RS">
                Ya, siap kerja Hybrid &amp; Onsite Visit ke Rumah Sakit
              </option>
              <option value="Perlu diskusi jadwal visit">
                Perlu diskusi lebih lanjut terkait jadwal visit
              </option>
            </select>
          </div>

          <div>
            <label htmlFor="portfolioUrl" className="block text-xs font-semibold text-slate-800">
              LinkedIn / GitHub / Portfolio (Opsional)
            </label>
            <input
              id="portfolioUrl"
              name="portfolioUrl"
              type="url"
              placeholder="https://linkedin.com/in/..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>

          <div>
            <label htmlFor="lastSalary" className="block text-xs font-semibold text-slate-800">
              Gaji Terakhir (Take Home Pay / Bulan) *
            </label>
            <input
              id="lastSalary"
              name="lastSalary"
              type="text"
              required
              placeholder="Contoh: Rp 5.500.000"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>

          <div>
            <label htmlFor="expectedSalary" className="block text-xs font-semibold text-slate-800">
              Ekspektasi Pendapatan (Per Bulan) *
            </label>
            <input
              id="expectedSalary"
              name="expectedSalary"
              type="text"
              required
              placeholder="Contoh: Rp 6.500.000"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="salaryProof" className="block text-xs font-semibold text-slate-800">
            Foto Bukti Gaji Terakhir (Slip Gaji / Mutasi Rekening, JPG/PNG/WebP/PDF, Maks. 2 MB) *
          </label>
          <input
            id="salaryProof"
            name="salaryProof"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf"
            required
            onChange={handleProofChange}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-800"
          />
          {proofFile && (
            <p className="mt-1 font-mono text-[11px] text-emerald-700">
              Terpilih: {proofFile.name} ({(proofFile.size / 1024).toFixed(0)} KB)
            </p>
          )}
          {proofError && (
            <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
              {proofError}
            </p>
          )}
        </div>

        <div className="mt-5">
          <label htmlFor="troubleshootingCase" className="block text-xs font-semibold text-slate-800">
            Cerita Singkat 1–2 Kasus Integrasi atau Troubleshooting Paling Menantang *
          </label>
          <p className="mt-1 text-xs text-slate-500">
            Jelaskan konteks kendala, cara Anda melakukan investigasi (log/jaringan/API/database), dan solusi akhirnya.
          </p>
          <textarea
            id="troubleshootingCase"
            name="troubleshootingCase"
            required
            rows={4}
            placeholder="Tuliskan ringkasan 1–2 kasus nyata yang pernah Anda tangani..."
            className="mt-2 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
          />
        </div>
      </div>

      {/* Bagian 2: Tes Teknis Level 2 (Accordion Style + Auto Timer) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-clinical-teal">
              Bagian 2 dari 3
            </span>
            <h3 className="mt-1 font-display text-xl font-bold text-slate-950">
              Tes Teknis: Integrasi Sistem &amp; Troubleshooting Level 2
            </h3>
          </div>
          <div
            className={`rounded-lg border px-3.5 py-2 font-mono text-xs font-bold ${
              startedAtMs !== null
                ? 'border-cyan-300 bg-cyan-50 text-cyan-900'
                : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            {startedAtMs !== null
              ? `Timer Berjalan: ${formatElapsed(elapsedSec)}`
              : 'Timer: Belum Dimulai (00:00)'}
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
          <strong>Keterangan Mulai Tes:</strong> Seluruh skenario soal di bawah ini awalnya dalam kondisi tertutup. <strong>Timer akan otomatis dimulai</strong> dan dihitung sebagai waktu mulai menjawab saat Anda pertama kali membuka salah satu skenario untuk melihat soal. Durasi pengerjaan akan tercatat bersama lamaran Anda.
        </div>

        <div className="mt-5 space-y-3">
          {SCENARIOS.map((sc) => {
            const isOpen = Boolean(openAccordions[sc.id]);
            return (
              <div
                key={sc.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/60 transition"
              >
                <button
                  type="button"
                  onClick={() => toggleScenario(sc.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-slate-100/80"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded bg-cyan-50 px-2.5 py-1 font-mono text-xs font-bold text-cyan-800">
                      {sc.weight}
                    </span>
                    <span className="font-display text-sm font-bold text-slate-950 sm:text-base">
                      {sc.title}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-slate-600">
                    {isOpen ? 'Tutup ▲' : 'Buka Soal ▼'}
                  </span>
                </button>

                <div className={isOpen ? 'border-t border-slate-200 bg-white px-5 py-4' : 'hidden'}>
                  <p className="text-xs leading-relaxed text-slate-700">
                    <strong>Situasi:</strong> {sc.situation}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                    {sc.questions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                  <textarea
                    id={sc.id}
                    name={sc.id}
                    rows={5}
                    placeholder={sc.placeholder}
                    className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bagian 3: Upload CV PDF Max 2MB */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-slate-100 pb-4">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-clinical-teal">
            Bagian 3 dari 3
          </span>
          <h3 className="mt-1 font-display text-xl font-bold text-slate-950">
            Unggah CV Terbaru (PDF, Maksimal 2 MB) *
          </h3>
        </div>

        <div className="mt-5">
          <label
            htmlFor="cv"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-cyan-500 hover:bg-cyan-50/40"
          >
            <span className="font-display text-sm font-bold text-slate-800">
              {cvFile ? `Terpilih: ${cvFile.name}` : 'Pilih file CV PDF dari perangkat Anda'}
            </span>
            <span className="mt-1 font-mono text-xs text-slate-500">
              {cvFile
                ? `Ukuran: ${(cvFile.size / 1024).toFixed(0)} KB — Siap diunggah`
                : 'Format wajib: .pdf • Ukuran maksimal: 2 MB'}
            </span>
            <input
              id="cv"
              name="cv"
              type="file"
              accept="application/pdf,.pdf"
              required
              onChange={handleFileChange}
              className="mt-4 block text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-800"
            />
          </label>
          {cvError && (
            <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
              {cvError}
            </p>
          )}
        </div>

        {submitError && (
          <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
            {submitError}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
          <p className="text-xs text-slate-500">
            Lamaran akan diproses oleh tim rekrutmen PT Senalogy Mitra Gemilang (job@senalogy.com).
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-clinical-teal px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-clinical-teal-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Mengirim Lamaran & Tes...' : 'Kirim Lamaran & Tes'}
          </button>
        </div>
      </div>
    </form>
  );
}
