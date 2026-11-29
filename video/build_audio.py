"""Monta a trilha (narração recortada + efeitos) e gera timing.js com os tempos de cada cena."""
import json, subprocess, os
D = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(D, 'audio')
TEMPO = 1.10  # narração 10% mais rápida (sem mudar o tom)

# (início, fim, pausa depois) em segundos do áudio original take1
CLIPS = [
    (0.00, 3.40, 0.12),   # E se Lula e Bolsonaro... juntos?
    (3.50, 7.12, 0.10),   # empate
    (7.28, 9.30, 0.10),   # os dois tomam posse
    (9.58, 11.93, 0.10),  # uma cadeira
    (12.22, 17.72, 0.08), # discurso / tá ok
    (17.96, 21.39, 0.08), # cara ou coroa
    (21.53, 24.98, 0.10), # churrasco / motociata
    (25.18, 26.55, 1.80), # MAS O PIOR... (pausa do rehook)
    (26.82, 29.47, 0.05), # cachorro do Palácio
    (29.65, 36.23, 0.10), # ping-pong
    (36.49, 37.75, 0.60), # fugiu
    (38.03, 39.98, 0.10), # Brasil parou
    (40.22, 43.31, 0.08), # voltou, colo dos dois
    (43.50, 45.04, 0.08), # Trovãozinho
    (45.19, 47.60, 0.05), # decisão unânime
    (47.70, 49.50, 0.10), # aprovação 100%
    (49.72, 52.03, 1.00), # CTA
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

cs = lambda i: max(0.0, place[i] - 0.04)  # corte logo antes da fala
cuts = [0.0, tgt(2.0), cs(1), cs(2), cs(3), cs(4), cs(5), cs(6), cs(7),
        place[7] + (CLIPS[7][1] - CLIPS[7][0]) / TEMPO + 0.35, cs(8)]
beats = [29.65, 30.25, 30.95, 31.6, 32.3, 32.9, 33.6, 34.2, 34.9, 35.5]
cuts += [tgt(b) if i else cs(9) for i, b in enumerate(beats)]
cuts += [cs(10), cs(11), cs(12), cs(13), cs(14), cs(15), cs(16)]
assert len(cuts) == 28, len(cuts)
durs = [b - a for a, b in zip(cuts, cuts[1:] + [TOTAL])]
ev = {
    'gavel': tgt(8.15) - cuts[3],
    'tok': tgt(17.2) - cuts[5],
    'moto': tgt(23.87) - cuts[7],
}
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
    if 11 <= i <= 20: events.append(('pop', c, 0.18))       # ping-pong
    else: events.append(('whoosh', c, 0.22))
events += [('whoosh', cuts[5] + 2.2, 0.22), ('whoosh', cuts[5] + ev['tok'] - 0.05, 0.22)]
seal_pops = [0.05, cuts[2] + 0.6, cuts[3] + ev['gavel'] + 0.05, cuts[4] + 0.1, cuts[6] + 0.5, cuts[21] + 0.55, cuts[24] + 0.1, cuts[25] + 0.2, cuts[27] + 0.15, cuts[27] + 0.3]
for p in seal_pops: events.append(('pop', p, 0.25))
events += [('gavel', cuts[3] + ev['gavel'] - 0.05, 0.45), ('coin', cuts[6], 0.30),
           ('suspense', cuts[8], 0.55), ('bark', cuts[10] + 0.2, 0.30), ('bark', cuts[23] + 0.1, 0.25),
           ('party', cuts[25], 0.30), ('party', cuts[26], 0.28)]
# multidão em loop durante o rehook
crowd_len = cuts[10] - cuts[8]
for name, at, vol in events: sfx(name, at, vol)
sfx('crowd', cuts[8], 0.32, loop_to=crowd_len)
sfx('crowd', cuts[22] + 0.1, 0.12, loop_to=2.0)  # Brasil parou (bem baixo)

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
