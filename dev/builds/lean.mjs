// The home page shows only the header and the footer of the old page (LegacyRuntime `lean`), but loaded its whole stylesheet: 512 KB, 6,267 rules that every change on the page was matched against (owner, 3 ม.ค.: "Optimizee").
// Writes web/public/legacy/lean.css (the rules whose classes and ids occur anywhere in our source, the header or the footer) and lean.html (header + footer). Runs before every `npm run build`; by hand: node dev/builds/lean.mjs
// Check after a change: node dev/builds/lean_check.js (every element of the home page must look the same with both files).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const W = path.join(path.dirname(new URL(import.meta.url).pathname), "../../web"), L = W + "/public/legacy";
const postcss = createRequire(W + "/package.json")("postcss");
const read = (d, ext) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? read(d + "/" + e.name, ext) : ext.test(e.name) ? [fs.readFileSync(d + "/" + e.name, "utf8")] : []));
const html = fs.readFileSync(L + "/body.html", "utf8").replace(/<main id="main">[\s\S]*<\/main>/, "");
const source = [...read(W + "/components", /\.tsx?$/), ...read(W + "/lib", /\.tsx?$/), ...read(W + "/app", /\.tsx?$/), html, fs.readFileSync(L + "/js/046.js", "utf8")].join("\n"), css = read(W + "/app", /\.css$/).join("\n");
const words = new Set(source.match(/[A-Za-z_][\w-]*/g)), heads = [...source.matchAll(/([A-Za-z_][\w-]*-)\$\{/g)].map((m) => m[1]); // heads: names put together at run time, `cmp-${id}`
const known = (n) => words.has(n) || heads.some((h) => n.startsWith(h));
const bare = (s) => { let o = "", d = 0; for (let i = 0; i < s.length; i++) { if (!d && /^:(not|is|where|has)\(/.test(s.slice(i, i + 8))) { i = s.indexOf("(", i); d = 1; continue; } if (d) { if (s[i] === "(") d++; if (s[i] === ")") d--; continue; } o += s[i]; } return o.replace(/\[[^\]]*\]/g, ""); }; // what stands inside :is(), :not() and [] is not asked about: then the rule stays
const used = (s) => [...bare(s).matchAll(/[.#]((?:\\.|[\w-])+)/g)].every((m) => known(m[1].replace(/\\/g, "")));
const root = postcss.parse(fs.readFileSync(L + "/legacy.css", "utf8")); let kept = 0, all = 0;
root.walkRules((r) => { if (r.parent.type === "atrule" && /keyframes$/.test(r.parent.name)) return; all++; const s = r.selectors.filter(used); if (!s.length) r.remove(); else { kept++; if (s.length < r.selectors.length) r.selectors = s; } });
const names = css + source; let text = ""; root.walkDecls((d) => { if (/^(animation|--)/.test(d.prop)) text += " " + d.value; });
root.walkAtRules(/keyframes$/, (k) => { if (!new RegExp(`(^|[^\\w-])${k.params}(?![\\w-])`).test(text + " " + names)) k.remove(); });
root.walkComments((c) => c.remove()); for (let n = 1; n; ) { n = 0; root.walkAtRules((a) => { if (a.nodes && !a.nodes.length) { a.remove(); n++; } }); }
const out = root.toString(); fs.writeFileSync(L + "/lean.css", out); fs.writeFileSync(L + "/lean.html", html);
console.log(`lean.css ${Math.round(out.length / 1e3)}K, ${kept} of ${all} rules; lean.html ${Math.round(html.length / 1e3)}K`);
