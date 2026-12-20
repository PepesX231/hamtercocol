"""Build the parts of the site that are not yet React components into web/public/legacy/.

The old page (new.html + layers, as for slime.html) is rebuilt WITHOUT the layers whose job the Next.js app now does
(home hero, cards, search bar look), then split into:
  legacy.css  - every <style> block, in order
  body.html   - the page body without its header, scripts and styles
  js/NNN.js   - every <script>, in order (run one by one by components/LegacyRuntime.tsx)
  fonts.json  - the Google Fonts stylesheets it uses
Relative img/ paths become /hamtercocol/img/.
Usage: python3 dev/builds/legacy_next.py
"""
import glob, json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SKIP = ['99zzzzzzzzzzzz-herobg.html', '99zzzzzzz-crew.html', '99zzzzzzzzzzzzzzzzz-fx.html', '99zzzzzzzzzzzzzz-q.html']
OUT = os.path.join(ROOT, 'web', 'public', 'legacy')

# 1. build the page with the skipped layers moved aside
tmp = tempfile.mkdtemp()
lay = os.path.join(ROOT, 'dev', 'builds', 'layers')
moved = []
try:
    for n in SKIP:
        p = os.path.join(lay, n)
        if os.path.exists(p):
            shutil.move(p, os.path.join(tmp, n)); moved.append(n)
    page = os.path.join(tmp, 'legacy.html')
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'dev', 'builds', 'theme_slime.py'), os.path.join(ROOT, 'new.html'), page])
    s = open(page).read()
finally:
    for n in moved:
        shutil.move(os.path.join(tmp, n), os.path.join(lay, n))

# the loader is rendered by the Next.js layout itself (so it shows from the first paint); drop the old copy
ld = open(os.path.join(ROOT, 'dev', 'builds', 'parts', 'loader.html')).read()
s = re.sub(r'<div id="hhL".*?</script></div>', '', s, count=1, flags=re.S)

def fix(t):
    return re.sub(r'''(["'(\s=])img/''', r'\1/hamtercocol/img/', t)

# 2. split
fonts = re.findall(r'<link[^>]+href="(https://fonts\.googleapis\.com/css2[^"]+)"', s)
css = '\n'.join(m for m in re.findall(r'<style[^>]*>(.*?)</style>', s, flags=re.S))
scripts = []
for m in re.finditer(r'<script([^>]*)>(.*?)</script>', s, flags=re.S):
    attrs, code = m.group(1), m.group(2)
    src = re.search(r'src="([^"]+)"', attrs)
    scripts.append({'src': src.group(1)} if src else {'code': code})
body = re.sub(r'<!doctype[^>]*>|</?html[^>]*>|</?body[^>]*>|<head>.*?</head>|<meta[^>]*>|<title>.*?</title>', '', s, flags=re.S | re.I)
body = re.sub(r'<script[^>]*>.*?</script>', '', body, flags=re.S)
body = re.sub(r'<style[^>]*>.*?</style>', '', body, flags=re.S)
body = re.sub(r'<link[^>]*>', '', body)
# the old header stays in the markup (its scripts need it) but is hidden by LegacyRuntime

# owner: square corners everywhere except true circles and the Hall of Fame (the same rule as the square layer)
def square(css):
    def block(m):
        sel, body = m.group(1), m.group(2)
        if 'h5f' in sel:
            return m.group(0)
        body = re.sub(r'(border(?:-(?:top|bottom)-(?:left|right))?-radius\s*:\s*)([^;}]+)',
                      lambda d: d.group(0) if ('50%' in d.group(2) or d.group(2).strip() in ('0', '0px', 'inherit')) else d.group(1) + '0' + (' !important' if 'important' in d.group(2) else ''), body)
        return sel + '{' + body + '}'
    return re.sub(r'([^{}]+)\{([^{}]*)\}', block, css)
# owner, 22 พ.ย.: drop the small explaining lines under headings (he pointed at each one), and the rules between rows
css += '''
html body section.hbx .oc-hd p,html body section.hbx .oc-k,html body section.hbx .oc-t>h3,html body .h5f .h5f-s,html body .mr.lt .mr-l p,html body .t-s{display:none!important}
html body section.hbx .ocl,html body section.hbx .ocl li,html body section.hbx .oc-r,html body section.hbx .oc-t,html body section.hbx .oc-tx{border:0!important;box-shadow:none!important}
html body section.hbx .ocl li{padding-top:.35em!important;padding-bottom:.35em!important}
'''
css = square(css)

