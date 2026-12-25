"""O Observador: modelo original por campo de distância -> malha -> UV -> normais/cor assadas -> pesos de ossos.
Saída: assets/data/obs.json (esqueleto + malha em base64) e assets/tex/obs_a.webp / obs_n.webp"""
import base64, json, os, sys, time
import numpy as np, numba as nb
from numba import njit, prange
from skimage.measure import marching_cubes
import fast_simplification as fs, xatlas
from scipy.ndimage import gaussian_filter, distance_transform_edt
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = np.random.default_rng(7); T0 = time.time(); V = np.array
J = {} ; BONES = []  # nome, pai, posição de repouso
def jt(n, p, x, y, z): J[n] = len(BONES); BONES.append((n, -1 if p is None else J[p], [x, y, z])); return J[n]
jt('pelve', None, 0, 1.38, .02); jt('esp1', 'pelve', 0, 1.53, .035); jt('esp2', 'esp1', 0, 1.71, .045); jt('peito', 'esp2', 0, 1.90, .04); jt('pesc', 'peito', 0, 2.13, .02); jt('cab', 'pesc', 0, 2.30, -.02)
for s, k in ((1, 'E'), (-1, 'D')):
    jt('clav' + k, 'peito', s * .05, 2.07, .01); jt('braco' + k, 'clav' + k, s * .205, 2.06, .02); jt('ante' + k, 'braco' + k, s * .345, 1.52, .035); jt('mao' + k, 'ante' + k, s * .455, 1.02, 0.0); jt('a1' + k, 'mao' + k, s * .478, .915, -.028); jt('a2' + k, 'a1' + k, s * .492, .815, -.040); jt('b1' + k, 'mao' + k, s * .490, .915, .018); jt('b2' + k, 'b1' + k, s * .506, .820, .018); jt('pol' + k, 'mao' + k, s * .452, .965, -.040)
for s, k in ((1, 'E'), (-1, 'D')): jt('coxa' + k, 'pelve', s * .098, 1.33, .015); jt('canela' + k, 'coxa' + k, s * .112, .73, -.015); jt('pe' + k, 'canela' + k, s * .112, .085, .035)
jt('mand', 'cab', 0, 2.285, -.03); jt('fita1', 'cab', .035, 2.33, .085); jt('fita2', 'fita1', .045, 2.10, .12); jt('fita3', 'maoD', -.455, 1.06, .02)
assert len(BONES) == 34; P = {n: V(p) for n, _, p in BONES}
# ---------- primitivas: [tipo, parte, a xyz, b xyz, ra, rb, k] ; parte 0 tronco 1 cabeça 2/3 braços 4/5 pernas
pr = []
def cone(pt, a, b, ra, rb, k=.03): pr.append([0, pt, *a, *b, ra, rb, k])
def ell(pt, c, r, k=.03): pr.append([1, pt, *c, *r, 0, 0, k])
# tronco emagrecido
ell(0, (0, 1.37, .025), (.135, .085, .075), .03); [cone(0, (s * .055, 1.42, -.015), (s * .125, 1.40, -.03), .022, .030, .03) for s in (-1, 1)]
cone(0, (0, 1.42, .035), (0, 1.66, .050), .060, .058, .05); ell(0, (0, 1.83, .025), (.132, .185, .092), .06); ell(0, (0, 1.98, .02), (.150, .095, .082), .05); [cone(0, (s * .02, 2.055, -.045), (s * .20, 2.075, .012), .017, .021, .025) for s in (-1, 1)]; [ell(0, (s * .092, 1.96, .098), (.055, .095, .018), .03) for s in (-1, 1)]
for i in range(15): y = 1.42 + i * .050; ell(0, (0, y, .108 + .012 * np.sin((y - 1.4) * 4.2) - (.022 if y > 2.0 else 0)), (.0125, .0125, .017), .014)
for i in range(7): # costelas em arco
    y0 = 1.74 + i * .043; w = .118 + .018 * np.sin(i / 6 * np.pi)
    for s in (-1, 1):
        q = [(s * .018, y0 + .055, .100), (s * w * .82, y0 + .035, .070), (s * w * 1.02, y0 - .005, .0), (s * w * .66, y0 - .045, -.066), (s * .028, y0 - .020 + i * .006, -.076)]
        for a, b in zip(q, q[1:]): cone(0, a, b, .0082, .0082, .016)
