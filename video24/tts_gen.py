"""Narração Pixel Ninja ep. 2 — Kokoro pm_alex, voz fina aprovada. Falas com nomes são montadas em trechos (marcas de tempo)."""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
CHAIN = "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
def say(text, sp, tag):
    s, sr = k.create(text, voice='pm_alex', speed=sp * 1.12, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 300): idx[-1] + 700]
    raw = os.path.join(OUT, tag + '_raw.wav'); fx = os.path.join(OUT, tag + '.wav'); sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', fx], check=True)
    a, r = sf.read(fx); return a, r
# cada fala = lista de (texto, pausa depois, marca)
LINES = {
    'l00': [('Píxel Ninja... episódio três!', 0.3, None), ('Bora dar uma volta na aldeia?', 0, None)],
    'lw': [('Olha só... a escola ninja...', 0.35, None), ('as casas de cada morador...', 0.35, None), ('tá ficando linda!', 0, None)],
    'l01': [('E a aldeia cresceu...', 0.2, None), ('chegaram quatro ninjas novos!', 0, None)],
    'r14': [('Víni.', 0.12, None), ('Ninja!', 0.15, None), ('Pediu tanto pra entrar... que entrou!', 0, None)],
    'r15': [('Lélson.', 0.12, None), ('Curandeiro viajante do clã Sendju!', 0, None)],
    'r16': [('Kôen.', 0.12, None), ('Ninja do clã Riúga!', 0, None)],
    'r17': [('E Gabriel.', 0.12, None), ('O guerreiro mais forte do clã Riúga!', 0, None)],
    'rv': [('E olha só...', 0.25, None), ('dois viajantes misteriosos chegaram na aldeia!', 0.3, 'v'), ('Ninguém sabe quem são...', 0, 'q')],
    'l02': [('Agora o clã Riúga tem três ninjas...', 0.2, None), ('junto com o Rokague, Uakíya!', 0, None)],
    'l03': [('E Bruno e Rian...', 0.2, None), ('viraram dupla!', 0.2, 'dp'), ('Igual Itátchi e Xisúi.', 0, None)],
    'l04': [('E a votação deu...', 0.35, None), ('hospital!', 0.2, 'esc'), ('Quatro a um.', 0, None)],
    'l05': [('Agora Clarissi, Caetano e Lélson...', 0.15, None), ('já têm onde trabalhar!', 0, None)],
    'l06': [('Mas a Akatsuki...', 0.3, None), ('continua de olho.', 0, None)],
    'l07': [('E agora, nova votação!', 0.25, None), ('Um parque...', 0.35, 'm'), ('ou o centro da ANBU... no subsolo?', 0, 'h')],
    'l08': [('Quer a sua casa?', 0.1, None), ('Segue e comenta o seu nome!', 0, None)],
}
res, marks = {}, {}
for key, segs in LINES.items():
    parts, t, mk = [], 0.0, {}
    for j, (text, gap, m) in enumerate(segs):
        a, sr = say(text, 1.04, f'{key}_s{j}'); d = len(a) / sr
        if m is not None: mk[str(m)] = round(t, 3)
        parts += [a, np.zeros(int(gap * sr))]; t += d + gap
    out = np.concatenate(parts); sf.write(os.path.join(OUT, key + '.wav'), out, sr)
    res[key] = round(len(out) / sr, 3); marks[key] = mk
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1); json.dump(marks, open(os.path.join(D, 'marks.json'), 'w'), indent=1)
print(res, 'total', round(sum(res.values()), 1)); print(marks)
