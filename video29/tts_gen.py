"""Narração Pixel Ninja ep. 5 — Kokoro pm_alex, voz fina aprovada. Falas com nomes são montadas em trechos (marcas de tempo)."""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
CHAIN = "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
def say(text, sp, tag, voice='pm_alex', chain=None):
    s, sr = k.create(text, voice=voice, speed=sp * 1.12, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 300): idx[-1] + 700]
    raw = os.path.join(OUT, tag + '_raw.wav'); fx = os.path.join(OUT, tag + '.wav'); sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', chain or CHAIN, '-ac', '1', fx], check=True)
    a, r = sf.read(fx); return a, r
# cada fala = lista de (texto, pausa depois, marca)
LINES = {
    'l00': [('Píxel Ninja... episódio cinco!', 0, None)],
    'l01': [('E a votação deu...', 0.35, None), ('Vale do Fim!', 0.25, 'esc'), ('Três a dois!', 0, None)],
    'l02': [('Agora... os djintchuríki!', 0, None)],
    'j1': [('Black White pediu a de uma cauda...', 0.25, None), ('e levou!', 0, 'ok')],
    'j2': [('Wakiya fica com a de duas caudas...', 0.3, None), ('e ainda ganhou uma foice de dois lados!', 0, 'fo')],
    'j7': [('Gabriel...', 0.2, None), ('é o das sete caudas!', 0, 'ok')],
    'j8': [('Mas a de oito caudas...', 0.25, None), ('deu briga!', 0.3, 'br'), ('Kazer, Rian e Bruno... os três querem ela!', 0, 'tr')],
    'j9': [('O Uála pediu a de nove...', 0.25, None), ('mas essa já tem dono!', 0, 'dn')],
    'jr': [('E o Roger agora tem o manto da raposa...', 0.3, 'mt'), ('e o Sharingan de dois tomoe!', 0, 'sh')],
    'lv': [('E ainda tem vaga:', 0.25, None), ('três, quatro, cinco e seis caudas!', 0, 'vg')],
    'ua': [('Enquanto isso...', 0.3, None), ('lá no centro da ânbu...', 0, None)],
    'k': [('Agentes...', 0.4, None), ('o Guilherme mandou um espião pra dentro da ânbu.', 0.6, 'ak'), ('Ele pode estar aqui...', 0.35, 'inf'), ('agora mesmo.', 0.6, 'vg'),
          ('Fiquem de olho.', 0.4, 'al'), ('Ninguém confia em ninguém.', 0, 'pr')],
    'l06': [('E a votação de hoje:', 0.25, None), ('quem fica com a oito caudas?', 0.3, 'q'), ('Kazer...', 0.3, 'kz'), ('Rian...', 0.3, 'ri'), ('ou Bruno?', 0, 'bn')],
    'l07': [('Quer a sua casa?', 0.1, None), ('Segue e comenta o seu nome!', 0, None)],
}
CHAIN_K = "asetrate=24000*0.96,aresample=44100,atempo=1.04,highpass=f=70,equalizer=f=2400:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,aecho=0.8:0.5:45|90:0.25|0.14,volume=2.3"
VOICE = {'k': ('pm_santa', CHAIN_K, 0.86)}
res, marks = {}, {}
for key, segs in LINES.items():
    parts, t, mk = [], 0.0, {}
    for j, (text, gap, m) in enumerate(segs):
        vv = VOICE.get(key); a, sr = say(text, vv[2], f'{key}_s{j}', vv[0], vv[1]) if vv else say(text, 1.04, f'{key}_s{j}'); d = len(a) / sr
        if m is not None: mk[str(m)] = round(t, 3)
        parts += [a, np.zeros(int(gap * sr))]; t += d + gap
    out = np.concatenate(parts); sf.write(os.path.join(OUT, key + '.wav'), out, sr)
    res[key] = round(len(out) / sr, 3); marks[key] = mk
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1); json.dump(marks, open(os.path.join(D, 'marks.json'), 'w'), indent=1)
print(res, 'total', round(sum(res.values()), 1)); print(marks)