# pescoço e cabeça enfaixada
cone(0, (0, 2.06, .025), (0, 2.27, -.005), .046, .040, .04); [cone(0, (s * .030, 2.25, -.005), (s * .012, 2.07, -.055), .010, .008, .02) for s in (-1, 1)]
ell(1, (0, 2.405, .012), (.086, .118, .104), .03); ell(1, (0, 2.325, -.035), (.060, .080, .062), .05); ell(1, (0, 2.285, -.055), (.040, .036, .040), .04)
for s, pt, k in ((1, 2, 'E'), (-1, 3, 'D')):
    a, e, w = P['braco' + k], P['ante' + k], P['mao' + k]; ell(pt, a, (.036, .040, .036), .03); m = a * .62 + e * .38; cone(pt, a, m, .029, .027, .03); cone(pt, m, e, .027, .019, .03); ell(pt, e + V([0, 0, .006]), (.025, .030, .027), .02); m = e * .68 + w * .32; cone(pt, e, m, .021, .026, .02); cone(pt, m, w, .026, .0145, .03); ell(pt, w + V([s * .004, 0, 0]), (.021, .022, .019), .02)
    pm = w + V([s * .016, -.060, -.004]); ell(pt, pm, (.0165, .056, .037), .02); F = [('a1', 'a2', .0), ('b1', 'b2', 0)]
    for (z, l, dj) in ((-.030, .20, 0), (-.010, .235, 0), (.012, .228, 1), (.032, .185, 1)):
        b0 = w + V([s * .022, -.100, z]); d1 = V([s * .10, -1, (z * 4)]); d1 = d1 / np.linalg.norm(d1); b1 = b0 + d1 * l * .46; d2 = V([-s * .05, -1, z * 1.5]); d2 = d2 / np.linalg.norm(d2); b2 = b1 + d2 * l * .30; b3 = b2 + d2 * l * .26; cone(pt, b0, b1, .0088, .0078, .008); ell(pt, b1, (.0098, .0098, .0098), .006); cone(pt, b1, b2, .0078, .0068, .006); ell(pt, b2, (.0084, .0084, .0084), .005); cone(pt, b2, b3, .0068, .0026, .005)
    t0 = w + V([s * .006, -.030, -.028]); t1 = t0 + V([s * .004, -.062, -.034]); t2 = t1 + V([0, -.064, -.006]); cone(pt, t0, t1, .0105, .0082, .012); cone(pt, t1, t2, .0082, .0028, .006)
for s, pt, k in ((1, 4, 'E'), (-1, 5, 'D')):
    h, n, a = P['coxa' + k], P['canela' + k], P['pe' + k]; ell(pt, h, (.052, .060, .055), .04); m = h * .7 + n * .3; cone(pt, h, m, .048, .044, .03); cone(pt, m, n + V([0, .05, 0]), .044, .026, .03); ell(pt, n + V([0, 0, -.012]), (.034, .044, .034), .02); m = n * .72 + a * .28 + V([0, 0, .018]); cone(pt, n, m, .025, .032, .02); cone(pt, m, a, .032, .017, .03); ell(pt, a, (.026, .024, .028), .015); hl = a + V([0, -.052, .040]); ell(pt, hl, (.026, .030, .036), .02); bl = a + V([s * .012, -.062, -.115]); cone(pt, a + V([0, -.012, -.02]), bl, .025, .020, .03); ell(pt, bl, (.040, .018, .030), .015); cone(pt, hl, bl, .020, .015, .02)
    for i in range(5): x = (i - 2) * .0165 + s * .012; ln = .070 - abs(i - (1 if s > 0 else 3)) * .009; cone(pt, a + V([x, -.066, -.125]), a + V([x * 1.15, -.072, -.125 - ln]), .0095, .0060, .006)