def mini(c):
    c = re.sub(r'/\*.*?\*/', '', c, flags=re.S)
    c = re.sub(r'\s+', ' ', c)
    c = re.sub(r'\s*([{};,>])\s*', r'\1', c)
    return c.replace(';}', '}')
css = mini(css)

# "คอร์ส" became Hams Route (22 พ.ย.): every link to the old courses view now opens the Hams Route pages
R = '/hamtercocol/next/routes/'
body = body.replace('<a class="v nv-c" href="#courses"><span>คอร์ส</span></a>', '<a class="v nv-c" href="' + R + '"><span>Hams Route</span></a>')
body = body.replace('<a href="#courses">คอร์ส</a>', '<a href="' + R + '">Hams Route</a>')
body = body.replace('href="#courses">ดูคอร์สทั้งหมด', 'href="' + R + '">ดู Hams Route ทั้งหมด')
body = body.replace('href="#courses">คอร์สทั้งหมด', 'href="' + R + '">Hams Route ทั้งหมด')
body = body.replace('href="#courses"', 'href="' + R + '"')
# 23 พ.ย.: cleaner pictures in "สิ่งที่ Hamster Hub สร้าง" (product shots; game screens without the posters), no clip button
body = body.replace('<video src="img/w-hmap.mp4" poster="img/w-hmap.webp" muted loop playsinline autoplay preload="none" aria-label="คลิปเกมสอนเขียน Python ของน้อง"></video><img src="img/w-quest-town.webp" alt="ภาพจากเว็บ Hamster Quest"><img src="img/w-quest-app.webp" alt="หน้าเควสต์ใน Hamster Quest">',
    '<figure class="oc-f oc-wide"><video src="img/w-hmap.mp4" poster="img/w-hmap.webp" muted loop playsinline autoplay preload="metadata" aria-label="คลิปจากเกม PHC Map"></video><figcaption>PHC Map</figcaption></figure><a class="oc-f oc-mr" href="https://www.facebook.com/reel/2101813246917551" target="_blank" rel="noopener"><span class="oc-mrb"><i aria-label=\"ดูคลิป Mr. City\"><svg width=\"30\" height=\"34\" viewBox=\"0 0 30 34\" aria-hidden=\"true\"><path d=\"M2 1l27 16L2 33z\" fill=\"#C8561B\"/></svg></i></span><figcaption>Mr. City</figcaption></a><figure class="oc-f"><img src="img/w-quest-app.webp" alt="หน้าเควสต์ใน Hamster Quest"><figcaption>Hamster Quest</figcaption></figure>')
body = body.replace('<img src="img/sc-lyno.webp" alt="น้องดา กับเกม LYNO"><img src="img/sc-timekeeper.webp" alt="พี่มิคกี้ กับเกม Time Keeper"><img src="img/sc-zoo.webp" alt="พี่ไอซ์ กับเกม Z.O.O.">',
    '<figure class="oc-f oc-wide"><video src="img/clip-slash.mp4" poster="img/clip-slash.jpg" muted loop playsinline autoplay preload="metadata" aria-label="คลิปจากเกม SLASH//SPEED"></video><figcaption>SLASH//SPEED</figcaption></figure><figure class="oc-f"><video src="img/clip-building.mp4" poster="img/clip-building.jpg" muted loop playsinline autoplay preload="metadata" aria-label="คลิปจากเกม Apocalypis Building"></video><figcaption>Apocalypis Building</figcaption></figure><figure class="oc-f"><video src="img/clip-eugation.mp4" poster="img/clip-eugation.jpg" muted loop playsinline autoplay preload="metadata" aria-label="คลิปจากเกม Eugation Strike"></video><figcaption>Eugation Strike</figcaption></figure>')
