// A fish cut out of the answer sheet with scissors and bent a little by hand; its eye is an answer filled in by pencil. ?k=&v=shape
import * as T from "three"; import { print } from "./burst.js";
const Q = new URLSearchParams(location.search), K = +(Q.get("k") || 2), V = +(Q.get("v") || 0), W = 620, H = 420;
await document.fonts.load("20px Mitr", "กขคง1");
// half heights along the body: an almond, a narrow root, a tail cut straight with the scissors
const P = [{ A: 92, B: 84, T: 92, cut: 46, fin: 30 }, { A: 60, B: 54, T: 74, cut: 52, fin: 20 }][V];
const at = (u, j) => { const R = 15, r = .77, m = j === 1 ? P.A : P.B; return u < r ? R * (u / r) + m * Math.sin(3.1416 * Math.pow(u / r, .74)) ** .92 : R + (P.T - R) * ((u - r) / (1 - r)); };
const L = 470, tex = (() => { const c = document.createElement("canvas"); c.width = 1400; c.height = 900; const g = c.getContext("2d"); print(g, 1400, 900, 100);
  const ex = (.155 * L + 40) * 2.4, ey = (210 - 20) * 2.15; g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(ex, ey, 54, 0, 7); g.fill(); g.strokeStyle = "#e9a877"; g.lineWidth = 6; g.beginPath(); g.arc(ex, ey, 46, 0, 7); g.stroke(); g.strokeStyle = "#3b3550"; g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); for (let j = 0; j < 17; j++) { const q = (j / 16 - .5) * 78, e = Math.sqrt(Math.max(0, 41 * 41 - q * q)); g.lineTo(ex + (j % 2 ? e : -e) * .9 + q * .25, ey + q); } g.stroke();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; })();
const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(W * K, H * K, false); r.setClearColor(0, 0); r.toneMapping = T.NoToneMapping;
const s = new T.Scene(), c = new T.PerspectiveCamera(2 * Math.atan(H / 2 / 1600) * 57.2958, W / H, 100, 4000); c.position.z = 1600; s.add(new T.HemisphereLight("#ffffff", "#bfe6ee", 2.2)); const l = new T.DirectionalLight("#fff4de", 1.5); l.position.set(-500, 900, 900); s.add(l);
const nu = 200, nv = 30, p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv * 2 - 1, h = v > 0 ? at(u, 1) : at(u, 2), fin = v > 0 && u > .3 && u < .6 ? P.fin * (u < .36 ? (u - .3) / .06 : 1 - (u - .36) / .24) : 0, e = (Math.sin(u * 47 + v) + Math.sin(u * 21)) * .5, y = v * (h + fin + e), x = u * L + (u > .86 ? (Math.abs(v) - 1) * P.cut * ((u - .86) / .14) : 0), q = x / L - .5;
  p.push(x - L / 2, y, 40 * Math.sin(q * 5.2 + .5) - Math.abs(y) * .34); uv.push((x + 40) * 2.4 / 1400, 1 - (210 - y) * 2.15 / 900); }
for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, a + 1, b + 1, a, b + 1, b); }
const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, side: T.DoubleSide, roughness: .95 })); m.rotation.set(.12, -.32, .04); s.add(m);
// the fold down the middle that the scissors followed
r.render(s, c); const o = document.createElement("canvas"); o.width = W * K; o.height = H * K; o.getContext("2d").drawImage(r.domElement, 0, 0); document.body.append(o); window.done = 1;