PR = np.array(pr, np.float64); print(len(PR), 'primitivas')
@njit(cache=False)
def prim(q, x, y, z):
    if q[0] == 0:
        ax, ay, az = x - q[2], y - q[3], z - q[4]; bx, by, bz = q[5] - q[2], q[6] - q[3], q[7] - q[4]; t = (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz); t = min(1., max(0., t)); return np.sqrt((ax - bx * t) ** 2 + (ay - by * t) ** 2 + (az - bz * t) ** 2) - (q[8] + (q[9] - q[8]) * t)
    ax, ay, az = (x - q[2]) / q[5], (y - q[3]) / q[6], (z - q[4]) / q[7]; k0 = np.sqrt(ax * ax + ay * ay + az * az); k1 = np.sqrt((ax / q[5]) ** 2 + (ay / q[6]) ** 2 + (az / q[7]) ** 2); return k0 * (k0 - 1.) / k1 if k1 > 1e-9 else -min(q[5], q[6], q[7])
@njit(cache=False)
def body(PR, x, y, z, det):
    D = np.full(6, 9.)
    for i in range(len(PR)):
        q = PR[i]; p = int(q[1]); d = prim(q, x, y, z)
        if d > .16 and D[p] < d: continue
        k = q[10]; h = max(k - abs(D[p] - d), 0.) / k; D[p] = min(D[p], d) - h * h * k * .25
    # órbitas afundadas e boca aberta sob a gaze
    ex = abs(x) - .034; o = np.sqrt((ex / .85) ** 2 + ((y - 2.392) / .8) ** 2 + ((z + .098)) ** 2) - .027; h = max(.018 - abs(-D[1] - (-o) * -1.), 0.)
    if o < .05: a = -o; h = max(.016 - abs(D[1] - a), 0.) / .016; D[1] = max(D[1], a) + h * h * .016 * .25
    m = np.sqrt((x / .85) ** 2 + ((y - 2.288) / 1.35) ** 2 + (z + .108) ** 2) - .024
    if m < .05: a = -m; h = max(.016 - abs(D[1] - a), 0.) / .016; D[1] = max(D[1], a) + h * h * .016 * .25
    r = D[0]
    for p in range(1, 6): k = .05 if p != 1 else .025; h = max(k - abs(r - D[p]), 0.) / k; r = min(r, D[p]) - h * h * k * .25
    if det > 0:
        if y > 2.17 and abs(x) < .16: # voltas de gaze: camadas inclinadas com borda
            e = 1.; hd = min(1., max(0., (y - 2.18) / .04)); g = 0.
            for c in range(3):
                sl = (.35, -.55, .10)[c]; u = (y + x * sl * 1.0 + z * (.16, -.22, .42)[c]) / (.040, .046, .053)[c] + c * .37; fu = u - np.floor(u); g = max(g, (.0030 + .0011 * c) * (1. if fu > .10 else fu / .10) * (1. if fu < .9 else (1. - fu) / .1) * (1. if (int(np.floor(u)) * 7 + c * 3) % 5 != 0 else .35))
            eye = max(0., 1. - max(0., o) / .012); r -= g * hd * (1. - eye)
        if det > 1:
            r += .0011 * np.sin(x * 61. + np.sin(y * 43.) * 1.3) * np.sin(y * 57. + z * 39.) * np.sin(z * 71. + 1.) + .0006 * np.sin(x * 173. + y * 31.) * np.sin(y * 149. + z * 57.) * np.sin(z * 191.)
            if y < 1.15 or (y > 1.2 and y < 1.62): r += .0007 * np.sin(y * 330. + np.sin(x * 60.) * 2. + z * 30.)
            if abs(x) < .030 and z < 0. and y > 1.50 and y < 2.02: s = abs(x + .004 * np.sin(y * 40.)); r += .0042 * np.exp(-(s / .0030) ** 2) - (.0022 * np.exp(-((y * 52. - np.floor(y * 52.) - .5) / .13) ** 2) if s < .016 else 0.)
    return r
