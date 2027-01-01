# The torn edge round the picture on the course pages (app/start/[id]): one mask for the clip, one sheet of white paper with its soft shadow under it.
# python3 dev/builds/tear.py   ->   web/public/route-art/tear-cut.webp, tear-rim.webp (both 5:4, stretched over the same box)
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/public/route-art/')
W, H, S = 1200, 960, 2
rng = np.random.default_rng(69)
def noise(n, steps):  # waves of a few sizes, each a smooth random line: long bends first, fibres last
    o = np.zeros(n)
    for step, amp in steps:
        k = max(int(n / step), 2); o += amp * np.interp(np.linspace(0, k, n), np.arange(k + 1), rng.uniform(-1, 1, k + 1))
    return o
def side(n, inset, steps): return inset + noise(n, steps)
def ring(t, r, b, l):  # four depths, one per side, to one closed line
    n, m = len(t), len(r); x = np.linspace(l[0], W - r[0], n); y = np.linspace(t[-1], H - b[-1], m)
    return [*zip(x, t), *zip(W - r, y), *zip(x[::-1], (H - b)[::-1]), *zip(l[::-1], y[::-1])]
big = [(260, 9), (90, 5), (34, 3), (9, 1.6), (4, .9)]
cut = [side(n, 46, big) for n in (W, H, W, H)]
rim = [c - 9 - np.clip(noise(len(c), [(150, 9), (46, 6), (15, 3), (5, 1.4)]) + 5, 0, 24) for c in cut]  # the paper's white core, wide here, gone there
def fill(p):
    m = Image.new('L', (W * S, H * S)); ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in p], fill=255); return m.resize((W, H), Image.LANCZOS)
c, r = fill(ring(*cut)), fill(ring(*rim))
Image.merge('RGBA', [Image.new('L', (W, H), 255)] * 3 + [c]).save(O + 'tear-cut.webp', quality=40, alpha_quality=90, method=6)
sh = np.asarray(Image.fromarray(np.roll(np.asarray(r), 9, 0)).filter(ImageFilter.GaussianBlur(11))).astype('f4') / 255 * .26
a = np.asarray(r).astype('f4') / 255; al = a + sh * (1 - a)
ink, paper = np.array([43, 35, 88], 'f4'), np.array([255, 255, 255], 'f4') - np.abs(rng.normal(0, 3.2, (H, W, 1)))
rgb = (paper * a[..., None] + ink * (sh * (1 - a))[..., None]) / np.maximum(al, 1e-4)[..., None]
Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255]).astype('u1'), 'RGBA').save(O + 'tear-rim.webp', quality=78, alpha_quality=85, method=6)
