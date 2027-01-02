#!/usr/bin/env python3
"""Builds น้องไอดิน's 3D Thailand map (repo hamsterhub-hall-of-fame-map) into ../map-app/.

GitHub Pages serves it at /hamtercocol/map-app/. The Next.js page /map/ (web/app/map/page.tsx)
shows it in an iframe with ?embed, so the mouse wheel scrolls the page instead of zooming.

    python3 dev/builds/map_app.py /path/to/hamsterhub-hall-of-fame-map

The map repo needs `npm ci` first. Data is the map's review data (public/__local-preview/data.json),
the same students and projects as https://hamsterhub-map-review.vercel.app.
The hamster chat (Gemini) needs a server, so on GitHub Pages it shows its "browse by hand" fallback.
"""
import os, re, shutil, subprocess, sys, tempfile

BASE = "/hamtercocol/map-app/"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "map-app")

# The map's code and data use absolute paths like "/demo/x.png". Vite's base only fixes imported
# files, so prefix every public-folder path that sits right after a quote, backtick or "(".
PUBLIC = r"(?:demo|audio|projects|review|__local-preview|data|portraits|logos)/|(?:mascot-script\.json|hamster-official\.webp|hamsterhub-logo\.png|credits\.txt|hamster-icon\.png|footer-icon\.webp|favicon\.(?:ico|svg))\b"
PATH_RE = re.compile(r"""(["'`(])/(""" + PUBLIC + ")")