# less to read on the home page (Apple's home has about half our text)
body = body.replace('สร้างอนาคตไปด้วยกัน<br>จากผลงานแรกของน้อง สู่สิ่งที่เปลี่ยนโลก', 'สร้างอนาคตไปด้วยกัน')
# anchor for links to the seniors' section
body = body.replace('<section class="mc">', '<section id="tcas" class="mc">', 1)
# 28 พ.ย. (owner): the seniors' heading says which year
body = body.replace('<h2 class="rv">รุ่นพี่ติดมหาลัยแล้ว <span>48 คน</span></h2>', '<h2 class="rv">รุ่นพี่ปี 69 ติดมหาลัยแล้ว</h2>')  # owner 29 พ.ย.: no "48 คน"
# the 3D map's data licence (CC BY) asks for credit; the map's own "i" button was removed, so the footer carries it
body = body.replace('<p class="flegal">© 2569 Hamster Hub ตัวเลขบนเว็บนี้อ้างอิงจากรายงาน 2025 Success Story</p>', '<p class="flegal">© 2569 Hamster Hub ตัวเลขบนเว็บนี้อ้างอิงจากรายงาน 2025 Success Story · <a href="/hamtercocol/map-app/credits.txt" target="_blank" rel="noopener">เครดิตแผนที่</a></p>')
body = body.replace('>ดูผลงานที่มีคนใช้จริง<', '>ดูผลงาน<').replace('>ดูเกมของน้องๆ ทั้งหมด<', '>ดูเกม<')
body = body.replace('ดู Hams Route ทั้งหมด<', 'ดู Hams Route<').replace('>คุยกับทีมทาง LINE<', '>ทัก LINE<').replace('>ดูรุ่นพี่ทั้งหมด<', '>ดูรุ่นพี่<').replace('>ดูผลงานทั้งหมด<', '>ดูผลงาน<').replace('rel="noopener">รายละเอียดงาน<', 'rel="noopener">ดูงาน<')
body = body.replace('LYNO เกมปริศนา 3 มิติของน้องดา Time Keeper เกมผจญภัยบน Roblox ของพี่มิคกี้ และ Z.O.O. เกมสืบสวนของพี่ไอซ์', 'SLASH//SPEED เกมฟันดาบของน้องดินสอ Apocalypis Building เกมสร้างตึกของน้องฟาร์ ชนะ depa 2026 รางวัล 200,000 บาท และ Eugation Strike เกมฝึกสมการของน้องไผ่')
# 29 พ.ย. (พี่'s review video): the menu says where each item leads. "Hams Route" is unclear there, so it leaves the menu
# (the store stays reachable from the home page); "กิจกรรม" lists past events, so it is "กิจกรรมที่ผ่านมา"
body = body.replace('<a class="v nv-c" href="' + R + '"><span>Hams Route</span></a>', '')
body = body.replace('<nav class="drawer" id="drawer" hidden aria-label="เมนู"><a href="' + R + '">Hams Route</a>', '<nav class="drawer" id="drawer" hidden aria-label="เมนู">')
body = body.replace('<span class="roll"><span>กิจกรรม</span><span class="nx" id="nvNext">ถัดไป 14 พ.ย.</span></span>', '<span class="roll"><span>กิจกรรมทั้งปี</span><span class="nx" id="nvNext">ดูทั้งหมด</span></span>')
body = body.replace('<a href="#activity">กิจกรรม</a><a href="#works">', '<a href="#activity">กิจกรรมทั้งปี</a><a href="#works">')
# พี่เก้น 1 ธ.ค.: the menu's second line said "เพิ่งจบ 14 พ.ย." (old news); keep it a plain "ดูทั้งหมด" the scripts can't rewrite
body = body.replace('id="nvNext"', 'id="nvNextStatic"')
# owner 1 ธ.ค.: the menu's "ผลงาน" opens the works site (Nest)
NEST = 'href="https://www.hamsterhub.co/nest" target="_blank" rel="noopener"'
body = body.replace('<a class="v nv-w" href="#works">', '<a class="v nv-w" ' + NEST + '>').replace('<a href="#works">ผลงาน', '<a ' + NEST + '>ผลงาน')
# owner 20 ธ.ค.: HamsQuest (the team's HD-2D quest hotel, sign-in with Discord) as one more menu item, opening in a new tab
HQ = 'href="https://village.hamsterquest.com/" target="_blank" rel="noopener"'
body = body.replace('<a class="v nv-b" href="#about"><span>เกี่ยวกับเรา</span></a>', '<a class="v nv-b" href="#about"><span>เกี่ยวกับเรา</span></a><a class="v nv-q" ' + HQ + '><span class="nq-t" aria-label="HamsQuest">' + ''.join('<b style="--i:%d" aria-hidden="true">%s</b>' % (i, c) for i, c in enumerate('HamsQuest')) + '<i class="nq-mk" aria-hidden="true">!</i></span></a>', 1)
body = body.replace('<a href="#about">เกี่ยวกับเรา</a><a href="https://page.line.me', '<a href="#about">เกี่ยวกับเรา</a><a ' + HQ + '>HamsQuest</a><a href="https://page.line.me', 1)
# owner 30 พ.ย.: back to the original heading "ปี 2569 เราจัดไปแล้ว 17 งาน"; keep "เราจัดไปแล้ว" on one line on phones
body = body.replace('<h2>ปี 2569 เราจัดไปแล้ว <span id="avCount">', '<h2>ปี 2569 <span style="white-space:nowrap">เราจัดไปแล้ว</span> <span id="avCount">')
# owner 29 พ.ย.: drop the closing "สร้างอนาคตไปด้วยกัน" block (Hams Route + LINE buttons)
import re as _re
body = _re.sub(r'\s*<section class="end">.*?</section>', '', body, count=1, flags=_re.S)
# owner 29 พ.ย. (lag): clips stop autoplaying (they downloaded on load, even in hidden views) and play only on screen
# (parts/lazy_media.js); pictures without loading="lazy" get it
body = body.replace(' autoplay preload="metadata"', ' data-autoplay preload="none"').replace(' autoplay preload="none"', ' data-autoplay preload="none"')
body = _re.sub(r'<img (?![^>]*loading=)', '<img loading="lazy" decoding="async" ', body)
fi = body.find('<footer')
if fi > -1:
    body = body[:fi] + body[fi:].replace('>คอร์ส<', '>Hams Route<')

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(os.path.join(OUT, 'js'))
css += open(os.path.join(ROOT, 'dev', 'builds', 'parts', 'activity_detail.css')).read()
css += open(os.path.join(ROOT, 'dev', 'builds', 'parts', 'site_extra.css')).read()
open(os.path.join(OUT, 'legacy.css'), 'w').write(fix(css))
open(os.path.join(OUT, 'body.html'), 'w').write(fix(body))
# let the Next.js pages run the old page transition when moving between pages (LegacyRuntime)
PT_OLD = "pt.className='pt v-'+v;pt.innerHTML=h;void pt.offsetWidth;pt.classList.add('in')}"
PT_NEW = PT_OLD + "window.HH_pt={build:ptBuild,out:function(){pt.classList.add('out');clearTimeout(ptT);ptT=setTimeout(function(){pt.className='pt';pt.innerHTML=''},1150)}};"
for sc in scripts:
    if 'code' in sc and PT_OLD in sc['code']:
        sc['code'] = sc['code'].replace(PT_OLD, PT_NEW).replace('<b class="cv-t">คอร์ส</b>', '<b class="cv-t">Hams Route</b>')
    # the search answers' "all courses" link opens Hams Route now
    if 'code' in sc:
        sc['code'] = sc['code'].replace("{n:'Mr. City',w:'',r:'ขายให้สวนสัตว์สงขลาแล้ว'}", "{n:'Mr. City',w:'',r:'ขายให้สวนสัตว์สงขลาแล้ว',m:[1]}").replace("{n:'Hamster Quest',w:'',r:'กำลังจะใช้ในมหาวิทยาลัย',m:[1,2]}", "{n:'Hamster Quest',w:'',r:'กำลังจะใช้ในมหาวิทยาลัย',m:[2]}")
        sc['code'] = sc['code'].replace("{n:'LYNO',w:'',r:'เกม 3 มิติของน้องดา',m:[0]}", "{n:'SLASH//SPEED',w:'',r:'เกมของน้องดินสอ',m:[0]}").replace("{n:'Time Keeper',w:'',r:'เกม Roblox ของพี่มิคกี้',m:[1]}", "{n:'Apocalypis Building',w:'',r:'ชนะ depa 2026 รางวัล 200,000 บาท',m:[1]}").replace("{n:'Z.O.O.',w:'',r:'เกมสืบสวนของพี่ไอซ์',m:[2]}", "{n:'Eugation Strike',w:'',r:'เกมของน้องไผ่',m:[2]}")
        sc['code'] = sc['code'].replace("a=el('a','ia-lk','ดูคอร์สทั้งหมด');a.href='#courses'", "a=el('a','ia-lk','ดู Hams Route');a.href='" + R + "'")

