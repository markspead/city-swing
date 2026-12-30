"""Draws the signs of use for the eight areas beside the city: printed on, stuck on, taped on, written on by hand. All brands and words are invented. One picture with every sign, and where each one sits in it.
   python3 rebuild/tools/signs/draw.py <folder with the fonts as .ttf>      writes rebuild/art/cardboard/signs.js; a sheet to look at goes to /tmp/signs.png
Fonts (all SIL Open Font License, only drawn into the picture): gochi-hand, alfa-slab-one, abril-fatface, yeseva-one, anton, shrikhand, josefin-sans, special-elite."""
import sys, os, io, json, base64, random, math
import numpy as np
from scipy.ndimage import uniform_filter
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
F = sys.argv[1]; P, SS = 25, 3; pi, cos, sin = math.pi, math.cos, math.sin; HAND, SLAB, FAT, YES, TALL, SWING, PLAIN, TYPE = 'gochi-hand', 'alfa-slab-one', 'abril-fatface', 'yeseva-one', 'anton', 'shrikhand', 'josefin-sans', 'special-elite'
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
class D:  # one plate of ink: metres, from the bottom left, y up
    def __init__(s, w, h, k): s.w, s.h, s.k = w, h, k; s.im = Image.new('L', (int(w * k), int(h * k)), 0); s.d = ImageDraw.Draw(s.im)
    def p(s, L): return [(x * s.k, (s.h - y) * s.k) for x, y in L]
    def poly(s, L, v=255): s.d.polygon(s.p(L), fill=v)
    def rect(s, a, b, c, d, v=255): s.poly([(a, b), (c, b), (c, d), (a, d)], v)
    def rr(s, a, b, c, d, r, v=255): q = s.p([(a, d), (c, b)]); s.d.rounded_rectangle([*q[0], *q[1]], r * s.k, fill=v)
    def disc(s, x, y, r, v=255, ry=None): q = s.p([(x - r, y + (ry or r)), (x + r, y - (ry or r))]); s.d.ellipse([*q[0], *q[1]], fill=v)
    def ring(s, x, y, r, t): s.disc(x, y, r); s.disc(x, y, r - t, 0)
    def line(s, L, w, v=255):
        q = s.p(L); s.d.line(q, fill=v, width=max(1, int(w * s.k)), joint='curve'); o = w * s.k / 2
        for x, y in (q[0], q[-1]): s.d.ellipse([x - o, y - o, x + o, y + o], fill=v)
    def text(s, t, x, y, h, font=SLAB, v=255, maxw=None, rot=0, anchor='mm'):  # h: how high a capital is
        z = h * s.k / .72; f = ImageFont.truetype(f'{F}/{font}.ttf', int(z)); w = f.getlength(t) / s.k
        if maxw and w > maxw: f = ImageFont.truetype(f'{F}/{font}.ttf', int(z * maxw / w))
        if rot:
            T = Image.new('L', (int(f.getlength(t)) + 60, int(f.size * 1.8)), 0); ImageDraw.Draw(T).text((T.width / 2, T.height / 2), t, 255, f, anchor='mm'); T = T.rotate(rot, expand=True, resample=Image.BICUBIC); q = s.p([(x, y)])[0]; s.im.paste(v, (int(q[0] - T.width / 2), int(q[1] - T.height / 2)), T); return
        s.d.text(s.p([(x, y)])[0], t, v, f, anchor=anchor)
