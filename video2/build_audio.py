"""Monta a trilha (narração recortada + efeitos) e gera timing.js com os tempos de cada cena."""
import json, subprocess, os
D = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(D, 'audio')
TEMPO = 1.10  # narração 10% mais rápida (sem mudar o tom)

# (início, fim, pausa depois) em segundos do áudio original take1
CLIPS = [
    (0.00, 4.10, 0.10),   # gancho
    (4.24, 8.02, 0.10),   # dividido / Lulândia e Bolsolândia
    (8.25, 10.64, 0.10),  # regra
    (10.95, 15.42, 0.08), # picanha / todo dia
    (15.57, 17.33, 0.08), # motociata
    (17.58, 19.92, 0.10), # carvão / gasolina
    (20.30, 24.31, 0.08), # discurso / ninguém trabalhou
    (24.60, 28.22, 0.10), # joinha / ponte
    (28.63, 31.11, 1.60), # MAS NO ANO 4 (pausa do rehook)
    (31.37, 34.02, 0.08), # cofres vazios
    (34.36, 37.93, 0.10), # culpa dele x4
    (38.26, 39.96, 0.10), # uma moeda
    (40.21, 43.08, 0.08), # Trovãozinho pegou
    (43.28, 47.67, 0.10), # barraca / rico
    (47.93, 51.10, 1.00), # CTA
]
place = []; t = 0.0
for s, e, g in CLIPS:
    place.append(t); t += (e - s) / TEMPO + g
TOTAL = t

def tgt(src):
    """converte tempo do áudio original para o tempo final"""
    for (s, e, g), p in zip(CLIPS, place):
        if s - 0.3 <= src <= e + 0.05:
            return p + max(0, src - s) / TEMPO
    raise ValueError(src)

cs = lambda i: max(0.0, place[i] - 0.04)
cuts = [0.0, tgt(2.22), cs(1), tgt(6.12), cs(2), cs(3), tgt(14.68), cs(4), cs(5), tgt(18.58), cs(6), tgt(23.08), cs(7), tgt(27.0),
        cs(8), place[8] + (CLIPS[8][1] - CLIPS[8][0]) / TEMPO + 0.35, cs(9),
        cs(10), tgt(35.23), tgt(36.09), tgt(36.98),
        cs(11), cs(12), cs(13), tgt(45.07), cs(14)]
assert len(cuts) == 26, len(cuts)
durs = [b - a for a, b in zip(cuts, cuts[1:] + [TOTAL])]
ev = {'vazios': tgt(32.62) - cuts[16], 'rico': tgt(46.3) - cuts[24]}
open(os.path.join(D, 'timing.js'), 'w').write('window.TIMING = ' + json.dumps({'durs': durs, 'ev': ev, 'total': TOTAL}) + ';\n')
print('total', round(TOTAL, 2)); print('cuts', [round(c, 2) for c in cuts]); print('ev', ev)

# ---------- mixagem
inputs = ['-i', os.path.join(A, 'take1.mp3')]
fil = []; labels = []
for i, ((s, e, g), p) in enumerate(zip(CLIPS, place)):
    ms = int(p * 1000)
    fil.append(f"[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,atempo={TEMPO},afade=t=in:d=0.02,afade=t=out:st={(e-s)/TEMPO-0.03:.3f}:d=0.03,adelay={ms}|{ms}[n{i}]")
    labels.append(f'[n{i}]')
sfx_files = {}
def sfx(name, at, vol, loop_to=None):
    if name not in sfx_files:
        sfx_files[name] = len(sfx_files) + 1; inputs.extend(['-i', os.path.join(A, name + '.mp3')])
    k = len(labels); idx = sfx_files[name]; ms = int(at * 1000)
    chain = f"[{idx}:a]"
    if loop_to: chain += f"aloop=loop=-1:size=2e6,atrim=0:{loop_to},afade=t=out:st={loop_to-0.4}:d=0.4,"
    chain += f"volume={vol},adelay={ms}|{ms}[s{k}]"
    # entradas reutilizadas precisam de asplit: usa amovie em vez disso
    fil.append(chain); labels.append(f'[s{k}]')

