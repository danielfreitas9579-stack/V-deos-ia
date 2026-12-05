"""Vídeo 4: tempos das cenas a partir das falas, envelope labial e mixagem final."""
import json, os, subprocess, math, array
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
L = json.load(open(os.path.join(D, 'lines.json')))

# (fala, folga depois) por cena — None = cena sem fala com duração fixa
PLAN = [('l00', .3), ('l01', .4), ('l02', .4), ('l03', .35), ('l04', .2), ('l05', .45), ('l06', .45), ('l07', .2),
        ('l08', .6), ('l09', .4), (None, 1.3), ('l10', .4)]
PLAN += [(k, 0.25) for k in ['c5', 'c4', 'c3', 'c2', 'c1']]
PLAN += [('l11', .7), ('l12', .7), ('l13', .3), ('l14', 1.0), ('l15', 1.1)]
LEAD = 0.12
durs, narr, t = [], [], 0.0
for key, gap in PLAN:
    if key is None: d = gap
    else:
        d = LEAD + L[key] + gap; narr.append([round(t + LEAD, 3), key])
    durs.append(round(d, 3)); t += d
TOTAL = t
ev = {}
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'durs': durs, 'ev': ev, 'total': TOTAL, 'narr': narr}) + ';\n')
cuts = [sum(durs[:i]) for i in range(len(durs))]
print('cenas', len(durs), 'total %.2f' % TOTAL)

# ---------- narração montada (para envelope e mix)
inputs = []; fil = []; labels = []
for i, (at, key) in enumerate(narr):
    inputs += ['-i', os.path.join(A, 'lines', key + '.wav')]; ms = int(at * 1000)
    fil.append(f'[{i}:a]adelay={ms}|{ms},aformat=channel_layouts=mono[v{i}]'); labels.append(f'[v{i}]')
g = ';'.join(fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,apad,atrim=0:{TOTAL:.3f}[o]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', g, '-map', '[o]', '-ar', '44100', os.path.join(A, 'narr.wav')], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(A, 'narr.wav'), '-ar', '16000', '-ac', '1', '-f', 's16le', os.path.join(A, 'narr.raw')], check=True)
x = array.array('h', open(os.path.join(A, 'narr.raw'), 'rb').read()); hop = 16000 // 30
rms = [math.sqrt(sum(v * v for v in x[i:i + hop]) / max(1, len(x[i:i + hop]))) for i in range(0, len(x), hop)]
ref = sorted(rms)[int(len(rms) * 0.95)] or 1
env = []; prev = 0
for r in rms:
    v = min(1.0, (r / ref) ** 0.8); v = v if v > 0.12 else 0
    prev = v if v > prev else prev * 0.55 + v * 0.45; env.append(round(prev, 3))
open(os.path.join(D, 'envelope.js'), 'w').write('window.MOUTH_ENV = ' + json.dumps(env) + ';\n')

# ---------- efeitos
ev_list = []
for i, c in enumerate(cuts[1:], 1):
    ev_list.append(('pop' if 12 <= i <= 16 else 'whoosh', c, 0.3 if 12 <= i <= 16 else 0.24))
ev_list += [('suspense', 0.05, 0.4), ('pop', cuts[0] + 0.5, 0.3), ('gavel', cuts[1] + 0.3, 0.3), ('pop', cuts[2] + 0.3, 0.35), ('pop', cuts[2] + 0.6, 0.35),
            ('pop', cuts[5] + 0.4, 0.3), ('pop', cuts[6] + 1.0, 0.3), ('pop', cuts[7] + 0.5, 0.3), ('pop', cuts[8] + 0.9, 0.3),
            ('suspense', cuts[9], 0.55), ('suspense', cuts[11], 0.45), ('gavel', cuts[17] + 0.4, 0.6), ('suspense', cuts[17], 0.4),
            ('party', cuts[18] + 0.3, 0.3), ('pop', cuts[18] + 0.5, 0.3), ('party', cuts[20], 0.32), ('party', cuts[20] + 2.0, 0.25),
            ('pop', cuts[21] + 0.15, 0.25), ('pop', cuts[21] + 0.3, 0.25), ('bark', cuts[19] + 0.5, 0.15)]
inputs = ['-i', os.path.join(A, 'narr.wav')]; fil = ['[0:a]volume=1.6[n]']; labels = ['[n]']; idx = {}
def add(name, at, vol, loop=None):
    if name not in idx: idx[name] = len(idx) + 1; inputs.extend(['-i', os.path.join(A, name + '.mp3')])
    k = len(labels); ms = int(at * 1000); ch = f'[{idx[name]}:a]'
    if loop: ch += f'aloop=loop=-1:size=2e6,atrim=0:{loop},afade=t=out:st={loop - 0.4}:d=0.4,'
    fil.append(ch + f'volume={vol},adelay={ms}|{ms}[s{k}]'); labels.append(f'[s{k}]')
for n, a_, v in ev_list: add(n, a_, v)
add('crowd', cuts[9], 0.35, loop=cuts[11] - cuts[9])
add('crowd', cuts[3], 0.3, loop=cuts[6] - cuts[3])
add('crowd', cuts[19], 0.25, loop=cuts[21] - cuts[19])
from collections import defaultdict
uses = defaultdict(list)
for j, f in enumerate(fil):
    src = f[:f.index(']') + 1]; uses[src].append(j)
pre = []
for src, js in uses.items():
    if len(js) > 1:
        outs = [f"[{src[1:-1].replace(':', '_')}_{q}]" for q in range(len(js))]
        pre.append(f"{src}asplit={len(js)}{''.join(outs)}")
        for q, j in enumerate(js): fil[j] = outs[q] + fil[j][len(src):]
graph = ';'.join(pre + fil) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,atrim=0:{TOTAL:.3f}[out]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', graph, '-map', '[out]', '-ar', '44100', '-ac', '2', os.path.join(A, 'mix.wav')], check=True)
print('mix ok')