def main():
    src = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "..", "hamsterhub-hall-of-fame-map"))
    if not os.path.isdir(os.path.join(src, "node_modules")):
        sys.exit(f"Run `npm ci` in {src} first.")
    # hamtercocol's own changes to the map (embed, site colours, home-page links): dev/builds/map_patches/
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "map_patches"))
    import patch
    patch.apply(src)
    tmp = tempfile.mkdtemp(prefix="map-app-")
    # The hamster chat asks our own Guide on Netlify (dev/guide_server, Netlify AI Gateway, no key of ours).
    env = dict(os.environ)
    # Students come from the team sheet (snapshot below), the same data as น้องไอดิน's live map.
    env.setdefault("VITE_HOF_URL", BASE + "hall-of-fame.json")
    env.setdefault("VITE_GUIDE_URL", "https://hamsterhub-guide.netlify.app/api/guide")
    # The hamster's words and promos (Hamster Studio, 6 ธ.ค.) come from น้องไอดิน's /api/mascot-script; snapshot below
    env.setdefault("VITE_MASCOT_URL", BASE + "mascot-script-api.json")
    subprocess.run(["npx", "vite", "build", f"--base={BASE}", f"--outDir={tmp}", "--emptyOutDir"],
                   cwd=src, env=env, check=True)

    # Snapshot of the team sheet as น้องไอดิน's server serves it. Rebuild to pick up new rows.
    import urllib.request
    snap = urllib.request.urlopen("https://hamsterhub-map-review.vercel.app/api/hall-of-fame", timeout=60).read().decode("utf-8")
    import json as _json
    if _json.loads(snap).get("source") != "sheets":
        sys.exit("hall-of-fame snapshot: unexpected reply")
    from map_own import own  # what the owner corrected (dev/builds/map_own.py)
    snap = _json.dumps(own(_json.loads(snap)), ensure_ascii=False)
    open(os.path.join(tmp, "hall-of-fame.json"), "w", encoding="utf-8").write(snap)
    # the hamster's script as the team last saved it in Hamster Studio (text, poses, promo events such as a camp)
    ms = urllib.request.urlopen("https://hamsterhub-map-review.vercel.app/api/mascot-script", timeout=60).read().decode("utf-8")
    if "script" not in _json.loads(ms):
        sys.exit("mascot-script snapshot: unexpected reply")
    # our own promo events win over the snapshot's (dev/builds/map_promos.json): the team swaps the hamster's pitch
    # here when an event ends (13 ธ.ค.: AI Kickstarter 3 ended, AI Kickoff 18 ธ.ค. replaces it)
    own = os.path.join(os.path.dirname(os.path.abspath(__file__)), "map_promos.json")
    if os.path.exists(own):
        msd = _json.loads(ms)
        msd["script"]["promos"]["items"] = _json.load(open(own, encoding="utf-8"))
        ms = _json.dumps(msd, ensure_ascii=False)
    open(os.path.join(tmp, "mascot-script-api.json"), "w", encoding="utf-8").write(ms)

    changed = 0
    for folder, _, files in os.walk(tmp):
        for name in files:
            if not name.endswith((".js", ".css", ".html", ".json")):
                continue
            path = os.path.join(folder, name)
            text = open(path, encoding="utf-8").read()
            new = PATH_RE.sub(lambda m: m.group(1) + BASE + m.group(2), text)
            if new != text:
                open(path, "w", encoding="utf-8").write(new)
                changed += 1
    print(f"prefixed public paths in {changed} files")

    # hooks for the 2026 home (web/components/home26/MapStage.tsx raises the provinces themselves); without window.__hhMap.* set they do nothing
    hooks = [
        # a phone draws the map less often, and not at all while the page moves (MapStage.tsx)
        [
                "K=e=>{pe=0;let t=le?.active()??!1,",
                "K=e=>{pe=0;if(window.frameElement&&`wait`in window.frameElement.dataset){he=null;return}let rz=!Ye&&globalThis.__hhMap?.rest?.(e);if(rz){if(rz===!0)pe=requestAnimationFrame(K);else{let q=-setTimeout(()=>{pe===q&&(pe=requestAnimationFrame(K))},rz);pe=q}return}let t=le?.active()??!1,"
        ],
        # the signs of the map were given their class anew on every picture while it falls; their little lights are not seen on this page
        [
                "h.className=u?`map-marker cluster-marker`:`map-marker`,h.classList.toggle(`is-ambient`,y.size<=30)",
                "(u?`map-marker cluster-marker`:`map-marker`)!==h.className&&(h.className=u?`map-marker cluster-marker`:`map-marker`)"
        ],
        # on a phone and a tablet the pages lie over the lower two thirds: the province that was pressed comes to the middle of what is left above (3 ม.ค.: it was hidden behind its own page)
        [
                "l=a<=700&&!e({width:a,height:o})?",
                "l=a<=900&&new URLSearchParams(window.location.search).has(`embed`)?new Y().setFromMatrixColumn(b.matrixWorld,1).multiplyScalar(-.33*(b.top-b.bottom)/c-(b.top+b.bottom)/2):a<=700&&!e({width:a,height:o})?"
        ],
        ["the-last-host/poster.jpg`", "the-last-host/poster-m.webp`"],
        # data-wait on the iframe: the map is built and its pictures are on the graphics chip, but it falls only when the page calls __hhMap.land()
        [
                "qe=e=>{Fe||Ie||Ue||(He??=e,",
                "qe=e=>{if(!Ue&&!Fe&&!Ie&&window.frameElement&&`wait`in window.frameElement.dataset){globalThis.__hhMap.land=q=>{if(q){Ke();return}He=null,Ve=requestAnimationFrame(qe)},Be.forEach(e=>{e.position.y=0}),c.render(u,b),Be.forEach((e,t)=>{e.position.y=mm(0,t,Be.length,Ge)}),c.render(u,b),window.parent.dispatchEvent(new Event(`hh:map`));return}Fe||Ie||Ue||(He??=e,"
        ],
        [
                "i=r.clone().sub(w.target);Qe(",
                "i=(globalThis.__hhMap?.aim?.(r,e.ids),r.clone().sub(w.target));Qe("
        ],
        [
                "let Re=!0,ze=",
                "let Re=!0;globalThis.__hhMap={groups:j,camera:b,controls:w,draw:()=>{Re=!0,it()}};let ze="
        ],
        [
                "else r.color.setHex(i),r.emissive.setHex(0)})}",
                "else r.color.setHex(i),r.emissive.setHex(0)}),globalThis.__hhMap?.paint?.(D)}"
        ],
        [
                "m=t.preview&&b.zoom<(d?2.4:2.1),",
                "hz=globalThis.__hhMap?.near,m=t.preview&&(hz||b.zoom<(d?2.4:2.1)),"
        ],
        [
                "t.preview?d?28:34:36)",
                "hz&&b.zoom>1.3?hz:t.preview?d?28:34:36)"
        ],
        [
                "Math.min(w.maxZoom,Math.max(b.zoom*2.2,3))",
                "Math.min(w.maxZoom,globalThis.__hhMap?.fit?.(e.ids)??Math.max(b.zoom*2.2,3))"
        ],
        # closing a province goes back to where the visitor was, not out to the whole country (owner, 3 ม.ค.: "กดกลับแม่งออกมาเลย")
        [
                "Ke(),je&&(ke??=Ae?",
                "Ke(),Xe?.(),Oe===null&&(ke=null),je&&(ke??=Ae?"
        ],
        # data-room on the iframe: px kept free at the top for a title that lies over the map
        [
                "let r=xe/Se,a=Number.isFinite(L-I)",
                "let r=xe/Se,hr=+(window.frameElement?.dataset.room||0),a=Number.isFinite(L-I)"
        ],
        [
                "s=t.preview?Math.max(o*1.15/2,a*1.15/(2*r)):7.6,l=t.preview&&xe>900&&new URLSearchParams(window.location.search).has(`embed`)?Math.min(150,Se*.16):0,u=2*s/(1-l/Se);b.left=-u/2*r,b.right=u/2*r,b.top=s,b.bottom=s-u,",
                "s=t.preview?Math.max(o*1.15/2,a*1.15/(2*(xe/(Se-hr)))):7.6,l=t.preview&&xe>900&&new URLSearchParams(window.location.search).has(`embed`)?Math.min(150,(Se-hr)*.16):0,u=2*s/(1-(l+hr)/Se);b.left=-u/2*r,b.right=u/2*r,b.top=s+u*hr/Se,b.bottom=b.top-u,"
        ]
    ]
    for name in os.listdir(os.path.join(tmp, "assets")):
        if name.startswith("ThailandMap-") and name.endswith(".js"):
            path = os.path.join(tmp, "assets", name)
            text = open(path, encoding="utf-8").read()
            for old, new in hooks:
                if text.count(old) != 1:
                    sys.exit(f"map hook: expected 1 match, found {text.count(old)}: {old}")
                text = text.replace(old, new)
            open(path, "w", encoding="utf-8").write(text)

    # a press on the map beside a student's page closes that page only, not the list under it as well (owner, 3 ม.ค.: back = the page before)
    for name in os.listdir(os.path.join(tmp, "assets")):
        if name.startswith("index-") and name.endswith(".js"):
            path = os.path.join(tmp, "assets", name)
            text, n = re.subn(r"(\w+\.current\|\|\(\w+\?)\((\w+)\.current=!0,(\w+\(\w+\))\)(:\w+\(\)\))", r"\1\3\4", open(path, encoding="utf-8").read())
            if n != 1:
                sys.exit(f"one step back: expected 1 match, found {n}")
            open(path, "w", encoding="utf-8").write(text)

    # the 2026 home shows kids' works as photo pins (web/components/home26/HeroStage.tsx): ?photo hides the 3D number pins
    for name in os.listdir(os.path.join(tmp, "assets")):
        if name.startswith("ThailandMap-") and name.endswith(".js"):
            path = os.path.join(tmp, "assets", name)
            text = open(path, encoding="utf-8").read()
            new = re.sub(r"(\w+)\.name=`province-map-pins`,", r"\g<0>\g<1>.visible=!new URLSearchParams(window.location.search).has(`photo`),", text)
            if new == text:
                sys.exit("photo pins: the map's pin code changed, update this step")
            open(path, "w", encoding="utf-8").write(new)

    # Clips nobody links to stay out of the site (links live in the review data and in the map's own code).
    refs = ""
    # the home page's own shelves play these clips too (web/lib/afo.ts, web/lib/map.ts); since 6 ธ.ค. the map's data takes
    # media from Hamster Nest, so without this the shelf's clips were deleted
    for name in os.listdir(os.path.join(ROOT, "web", "lib")):
        if name.endswith(".ts"):
            refs += open(os.path.join(ROOT, "web", "lib", name), encoding="utf-8").read()
    for folder, _, files in os.walk(tmp):
        for name in files:
            if name.endswith((".js", ".json")):
                refs += open(os.path.join(folder, name), encoding="utf-8", errors="ignore").read()
    for folder, _, files in os.walk(os.path.join(tmp, "projects")):
        for name in files:
            rel = os.path.relpath(os.path.join(folder, name), tmp).replace(os.sep, "/")
            if name.endswith(".mp4") and rel not in refs:
                os.remove(os.path.join(folder, name))

    # Project clips are 6-97 MB. Re-encode big ones for the web (720p, sharp enough on a big screen).
    if shutil.which("ffmpeg"):
        for folder, _, files in os.walk(os.path.join(tmp, "projects")):
            for name in files:
                path = os.path.join(folder, name)
                if name.endswith(".mp4") and os.path.getsize(path) > 4_000_000:
                    small = path + ".small.mp4"
                    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", path,
                                    "-vf", "scale=min(1280\\,iw):-2", "-c:v", "libx264", "-preset", "veryfast",
                                    "-crf", "29", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "96k", small],
                                   check=True)
                    os.replace(small, path)
    else:
        print("ffmpeg not found: project clips are copied at full size")

    # The map repo's credits end with a note for its demo build ("students ... are fictional samples"), which is not
    # true of this build. Keep only the data credits. The site's footer links here ("เครดิตแผนที่").
    credits = os.path.join(tmp, "credits.txt")
    if os.path.exists(credits):
        lines = open(credits, encoding="utf-8").read().splitlines()
        open(credits, "w", encoding="utf-8").write("\n".join(l for l in lines if "fictional" not in l) + "\n")

    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(tmp, OUT)
    shutil.rmtree(tmp)
    # bump the iframe's ?v= in web/lib/map.ts so browsers load the new map instead of a cached one
    js = [f for f in os.listdir(os.path.join(OUT, "assets")) if f.startswith("index-") and f.endswith(".js")][0][6:-3]
    lib = os.path.join(ROOT, "web", "lib", "map.ts")
    text = open(lib, encoding="utf-8").read()
    open(lib, "w", encoding="utf-8").write(re.sub(r'(MAP_APP = "/hamtercocol/map-app/\?embed&v=)[^"]*"', r'\g<1>' + js + '"', text))
    print("map-app ready:", OUT)


if __name__ == "__main__":
    main()
    # small poster copies for the page's shelf and wheel (see thumbs.py)
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "thumbs.py")], check=True)
    # the map's little scenes stand on raised provinces (see map_event_lift.py)
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "map_event_lift.py")], check=True)
