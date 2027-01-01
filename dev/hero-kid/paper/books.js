// The seniors' portfolios as real books: a cover with its own thickness, a block of pages, a cover that no longer lies quite flat. ?k=scale&b=[[cover,x,y,turn,z,lift],...]&w=&h=&rx=&ry=
import * as T from "three";
const Q = new URLSearchParams(location.search), K = +(Q.get("k") || 1), W = +Q.get("w"), H = +Q.get("h"), B = JSON.parse(Q.get("b")), S = +(Q.get("s") || 1);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const canvas = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; };
const load = (u) => new Promise((ok) => new T.TextureLoader().load(u, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; ok(t); }));
const pages = canvas(1024, 64, (g) => { g.fillStyle = "#f6efe2"; g.fillRect(0, 0, 1024, 64); for (let y = 0; y < 64; y += 1.5) { g.globalAlpha = .18 + rnd() * .5; g.fillStyle = rnd() < .5 ? "#b9a88d" : "#fffdf8"; g.fillRect(0, y, 1024, .8); } });
const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(W * K, H * K, false); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping;
const s = new T.Scene(), D = 2600, c = new T.PerspectiveCamera(2 * Math.atan(H / 2 / D) * 57.2958, W / H, 100, 8000); c.position.z = D;
s.add(new T.HemisphereLight("#ffffff", "#ffeccb", 2.35)); const l = new T.DirectionalLight("#fff6e6", 1.35); l.castShadow = true; l.shadow.mapSize.set(4096, 4096); Object.assign(l.shadow.camera, { left: -W * .8, right: W * .8, top: H, bottom: -H, near: 100, far: 6000 }); l.shadow.bias = -.0008; l.shadow.normalBias = 1.2; s.add(l);
const g = new T.Group(); g.rotation.set(+(Q.get("rx") || -.2), +(Q.get("ry") || -.2), 0); s.add(g);
const floor = new T.Mesh(new T.PlaneGeometry(W * 3, H * 3), new T.ShadowMaterial({ color: "#4a2c10", opacity: .34 })); floor.receiveShadow = true; g.add(floor);
// one book: back cover, pages a little inside it, front cover bent up at its free edge
async function book([id, x, y, turn, z = 0, lift = 10]) {
  const w = 560 * S, h = +(Q.get("bh") || 700) * S, t = 44 * S, k = 3.4 * S, o = new T.Group(); o.position.set(x, y, z); o.rotation.z = -turn * Math.PI / 180; g.add(o);
  const map = await load(`bk-${id}.png`), ic = document.createElement("canvas"); ic.width = ic.height = 1; const x2 = ic.getContext("2d"); x2.drawImage(map.image, 0, 0, 20, 700, 0, 0, 1, 1); const [R, G, L] = x2.getImageData(0, 0, 1, 1).data, tone = new T.Color(`rgb(${R},${G},${L})`);
  const side = new T.MeshStandardMaterial({ color: tone, roughness: .7 }), paper = new T.MeshStandardMaterial({ map: pages, roughness: 1 });
  const bend = (px) => lift * S * Math.pow(Math.max(0, (px / w + .5)), 3);
  const slab = (front, back, zz, curve) => { const q = new T.BoxGeometry(w, h, k, 60, 1, 1); const p = q.attributes.position; if (curve) { for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + bend(p.getX(i))); q.computeVertexNormals(); } const m = new T.Mesh(q, [side, side, side, side, front, back]); m.position.z = zz; m.castShadow = m.receiveShadow = true; o.add(m); };
  slab(side, side, k / 2, 0); slab(new T.MeshStandardMaterial({ map, roughness: .62 }), new T.MeshStandardMaterial({ color: "#fffaf0", roughness: .9 }), t, 1);
  const blk = new T.Mesh(new T.BoxGeometry(w - 9 * S, h - 9 * S, t - k), paper); blk.position.set(-3.5 * S, 0, t / 2); blk.castShadow = blk.receiveShadow = true; o.add(blk);
  // the back of the book, a little round, and the groove beside it where the cover folds
  const sp = new T.Mesh(new T.CylinderGeometry((t + k) / 2, (t + k) / 2, h, 24, 1, false, Math.PI, Math.PI), side); sp.scale.x = .32; sp.position.set(-w / 2, 0, (t + k) / 2); sp.castShadow = true; o.add(sp);
  const fold = new T.Mesh(new T.PlaneGeometry(26 * S, h), new T.MeshBasicMaterial({ transparent: true, map: canvas(64, 4, (q) => { const a = q.createLinearGradient(0, 0, 64, 0); a.addColorStop(0, "rgba(255,255,255,.2)"); a.addColorStop(.35, "rgba(0,0,0,0)"); a.addColorStop(.6, "rgba(0,0,0,.34)"); a.addColorStop(.72, "rgba(255,255,255,.16)"); a.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = a; q.fillRect(0, 0, 64, 4); }) })); fold.position.set(-w / 2 + 15 * S, 0, t + k / 2 + .6); o.add(fold);
}
for (const b of B) await book(b);
const N = 24, w = W * K, h = H * K, a = new Float32Array(w * h * 4), b = new Uint8Array(w * h * 4), gl = r.getContext();
for (let i = 0; i < N; i++) { const q = Math.sqrt((i + .5) / N) * 420, t = i * 2.39996; l.position.set(-900 + Math.cos(t) * q, 1000 + Math.sin(t) * q, 2000); r.render(s, c); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); for (let j = 0; j < a.length; j++) a[j] += b[j]; }
const o = document.createElement("canvas"); o.width = w; o.height = h; const d = o.getContext("2d").createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = ((h - 1 - y) * w + x) * 4, e = (y * w + x) * 4, al = a[p + 3] / N; d.data[e + 3] = al; for (let j = 0; j < 3; j++) d.data[e + j] = al ? Math.min(255, a[p + j] / N * 255 / al) : 0; }
o.getContext("2d").putImageData(d, 0, 0); document.body.append(o); window.done = 1;
