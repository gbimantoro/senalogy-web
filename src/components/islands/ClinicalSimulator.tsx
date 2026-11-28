import { useState } from 'react';
import { Activity, Layers, Network, ShieldCheck, Sliders } from 'lucide-react';

interface ClinicalSimulatorProps {
  lang?: 'id' | 'en';
}

export default function ClinicalSimulator({ lang = 'id' }: ClinicalSimulatorProps) {
  const [tab, setTab] = useState<'dicom' | 'fhir'>('dicom');
  const [windowWidth, setWindowWidth] = useState(1500);
  const [windowLevel, setWindowLevel] = useState(-600);
  const [preset, setPreset] = useState<'lung' | 'bone' | 'soft'>('lung');

  const applyPreset = (next: 'lung' | 'bone' | 'soft') => {
    setPreset(next);
    if (next === 'lung') {
      setWindowWidth(1500);
      setWindowLevel(-600);
    } else if (next === 'bone') {
      setWindowWidth(2000);
      setWindowLevel(500);
    } else {
      setWindowWidth(400);
      setWindowLevel(40);
    }
  };

  const contrastRatio = Math.min(1.6, Math.max(0.7, 1500 / Math.max(windowWidth, 300)));
  const brightnessRatio = Math.min(1.3, Math.max(0.75, 1 + windowLevel / 2500));

  return (
    <div className="w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-clinical-dark text-slate-100 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-slate-900/80 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-cyan-400"></span>
          <span className="truncate font-mono text-[11px] font-medium text-slate-300 sm:text-xs">
            {tab === 'dicom' ? 'VNA + VISTA DICOM VIEWER' : 'AXON HL7 / FHIR R4 GATEWAY'}
          </span>
        </div>
        <div className="flex shrink-0 rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setTab('dicom')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition ${
              tab === 'dicom' ? 'bg-clinical-teal text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            VNA / VISTA
          </button>
          <button
            type="button"
            onClick={() => setTab('fhir')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition ${
              tab === 'fhir' ? 'bg-clinical-teal text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Network className="h-3.5 w-3.5" />
            SATUSEHAT
          </button>
        </div>
      </div>

      {tab === 'dicom' ? (
        <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-12">
          <div className="relative flex min-h-[240px] min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-slate-800 bg-black p-4 md:col-span-7">
            <div className="flex items-start justify-between gap-2 font-mono text-[11px] text-cyan-400/90 tabular-nums">
              <div className="min-w-0">
                <p className="truncate">VNA: MULTI-MODALITY</p>
                <p className="text-slate-400">MODALITY: CT THORAX</p>
              </div>
              <div className="shrink-0 text-right">
                <p>WL: {windowLevel}</p>
                <p>WW: {windowWidth}</p>
              </div>
            </div>

            {/* Synthetic clinical phantom SVG — zero PHI */}
            <div className="my-3 flex items-center justify-center">
              <svg
                viewBox="0 0 220 140"
                className="h-36 w-full max-w-[240px] transition-all duration-200"
                style={{ filter: `contrast(${contrastRatio}) brightness(${brightnessRatio})` }}
                aria-label="Simulasi viewport DICOM anonim"
              >
                <ellipse cx="110" cy="70" rx="88" ry="56" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                <ellipse cx="78" cy="68" rx="28" ry="38" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <ellipse cx="142" cy="68" rx="28" ry="38" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <circle cx="110" cy="96" r="10" fill="#cbd5e1" opacity="0.85" />
                <path d="M104 42 L116 42 L113 78 L107 78 Z" fill="#64748b" opacity="0.7" />
                <line x1="20" y1="70" x2="200" y2="70" stroke="#06b6d4" strokeDasharray="3 3" strokeWidth="1" opacity="0.7" />
                <line x1="110" y1="12" x2="110" y2="128" stroke="#06b6d4" strokeDasharray="3 3" strokeWidth="1" opacity="0.7" />
              </svg>
            </div>

            <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-slate-400 tabular-nums">
              <span className="truncate">DICOM 3.0 · WEB &amp; MOBILE</span>
              <span className="shrink-0 text-cyan-400">TLS 1.3 · ANONYMIZED</span>
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between space-y-4 md:col-span-5">
            <div>
              <p className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-slate-400">
                <Sliders className="h-3.5 w-3.5 text-cyan-400" />
                {lang === 'en' ? 'Window / Level Presets' : 'Preset Window / Level'}
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'lung', label: 'Lung' },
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
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600'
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
                  min={200}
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
                  min={-800}
                  max={800}
                  step={20}
                  value={windowLevel}
                  onChange={(e) => setWindowLevel(Number(e.target.value))}
                  className="mt-1 w-full accent-cyan-500"
                />
              </label>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-300">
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
              <p className="font-mono text-[11px] text-slate-400">MODALITY INPUT</p>
              <p className="mt-1 font-mono text-xs font-semibold text-cyan-400 sm:text-sm">DICOM C-STORE :104</p>
            </div>
            <div className="min-w-0 rounded-lg border border-slate-800 bg-slate-900/80 p-3">
              <p className="font-mono text-[11px] text-slate-400">SIMRS BRIDGE</p>
              <p className="mt-1 font-mono text-xs font-semibold text-white sm:text-sm">HL7 v2 / DICOM MWL</p>
            </div>
            <div className="min-w-0 rounded-lg border border-slate-800 bg-slate-900/80 p-3">
              <p className="font-mono text-[11px] text-slate-400">SATUSEHAT PAYLOAD</p>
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
