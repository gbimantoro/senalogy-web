import { useState } from 'react';
import { Check, Cloud, Layers, MessageSquare, Server } from 'lucide-react';

interface DeploymentPackageSelectorProps {
  lang?: 'id' | 'en';
}

const WA_NUM = '6287888871011';

export default function DeploymentPackageSelector({ lang = 'id' }: DeploymentPackageSelectorProps) {
  const [arch, setArch] = useState<'cloud' | 'onprem' | 'hybrid'>('cloud');
  const [tier, setTier] = useState<'silver' | 'gold' | 'platinum'>('gold');

  const architectures =
    lang === 'en'
      ? [
          {
            id: 'cloud' as const,
            name: 'Cloud PACS',
            sub: 'Managed Private Cloud (OpEx)',
            desc: 'Zero server CapEx, automated failover backups, and fast rollout for clinics, diagnostic centers, and Type C/D hospitals.',
            icon: Cloud,
          },
          {
            id: 'onprem' as const,
            name: 'On-Premise PACS',
            sub: 'Local Hospital Server',
            desc: 'Deployed directly inside your hospital LAN for maximum local speed, offline resilience, and full internal infrastructure control.',
            icon: Server,
          },
          {
            id: 'hybrid' as const,
            name: 'Hybrid (Cloud + On-Premise)',
            sub: 'Local Speed + Cloud Sync',
            desc: 'Combines high-speed local hospital caching with cloud replication for multi-branch VNA consolidation and remote teleradiology.',
            icon: Layers,
          },
        ]
      : [
          {
            id: 'cloud' as const,
            name: 'Cloud PACS',
            sub: 'Node Cloud Privat (OpEx)',
            desc: 'Tanpa beli server fisik, backup otomatis dengan failover berlapis, implementasi cepat untuk klinik, pusat diagnostik, dan RS Tipe C/D.',
            icon: Cloud,
          },
          {
            id: 'onprem' as const,
            name: 'On-Premise PACS',
            sub: 'Server Lokal Rumah Sakit',
            desc: 'Ditempatkan langsung pada jaringan LAN rumah sakit untuk kecepatan akses lokal maksimal dan kontrol penuh infrastruktur internal.',
            icon: Server,
          },
          {
            id: 'hybrid' as const,
            name: 'Hybrid (Cloud + On-Premise)',
            sub: 'Kecepatan LAN + Arsip Cloud',
            desc: 'Menggabungkan kecepatan server lokal rumah sakit dengan sinkronisasi cloud untuk konsolidasi VNA multi-cabang dan teleradiologi.',
            icon: Layers,
          },
        ];

  const tiers =
    lang === 'en'
      ? [
          {
            id: 'silver' as const,
            name: 'Silver Package',
            scope: 'VNA & PACS Core',
            volume: 'Up to 1,000 studies / month',
            summary: 'Ideal for primary/specialist clinics and smaller hospitals starting paperless radiology.',
            specs: [
              'Integrated Vendor Neutral Archive (VNA) for multi-brand modalities',
              'VISTA Web & Mobile DICOM Viewer without desktop installation',
              'Digital patient results portal (PAVI / VISU) via secure link/QR',
            ],
          },
          {
            id: 'gold' as const,
            name: 'Gold Package',
            scope: 'Integrated PACS + RIS + SATUSEHAT',
            volume: 'Up to 2,500 studies / month',
            summary: 'Complete hospital radiology workflow connecting modalities, VNA/PACS, RIS, SIMRS, and SATUSEHAT.',
            specs: [
              'Everything in Silver Package',
              'APEX RIS: Modality Worklist (MWL), Pre-Exam Checklist & structured reporting',
              'AXON SIMRS bridging (HL7 v2 / FHIR R4) & SATUSEHAT readiness',
              'Mobile template reporting & remote teleradiology access',
            ],
          },
          {
            id: 'platinum' as const,
            name: 'Platinum Package',
            scope: 'Enterprise Multi-Site & 3D Workstation',
            volume: '5,000+ studies / month & Multi-Branch',
            summary: 'High-volume hospital groups requiring multi-site VNA consolidation, Hybrid HA, and 3D Advanced Visualization.',
            specs: [
              'Everything in Gold Package',
              'Multi-site VNA database consolidation & high-availability failover',
              'Optional GRANDE 3D Reconstruction Workstation (segmentation, cardiology & vascular)',
              'Legacy PACS archive migration & dedicated technical support SLA',
            ],
          },
        ]
      : [
          {
            id: 'silver' as const,
            name: 'Paket Silver',
            scope: 'VNA & PACS Inti',
            volume: 'Hingga 1.000 studi / bulan',
            summary: 'Dirancang untuk klinik utama/pratama dan RS kecil yang memulai transformasi radiologi tanpa film.',
            specs: [
              'Vendor Neutral Archive (VNA) terintegrasi untuk modalitas multi-merek',
              'VISTA Web & Mobile DICOM Viewer tanpa instalasi aplikasi klien',
              'Portal hasil digital pasien (PAVI / VISU) via tautan aman / QR',
            ],
          },
          {
            id: 'gold' as const,
            name: 'Paket Gold',
            scope: 'PACS + RIS + SATUSEHAT Terpadu',
            volume: 'Hingga 2.500 studi / bulan',
            summary: 'Alur kerja radiologi rumah sakit lengkap dari pendaftaran, worklist, pembacaan, hingga bridging SIMRS & SATUSEHAT.',
            specs: [
              'Seluruh fitur Paket Silver',
              'APEX RIS: Modality Worklist (MWL), Pre-Exam Checklist & pelaporan terstruktur',
              'Bridging SIMRS (HL7 v2 / FHIR R4) & kesiapan SATUSEHAT melalui AXON',
              'Pelaporan ekspertise via template di smartphone & akses teleradiologi',
            ],
          },
          {
            id: 'platinum' as const,
            name: 'Paket Platinum',
            scope: 'Enterprise Multi-Cabang & 3D Workstation',
            volume: '5.000+ studi / bulan & Multi-Lokasi',
            summary: 'Untuk RS Tipe A/B dan grup RS multi-cabang yang membutuhkan konsolidasi VNA, arsitektur Hybrid HA, dan 3D Workstation.',
            specs: [
              'Seluruh fitur Paket Gold',
              'Konsolidasi arsip VNA lintas cabang dengan high-availability failover',
              'Opsi Workstation 3D Advanced Visualization (GRANDE: segmentasi, kardiologi & pembuluh darah)',
              'Pendampingan migrasi arsip PACS lama & SLA dukungan khusus',
            ],
          },
        ];

  const activeArch = architectures.find((a) => a.id === arch)!;
  const activeTier = tiers.find((t) => t.id === tier)!;

  const waMessage =
    lang === 'en'
      ? `Hello Senalogy, I would like to request a pricing proposal for ${activeTier.name} (${activeTier.volume}) with ${activeArch.name} deployment. [ref: home-configurator|${tier}-${arch}]`
      : `Halo Senalogy, saya ingin meminta penawaran harga ${activeTier.name} (${activeTier.volume}) dengan arsitektur ${activeArch.name} untuk fasilitas kesehatan kami. [ref: home-configurator|${tier}-${arch}]`;

  const waHref = `https://wa.me/${WA_NUM}?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="space-y-8">
      {/* Architecture selector (Cloud / On-Premise / Hybrid) */}
      <div className="grid gap-4 md:grid-cols-3">
        {architectures.map((item) => {
          const Icon = item.icon;
          const selected = item.id === arch;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setArch(item.id)}
              className={`rounded-xl border p-5 text-left transition-colors ${
                selected
                  ? 'border-cyan-600 bg-cyan-50/60'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                    selected
                      ? 'border-cyan-200 bg-white text-cyan-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span
                  className={`h-4 w-4 rounded-full border ${
                    selected ? 'border-cyan-600 bg-cyan-600' : 'border-slate-300 bg-white'
                  }`}
                />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-slate-950">{item.name}</h3>
              <p className="mt-0.5 text-xs font-medium text-cyan-700">{item.sub}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Package capacity selector (Silver / Gold / Platinum) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {tiers.map((t) => {
            const selected = t.id === tier;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTier(t.id)}
                className={`w-full rounded-xl border p-5 text-left transition-colors ${
                  selected
                    ? 'border-cyan-600 bg-cyan-50/50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-slate-950">{t.name}</span>
                  <span className="font-mono text-xs font-semibold text-cyan-800">{t.volume}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{t.scope}</p>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-display text-2xl font-extrabold text-slate-950">{activeTier.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{activeTier.summary}</p>
              </div>
              <span className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-semibold text-slate-800">
                {activeArch.name}
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">
                  {lang === 'en' ? 'Study Volume Capacity' : 'Kapasitas Volume Studi'}
                </p>
                <p className="mt-1 font-display text-sm font-bold text-slate-950">{activeTier.volume}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">
                  {lang === 'en' ? 'Pricing Model' : 'Model Penawaran Harga'}
                </p>
                <p className="mt-1 font-display text-sm font-bold text-slate-950">
                  {lang === 'en' ? 'Direct Quote via WhatsApp' : 'Penawaran Langsung via WhatsApp'}
                </p>
              </div>
            </div>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
              {activeTier.specs.map((spec) => (
                <li key={spec} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-700" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              data-wa
              data-pos={`configurator-${tier}-${arch}`}
              className="clinical-btn-wa w-full sm:flex-1"
            >
              <MessageSquare className="h-4 w-4" />
              {lang === 'en' ? `Inquire ${activeTier.name} on WhatsApp` : `Tanya Harga ${activeTier.name} via WhatsApp`}
            </a>
            <a href="/harga/" className="clinical-btn-secondary w-full sm:w-auto">
              {lang === 'en' ? 'Compare All Tiers' : 'Detail Semua Paket'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
