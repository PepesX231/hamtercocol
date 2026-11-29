#!/usr/bin/env python3
"""Make art with OpenAI image models through our Netlify function (dev/guide_server/img_entry.ts).
usage: python3 dev/gen_img.py OUT.png "prompt" [--ref a.png --ref b.png] [--size 1024x1024] [--model gpt-image-2.5-flare] [--opaque]"""
import argparse, base64, json, os, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument("out"); ap.add_argument("prompt")
ap.add_argument("--ref", action="append", default=[]); ap.add_argument("--size", default="1024x1024")
ap.add_argument("--model", default="gpt-image-2.5-flare"); ap.add_argument("--opaque", action="store_true")
a = ap.parse_args()
body = {"prompt": a.prompt, "size": a.size, "model": a.model, "background": "opaque" if a.opaque else "transparent",
        "refs": [base64.b64encode(open(r, "rb").read()).decode() for r in a.ref]}
req = urllib.request.Request("https://hamsterhub-guide.netlify.app/api/img", json.dumps(body).encode(),
    {"content-type": "application/json", "x-key": open(os.path.join(HERE, "guide_server", ".imgkey")).read().strip()})
r = json.loads(urllib.request.urlopen(req, timeout=180).read())
if "b64" not in r: raise SystemExit(r)
open(a.out, "wb").write(base64.b64decode(r["b64"])); print("saved", a.out)
