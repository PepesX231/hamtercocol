// The map of the home page as pictures for a phone (web/components/home26/MapStill.tsx): it falls in bands from north to south, then stands; the live 3D map is fetched only when somebody presses it.
// Run again when the map's data or look change (the site served at :8791, see HANDOFF): node dev/map-still/bake.js <folder for the png bands>; then python3 dev/map-still/pack.py <folder>
const { chromium } = require('playwright'), fs = require('fs'), out = process.argv[2], BANDS = 8;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (w, h, d) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, isMobile: true, hasTouch: true })).newPage();
    await p.route('**/ThailandMap-*.js', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('c.setPixelRatio(Math.min(window.devicePixelRatio,', 'c.setPixelRatio(Math.max(window.devicePixelRatio,') }); }); // sharper than the live one
    await p.goto('http://localhost:8791/hamtercocol/next/?livemap', { waitUntil: 'load' }); await p.waitForSelector('.hs[data-torn]', { timeout: 45000 });
    await p.evaluate(() => { const r = document.querySelector('.mp-map').getBoundingClientRect(); scrollTo({ top: scrollY + r.top, behavior: 'instant' }); });
    await p.waitForFunction(() => document.querySelector('.mp-map iframe')?.contentDocument?.querySelector('.map-markers[data-pins]'), null, { timeout: 30000 }); await p.waitForTimeout(3500); return p;
  };
  const read = () => { // where the map and its names stand in the stage
    const f = document.querySelector('.mp-map iframe'), d = f.contentDocument, k = d.querySelector('.map-canvas').getBoundingClientRect(), names = [...d.querySelectorAll('.map-marker:not([data-edge]) .pp-n')].map((n) => { const r = n.getBoundingClientRect(); return { t: n.innerText.trim(), x: r.left + r.width / 2 - k.left, y: r.top + r.height / 2 - k.top, s: parseFloat(getComputedStyle(n.querySelector('em')).fontSize), id: n.closest('.map-marker').dataset.id }; });
    return { w: k.width, h: k.height, names };
  };
  const shoot = (codes) => new Promise((done) => { const w = document.querySelector('.mp-map iframe').contentWindow, h = w.__hhMap; for (const [c, g] of h.groups) g.visible = !codes || codes.includes(c); let top = [...h.groups.values()][0]; while (top.parent) top = top.parent; top.traverse((o) => { if (o.isSprite || [].concat(o.material || []).some((m) => m.blending === 2)) { o.visible = false; Object.defineProperty(o, 'visible', { get: () => false, set() {}, configurable: true }); } }); /* the little lights that flash up here and there: one of them lay in every band (3 ม.ค.) */ h.draw(); w.requestAnimationFrame(() => w.requestAnimationFrame(() => {})); const c = w.document.querySelector('.map-canvas canvas'); const gl = c.getContext('webgl2'); const go = gl.drawElements; let t; const grab = () => { clearTimeout(t); t = 0; done(c.toDataURL('image/png')); }; gl.drawElements = function (...a) { go.apply(this, a); if (!t) { t = 1; w.queueMicrotask(() => { gl.drawElements = go; grab(); }); } }; });
  const sizes = [[412, 870, 3], [360, 640, 1], [390, 844, 1], [430, 932, 1]], all = {};
  await Promise.all(sizes.map(async ([w, h, d]) => { const p = await open(w, h, d); const r = await p.evaluate(read); fs.writeFileSync(`${out}/full-${w}.png`, Buffer.from((await p.evaluate(shoot, null)).split(',')[1], 'base64')); all[w] = { view: h, ...r };
    if (w === 412) { const codes = await p.evaluate(() => { const h = document.querySelector('.mp-map iframe').contentWindow.__hhMap; return [...h.groups].map(([c, g]) => { let s = 0, n = 0; const q = g.children[1]?.geometry.getAttribute('position'); if (q) for (let i = 0; i < q.count; i++) { s += q.getZ(i); n++; } return [c, n ? s / n : 0]; }).sort((a, b) => a[1] - b[1]).map((e) => e[0]); });
      for (let i = 0; i < BANDS; i++) { const part = codes.slice(Math.round(i * codes.length / BANDS), Math.round((i + 1) * codes.length / BANDS)); fs.writeFileSync(`${out}/band-${i}.png`, Buffer.from((await p.evaluate(shoot, part)).split(',')[1], 'base64')); } } }));
  fs.writeFileSync(`${out}/names.json`, JSON.stringify(all)); await b.close();
})();
