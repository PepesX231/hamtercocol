#!/usr/bin/env python3
"""The living-map events (TripOra car, The Last Host, Re//Slash, PROJECT NONE X, Escape Rolling) stand on top of a raised province instead of
sinking into it (owner, 30 ธ.ค.). The home page raises provinces from outside (web/components/home26/MapStage.tsx), so the map asks it how high
the ground is: window.__hhMap.ground(x, z, id). This edits the BUILT map (map-app/assets/ThailandMap-*.js), because the map's source is not in
this repo. Run it again after every map_app.py build. Safe to run twice."""
import glob, os, re, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
for f in glob.glob(os.path.join(root, "map-app/assets/ThailandMap-*.js")):
    s = open(f, encoding="utf-8").read()
    if "__hhMap?.ground" in s: print("already done"); continue
    def one(pattern, to):
        global s
        s, n = re.subn(pattern, to, s)
        if n != 1: sys.exit(f"{f}: expected 1 match, found {n}: {pattern}")
    # after an event has moved: put its whole group on the ground under it
    one(r"for\(let (\w) of (\w)\)\{let (\w)=(\w)===\1\.id\|\|(\w)===\1\.id;\1\.update\(\{\.\.\.(\w),holdExit:\3\}\)&&\((\w)=!0\)\}",
        r"for(let \1 of \2){let \3=\4===\1.id||\5===\1.id;\1.update({...\6,holdExit:\3})&&(\7=!0);if(\1.isInteractive()){\1.getWorldAnchor(p);\1.root.position.y=globalThis.__hhMap?.ground?.(p.x,p.z,\1.id)??0}}")
    one(r"for\(let (\w) of (\w)\)\1\.update\(\{\.\.\.(\w),holdExit:!0\}\)&&\((\w)=!0\);return",  # reduced motion: all of them stand still
        r"for(let \1 of \2){\1.update({...\3,holdExit:!0})&&(\4=!0);\1.getWorldAnchor(p);\1.root.position.y=globalThis.__hhMap?.ground?.(p.x,p.z,\1.id)??0}return")
    # its name and the following camera go up with it
    one(r"(\w)\.isInteractive\(\)\?\((\1)\.getWorldAnchor\((\w)\),!0\):!1|!(\w)\|\|!\4\.isInteractive\(\)\?!1:\(\4\.getWorldAnchor\((\w)\),!0\)",
        r"!\4||!\4.isInteractive()?!1:(\4.getWorldAnchor(\5),\5.y+=\4.root.position.y,!0)")
    one(r"(\w)\.getWorldAnchor\(p\)\.project\((\w)\)", r"(\1.getWorldAnchor(p),p.y+=\1.root.position.y,p).project(\2)")
    open(f, "w", encoding="utf-8").write(s); print("patched", os.path.basename(f))
