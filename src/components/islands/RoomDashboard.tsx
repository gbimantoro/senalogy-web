import { useEffect, useState, type FormEvent } from 'react';

interface ApplicationRow {
  id: string;
  created_at: string;
  role: string;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  experience_years: string;
  education: string;
  hybrid_ready: string;
  portfolio_url: string;
  last_salary: string | null;
  expected_salary: string | null;
  salary_proof_file_name: string | null;
  salary_proof_size_bytes: number | null;
  test_started_at: string;
  test_duration: string;
  troubleshooting_case: string;
  test_scenario_1: string;
  test_scenario_2: string;
  test_scenario_3: string;
  test_scenario_4: string;
  cv_file_name: string;
  cv_size_bytes: number;
}

export default function RoomDashboard() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<string | null>(null);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  async function loadApplications() {
    setLoading(true);
    try {
      const res = await fetch('/api/room/applications');
      if (res.status === 401) {
        setUser(null);
        setApplications([]);
        return;
      }
      const data = await res.json();
      if (data.ok) {
        setUser(data.user || 'admin');
        setApplications(data.applications || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/room/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: String(fd.get('username') || ''),
          password: String(fd.get('password') || ''),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginError(data.error || 'Login gagal.');
        return;
      }
      await loadApplications();
    } catch {
      setLoginError('Gagal terhubung ke server.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/room/logout', { method: 'POST' });
    setUser(null);
    setApplications([]);
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Memeriksa sesi admin...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-clinical-teal">
          Senalogy Recruitment Room
        </span>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-950">
          Login Admin Dashboard
        </h2>
        <p className="mt-1.5 text-xs text-slate-600">
          Masuk untuk melihat daftar pelamar, jawaban Tes Teknis Level 2, durasi pengerjaan, dan mengunduh CV PDF.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="username" className="block text-xs font-semibold text-slate-800">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              autoComplete="username"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-slate-800">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none focus:ring-1 focus:ring-cyan-600"
            />
          </div>

          {loginError && (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {loggingIn ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  const filtered = applications.filter((app) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      app.full_name.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      app.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-clinical-teal">
            Login sebagai: {user}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-950">
            Data Pelamar &amp; Hasil Tes ({applications.length})
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama / email / kota..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-cyan-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={loadApplications}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-cyan-500"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Logout
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada lamaran yang masuk.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const isOpen = expandedId === app.id;
            return (
              <div
                key={app.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-slate-950">
                        {app.full_name}
                      </h3>
                      <span className="rounded bg-cyan-50 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-800">
                        {app.experience_years}
                      </span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                        {app.city}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {app.email} &bull; {app.phone} &bull;{' '}
                      <span className="font-mono">
                        Durasi Tes: {app.test_duration || '-'}
                      </span>
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                      Dikirim: {new Date(app.created_at).toLocaleString('id-ID')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={`/api/room/cv?id=${encodeURIComponent(app.id)}`}
                      className="inline-flex min-h-[38px] items-center rounded-lg bg-clinical-teal px-4 py-2 text-xs font-bold text-white transition hover:bg-clinical-teal-hover"
                    >
                      Download CV ({Math.round(app.cv_size_bytes / 1024)} KB PDF)
                    </a>
                    {app.salary_proof_file_name && (
                      <a
                        href={`/api/room/salary-proof?id=${encodeURIComponent(app.id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center rounded-lg border border-cyan-300 bg-cyan-50 px-3.5 py-2 text-xs font-bold text-cyan-900 transition hover:bg-cyan-100"
                      >
                        Bukti Gaji ({Math.round((app.salary_proof_size_bytes || 0) / 1024)} KB)
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : app.id)}
                      className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-cyan-500"
                    >
                      {isOpen ? 'Tutup Detail ▲' : 'Lihat Jawaban Tes ▼'}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-4 border-t border-slate-200 bg-slate-50/70 p-5 text-xs leading-relaxed text-slate-700">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <strong>Gaji Terakhir:</strong> {app.last_salary || '-'}
                      </div>
                      <div>
                        <strong>Ekspektasi Pendapatan:</strong> {app.expected_salary || '-'}
                      </div>
                      <div>
                        <strong>Pendidikan:</strong> {app.education || '-'}
                      </div>
                      <div>
                        <strong>Hybrid &amp; Visit:</strong> {app.hybrid_ready}
                      </div>
                      <div>
                        <strong>Portfolio:</strong>{' '}
                        {app.portfolio_url ? (
                          <a
                            href={app.portfolio_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-clinical-teal underline"
                          >
                            {app.portfolio_url}
                          </a>
                        ) : (
                          '-'
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <p className="font-display font-bold text-slate-950">
                        Kasus Integrasi / Troubleshooting Menantang
                      </p>
                      <p className="mt-1.5 whitespace-pre-wrap">{app.troubleshooting_case}</p>
                    </div>

                    {[
                      { label: 'Skenario 1 (30%)', val: app.test_scenario_1 },
                      { label: 'Skenario 2 (25%)', val: app.test_scenario_2 },
                      { label: 'Skenario 3 (25%)', val: app.test_scenario_3 },
                      { label: 'Skenario 4 (20%)', val: app.test_scenario_4 },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="font-display font-bold text-slate-950">{s.label}</p>
                        <p className="mt-1.5 whitespace-pre-wrap">{s.val}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
