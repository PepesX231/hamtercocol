#!/usr/bin/env python3
"""hamtercocol's changes to น้องไอดิน's map repo, applied before every build by map_app.py.
They used to live only in a local copy of the map repo and were lost; keep them here so a new map version can take them again.
Each edit must match exactly once; if the map repo changes so much that one no longer matches, the build stops and says which."""
import os, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))

def edit(src, path, old, new, count=1):
    p = os.path.join(src, path)
    s = open(p, encoding="utf-8").read()
    if new in s:
        return  # already applied
    n = s.count(old)
    if n != count:
        sys.exit(f"map patch: {path}: expected {count} match(es), found {n}:\n{old[:200]}")
    open(p, "w", encoding="utf-8").write(s.replace(old, new))

def apply(src):
    shutil.copy(os.path.join(HERE, "embed.ts"), os.path.join(src, "src", "embed.ts"))
    shutil.copy(os.path.join(HERE, "embed.css"), os.path.join(src, "src", "embed.css"))

    edit(src, "src/main.tsx", "import './styles.css';\n",
         "import './styles.css';\nimport './embed.css';\nimport { embedded } from './embed';\n\n"
         "if (embedded) { document.documentElement.dataset.embed = ''; document.documentElement.dataset.theme = 'light'; }\n")

    # student card: "ดูใน Thailand Game Show ↓" for works that have a clip on the home page
    sp = "src/ui/StudentPreview.tsx"
    edit(src, sp, 'import { resolveGodangProjectUrl } from "../data/godangLinks";\n',
         'import { resolveGodangProjectUrl } from "../data/godangLinks";\nimport { gotoSection, useSections } from "../embed";\n')
    edit(src, sp, "  const profileUrl = safeExternalUrl(kid.profileUrl);\n",
         "  const profileUrl = safeExternalUrl(kid.profileUrl);\n  const sections = useSections();\n"
         "  const homeLinks = kid.projects.map((p) => ({ project: p.id, section: sections[p.id] })).filter((l) => !!l.section);\n")
    edit(src, sp, "{(!competition || showFullProjectButton || showReadMore) && <footer",
         "{(!competition || showFullProjectButton || showReadMore || homeLinks.length > 0) && <footer")
    edit(src, sp, '          {showReadMore && <button className="student-preview__read-more"',
         '          {!competition && homeLinks.map(({ project: id, section }) => <button type="button" key={id}\n'
         '            className="student-profile-link student-preview__home-link" onClick={() => gotoSection(section!.target, id)}>\n'
         '            <span>ดูใน {section!.label}</span><span aria-hidden="true">↓</span></button>)}\n'
         '          {showReadMore && <button className="student-preview__read-more"')

    # map scene: site colours in ?embed, the wheel and one-finger swipe scroll the page, phones look from the south
    tm = "src/scene/ThailandMap.tsx"
    edit(src, tm, "    const scene = new THREE.Scene();\n",
         "    const scene = new THREE.Scene();\n    const light = document.documentElement.dataset.theme === \"light\";\n")
    edit(src, tm, "    controls.update();\n    scene.add(new THREE.HemisphereLight(0xe9f5ff, 0x25446c, props.preview ? 2.2 : 2.8));\n    const sun = new THREE.DirectionalLight(0xffffff, 2.1);",
         "    if (new URLSearchParams(window.location.search).has(\"embed\")) {\n"
         "      controls.enableZoom = false;\n      controls.touches = { ONE: -1 as THREE.TOUCH, TWO: THREE.TOUCH.DOLLY_ROTATE };\n"
         "      renderer.domElement.style.touchAction = \"pan-y\";\n    }\n"
         "    controls.update();\n    scene.add(new THREE.HemisphereLight(light ? 0xfff8ee : 0xe9f5ff, light ? 0x9c7b55 : 0x25446c, props.preview ? (light ? 1.15 : 2.2) : 2.8));\n"
         "    const sun = new THREE.DirectionalLight(0xffffff, light ? 1.5 : 2.1);")
    edit(src, tm, "      const rim = new THREE.DirectionalLight(0x79b9ff, 2.6);",
         "      const rim = new THREE.DirectionalLight(light ? 0xffd6a0 : 0x79b9ff, light ? 1.4 : 2.6);")
    edit(src, tm, "      ? [0x4c85bc, 0x6095c4, 0x417bae, 0x6a9bc9, 0x528dbd]\n",
         "      ? (light ? [0xf1dcbf, 0xeccfab, 0xf4e4cc, 0xe7c9a2, 0xefd7b6] : [0x4c85bc, 0x6095c4, 0x417bae, 0x6a9bc9, 0x528dbd])\n")
    edit(src, tm, "    const sides = new THREE.MeshStandardMaterial({ color: 0x163c68, roughness: 0.6, metalness: 0.15 });",
         "    const sides = new THREE.MeshStandardMaterial({ color: light ? 0xe2c9a6 : 0x163c68, roughness: 0.6, metalness: light ? 0 : 0.15 });")
    edit(src, tm, "        color: 0xf3f8ff,\n        transparent: true,\n        opacity: props.preview ? 0.3 : 0.85,",
         "        color: light ? 0xffffff : 0xf3f8ff,\n        transparent: true,\n        opacity: props.preview ? (light ? 0.9 : 0.3) : 0.85,")
    # phones (พี่อุ้ย via friend, 30 พ.ย.: "แคบไป"): inside the site there is no bottom control row, so a kid's card runs
    # down to 12px above the map's bottom edge instead of leaving 56px empty
    edit(src, "src/ui/AwardDiscovery.tsx", "      next.height = viewport.height - next.y - 56;",
         "      next.height = viewport.height - next.y - 56;\n"
         "      // owner 30 พ.ย.: inside the site the phone sheet takes 85% of the map frame, edge to edge\n"
         "      if (new URLSearchParams(window.location.search).has(\"embed\")) { next.y = Math.round(viewport.height * .32); next.height = viewport.height - next.y; }")
    # owner 30 พ.ย. (straight horizontal cut across land near the bottom when zoomed): the orthographic camera's near plane
    # (0.1) sliced the land closest to the camera; an orthographic camera can look behind itself, so open the depth range
    edit(src, tm, "    const camera = new THREE.OrthographicCamera(-8, 8, 8, -8, 0.1, 100);",
         "    const camera = new THREE.OrthographicCamera(-8, 8, 8, -8, -400, 400);")
    # owner 30 พ.ย. ("ขอบตัด" again): fade the map's top/bottom exactly when land actually runs past the frame's top or bottom
    # edge, however it got there (pin click, zoom, pan, card). Sample the land outline once, project it every frame, and
    # flag <html data-edge>; embed.css fades the canvas edges only while that flag is on, so the whole-country view stays crisp.
    edit(src, tm, "    let silBottom = Infinity, silTop = -Infinity;\n",
         "    let silBottom = Infinity, silTop = -Infinity;\n    const edgeSamples: THREE.Vector3[] = [];\n    const edgeV = new THREE.Vector3();\n")
    edit(src, tm, "          vertex.fromBufferAttribute(vertices, index).applyMatrix4(land.matrixWorld).applyMatrix4(camera.matrixWorldInverse);\n",
         "          vertex.fromBufferAttribute(vertices, index).applyMatrix4(land.matrixWorld);\n"
         "          edgeSamples.push(vertex.clone());\n"
         "          vertex.applyMatrix4(camera.matrixWorldInverse);\n")
    edit(src, tm, "    const draw = () => {\n",
         "    const draw = () => {\n"
         "      if (edgeSamples.length) {\n"
         "        let lo = Infinity, hi = -Infinity;\n"
         "        for (const point of edgeSamples) { edgeV.copy(point).project(camera); if (edgeV.y < lo) lo = edgeV.y; if (edgeV.y > hi) hi = edgeV.y; }\n"
         "        const tall = element.clientHeight || 1;\n"
         "        document.documentElement.toggleAttribute(\"data-edge\", (1 - hi) / 2 * tall < 6 || (1 + lo) / 2 * tall < 6);\n"
         "      }\n")
    # phones (owner 30 พ.ย.: map too small, big gap under the title): still tilted, but looking from the south so
    # Thailand's tall shape fills a tall screen instead of lying sideways across it
    edit(src, tm, "      ? new THREE.Vector3(-10, 19, 12)\n",
         "      ? (window.innerWidth < window.innerHeight * 0.8 ? new THREE.Vector3(-2.5, 19, 13) : new THREE.Vector3(-10, 19, 12))\n")
    # owner 1 ธ.ค. ("อ่านยากมาก"): Thai words in the province list, and phones zoom in less so the map strip above a sheet
    # still shows where you are instead of a few giant pins
    pr = "src/ui/ProvinceRecipients.tsx"
    edit(src, pr, '<strong>{rows.length === 1 ? "A hamster" : `${rows.length} hamsters`}</strong>{" "}\n            in {provinceNames[group.province]}',
         '<strong>{`น้อง ${rows.length} คน`}</strong>{" "}\n            <span className="province-recipients__where">{provinceNamesTh[group.province] || provinceNames[group.province]}</span>')
    edit(src, pr, '<span className="province-back-pill__label" aria-hidden="true">Back</span>', '<span className="province-back-pill__label" aria-hidden="true">ปิด</span>')
    edit(src, pr, 'import { provinceNames } from "../geo/provinces";', 'import { provinceNames, provinceNamesTh } from "../geo/provinces";')
    edit(src, "src/ui/StudentPreview.tsx", '<span className="discovery-back__label" aria-hidden="true">Back</span>', '<span className="discovery-back__label" aria-hidden="true">กลับ</span>')
    # owner 1 ธ.ค. (straight cut at the map's bottom edge, again): inside the site on a computer, keep an empty band at the
    # bottom of the frame (the camera shows the land in the upper part); the canvas fades out over that band, so land that
    # runs past it after zooming melts away instead of stopping on a line
    edit(src, tm, "      camera.left = -halfHeight * aspect;\n      camera.right = halfHeight * aspect;\n      camera.top = halfHeight;\n      camera.bottom = -halfHeight;\n",
         "      const band = props.preview && width > 900 && new URLSearchParams(window.location.search).has(\"embed\") ? Math.min(150, height * 0.16) : 0;\n"
         "      const extent = (2 * halfHeight) / (1 - band / height);\n"
         "      camera.left = (-extent / 2) * aspect;\n      camera.right = (extent / 2) * aspect;\n      camera.top = halfHeight;\n      camera.bottom = halfHeight - extent;\n")
    # owner 1 ธ.ค. ("ทำไมมันฟ้า น้ำเงิน ไม่เข้ากับเว็บ ไล่ดูทั้งหมด"): the map app's navy/blue UI (guide bubbles, chat, captions,
    # speech, buttons) takes the site's colours: dark brown, cream, orange; bubbles square like the rest of the site
    swap = [("#0d1b30", "#1d1712"), ("rgba(13, 27, 48", "rgba(29, 23, 18"), ("rgba(3, 10, 22", "rgba(29, 23, 18"),
            ("rgba(6, 19, 38", "rgba(29, 23, 18"), ("#93c5fd", "#ff9a4a"), ("#e2e8f0", "#f1e6d8"), ("#f1f5f9", "#fffaf3"),
            ("rgba(186, 214, 240", "rgba(255, 246, 232"), ("rgba(184, 235, 217", "rgba(255, 186, 120")]
    for css in ["src/ui/guides.css", "src/ui/discovery.css", "src/styles.css"]:
        fp = os.path.join(src, css); t = open(fp, encoding="utf-8").read()
        for a, b in swap: t = t.replace(a, b)
        if css.endswith("guides.css"): t = t.replace("border-radius: 12px", "border-radius: 0").replace("border-radius: 14px", "border-radius: 0").replace("border-radius: 10px", "border-radius: 0")
        open(fp, "w", encoding="utf-8").write(t)
    # phones use the same tilted view as the computer (owner, 30 พ.ย.: "แผนที่ไทยเอียงแบบในคอม เท่ดี")
    edit(src, tm, "            material.color.setHex(0xdcfff0);\n            material.emissive.setHex(0x28795d);",
         "            material.color.setHex(light ? 0xffd9a3 : 0xdcfff0);\n            material.emissive.setHex(light ? 0x7a3a06 : 0x28795d);")
    edit(src, tm, 'material.color.setHex(tone === "bright" ? 0xd2f7ec : tone === "dark" ? 0x68c0ab : 0xa9eddb);',
         'material.color.setHex(light ? (tone === "bright" ? 0xffe3bd : tone === "dark" ? 0xf2a65a : 0xffc98a) : (tone === "bright" ? 0xd2f7ec : tone === "dark" ? 0x68c0ab : 0xa9eddb));', 2)
    edit(src, tm, 'material.emissive.setHex(tone === "bright" ? 0x226c55 : tone === "dark" ? 0x0e3a2e : 0x164b3b);',
         'material.emissive.setHex(light ? (tone === "bright" ? 0x6b3305 : tone === "dark" ? 0x3d1d03 : 0x542803) : (tone === "bright" ? 0x226c55 : tone === "dark" ? 0x0e3a2e : 0x164b3b));', 2)

    # lag (owner, 29 พ.ย.): inside the site the map draws fewer pixels and its idle award motion runs at ~15 fps
    edit(src, tm, "    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));",
         "    renderer.setPixelRatio(Math.min(window.devicePixelRatio, new URLSearchParams(window.location.search).has(\"embed\") ? 1.25 : 1.5));")
    edit(src, tm, "    const IDLE_FRAME_MS = 42;",
         "    const IDLE_FRAME_MS = new URLSearchParams(window.location.search).has(\"embed\") ? 66 : 42;")
    # the hamster chat (Gemini) needs a server; VITE_GUIDE_URL points it at one (empty: same site, which GitHub Pages lacks,
    # so the chat shows its "browse by hand" fallback)
    edit(src, "src/ui/useGuideChat.ts", "fetch('/api/guide',", "fetch(import.meta.env.VITE_GUIDE_URL || '/api/guide',")

    # inside the site the wheel scrolls the page, so a zoomed-in map had no way back out (owner, 29 พ.ย.):
    # a "ดูทั้งประเทศ" button shows while the map is zoomed in or turned to a province, and takes it home
    edit(src, tm, "  const [recovering, setRecovering] = useState(false);\n",
         "  const [recovering, setRecovering] = useState(false);\n  const [awayFromHome, setAwayFromHome] = useState(false);\n")
    edit(src, tm, "    const draw = () => {\n",
         "    const draw = () => {\n      setAwayFromHome(camera.zoom > 1.08 || camera.position.distanceTo(homePosition) > 0.6);\n")
    edit(src, tm, "      {!props.preview && (\n        <>\n          <div className=\"map-controls\"",
         "      {props.preview && awayFromHome && (\n"
         "        <button type=\"button\" className=\"map-home\" onClick={(event) => actions.current?.reset(event.detail > 0)}>\n"
         "          <span aria-hidden=\"true\">⤢</span> ดูทั้งประเทศ\n        </button>\n      )}\n"
         "      {!props.preview && (\n        <>\n          <div className=\"map-controls\"")

    # tiny islands drew as thin vertical slivers around the coast (owner, 29 พ.ย.: "ขีดๆ ไม่สวย"); skip them inside the site
    edit(src, tm, "        const shape = new THREE.Shape(toPath(ring));\n",
         "        if (new URLSearchParams(window.location.search).has(\"embed\") && Math.abs(THREE.ShapeUtils.area(toPath(ring))) < 0.02) return;\n"
         "        const shape = new THREE.Shape(toPath(ring));\n")

    # data (owner, 29 พ.ย.): the team sheet, as served by น้องไอดิน's /api/hall-of-fame, not the 10-student review set.
    # GitHub Pages has no server, so map_app.py saves a snapshot to hall-of-fame.json and VITE_HOF_URL points at it.
    edit(src, "src/ui/MapPreview.tsx", "fetch('/api/hall-of-fame',", "fetch(import.meta.env.VITE_HOF_URL || '/api/hall-of-fame',")
    apply_2026_12_06(src)

