"""Junta geometria + luz calculada em assets/data (world.json, world.txt) e lightmaps em assets/tex."""
import json, os, sys, gzip
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); B = os.environ.get('BUILD', os.path.join(H, '../.build')); A = os.path.join(H, '../assets')
g = json.load(open(f'{B}/geo.json')); n = g['vtot']; ns = g['nStatic']; SZ = g['size']
rd = lambda k, t: np.fromfile(f'{B}/geo_{k}.bin', dtype=t)
pos = rd('pos', '<i2').reshape(-1, 4)[:, :3]; nrm = rd('nrm', 'i1').reshape(-1, 4)[:, :3]; uv = rd('uv', '<i2').reshape(-1, 2); uv2 = rd('uv2', '<u2').reshape(-1, 2); mat = rd('mat', 'u1').reshape(-1, 4); tint = rd('tint', 'u1').reshape(-1, 4); idx = rd('idx', '<u4')
R4, R2 = 4.0, 2.0
e4 = lambda v: np.clip(np.sqrt(np.maximum(v, 0) / R4) * 255 + .5, 0, 255).astype(np.uint8)
e2 = lambda v: np.clip(np.sqrt(np.maximum(v, 0) / R2) * 255 + .5, 0, 255).astype(np.uint8)
vl = np.fromfile(f'{B}/vl.bin', '<f4').reshape(-1, 6); assert len(vl) == ns, (len(vl), ns)
li = np.zeros((n, 6), np.uint8); li[:ns, 0:3] = e4(vl[:, 2:5]); li[:ns, 3] = e4(vl[:, 0]); li[:ns, 4] = e2(vl[:, 1]); li[:, 5] = 255; li[:ns, 5] = np.clip(vl[:, 5] * 255, 0, 255)
# --- lightmaps
lm = np.fromfile(f'{B}/lm.bin', '<f4').reshape(SZ, SZ, 6)
def save(q, name):
    a = np.stack([e4(q[..., 0]), e2(q[..., 1]), np.clip(q[..., 5] * 255, 0, 255).astype(np.uint8)], -1); b = e4(q[..., 2:5])
    for im, k in ((a, 0), (b, 1)): Image.fromarray(im).save(f'{A}/tex/{name}{k}.webp', lossless=True, quality=70, method=4); print(name + str(k), os.path.getsize(f'{A}/tex/{name}{k}.webp') // 1024, 'KB')
half = lm.reshape(SZ // 2, 2, SZ // 2, 2, 6).mean((1, 3)); save(lm, 'lm'); save(half, 'lms')
# --- sondas: 6 direções x 5 canais; conserta as que caíram dentro de móveis
pl = np.fromfile(f'{B}/pl.bin', '<f4').reshape(-1, 31); bad = pl[:, 30] > .30; P = pl[:, :30].copy()
for k, q in g['probes'].items():
    i0, nx, nz, ny = q['i'], q['nx'], q['nz'], q['ny']; blk = P[i0:i0 + nx * nz * ny].reshape(ny, nz, nx, 30); bb = bad[i0:i0 + nx * nz * ny].reshape(ny, nz, nx)
    for _ in range(4):
        if not bb.any() or bb.all(): break
        src = blk.copy(); sb = bb.copy()
        for y, z, x in zip(*np.nonzero(sb)):
            acc = []
            for dz, dx, dy in ((0, 1, 0), (0, -1, 0), (1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 0, -1)):
                a, b, c = y + dy, z + dz, x + dx
                if 0 <= a < ny and 0 <= b < nz and 0 <= c < nx and not sb[a, b, c]: acc.append(src[a, b, c])
            if acc: blk[y, z, x] = np.mean(acc, 0); bb[y, z, x] = False
probes = np.zeros((len(P), 30), np.uint8); Q = P.reshape(-1, 6, 5); probes = np.stack([e4(Q[..., 0]), e2(Q[..., 1]), e4(Q[..., 2]), e4(Q[..., 3]), e4(Q[..., 4])], -1).reshape(-1, 30)
# --- fluxo binário com delta + planos de bytes (comprime muito melhor)
out = []; sec = {}
def add(name, a): sec[name] = [sum(len(x) for x in out), a.nbytes]; out.append(a.tobytes())
def d16(a): # delta por componente, separado em bytes baixos/altos
    a = a.astype(np.int32); d = np.diff(a, axis=0, prepend=0); z = ((d << 1) ^ (d >> 31)) & 0x1FFFF; z = z.astype(np.uint32); z = np.minimum(z, 0xFFFF * 2 + 1)
    d = (np.diff(a, axis=0, prepend=0) & 0xFFFF).astype(np.uint16).T.reshape(-1); return np.concatenate([(d & 255).astype(np.uint8), (d >> 8).astype(np.uint8)])
d8 = lambda a: (np.diff(a.astype(np.int16), axis=0, prepend=0) & 255).astype(np.uint8).T.reshape(-1)
narch = max(c['v'][0] + c['v'][1] for c in g['chunks'] if c['kind'] == 'arch')
add('pos', d16(pos)); add('nrm', d8(nrm)); add('uv', d16(uv)); add('uv2', d16(uv2[:narch])); add('mat', d8(mat)); add('tint', d8(tint)); add('light', d8(li))
di = np.diff(idx.astype(np.int64).reshape(-1, 3), axis=0, prepend=np.zeros((1, 3), np.int64)); zz = ((di << 1) ^ (di >> 63)).astype(np.uint32).T.reshape(-1); add('idx', np.concatenate([((zz >> s) & 255).astype(np.uint8) for s in (0, 8, 16)])); add('probes', probes)
raw = b''.join(out); gz = gzip.compress(raw, 9); open(f'{A}/data/world.txt', 'w').write(__import__('base64').b64encode(gz).decode())
meta = {k: g[k] for k in ('rooms', 'open', 'doors', 'windows', 'segs', 'cols', 'glows', 'marks', 'waters', 'moon', 'probes', 'mats', 'chunks', 'models')}; meta.update(size=SZ, dens=g['dens'], n=n, narch=narch, ni=len(idx), sec=sec, rl=[R4, R2])
json.dump(meta, open(f'{A}/data/world.json', 'w'), separators=(',', ':'), ensure_ascii=False); print('bin', len(raw) // 1024, '->', len(gz) // 1024, 'KB json', os.path.getsize(f'{A}/data/world.json') // 1024, 'KB', 'sondas ruins', int(bad.sum()))
for nm, m in (('lm sky', lm[..., 0]), ('power', lm[..., 1]), ('emR', lm[..., 2])): v = m[m > 0]; print(nm, 'p50 %.4f p90 %.4f p99 %.3f max %.2f' % tuple(np.percentile(v, [50, 90, 99, 100])))
