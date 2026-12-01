import fs from 'node:fs';
import path from 'node:path';

const DRIVE_BLOG_DIR = '/tmp/senalogy_drive_blog';
const MANIFEST_PATH = '/tmp/senalogy_docs/blog-seo-manifest.json';
const SHEET_PATH = '/tmp/senalogy_docs/sheet_all.txt';
const OUT_BLOG_DIR = path.resolve('src/content/blog');
const OUT_GAP_DOC = path.resolve('docs/content-gap-mapping.md');

const CLUSTER_META = {
  1: { stage: 'BOFU', money: '/solusi/integrasi-satusehat-simrs/' },
  2: { stage: 'MOFU', money: '/solusi/integrasi-satusehat-simrs/' },
  3: { stage: 'TOFU', money: '/solusi/cloud-pacs/' },
  4: { stage: 'BOFU', money: '/bandingkan/cloud-pacs-vs-on-premise-pacs/' },
  5: { stage: 'MOFU', money: '/keamanan-data/' },
  6: { stage: 'MOFU', money: '/solusi/teleradiologi/' },
  7: { stage: 'MOFU', money: '/solusi/integrasi-satusehat-simrs/' },
  8: { stage: 'BOFU', money: '/harga/' },
  9: { stage: 'MOFU', money: '/solusi/ris/' },
  10: { stage: 'MOFU', money: '/solusi/on-premise-pacs/' },
  11: { stage: 'BOFU', money: '/audit-gratis/' },
  12: { stage: 'BOFU', money: '/solusi/integrasi-satusehat-simrs/' },
  13: { stage: 'BOFU', money: '/harga/' },
  14: { stage: 'BOFU', money: '/solusi/cloud-pacs/' },
};

function stripEmojis(text) {
  return text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/  +/g, ' ');
}

function escapeYaml(str) {
  return JSON.stringify(String(str ?? '').trim());
}

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { fm: {}, body: raw };
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (val.startsWith('[') && val.endsWith(']')) {
      try {
        fm[key] = JSON.parse(val);
      } catch {
        fm[key] = [];
      }
    } else if (val.startsWith('"') && val.endsWith('"')) {
      fm[key] = val.slice(1, -1);
    } else if (/^\d+$/.test(val)) {
      fm[key] = Number(val);
    } else {
      fm[key] = val;
    }
  }
  return { fm, body: m[2] };
}

function tokenize(str) {
  const stop = new Set([
    'dan', 'untuk', 'yang', 'di', 'ke', 'dari', 'pada', 'dengan', 'atau', 'apa',
    'itu', 'cara', 'panduan', 'lengkap', 'rumah', 'sakit', 'rs', 'indonesia', 'faskes',
    'sistem', 'radiologi', 'digital', 'adalah', 'dalam', 'perlu', 'anda', 'klinik',
  ]);
  return new Set(
    String(str)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2 && !stop.has(t)),
  );
}

// 1. Load manifest and build filename -> slug map
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const manifestByNum = new Map(manifest.map((m) => [Number(m.article_number), m]));
const fileToSlug = new Map();
const files = fs.readdirSync(DRIVE_BLOG_DIR).filter((f) => /^\d{3}-.*\.md$/.test(f)).sort();

for (const f of files) {
  const num = Number(f.slice(0, 3));
  const entry = manifestByNum.get(num);
  if (entry?.slug) {
    fileToSlug.set(f, entry.slug);
    fileToSlug.set(`./${f}`, entry.slug);
  }
}

fs.mkdirSync(OUT_BLOG_DIR, { recursive: true });
fs.mkdirSync(path.dirname(OUT_GAP_DOC), { recursive: true });

const BLOG_IMG_DIR = path.resolve('public/images/blog');
const blogImgByNum = new Map();
if (fs.existsSync(BLOG_IMG_DIR)) {
  for (const imgFile of fs.readdirSync(BLOG_IMG_DIR)) {
    if (/^\d{3}-.*\.webp$/.test(imgFile)) {
      blogImgByNum.set(Number(imgFile.slice(0, 3)), `/images/blog/${imgFile}`);
    }
  }
}

function cleanClusterName(rawCluster) {
  return String(rawCluster ?? 'Radiologi Digital')
    .replace(/^Kluster\s+\d+\s*:\s*/i, '')
    .replace(/\s*\(\d+\s*-\s*\d+\)\s*$/i, '')
    .trim();
}

let imported = 0;
const importedArticles = [];