@njit(parallel=True, cache=False)
def grid(PR, x0, y0, z0, h, nx, ny, nz):
    o = np.empty((nx, ny, nz), np.float32)
    for j in prange(ny):
        for i in range(nx):
            for k in range(nz): o[i, j, k] = body(PR, x0 + i * h, y0 + j * h, z0 + k * h, 1)
    return o
h = .0058; o0 = (-.60, -.03, -.24); n = (int(1.20 / h), int(2.62 / h), int(.46 / h)); g = grid(PR, *o0, h, *n); print('campo', n, round(time.time() - T0, 1)); v, f, _, _ = marching_cubes(g, 0.); v = v * h + V(o0); print('malha', len(v), len(f))
NF = 15500; v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), target_count=NF, agg=3); import trimesh; m = trimesh.Trimesh(v, f, process=True); cc = m.split(only_watertight=False); m = max(cc, key=lambda q: len(q.faces)) if len(cc) > 1 else m; v, f = V(m.vertices), V(m.faces); 
if m.volume < 0: f = f[:, ::-1]
print('reduzida', len(v), len(f))
@njit(parallel=True, cache=False)
def grad(PR, P, e, det):
    o = np.empty_like(P)
    for i in prange(len(P)):
        x, y, z = P[i]; a = body(PR, x + e, y, z, det) - body(PR, x - e, y, z, det); b = body(PR, x, y + e, z, det) - body(PR, x, y - e, z, det); c = body(PR, x, y, z + e, det) - body(PR, x, y, z - e, det); l = np.sqrt(a * a + b * b + c * c) + 1e-12; o[i, 0] = a / l; o[i, 1] = b / l; o[i, 2] = c / l
    return o
@njit(parallel=True, cache=False)
def val(PR, P, det):
    o = np.empty(len(P))
    for i in prange(len(P)): o[i] = body(PR, P[i, 0], P[i, 1], P[i, 2], det)
    return o
# ---------- fitas de gaze e avental rasgado (tiras finas, dupla face)
strips = []
def strip(pts, w0, w1, jo, side, wob=.004): # jo: por ponto {osso: peso}
    b = len(strips); pts = V(pts, float); N = len(pts); VV, UV, W = [], [], []
    for i, p in enumerate(pts): t = i / (N - 1); w = (w0 + (w1 - w0) * t) * (1 + .22 * np.sin(i * 2.3 + b)) * (.35 if i == N - 1 else 1); s = V(side, float); s /= np.linalg.norm(s); VV += [p - s * w / 2 + R.normal(size=3) * wob, p + s * w / 2 + R.normal(size=3) * wob]; UV += [(0, t), (1, t)]; W += [jo[i]] * 2
    F = []; 
    for i in range(N - 1): a = i * 2; F += [[a, a + 1, a + 3], [a, a + 3, a + 2]]
    strips.append((V(VV), V(UV, float), V(F), W))
