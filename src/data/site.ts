export const SITE = {
  name: 'Senalogy',
  legalName: 'PT Senalogy Mitra Gemilang',
  url: 'https://www.senalogy.com',
  email: 'pt@senalogy.com',
  whatsappNumber: '6287888871011',
  whatsappDisplay: '+62 878-8887-1011',
  calendarUrl: 'https://calendar.app.google/w3rjV2FdykzCoTNb8',
  instagramUrl: 'https://www.instagram.com/senalogy_radiology',
  address: {
    full: 'Gd. Wirausaha Lt.1, Jl. H.R Rasuna Said Kav C-5, Jakarta 12920',
    streetAddress: 'Gd. Wirausaha Lt.1, Jl. H.R Rasuna Said Kav C-5',
    addressLocality: 'Jakarta Selatan',
    addressRegion: 'DKI Jakarta',
    postalCode: '12920',
    addressCountry: 'ID',
  },
  sameAs: [
    'https://www.instagram.com/senalogy_radiology',
  ],
  medicalReviewer: 'dr. G. Bimantoro & Tim Medis Senalogy',
} as const;

export const CORE_PRODUCTS = [
  {
    code: 'VNA & VISTA PACS',
    name: 'Vendor Neutral Archive (VNA) & VISTA Web/Mobile DICOM Viewer',
    nameEn: 'Vendor Neutral Archive (VNA) & VISTA Web/Mobile DICOM Viewer',
    href: '/solusi/cloud-pacs/',
    category: 'VNA & PACS (Picture Archiving and Communication System)',
    taglineId:
      'Solusi pertama untuk menyatukan citra dari modalitas multi-merek (CT, MRI, CR/DR, USG, Cath Lab) dalam satu arsip netral VNA terintegrasi dengan viewer DICOM berbasis web dan mobile.',
    taglineEn:
      'Unified Vendor Neutral Archive (VNA) consolidating multi-brand, multi-modality imaging with zero-footprint Web & Mobile DICOM Viewer across Cloud, On-Premise, and Hybrid.',
    highlights: [
      'Menyelesaikan silo data antar modalitas multi-merek tanpa terkunci satu vendor perangkat',
      'Viewer DICOM 3.0 berbasis web & mobile tanpa instalasi + pelaporan template langsung di ponsel',
      'Tersedia dalam arsitektur Cloud, On-Premise, maupun Hybrid (Cloud + On-Premise)',
    ],
  },
  {
    code: 'SENALOGY RIS · APEX',
    name: 'Senalogy RIS (APEX) — Alur Kerja & Ekspertise Radiologi',
    nameEn: 'Senalogy RIS (APEX) — Radiology Information System',
    href: '/solusi/ris/',
    category: 'RIS (Radiology Information System)',
    taglineId:
      'Sistem informasi radiologi terintegrasi PACS untuk pendaftaran, Modality Worklist (DICOM MWL), pelaporan ekspertise terstruktur, dan pelacakan turnaround time.',
    taglineEn:
      'End-to-end radiology workflow covering registration, Modality Worklist (MWL), structured reporting, and turnaround time tracking.',
    highlights: [
      'Sinkronisasi Modality Worklist (DICOM MWL) meminimalkan salah input pasien',
      'Pelaporan ekspertise terstruktur mendukung kepatuhan PMK 24/2022',
      'Terhubung langsung dengan VNA/PACS Senalogy dan SIMRS rumah sakit',
    ],
  },
  {
    code: 'SATUSEHAT · AXON',
    name: 'Integrasi Modalitas, SIMRS & SATUSEHAT (AXON)',
    nameEn: 'Modality Linker, SIMRS & SATUSEHAT Integration (AXON)',
    href: '/solusi/integrasi-satusehat-simrs/',
    category: 'Health IT Interoperability Gateway',
    taglineId:
      'Jembatan interoperabilitas yang menghubungkan modalitas berbagai merek, PACS/VNA, SIMRS, dan SATUSEHAT dengan standar DICOM 3.0 serta HL7 v2/FHIR R4.',
    taglineEn:
      'Interoperability bridge connecting multi-brand modalities, VNA/PACS, HIS/SIMRS, and SATUSEHAT via DICOM 3.0 and HL7 v2/FHIR R4.',
    highlights: [
      'Mendukung DICOM C-STORE / MWL dan HL7 v2 / FHIR R4',
      'Pemetaan ImagingStudy & DiagnosticReport untuk kesiapan SATUSEHAT',
      'Menghubungkan modalitas baru maupun lama ke ekosistem Senalogy PACS RIS',
    ],
  },
] as const;