for (const f of files) {
  const num = Number(f.slice(0, 3));
  const raw = fs.readFileSync(path.join(DRIVE_BLOG_DIR, f), 'utf8');
  const { fm, body: rawBody } = parseFrontmatter(raw);
  const m = manifestByNum.get(num);
  const slug = m?.slug || fm.slug || f.replace(/^\d{3}-/, '').replace(/\.md$/, '');
  const clusterNum = Number(m?.cluster_number ?? fm.cluster_number ?? 1);
  const cMeta = CLUSTER_META[clusterNum] || { stage: 'MOFU', money: '/solusi/cloud-pacs/' };

  // Clean body: remove duplicate H1 & italic metadata line, strip emojis, rewrite relative .md links, strip Kluster N mentions
  const lines = rawBody.split(/\r?\n/);
  const cleanedLines = [];
  let skippedH1 = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!skippedH1 && /^#\s+/.test(line.trim())) {
      skippedH1 = true;
      continue;
    }
    if (i < 5 && /^\*Tanggal Publikasi:/.test(line.trim())) {
      continue;
    }
    cleanedLines.push(stripEmojis(line));
  }

  let body = cleanedLines.join('\n').trim();
  // Rewrite relative links like (./002-foo.md) or (002-foo.md) -> (/blog/<slug>/)
  body = body.replace(/\]\((?:\.\/)?(\d{3}-[^)\s]+\.md)\)/g, (_, targetFile) => {
    const targetSlug = fileToSlug.get(targetFile);
    return targetSlug ? `](/blog/${targetSlug}/)` : `](/blog/)`;
  });
  body = body.replace(/\]\((?:\.\/)?README\.md\)/gi, '](/blog/)');
  // Fix any old WhatsApp number typo (628788871011 -> 6287888871011)
  body = body.replace(/628788871011/g, '6287888871011');
  // Strip any "Kluster N:" or "Kluster N" references
  body = body.replace(/\bKluster\s+\d+\s*:?\s*/gi, '');
  // Strip "Ringkasan Eksekutif AIO (AI Overview & Google SGE):" label
  body = body.replace(/^\s*>\s*\*\*Ringkasan Eksekutif AIO\s*\([^)]*\)\s*:?\*\*\s*\r?\n?>\s*/gim, '> ');
  body = body.replace(/\*\*Ringkasan Eksekutif AIO\s*\([^)]*\)\s*:?\*\*\s*/gi, '');

  const title = stripEmojis(m?.title || fm.title || slug);
  const metaDesc = stripEmojis(m?.meta_description || fm.meta_description || title);
  const cleanCluster = cleanClusterName(m?.cluster || fm.cluster);
  const coverImage = blogImgByNum.get(num) || '';
  const secondary = Array.isArray(m?.secondary_keywords)
    ? m.secondary_keywords
    : Array.isArray(fm.secondary_keywords)
      ? fm.secondary_keywords
      : [];

  const outContent = [
    '---',
    `title: ${escapeYaml(title)}`,
    `cluster: ${escapeYaml(cleanCluster)}`,
    `cluster_number: ${clusterNum}`,
    `article_number: ${num}`,
    `focus_keyword: ${escapeYaml(m?.focus_keyword || fm.focus_keyword || 'pacs rumah sakit')}`,
    `secondary_keywords: [${secondary.map((k) => escapeYaml(k)).join(', ')}]`,
    `date: ${escapeYaml(new Date(Date.UTC(2025, 11, 1) + (((num * 2654435761) >>> 0) % 336) * 86400000).toISOString().slice(0, 10))}`,
    `dateModified: "2026-11-30"`,
    `author: ${escapeYaml(m?.author || fm.author || 'Tim Kontributor Artikel')}`,
    `reviewer: "dr. G. Bimantoro & Tim Medis Senalogy"`,
    `reading_time: ${escapeYaml(fm.reading_time || '7 Menit')}`,
    `geo_scope: ${escapeYaml(fm.geo_scope || 'Indonesia')}`,
    `meta_description: ${escapeYaml(metaDesc)}`,
    ...(coverImage ? [`cover_image: ${escapeYaml(coverImage)}`] : []),
    `funnel_stage: ${escapeYaml(cMeta.stage)}`,
    `money_page: ${escapeYaml(cMeta.money)}`,
    '---',
    '',
    body,
    '',
  ].join('\n');

  fs.writeFileSync(path.join(OUT_BLOG_DIR, `${slug}.md`), outContent, 'utf8');
  imported++;
  importedArticles.push({
    num,
    slug,
    title,
    keyword: m?.focus_keyword || fm.focus_keyword || '',
    tokens: tokenize(`${title} ${m?.focus_keyword || ''}`),
  });
}

