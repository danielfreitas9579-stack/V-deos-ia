"""Atlas de decalques: dec0 (sangue, sujeira, mensagens) e dec1 (placas, cartazes, papéis, raio-X)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as ndi
from noise import F, fbm, f01, smooth, nrm, worley, cracks

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'assets', 'tex')
FONTS = os.environ.get('FONTS', '/tmp/claude-0/-home-user-V-deos-ia/f779ce79-ee96-5151-86f7-65998ac1f04e/scratchpad/fonts')
font = lambda n, s: ImageFont.truetype(f'{FONTS}/{n}.ttf', s)
_c = {}


def nz(f, seed, oct=5, gain=.5, fy=None):
    k = (f, seed, oct, gain, fy)
    if k not in _c:
        _c[k] = f01(1024, f, seed, oct, gain, fy)
    return _c[k]


def crop(a, h, w, ox=0, oy=0):
    return np.roll(a, (-oy, -ox), (0, 1))[:h, :w] if h <= 1024 and w <= 1024 else np.tile(a, (2, 2))[:h, :w]


def rgba(col, a):
    col = np.asarray(col, F)
    if col.ndim == 1:
        col = np.broadcast_to(col, a.shape + (3,))
    return np.dstack([col, np.clip(a, 0, 1)]).astype(F)


def pimg(im):
    return np.asarray(im, F) / 255


def grid_xy(h, w):
    return np.meshgrid(np.arange(w, dtype=F), np.arange(h, dtype=F))


def blood_color(t, seed=1):
    """t = espessura 0..1"""
    h, w = t.shape
    n = crop(nz(24, seed), h, w)
    a, b, c = np.array([.27, .045, .03], F), np.array([.145, .012, .010], F), np.array([.055, .006, .006], F)
    t2 = np.clip(t + (n - .5) * .35, 0, 1)[..., None]
    return np.where(t2 < .5, a + (b - a) * t2 * 2, b + (c - b) * (t2 * 2 - 1))


def splat(h, w, seed, n=80, core=.20, drip=False):
    rng = np.random.default_rng(seed)
    X, Y = grid_xy(h, w)
    s = min(h, w)
    f = np.zeros((h, w), F)
    cx, cy = w * rng.uniform(.42, .58), h * (rng.uniform(.42, .58) if not drip else .32)
    for _ in range(9):
        r = s * core * rng.uniform(.3, .75)
        x, y = cx + rng.normal() * s * core * .6, cy + rng.normal() * s * core * .5
        f += np.exp(-((X - x) ** 2 + (Y - y) ** 2) / (r * r))
    for _ in range(n):
        a = rng.random() * 2 * np.pi
        d = s * (core * .8 + abs(rng.normal()) * .16)
        r = s * rng.uniform(.004, .022) * (1.4 - min(d / s, .5) * 1.6)
        x, y = cx + np.cos(a) * d, cy + np.sin(a) * d
        ex = rng.uniform(1, 3.4)
        u, v = (X - x) * np.cos(a) + (Y - y) * np.sin(a), -(X - x) * np.sin(a) + (Y - y) * np.cos(a)
        f = np.maximum(f, 1.5 * np.exp(-((u / ex) ** 2 + v ** 2) / (r * r)))
    if drip:
        for _ in range(16):
            x = cx + rng.normal() * s * core * .9
            L = h * rng.uniform(.15, .6)
            wv = np.sin(Y / h * rng.uniform(4, 9) + rng.random() * 6) * 2.4
            W = s * rng.uniform(.004, .010)
            prof = np.exp(-((X - x - wv) / W) ** 2) * (Y > cy) * smooth(cy + L, cy + L - 14, Y)
            blob = np.exp(-(((X - x - wv) / (W * 1.7)) ** 2 + ((Y - cy - L + 8) / (W * 3)) ** 2))
            f = np.maximum(f, np.maximum(prof, blob) * 1.2)
    f += (crop(nz(10, seed + 3), h, w) - .5) * .5 * (f > .12)
    edge = np.minimum(np.minimum(X, w - 1 - X), np.minimum(Y, h - 1 - Y))
    f *= smooth(1, 14, edge)
    a = smooth(.42, .55, f)
    return rgba(blood_color(np.clip((f - .4) * .8, 0, 1), seed), a * .97)


def pool(h, w, seed):
    X, Y = grid_xy(h, w)
    r = np.hypot((X - w / 2) / (w * .46), (Y - h / 2) / (h * .46))
    f = 1 - r ** 1.5 + (crop(nz(4, seed, 6), h, w) - .5) * .7 - smooth(.86, 1.05, r) * .6
    a = smooth(.08, .13, f)
    ring = np.exp(-((f - .13) / .05) ** 2)
    c = blood_color(np.clip(.45 + f * 1.1 - ring * .45, 0, 1), seed)
    return rgba(c, a * .98)


def drag(h, w, seed):
    X, Y = grid_xy(h, w)
    st = crop(nz(3, seed, 5, .75, 90), h, w)
    env = np.exp(-((Y - h / 2 - np.sin(X / w * 5) * h * .06) / (h * .27)) ** 4)
    v = st * .75 + crop(nz(12, seed + 1), h, w) * .35
    a = smooth(.42, .62, v * env + .10 * env) * smooth(0, .06 * w, X) * smooth(w, w * .45, X) ** .7
    return rgba(blood_color(np.clip(v * .8, 0, 1), seed), a * .92)


def hand(h, w, seed, smear=0., flip=False, paint=None):
    X, Y = grid_xy(h, w)
    s = min(w, h if not smear else w)
    X0 = (X - w / 2) / s * (-1 if flip else 1)
    Y0 = (Y - s * .60) / s

    def cap(ax, ay, bx, by, r0, r1):
        dx, dy = bx - ax, by - ay
        t = np.clip(((X0 - ax) * dx + (Y0 - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        return np.hypot(X0 - ax - t * dx, Y0 - ay - t * dy) - (r0 + (r1 - r0) * t)
    d = np.minimum(np.hypot(X0 / 1.0, (Y0 - .06) / 1.05) - .155, cap(-.03, .16, .03, .16, .11, .11))
    for ax, ay, bx, by, r in [(-.10, -.05, -.155, -.33, .031), (-.035, -.09, -.055, -.42, .033), (.035, -.09, .045, -.40, .032), (.10, -.05, .135, -.31, .027)]:
        d = np.minimum(d, cap(ax, ay, bx, by, r, r * .92))
    d = np.minimum(d, cap(.13, .08, .275, -.10, .042, .033))
    n = crop(nz(20, seed, 5, .6), h, w)
    f = smooth(.012, -.012, d + (n - .5) * .022)
    press = .35 + .9 * n
    if smear:
        out = f.copy()
        L = int(h * smear)
        st = crop(nz(70, seed + 5, 3, .6, 3), h, w)
        acc = f.copy()
        for k in range(1, L, 3):
            acc = np.maximum(acc, np.roll(f, k, 0) * (1 - k / L) * (np.arange(h)[:, None] >= k))
        out = np.maximum(out, acc * smooth(.35, .7, st + acc * .2))
        f = out
    a = f * smooth(.25, .6, press)
    col = blood_color(np.clip(press * .7, 0, 1), seed) if paint is None else np.broadcast_to(np.asarray(paint, F), a.shape + (3,))
    return rgba(col, a * .95)


def text_blood(txt, h, w, seed, fn='rock-salt-400', drip=True, col=None, size=None):
    S = 2
    im = Image.new('L', (w * S, h * S), 0)
    d = ImageDraw.Draw(im)
    size = size or int(h * S * .62)
    while True:
        ft = font(fn, size)
        bb = d.textbbox((0, 0), txt, font=ft, stroke_width=max(2, size // 26))
        if bb[2] - bb[0] < w * S * .94 and bb[3] - bb[1] < h * S * .80:
            break
        size = int(size * .95)
    d.text(((w * S - bb[2] - bb[0]) / 2, (h * S * .90 - bb[3] - bb[1]) / 2), txt, font=ft, fill=255, stroke_width=max(2, size // 26), stroke_fill=255)
    f = pimg(im.resize((w, h), Image.LANCZOS))
    dx = (crop(nz(9, seed, 4), h, w) - .5) * 14
    dy = (crop(nz(9, seed + 1, 4), h, w) - .5) * 12
    Y, X = np.indices((h, w))
    f = ndi.map_coordinates(f, [Y + dy, X + dx], order=1)
    n = crop(nz(46, seed + 2, 4, .6, 16), h, w)
    a = smooth(.22, .5, f * (.45 + .85 * n))
    if drip:
        rng = np.random.default_rng(seed + 7)
        ys, xs = np.nonzero(a > .7)
        for _ in range(int(w / 26)):
            k = rng.integers(len(xs))
            x, y = xs[k], ys[k]
            L, W = rng.uniform(.08, .38) * h, rng.uniform(1.2, 2.8)
            yy = np.arange(y, min(h - 2, int(y + L)))
            for q, yv in enumerate(yy):
                ww = W * (1 - .35 * q / L)
                x0, x1 = max(0, int(x - 5)), min(w, int(x + 6))
                a[yv, x0:x1] = np.maximum(a[yv, x0:x1], np.exp(-((np.arange(x0, x1) - x) / ww) ** 2))
    c = blood_color(np.clip(.25 + n * .6, 0, 1), seed) if col is None else np.broadcast_to(np.asarray(col, F), a.shape + (3,))
    return rgba(c, a * .96)


def symbol(kind, digit, seed):
    """símbolo pintado a dedo + algarismo (enigma final)"""
    h, w, S = 256, 384, 3
    im = Image.new('L', (w * S, h * S), 0)
    d = ImageDraw.Draw(im)
    W = 13 * S
    p = lambda *a: [v * S for v in a]
    if kind == 'lua':
        d.ellipse(p(40, 48, 190, 198), fill=255)
        d.ellipse(p(82, 34, 222, 174), fill=0)
    if kind == 'cruz':
        d.line(p(118, 38, 118, 214), fill=255, width=W + 6)
        d.line(p(62, 92, 174, 92), fill=255, width=W + 6)
    if kind == 'relogio':
        d.ellipse(p(44, 50, 194, 200), outline=255, width=W)
        d.line(p(119, 125, 119, 76), fill=255, width=W - 6)
        d.line(p(119, 125, 156, 138), fill=255, width=W - 6)
    if kind == 'olho':
        pts = [(30 + i * 180 / 40, 125 - 62 * np.sin(np.pi * i / 40)) for i in range(41)] + [(210 - i * 180 / 40, 125 + 62 * np.sin(np.pi * i / 40)) for i in range(41)]
        d.line([(x * S, y * S) for x, y in pts], fill=255, width=W, joint='curve')
        d.ellipse(p(92, 97, 148, 153), fill=255)
    ft = font('rock-salt-400', 150 * S)
    bb = d.textbbox((0, 0), digit, font=ft, stroke_width=4 * S)
    d.text((300 * S - (bb[0] + bb[2]) / 2, 124 * S - (bb[1] + bb[3]) / 2), digit, font=ft, fill=255, stroke_width=4 * S, stroke_fill=255)
    f = pimg(im.resize((w, h), Image.LANCZOS))
    Y, X = np.indices((h, w))
    f = ndi.map_coordinates(f, [Y + (crop(nz(9, seed, 4), h, w) - .5) * 16, X + (crop(nz(9, seed + 1, 4), h, w) - .5) * 16], order=1)
    n = crop(nz(46, seed + 2, 4, .6, 30), h, w)
    a = smooth(.22, .5, f * (.42 + .9 * n))
    rng = np.random.default_rng(seed)
    ys, xs = np.nonzero(a > .7)
    for _ in range(14):
        k = rng.integers(len(xs))
        L = rng.uniform(10, 60)
        for q in range(int(L)):
            y = ys[k] + q
            if y < h - 2:
                x0 = max(0, xs[k] - 4)
                a[y, x0:xs[k] + 5] = np.maximum(a[y, x0:xs[k] + 5], np.exp(-((np.arange(x0, min(w, xs[k] + 5)) - xs[k]) / 2.) ** 2))
    return rgba(blood_color(np.clip(.25 + n * .6, 0, 1), seed), a * .97)


def leak(h, w, seed, col=(.20, .155, .085)):
    X, Y = grid_xy(h, w)
    st = crop(nz(60, seed, 4, .6, 2), h, w)
    bl = crop(nz(6, seed + 1, 6), h, w)
    env = np.exp(-((X - w / 2) / (w * (.20 + .14 * bl))) ** 2)
    L = .35 + .65 * crop(nz(24, seed + 2, 3, .6, 1), h, w)
    v = smooth(L * h, L * h * .15, Y) * env * smooth(0, 26, Y + 14 * bl)
    a = np.clip(v * (.25 + st * .9), 0, 1)
    c = np.asarray(col, F) * (.6 + .8 * bl[..., None])
    return rgba(c, a * .85)


def mold(h, w, seed):
    X, Y = grid_xy(h, w)
    r = np.hypot((X - w / 2) / (w * .5), (Y - h / 2) / (h * .5))
    f1, f2, _ = worley(1024, 60, seed, 1.)
    n = crop(nz(6, seed + 1, 7, .6), h, w)
    f = (1 - r) * 1.1 + (n - .5) * 1.1
    a = smooth(.30, .85, f) * smooth(.85, .2, crop(f1, h, w) + (crop(nz(50, seed + 2, 3), h, w) - .5) * .6 - f * .35)
    return rgba(np.array([.05, .055, .04], F) * (.6 + n[..., None]), a * .88 * smooth(1., .85, r))


def crackd(h, w, seed):
    c = crop(cracks(1024, 3, seed, .035, 90), h, w)
    X, Y = grid_xy(h, w)
    r = np.hypot((X - w / 2) / (w * .5), (Y - h / 2) / (h * .5))
    a = c * smooth(1., .45, r + (crop(nz(5, seed + 1), h, w) - .5) * .5)
    return rgba((.03, .028, .024), np.clip(a * 1.2, 0, 1))


def puddle(h, w, seed):
    X, Y = grid_xy(h, w)
    r = np.hypot((X - w / 2) / (w * .48), (Y - h / 2) / (h * .48))
    f = 1 - r ** 1.5 + (crop(nz(3, seed, 6, .5), h, w) - .5) * .8 - smooth(.86, 1.05, r) * .6
    return rgba((.035, .036, .034), smooth(.10, .20, f) * .78)


def claws(h, w, seed):
    rng = np.random.default_rng(seed)
    X, Y = grid_xy(h, w)
    a = np.zeros((h, w), F)
    hi = np.zeros((h, w), F)
    for k in range(4):
        y0 = h * (.2 + k * .19) + rng.normal() * 4
        x0, x1 = w * rng.uniform(.03, .12), w * rng.uniform(.82, .97)
        cy = y0 + np.sin((X - x0) / (x1 - x0) * 2.2 + .3) * h * .10 + (crop(nz(12, seed + k), h, w) - .5) * 9
        W = 5.5 * np.clip(np.sin(np.clip((X - x0) / (x1 - x0), 0, 1) * np.pi), 0, 1) ** .6 + .01
        g = np.exp(-((Y - cy) / W) ** 2) * (X > x0) * (X < x1)
        a = np.maximum(a, g)
        hi = np.maximum(hi, np.exp(-((Y - cy - W * 1.3) / (W * .6 + .3)) ** 2) * (X > x0) * (X < x1))
    c = np.where((hi > a)[..., None], np.array([.62, .58, .50], F), np.array([.10, .085, .065], F))
    return rgba(c, np.clip(np.maximum(a, hi * .6), 0, 1))


def tally(h, w, seed):
    rng = np.random.default_rng(seed)
    im = Image.new('L', (w * 2, h * 2), 0)
    d = ImageDraw.Draw(im)
    for r in range(4):
        x = 34
        while x < w * 2 - 150:
            y = 34 + r * h * 2 / 4.2
            H = h * 2 / 5.6
            for k in range(4):
                d.line([(x + k * 22 + rng.normal() * 3, y + rng.normal() * 4), (x + k * 22 + rng.normal() * 4, y + H + rng.normal() * 5)], fill=int(rng.uniform(150, 255)), width=int(rng.integers(3, 6)))
            d.line([(x - 14, y + H * .8 + rng.normal() * 5), (x + 82, y + H * .18 + rng.normal() * 5)], fill=int(rng.uniform(150, 255)), width=5)
            x += 128
    f = pimg(im.resize((w, h), Image.LANCZOS))
    n = crop(nz(40, seed, 4), h, w)
    return rgba(np.array([.76, .72, .63], F) * (.75 + .4 * n[..., None]), f * 1.3 * smooth(.1, .5, n + .25))


def footprints(h, w, seed):
    X, Y = grid_xy(h, w)
    X0, Y0 = (X - w / 2) / h, (Y - h / 2) / h
    d = np.minimum(np.hypot(X0 / .75, (Y0 - .28)) - .13, np.hypot(X0 / .95, (Y0 + .12)) - .165)
    d = np.minimum(d, np.maximum(np.abs(X0 - .02) - .085, np.abs(Y0 - .08) - .22))
    for k in range(5):
        d = np.minimum(d, np.hypot(X0 + .13 - k * .062, Y0 + .335 - abs(k - 1) * .022) - (.042 - k * .004))
    n = crop(nz(24, seed, 5, .6), h, w)
    a = smooth(.01, -.02, d + (n - .5) * .04) * smooth(.3, .62, n)
    return rgba(blood_color(n * .6, seed), a * .85)


# ---------------------------------------------------------------- gráficos (dec1)
def aged(im, seed, dirt=.35, scratch=.4, tone=(.45, .37, .24)):
    a = pimg(im.convert('RGBA'))
    h, w = a.shape[:2]
    s = crop(nz(4, seed, 6), h, w, seed * 37 % 700, seed * 91 % 700)
    g = crop(nz(30, seed + 1, 5), h, w, seed * 53 % 700)
    c = a[..., :3] * (.88 + .16 * g[..., None])
    m = (smooth(.45, 1, s) * dirt)[..., None]
    c = c * (1 - m) + np.asarray(tone, F) * m
    f = crop(nz(14, seed + 2, 7, .62), h, w, seed * 17 % 900)
    chip = smooth(.80, .82, f) * scratch
    c = c * (1 - chip[..., None]) + np.array([.23, .15, .09], F) * chip[..., None]
    X, Y = grid_xy(h, w)
    e = np.minimum(np.minimum(X, w - X), np.minimum(Y, h - Y))
    c *= (.70 + .30 * smooth(0, 16, e))[..., None]
    return np.dstack([c, a[..., 3]])


def fit(d, txt, fn, box, size, spacing=0):
    x0, y0, x1, y1 = box
    while True:
        ft = font(fn, size)
        bb = d.multiline_textbbox((0, 0), txt, font=ft, align='center', spacing=spacing)
        if (bb[2] - bb[0] <= x1 - x0 and bb[3] - bb[1] <= y1 - y0) or size < 8:
            return ft, ((x0 + x1 - bb[0] - bb[2]) / 2, (y0 + y1 - bb[1] - bb[3]) / 2)
        size = int(size * .95)


def plate(txt, w=512, h=112, seed=1, bg=(214, 210, 192), band=(48, 84, 66), fg=(38, 52, 44), arrow=None):
    im = Image.new('RGBA', (w, h), bg + (255,))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, h], outline=(90, 88, 78), width=3)
    d.rectangle([0, h - 20, w, h], fill=band)
    ax = 0
    if arrow:
        ax = 64
        cx, cy = (38, (h - 20) / 2) if arrow == 'l' else (w - 38, (h - 20) / 2)
        k = -1 if arrow == 'l' else 1
        d.polygon([(cx + 20 * k, cy), (cx - 2 * k, cy - 20), (cx - 2 * k, cy - 8), (cx - 22 * k, cy - 8), (cx - 22 * k, cy + 8), (cx - 2 * k, cy + 8), (cx - 2 * k, cy + 20)], fill=band)
    box = (18 + (ax if arrow == 'l' else 0), 8, w - 18 - (ax if arrow == 'r' else 0), h - 26)
    ft, pos = fit(d, txt, 'oswald-600', box, 74)
    d.text(pos, txt, font=ft, fill=fg)
    return aged(im, seed)


def number(txt, seed):
    im = Image.new('RGBA', (160, 160), (214, 210, 192, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 159, 159], outline=(80, 78, 70), width=4)
    d.rectangle([0, 134, 160, 160], fill=(48, 84, 66))
    ft, pos = fit(d, txt, 'oswald-600', (14, 8, 146, 128), 120)
    d.text(pos, txt, font=ft, fill=(38, 52, 44))
    return aged(im, seed)


def exit_sign():
    im = Image.new('RGBA', (384, 128), (14, 92, 52, 255))
    d = ImageDraw.Draw(im)
    ft, pos = fit(d, 'SAÍDA', 'oswald-600', (20, 6, 270, 122), 108)
    d.text(pos, 'SAÍDA', font=ft, fill=(222, 255, 232))
    d.polygon([(350, 64), (312, 30), (312, 52), (284, 52), (284, 76), (312, 76), (312, 98)], fill=(222, 255, 232))
    return aged(im, 5, .15, .15)


def logo():
    im = Image.new('RGBA', (1024, 200), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ft, pos = fit(d, 'HOSPITAL SANTA HELENA', 'cormorant-garamond-500', (120, 0, 1016, 128), 120)
    d.text(pos, 'HOSPITAL SANTA HELENA', font=ft, fill=(196, 176, 122, 255), stroke_width=1, stroke_fill=(196, 176, 122, 255))
    ft, pos = fit(d, 'CASA DE REPOUSO E CIRURGIA  ·  FUNDADO EM 1931', 'barlow-condensed-500', (130, 130, 1006, 176), 40)
    d.text(pos, 'CASA DE REPOUSO E CIRURGIA  ·  FUNDADO EM 1931', font=ft, fill=(176, 158, 112, 255))
    d.rectangle([48, 24, 72, 168], fill=(196, 176, 122, 255))
    d.rectangle([14, 66, 106, 90], fill=(196, 176, 122, 255))
    a = aged(im, 9, .4, .25)
    a[..., 3] *= smooth(.95, .91, crop(nz(14, 11, 7, .62), 200, 1024))
    return a


def silencio():
    W, H = 768, 1024
    im = Image.new('RGBA', (W, H), (205, 196, 168, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([28, 28, W - 28, 800], fill=(96, 128, 116))
    sk, sh, hair, ink = (214, 178, 150), (178, 138, 112), (44, 32, 28), (40, 34, 32)
    d.polygon([(170, 800), (230, 660), (538, 660), (600, 800)], fill=(226, 224, 214))
    d.polygon([(330, 600), (438, 600), (462, 720), (384, 770), (306, 720)], fill=sh)
    d.ellipse([228, 200, 540, 620], fill=hair)
    d.ellipse([262, 236, 506, 626], fill=sk)
    d.polygon([(262, 400), (250, 300), (300, 230), (384, 262), (470, 230), (520, 300), (506, 400), (470, 312), (384, 300), (300, 312)], fill=hair)
    d.polygon([(236, 262), (268, 120), (500, 120), (532, 262), (384, 214)], fill=(236, 234, 226))
    d.rectangle([374, 142, 394, 200], fill=(150, 34, 30))
    d.rectangle([354, 161, 414, 181], fill=(150, 34, 30))
    for x in (322, 446):
        d.arc([x - 40, 352, x + 40, 400], 200, 340, fill=ink, width=7)
        d.ellipse([x - 26, 392, x + 26, 424], fill=(236, 230, 220))
        d.ellipse([x - 12, 394, x + 12, 420], fill=ink)
    d.polygon([(384, 410), (366, 490), (400, 494)], fill=sh)
    d.ellipse([344, 526, 424, 562], fill=(150, 62, 56))
    d.rounded_rectangle([370, 470, 402, 720], 16, fill=sk, outline=sh, width=3)
    d.rounded_rectangle([318, 640, 440, 800], 34, fill=sk, outline=sh, width=3)
    for k in range(3):
        d.line([(330, 676 + k * 34), (400, 672 + k * 34)], fill=sh, width=5)
    ft, pos = fit(d, 'SILÊNCIO', 'oswald-600', (40, 806, W - 40, 936), 170)
    d.text(pos, 'SILÊNCIO', font=ft, fill=(120, 28, 26))
    ft, pos = fit(d, 'ELES PRECISAM DESCANSAR', 'oswald-400', (60, 940, W - 60, 992), 60)
    d.text(pos, 'ELES PRECISAM DESCANSAR', font=ft, fill=ink)
    rng = np.random.default_rng(4)
    for x in (322, 446):     # olhos riscados
        for _ in range(26):
            a = rng.random() * np.pi
            r = rng.uniform(24, 54)
            d.line([(x + np.cos(a) * r, 406 + np.sin(a) * r * .7), (x - np.cos(a) * r, 406 - np.sin(a) * r * .7)], fill=(24, 18, 16), width=int(rng.integers(2, 6)))
    return aged(im.resize((384, 512), Image.LANCZOS), 21, .55, .5)


def eyechart():
    W, H = 768, 1024
    im = Image.new('RGBA', (W, H), (222, 218, 204, 255))
    d = ImageDraw.Draw(im)
    rows = ['E', 'L E', 'E S T Á', 'A T R Á S', 'D E  V O C Ê', 'N Ã O  P I S Q U E']
    y = 40
    for i, r in enumerate(rows):
        s = [250, 180, 128, 98, 76, 54][i]
        ft = font('oswald-600', s)
        bb = d.textbbox((0, 0), r, font=ft)
        d.text(((W - bb[2] - bb[0]) / 2, y - bb[1]), r, font=ft, fill=(26, 24, 22))
        y += bb[3] - bb[1] + 34
    return aged(im.resize((384, 512), Image.LANCZOS), 22, .5, .4)


def calendar():
    W, H = 768, 1024
    im = Image.new('RGBA', (W, H), (218, 210, 188, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 330], fill=(60, 78, 84))
    d.polygon([(0, 330), (160, 190), (280, 270), (430, 130), (600, 260), (768, 180), (768, 330)], fill=(34, 46, 50))
    d.ellipse([560, 40, 640, 120], fill=(226, 222, 200))
    ft, pos = fit(d, 'AGOSTO  1987', 'oswald-600', (40, 340, W - 40, 440), 90)
    d.text(pos, 'AGOSTO  1987', font=ft, fill=(120, 28, 26))
    wd = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
    ft = font('barlow-condensed-600', 54)
    cw = (W - 80) / 7
    for i, c in enumerate(wd):
        d.text((40 + i * cw + cw / 2, 474), c, font=ft, fill=(90, 80, 70), anchor='mm')
    ink = (24, 30, 80)
    for n in range(1, 32):      # 1/8/1987 foi sábado
        k = n + 5
        x, y = 40 + (k % 7) * cw + cw / 2, 548 + (k // 7) * 76
        d.text((x, y), str(n), font=ft, fill=(36, 32, 30) if k % 7 else (150, 34, 30), anchor='mm')
        if n < 14:
            d.line([(x - 26, y - 22), (x + 26, y + 22)], fill=ink, width=5)
            d.line([(x + 26, y - 22), (x - 26, y + 22)], fill=ink, width=5)
        if n == 14:
            for q in range(5):
                d.ellipse([x - 42 - q * 2, y - 36 - q, x + 42 + q, y + 36 + q * 2], outline=(150, 20, 20), width=4)
            tx, ty = x, y
    d.text((W - 26, 996), 'a última noite', font=font('nothing-you-could-do-400', 46), fill=(150, 20, 20), anchor='rs')
    return aged(im.resize((384, 512), Image.LANCZOS), 23, .5, .35)


def newspaper():
    W, H = 768, 1024
    im = Image.new('RGBA', (W, H), (206, 196, 168, 255))
    d = ImageDraw.Draw(im)
    ink = (36, 32, 28)
    ft, pos = fit(d, 'Diário da Serra', 'cormorant-garamond-500', (30, 14, W - 30, 120), 110)
    d.text(pos, 'Diário da Serra', font=ft, fill=ink)
    d.line([(30, 132), (W - 30, 132)], fill=ink, width=4)
    d.text((W / 2, 156), 'DOMINGO, 16 DE AGOSTO DE 1987', font=font('barlow-condensed-500', 28), fill=ink, anchor='mm')
    d.line([(30, 178), (W - 30, 178)], fill=ink, width=2)
    ft, pos = fit(d, 'HOSPITAL AMANHECE\nVAZIO', 'oswald-600', (30, 190, W - 30, 420), 120, 6)
    d.multiline_text(pos, 'HOSPITAL AMANHECE\nVAZIO', font=ft, fill=ink, align='center', spacing=6)
    d.rectangle([40, 440, 460, 720], fill=(110, 104, 92))
    d.polygon([(60, 700), (60, 560), (250, 500), (440, 560), (440, 700)], fill=(62, 58, 52))
    for i in range(6):
        for j in range(2):
            d.rectangle([90 + i * 56, 585 + j * 50, 118 + i * 56, 618 + j * 50], fill=(30, 28, 26))
    rng = np.random.default_rng(3)
    ft = font('barlow-condensed-400', 23)
    para = 'Quarenta e um pacientes e dezenove funcionários do Hospital Santa Helena desapareceram na madrugada de sexta para sábado. As camas estavam quentes. Os relógios, todos parados na mesma hora. A polícia não encontrou sinais de fuga. O diretor, Dr. Anselmo Varga, também não foi localizado. Moradores dizem ter visto uma figura muito alta nas janelas. O prédio foi lacrado por ordem da Justiça.'.split()
    def col(x0, x1, y0, y1, k):
        x, y = x0, y0
        while y < y1:
            w = para[k % len(para)] + ' '
            L = d.textlength(w, font=ft)
            if x + L > x1:
                x, y = x0, y + 27
                if y >= y1:
                    break
            d.text((x, y), w, font=ft, fill=ink)
            x += L
            k += 1
    col(480, W - 34, 444, 990, 0)
    col(40, 460, 740, 990, 24)
    return aged(im.resize((384, 512), Image.LANCZOS), 24, .55, .3)


def drawing(k):
    S = 512
    im = Image.new('RGBA', (S, S), (216, 208, 186, 255))
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(40 + k)

    def scrib(poly, col, n=80, w=4):
        xs, ys = [p[0] for p in poly], [p[1] for p in poly]
        m = Image.new('L', (S, S), 0)
        ImageDraw.Draw(m).polygon(poly, fill=255)
        l = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        ld = ImageDraw.Draw(l)
        for _ in range(n):
            y = rng.uniform(min(ys), max(ys))
            x = rng.uniform(min(xs), max(xs))
            a = rng.normal() * .35 + 1.1
            L = rng.uniform(20, 90)
            ld.line([(x - np.cos(a) * L, y - np.sin(a) * L), (x + np.cos(a) * L, y + np.sin(a) * L)], fill=col + (255,), width=w)
        im.paste(l, (0, 0), Image.fromarray((np.asarray(m) * (np.asarray(l)[..., 3] > 0)).astype(np.uint8)))
    blk, red, blu, yel = (22, 20, 22), (164, 34, 30), (40, 60, 130), (206, 168, 40)
    if k == 0:      # quarto com figura alta no canto
        d.line([(20, 400), (492, 400)], fill=(90, 70, 50), width=5)
        d.rectangle([60, 330, 270, 390], outline=blu, width=6)
        d.line([(60, 300), (60, 420)], fill=blu, width=6)
        d.ellipse([78, 300, 116, 338], outline=blk, width=5)
        d.arc([84, 314, 110, 334], 200, 340, fill=blk, width=3)
        scrib([(360, 60), (430, 60), (446, 400), (420, 400), (398, 230), (376, 400), (350, 400)], blk, 200, 5)
        scrib([(352, 110), (300, 330), (316, 340), (372, 140)], blk, 60, 4)
        scrib([(436, 110), (486, 330), (470, 340), (420, 140)], blk, 60, 4)
        for x in (380, 410):
            d.ellipse([x - 9, 80, x + 9, 98], fill=(246, 244, 236))
        d.text((40, 440), 'ele nao dorme', font=font('reenie-beanie-400', 74), fill=blk)
    if k == 1:      # família e o alto
        for i, (x, h, c) in enumerate([(90, 170, blu), (170, 200, red), (240, 110, yel)]):
            d.ellipse([x - 22, 400 - h, x + 22, 444 - h], outline=blk, width=5)
            d.line([(x, 444 - h), (x, 380)], fill=c, width=9)
            d.line([(x - 30, 480 - h), (x + 30, 480 - h)], fill=c, width=6)
            d.line([(x, 380), (x - 18, 420)], fill=c, width=6)
            d.line([(x, 380), (x + 18, 420)], fill=c, width=6)
        scrib([(370, 40), (424, 40), (436, 420), (410, 420), (396, 220), (382, 420), (356, 420)], blk, 200, 5)
        scrib([(364, 90), (262, 200), (270, 216), (380, 120)], blk, 60, 4)
        for x in (384, 408):
            d.ellipse([x - 8, 62, x + 8, 78], fill=(246, 244, 236))
        d.text((60, 436), 'papai  mamae  eu  ele', font=font('reenie-beanie-400', 50), fill=blk)
    if k == 2:      # olho enorme
        scrib([(20, 20), (492, 20), (492, 492), (20, 492)], blk, 520, 7)
        d.ellipse([120, 180, 392, 330], fill=(236, 232, 220))
        d.ellipse([222, 222, 290, 290], outline=blk, width=5)
        d.text((120, 400), 'clara', font=font('reenie-beanie-400', 80), fill=(230, 226, 212))
    return aged(im.resize((256, 256), Image.LANCZOS), 50 + k, .45, .1)


def sheet(k):
    W, H = 512, 660
    im = Image.new('RGBA', (W, H), (212, 204, 182, 255))
    d = ImageDraw.Draw(im)
    ink = (44, 40, 38)
    d.text((W / 2, 34), 'HOSPITAL SANTA HELENA', font=font('oswald-600', 30), fill=ink, anchor='mm')
    d.text((W / 2, 66), ['PRONTUÁRIO DO PACIENTE', 'FOLHA DE EVOLUÇÃO', 'TERMO DE CONSENTIMENTO'][k], font=font('barlow-condensed-600', 26), fill=ink, anchor='mm')
    d.line([(24, 86), (W - 24, 86)], fill=ink, width=2)
    rng = np.random.default_rng(60 + k)
    hw = font('homemade-apple-400', 18)
    frases = ['Paciente refere insônia há 11 dias', 'pupilas dilatadas, sem piscar', 'não responde ao sedativo', 'diz que alguém o observa', 'do canto do quarto', 'aumentar dose — A.V.', 'recusa apagar a luz', 'horas acordado: 264', 'NÃO DEIXAR SOZINHO', 'transferir para a cela', 'reflexo ausente (?)', 'grita às 03:17']
    y = 104
    i = k * 4
    while y < H - 60:
        d.line([(28, y + 26), (W - 28, y + 26)], fill=(150, 142, 124), width=1)
        if rng.random() < .8:
            d.text((34 + rng.uniform(0, 14), y - 8), frases[i % 12], font=hw, fill=(30, 34, 80) if k != 1 else (40, 36, 34))
            i += 1
        y += 34
    return aged(im.resize((256, 330), Image.LANCZOS), 70 + k, .5, .12)


def photo(k):
    W, H = 512, 384
    h, w = H, W
    X, Y = grid_xy(h, w)
    base = .42 + .22 * smooth(300, 40, np.hypot(X - 256, Y - 170))
    im = Image.fromarray((np.clip(base, 0, 1) * 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 270, W, H], fill=84)
    rng = np.random.default_rng(80 + k)
    n = 7 if k == 0 else 3
    for i in range(n):
        x = 70 + i * (372 / (n - 1))
        y = 150 + rng.uniform(-14, 14)
        d.ellipse([x - 19, y - 24, x + 19, y + 24], fill=178)
        d.polygon([(x - 38, y + 40), (x + 38, y + 40), (x + 46, 330), (x - 46, 330)], fill=212 if i % 3 else 60)
        d.chord([x - 21, y - 28, x + 21, y + 12], 180, 360, fill=40)
        for q in (-7, 7):
            d.ellipse([x + q - 2, y - 2, x + q + 2, y + 2], fill=30)
    # figura alta ao fundo
    x = 420 if k == 0 else 256
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    d = ImageDraw.Draw(im)
    g = Image.new('L', (W, H), 0)
    gd = ImageDraw.Draw(g)
    gd.ellipse([x - 13, 26, x + 13, 68], fill=255)
    gd.polygon([(x - 24, 74), (x + 24, 74), (x + 15, 250), (x - 15, 250)], fill=255)
    gd.line([(x - 22, 78), (x - 36, 250)], fill=255, width=9)
    gd.line([(x + 22, 78), (x + 36, 250)], fill=255, width=9)
    g = g.filter(ImageFilter.GaussianBlur(2.5))
    im = Image.composite(Image.new('L', (W, H), 20), im, g)
    d = ImageDraw.Draw(im)
    for q in (-5, 5):
        d.ellipse([x + q - 2.4, 42, x + q + 2.4, 47], fill=250)
    if k == 0:
        for i in range(n):
            if i in (1, 3, 5):
                xx = 70 + i * 62
                for _ in range(16):
                    a = rng.random() * 3.14
                    d.line([(xx + np.cos(a) * 24, 152 + np.sin(a) * 26), (xx - np.cos(a) * 24, 152 - np.sin(a) * 26)], fill=236, width=2)
    a = pimg(im)
    a = a + (crop(nz(200, 90 + k, 2), h, w) - .5) * .16
    c = np.stack([a * .98 + .03, a * .90 + .02, a * .74], -1)
    f = Image.fromarray((np.clip(np.dstack([c, np.ones_like(a)]), 0, 1) * 255).astype(np.uint8))
    out = Image.new('RGBA', (W + 40, H + 40), (214, 208, 190, 255))
    out.paste(f, (20, 20))
    return aged(out.resize((276, 212), Image.LANCZOS), 95 + k, .4, .2)


def clockface():
    S = 512
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([6, 6, 506, 506], fill=(216, 210, 190, 255), outline=(40, 38, 34, 255), width=16)
    for i in range(60):
        a = i / 60 * 2 * np.pi
        r0 = 206 if i % 5 else 192
        d.line([(256 + np.sin(a) * r0, 256 - np.cos(a) * r0), (256 + np.sin(a) * 224, 256 - np.cos(a) * 224)], fill=(34, 32, 30, 255), width=3 if i % 5 else 8)
    ft = font('oswald-400', 50)
    for i in range(1, 13):
        a = i / 12 * 2 * np.pi
        d.text((256 + np.sin(a) * 158, 256 - np.cos(a) * 158), str(i), font=ft, fill=(34, 32, 30, 255), anchor='mm')
    d.text((256, 340), 'SANTA HELENA', font=font('barlow-condensed-500', 24), fill=(70, 66, 58, 255), anchor='mm')
    a = (3 + 17 / 60) / 12 * 2 * np.pi          # 3:17
    d.line([(256 - np.sin(a) * 24, 256 + np.cos(a) * 24), (256 + np.sin(a) * 108, 256 - np.cos(a) * 108)], fill=(24, 22, 20, 255), width=17)
    a = 17 / 60 * 2 * np.pi
    d.line([(256 - np.sin(a) * 34, 256 + np.cos(a) * 34), (256 + np.sin(a) * 176, 256 - np.cos(a) * 176)], fill=(24, 22, 20, 255), width=11)
    d.ellipse([240, 240, 272, 272], fill=(24, 22, 20, 255))
    return aged(im.resize((256, 256), Image.LANCZOS), 99, .5, .2)


def warn(txt, seed, sub=None, bg=(176, 40, 32)):
    im = Image.new('RGBA', (512, 224), (214, 208, 190, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 512, 128], fill=bg)
    ft, pos = fit(d, txt, 'oswald-600', (18, 8, 494, 118), 96)
    d.text(pos, txt, font=ft, fill=(232, 226, 208))
    if sub:
        ft, pos = fit(d, sub, 'barlow-condensed-600', (18, 134, 494, 216), 44, 2)
        d.multiline_text(pos, sub, font=ft, fill=(40, 36, 32), align='center', spacing=2)
    d.rectangle([0, 0, 511, 223], outline=(60, 54, 48), width=4)
    return aged(im.resize((384, 168), Image.LANCZOS), seed, .4, .7)


def volts():
    im = Image.new('RGBA', (384, 384), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(192, 16), (374, 350), (10, 350)], fill=(206, 164, 30, 255), outline=(26, 24, 20, 255), width=14)
    d.polygon([(206, 96), (140, 226), (188, 226), (164, 322), (250, 190), (200, 190), (232, 96)], fill=(26, 24, 20, 255))
    return aged(im.resize((192, 192), Image.LANCZOS), 101, .4, .7)


def books(seed):
    W, H = 1024, 256
    im = Image.new('RGBA', (W, H), (12, 10, 9, 255))
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(seed)
    x = 0
    while x < W:
        w = int(rng.uniform(22, 60))
        h = int(H * rng.uniform(.72, .98))
        c = np.array([[70, 26, 24], [30, 46, 40], [34, 38, 58], [84, 66, 40], [46, 40, 36], [96, 90, 74]][rng.integers(6)]) * rng.uniform(.7, 1.2)
        d.rectangle([x, H - h, x + w - 2, H], fill=tuple(c.astype(int)) + (255,))
        d.line([(x + 1, H - h), (x + 1, H)], fill=tuple((c * 1.5).clip(0, 255).astype(int)) + (255,), width=2)
        g = tuple((np.array([150, 126, 74]) * rng.uniform(.6, 1.1)).astype(int)) + (255,)
        for q in (.12, .18, .82):
            if rng.random() < .7:
                d.rectangle([x + 3, H - h + h * q, x + w - 5, H - h + h * q + 4], fill=g)
        if w > 32:
            t = Image.new('RGBA', (int(h * .5), w), (0, 0, 0, 0))
            ImageDraw.Draw(t).text((4, 4), rng.choice(['ANATOMIA', 'VIGÍLIA', 'CLÍNICA', 'NEUROLOGIA', 'SONO', 'CIRURGIA', 'REGISTROS', 'ÓBITOS 1986', 'ÓBITOS 1987']), font=font('oswald-400', int(w * .5)), fill=g)
            t = t.rotate(90, expand=True)
            im.paste(t, (x + 2, int(H - h * .78)), t)
        x += w
    return aged(im, seed, .35, .3)


def board():
    W, H = 1024, 512
    im = Image.new('RGBA', (W, H), (30, 44, 38, 255))
    d = ImageDraw.Draw(im)
    ch = (206, 208, 196, 255)
    f = font('reenie-beanie-400', 50)
    d.text((40, 20), 'PROJETO VIGÍLIA', font=font('reenie-beanie-400', 92), fill=ch)
    for i, t in enumerate(['S-01  9 dias   óbito', 'S-02  13 dias  óbito', 'S-03  19 dias  sem reflexo', 'S-04  22 dias  óbito', 'S-05  26 dias  "ele chegou"', 'S-06  29 dias  desapareceu', 'S-07  31 dias  ESTÁVEL']):
        d.text((40, 122 + i * 52), t, font=f, fill=ch if i != 6 else (236, 196, 120, 255))
    d.line([(34, 172 + 6 * 52), (470, 176 + 6 * 52)], fill=(236, 196, 120, 255), width=4)
    d.ellipse([640, 60, 900, 210], outline=ch, width=5)
    d.ellipse([735, 100, 805, 170], outline=ch, width=5)
    for i in range(9):
        a = np.pi * (1.1 + i * .1)
        d.line([(770 + np.cos(a) * 132, 135 + np.sin(a) * 78), (770 + np.cos(a) * 172, 135 + np.sin(a) * 108)], fill=ch, width=4)
    d.text((640, 236), 'ele só existe', font=font('reenie-beanie-400', 66), fill=ch)
    d.text((640, 300), 'enquanto alguém', font=font('reenie-beanie-400', 66), fill=ch)
    d.text((640, 364), 'está ACORDADO', font=font('reenie-beanie-400', 68), fill=ch)
    d.line([(640, 446), (960, 438)], fill=ch, width=5)
    a = aged(im, 120, .2, .1)
    n = crop(nz(5, 121, 6), H, W)
    a[..., :3] += (smooth(.5, 1, n) * .09)[..., None]
    return a


def xray():
    """radiografia do Observador: densidade integrada de ossos (cápsulas ocas)"""
    W, H = 768, 1152
    X, Y = grid_xy(H, W)
    X, Y = (X - W / 2) / 384, Y / 384
    dens = np.zeros((H, W), F)

    def seg(ax, ay, bx, by, r0, r1, k=1., hollow=.72):
        nonlocal dens
        dx, dy = bx - ax, by - ay
        t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1)
        D = np.hypot(X - ax - t * dx, Y - ay - t * dy)
        r = r0 + (r1 - r0) * t
        th = np.sqrt(np.maximum(r * r - D * D, 0)) - .8 * np.sqrt(np.maximum((r * hollow) ** 2 - D * D, 0))
        dens += th * k

    def bone(ax, ay, bx, by, r, k=1.):
        seg(ax, ay, bx, by, r, r, k)
        seg(ax, ay, ax + (bx - ax) * .06, ay + (by - ay) * .06, r * 1.9, r * 1.2, k * .8, .6)
        seg(bx, by, bx + (ax - bx) * .06, by + (ay - by) * .06, r * 1.8, r * 1.2, k * .8, .6)
    # crânio alongado
    e = np.hypot(X / .20, (Y - .36) / .29)
    dens += np.sqrt(np.maximum(1 - e ** 2, 0)) * .16 - np.sqrt(np.maximum(1 - (e / .88) ** 2, 0)) * .115
    for s in (-1, 1):
        o = np.hypot((X - s * .085) / .062, (Y - .40) / .07)
        dens -= smooth(1.1, .6, o) * .05
        dens += np.exp(-((o - 1) / .16) ** 2) * .035
    dens -= smooth(1.1, .5, np.hypot(X / .03, (Y - .53) / .05)) * .035
    seg(-.10, .62, 0, .72, .035, .035, .9)
    seg(.10, .62, 0, .72, .035, .035, .9)
    for i in range(-5, 6):
        seg(i * .017, .595, i * .017, .635, .0075, .006, 2.2, .2)
        seg(i * .016, .645, i * .016, .68, .0075, .006, 2.2, .2)
    for i in range(34):     # coluna
        y = .74 + i * .066
        x = np.sin(i * .16) * .035
        seg(x - .035, y, x + .035, y, .024, .024, 1.1, .5)
        seg(x - .075, y + .008, x + .075, y + .008, .008, .008, .8, .3)
    for s in (-1, 1):
        bone(s * .03, .86, s * .37, .82, .020)
        for i in range(11):   # costelas
            y0 = .94 + i * .088
            w = .26 + .07 * np.sin(i / 10 * np.pi) - .02 * (i > 8)
            pts = [(s * (.03 + w * np.sin(t * np.pi * .5)), y0 + .16 * t * t + .02 * np.sin(t * 3)) for t in np.linspace(0, 1, 9)]
            for a, b in zip(pts, pts[1:]):
                seg(*a, *b, .0125, .0125, .85, .5)
            pts = [(s * (.03 + w * np.cos(t * np.pi * .5)), y0 + .16 + .10 * t) for t in np.linspace(0, .75, 7)]
            for a, b in zip(pts, pts[1:]):
                seg(*a, *b, .010, .009, .45, .5)
        seg(s * .37, .82, s * .27, 1.10, .055, .02, .35, .8)
        bone(s * .41, .86, s * .56, 1.72, .026)
        bone(s * .565, 1.74, s * .50, 2.56, .018)
        bone(s * .60, 1.74, s * .55, 2.56, .015)
        for f in range(4):
            x0 = s * (.47 + f * .032)
            for a, b in [(2.62, 2.74), (2.755, 2.86), (2.87, 2.95)]:
                seg(x0 + s * (a - 2.62) * (f - 1.5) * .08, a, x0 + s * (b - 2.62) * (f - 1.5) * .08, b, .0095, .008, 1.1, .4)
        seg(s * .05, 2.86, s * .24, 2.62, .07, .05, .4, .85)
        bone(s * .17, 2.80, s * .20, 3.2, .034)
    body = np.zeros((H, W), F)
    body += smooth(.33, .24, np.abs(X) - .06 * np.sin(Y * 3)) * smooth(.75, .95, Y) * .035
    body += smooth(1.15, .9, np.hypot(X / .22, (Y - .38) / .34)) * .03
    n = crop(nz(5, 131, 5), H, W)
    v = 1 - np.exp(-(dens * 11 + body * (1 + n)))
    v = ndi.gaussian_filter(v, 1.3)
    v = v * (.86 + .14 * n) + (np.random.default_rng(1).random((H, W)) - .5) * .035
    c = np.stack([v * .82 + .010, v * .94 + .018, v * 1.02 + .035], -1)
    im = np.dstack([np.clip(c, 0, 1), np.ones((H, W), F)]).astype(F)
    # código no rodapé: hora em que tudo parou não aparece aqui
    P = Image.fromarray((im * 255).astype(np.uint8))
    d = ImageDraw.Draw(P)
    d.text((24, 1100), 'PACIENTE: ???', font=font('barlow-condensed-600', 34), fill=(214, 232, 240, 255))
    d.text((744, 1100), 'ALTURA: 2,71 m', font=font('barlow-condensed-600', 34), fill=(214, 232, 240, 255), anchor='ra')
    return pimg(P)


def tag(txt, seed):
    im = Image.new('RGBA', (256, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(36, 4), (252, 4), (252, 124), (36, 124), (4, 92), (4, 36)], fill=(196, 176, 134, 255), outline=(90, 76, 52, 255))
    d.ellipse([20, 52, 44, 76], fill=(60, 50, 40, 255))
    ft, pos = fit(d, txt, 'special-elite-400', (54, 14, 244, 114), 86)
    d.text(pos, txt, font=ft, fill=(40, 34, 30))
    return aged(im, seed, .3, .1)


def label(txt, sub, seed, col=(40, 90, 70)):
    im = Image.new('RGBA', (256, 128), (218, 212, 196, 255))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 256, 30], fill=col)
    ft, pos = fit(d, txt, 'oswald-600', (8, 34, 248, 90), 54)
    d.text(pos, txt, font=ft, fill=(36, 32, 30))
    ft, pos = fit(d, sub, 'barlow-condensed-500', (8, 92, 248, 122), 26)
    d.text(pos, sub, font=ft, fill=(70, 64, 58))
    return aged(im, seed, .35, .2)


def keypad():
    W, H = 256, 340
    im = Image.new('RGBA', (W, H), (58, 60, 58, 255))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([6, 6, W - 6, H - 6], 14, fill=(74, 76, 72), outline=(24, 24, 24), width=4)
    d.rectangle([24, 22, W - 24, 76], fill=(10, 16, 12), outline=(20, 20, 20), width=3)
    ft = font('barlow-condensed-600', 40)
    for i, t in enumerate('123456789*0#'):
        x, y = 30 + (i % 3) * 68, 92 + (i // 3) * 60
        d.rounded_rectangle([x, y, x + 60, y + 50], 8, fill=(196, 192, 178), outline=(30, 30, 30), width=3)
        d.text((x + 30, y + 25), t, font=ft, fill=(30, 30, 30), anchor='mm')
    return aged(im, 140, .35, .4)


def gauge():
    S = 256
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([2, 2, 254, 254], fill=(216, 210, 192, 255), outline=(50, 48, 44, 255), width=12)
    for i in range(11):
        a = np.deg2rad(-135 + i * 27)
        d.line([(128 + np.sin(a) * 84, 128 - np.cos(a) * 84), (128 + np.sin(a) * 104, 128 - np.cos(a) * 104)], fill=(150, 30, 26, 255) if i > 7 else (30, 28, 26, 255), width=6)
    d.text((128, 184), 'kgf/cm²', font=font('barlow-condensed-500', 24), fill=(40, 38, 34, 255), anchor='mm')
    return aged(im, 141, .4, .2)


def rug():
    W, H = 256, 512
    im = Image.new('RGBA', (W, H), (74, 26, 24, 255))
    d = ImageDraw.Draw(im)
    for k, c in [(10, (150, 120, 70)), (20, (74, 26, 24)), (28, (36, 34, 48)), (44, (150, 120, 70)), (50, (92, 34, 30))]:
        d.rectangle([k, k, W - k, H - k], fill=c + (255,))
    for y in range(80, H - 60, 88):
        d.polygon([(W / 2, y), (W / 2 + 52, y + 44), (W / 2, y + 88), (W / 2 - 52, y + 44)], outline=(160, 130, 80), width=5)
        d.ellipse([W / 2 - 14, y + 30, W / 2 + 14, y + 58], fill=(36, 34, 48, 255))
    return aged(im, 142, .5, .0)


def maxrects(sizes, S, P=4):
    """empacota (chave,w,h) num quadrado S; devolve posições ou None"""
    free = [(0, 0, S, S)]
    pos = {}
    for k, w, h in sorted(sizes, key=lambda t: -max(t[1], t[2]) * 10000 - min(t[1], t[2])):
        w, h = w + P, h + P
        best = None
        for x, y, fw, fh in free:
            if w <= fw and h <= fh:
                sc = (min(fw - w, fh - h), max(fw - w, fh - h), y)
                if best is None or sc < best[0]:
                    best = (sc, x, y)
        if best is None:
            return None
        _, X, Y = best
        pos[k] = (X, Y)
        nf = []
        for x, y, fw, fh in free:
            if X >= x + fw or X + w <= x or Y >= y + fh or Y + h <= y:
                nf.append((x, y, fw, fh))
                continue
            if X > x: nf.append((x, y, X - x, fh))
            if X + w < x + fw: nf.append((X + w, y, x + fw - X - w, fh))
            if Y > y: nf.append((x, y, fw, Y - y))
            if Y + h < y + fh: nf.append((x, Y + h, fw, y + fh - Y - h))
        free = [r for i, r in enumerate(nf) if not any(j != i and r[0] >= q[0] and r[1] >= q[1] and r[0] + r[2] <= q[0] + q[2] and r[1] + r[3] <= q[1] + q[3] and (r != q or j < i) for j, q in enumerate(nf))]
    return pos


def pack(items, size, name):
    sc = 1.
    while True:
        dims = [(k, int(a.shape[1] * sc), int(a.shape[0] * sc)) for k, a in items.items()]
        pos = maxrects(dims, size)
        if pos:
            break
        sc *= .97
    canvas = np.zeros((size, size, 4), F)
    rects = {}
    for k, w, h in dims:
        a = items[k]
        if sc < 1:
            pm = a.copy()
            pm[..., :3] *= pm[..., 3:]
            pm = np.stack([np.asarray(Image.fromarray(pm[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)], -1)
            a = np.dstack([pm[..., :3] / np.maximum(pm[..., 3:], 1e-3), pm[..., 3]])
        x0, y0 = pos[k]
        canvas[y0:y0 + h, x0:x0 + w] = np.clip(a, 0, 1)
        rects[k] = [x0, y0, w, h]
    print(name, 'escala', round(sc, 3))
    # sangra a cor para fora do alfa (evita borda escura)
    al = canvas[..., 3]
    idx = ndi.distance_transform_edt(al < .02, return_distances=False, return_indices=True)
    rgb = canvas[..., :3][idx[0], idx[1]]
    out = np.dstack([rgb, al])
    im = Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8))
    im.save(f'{OUT}/{name}.webp', quality=84, alpha_quality=90, method=5, exact=True)
    im.resize((size // 2, size // 2), Image.LANCZOS).save(f'{OUT}/{name}_s.webp', quality=82, alpha_quality=88, method=5, exact=True)
    return im, rects


def dec0():
    return {
        'splat1': splat(448, 448, 1), 'splat2': splat(448, 448, 2, 120, .15), 'splat3': splat(320, 320, 3, 60, .13),
        'wsplat1': splat(512, 512, 4, 130, .14, True), 'wsplat2': splat(512, 384, 5, 70, .12, True),
        'pool1': pool(512, 512, 6), 'pool2': pool(384, 512, 7), 'drag': drag(224, 1024, 8),
        'hand1': hand(256, 256, 9), 'hand2': hand(256, 256, 10, 0, True), 'handsmear': hand(512, 256, 11, .75),
        'leak1': leak(512, 256, 12), 'leak2': leak(512, 256, 13, (.12, .11, .075)), 'mold': mold(448, 448, 14),
        'crack1': crackd(448, 448, 15), 'crack2': crackd(256, 512, 16), 'puddle': puddle(448, 448, 17),
        'claws': claws(192, 448, 18), 'tally': tally(224, 448, 19), 'foot': footprints(224, 128, 20),
        't_durma': text_blood('NÃO DURMA', 192, 704, 21), 't_observa': text_blood('ELE OBSERVA', 192, 704, 22),
        't_pisca': text_blood('ELE NÃO PISCA', 176, 704, 23), 't_olhe': text_blood('NÃO OLHE', 176, 512, 24),
        't_canto': text_blood('ele está no canto', 128, 640, 25, 'reenie-beanie-400', False, (.07, .06, .055)),
        't_sete': text_blood('07', 192, 256, 26), 't_acordada': text_blood('ainda estou acordada', 112, 640, 27, 'reenie-beanie-400', False, (.09, .07, .06)),
        't_quem': text_blood('quem dorme, volta', 112, 576, 28, 'reenie-beanie-400', False, (.13, .02, .02)),
        's_lua': symbol('lua', '1', 31), 's_cruz': symbol('cruz', '4', 32), 's_relogio': symbol('relogio', '0', 33), 's_olho': symbol('olho', '8', 34),
    }


def dec1():
    P = lambda t, s, **k: plate(t, seed=s, **k)
    d1 = {
        'p_recepcao': P('RECEPÇÃO', 1), 'p_cirurgico': P('CENTRO CIRÚRGICO', 2), 'p_seguranca': P('SALA DE SEGURANÇA', 3),
        'p_arquivo': P('ARQUIVO', 4), 'p_diretoria': P('DIRETORIA', 5), 'p_farmacia': P('FARMÁCIA', 6), 'p_capela': P('CAPELA', 7),
        'p_banheiro': P('SANITÁRIO', 8), 'p_posto': P('POSTO DE ENFERMAGEM', 9), 'p_subsolo': P('SUBSOLO', 10), 'p_gerador': P('CASA DE MÁQUINAS', 11),
        'p_lavanderia': P('LAVANDERIA', 12), 'p_almox': P('ALMOXARIFADO', 13), 'p_necro': P('NECROTÉRIO', 14, band=(60, 60, 64)), 'p_camara': P('CÂMARA FRIA', 15, band=(60, 60, 64)),
        'p_ester': P('ESTERILIZAÇÃO', 16), 'p_ala': P('ALA B · INTERNAÇÃO', 17), 'p_lab': P('SETOR V', 18, band=(110, 30, 28)),
        'p_dir_rec': P('RECEPÇÃO', 19, arrow='l'), 'p_dir_cc': P('CENTRO CIRÚRGICO', 20, arrow='r'),
        'n05': number('05', 1), 'n06': number('06', 2), 'n07': number('07', 3), 'n08': number('08', 4),
        'exit': exit_sign(), 'logo': logo(), 'silencio': silencio(), 'eyechart': eyechart(), 'calendar': calendar(), 'news': newspaper(),
        'draw0': drawing(0), 'draw1': drawing(1), 'draw2': drawing(2), 'sheet0': sheet(0), 'sheet1': sheet(1), 'sheet2': sheet(2),
        'photo0': photo(0), 'photo1': photo(1), 'clock': clockface(),
        'w_restrito': warn('ACESSO RESTRITO', 110, 'SOMENTE PESSOAL AUTORIZADO'), 'w_volts': volts(), 'w_bio': warn('RISCO BIOLÓGICO', 111, 'NÃO ENTRE SEM PROTEÇÃO', (168, 118, 24)),
        'books1': books(5), 'books2': books(6), 'board': board(), 'xray': xray(),
        'tag07': tag('S-07', 1), 'tag03': tag('S-03', 2), 'tagx': tag('N.I.', 3), 'l_morfeu': label('MORFEU', 'uso restrito · Setor V', 4), 'l_vig': label('VIGÍLIA-9', 'não exceder 2 ml', 5, (120, 34, 30)), 'l_alcool': label('ÁLCOOL 70%', '1000 ml', 6),
        'keypad': keypad(), 'gauge': gauge(), 'rug': rug(),
    }
    if os.path.exists(os.path.join(HERE, 'plan.png')):
        d1['plan'] = aged(Image.open(os.path.join(HERE, 'plan.png')).convert('RGBA').resize((640, 448), Image.LANCZOS), 150, .3, .15)
    return d1


if __name__ == '__main__':
    which, prev = sys.argv[1], sys.argv[2]
    size = {'dec0': 2048, 'dec1': 2560}[which]
    im, r = pack({'dec0': dec0, 'dec1': dec1}[which](), size, which)
    json.dump({'size': size, 'r': r}, open(os.path.join(HERE, which + '.json'), 'w'))
    bg = Image.new('RGBA', im.size, (150, 150, 140, 255))
    bg.alpha_composite(im)
    bg.convert('RGB').resize((1280, 1280), Image.LANCZOS).save(prev)
