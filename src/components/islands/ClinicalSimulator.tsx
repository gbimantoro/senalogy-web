import { useState } from 'react';
import { Activity, Contrast, Layers, Network, ShieldCheck, Sliders } from 'lucide-react';

interface ClinicalSimulatorProps {
  lang?: 'id' | 'en';
}

export default function ClinicalSimulator({ lang = 'id' }: ClinicalSimulatorProps) {
  const [tab, setTab] = useState<'dicom' | 'fhir'>('dicom');
  const [windowWidth, setWindowWidth] = useState(1200);
  const [windowLevel, setWindowLevel] = useState(120);
  const [inverted, setInverted] = useState(false);
  const [preset, setPreset] = useState<'brain' | 'bone' | 'soft'>('brain');

  const applyPreset = (next: 'brain' | 'bone' | 'soft') => {
    setPreset(next);
    if (next === 'brain') {
      setWindowWidth(1200);
      setWindowLevel(120);
    } else if (next === 'bone') {
      setWindowWidth(2200);
      setWindowLevel(480);
    } else {
      setWindowWidth(650);
      setWindowLevel(40);
    }
  };

  const contrastRatio = Math.min(1.65, Math.max(0.75, 1300 / Math.max(windowWidth, 400)));
  const brightnessRatio = Math.min(1.3, Math.max(0.78, 1 + (windowLevel - 100) / 1800));

  return (
    <div className="relative w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 text-slate-100 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.28)]">
      {/* Signature Senalogy top gradient accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-400"></div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800/90 bg-slate-900/90 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-500"></span>
          </span>
          <span className="truncate font-mono text-[11px] font-semibold tracking-wider text-slate-200 sm:text-xs">
            {tab === 'dicom' ? 'VNA + VISTA DICOM VIEWER' : 'AXON HL7 / FHIR R4 GATEWAY'}
          </span>
        </div>
        <div className="flex shrink-0 rounded-lg border border-slate-700/80 bg-slate-950 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setTab('dicom')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition ${
              tab === 'dicom'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            VNA / VISTA
          </button>
          <button
            type="button"
            onClick={() => setTab('fhir')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition ${
              tab === 'fhir'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Network className="h-3.5 w-3.5" />
            SATUSEHAT
          </button>
        </div>
      </div>

      {tab === 'dicom' ? (
        <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-12">
          <div className="relative flex min-h-[250px] min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-slate-800 bg-black p-3.5 md:col-span-7">
            <div className="relative z-10 flex items-start justify-between gap-2 font-mono text-[10px] text-cyan-400/95 tabular-nums sm:text-[11px]">
              <div className="min-w-0">
                <p className="truncate font-semibold">VNA · MULTI-MODALITY</p>
                <p className="text-slate-400">CT CORONAL · ANONYMIZED</p>
              </div>
              <div className="shrink-0 text-right">
                <p>WL: {windowLevel}</p>
                <p>WW: {windowWidth}</p>
              </div>
            </div>

            <div className="my-2 flex items-center justify-center overflow-hidden">
              <img
                src="/images/pacs-coronal-scan.webp"
                alt="Anatomi CT Coronal anonim pada VISTA DICOM Viewer"
                width={450}
                height={508}
                loading="eager"
                decoding="async"
                className="h-44 w-auto max-w-full rounded object-contain transition-all duration-150 sm:h-52"
                style={{
                  filter: `contrast(${contrastRatio}) brightness(${brightnessRatio}) ${inverted ? 'invert(1)' : ''}`,
                }}
              />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[10px] text-slate-400 tabular-nums">
              <span className="truncate">DICOM 3.0 · WEB &amp; MOBILE</span>
              <span className="shrink-0 text-cyan-400">TLS 1.3 · READY</span>
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between space-y-4 md:col-span-5">
            <div>
              <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <Sliders className="h-3.5 w-3.5 text-cyan-400" />
                {lang === 'en' ? 'Window / Level Presets' : 'Preset Window / Level'}
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'brain', label: 'Brain' },
                    { id: 'bone', label: 'Bone' },
                    { id: 'soft', label: 'Soft' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => applyPreset(item.id)}
                    className={`rounded-lg border px-2 py-2 font-mono text-xs transition ${
                      preset === item.id
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block">
                <span className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                  <span>Window Width</span>
                  <span>{windowWidth}</span>
                </span>
                <input
                  type="range"
                  min={400}
                  max={2500}
                  step={50}
                  value={windowWidth}
                  onChange={(e) => setWindowWidth(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-500"
                />
              </label>
              <label className="block">
                <span className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                  <span>Window Level</span>
                  <span>{windowLevel}</span>
                </span>
                <input
                  type="range"
                  min={-400}
                  max={700}
                  step={20}
                  value={windowLevel}
                  onChange={(e) => setWindowLevel(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-500"
                />
              </label>
              <button
                type="button"
                onClick={() => setInverted((v) => !v)}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-xs transition ${
                  inverted
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                }`}
              >
                <Contrast className="h-3.5 w-3.5" />
                {inverted
                  ? lang === 'en'
                    ? 'Invert Active'
                    : 'Invert Aktif'
                  : lang === 'en'
                    ? 'Toggle Invert'
                    : 'Invert Citra'}
              </button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-300">
              <p className="flex items-center gap-1.5 font-semibold text-cyan-400">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                {lang === 'en' ? 'Integrated VNA + Web Viewer' : 'VNA Terintegrasi + Web Viewer'}
              </p>
              <p className="mt-1 text-slate-400">
                {lang === 'en'
                  ? 'Archive multi-brand modalities in one VNA and review from any browser.'
                  : 'Satukan citra modalitas lintas merek di satu VNA dan buka langsung dari peramban.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-full min-w-0 space-y-4 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="min-w-0 rounded-lg border border-slate-800 bg-slate-900/80 p-3">
              <p className="font-mono text-[10px] text-slate-400">MODALITY INPUT</p>
              <p className="mt-1 font-mono text-xs font-semibold text-cyan-400 sm:text-sm">DICOM C-STORE :104</p>
            </div>
            <div className="min-w-0 rounded-lg border border-slate-800 bg-slate-900/80 p-3">
              <p className="font-mono text-[10px] text-slate-400">SIMRS BRIDGE</p>
              <p className="mt-1 font-mono text-xs font-semibold text-white sm:text-sm">HL7 v2 / DICOM MWL</p>
            </div>
            <div className="min-w-0 rounded-lg border border-slate-800 bg-slate-900/80 p-3">
              <p className="font-mono text-[10px] text-slate-400">SATUSEHAT PAYLOAD</p>
              <p className="mt-1 font-mono text-xs font-semibold text-cyan-400 sm:text-sm">FHIR R4 JSON</p>
            </div>
          </div>

          <pre className="w-full max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-slate-800 bg-black/80 p-3.5 font-mono text-[11px] leading-relaxed text-slate-300 sm:p-4 sm:text-xs">
{`{
  "resourceType": "ImagingStudy",
  "status": "available",
  "modality": [{
    "system": "http://dicom.nema.org/resources/ontology/DCM",
    "code": "CT"
  }],
  "subject": { "reference": "Patient/[IHS-NUMBER]" },
  "basedOn": [{ "reference": "ServiceRequest/[ACCESSION]" }],
  "numberOfSeries": 3,
  "numberOfInstances": 240,
  "endpoint": [{ "reference": "Endpoint/senalogy-axon" }]
}`}
          </pre>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              {lang === 'en'
                ? 'Simulated payload structure — zero patient data'
                : 'Simulasi struktur payload — tanpa data pasien nyata'}
            </span>
            <span className="font-mono text-cyan-400">HTTP 200 · READY</span>
          </div>
        </div>
      )}
    </div>
  );
}
