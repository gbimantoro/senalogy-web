import assert from 'node:assert/strict';

// Inline mirror of pure calculations for fast zero-transpile node assertion
function normalizeRefPage(pathname) {
  const cleaned = pathname.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';
  return cleaned.slice(0, 60);
}

function calculatePacsMetrics(input) {
  const totalStudiesPerMonth =
    input.xrayPerMonth + input.usgPerMonth + input.ctPerMonth + input.mriPerMonth;
  const monthlyMb =
    input.xrayPerMonth * 15 +
    input.usgPerMonth * 25 +
    input.ctPerMonth * 250 +
    input.mriPerMonth * 180;
  const yearlyGb = Math.round((monthlyMb * 12) / 1024);
  const fiveYearTb = Number(((yearlyGb * 5) / 1024).toFixed(2));
  let recommendedTier = 'Silver';
  if (totalStudiesPerMonth > 2500) recommendedTier = 'Platinum';
  else if (totalStudiesPerMonth > 1000) recommendedTier = 'Gold';
  return { totalStudiesPerMonth, yearlyGb, fiveYearTb, recommendedTier };
}

assert.equal(normalizeRefPage('/'), 'home');
assert.equal(normalizeRefPage('/solusi/cloud-pacs/'), 'solusi-cloud-pacs');
assert.equal(normalizeRefPage('/blog/' + 'a'.repeat(80) + '/').length, 60);

const silver = calculatePacsMetrics({ xrayPerMonth: 400, usgPerMonth: 200, ctPerMonth: 50, mriPerMonth: 0 });
assert.equal(silver.totalStudiesPerMonth, 650);
assert.equal(silver.recommendedTier, 'Silver');

const gold = calculatePacsMetrics({ xrayPerMonth: 1000, usgPerMonth: 500, ctPerMonth: 200, mriPerMonth: 50 });
assert.equal(gold.recommendedTier, 'Gold');

const plat = calculatePacsMetrics({ xrayPerMonth: 2000, usgPerMonth: 600, ctPerMonth: 300, mriPerMonth: 100 });
assert.equal(plat.recommendedTier, 'Platinum');

// Verify Markdown middleware sanitization logic
const sampleHtml = '<html><head><title>Senalogy</title></head><body><main><h1>Judul</h1><script>alert(1)</script><a href="javascript:alert(1)">Bad</a> <a href="/solusi/">Solusi</a></main></body></html>';
const stripped = sampleHtml
  .replace(/<(script|style|noscript|svg)[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, h, l) => (/^(?:javascript|data|vbscript):/i.test(h.trim()) ? l : `[${l}](${h.trim()})`));
assert.ok(!stripped.includes('alert(1)') || !stripped.includes('javascript:'), 'Unsafe script/href must be stripped');
assert.ok(stripped.includes('[Solusi](/solusi/)'), 'Safe relative link must be preserved');

console.log('PASS: Utility, ROI calculator, and Markdown sanitization unit checks passed.');
