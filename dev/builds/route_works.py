# The pictures of Hams Route (1 ม.ค. 2570, owner: "อะไรดู ai ก็แก้สะ"): crops of real student works and real photos in place of the drawn students and the glowing computers.
# python3 dev/builds/route_works.py   ->   web/public/route-art/w-*.webp (720 square) and pw-*.webp (800 x 1000, the work melts into the card's own colour)
import os
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); O = R + 'web/public/route-art/'
T = {  # route: picture, centre x, centre y, side (share of the shorter side)
 'unity': ('clip-building.jpg', .46, .62, .86), 'game-design': ('work-stressstrike', .5, .52, .9), 'level': ('gp-lyno', .5, .5, 1), 'playtest': ('win-booth', .47, .62, .8),
 'blender': ('ar-bidet-blaster', .47, .5, 1), 'animation': ('work-slash-speed', .42, .5, .86), 'rig': ('gp-zoo', .2, .5, 1), 'vfx': ('h26-apocalypis', .5, .62, .8),
 'web': ('ar-ecoeats-mas', .74, .55, .9), 'ux': ('h26-giggles', .5, .5, 1), 'app': ('afo-tripora', .83, .42, .84), 'backend': ('path-web', .34, .62, .78),
 'programming': ('work-eugation-strike', .44, .5, .97), 'python': ('h26-town', .5, .45, 1), 'iot': ('win-iot', .62, .5, 1), 'sensor': ('h26-w10', .5, .5, 1),
 'story': ('sc-revoice', .3, .5, 1), 'build': ('work-hot-hot-hot', .49, .6, .74), 'case': ('sc-timekeeper', .33, .4, .74), 'review': ('photo-desk', .55, .5, 1),
 'problem': ('afo-tripora', .33, .45, .86), 'validate': ('photo-camp', .5, .5, 1), 'demo': ('h26-w6', .56, .5, .88), 'pitch': ('win-bbl-1', .46, .62, .74) }
P = {  # package: picture, centre x, colour of the card
 'first': ('work-eugation-strike', .36, '#0d3c66'), 'web': ('ar-ecoeats-mas', 1, '#04140b', .8), 'compete': ('win-depa', .52, '#0b0b10'), 'proto': ('h26-giggles', .5, '#245f9e') }
def load(f): return Image.open(R + 'img/' + (f if '.' in f else f + '.webp')).convert('RGB')
for k, (f, x, y, s) in T.items():
    m = load(f); d = min(m.size) * s; l = min(max(m.width * x - d / 2, 0), m.width - d); t = min(max(m.height * y - d / 2, 0), m.height - d)
    m.resize((720, 720), Image.LANCZOS, (l, t, l + d, t + d)).save(O + f'w-{k}.webp', quality=80, method=6)
for k, (f, x, c, *z) in P.items():
    m = load(f); w = min(m.width, m.height * 4 / 3) * (z or [1])[0]; h = w * .75; l = min(max(m.width * x - w / 2, 0), m.width - w); t = (m.height - h) * (.6 if z else 1)
    a = np.asarray(m.resize((800, 600), Image.LANCZOS, (l, t, l + w, t + h))).astype('f4'); bg = np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], 'f4'); o = np.ones((1000, 800, 3), 'f4') * bg
    u = np.clip(np.arange(600) / 190, 0, 1)[:, None, None]; u = u * u * (3 - 2 * u); o[400:] = bg + (a - bg) * u
    Image.fromarray(o.astype('u1')).save(O + f'pw-{k}.webp', quality=82, method=6)
# the course page of IoT (app/start/iot): SmartParkin' without the half word beside it
m = load('afo-smartparkin'); m.crop((500, 0, 1280, 720)).save(O + 'parkin.webp', quality=84, method=6)