def noise(shape, cell, seed): r = np.random.default_rng(seed); return np.asarray(Image.fromarray((r.random((shape[0] // cell + 2, shape[1] // cell + 2)) * 255).astype('uint8')).resize((shape[1], shape[0]), Image.BICUBIC)).astype(float) / 255
class S:  # a sign: w by h metres. bg: the paper it is on, none = printed or written right on the card
    def __init__(s, w, h, bg=None, seed=1, cut=None, wear=.0):
        s.w, s.h, s.k, s.wear, s.R, s.seed = w, h, P * SS, wear, random.Random(seed), seed; n = (int(w * s.k), int(h * s.k)); s.im = Image.new('RGB', n, hx(bg) if bg else (90, 70, 50)); s.a = Image.new('L', n, 0); s.bg = bg
        if bg:
            d = D(w, h, s.k); e = .16
            if cut: cut(d)
            else: # cut by hand: the edges wander a little
                q = lambda: s.R.uniform(-.07, .07); n = 9; L = [(e + (w - 2 * e) * i / n, e + q()) for i in range(n)] + [(w - e + q(), e + (h - 2 * e) * i / n) for i in range(n)] + [(w - e - (w - 2 * e) * i / n, h - e + q()) for i in range(n)] + [(e + q(), h - e - (h - 2 * e) * i / n) for i in range(n)]; d.poly(L)
            s.a = d.im
    def ink(s, col, fn, off=.05):
        d = D(s.w, s.h, s.k); fn(d); m = ImageChops.offset(d.im, int(s.R.uniform(-off, off) * s.k), int(s.R.uniform(-off, off) * s.k)); s.im.paste(Image.new('RGB', s.im.size, hx(col)), (0, 0), m)
        if not s.bg: s.a = ImageChops.lighter(s.a, m)
        return s
    def tape(s, x, y, w, h, rot=0, col='#e8d9a8'):  # a strip of tape over an edge
        T = Image.new('L', (int(w * s.k), int(h * s.k)), 215); t = ImageDraw.Draw(T); n = 7
        for i in range(n): t.polygon([(0, T.height * i / n), (T.height * .10, T.height * (i + .5) / n), (0, T.height * (i + 1) / n)], fill=0); t.polygon([(T.width, T.height * i / n), (T.width - T.height * .10, T.height * (i + .5) / n), (T.width, T.height * (i + 1) / n)], fill=0)
        T = T.rotate(rot, expand=True, resample=Image.BICUBIC); at = (int(x * s.k - T.width / 2), int((s.h - y) * s.k - T.height / 2)); m = Image.new('L', s.im.size, 0); m.paste(T, at); s.im.paste(Image.new('RGB', s.im.size, hx(col)), (0, 0), m); s.a = ImageChops.lighter(s.a, m); return s
    def done(s):
        n = (int(s.w * P), int(s.h * P)); c = np.asarray(s.im.resize(n, Image.LANCZOS)).astype(float); a = np.asarray(s.a.resize(n, Image.LANCZOS)).astype(float) / 255; sh = a.shape; r = np.random.default_rng(s.seed)
        c *= (1 + .016 * r.normal(0, 1, sh) + .07 * (noise(sh, 16, s.seed) - .5))[..., None]
        if s.bg: # worn at the edge, a shade under it
            i = np.asarray(Image.fromarray((a * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float) / 255; c *= (.86 + .14 * np.clip((i - .5) * 2.4, 0, 1))[..., None]
            b = np.asarray(ImageChops.offset(Image.fromarray((a * 255).astype('uint8')), 1, 3).filter(ImageFilter.GaussianBlur(2.2))).astype(float) / 255 * .42; o = a + b * (1 - a); c = c * (a / np.maximum(o, 1e-4))[..., None] + np.array([38, 26, 20]) * (1 - a / np.maximum(o, 1e-4))[..., None]; a = o
        if s.wear: a = a * np.clip(1.25 - s.wear * 2.2 * np.clip(noise(sh, 5, s.seed + 1) + .8 * noise(sh, 22, s.seed + 2) - .95, 0, 1), 0, 1); a = np.clip(a, 0, 1)
        return Image.fromarray(np.dstack([np.clip(c, 0, 255), np.clip(a * 255, 0, 255)]).astype('uint8'), 'RGBA')
def small(d, x, y, w, n, h=.3, seed=2):  # small print
    R = random.Random(seed)
    for i in range(n):
        q = x
        while q < x + w - (0 if i < n - 1 else w * .4): l = R.uniform(.4, 1.4); d.rect(q, y - i * h * 1.9, min(x + w, q + l), y - i * h * 1.9 + h * .6); q += l + .25
def bars(d, x, y, w, h, seed=1):
    R = random.Random(seed); q = x
    while q < x + w: b = R.choice((.07, .1, .17)); d.rect(q, y, q + b, y + h); q += b + R.choice((.08, .11, .16))
def hand(w, h, lines, col='#2b2a33', seed=1, more=None):  # pencil or marker, right on the card
    s = S(w, h, None, seed, wear=.12); s.ink(col, lambda d: [d.text(t, x, y, z, HAND, rot=r, maxw=w - 1.2) for t, x, y, z, r in lines]); more and s.ink(col, more); return s
def flap(w, h, seed): # the top paper is torn off, the flutes show
    s = S(w, h, '#a87443', seed, cut=lambda d: d.poly([(w / 2 + (w / 2 - .5) * cos(t) * (1 + R.uniform(-.13, .06)), h / 2 + (h / 2 - .4) * sin(t) * (1 + R.uniform(-.2, .08))) for R in [random.Random(seed)] for t in [2 * pi * i / 26 for i in range(26)]])); s.ink('#7a4e29', lambda d: [d.rect(x, 0, x + .34, h) for x in [i * .82 for i in range(int(w / .82) + 1)]], off=0); s.ink('#c99561', lambda d: [d.rect(x + .46, 0, x + .62, h) for x in [i * .82 for i in range(int(w / .82) + 1)]], off=0); return s
CR, INK, NAVY, RED, OCH = '#f4ead2', '#2b2a33', '#28415f', '#b23a2c', '#d9a441'
L = {}
# ---- shipyard: cabinets, screws, freight
L['sy_big'] = S(20, 15, None, 3, wear=.25).ink(CR, lambda d: (d.text('HARROW', 10, 11.2, 3.0, SLAB, maxw=18), d.text('& DAUGHTERS', 10, 7.9, 1.5, YES, maxw=16), d.rect(2, 6.3, 18, 6.6), d.rr(5.6, 1.2, 14.4, 5.4, .3), d.rr(6, 1.6, 14, 5, .2, 0), d.rr(8.6, 3, 11.4, 3.9, .3), d.text('a drawer for everything', 10, .55, .62, YES)))
L['sy_screws'] = S(11, 6.5, CR, 4).ink(NAVY, lambda d: (d.rect(.6, 4.6, 10.4, 5.9), d.text('M6 to M12', 7.6, 2.9, 1.0, PLAIN, maxw=5), small(d, 5.4, 1.7, 4.6, 2))).ink(CR, lambda d: d.text('SCREWS', 5.5, 5.25, .95, TALL)).ink('#6d737c', lambda d: (d.poly([(1, 3.8), (3.8, 3.8), (3.2, 3.1), (1.6, 3.1)]), d.poly([(1.9, 3.1), (2.9, 3.1), (2.7, .9), (2.4, .5), (2.1, .9)]), [d.line([(1.7, y), (3.1, y + .25)], .13) for y in (.9, 1.3, 1.7, 2.1, 2.5)]))
L['sy_tape'] = S(10, 4, '#ecdcae', 5).ink(INK, lambda d: (d.text('not this drawer', 5, 2.5, 1.15, HAND, rot=2, maxw=8.4), d.text('(paint)', 6.4, 1.05, .8, HAND, rot=-2)))
L['sy_price'] = S(8, 8, '#e4b63f', 6, cut=lambda d: d.poly([(4 + (3.8 if i % 2 else 3.2) * cos(pi * i / 14), 4 + (3.8 if i % 2 else 3.2) * sin(pi * i / 14)) for i in range(28)])).ink(RED, lambda d: (d.text('3', 2.5, 4.4, 2.3, SWING), d.text('for 2', 5.2, 4, .95, SWING, maxw=3), d.text('boat shoes', 4, 1.9, .6, YES)))
L['sy_load'] = S(16, 9, None, 7, wear=.35).ink(CR, lambda d: (d.text('40 t', 5.6, 5.4, 4, TALL), d.text('AND NOT ONE MORE', 8, 1.4, 1.05, TALL, maxw=14.5), [(d.rect(x - .4, 3.4, x + .4, 6.2), d.poly([(x - 1.2, 6), (x + 1.2, 6), (x, 7.8)])) for x in (11.6, 14)], d.rect(10.4, 2.7, 15.2, 3.1)))
L['sy_dock'] = S(8, 8, NAVY, 8, cut=lambda d: d.disc(4, 4, 3.8)).ink(CR, lambda d: (d.ring(4, 4, 3.5, .18), d.text('DOCK', 4, 6, .9, PLAIN), d.text('9', 4, 3.6, 2.9, FAT), d.text('tie well', 4, 1.35, .55, YES)))
# ---- mountains: trail marks
L['mt_trail'] = S(6, 9, None, 3, wear=.3).ink('#f5efe2', lambda d: d.rect(.6, .5, 5.4, 8.5)).ink('#c8372c', lambda d: d.rect(.6, 3, 5.4, 6)).ink('#f5efe2', lambda d: d.text('7', 3, 4.5, 2, TALL))
L['mt_way'] = S(16, 6, '#e8bc3c', 4, cut=lambda d: d.poly([(.3, .4), (13, .3), (15.8, 3), (13, 5.7), (.3, 5.6)])).ink(INK, lambda d: (d.text('TOP STATION', 6.6, 3.7, 1.5, TALL, maxw=11.4), d.text('2 h 30, bring lunch', 6.6, 1.55, .8, PLAIN, maxw=11)))
L['mt_snow'] = hand(15, 5, [('snow line, March', 7.5, 3.2, 1.7, 1)], '#f3f1fa', 5, lambda d: d.line([(x * .5 + .5, 1.2 + .16 * sin(x * 1.1)) for x in range(29)], .22))
L['mt_goat'] = S(9, 9, '#3f6a5a', 6, cut=lambda d: d.disc(4.5, 4.5, 4.3)).ink(CR, lambda d: (d.ring(4.5, 4.5, 4, .2), d.text('GOAT PASS', 4.5, 6.9, .8, SLAB, maxw=5.4), d.text('2140 m', 4.5, 1.75, .8, YES), d.poly([(2.5, 2.6), (2.85, 2.6), (3.05, 3.7), (3.5, 4), (4.9, 4), (5.1, 2.6), (5.45, 2.6), (5.6, 4.1), (5.9, 4.8), (6.0, 4.2), (6.25, 4.9), (6.7, 5.0), (6.6, 5.4), (6.0, 5.9), (5.6, 5.8), (4.9, 5.1), (2.9, 5.1), (2.2, 5.6), (2.35, 4.9)]), d.line([(5.75, 5.8), (5.5, 6.25), (5.0, 6.3), (4.6, 6.0)], .2)))
L['mt_wax'] = S(10, 7, '#dfe5ee', 7).ink('#c8372c', lambda d: (d.rect(.6, 4.4, 9.4, 6.3),)).ink(CR, lambda d: d.text('BLUE FINGER', 5, 5.4, 1.1, SWING, maxw=8.2)).ink('#34517a', lambda d: (d.text('ski wax, below -10°', 5, 3.2, .75, YES, maxw=8), bars(d, 1.2, .9, 3, 1.2), small(d, 5, 1.8, 3.8, 2, .26)))
L['mt_north'] = S(9, 3.4, '#ecdcae', 8).ink(INK, lambda d: (d.text('north side', 3.6, 1.7, .98, HAND, rot=2), d.line([(7.5, .8), (7.5, 2.5)], .16), d.line([(7, 2), (7.5, 2.6), (8, 2)], .16)))
# ---- canyon
L['cy_mile'] = S(16, 10, None, 3, wear=.45).ink('#f6e3c0', lambda d: (d.text('MILE', 8, 8, 1.9, TALL), d.text('12', 8, 3.7, 4.6, TALL)))
L['cy_hat'] = S(9, 12, '#eedaae', 4).ink('#4a2c1a', lambda d: (d.text('LOST', 4.5, 10.2, 1.9, SLAB), d.poly([(1.2, 5.6), (7.8, 5.6), (7.2, 5.1), (1.8, 5.1)]), d.rr(2.7, 5.5, 6.3, 8.2, .8), d.text('one hat, brown', 4.5, 4, .72, TYPE, maxw=7.4), d.text('good hat', 4.5, 2.9, .72, TYPE), small(d, 1.8, 1.9, 5.4, 2, .28))).ink('#eedaae', lambda d: d.rect(2.7, 5.9, 6.3, 6.3)).tape(4.5, 11.8, 3.4, 1, 4)
L['cy_cut'] = hand(18, 5, [('cut here', 4.4, 3.7, 1.5, 2)], '#3b2418', 5, lambda d: ([d.line([(x, 1.5), (x + .8, 1.5)], .2) for x in [1 + i * 1.3 for i in range(10)]], d.line([(14.8, 1.9), (17, .8)], .24), d.line([(14.8, 1.1), (17, 2.2)], .24), d.ring(14.2, 2.3, .62, .2), d.ring(14.2, .7, .62, .2)))
L['cy_water'] = S(13, 8, '#e9dcc0', 6).ink('#2f6f86', lambda d: (d.poly([(2.6, 6.6)] + [(2.6 + 1.5 * cos(t), 3.1 + 1.5 * sin(t)) for t in [pi * .86 + i * pi * 1.28 / 18 for i in range(19)]]), d.text('LAST WATER', 8.4, 5.4, 1.4, TALL, maxw=7.6))).ink('#4a2c1a', lambda d: (d.text('40 miles, both ways', 8.4, 3.2, .75, YES, maxw=7.6), d.rect(4.7, 1.9, 12.1, 2.05), d.text('honk if dry', 8.4, 1.2, .5, TYPE)))
L['cy_both'] = S(12, 8, None, 7, wear=.5).ink('#5a2416', lambda d: (d.rr(.5, .6, 11.5, 7.4, .5), d.rr(.85, .95, 11.15, 7.05, .35, 0), d.text('CORRUGATED', 6, 5.3, 1.25, TALL, maxw=9.4), d.text('on both sides', 6, 3.5, .85, TYPE), d.line([(1.8 + x * .28, 1.9 + .38 * sin(x * .9)) for x in range(31)], .2)))
L['cy_route'] = S(8, 9, '#f2e7cd', 8, cut=lambda d: d.poly([(4, .4), (7.2, 2.6), (7.7, 6), (6.6, 8.6), (4, 8.1), (1.4, 8.6), (.3, 6), (.8, 2.6)])).ink(INK, lambda d: (d.text('SCENIC', 4, 6.8, .85, TALL), d.rect(1, 5.8, 7, 6), d.text('9', 4, 3.7, 3, SLAB)))
# ---- jungle
L['ju_fig'] = S(12, 8, CR, 3).ink('#4f7a3e', lambda d: (d.poly([(2.6 + 1.7 * cos(t) * (1 - .35 * sin(t)), 4.2 + 2.6 * sin(t)) for t in [2 * pi * i / 24 for i in range(24)]]),)).ink(CR, lambda d: (d.line([(2.6, 1.8), (2.6, 6.4)], .14), [d.line([(2.6, y), (2.6 + s * 1.1, y + .8)], .1) for y in (2.6, 3.5, 4.4, 5.3) for s in (1, -1)])).ink('#33442c', lambda d: (d.text('No. 14', 8, 6.3, .8, PLAIN), d.text('Giant fig', 8, 4.6, 1.3, FAT, maxw=6.4), d.text('older than the house', 8, 3, .66, YES, maxw=6.4), small(d, 5, 1.9, 6, 2, .26)))
L['ju_heart'] = hand(9, 8, [('T + R', 4.5, 4.3, 1.7, 3)], '#f0dcae', 4, lambda d: d.line([(4.5 + 3.6 * sin(t) ** 3, 4.2 + .23 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))) for t in [2 * pi * i / 40 for i in range(41)]], .26))
L['ju_age'] = hand(9, 15, [('100 years', 5.8, 2.4, 1.0, 1), ('200', 5, 6.2, 1.0, -1), ('300', 5.1, 10, 1.0, 1), ('still going', 5.7, 13.4, .95, 2)], '#f0dcae', 5, lambda d: [d.line([(.6, y), (2.8, y + .1)], .24) for y in (2.2, 6.1, 9.9, 13.3)])
L['ju_banana'] = S(10, 7, '#2f5e9e', 6, cut=lambda d: d.disc(5, 3.5, 4.8, ry=3.3)).ink('#f0c93e', lambda d: (d.disc(5, 3.5, 4.4, ry=2.95),)).ink('#2f5e9e', lambda d: (d.disc(5, 3.5, 4.1, ry=2.65),)).ink('#f0c93e', lambda d: (d.text('BOLO', 5, 4.1, 1.9, SWING), d.text('bananas, 4011 of them', 5, 2.1, .52, YES, maxw=6)))
L['ju_way'] = S(13, 6, None, 7, wear=.3).ink('#f2e3b8', lambda d: (d.text('temple', 4.6, 3.1, 1.9, HAND, rot=2), d.line([(8.6, 3), (12, 3.1)], .5), d.line([(10.7, 4.5), (12.2, 3.1), (10.8, 1.7)], .5)))
L['ju_drink'] = S(10, 3.6, '#ecdcae', 8).ink('#2f5a46', lambda d: (d.text('water me', 4, 1.85, 1.1, HAND, rot=-2), d.poly([(8.4, 3), (7.8, 1.6), (8.4, .9), (9, 1.6)])))
# ---- ice
L['ic_peas'] = S(18, 13, None, 3, wear=.18).ink(CR, lambda d: (d.rr(.6, .6, 17.4, 12.4, 1), d.rr(1, 1, 17, 12, .8, 0), d.text('POLAR PEAS', 9, 9.2, 2.3, SLAB, maxw=14.6), d.text('garden cold since the ice age', 9, 1.9, .75, YES, maxw=14), [d.disc(4.6 + i * 2.2, 5 + .5 * sin(i * 1.9), 1.0) for i in range(5)], d.line([(2.6, 4), (4.6, 3.3), (9, 3), (13.6, 3.4), (15.8, 4.6)], .5)))
L['ic_keep'] = S(13, 8, None, 4, wear=.4).ink('#f4f8fb', lambda d: (d.rr(.4, .5, 12.6, 7.5, .3), d.rr(.75, .85, 12.25, 7.15, .2, 0), d.text('KEEP', 8, 5.3, 1.6, TALL), d.text('FROZEN', 8, 2.8, 1.6, TALL, maxw=7), [d.line([(2.9 - 1.6 * cos(a), 4 - 1.6 * sin(a)), (2.9 + 1.6 * cos(a), 4 + 1.6 * sin(a))], .22) for a in (pi / 2, pi / 6, -pi / 6)], [d.line([(2.9 + 1.1 * cos(a) + .5 * cos(a + b), 4 + 1.1 * sin(a) + .5 * sin(a + b)), (2.9 + 1.0 * cos(a), 4 + 1.0 * sin(a))], .16) for a in [pi / 2 + i * pi / 3 for i in range(6)] for b in (.8, -.8)]))
L['ic_soup'] = S(10, 4, '#f3efdc', 5).ink('#23407a', lambda d: (d.text('soup, November', 5, 2.5, 1.1, HAND, rot=1.5, maxw=8.8), d.text('or gravy?', 6.6, 1.05, .75, HAND, rot=-2)))
L['ic_pop'] = S(8, 13, '#f3e7dd', 6).ink('#c2374e', lambda d: (d.rr(2.4, 4.6, 5.6, 10.8, 1.5), d.text('BRRR!', 4, 11.9, 1.1, SWING, maxw=6.6))).ink('#dda566', lambda d: d.rr(3.55, 2.4, 4.45, 4.7, .3)).ink('#f3e7dd', lambda d: (d.rr(3.1, 5.6, 3.5, 9.6, .2), d.rr(4.5, 5.6, 4.9, 9.6, .2))).ink('#7b2436', lambda d: d.text('cherry, mostly', 4, 1.4, .62, YES, maxw=6.6))
L['ic_temp'] = S(5, 15, '#f2f0e6', 7).ink('#23407a', lambda d: ([d.rect(2.9, 2.6 + i * .56, 2.9 + (1.3 if i % 5 == 0 else .7), 2.72 + i * .56) for i in range(20)], d.ring(1.8, 1.8, 1.1, .2), d.rect(1.3, 2.6, 2.3, 14.2), d.rect(1.5, 2.6, 2.1, 14, 0), d.text('-18°', 3.6, 1.6, .75, TALL))).ink('#c2374e', lambda d: (d.disc(1.8, 1.8, .85), d.rect(1.6, 2, 2, 5.4)))
def crack(w, h, seed):
    R = random.Random(seed); s = S(w, h, None, seed, wear=.1)
    def go(d, x, y, a, l, t):
        L = [(x, y)]
        while l > 0 and .3 < x < w - .3 and .3 < y < h - .3:
            q = R.uniform(.7, 1.9); a += R.uniform(-.75, .75); x += q * cos(a); y += q * sin(a); L.append((x, y)); l -= q
            if t > .1 and R.random() < .5: go(d, x, y, a + R.choice((-1, 1)) * R.uniform(.5, 1.1), l * .5, t * .55)
        if len(L) > 1: d.line(L, t)
    s.ink('#eef7fc', lambda d: go(d, .6, h * .4, .25, w * 1.2, .26)); return s
L['ic_crack1'] = crack(18, 11, 8); L['ic_crack2'] = crack(18, 11, 15)
# ---- buried city: the museum
L['bd_fig'] = S(12, 8, '#f6f0e2', 3).ink(INK, lambda d: (d.text('Fig. 12', 3.2, 6.4, 1.0, FAT, maxw=4.6), d.text('House with ladder', 5.7, 4.6, .95, YES, maxw=9.8), d.text('clay, sand, patience', 4.9, 3.2, .72, TYPE, maxw=8.4), d.rect(1, 2.3, 11, 2.4), small(d, 1, 1.5, 8, 1, .28)))
L['bd_no'] = S(9, 5, None, 4, wear=.3).ink('#f7ecd4', lambda d: d.text('B 204', 4.5, 2.5, 2.4, TYPE, maxw=8.2))
L['bd_dust'] = S(11, 5, '#d8b98a', 5, cut=lambda d: (d.poly([(.3, 2.5), (2, .4), (10.6, .4), (10.6, 4.6), (2, 4.6)]), d.disc(1.9, 2.5, .42, 0))).ink('#4a2c1a', lambda d: (d.text('do not dust', 6.4, 3.1, 1.15, HAND, rot=1), d.text('this IS the exhibit', 6.6, 1.35, .7, HAND, rot=-1, maxw=7)))
L['bd_grid'] = hand(10, 10, [('C7', 7.4, 7.6, 1.6, 2), ('N', 2.6, 8.4, 1.1, 0)], '#f7ecd4', 6, lambda d: (d.line([(5, .6), (5, 9.4)], .2), d.line([(.6, 5), (9.4, 5)], .2), d.line([(2.6, 5.8), (2.6, 7.5)], .2), d.line([(2.1, 7), (2.6, 7.6), (3.1, 7)], .2)))
L['bd_band'] = S(24, 7, None, 7, wear=.45).ink('#7c2f1d', lambda d: (d.rect(.4, .5, 23.6, .9), d.rect(.4, 6.1, 23.6, 6.5), [(d.disc(3.4 + i * 5.7, 3.5, 1.5), [d.line([(3.4 + i * 5.7 + 1.8 * cos(a), 3.5 + 1.8 * sin(a)), (3.4 + i * 5.7 + 2.3 * cos(a), 3.5 + 2.3 * sin(a))], .28) for a in [2 * pi * j / 10 for j in range(10)]]) for i in range(4)], [d.poly([(6.25 + i * 5.7 - .8, 1.4), (6.25 + i * 5.7 + .8, 1.4), (6.25 + i * 5.7, 5.6)]) for i in range(3)]))
L['bd_pot'] = S(10, 6, '#f3e27a', 8).ink(INK, lambda d: (d.text('whose pot', 5, 4, 1.25, HAND, rot=2), d.text('is this??', 5, 2, 1.25, HAND, rot=-1)))
# ---- atlantis
L['at_depth'] = S(6, 16, None, 3, wear=.35).ink('#f4f7ee', lambda d: ([d.rect(.5, 1 + i * 1.4, 1.6 + (1 if i % 5 == 0 else 0), 1.25 + i * 1.4) for i in range(11)], d.text('50', 4.2, 1.1, 1.3, TALL), d.text('45', 4.2, 8.1, 1.3, TALL), d.text('40', 4.2, 15, 1.3, TALL)))
L['at_lot'] = S(12, 7, '#e7d9b4', 4, cut=lambda d: (d.poly([(.3, 3.5), (2.2, .4), (11.7, .4), (11.7, 6.6), (2.2, 6.6)]), d.disc(2.1, 3.5, .5, 0))).ink('#7d2f3c', lambda d: (d.text('LOT 9', 7, 4.7, 1.9, SLAB, maxw=7.6), d.text('one temple, wet', 7, 2.5, .85, YES, maxw=8), small(d, 3.4, 1.4, 6.6, 1, .26)))
L['at_air'] = hand(7, 9, [('air', 3.5, 1.8, 1.8, 2)], '#f4f7ee', 5, lambda d: (d.line([(3.5, 3.6), (3.6, 7.6)], .4), d.line([(2, 6.2), (3.6, 7.9), (5.1, 6.1)], .4)))
L['at_stamp'] = S(9, 11, CR, 6, cut=lambda d: (d.rect(.6, .6, 8.4, 10.4), [d.disc(x, y, .3, 0) for x in [.6 + i * .867 for i in range(10)] for y in (.6, 10.4)], [d.disc(x, y, .3, 0) for y in [.6 + i * .89 for i in range(12)] for x in (.6, 8.4)])).ink('#d8705a', lambda d: d.rect(1.4, 1.4, 7.6, 9.6)).ink(CR, lambda d: (d.disc(4.2, 5.6, 1.9, ry=1.2), d.poly([(5.7, 5.6), (7.1, 6.8), (7.1, 4.4)]), d.text('SEA MAIL', 4.5, 8.6, .95, TALL), d.text('5', 6.4, 2.5, 1.3, FAT), d.line([(1.9 + x * .25, 3.4 + .2 * sin(x * .9)) for x in range(14)], .16))).ink('#d8705a', lambda d: d.disc(3.2, 5.9, .26)).ink('#3a3a4a', lambda d: [d.line([(4.6 + x * .24, 8.4 - q * .7 + .2 * sin(x * .8)) for x in range(16)], .1) for q in range(4)])
L['at_salts'] = S(11, 14, '#cfe3d2', 7).ink('#1f5a63', lambda d: (d.rr(.8, .8, 10.2, 13.2, .5), d.rr(1.05, 1.05, 9.95, 12.95, .4, 0), d.text("DR. BRINE'S", 5.5, 11, 1.25, FAT, maxw=8), d.text('bath salts', 5.5, 9.3, 1.0, YES), d.text('sinks slowly', 5.5, 2.2, .7, YES), [d.ring(x, y, r, .16) for x, y, r in ((3.6, 5, 1), (5.6, 6.6, 1.3), (7.4, 4.8, .8), (6.2, 4, .5), (4.6, 7.3, .5))]))
L['at_tap'] = S(8, 8, '#e8bc3c', 8, cut=lambda d: d.disc(4, 4, 3.8)).ink(INK, lambda d: (d.ring(4, 4, 3.55, .2), d.text('please', 4, 5.8, .75, YES), d.text('NO', 4, 4.3, 1.4, SLAB), d.text('tapping', 4, 2.7, 1.0, SLAB, maxw=5.2), d.text('on the glass', 4, 1.5, .48, YES)))
# ---- steampunk: repairs
rivet = lambda w, h: (lambda d: [d.disc(x, y, .26) for x in (.8, w - .8) for y in (.8, h - .8)])
L['sp_done'] = S(13, 8, '#c9a659', 3).ink('#8d6c2c', rivet(13, 8)).ink('#3a2a18', lambda d: (d.text('LOOKED AFTER BY', 6.5, 6.3, .8, PLAIN, maxw=9), [d.text(t, 2.7 + i * 2.6, 4.4, .62, PLAIN) for i, t in enumerate(('SPR', 'SUM', 'AUT', 'WIN'))], [d.ring(2.7 + i * 2.6, 2.6, .85, .14) for i in range(4)])).ink('#3a2a18', lambda d: [d.disc(2.7 + i * 2.6, 2.6, .5) for i in range(3)])
L['sp_valve'] = S(12, 7, '#b9c4bd', 4).ink('#6d7a74', rivet(12, 7)).ink('#2b3a38', lambda d: (d.text('VALVE No. 3', 6, 4.6, 1.35, SLAB, maxw=9), d.text('turn it like you mean it', 6, 2.5, .72, YES, maxw=9.4)))
L['sp_max'] = S(8, 8, CR, 5, cut=lambda d: d.disc(4, 4, 3.8)).ink('#2b3a38', lambda d: (d.ring(4, 4, 3.6, .24), [d.line([(4 + 2.5 * cos(a), 4 + 2.5 * sin(a)), (4 + 3.1 * cos(a), 4 + 3.1 * sin(a))], .2) for a in [-.6 + i * (pi + 1.2) / 10 for i in range(11)]], d.text('max. 6', 4, 1.9, .85, PLAIN), d.disc(4, 4, .4))).ink(RED, lambda d: d.poly([(3.8, 3.8), (4.2, 4.2), (2.1, 5.9)]))
L['sp_oil'] = S(14, 10, None, 6, wear=.35).ink('#f0ddb0', lambda d: (d.text('OIL HERE', 7, 8, 1.9, SLAB, maxw=12.4), d.poly([(3, 1.4), (7.4, 1.4), (6.4, 4.4), (4, 4.4)]), d.line([(6, 3.6), (9.6, 6), (11, 5.6)], .35), d.line([(3.6, 3.4), (2, 3.6), (2.2, 2)], .3), d.poly([(11.4, 4.6), (11, 3.6), (11.4, 3.1), (11.8, 3.6)])))
L['sp_squeak'] = S(9, 3.4, '#ecdcae', 7).ink(INK, lambda d: d.text('it squeaks', 4.5, 1.7, 1.3, HAND, rot=2))
L['sp_windle'] = S(20, 14, None, 8, wear=.25).ink('#f0ddb0', lambda d: (d.text('WINDLE', 10, 10.8, 3, FAT, maxw=17), d.text('keys cut, clocks set, noises explained', 10, 1.4, .8, YES, maxw=17), d.ring(5.2, 5.6, 1.9, .7), d.rect(7, 5.2, 16.4, 6), d.rect(13.4, 3.6, 14.2, 5.4), d.rect(15.4, 3.4, 16.2, 5.4)))
# ---- torn card, for every place made of brown board
L['torn1'], L['torn2'], L['torn3'] = flap(13, 6, 3), flap(8, 7, 8), flap(10, 5, 14)
if __name__ == '__main__':
    W, H, G = 2048, 2048, 4; I = {k: s.done() for k, s in L.items()}; sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x = y = m = 0; T = {}
    for k in sorted(I, key=lambda k: -I[k].height):
        im = I[k]
        if x + im.width > W: x, y, m = 0, y + m + G, 0
        assert y + im.height <= H, 'the sheet is full'; sheet.paste(im, (x, y)); T[k] = [L[k].w, L[k].h, x, y, im.width, im.height]; x += im.width + G; m = max(m, im.height)
    print(len(T), 'signs, used up to', y + m, 'of', H); sheet = sheet.crop((0, 0, W, 2048 if y + m > 1024 else 1024))
    # behind the see-through parts the color goes on, or a pale rim shows from far away
    a = np.asarray(sheet).astype(float); al = a[..., 3:] / 255; c = a[..., :3] * al; w = al.copy()
    for r in (2, 6, 18): f = lambda q: uniform_filter(q, (r * 2 + 1, r * 2 + 1, 1)); cc, ww = f(c), f(w); c = np.where(w > .02, c, cc); w = np.where(w > .02, w, ww)
    rgb = np.where(w > .001, c / np.maximum(w, 1e-3), 128); sheet = Image.fromarray(np.dstack([rgb, a[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA'); b = io.BytesIO(); sheet.save(b, 'WEBP', quality=84, method=6, exact=True)
    here = os.path.dirname(os.path.abspath(__file__)); spots = json.load(open(os.path.join(here, 'spots.json'))); t = "(window.WhiplineArt ||= {})['cardboard/signs'] = " + '{ size: ' + json.dumps(sheet.size) + ', signs: ' + json.dumps(T, separators=(',', ':')) + ', spots: ' + json.dumps(spots, separators=(',', ':')) + ", picture: 'data:image/webp;base64," + base64.b64encode(b.getvalue()).decode() + "' };\n"
    open(os.path.join(here, '../../art/cardboard/signs.js'), 'w').write(t); print('picture', len(b.getvalue()) // 1000, 'KB, file', len(t) // 1000, 'KB'); v = Image.new('RGBA', sheet.size, (150, 110, 84, 255)); v.alpha_composite(sheet); v.convert('RGB').save('/tmp/signs.png')
