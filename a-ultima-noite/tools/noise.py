"""Biblioteca de ruído/padrões procedurais que repetem sem emenda (numpy)."""
import numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageDraw

F = np.float32


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a + 1e-9), 0, 1)
    return (t * t * (3 - 2 * t)).astype(F)


def nrm(x):
    lo, hi = np.percentile(x, 0.3), np.percentile(x, 99.7)
    return np.clip((x - lo) / (hi - lo + 1e-9), 0, 1).astype(F)


def perlin(N, fx, fy, seed):
    rng = np.random.default_rng(seed)
    a = rng.random((fy, fx)) * 2 * np.pi
    gx, gy = np.cos(a).astype(F), np.sin(a).astype(F)
    x = (np.arange(N, dtype=F) + .5) / N * fx
    y = (np.arange(N, dtype=F) + .5) / N * fy
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    xf, yf = (x - xi)[None, :], (y - yi)[:, None]
    x0, y0, x1, y1 = xi % fx, yi % fy, (xi + 1) % fx, (yi + 1) % fy
    q = lambda t: t * t * t * (t * (t * 6 - 15) + 10)
    u, v = q(xf), q(yf)
    g = lambda Y, X, dx, dy: gx[np.ix_(Y, X)] * dx + gy[np.ix_(Y, X)] * dy
    n00, n10 = g(y0, x0, xf, yf), g(y0, x1, xf - 1, yf)
    n01, n11 = g(y1, x0, xf, yf - 1), g(y1, x1, xf - 1, yf - 1)
    a = n00 + u * (n10 - n00)
    b = n01 + u * (n11 - n01)
    return (a + v * (b - a)).astype(F)


def fbm(N, f, seed, oct=5, gain=.5, fy=None, ridge=False):
    fy = fy or f
    s, amp, tot = np.zeros((N, N), F), 1., 0.
    fx = f
    for i in range(oct):
        if fx > N // 2 or fy > N // 2:
            break
        n = perlin(N, int(fx), int(fy), seed * 131 + i * 17)
        if ridge:
            n = 1 - np.abs(n) * 2
        s += amp * n
        tot += amp
        amp *= gain
        fx *= 2
        fy *= 2
    return s / tot


def f01(N, f, seed, oct=5, gain=.5, fy=None):
    """fbm normalizado em 0..1"""
    return nrm(fbm(N, f, seed, oct, gain, fy))


def worley(N, c, seed, jitter=.9, cy=None):
    cy = cy or c
    rng = np.random.default_rng(seed)
    jx, jy = (rng.random((cy, c)) * jitter).astype(F), (rng.random((cy, c)) * jitter).astype(F)
    rid = rng.random((cy, c)).astype(F)
    x = (np.arange(N, dtype=F) + .5) / N * c
    y = (np.arange(N, dtype=F) + .5) / N * cy
    X, Y = np.meshgrid(x, y)
    xi, yi = np.floor(X).astype(int), np.floor(Y).astype(int)
    f1 = np.full((N, N), 9., F)
    f2 = np.full((N, N), 9., F)
    ident = np.zeros((N, N), F)
    asp = c / cy
    for oy in (-1, 0, 1):
        for ox in (-1, 0, 1):
            cx_, cy_ = xi + ox, yi + oy
            wx, wy = cx_ % c, cy_ % cy
            dx = cx_ + jx[wy, wx] - X
            dy = (cy_ + jy[wy, wx] - Y)
            d = np.sqrt(dx * dx + dy * dy)
            near = d < f1
            f2 = np.where(near, f1, np.minimum(f2, d))
            ident = np.where(near, rid[wy, wx], ident)
            f1 = np.where(near, d, f1)
    return f1.astype(F), f2.astype(F), ident


def warp(img, dx, dy):
    """desloca (em pixels) com repetição"""
    N = img.shape[0]
    Y, X = np.meshgrid(np.arange(N, dtype=F), np.arange(N, dtype=F), indexing='ij')
    return ndi.map_coordinates(img, [Y + dy, X + dx], order=1, mode='grid-wrap').astype(F)


def blur(x, s):
    if x.ndim == 3:
        return np.stack([ndi.gaussian_filter(x[..., i], s, mode='wrap') for i in range(x.shape[2])], -1)
    return ndi.gaussian_filter(x, s, mode='wrap')


def blur2(x, sy, sx):
    return ndi.gaussian_filter(x, (sy, sx), mode='wrap')


