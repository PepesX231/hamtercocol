"""Small copies of the posters the page shows small (owner 1 ธ.ค.: TGS wheel and All for One shelf lagged).

For every map-app/projects/*/poster.* and img/afo-*.webp poster, writes <name>-s.webp (240 px wide, shelf spines) and
<name>-m.webp (720 px wide, wheel cards) beside it. The page picks them with lib/site.ts thumb(). Run after map_app.py.
"""
import glob, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SIZES = {"s": 240, "m": 720}

def make(path):
    base = os.path.splitext(path)[0]
    im = None
    for tag, w in SIZES.items():
        out = f"{base}-{tag}.webp"
        if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(path):
            continue
        im = im or Image.open(path).convert("RGB")
        small = im.copy()
        small.thumbnail((w, w * 4), Image.LANCZOS)
        small.save(out, "WEBP", quality=72, method=6)

files = glob.glob(os.path.join(ROOT, "map-app", "projects", "*", "poster.*"))
files += [f for f in glob.glob(os.path.join(ROOT, "img", "afo-*.webp")) if not f.endswith(("-s.webp", "-m.webp"))]
for f in files:
    if not f.endswith(("-s.webp", "-m.webp")):
        make(f)
print("thumbs for", len(files), "posters")