def apply_2026_12_06(src):
    # น้องไอดิน's map, 6 ธ.ค. (Hamster Studio, promo events): GitHub Pages has no /api, so the hamster's script comes from the
    # snapshot map_app.py saves (VITE_MASCOT_URL), not the default words
    edit(src, "src/mascot/useMascotScript.ts", 'await fetch("/api/mascot-script", {',
         'await fetch(import.meta.env.VITE_MASCOT_URL || "/api/mascot-script", {')
    # owner 1 ธ.ค. ("อ่านยาก", Thai words on the map): the label over a chosen pin said "Kanchanaburi has 2 projects."
    tm = "src/scene/ThailandMap.tsx"
    edit(src, tm, 'import { generateProvincePins, provinceNames } from "../geo/provinces";',
         'import { generateProvincePins, provinceNames, provinceNamesTh } from "../geo/provinces";')
    edit(src, tm, '          const provinceName = provinceCode ? provinceNames[provinceCode] ?? "" : "";',
         '          const provinceName = provinceCode ? (new URLSearchParams(window.location.search).has("embed") ? provinceNamesTh[provinceCode] : undefined) ?? provinceNames[provinceCode] ?? "" : "";')
    edit(src, tm, "                    `${provinceName} has `,\n                    countSpan,\n                    ` ${projectCount === 1 ? \"project\" : \"projects\"}.`,",
         "                    ...(new URLSearchParams(window.location.search).has(\"embed\")\n"
         "                      ? [`${provinceName} มีผลงาน `, countSpan, \" ชิ้น\"]\n"
         "                      : [`${provinceName} has `, countSpan, ` ${projectCount === 1 ? \"project\" : \"projects\"}.`]),")
    # the Studio editor saves through น้องไอดิน's server, which this copy does not have; editing stays on his site
    edit(src, "src/App.tsx", 'if (params.get("studio") === "mascot") {', 'if (params.get("studio") === "mascot" && !import.meta.env.VITE_MASCOT_URL) {')

if __name__ == "__main__":
    apply(os.path.abspath(sys.argv[1]))
    print("map patches applied")
