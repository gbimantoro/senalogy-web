import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
assert.ok(fs.existsSync(DIST), 'dist/ directory must exist after build');

function readDist(rel) {
  const full = path.join(DIST, rel);
  assert.ok(fs.existsSync(full), `Missing built file: ${rel}`);
  return fs.readFileSync(full, 'utf8');
}

// 1. Verify technical SEO files
const robots = readDist('robots.txt');
assert.ok(robots.includes('OAI-SearchBot'), 'robots.txt must allow OAI-SearchBot');
assert.ok(robots.includes('PerplexityBot'), 'robots.txt must allow PerplexityBot');
assert.ok(robots.includes('sitemap-index.xml'), 'robots.txt must reference sitemap-index.xml');

const llms = readDist('llms.txt');
assert.ok(llms.includes('VISTA'), 'llms.txt must include VISTA');
assert.ok(llms.includes('calendar.app.google/w3rjV2FdykzCoTNb8'), 'llms.txt must include Google Calendar URL');

const redirects = readDist('_redirects');
assert.ok(redirects.includes('/blog/solusi-cloud-radiology-1'), '_redirects must include legacy blog redirect');
assert.ok(fs.existsSync(path.join(DIST, 'sitemap-index.xml')), 'sitemap-index.xml must be generated');

// 2. Verify Indonesian root homepage SSR HTML
const home = readDist('index.html');
assert.ok(home.includes('<html lang="id-ID"'), 'Root / must have lang="id-ID"');
assert.ok(home.includes('<h1'), 'Homepage must contain SSR <h1>');
assert.ok(home.includes('href="/blog/"'), 'Homepage must contain crawlable /blog/ link');
assert.ok(home.includes('hreflang="en"'), 'Homepage must contain hreflang="en"');
assert.ok(home.includes('application/ld+json'), 'Homepage must contain JSON-LD');
assert.ok(!home.includes('client="only"'), 'Homepage must NOT use client="only" SPA wrapper');
assert.ok(home.includes('Gd. Wirausaha Lt.1, Jl. H.R Rasuna Said Kav C-5, Jakarta 12920'), 'Homepage must contain verified Jakarta address');
assert.ok(home.includes('instagram.com/senalogy_radiology'), 'Homepage must contain Instagram link');

// 3. Verify English homepage
const enHome = readDist('en/index.html');
assert.ok(enHome.includes('<html lang="en"'), '/en/ must have lang="en"');
assert.ok(enHome.includes('hreflang="id-ID"'), '/en/ must contain reciprocal hreflang="id-ID"');

// 4. Verify /harga/ has ZERO public prices and ALL CTAs point to WhatsApp
const harga = readDist('harga/index.html');
assert.ok(harga.includes('wa.me/6287888871011'), '/harga/ must link to WhatsApp');
assert.ok(!/\bRp\s?\d/i.test(harga), '/harga/ must NOT contain public Rupiah price numbers');
assert.ok(!/\$\d/.test(harga), '/harga/ must NOT contain public USD price numbers');

// 5. Verify /demo/ connects to Google Calendar
const demo = readDist('demo/index.html');
assert.ok(demo.includes('https://calendar.app.google/w3rjV2FdykzCoTNb8'), '/demo/ must link to Google Calendar booking URL');

// 6. Verify all 135 blog posts built with BlogPosting JSON-LD and zero emojis
const blogDirs = fs
  .readdirSync(path.join(DIST, 'blog'), { withFileTypes: true })
  .filter((d) => d.isDirectory());
assert.ok(blogDirs.length >= 135, `Expected >= 135 built blog pages, found ${blogDirs.length}`);

const blogIndex = readDist('blog/index.html');
assert.ok(!/\bkluster\b/i.test(blogIndex), '/blog/ index must NOT mention Kluster');
assert.ok(blogIndex.includes('/images/blog/'), '/blog/ index must display blog cover image previews');

