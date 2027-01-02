// The home page must look the same with the whole old stylesheet and with lean.css (dev/builds/lean.mjs). The site served at :8791. node dev/builds/lean_check.js <width> <height> [touch]
// Reads every element (and ::before/::after) with lean, with the whole one and with lean again; what differs only in the middle is a loss. Also names every rule that lean left out though something on the page matches it.
const { chromium } = require('playwright'); const [W, H, T] = [+process.argv[2] || 1440, +process.argv[3] || 900, !!process.argv[4]];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: T, hasTouch: T })).newPage();
  await p.goto('http://localhost:8791/hamtercocol/next/', { waitUntil: 'commit' }); await p.waitForSelector('.hs[data-torn]', { timeout: 60000 });
  for (let y = 0; y < 9000; y += 800) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(60); }
  await p.evaluate(() => { const c = document.querySelector('.bk-go')?.closest('button,a,[role=button],li'); c?.click(); document.getElementById('menuBtn')?.click(); }); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => {
    const tag = [...document.querySelectorAll('style')].find((s) => /lean\.css/.test(s.textContent)), put = (n) => new Promise((ok) => { tag.onload = () => setTimeout(ok, 120); tag.textContent = tag.textContent.replace(/(lean|legacy)\.css/, n + '.css'); });
    document.getAnimations().forEach((a) => a.pause()); const els = [...document.querySelectorAll('body *:not(script):not(style)')], skip = /^(transform|opacity|translate|rotate|scale|-webkit-locale|perspective-origin|transform-origin)$/;
    const snap = () => els.flatMap((e) => ['', '::before', '::after'].map((q) => { const s = getComputedStyle(e, q || null); if (q && s.content === 'none') return null; const o = []; for (const k of s) if (!skip.test(k) && !/^--/.test(k)) o.push(k + ':' + s.getPropertyValue(k)); return o; }));
    const A = snap(); await put('legacy'); const B = snap(); await put('lean'); const C = snap(), bad = [];
    A.forEach((a, i) => { const e = els[(i / 3) | 0], b = B[i], c = C[i], n = e.tagName + '.' + (e.className?.baseVal ?? e.className); if (!a !== !b) { bad.push(n + ' pseudo'); return; } if (!a) return; a.forEach((v, j) => { if (v !== b[j] && v === c[j]) bad.push(`${n.slice(0, 50)} | ${v.slice(0, 60)} | ${b[j].slice(0, 60)}`); }); });
    const txt = async (n) => { const s = new CSSStyleSheet(); s.replaceSync(await (await fetch('/hamtercocol/next/legacy/' + n + '.css')).text()); return s; }, flat = (l, o = []) => { for (const r of l) { if (r.selectorText) o.push(...r.selectorText.split(/,(?![^(]*\))/).map((x) => x.trim())); else if (r.cssRules && !/keyframes/i.test(r.cssText.slice(0, 20))) flat(r.cssRules, o); } return o; };
    const lean = new Set(flat((await txt('lean')).cssRules)), lost = []; for (const s of new Set(flat((await txt('legacy')).cssRules))) { if (lean.has(s)) continue; const q = s.replace(/::[\w-]+(\([^)]*\))?/g, '').replace(/:(hover|focus|active|focus-visible|focus-within|visited|target|checked|disabled|before|after)(?![\w-])/g, '') || '*'; try { if (document.querySelector(q)) lost.push(s); } catch {} }
    return { elements: els.length, same: A.filter(Boolean).length, bad: bad.length, first: bad.slice(0, 12), lost: lost.length, lostFirst: lost.slice(0, 12), h: document.documentElement.scrollHeight };
  });
  console.log(W, H, T ? 'touch' : '', JSON.stringify(r, null, 1)); await b.close();
})();
