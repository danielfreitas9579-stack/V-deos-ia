"""Textura de ruído usada por sujeira, nuvens, neblina e chamas (assets/tex/noise.webp)."""
import os, sys, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import noise as N, inspect
def nz(a, lo=2, hi=98): p, q = np.percentile(a, [lo, hi]); return np.clip((a - p) / (q - p), 0, 1)
S = 512; rng = np.random.default_rng(7)
def fb(base, oct, seed, gain=.5): # ruído de valor em mosaico via FFT-free: soma de perlin
    out = np.zeros((S, S)); a = 1.0
    for o in range(oct):
        f = base * 2 ** o; r = np.random.default_rng(seed + o); g = r.random((f, f)) * 2 * np.pi; gx, gy = np.cos(g), np.sin(g); t = np.arange(S) * f / S; i = t.astype(int); u = t - i; w = u ** 3 * (u * (u * 6 - 15) + 10)
        X, Y = np.meshgrid(i, i); U, V = np.meshgrid(u, u); WX, WY = np.meshgrid(w, w); d = lambda ix, iy, dx, dy: gx[iy % f, ix % f] * dx + gy[iy % f, ix % f] * dy
        n = (d(X, Y, U, V) * (1 - WX) + d(X + 1, Y, U - 1, V) * WX) * (1 - WY) + (d(X, Y + 1, U, V - 1) * (1 - WX) + d(X + 1, Y + 1, U - 1, V - 1) * WX) * WY; out += n * a; a *= gain
    return out
R = nz(fb(4, 6, 1, .6)); G = nz(np.abs(fb(8, 5, 40, .6)) * -1 + .3 * fb(32, 3, 70)); Bc = nz(fb(3, 6, 90, .52))
im = (np.stack([R, G, Bc], -1) * 255).astype(np.uint8); p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../assets/tex/noise.webp'); Image.fromarray(im).save(p, quality=88, method=6); print(os.path.getsize(p) // 1024, 'KB')