mix = lambda a, b, t: {J[a]: 1 - t, J[b]: t}
strip([(.035 + .003 * i, 2.35 - i * .052, .098 + .006 * i + .010 * np.sin(i)) for i in range(11)], .040, .030, [mix('cab', 'fita1', min(1, i / 2)) if i < 4 else mix('fita1', 'fita2', min(1, (i - 4) / 3)) for i in range(11)], (1, 0, .2)); strip([(-.050 + .002 * i, 2.30 - i * .046, .085 + .010 * i) for i in range(7)], .032, .024, [mix('cab', 'fita1', min(1, i / 3)) for i in range(7)], (1, 0, -.3)); strip([(-.448 - .004 * i, 1.07 - i * .048, .026 + .004 * np.sin(i * 1.4)) for i in range(10)], .032, .022, [mix('maoD', 'fita3', min(1, i / 2)) for i in range(10)], (.2, 0, 1)); strip([(.36 + .006 * i, 1.36 - i * .040, .040 + .006 * i) for i in range(5)], .028, .018, [{J['anteE']: 1} for i in range(5)], (.2, 0, 1))
for i in range(13): # avental do hospital em tiras, preso na cintura
    a = i / 13 * 2 * np.pi + .1; c, s = np.cos(a), np.sin(a); L = .30 + .20 * R.random(); k = 'E' if c > 0 else 'D'; sx = abs(c) ** .6; pts = [((.128 + .052 * t) * c, 1.475 - L * t, .028 + (.082 + .050 * t) * s) for t in np.linspace(0, 1, 7)]; strip(pts, .082, .070 + .02 * R.random(), [{J['pelve']: 1 - .62 * t * sx, J['coxa' + k]: .62 * t * sx} for t in np.linspace(0, 1, 7)], (-s, 0, c * .72), .005)
# ---------- UV
at = xatlas.Atlas(); at.add_mesh(v.astype(np.float32), f.astype(np.uint32)); po = xatlas.PackOptions(); po.resolution = 1000; po.padding = 5; co = xatlas.ChartOptions(); co.max_iterations = 2; at.generate(co, po); vm, fi, uv = at[0]; fi = fi.astype(np.int64); X = v[vm]; print('uv', len(X), at.chart_count, 'util', round(at.utilization, 2), round(time.time() - T0, 1)); TS = 1024; uv = V(uv, float) * V([1, .915]) # faixa de cima reservada para o tecido
N0 = grad(PR, X, .006, 1)
def raster(uv, fi, S): # texel -> triângulo + baricêntricas
    tri = np.full((S, S), -1, np.int32); bc = np.zeros((S, S, 3), np.float32); _ras(uv * S, fi, S, tri, bc); return tri, bc
@njit(cache=False)
def _ras(u, F, S, tri, bc):
    for t in range(len(F)):
        a, b, c = u[F[t, 0]], u[F[t, 1]], u[F[t, 2]]; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-9: continue
        for y in range(max(0, int(min(a[1], b[1], c[1]) - 1)), min(S, int(max(a[1], b[1], c[1]) + 2))):
            for x in range(max(0, int(min(a[0], b[0], c[0]) - 1)), min(S, int(max(a[0], b[0], c[0]) + 2))):
                px, py = x + .5, y + .5; w1 = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / d; w2 = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / d; w0 = 1 - w1 - w2
                if min(w0, w1, w2) > -.02 or (min(w0, w1, w2) > -.25 and tri[y, x] < 0): tri[y, x] = t; bc[y, x, 0] = w0; bc[y, x, 1] = w1; bc[y, x, 2] = w2