# efeitos (bem embaixo da narração)
events = []
for i, c in enumerate(cuts[1:], 1):
    events.append(('pop' if 17 <= i <= 20 else 'whoosh', c, 0.18 if 17 <= i <= 20 else 0.22))
seal_pops = [0.05, cuts[1] + 0.6, cuts[3] + 0.15, cuts[3] + 0.6, cuts[5] + 0.05, cuts[10] + 0.8, cuts[16] + ev['vazios'], cuts[21] + 0.6, cuts[25] + 0.15, cuts[25] + 0.3]
for p in seal_pops: events.append(('pop', p, 0.25))
events += [('gavel', cuts[4] + 0.05, 0.4), ('gavel', cuts[2] + 0.5, 0.3), ('coin', cuts[21], 0.30), ('coin', cuts[4] + 0.1, 0.18),
           ('suspense', cuts[14], 0.55), ('bark', cuts[22] + 0.25, 0.30), ('bark', cuts[23] + 0.4, 0.22),
           ('party', cuts[24], 0.30), ('party', cuts[24] + 2.0, 0.22), ('suspense', cuts[16] + ev['vazios'] - 0.1, 0.35)]
for name, at, vol in events: sfx(name, at, vol)
sfx('crowd', cuts[14], 0.32, loop_to=cuts[16] - cuts[14])
sfx('crowd', cuts[23], 0.15, loop_to=1.8)  # fila da barraca

# ffmpeg não deixa usar o mesmo [i:a] duas vezes sem asplit -> reescreve com asplit
from collections import defaultdict
uses = defaultdict(list)
for j, f in enumerate(fil):
    src = f[:f.index(']') + 1]; uses[src].append(j)
pre = []
for src, js in uses.items():
    if len(js) > 1:
        outs = [f"[{src[1:-1].replace(':', '_')}_{k}]" for k in range(len(js))]
        pre.append(f"{src}asplit={len(js)}{''.join(outs)}")
        for k, j in enumerate(js): fil[j] = outs[k] + fil[j][len(src):]
graph = ';'.join(pre + fil) + ';' + ''.join(labels) + f"amix=inputs={len(labels)}:normalize=0,alimiter=limit=0.95,atrim=0:{TOTAL:.3f}[out]"
nl = ''.join(f'[n{i}]' for i in range(len(CLIPS)))
g2 = f"[0:a]asplit={len(CLIPS)}" + ''.join(f'[a{i}]' for i in range(len(CLIPS))) + ';' + ';'.join(f'[a{i}]' + f[f.index(']') + 1:].replace(f'[n{i}]', f'[m{i}]') for i, f in enumerate(fil[:len(CLIPS)])) + ';' + nl.replace('[n', '[m') + f"amix=inputs={len(CLIPS)}:normalize=0,apad,atrim=0:{TOTAL:.3f}[o]"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(A, 'take1.mp3'), '-filter_complex', g2, '-map', '[o]', '-ar', '16000', '-ac', '1', '-f', 's16le', os.path.join(A, 'narr.raw')], check=True)
# envelope da voz por quadro (30fps) para a sincronia labial
import array, math
x = array.array('h', open(os.path.join(A, 'narr.raw'), 'rb').read()); hop = 16000 // 30
rms = [math.sqrt(sum(v*v for v in x[i:i+hop]) / max(1, len(x[i:i+hop]))) for i in range(0, len(x), hop)]
ref = sorted(rms)[int(len(rms) * 0.95)] or 1
env = []; prev = 0
for r in rms:
    v = min(1.0, (r / ref) ** 0.8); v = v if v > 0.12 else 0
    prev = v if v > prev else prev * 0.55 + v * 0.45  # abre rápido, fecha suave
    env.append(round(prev, 3))
open(os.path.join(D, 'envelope.js'), 'w').write('window.MOUTH_ENV = ' + json.dumps(env) + ';\n')
print('envelope', len(env))
out = os.path.join(A, 'mix.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', graph, '-map', '[out]', '-ar', '44100', '-ac', '2', out], check=True)
print('mix ok', out)
