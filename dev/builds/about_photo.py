"""The torn photograph at the top of the About page: img/win-idin.webp on a sheet of torn white paper -> img/about-idin{,-s}.webp

The photo is kept whole. The tear only nibbles its outermost 9 px (the certificate ends 25 px from the edge), the rest of
the irregular edge is paper added outside it. Needs pillow and numpy. Usage: python3 dev/builds/about_photo.py
"""
import os
import numpy as np
from PIL import Image, ImageFilter

IMG = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'img')
PAD, PAPER = 60, (255, 254, 249)
rng = np.random.default_rng(29)


def line(n, parts):
    """a torn line n px long: sums of random walks at several lengths (px between points, height)"""
    x, y = np.arange(n), np.zeros(n)
    for step, amp in parts:
        k = np.arange(0, n + step, step)
        y += np.interp(x, k, rng.uniform(-1, 1, len(k))) * amp
    return y


def sheet(w, h, inset, parts):
    """mask of a w x h sheet whose four sides are torn, each `inset` px in on average"""
    yy, xx = np.mgrid[0:h, 0:w]
    l, r = inset + line(h, parts), w - 1 - inset + line(h, parts)
    t, b = inset + line(w, parts), h - 1 - inset + line(w, parts)
    d = np.minimum.reduce([xx - l[:, None], r[:, None] - xx, yy - t[None, :], b[None, :] - yy])
    return np.clip(d + .5, 0, 1)


photo = Image.open(os.path.join(IMG, 'win-idin.webp')).convert('RGB')
w, h = photo.size
W, H = w + PAD * 2, h + PAD * 2
paper = sheet(W, H, 27, [(270, 15), (95, 8), (26, 3), (4, 1.1)])
inner = np.zeros((H, W))
inner[PAD:-PAD, PAD:-PAD] = sheet(w, h, 4, [(160, 2), (30, 1.4), (6, .9)])
# the torn rim of thick paper: fibres, a touch darker where the printed layer came off
fib = np.asarray(Image.fromarray((rng.random((H, W)) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.3)), float)
fib = (fib - fib.mean()) / fib.std()
near = np.asarray(Image.fromarray((inner * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5)), float) / 255
rgb = np.array(PAPER, float)[None, None] + (fib * 2.2 - near * 16)[..., None] * np.array([1, 1.04, 1.2])
pic = np.zeros((H, W, 3))
pic[PAD:-PAD, PAD:-PAD] = np.asarray(photo, float)
rgb = rgb * (1 - inner[..., None]) + pic * inner[..., None]
out = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), paper * 255]).astype('uint8'), 'RGBA').crop((8, 8, W - 8, H - 8))
out.save(os.path.join(IMG, 'about-idin.webp'), quality=84, method=6)
s = out.resize((720, round(720 * out.height / out.width)), Image.LANCZOS)
s.save(os.path.join(IMG, 'about-idin-s.webp'), quality=82, method=6)
print(out.size, s.size)
