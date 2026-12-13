"""Narração Pixel Ninja especial (ataque da raposa) — Kokoro pm_alex (voz da série) + voz do Walla (vilão, grave com eco)."""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
CHAIN = "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0"
CHAIN_W = "asetrate=24000*0.9,aresample=44100,atempo=1.11,highpass=f=60,equalizer=f=180:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,aecho=0.8:0.55:70|140:0.3|0.18,volume=2.4"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
def say(text, sp, tag, voice='pm_alex', chain=None):
    s, sr = k.create(text, voice=voice, speed=sp * 1.12, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 300): idx[-1] + 700]
    raw = os.path.join(OUT, tag + '_raw.wav'); fx = os.path.join(OUT, tag + '.wav'); sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', chain or CHAIN, '-ac', '1', fx], check=True)
    a, r = sf.read(fx); return a, r
LINES = {
    's00': [('Píxel Ninja... especial!', 0.4, None), ('O dia em que o infiltrado atacou a aldeia.', 0, 't')],
    's01': [('Lembra do espião que o Guilherme mandou pra ânbu?', 0.4, None), ('Todo mundo desconfiava de todo mundo...', 0.4, None), ('mas ninguém desconfiou do Uála.', 0, 'w')],
    's02': [('O Uála era o infiltrado.', 0.5, None), ('E naquela noite...', 0.4, None), ('ele despertou um Sharingan diferente.', 0, 'sh')],
    's03': [('Um Sharingan capaz de controlar...', 0.3, None), ('a raposa de nove caudas!', 0, 'fx')],
    's04': [('Ele foi atrás do Roger, o djintchuríki da nove caudas.', 0.5, None), ('O Roger nem viu o que aconteceu.', 0, 'gj')],
    's05': [('Com um genjutsu, o Uála prendeu o Roger...', 0.4, None), ('e arrancou a raposa de dentro dele!', 0, 'ex')],
    's06': [('E a raposa... ficou gigante!', 0, 'big')],
    's07': [('Controlada pelo Sharingan...', 0.3, None), ('ela atacou a aldeia!', 0, 'at')],
    's08': [('Casas destruídas... fogo pra todo lado...', 0.4, None), ('todo mundo correndo!', 0, 'run')],
    's09': [('Até que alguém apareceu...', 0.4, None), ('o líder da ânbu...', 0.4, 'kz'), ('Kazer!', 0, 'kz2')],
    'wv1': [('Você acha que pode me parar?', 0, None)],
    'k1': [('Eu protejo essa aldeia.', 0, None)],
    's12': [('Os dois se enfrentaram!', 0.4, None), ('Kunai contra kunai...', 0.4, 'ku'), ('espada contra Sharingan!', 0, 'sw')],
    's13': [('O Uála mandou a raposa pra cima do Kazer...', 0.4, None), ('mas ele desviou de tudo!', 0, 'dv')],
    's14': [('Aí o Kazer juntou todo o chakra na mão...', 0, None)],
    'kc': [('Tchidôri!', 0, None)],
    's15': [('Ele correu pra cima do Uála...', 0.4, None), ('e os dois ataques se chocaram!', 0, 'cl')],
    's16': [('Mas o Tchidôri do Kazer...', 0.4, None), ('ainda era pequeno demais.', 0, 'pq')],
    's17': [('O Kazer perdeu...', 0.6, None), ('por enquanto.', 0, 'pe')],
    'wv2': [('Volta quando for forte de verdade.', 0, None)],
    's19': [('Agora... quem decide o poder do Tchidôri...', 0.3, None), ('é você!', 0, 'vc')],
    's20': [('Cada seguidor:', 0.2, None), ('mais cinco de poder!', 0.5, 'seg'), ('Cada curtida: mais um!', 0.5, 'cur'), ('Cada salvamento: mais três!', 0.5, 'sal'), ('E cada compartilhamento...', 0.2, 'com'), ('mais dez!', 0, 'com2')],
    's21': [('No próximo episódio, o Kazer volta...', 0.3, None), ('com o Tchidôri do tamanho que vocês fizerem!', 0, 'px')],
    's22': [('Segue, curte, salva e compartilha!', 0, None)],
}
CHAIN_K = "asetrate=24000*0.96,aresample=44100,atempo=1.04,highpass=f=70,equalizer=f=2400:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.3"
VOICE = {'wv1': ('pm_santa', CHAIN_W, 0.82), 'wv2': ('pm_santa', CHAIN_W, 0.82), 'k1': ('pm_santa', CHAIN_K, 0.86), 'kc': ('pm_santa', CHAIN_K.replace('volume=2.3', 'aecho=0.8:0.5:60|120:0.3|0.15,volume=2.6'), 0.7)}
res, marks = {}, {}
for key, segs in LINES.items():
    parts, t, mk = [], 0.0, {}
    for j, (text, gap, m) in enumerate(segs):
        vv = VOICE.get(key); a, sr = say(text, vv[2], f'{key}_s{j}', vv[0], vv[1]) if vv else say(text, 1.04, f'{key}_s{j}'); d = len(a) / sr
        if m is not None: mk[str(m)] = round(t, 3)
        parts += [a, np.zeros(int(gap * sr))]; t += d + gap
    out = np.concatenate(parts); sf.write(os.path.join(OUT, key + '.wav'), out, sr)
    res[key] = round(len(out) / sr, 3); marks[key] = mk
json.dump(marks, open(os.path.join(D, 'marks.json'), 'w'), indent=1)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1); print(res, 'total', round(sum(res.values()), 1))
