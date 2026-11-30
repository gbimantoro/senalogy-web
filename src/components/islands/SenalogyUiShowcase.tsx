import { useState } from 'react';
import { ClipboardCheck, Database, ListFilter, Monitor, ShieldCheck } from 'lucide-react';

interface SenalogyUiShowcaseProps {
  lang?: 'id' | 'en';
}

export default function SenalogyUiShowcase({ lang = 'id' }: SenalogyUiShowcaseProps) {
  const [active, setActive] = useState(0);

  const screens =
    lang === 'en'
      ? [
          {
            id: 'vna',
            label: 'VNA & All Studies',
            title: 'Unified Multi-Modality VNA with Inline DICOM Viewer',
            desc: 'Consolidate studies from multi-brand modalities (CR, DR, CT, MRI, USG) into a single Vendor Neutral Archive with instant Upload DICOM, Generate PDF, and inline review.',
            image: '/images/ui-vna-studies.webp',
            alt: 'Senalogy VNA All Studies interface with integrated chest radiograph viewer and anonymized patient fields',
            icon: Database,
          },
          {
            id: 'vista',
            label: 'VISTA Web Viewer',
            title: 'Zero-Footprint Desktop Web DICOM Viewer',
            desc: 'Full-screen diagnostic web viewer with Patient Studies sidebar, window/level & zoom controls, and an expandable right-side Report panel — no desktop install required.',
            image: '/images/ui-vista-desktop.webp',
            alt: 'Senalogy VISTA Web DICOM Viewer displaying chest radiograph with anonymized patient header',
            icon: Monitor,
          },
          {
            id: 'ris',
            label: 'APEX RIS Worklist',
            title: 'Real-Time Multi-Modality RIS Worklist & DICOM SR',
            desc: 'Track every radiology order from Registration, Request, Start, Read, to Approve across CR, DR, CT, MR, US, and BPJS Kesehatan billing workflows.',
            image: '/images/ui-apex-worklist.webp',
            alt: 'Senalogy APEX RIS Worklist table showing multi-modality status tracking with patient identities blurred for UU PDP compliance',
            icon: ListFilter,
          },
          {
            id: 'checklist',
            label: 'Pre-Exam Checklist',
            title: 'Radiographer Pre-Exam, Contrast & Safety Checklist',
            desc: 'Standardize room assignments, modality readiness, contrast media verification, and skin tests before acquisition starts.',
            image: '/images/ui-preexam-checklist.webp',
            alt: 'Senalogy APEX RIS Pre-Exam Checklist screen with anonymized patient cards',
            icon: ClipboardCheck,
          },
        ]
      : [
          {
            id: 'vna',
            label: 'VNA & All Studies',
            title: 'Vendor Neutral Archive (VNA) + Viewer Terintegrasi',
            desc: 'Satukan studi dari modalitas multi-merek (CR, DR, CT, MRI, USG) dalam satu arsip netral lengkap dengan Upload DICOM, Generate PDF, dan pratinjau citra langsung.',
            image: '/images/ui-vna-studies.webp',
            alt: 'Antarmuka Senalogy VNA All Studies dengan viewer rontgen dada terintegrasi dan identitas pasien disamarkan sesuai UU PDP',
            icon: Database,
          },
          {
            id: 'vista',
            label: 'VISTA Web Viewer',
            title: 'Web DICOM Viewer Tanpa Instalasi untuk Ruang Baca',
            desc: 'Penampil citra DICOM layar penuh di peramban dengan daftar Patient Studies di sisi kiri, alat diagnostik di bilah atas, serta panel Report di sisi kanan.',
            image: '/images/ui-vista-desktop.webp',
            alt: 'Antarmuka VISTA Web DICOM Viewer menampilkan rontgen thorax dengan data pasien disamarkan sesuai UU PDP',
            icon: Monitor,
          },
          {
            id: 'ris',
            label: 'APEX RIS Worklist',
            title: 'Worklist RIS Multi-Modalitas & DICOM SR Real-Time',
            desc: 'Pantau alur pemeriksaan dari Registration, Request, Start, Read, hingga Approve untuk seluruh modalitas (CR, DR, CT, MR, US, DX) termasuk pembiayaan BPJS Kesehatan.',
            image: '/images/ui-apex-worklist.webp',
            alt: 'Antarmuka APEX RIS Worklist menampilkan antrean pemeriksaan lintas modalitas dengan identitas pasien diburamkan sesuai UU PDP',
            icon: ListFilter,
          },
          {
            id: 'checklist',
            label: 'Pre-Exam Checklist',
            title: 'Checklist Pra-Pemeriksaan Radiografer & Kontras',
            desc: 'Standarisasi kesiapan ruang modalitas, verifikasi media kontras, skin test, dan antrean pasien sebelum akuisisi citra dimulai.',
            image: '/images/ui-preexam-checklist.webp',
            alt: 'Antarmuka Pre-Exam Checklist Senalogy RIS dengan data pasien disamarkan sesuai UU PDP',
            icon: ClipboardCheck,
          },
        ];

  const current = screens[active];

  return (
    <div className="w-full max-w-full min-w-0 space-y-6">
      {/* Mobile-scrollable / desktop-aligned tab selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {screens.map((s, idx) => {
          const Icon = s.icon;
          const isActive = idx === active;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(idx)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                isActive
                  ? 'border-cyan-500 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-950'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Real Senalogy UI frame + description above/beside (zero caption under image) */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117] lg:col-span-8">
          <img
            src={current.image}
            alt={current.alt}
            width={1024}
            height={607}
            loading="eager"
            decoding="async"
            className="h-auto w-full object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-950">{current.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{current.desc}</p>
            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
              <span>
                {lang === 'en'
                  ? 'Actual Senalogy production UI. All patient names, MRNs, and accession numbers are blurred in compliance with Indonesia PDP Law No. 27/2022.'
                  : 'Tampilan asli antarmuka Senalogy. Seluruh nama pasien, nomor rekam medis, dan accession number diburamkan sesuai kepatuhan UU PDP No. 27/2022.'}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-5">
            <a href="/demo/" className="clinical-btn-primary w-full">
              {lang === 'en' ? 'Book Live System Walkthrough' : 'Jadwalkan Demo Sistem Langsung'}
            </a>
            <a href="/solusi/cloud-pacs/" className="clinical-btn-secondary w-full">
              {lang === 'en' ? 'Explore VNA & PACS Details' : 'Pelajari Detail VNA & PACS'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
