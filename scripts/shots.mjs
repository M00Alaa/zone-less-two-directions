// Screenshots for the concept review. Usage: node scripts/shots.mjs [baseUrl] [outDir]
import { chromium } from '/workspace/zone-less-shots/node_modules/playwright/index.mjs';
const base = process.argv[2] || 'http://localhost:4313';
const out = process.argv[3] || '/workspace/concept-shots/two-directions';
const browser = await chromium.launch();
const errors = [];
const combos = [
  ['en-dark', '/', 'dark'],
  ['ar-light', '/ar', 'light'],
];
for (const [w, h, tag, dpr] of [[1440, 900, 'desktop1440', 1], [390, 844, 'mobile390', 2]]) {
  for (const [name, path, theme] of combos) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: tag.startsWith('mobile'), isMobile: tag.startsWith('mobile') });
    await ctx.addInitScript((t) => localStorage.setItem('zl:theme', t), theme);
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${tag} ${name} ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`${tag} ${name} pageerror: ${e.message}`));
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${out}/${name}_${tag}.png` });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise(r => setTimeout(r, 90)); } });
    await page.waitForTimeout(1200);
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/${name}_${tag}_full.png`, fullPage: true });
    const issues = await page.evaluate(() => {
      const r = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) r.push(`horizontal overflow ${document.documentElement.scrollWidth}`);
      document.querySelectorAll('h1,h2,h3,p,a,span').forEach((el) => {
        const b = el.getBoundingClientRect();
        if (b.width && (b.right > innerWidth + 2 || b.left < -2) && !el.closest('.mq, .ftr__ghost, .hero__ghost, .idx__preview, .hdr__nav')) r.push(`offscreen ${el.className} ${Math.round(b.left)}-${Math.round(b.right)}`);
      });
      return r.slice(0, 10);
    });
    if (issues.length) console.log(tag, name, issues);
    await ctx.close();
  }
}
console.log(errors.length ? errors.join('\n') : 'no console errors');
await browser.close();
