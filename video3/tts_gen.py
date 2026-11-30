"""Gera a narração completa com Kokoro (pm_alex), fala por fala, e grava narr.js com as durações."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
VOICE, SPEED = 'pm_alex', 0.92

HOOK = [
    'Imagine olhar pro céu, numa noite comum...',
    '...e ver isso.',
    'Um buraco negro. Silencioso... invisível... e vindo na nossa direção.',
    'Ele não brilha. Ele não faz barulho. Ele só puxa.',
    'Os oceanos começam a subir. As ondas chegam a centenas de metros.',
    'E a Terra... começa a ser esticada.',
    'Isso é o que aconteceria se um buraco negro passasse pelo nosso Sistema Solar.',
    'Fica até o final.',
]
END = [
    'A boa notícia? O buraco negro mais próximo que conhecemos está a mais de 1.500 anos-luz.',
    'Mas o universo... é cheio de surpresas.',
    'Ele se chama Gaia BH1, e foi descoberto em 2022.',
    'E você? Teria coragem de olhar pro céu? Me conta aqui nos comentários.',
]
# falas dos capítulos: lidas do story.js
story = open(os.path.join(D, 'story.js'), encoding='utf-8').read()
chap_part = story[story.index('const CHAPTERS'):story.index('// FINAL')]
SHOTS = re.findall(r"\[\d+, '((?:[^'\\]|\\.)*)'", chap_part)
SHOTS = [s.replace("\\'", "'") for s in SHOTS]
assert len(SHOTS) == 66, len(SHOTS)

NUM = [
    ('93 bilhões', 'noventa e três bilhões'), ('99,8%', 'noventa e nove vírgula oito por cento'),
    ('4,6 bilhões', 'quatro vírgula seis bilhões'), ('100 milhões', 'cem milhões'), ('10 vezes', 'dez vezes'),
    ('250 milhões de km', 'duzentos e cinquenta milhões de quilômetros'), ('60 km', 'sessenta quilômetros'),
    ('10 sóis', 'dez sóis'), ('1 milhão de km', 'um milhão de quilômetros'), ('1.500', 'mil e quinhentos'),
    ('BH1', 'B H um'), ('2022', 'dois mil e vinte e dois'), ('"', ''),
]
def speakable(s):
    for a, b in NUM: s = s.replace(a, b)
    return s.strip('.').strip() if s.startswith('...') else s

k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
CHAIN = "asetrate=24000*0.86,aresample=44100,atempo=1.1628,equalizer=f=110:t=q:w=1:g=5,equalizer=f=3200:t=q:w=1:g=2.5,aecho=0.85:0.6:45|90:0.16|0.08"
def make(key, text):
    raw = os.path.join(OUT, key + '_raw.wav'); out = os.path.join(OUT, key + '.wav')
    if not os.path.exists(out):
        s, sr = k.create(speakable(text), voice=VOICE, speed=SPEED, lang='pt-br')
        # corta silêncio nas pontas
        thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
        s = s[max(0, idx[0] - 600): idx[-1] + 1200]
        sf.write(raw, s, sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    return sf.info(out).duration

res = {'hook': [], 'shots': [], 'end': []}
for i, tx in enumerate(HOOK): res['hook'].append([make(f'h{i:02d}', tx), tx])
for i, tx in enumerate(SHOTS): res['shots'].append([make(f's{i:02d}', tx), tx])
for i, tx in enumerate(END): res['end'].append([make(f'e{i:02d}', tx), tx])
tot = sum(d for part in res.values() for d, _ in part)
open(os.path.join(D, 'narr.js'), 'w', encoding='utf-8').write('window.NARR = ' + json.dumps(res, ensure_ascii=False) + ';\n')
print('falas', sum(len(v) for v in res.values()), 'total fala %.1fs' % tot)
print('maior fala de cena %.1fs' % max(d for d, _ in res['shots']))
