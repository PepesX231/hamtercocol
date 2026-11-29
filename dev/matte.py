#!/usr/bin/env python3
"""Cut an image out of two screenshots of it, one on black and one on white (difference matting).
Used for art made in ChatGPT through the owner's Chrome (the picture can't be downloaded from there directly).
usage: python3 dev/matte.py black.jpg white.jpg out.webp [maxsize]"""
import sys
import numpy as np
from PIL import Image
b = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)
w = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(float)
a = 1 - (w - b).mean(axis=2) / 255
a = np.clip((a - 0.04) / 0.92, 0, 1)
c = np.where(a[..., None] > 0.01, b / np.maximum(a[..., None], 1e-3), 0).clip(0, 255)
im = Image.fromarray(np.dstack([c, a * 255]).astype("uint8"), "RGBA")
im = im.crop(im.getbbox())
m = int(sys.argv[4]) if len(sys.argv) > 4 else 600
im.thumbnail((m, m), Image.LANCZOS)
im.save(sys.argv[3], quality=92); print(sys.argv[3], im.size)