# owner 29 พ.ย.: activity cards carry only picture, type, date, name and a "จัดแล้ว" mark; the rest (what happened, what
# the kids got, the works that came out of it) opens in a detail panel (parts/activity_detail.js + .css)
CARD_OLD = "</div><div class=\"avc-t\"><p class=\"avc-d\"><span>'+a[3]+'</span>'+a[0]+'</p><h3>'+a[1]+'</h3><p>'+a[2]+'</p><p class=\"avc-g\">น้องได้: '+GN[a[3]]+'</p></div></article>'}"
CARD_NEW = "<i class=\"avc-ok\">จัดแล้ว</i></div><div class=\"avc-t\"><p class=\"avc-d\"><span>'+a[3]+'</span>'+a[0]+'</p><h3>'+a[1]+'</h3></div></article>'}"
hit = 0
for sc in scripts:
    if 'code' in sc and CARD_OLD in sc['code']:
        c = sc['code'].replace(CARD_OLD, CARD_NEW)
        c = c.replace("return '<article class=\"avc\" style=\"--tc:'+c+'\">", "return '<article class=\"avc\" tabindex=\"0\" role=\"button\" data-k=\"'+ACT.indexOf(a)+'\" aria-label=\"'+a[1]+' ดูรายละเอียด\" style=\"--tc:'+c+'\">")
        c = c.replace("var GN={", "var GN=window.HH_GN={").replace("var IMG={'IoTE", "var IMG=window.HH_AIMG={'IoTE").replace("var TC={'ค่าย'", "var TC=window.HH_TC={'ค่าย'")
        sc['code'] = c; hit += 1
    if 'code' in sc and 'var AR=[' in sc['code']:
        sc['code'] = sc['code'].replace('var AR=[', 'var AR=window.HH_AR=[', 1)
    if 'code' in sc and '"escape-rolling"],ACT=[' in sc['code']:
        sc['code'] = sc['code'].replace('"escape-rolling"],ACT=[', '"escape-rolling"],ACT=window.HH_ACT=[', 1)