tri, bc = raster(uv, fi, TS); ok = tri >= 0; F = fi[tri[ok]]; B = bc[ok].astype(float)[:, :, None]; PX = (X[F] * B).sum(1); NL = (N0[F] * B).sum(1); NL /= np.linalg.norm(NL, axis=1, keepdims=True) + 1e-9
for _ in range(3): PX = PX - grad(PR, PX, .003, 1) * val(PR, PX, 1)[:, None] * .9
NH = grad(PR, PX, .0014, 2); e1, e2 = X[F[:, 1]] - X[F[:, 0]], X[F[:, 2]] - X[F[:, 0]]; u1, u2 = uv[F[:, 1]] - uv[F[:, 0]], uv[F[:, 2]] - uv[F[:, 0]]; c2, c1 = np.cross(e2, NL), np.cross(NL, e1); TT = c2 * u1[:, :1] + c1 * u2[:, :1]; BB = c2 * u1[:, 1:] + c1 * u2[:, 1:]; mx = np.maximum((TT ** 2).sum(1), (BB ** 2).sum(1)); iv = 1 / np.sqrt(mx + 1e-20); TT *= iv[:, None]; BB *= iv[:, None]
M = np.stack([TT, BB, NL], 2); det = np.linalg.det(M); M[np.abs(det) < 1e-3] = np.eye(3); nt = np.linalg.solve(M, NH[:, :, None])[:, :, 0]; nt[np.abs(det) < 1e-3] = (0, 0, 1); nt[:, 2] = np.maximum(nt[:, 2], .15); nt /= np.linalg.norm(nt, axis=1, keepdims=True)
ao = np.ones(len(PX)); 
for q, w in ((.008, .34), (.022, .30), (.055, .26), (.11, .18)): ao -= w * np.clip(1 - val(PR, PX + NH * q, 1) / q, 0, 1)
ao = np.clip(ao, .05, 1); cv = np.clip((val(PR, PX + NH * .006, 2) / .006 - .55) * 1.6, 0, 1)
# ---------- cor: pele de cera cinza, extremidades necrosadas, gaze manchada
def vn(p, f, sd): # ruído de valor 3D
    q = p * f; i = np.floor(q).astype(np.int64); u = q - i; u = u * u * (3 - 2 * u); r = np.zeros(len(p))
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): hsh = ((i[:, 0] + a) * 73856093 ^ (i[:, 1] + b) * 19349663 ^ (i[:, 2] + c) * 83492791 ^ sd * 2654435) & 0xffffff; hsh = (hsh * 1103515245 + 12345) & 0x7fffffff; r += (hsh / 0x7fffffff) * (u[:, 0] if a else 1 - u[:, 0]) * (u[:, 1] if b else 1 - u[:, 1]) * (u[:, 2] if c else 1 - u[:, 2])
    return r
