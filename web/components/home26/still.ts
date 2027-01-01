// A canvas is its own surface for the graphics chip and is handed over again with every frame, seen or not. On a phone a dozen of them (the sea, the map) took half of all frames (measured at 3x, 1 ม.ค.; owner: "แล็คจนเกือบร้องไห้").
// What is painted once and never again therefore becomes an ordinary picture, which costs nothing while the page moves.
export const touch = () => matchMedia("(max-aspect-ratio: 92/100)").matches || matchMedia("(pointer: coarse)").matches;
export async function still(c: HTMLCanvasElement, solid: boolean) {
  const b = await new Promise<Blob | null>((r) => c.toBlob(r, solid ? "image/jpeg" : "image/webp", 0.9)); if (!b) return null;
  const i = new Image(); i.alt = ""; i.src = URL.createObjectURL(b); i.style.cssText = c.style.cssText; i.style.maxWidth = "none"; Object.assign(i.dataset, c.dataset);
  try { await i.decode(); } catch { URL.revokeObjectURL(i.src); return null; }
  return i;
}
export const swap = (c: HTMLCanvasElement, i: HTMLImageElement) => { c.replaceWith(i); c.width = c.height = 0; }; // the canvas gives its memory back at once