def cracks(N, cells, seed, width=.02, warp_px=30):
    f1, f2, _ = worley(N, cells, seed, 1.)
    e = f2 - f1
    e = warp(e, fbm(N, 6, seed + 1, 5) * warp_px, fbm(N, 6, seed + 2, 5) * warp_px)
    w = width * (.4 + 1.2 * f01(N, 4, seed + 3, 3))
    return np.clip(1 - e / w, 0, 1).astype(F)


def drips(N, seed, n=60, lmin=.1, lmax=.7, w=(1.5, 6), top=None):
    """escorridos verticais: máscara 0..1"""
    rng = np.random.default_rng(seed)
    out = np.zeros((N, N), F)
    X = np.arange(N, dtype=F)
    wob = fbm(N, 5, seed + 9, 4) * 14
    for _ in range(n):
        x0, y0 = rng.random() * N, (rng.random() if top is None else top) * N
        L, W = rng.uniform(lmin, lmax) * N, rng.uniform(*w)
        a = rng.uniform(.3, 1)
        yy = np.arange(int(L))
        fade = (1 - yy / L) ** .7 * np.minimum(1, yy / 6)
        ys = (int(y0) + yy) % N
        d = (X[None, :] - x0 + N / 2) % N - N / 2
        prof = np.exp(-(d / (W * (1 - .4 * (yy / L)[:, None]))) ** 2)
        out[ys] = np.maximum(out[ys], (prof * fade[:, None] * a).astype(F))
    return warp(out, wob, 0 * wob)


def scratches(N, seed, n=120, lmin=20, lmax=200, ang=None, spread=.4, wmax=1, curve=0):
    rng = np.random.default_rng(seed)
    im = Image.new('L', (N, N), 0)
    d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y = rng.random(2) * N
        L = rng.uniform(lmin, lmax)
        a = rng.random() * np.pi * 2 if ang is None else ang + rng.normal() * spread
        c = rng.normal() * curve
        pts = []
        for k in range(9):
            pts.append((x, y))
            x += np.cos(a) * L / 8
            y += np.sin(a) * L / 8
            a += c
        g = int(rng.uniform(60, 255))
        w = int(rng.integers(1, wmax + 1))
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                p = [(px + ox, py + oy) for px, py in pts]
                if max(q[0] for q in p) < 0 or min(q[0] for q in p) > N or max(q[1] for q in p) < 0 or min(q[1] for q in p) > N:
                    continue
                d.line(p, fill=g, width=w)
    return np.asarray(im, F) / 255


def spots(N, seed, n, rmin, rmax, soft=1.5):
    rng = np.random.default_rng(seed)
    im = Image.new('L', (N, N), 0)
    d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y = rng.random(2) * N
        r = rng.uniform(rmin, rmax)
        g = int(rng.uniform(90, 255))
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                X, Y = x + ox, y + oy
                if X + r < 0 or X - r > N or Y + r < 0 or Y - r > N:
                    continue
                d.ellipse([X - r, Y - r, X + r, Y + r], fill=g)
    return blur(np.asarray(im, F) / 255, soft)


def grid(N, nx, ny, seed, row_offset=0.):
    """grade de azulejos/tijolos: devolve (lu, lv, dist_borda_em_px, rand[4])"""
    y = (np.arange(N, dtype=F) + .5) / N * ny
    x = (np.arange(N, dtype=F) + .5) / N * nx
    X, Y = np.meshgrid(x, y)
    iy = np.floor(Y).astype(int)
    X = X + (iy % 2) * row_offset
    ix = np.floor(X).astype(int)
    lu, lv = X - ix, Y - iy
    px, py = N / nx, N / ny
    d = np.minimum(np.minimum(lu, 1 - lu) * px, np.minimum(lv, 1 - lv) * py)
    rng = np.random.default_rng(seed)
    r = rng.random((4, ny, nx)).astype(F)
    R = [r[k][iy % ny, ix % nx] for k in range(4)]
    return lu.astype(F), lv.astype(F), d.astype(F), R


def mixc(a, b, m):
    a, b = np.asarray(a, F), np.asarray(b, F)
    return a * (1 - m[..., None]) + b * m[..., None]


def solid(N, c):
    return np.broadcast_to(np.asarray(c, F), (N, N, 3)).copy()


def mul(c, m):
    return c * (m[..., None] if m.ndim == 2 else m)


def normal_from(h, k):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * k
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * k
    n = np.stack([-gx, gy, np.ones_like(h)], -1)  # v para cima
    return n / np.linalg.norm(n, axis=-1, keepdims=True)


def cavity(h, k=1.2, s=6):
    return np.clip(1 - np.maximum(blur(h, s) - h, 0) * k, .25, 1)