fb = lambda p, f, sd: (vn(p, f, sd) * .5 + vn(p, f * 2.1, sd + 1) * .28 + vn(p, f * 4.3, sd + 2) * .15 + vn(p, f * 9, sd + 3) * .07); x, y, z = PX.T; lerp = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[:, None]; C = lambda *c: V(c, float)[None]
n1, n2, n3 = fb(PX, 9, 1), fb(PX, 26, 9), fb(PX, 60, 17); col = lerp(C(.47, .46, .42), C(.36, .37, .35), (n1 - .35) * 2.2); col = lerp(col, C(.40, .30, .30), (n2 - .56) * 2.4); vein = np.exp(-((np.abs(vn(PX * V([1, .45, 1]), 24, 5) - .5)) / .028) ** 2) * (n1 > .42); col = lerp(col, C(.20, .22, .27), vein * .55)
arm = np.abs(x) > .25; ext = np.where(arm, np.clip((1.38 - y) / .42, 0, 1), np.clip((.62 - y) / .55, 0, 1)); ext = np.clip(ext * 1.25 + (n2 - .5) * .7 * (ext > .02), 0, 1); col = lerp(col, C(.055, .050, .052), ext ** 1.2); sc = np.exp(-(np.abs(x) / .012) ** 2) * ((y > 1.5) & (y < 2.02) & (z < 0)); col = lerp(col, C(.22, .06, .05), sc * .85)
gz = np.clip((y - 2.19) / .022 + (n3 - .5) * 1.2, 0, 1) * (np.abs(x) < .16); wv = .90 + .10 * np.sin(y * 1450) * np.sin((x + z) * 1450); gc = lerp(C(.60, .56, .47), C(.43, .36, .26), (n1 - .38) * 3) * wv[:, None]; ex = np.abs(x) - .034; de = np.sqrt(ex ** 2 + (y - 2.392) ** 2 + (z + .098) ** 2); st = np.exp(-(np.maximum(0, de - .020) / .020) ** 2) + np.exp(-((np.sqrt(x ** 2 + (y - 2.285) ** 2 + (z + .105) ** 2)) / .034) ** 2); drip = np.exp(-(np.abs(ex + .006 * np.sin(y * 90)) / .007) ** 2) * ((y < 2.39) & (y > 2.24) & (z < 0)); gc = lerp(gc, C(.10, .035, .028), np.clip(st * 1.1 + drip * .8, 0, 1) * (.6 + .5 * n2)); col = lerp(col, gc, gz); col = np.where((de < .0215)[:, None] & (z < 0)[:, None], C(.01, .01, .012), col); bw = np.exp(-(np.abs(y - 1.075) / .011) ** 4) * (x > .3); col = lerp(col, C(.62, .63, .60), bw * .9) # pulseira
col = col * (.34 + .66 * ao)[:, None] * (.72 + .28 * cv)[:, None]; rg = np.clip(.50 + (n2 - .5) * .5 - vein * .1 - ext * .16 + gz * .38 - sc * .25, .18, .97)
A = np.zeros((TS, TS, 3)); Nn = np.zeros((TS, TS, 3)); Nn[..., :2] = .5; Nn[..., 2] = .7; A[ok] = col; Nn[ok, 0] = nt[:, 0] * .5 + .5; Nn[ok, 1] = nt[:, 1] * .5 + .5; Nn[ok, 2] = rg
_, idx = distance_transform_edt(~ok, return_indices=True); A = A[idx[0], idx[1]]; Nn = Nn[idx[0], idx[1]]
y0 = int(TS * .925); S = np.stack(np.meshgrid(np.arange(TS), np.arange(TS - y0)), -1).reshape(-1, 2); q = np.stack([S[:, 0] / 90., S[:, 1] / 90., S[:, 0] * 0.], 1); t1, t2 = fb(q, 3, 40), fb(q, 11, 50); cl = lerp(C(.52, .50, .43), C(.30, .25, .18), (t1 - .36) * 3); cl = lerp(cl, C(.13, .045, .035), (t2 - .60) * 6); cl *= (.86 + .14 * np.sin(S[:, 0] * 1.5) * np.sin(S[:, 1] * 1.5))[:, None]; A[y0:] = cl.reshape(TS - y0, TS, 3); Nn[y0:, :, 0] = .5 + .10 * np.sin(np.arange(TS) * 1.5); Nn[y0:, :, 1] = .5; Nn[y0:, :, 2] = .93
Image.fromarray((np.sqrt(np.clip(A, 0, 1)) * 255).astype(np.uint8)).save(f'{H}/../assets/tex/obs_a.webp', quality=88); Image.fromarray((np.clip(Nn, 0, 1) * 255).astype(np.uint8)).save(f'{H}/../assets/tex/obs_n.webp', quality=93); print('texturas', round(time.time() - T0, 1))
# ---------- pesos: distância aos ossos dentro da mesma parte + suavização na malha
seg = {}; ch = {}
for i, (nm, p, q) in enumerate(BONES): ch.setdefault(p, []).append(i)
END = {'cab': (0, 2.50, 0), 'a2E': (.49, .70, -.05), 'a2D': (-.49, .70, -.05), 'b2E': (.51, .70, .02), 'b2D': (-.51, .70, .02), 'polE': (.462, .865, -.075), 'polD': (-.462, .865, -.075), 'peE': (.12, .02, -.15), 'peD': (-.12, .02, -.15), 'mand': (0, 2.27, -.09)}
nx = {'pelve': 'esp1', 'esp1': 'esp2', 'esp2': 'peito', 'peito': 'pesc', 'pesc': 'cab', **{f'{a}{k}': f'{b}{k}' for k in 'ED' for a, b in (('clav', 'braco'), ('braco', 'ante'), ('ante', 'mao'), ('mao', 'b1'), ('a1', 'a2'), ('b1', 'b2'), ('coxa', 'canela'), ('canela', 'pe'))}}
SETS = {0: ['pelve', 'esp1', 'esp2', 'peito', 'pesc', 'clavE', 'clavD'], 1: ['cab', 'mand'], 2: ['clavE', 'bracoE', 'anteE', 'maoE', 'a1E', 'a2E', 'b1E', 'b2E', 'polE'], 3: ['clavD', 'bracoD', 'anteD', 'maoD', 'a1D', 'a2D', 'b1D', 'b2D', 'polD'], 4: ['pelve', 'coxaE', 'canelaE', 'peE'], 5: ['pelve', 'coxaD', 'canelaD', 'peD']}
part = np.zeros(len(v), int); part[v[:, 1] > 2.235] = 1; part[(v[:, 0] > .175) & (v[:, 1] < 2.235)] = 2; part[(v[:, 0] < -.175) & (v[:, 1] < 2.235)] = 3; part[(v[:, 1] < 1.32) & (v[:, 0] >= 0) & (v[:, 0] < .24)] = 4; part[(v[:, 1] < 1.32) & (v[:, 0] < 0) & (v[:, 0] > -.24)] = 5; W = np.zeros((len(v), 34))
for p, names in SETS.items():
    s = part == p
    for nm in names: a = P[nm]; b = V(END[nm], float) if nm in END else P[nx[nm]]; d = b - a; t = np.clip(((v[s] - a) @ d) / (d @ d), 0, 1); r = np.linalg.norm(v[s] - a - t[:, None] * d, axis=1); W[s, J[nm]] = 1 / (r + .004) ** (4.5 if p in (2, 3) else 4)
