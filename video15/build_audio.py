"""Vídeo 15: tempos das cenas a partir das falas, envelope labial e mixagem final."""
import json, os, subprocess, math, array
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'audio')
L = json.load(open(os.path.join(D, 'lines.json')))

# (fala, folga depois) por cena — None = cena sem fala com duração fixa
PLAN = [('l00', .6), ('l01', .5), ('l02', .8), ('l03', .55), ('l04', .6), ('l05', .55), ('l06', .5), ('l07', .6),
        ('l08', .6), ('l09', .6), ('l10', .7), ('l11', .7), ('l12', .7), ('l13', .6), ('l14', .5), ('l15', 1.9)]
LEAD = 0.12
durs, narr, t = [], [], 0.0
for key, gap in PLAN:
    if key is None: d = gap
    else:
        d = LEAD + L[key] + gap; narr.append([round(t + LEAD, 3), key])
    durs.append(round(d, 3)); t += d
TOTAL = t
ev = {}
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'durs': durs, 'ev': ev, 'total': TOTAL, 'narr': narr, 'lines': L}) + ';\n')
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
    ev_list.append(('whoosh', c, 0.24))
C = cuts
ev_list += [('suspense', 0.05, 0.35)] + [('pop', 0.3 + i * 0.15, 0.22) for i in range(6)] + [('gavel', C[0] + 3.0, 0.35),
    ('gavel', C[1] + 0.45, 0.3), ('gavel', C[1] + 0.95, 0.3), ('gavel', C[1] + 1.45, 0.3), ('coin', C[1] + 2.4, 0.3),
    ('pop', C[2] + 0.3, 0.3), ('ding', C[2] + 5.4, 0.3),
    ('pop', C[3] + 1.4, 0.3), ('pop', C[3] + 2.2, 0.3), ('pop', C[3] + 3.0, 0.3), ('pop', C[3] + 3.8, 0.3),
    ('pop', C[4] + 1.2, 0.25), ('pop', C[4] + 3.2, 0.25),
    ('pop', C[5] + 1.6, 0.25), ('pop', C[5] + 2.2, 0.25), ('pop', C[5] + 2.8, 0.25), ('pop', C[5] + 3.4, 0.25),
    ('pop', C[6] + 2.6, 0.3), ('pop', C[7] + 3.4, 0.3),
    ('pop', C[8] + 3.9, 0.3), ('pop', C[8] + 4.9, 0.3), ('pop', C[8] + 5.9, 0.3),
    ('coin', C[9] + 2.0, 0.25), ('coin', C[9] + 3.2, 0.25), ('coin', C[9] + 4.3, 0.25),
    ('suspense', C[10], 0.6), ('ding', C[11] + 4.6, 0.35), ('pop', C[12] + 0.6, 0.35), ('pop', C[12] + 2.6, 0.25),
    ('pop', C[13] + 1.4, 0.25), ('pop', C[13] + 2.6, 0.25), ('pop', C[13] + 3.8, 0.25), ('crowd', C[14] + 0.2, 0.25),
    ('pop', C[15] + 0.6, 0.3), ('party', C[15] + 2.4, 0.3)]
inputs = ['-i', os.path.join(A, 'narr.wav')]; fil = ['[0:a]volume=1.6[n]']; labels = ['[n]']; idx = {}
def add(name, at, vol, loop=None):
    if name not in idx: idx[name] = len(idx) + 1; inputs.extend(['-i', os.path.join(A, name + '.mp3')])
    k = len(labels); ms = int(at * 1000); ch = f'[{idx[name]}:a]'
    if loop: ch += f'aloop=loop=-1:size=2e6,atrim=0:{loop},afade=t=out:st={loop - 0.4}:d=0.4,'
    fil.append(ch + f'volume={vol},adelay={ms}|{ms}[s{k}]'); labels.append(f'[s{k}]')
for n, a_, v in ev_list: add(n, a_, v)
for at, dur in [(C[2] + 1.2, 3.6), (C[6] + 0.3, 3.0), (C[13] + 0.6, 1.0), (C[15] + 0.8, 0.7)]: add('typing', at, 0.35, loop=dur)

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