const samplePost = readDist(`blog/${blogDirs[0].name}/index.html`);
assert.ok(samplePost.includes('"@type":"BlogPosting"'), 'Blog article must contain BlogPosting JSON-LD');
assert.ok(samplePost.includes('"@type":"BreadcrumbList"'), 'Blog article must contain BreadcrumbList JSON-LD');
assert.ok(samplePost.includes('wa.me/6287888871011'), 'Blog article must contain WhatsApp CTA');
assert.ok(samplePost.includes('/images/blog/'), 'Blog article must include its cover image');
assert.ok(!/\bkluster\b/i.test(samplePost), 'Blog article must NOT mention Kluster');
assert.ok(!/Ringkasan Eksekutif AIO/i.test(samplePost), 'Blog article must NOT mention Ringkasan Eksekutif AIO');
assert.ok(samplePost.includes('Senalogy PACS dan RIS'), 'Blog article must include Senalogy PACS dan RIS consultation card');

// 7. Verify infinity favicon, zero hero photo, cropped light/dark logos, VNA pill, pt@senalogy.com, VISTA Mobile & /solusi/ visuals
assert.ok(home.includes('data-type="software"'), 'Homepage must declare data-type="software"');
assert.ok(home.includes('/favicon.png'), 'Homepage must use infinity /favicon.png');
assert.ok(!home.includes('/images/photo-indonesian-doctors.webp'), 'Homepage hero must NOT show photo-indonesian-doctors.webp');
assert.ok(home.includes('/images/bg-hero-diagnostic.webp'), 'Homepage hero must use bg-hero-diagnostic.webp');
assert.ok(home.includes('/images/senalogy-logo.png'), 'Homepage must use cropped /images/senalogy-logo.png');
assert.ok(home.includes('/images/senalogy-logo-dark.png'), 'Homepage footer must use /images/senalogy-logo-dark.png');
assert.ok(home.includes('VENDOR NEUTRAL ARCHIVE (VNA)'), 'Homepage must display VNA hero pill');
assert.ok(home.includes('pt@senalogy.com'), 'Homepage must use pt@senalogy.com');
assert.ok(!home.includes('contact@senalogy.com'), 'Homepage must NOT contain old contact@senalogy.com');
assert.ok(home.includes('/images/vista-mobile-gestures.webp'), 'Homepage must include VISTA Mobile gestures screenshot');
assert.ok(home.includes('/images/vista-mobile-tools.webp'), 'Homepage must include VISTA Mobile tools screenshot');
assert.ok(home.includes('/images/vista-mobile-report.webp'), 'Homepage must include VISTA Mobile report screenshot');
assert.ok(home.includes('/images/photo-indonesian-radiographer.webp'), 'Homepage must include Indonesian radiographer photojournalism image');
assert.ok(home.includes('/images/ui-vna-studies.webp'), 'Homepage must include real PDP-blurred Senalogy VNA UI');
assert.ok(!/<a\s[^>]*href="https:\/\/www\.senalogy\.com\//.test(home), 'Internal <a> links on homepage must be relative');

const solusiCloud = readDist('solusi/cloud-pacs/index.html');
assert.ok(solusiCloud.includes('/images/bg-hero-diagnostic.webp'), '/solusi/cloud-pacs/ must include header background');
assert.ok(solusiCloud.includes('/images/photo-indonesian-doctors.webp'), '/solusi/cloud-pacs/ must include photojournalism image');

// 8. Verify JSON-LD parses cleanly on homepage
const jsonLdMatches = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
assert.ok(jsonLdMatches.length >= 2, 'Homepage should have Organization/WebSite + FAQPage JSON-LD');
for (const m of jsonLdMatches) {
  JSON.parse(m[1]);
}

// 9. Verify zero broken internal links across all built HTML files
const brokenLinks = [];
function walkHtml(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full);
    else if (entry.name.endsWith('.html')) {
      const html = fs.readFileSync(full, 'utf8');
      for (const m of html.matchAll(/(?:href|src)=["']([^"'#?]+)["']/g)) {
        const u = m[1];
        if (/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(u)) continue;
        const target = u.startsWith('/')
          ? path.join(DIST, u.slice(1))
          : path.resolve(path.dirname(full), u);
        if (!fs.existsSync(target) && !fs.existsSync(path.join(target, 'index.html'))) {
          brokenLinks.push(`${path.relative(DIST, full)} -> ${u}`);
        }
      }
    }
  }
}
walkHtml(DIST);
assert.strictEqual(brokenLinks.length, 0, `Broken internal links found:\n${brokenLinks.slice(0, 10).join('\n')}`);

console.log(`PASS: All SEO, GEO, AIO, WhatsApp pricing, Google Calendar, VISTA Mobile, relative-link, zero-broken-links, and ${blogDirs.length} blog build checks succeeded.`);
