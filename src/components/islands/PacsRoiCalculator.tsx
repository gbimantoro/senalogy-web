import { useMemo, useState } from 'react';
import { Calculator, HardDrive, FileCheck2, MessageSquare } from 'lucide-react';

const WHATSAPP_NUMBER = '6287888871011';

// Average DICOM study size estimates (MB) for capacity planning
const AVG_MB = {
  xray: 15,
  usg: 25,
  ct: 250,
  mri: 180,
};

export function calculatePacsMetrics(input: {
  xrayPerMonth: number;
  usgPerMonth: number;
  ctPerMonth: number;
  mriPerMonth: number;
  filmCostPerStudyIdr: number;
}) {
  const totalStudiesPerMonth =
    input.xrayPerMonth + input.usgPerMonth + input.ctPerMonth + input.mriPerMonth;

  const monthlyMb =
    input.xrayPerMonth * AVG_MB.xray +
    input.usgPerMonth * AVG_MB.usg +
    input.ctPerMonth * AVG_MB.ct +
    input.mriPerMonth * AVG_MB.mri;

  const yearlyGb = (monthlyMb * 12) / 1024;
  const fiveYearTb = (yearlyGb * 5) / 1024;
  const estimatedAnnualFilmSpendIdr = totalStudiesPerMonth * 12 * input.filmCostPerStudyIdr;

  let recommendedTier = 'Silver (hingga 1.000 studi/bulan)';
  if (totalStudiesPerMonth > 2500) {
    recommendedTier = 'Platinum (Enterprise / Multi-Cabang)';
  } else if (totalStudiesPerMonth > 1000) {
    recommendedTier = 'Gold (hingga 2.500 studi/bulan)';
  }

  return {
    totalStudiesPerMonth,
    yearlyGb: Math.round(yearlyGb),
    fiveYearTb: Number(fiveYearTb.toFixed(2)),
    estimatedAnnualFilmSpendIdr,
    recommendedTier,
  };
}

export default function PacsRoiCalculator() {
  const [xrayPerMonth, setXrayPerMonth] = useState(600);
  const [usgPerMonth, setUsgPerMonth] = useState(300);
  const [ctPerMonth, setCtPerMonth] = useState(150);
  const [mriPerMonth, setMriPerMonth] = useState(40);
  const [filmCostPerStudyIdr, setFilmCostPerStudyIdr] = useState(25000);

  const metrics = useMemo(
    () =>
      calculatePacsMetrics({
        xrayPerMonth,
        usgPerMonth,
        ctPerMonth,
        mriPerMonth,
        filmCostPerStudyIdr,
      }),
    [xrayPerMonth, usgPerMonth, ctPerMonth, mriPerMonth, filmCostPerStudyIdr],
  );

  const waMessage = `Halo Senalogy, saya baru menghitung estimasi kebutuhan PACS: sekitar ${metrics.totalStudiesPerMonth.toLocaleString('id-ID')} studi/bulan (X-Ray ${xrayPerMonth}, USG ${usgPerMonth}, CT ${ctPerMonth}, MRI ${mriPerMonth}), estimasi arsip 5 tahun ${metrics.fiveYearTb} TB. Mohon informasi penawaran paket ${metrics.recommendedTier}. [ref: tools-kalkulator-roi-pacs|calculator]`;
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="clinical-card p-6 sm:p-8 lg:col-span-7">
        <div className="flex items-center gap-2 text-clinical-teal">
          <Calculator className="h-5 w-5" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            Input Volume Pemeriksaan per Bulan
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Geser atau ketik perkiraan jumlah studi bulanan fasilitas Anda untuk menghitung kebutuhan penyimpanan DICOM dan estimasi pengeluaran film cetak saat ini.
        </p>

        <div className="mt-6 space-y-5">
          {[
            { label: 'CR / DR X-Ray (studi/bulan)', value: xrayPerMonth, set: setXrayPerMonth, max: 5000, step: 50 },
            { label: 'USG (studi/bulan)', value: usgPerMonth, set: setUsgPerMonth, max: 3000, step: 25 },
            { label: 'CT-Scan (studi/bulan)', value: ctPerMonth, set: setCtPerMonth, max: 2000, step: 10 },
            { label: 'MRI (studi/bulan)', value: mriPerMonth, set: setMriPerMonth, max: 1000, step: 10 },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-sm">
                <label className="font-medium text-slate-700">{item.label}</label>
                <input
                  type="number"
                  min={0}
                  max={20000}
                  value={item.value}
                  onChange={(e) => item.set(Math.max(0, Number(e.target.value) || 0))}
                  className="w-24 rounded-md border border-slate-300 px-2.5 py-1 text-right font-mono text-sm tabular-nums text-slate-900"
                />
              </div>
              <input
                type="range"
                min={0}
                max={item.max}
                step={item.step}
                value={Math.min(item.value, item.max)}
                onChange={(e) => item.set(Number(e.target.value))}
                className="mt-2 w-full accent-teal-600"
              />
            </div>
          ))}

          <div className="border-t border-slate-200 pt-5">
            <div className="flex items-center justify-between text-sm">
              <label className="font-medium text-slate-700">
                Estimasi biaya film / CD cetak Anda per studi (IDR)
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={filmCostPerStudyIdr}
                onChange={(e) => setFilmCostPerStudyIdr(Math.max(0, Number(e.target.value) || 0))}
                className="w-32 rounded-md border border-slate-300 px-2.5 py-1 text-right font-mono text-sm tabular-nums text-slate-900"
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Nilai ini adalah estimasi biaya operasional film/CD faskes Anda sendiri, bukan tarif Senalogy.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-clinical-dark p-6 text-white sm:p-8 lg:col-span-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-teal-400">
            Hasil Estimasi Kapasitas
          </p>
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="text-xs text-slate-400">Total Volume Studi</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                {metrics.totalStudiesPerMonth.toLocaleString('id-ID')}{' '}
                <span className="text-sm font-normal text-slate-400">studi / bulan</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                <p className="flex items-center gap-1.5 text-xs text-slate-400">
                  <HardDrive className="h-3.5 w-3.5 text-teal-400" />
                  Arsip / Tahun
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-teal-400">
                  {metrics.yearlyGb.toLocaleString('id-ID')} GB
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
                <p className="flex items-center gap-1.5 text-xs text-slate-400">
                  <HardDrive className="h-3.5 w-3.5 text-teal-400" />
                  Proyeksi 5 Tahun
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-teal-400">
                  {metrics.fiveYearTb} TB
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <FileCheck2 className="h-3.5 w-3.5 text-teal-400" />
                Estimasi Biaya Film/CD Saat Ini per Tahun
              </p>
              <p className="mt-1 font-mono text-lg font-bold tabular-nums text-white">
                Rp {metrics.estimatedAnnualFilmSpendIdr.toLocaleString('id-ID')}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Beralih ke distribusi digital PACS & portal pasien (PAVI/VISU) membantu menekan ketergantungan cetak film.
              </p>
            </div>

            <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-4">
              <p className="text-xs text-teal-300">Rekomendasi Skema Paket Senalogy</p>
              <p className="mt-1 font-display text-base font-bold text-white">
                {metrics.recommendedTier}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-800 pt-6">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            data-wa
            data-pos="calculator-result"
            className="clinical-btn-wa w-full"
          >
            <MessageSquare className="h-4 w-4" />
            Minta Penawaran Harga via WhatsApp
          </a>
          <p className="text-center text-xs text-slate-400">
            Data volume studi di atas otomatis terisi di pesan WhatsApp Anda untuk penawaran yang akurat.
          </p>
        </div>
      </div>
    </div>
  );
}