assert hit == 1, 'activity card() not found'
# owner 20 ธ.ค.: the activity page follows one list (parts/events.js) and the visitor's date: the big card, its tag and
# countdown, the year, the count and the list all come from it, so a new event is one entry, not a page edit
import re as _re2
ev_hit = 0
for sc in scripts:
    if 'code' in sc and 'ACT=window.HH_ACT=[' in sc['code']:
        c = sc['code']
        i = c.index('ACT=window.HH_ACT=[') + len('ACT=window.HH_ACT=')
        j = c.index(']];', i) + 2
        c = c[:i] + 'window.HH_actList()' + c[j:]
        sc['code'] = c; ev_hit += 1
    if 'code' in sc and "var IMG=window.HH_AIMG={" in sc['code']:
        c = sc['code']; i = c.index("var IMG=window.HH_AIMG={") + len("var IMG=window.HH_AIMG="); j = c.index('};', i) + 1
        c = c[:i] + 'window.HH_EV_IMG' + c[j:]
        c = c.replace("new Date('2026-11-14T09:00:00+07:00')", "new Date(window.HH_FEAT.at)").replace("$('#avnTag').textContent='จัดไปแล้ว'", "$('#avnTag').textContent=window.HH_FEAT.tag")
        assert 'HH_FEAT.at' in c and 'HH_FEAT.tag' in c, 'activity countdown not found'
        sc['code'] = c; ev_hit += 1
assert ev_hit == 2, ev_hit
scripts.insert(0, {'code': open(os.path.join(ROOT, 'dev', 'builds', 'parts', 'events.js')).read()})

scripts.append({'code': open(os.path.join(ROOT, 'dev', 'builds', 'parts', 'activity_detail.js')).read()})
scripts.append({'code': open(os.path.join(ROOT, 'dev', 'builds', 'parts', 'lazy_media.js')).read()})
scripts.append({'code': open(os.path.join(ROOT, 'dev', 'builds', 'parts', 'to_top.js')).read()})

names = []
for i, sc in enumerate(scripts):
    if 'src' in sc:
        names.append(sc['src'])
    else:
        n = 'js/%03d.js' % i
        open(os.path.join(OUT, n), 'w').write(fix(sc['code']))
        names.append(n)
json.dump({'fonts': fonts, 'scripts': names}, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
print('css', len(css), 'body', len(body), 'scripts', len(names))