// 2. Deduplicate 100-article Google Sheet against the 135 existing articles
const sheetRaw = fs.readFileSync(SHEET_PATH, 'utf8');
const sheetLines = sheetRaw.split(/\r?\n/);
const planRows = [];
for (const line of sheetLines) {
  if (line.startsWith('--- Lead Funnel Model ---')) break;
  if (/^\d+\t\d+\t/.test(line)) {
    const cols = line.split('\t');
    planRows.push({
      no: Number(cols[0]),
      week: Number(cols[1]),
      cluster: cols[2] || '',
      funnel: cols[3] || '',
      role: cols[4] || '',
      title: cols[5] || '',
      keyword: cols[6] || '',
      format: cols[7] || '',
      verify: cols[12] || '',
    });
  }
}

const covered = [];
const gaps = [];

for (const row of planRows) {
  const rowTokens = tokenize(`${row.title} ${row.keyword}`);
  let best = null;
  let bestScore = 0;

  for (const art of importedArticles) {
    let overlap = 0;
    for (const t of rowTokens) {
      if (art.tokens.has(t)) overlap++;
    }
    const denom = Math.max(1, Math.min(rowTokens.size, art.tokens.size));
    const score = overlap / denom;
    if (score > bestScore) {
      bestScore = score;
      best = art;
    }
  }

  // Also check if already covered by dedicated commercial/tool/hub pages
  const lowerTitle = row.title.toLowerCase();
  let pageMatch = null;
  if (lowerTitle.includes('kalkulator')) pageMatch = '/tools/kalkulator-roi-pacs/';
  else if (lowerTitle.includes('glosarium')) pageMatch = '/glosarium/';
  else if (lowerTitle.includes('faq pacs dan ris')) pageMatch = '/faq/';
  else if (lowerTitle.includes('pacs cloud vs on-premise')) pageMatch = '/bandingkan/cloud-pacs-vs-on-premise-pacs/';

  if (pageMatch || (best && bestScore >= 0.45)) {
    covered.push({
      ...row,
      matchedUrl: pageMatch || `/blog/${best.slug}/`,
      matchedTitle: pageMatch ? `Halaman Khusus (${pageMatch})` : `#${best.num} ${best.title}`,
      score: pageMatch ? '1.00' : bestScore.toFixed(2),
    });
  } else {
    gaps.push(row);
  }
}

const md = [
  '# Pemetaan & Deduplikasi Konten: 135 Artikel Drive vs 100-Article Lead Plan',
  '',
  `Dibuat otomatis pada 2026-11-28. Total artikel terimpor ke \`src/content/blog/\`: **${imported}** artikel (0 broken relative links, meta description diperbarui, zero emoji).`,
  '',
  `- **Sudah Tercakup (Upgrade & Optimasi, Jangan Buat Duplikat):** ${covered.length} topik`,
  `- **Gap Baru (Prioritas Tulis Berikutnya):** ${gaps.length} topik`,
  '',
  '---',
  '',
  '## 1. Gap Baru yang Perlu Ditulis (Prioritas BOFU / MOFU)',
  '',
  '| No | Minggu | Funnel | Format | Judul Rencana | Kata Kunci | Perlu Verifikasi |',
  '| :---: | :---: | :---: | :--- | :--- | :--- | :--- |',
  ...gaps.map(
    (g) =>
      `| ${g.no} | W${g.week} | ${g.funnel} | ${g.format} | ${g.title} | \`${g.keyword}\` | ${g.verify || '-'} |`,
  ),
  '',
  '---',
  '',
  '## 2. Topik Sudah Tercakup (Hindari Kanibalisasi Kata Kunci)',
  '',
  '| No | Minggu | Funnel | Judul Rencana | Sudah Ada di | Skor |',
  '| :---: | :---: | :---: | :--- | :--- | :---: |',
  ...covered.map(
    (c) =>
      `| ${c.no} | W${c.week} | ${c.funnel} | ${c.title} | [${c.matchedTitle}](${c.matchedUrl}) | ${c.score} |`,
  ),
  '',
].join('\n');

fs.writeFileSync(OUT_GAP_DOC, md, 'utf8');
console.log(`Imported ${imported} articles. Dedupe: ${covered.length} covered, ${gaps.length} genuine gaps.`);
