import { useState } from 'react';
import { FileText, Smartphone, SlidersHorizontal, CheckCircle2 } from 'lucide-react';

interface VistaMobileShowcaseProps {
  lang?: 'id' | 'en';
}

export default function VistaMobileShowcase({ lang = 'id' }: VistaMobileShowcaseProps) {
  const [active, setActive] = useState(0);

  const steps =
    lang === 'en'
      ? [
          {
            id: 'gestures',
            badge: '01 · TOUCH GESTURES & PRIOR STUDIES',
            title: 'Inspect DICOM Studies Naturally on Smartphone',
            desc: 'Swipe across slices, pinch to zoom, two-finger pan, drag Window/Level, and compare Prior Studies directly from a mobile browser without installing a native app.',
            points: [
              'Zero-footprint HTML5 mobile DICOM viewer',
              'One-tap access to Prior Studies for comparison',
              'Intuitive swipe, pinch, and W/L touch gestures',
            ],
            image: '/images/vista-mobile-gestures.webp',
            alt: 'VISTA Mobile DICOM Viewer showing knee radiograph with quick touch gestures and Prior Studies button',
          },
          {
            id: 'tools',
            badge: '02 · DIAGNOSTIC TOOLSET',
            title: 'Full Clinical Tools: CTR, MPR, Cine & Measurements',
            desc: 'Access Zoom, Pan, W/L, Measure, Invert, Rotate, Flip H/V, Cine playback, Marker, Cardiothoracic Ratio (CTR), MPR, plus fine Brightness and Contrast sliders.',
            points: [
              'Built-in CTR, MPR, Cine, and calibrated Measure tools',
              'Real-time Brightness and Contrast sliders',
              'Smooth series scrubbing across X-Ray, CT, MRI, and USG',
            ],
            image: '/images/vista-mobile-tools.webp',
            alt: 'VISTA Mobile DICOM Viewer showing lumbar spine radiograph with diagnostic toolset including CTR, MPR, Cine, Brightness and Contrast',
          },
          {
            id: 'report',
            badge: '03 · INSTANT TEMPLATE REPORTING',
            title: 'Draft & Submit Expertise Reports with Templates',
            desc: 'Slide up the Expertise drawer right below the active radiograph, pick a structured reporting template, complete findings, and submit directly back to RIS/SIMRS.',
            points: [
              'One-tap Template selector for structured reporting',
              'Review image and dictate/type findings on one screen',
              'Direct Submit syncs immediately to APEX RIS & SIMRS',
            ],
            image: '/images/vista-mobile-report.webp',
            alt: 'VISTA Mobile DICOM Viewer split view with Expertise reporting drawer, Template selector, Clinical Information, Interpretation, and Submit button',
          },
        ]
      : [
          {
            id: 'gestures',
            badge: '01 · GESTUR SENTUH & PRIOR STUDIES',
            title: 'Tinjau Citra DICOM dengan Cepat di Smartphone',
            desc: 'Dokter radiologi cukup mengusap layar untuk menggulir seri, pinch untuk zoom, geser dua jari untuk pan, atur Window/Level, serta membuka Prior Studies langsung dari peramban ponsel.',
            points: [
              'Viewer DICOM mobile berbasis web tanpa instalasi aplikasi',
              'Akses instan Prior Studies untuk perbandingan riwayat pasien',
              'Gestur sentuh responsif: swipe, pinch zoom, 2-finger pan, W/L',
            ],
            image: '/images/vista-mobile-gestures.webp',
            alt: 'Tampilan VISTA Mobile DICOM Viewer menampilkan rontgen lutut dengan panduan gestur sentuh dan tombol Prior Studies',
          },
          {
            id: 'tools',
            badge: '02 · PERANGKAT DIAGNOSTIK LENGKAP',
            title: 'Fitur Klinis Lengkap: CTR, MPR, Cine & Pengukuran',
            desc: 'Dilengkapi tombol cepat Zoom, Pan, W/L, Measure, Invert, Rotate, Flip H/V, Cine, Marker, CTR (Cardiothoracic Ratio), MPR, hingga slider Brightness dan Contrast presisi.',
            points: [
              'Pengukuran klinis terintegrasi: Measure, CTR, Marker, dan MPR',
              'Slider Brightness & Contrast real-time untuk kejelasan detail tulang/jaringan',
              'Mendukung navigasi seri X-Ray, CT-Scan, MRI, dan USG',
            ],
            image: '/images/vista-mobile-tools.webp',
            alt: 'Tampilan VISTA Mobile DICOM Viewer menampilkan rontgen tulang belakang dengan alat diagnostik CTR, MPR, Cine, Brightness dan Contrast',
          },
          {
            id: 'report',
            badge: '03 · EKSPERTISE & PILIHAN TEMPLATE LANGSUNG',
            title: 'Buat & Kirim Laporan Ekspertise dengan Template',
            desc: 'Tarik panel Expertise tepat di bawah citra, pilih Template pelaporan terstruktur sesuai modalitas, lengkapi Clinical Information & Interpretation, lalu klik Submit dari satu layar.',
            points: [
              'Pilihan Template pelaporan siap pakai mempercepat waktu ekspertise',
              'Tinjau gambar dan tulis interpretasi secara simultan tanpa pindah layar',
              'Tombol Submit langsung menyinkronkan laporan ke APEX RIS & SIMRS',
            ],
            image: '/images/vista-mobile-report.webp',
            alt: 'Tampilan VISTA Mobile DICOM Viewer dengan panel Expertise, tombol Template, kolom Clinical Information, Interpretation, dan Submit',
          },
        ];

  const icons = [Smartphone, SlidersHorizontal, FileText];

  return (
    <div className="space-y-10">
      {/* Interactive step selector */}
      <div className="grid gap-4 lg:grid-cols-3">
        {steps.map((step, index) => {
          const Icon = icons[index];
          const isActive = active === index;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActive(index)}
              className={`group rounded-xl border p-5 text-left transition-all duration-200 active:scale-[0.99] ${
                isActive
                  ? 'border-cyan-400 bg-slate-900 shadow-[0_0_0_1px_rgba(34,211,238,0.3)]'
                  : 'border-slate-800 bg-slate-900/50 hover:-translate-y-0.5 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                  {step.badge}
                </span>
                <Icon className={`h-4 w-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              </div>
              <h3 className="mt-3 font-display text-base font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{step.desc}</p>
            </button>
          );
        })}
      </div>

      {/* 3-phone showcase + active clinical checklist (zero captions under images) */}
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-8">
          {steps.map((step, index) => {
            const isActive = active === index;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActive(index)}
                aria-label={step.title}
                className={`group overflow-hidden rounded-[26px] border-2 bg-black p-1.5 text-left transition-all duration-300 ${
                  isActive
                    ? 'border-cyan-400 shadow-[0_20px_50px_-15px_rgba(6,182,212,0.35)] lg:-translate-y-1.5'
                    : 'border-slate-800 opacity-85 hover:-translate-y-0.5 hover:border-slate-600 hover:opacity-100'
                }`}
              >
                <div className="overflow-hidden rounded-[20px] bg-black">
                  <img
                    src={step.image}
                    alt={step.alt}
                    width={570}
                    height={862}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 lg:col-span-4">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-400">
            {steps[active].badge}
          </p>
          <h3 className="mt-2 font-display text-xl font-bold text-white">{steps[active].title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{steps[active].desc}</p>
          <ul className="mt-5 space-y-3 border-t border-slate-800 pt-5 text-sm text-slate-200">
            {steps[active].points.map((pt) => (
              <li key={pt} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-2.5">
            <a href="/solusi/cloud-pacs/" className="clinical-btn-primary w-full">
              {lang === 'en' ? 'Explore VISTA PACS & Mobile' : 'Pelajari VISTA PACS & Mobile'}
            </a>
            <a
              href="/demo/"
              className="inline-flex w-full items-center justify-center rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-white"
            >
              {lang === 'en' ? 'Book Live Mobile Demo' : 'Jadwalkan Demo Langsung'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