W /= W.sum(1, keepdims=True); import scipy.sparse as sp; E = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); A_ = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(len(v),) * 2).tocsr(); A_ = sp.diags(1 / np.maximum(A_.sum(1).A1 if hasattr(A_.sum(1), 'A1') else np.asarray(A_.sum(1)).ravel(), 1)) @ A_
for _ in range(7): W = W * .45 + (A_ @ W) * .55
Wv = W[vm]; XA, UA, NA, FA, WA = [X], [uv], [N0], [fi], [Wv]; nb0 = len(X)
for k, (VV, UV, FF, w) in enumerate(strips): a, b, c = VV[FF[:, 0]], VV[FF[:, 1]], VV[FF[:, 2]]; fn = np.cross(b - a, c - a); N = np.zeros_like(VV); [np.add.at(N, FF[:, i], fn) for i in range(3)]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; ww = np.zeros((len(VV), 34)); [ww.__setitem__((i, j), q) for i, d in enumerate(w) for j, q in d.items()]; XA.append(VV); NA.append(N); FA.append(FF + nb0); nb0 += len(VV); UA.append(np.stack([.02 + (k * .137) % .85 + UV[:, 1] * .10, .935 + UV[:, 0] * .055], 1)); WA.append(ww)
X, U, N, F, W = (np.concatenate(q) for q in (XA, UA, NA, FA, WA)); o = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o, 1); w4 /= w4.sum(1, keepdims=True); wi = np.round(w4 * 255).astype(int); wi[:, 0] += 255 - wi.sum(1); assert len(X) < 65536
b64 = lambda a: base64.b64encode(a.tobytes()).decode(); json.dump(dict(bones=[[n, p, [round(q, 4) for q in c]] for n, p, c in BONES], pos=b64(X.astype('<f4')), nrm=b64(np.round(N * 127).astype(np.int8)), uv=b64(U.astype('<f4')), j=b64(o.astype(np.uint8)), w=b64(wi.astype(np.uint8)), idx=b64(F.astype('<u2'))), open(f'{H}/../assets/data/obs.json', 'w')); print('pronto', len(X), 'vértices', len(F), 'triângulos', os.path.getsize(f'{H}/../assets/data/obs.json') // 1024, 'KB', round(time.time() - T0, 1), 's')
