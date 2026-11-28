# Senalogy Web (`www.senalogy.com`)

Platform radiologi digital Indonesia (**PT Senalogy Mitra Gemilang**) dibangun dengan **Astro 5 + Keystatic CMS + React Islands (`client:visible`) + Tailwind CSS**, siap deploy di **Cloudflare Pages**.

## Arsitektur Utama
- **100% SSR/SSG HTML:** Tanpa SPA wrapper `client="only"` sehingga Googlebot dan AI search crawlers (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `Google-Extended`) langsung membaca konten penuh.
- **Bahasa Utama:** Bahasa Indonesia (`id-ID`) di root `/`, dengan toggle Bahasa Inggris di `/en/` dan `hreflang` timbal balik.
- **Skema Harga:** Seluruh CTA harga diarahkan langsung ke WhatsApp resmi (`+62 878-8887-1011`) dengan pelacakan `[ref: page|position]` dan event GA4 `click_whatsapp`.
- **Booking Demo:** Terhubung ke Google Calendar (`https://calendar.app.google/w3rjV2FdykzCoTNb8`).
- **CMS & Blog:** 135+ artikel radiologi digital terkelola via Keystatic CMS di `src/content/blog/` dengan `BlogPosting` + `BreadcrumbList` JSON-LD otomatis.
- **Deduplikasi Konten:** Lihat `docs/content-gap-mapping.md` untuk pemetaan 135 artikel eksisting vs rencana 100 artikel.

## Perintah Pengembangan
```bash
npm install
npm run dev        # Jalankan dev server + Keystatic CMS (/keystatic)
npm run build      # Build produksi untuk Cloudflare Pages (dist/)
npm run verify     # Verifikasi SSR HTML, JSON-LD, WhatsApp pricing, Calendar & 135 blog
```

## Deploy di Cloudflare Pages
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node version:** `22`
- **Cloudflare AI Crawl Control:** Pastikan bot AI search di `public/robots.txt` diizinkan.
- **Keystatic GitHub Mode (opsional di produksi):** Set env var `PUBLIC_KEYSTATIC_MODE=github` beserta kredensial GitHub OAuth Keystatic.
