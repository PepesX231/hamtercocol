// One flag for the whole page (map + ending): pole, sleeve and cloth are one object with one white cut line and one brown side (owner, 25 ธ.ค. รอบ 5).
// The cloth is a swallowtail sewn round the pole; its folds are flat darker and lighter bands that travel with the wind. Pole at x = 9, cloth from y = 9.
const N = 18;
export function cloth(L: number, T: number, t: number) {
  const a = (i: number) => (i / N) * 7.4 - t, y = (i: number) => 9 + T * 0.13 * Math.pow(i / N, 0.7) * Math.sin(a(i)) + (i / N) * 1.5, x = (i: number) => 9 + (L * i) / N - 1.3 * (i / N) * Math.cos(a(i)), p = (X: number, Y: number) => `${X.toFixed(1)} ${Y.toFixed(1)}`;
  let top = "", bot = "", dark = "", light = "";
  for (let i = 0; i <= N; i++) { top += (i ? "L" : "M") + p(x(i), y(i)); bot = "L" + p(x(i), y(i) + T) + bot; }
  const notch = "L" + p(x(N) - T * 0.36, y(N) + T / 2);
  // a band = the part of the cloth that turns away from (dark) or to (light) the sun; it stops short of the notch
  for (let i = 0; i < N; i++) {
    const c = Math.cos(a(i + 0.5)), quad = (from: number, to: number) => `M${p(x(i), y(i) + T * from)}L${p(x(i + 1), y(i + 1) + T * from)}L${p(x(i + 1), y(i + 1) + T * to)}L${p(x(i), y(i) + T * to)}Z`, cut = Math.max(0, (x(i + 1) - (x(N) - T * 0.36)) / (T * 0.36)) * 0.5;
    const put = cut > 0 ? quad(0, 0.5 - cut) + quad(0.5 + cut, 1) : quad(0, 1);
    if (c > 0.45) dark += put; else if (c < -0.62) light += put;
  }
  return { body: `${top}${notch}${bot}Z`, dark, light, y };
}
// the parts, back to front; the map moves the pole by its d and the cloth by its group
export const POLE = (cls = "") => ["#8d7452|10.4|5.2|1.8|2.4", "#fff|9|6.6|0|0", "#8f3d0c|9|3.8|0|0", "#c2601f|8.3|1.2|0|0"].map((v) => v.split("|")).map(([c, x, w, , dy]) => `<path class="${cls}" data-x="${x}" data-y="${dy}" d="M${x} ${74 + +dy * 0.3}V${5 + +dy}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`);
export const CLOTH = (L: number, T: number, t: number) => {
  const c = cloth(L, T, t);
  return `<path class="s" d="${c.body}" fill="#8d7452" stroke="#8d7452" stroke-width="3" stroke-linejoin="round" transform="translate(1.6 3.2)"/><path class="b" d="${c.body}" fill="#ff8a30" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/><path class="b" d="${c.body}" fill="#ff8a30"/><path class="d" d="${c.dark}" fill="#ee6c14"/><path class="l" d="${c.light}" fill="#ffa64f"/>`;
};
// the hem sewn round the pole, and the knob on top
export const SLEEVE = (T: number) => `<rect x="5.8" y="8.200" width="6.600" height="${T + 1.6}" rx="2.4" fill="#d9560c"/><rect x="6.900" y="9.600" width="1.500" height="${T - 1.2}" rx=".7" fill="#ff9a45"/><circle cx="9" cy="3.6" r="4.6" fill="#fff"/><circle cx="9" cy="3.6" r="3.2" fill="#ffc93c"/><circle cx="8.100" cy="2.700" r="1" fill="#fff3c4"/>`;
