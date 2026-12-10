"""Narração Pixel Ninja ep. 2 — Kokoro pm_alex, voz fina aprovada. Falas com nomes são montadas em trechos (marcas de tempo)."""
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
    'l00': [('Píxel Ninja... episódio quatro!', 0, None)],
    'l01': [('E a votação deu...', 0.35, None), ('centro da ânbu, no subsolo!', 0.2, 'esc'), ('Sete a zero!', 0, None)],
    'l02': [('E quem comanda a ânbu...', 0.25, None), ('é o Kazer!', 0, 'kz')],
    'ua': [('Enquanto isso...', 0.3, None), ('lá embaixo, no centro da ânbu...', 0, None)],
    'k': [('Atenção, agentes.', 0.5, None), ('Recebemos uma informação...', 0.35, None), ('a Akatsuki está de olho na nossa aldeia.', 0.6, 'ak'),
          ('E pode ter infiltrados... entre os moradores.', 0.6, 'inf'), ('Por isso, a partir de hoje, a ânbu vigia tudo.', 0.3, 'vg'), ('Dia e noite.', 0.7, None),
          ('Se a Akatsuki atacar...', 0.5, 'al'), ('a gente vai estar pronto.', 0, 'pr')],
    'l03': [('E chegaram seis ninjas novos!', 0, None)],
    'r20': [('Uála.', 0.12, None), ('Diz que é ninja...', 0.2, None), ('mas quer ser infiltrado da Akatsuki. Hum...', 0, None)],
    'r21': [('Rênrik.', 0.12, None), ('Ninja do clã Uzumaki!', 0, None)],
    'r22': [('Léopard.', 0.12, None), ('Ninja... que quer ser renegado.', 0, None)],
    'r23': [('Bréno queria ser Rokague...', 0.2, None), ('mas a aldeia já tem um! Então... ninja!', 0, None)],
    'r24': [('Gabriel Trindade.', 0.12, None), ('Caçador guerreiro do clã Sendju!', 0, None)],
    'r25': [('E Ândriel.', 0.12, None), ('Mais um ninja do clã Utchiha!', 0, None)],
    'l04': [('Ah... e pedidos de poder muito apelão...', 0.3, None), ('não valem!', 0.25, 'no'), ('Aqui todo mundo começa do zero.', 0, None)],
    'l05': [('Agora, atenção!', 0.25, None), ('Os oito primeiros que comentarem...', 0.2, None), ('viram djintchuríki!', 0.25, 'jc'), ('Uma besta de cauda pra cada um, de uma até oito caudas!', 0, 'bs')],
    'l06': [('E a nova votação:', 0.25, None), ('delegacia ninja...', 0.35, 'm'), ('ou o Vale do Fim?', 0, 'h')],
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
