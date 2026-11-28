export const SITE = {
  name: 'Senalogy',
  legalName: 'PT Senalogy Mitra Gemilang',
  url: 'https://www.senalogy.com',
  email: 'contact@senalogy.com',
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
    code: 'VISTA',
    name: 'VISTA — PACS Cloud & Web Viewer',
    nameEn: 'VISTA — Cloud PACS & Web Viewer',
    href: '/solusi/cloud-pacs/',
    category: 'PACS (Picture Archiving and Communication System)',
    taglineId:
      'PACS cloud dan lokal dengan viewer DICOM 3.0 berbasis web tanpa instalasi untuk tinjauan klinis cepat dari mana saja.',
    taglineEn:
      'Cloud and sovereign local PACS with zero-footprint HTML5 DICOM 3.0 web viewer for fast clinical review anywhere.',
    highlights: [
      'Viewer DICOM 3.0 berbasis peramban tanpa instalasi',
      'Mode Cloud Privat (failover berlapis) atau Sovereign Local',
      'Arsip studi skala besar untuk RS, klinik, dan jaringan multi-cabang',
    ],
  },
  {
    code: 'APEX',
    name: 'APEX — RIS Rumah Sakit',
    nameEn: 'APEX — Hospital Radiology Information System (RIS)',
    href: '/solusi/ris/',
    category: 'RIS (Radiology Information System)',
    taglineId:
      'Sistem informasi radiologi untuk pendaftaran, Modality Worklist (MWL), pelaporan ekspertise terstruktur, dan pelacakan alur pasien.',
    taglineEn:
      'End-to-end radiology workflow covering registration, Modality Worklist (MWL), structured reporting, and turnaround tracking.',
    highlights: [
      'Sinkronisasi Modality Worklist (DICOM MWL) meminimalkan salah input',
      'Pelacakan turnaround time ekspertise mendukung kepatuhan PMK 24/2022',
      'Terhubung langsung dengan VISTA PACS dan SIMRS rumah sakit',
    ],
  },
  {
    code: 'AXON',
    name: 'AXON — Integrasi Modalitas, SIMRS & SATUSEHAT',
    nameEn: 'AXON — Modality Linker, SIMRS & SATUSEHAT Bridge',
    href: '/solusi/integrasi-satusehat-simrs/',
    category: 'Health IT Interoperability Gateway',
    taglineId:
      'Jembatan interoperabilitas yang menghubungkan modalitas radiologi, PACS, SIMRS, dan SATUSEHAT dengan standar DICOM 3.0 dan HL7 v2/FHIR.',
    taglineEn:
      'Interoperability bridge connecting radiology modalities, PACS, HIS/SIMRS, and SATUSEHAT via DICOM 3.0 and HL7 v2/FHIR.',
    highlights: [
      'Mendukung DICOM C-STORE / MWL dan HL7 v2 / FHIR R4',
      'Pemetaan ImagingStudy & DiagnosticReport untuk kesiapan SATUSEHAT',
      'Kompatibel dengan berbagai merek modalitas berstandar DICOM',
    ],
  },
] as const;

export const ECOSYSTEM_MODULES = [
  {
    code: 'PAVI / VISU',
    name: 'Portal Pasien & Hasil Digital',
    desc: 'Distribusi hasil rontgen dan laporan radiologi secara aman via tautan/QR tanpa film cetak.',
  },
  {
    code: 'GRANDE',
    name: '3D Post-Processing Workstation',
    desc: 'Rekonstruksi lanjutan untuk studi CT/MRI kompleks dan kebutuhan sub-spesialistik.',
  },
  {
    code: 'SENAVISION',
    name: 'AI Clinical Triage & Decision Support',
    desc: 'Dukungan triase dan skrining citra klinis terprogram yang terintegrasi ke alur kerja PACS.',
    href: '/solusi/ai-clinical/',
  },
  {
    code: 'AMPHY',
    name: 'Hybrid-Cloud Orchestrator & Edge',
    desc: 'Orkestrasi sinkronisasi lokal-ke-cloud untuk faskes dengan keterbatasan bandwidth atau kebutuhan multi-lokasi.',
  },
] as const;

export const CLUSTER_TO_MONEY_PAGE: Record<number, { href: string; label: string; stage: 'TOFU' | 'MOFU' | 'BOFU' }> = {
  1: { href: '/solusi/integrasi-satusehat-simrs/', label: 'Solusi Integrasi SATUSEHAT (AXON)', stage: 'BOFU' },
  2: { href: '/solusi/integrasi-satusehat-simrs/', label: 'Solusi Bridging SIMRS & DICOM (AXON)', stage: 'MOFU' },
  3: { href: '/solusi/cloud-pacs/', label: 'Lihat VISTA PACS Cloud & Web Viewer', stage: 'TOFU' },
  4: { href: '/bandingkan/cloud-pacs-vs-on-premise-pacs/', label: 'Bandingkan Cloud vs On-Premise PACS', stage: 'BOFU' },
  5: { href: '/keamanan-data/', label: 'Keamanan Data & Kepatuhan UU PDP', stage: 'MOFU' },
  6: { href: '/solusi/teleradiologi/', label: 'Solusi Jaringan Teleradiologi Senalogy', stage: 'MOFU' },
  7: { href: '/solusi/integrasi-satusehat-simrs/', label: 'Koneksi Modalitas DICOM via AXON', stage: 'MOFU' },
  8: { href: '/harga/', label: 'Diskusi Skema & Penawaran PACS', stage: 'BOFU' },
  9: { href: '/solusi/ris/', label: 'Lihat APEX RIS Rumah Sakit', stage: 'MOFU' },
  10: { href: '/solusi/on-premise-pacs/', label: 'Arsitektur High-Availability & Sovereign PACS', stage: 'MOFU' },
  11: { href: '/audit-gratis/', label: 'Audit Gratis Kesiapan Smart Hospital & SATUSEHAT', stage: 'BOFU' },
  12: { href: '/solusi/integrasi-satusehat-simrs/', label: 'Panduan & Solusi SATUSEHAT (AXON)', stage: 'BOFU' },
  13: { href: '/harga/', label: 'Konsultasi ROI & Efisiensi Klaim via WhatsApp', stage: 'BOFU' },
  14: { href: '/solusi/cloud-pacs/', label: 'PACS Cloud Fleksibel untuk RS Daerah & Klinik', stage: 'BOFU' },
};