export const ECOSYSTEM_MODULES = [
  {
    code: 'GRANDE · 3D WORKSTATION',
    name: 'Advanced Visualization (Workstation 3D)',
    desc: 'Aplikasi workstation khusus (bukan web viewer) untuk rekonstruksi 3D lanjutan, segmentasi lanjutan, analisis kardiologi, serta rekonstruksi pembuluh darah (vaskular).',
  },
  {
    code: 'PAVI / VISU',
    name: 'Portal Pasien & Hasil Digital',
    desc: 'Distribusi hasil rontgen dan laporan ekspertise radiologi secara aman via tautan/QR tanpa film cetak.',
  },
  {
    code: 'SENAVISION',
    name: 'AI Clinical Triage & Decision Support',
    desc: 'Dukungan triase dan skrining citra klinis terprogram yang terintegrasi ke alur kerja Senalogy PACS RIS.',
    href: '/solusi/ai-clinical/',
  },
  {
    code: 'HYBRID EDGE · AMPHY',
    name: 'Hybrid Orchestrator (Cloud + On-Premise)',
    desc: 'Orkestrasi sinkronisasi lokal-ke-cloud untuk faskes dengan kebutuhan kecepatan LAN lokal sekaligus arsip cloud & teleradiologi.',
  },
] as const;

export const CLUSTER_TO_MONEY_PAGE: Record<number, { href: string; label: string; stage: 'TOFU' | 'MOFU' | 'BOFU' }> = {
  1: { href: '/solusi/integrasi-satusehat-simrs/', label: 'Solusi Integrasi SATUSEHAT (AXON)', stage: 'BOFU' },
  2: { href: '/solusi/integrasi-satusehat-simrs/', label: 'Solusi Bridging SIMRS & DICOM (AXON)', stage: 'MOFU' },
  3: { href: '/solusi/cloud-pacs/', label: 'Lihat VNA & Senalogy PACS (VISTA)', stage: 'TOFU' },
  4: { href: '/bandingkan/cloud-pacs-vs-on-premise-pacs/', label: 'Bandingkan Cloud, On-Premise & Hybrid PACS', stage: 'BOFU' },
  5: { href: '/keamanan-data/', label: 'Keamanan Data & Kepatuhan UU PDP', stage: 'MOFU' },
  6: { href: '/solusi/teleradiologi/', label: 'Solusi Jaringan Teleradiologi Senalogy', stage: 'MOFU' },
  7: { href: '/solusi/integrasi-satusehat-simrs/', label: 'Koneksi Modalitas Multi-Merek via VNA & AXON', stage: 'MOFU' },
  8: { href: '/harga/', label: 'Diskusi Skema & Penawaran Senalogy PACS RIS', stage: 'BOFU' },
  9: { href: '/solusi/ris/', label: 'Lihat Senalogy RIS (APEX)', stage: 'MOFU' },
  10: { href: '/solusi/on-premise-pacs/', label: 'Arsitektur On-Premise & Hybrid PACS', stage: 'MOFU' },
  11: { href: '/audit-gratis/', label: 'Audit Gratis Kesiapan Smart Hospital & SATUSEHAT', stage: 'BOFU' },
  12: { href: '/solusi/integrasi-satusehat-simrs/', label: 'Panduan & Solusi SATUSEHAT (AXON)', stage: 'BOFU' },
  13: { href: '/harga/', label: 'Konsultasi ROI & Efisiensi Klaim via WhatsApp', stage: 'BOFU' },
  14: { href: '/solusi/cloud-pacs/', label: 'PACS Cloud & Hybrid untuk RS Daerah & Klinik', stage: 'BOFU' },
};
