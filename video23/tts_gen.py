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
    'l00': [('Píxel Ninja... episódio dois.', 0.2, None), ('E vocês vieram!', 0, None)],
    'l01': [('Catorze ninjas já moram na aldeia.', 0.2, None), ('Bora conhecer cada um!', 0, None)],
    'r00': [('Primeiro a chegar: Uakíya!', 0.15, None), ('Ferreiro do clã Riúga.', 0.2, None), ('Pediu pra ser Rokague...', 0.15, None), ('e conseguiu!', 0, 'hk')],
    'r01': [('Bléck Uáite.', 0.1, None), ('Ninja do clã Utirra, e fundador da aldeia!', 0, None)],
    'r02': [('Josué.', 0.1, None), ('Mais um ninja Utirra, também fundador!', 0, None)],
    'r03': [('Kazer entrou pra ANBU...', 0.1, None), ('a tropa secreta do clã Utirra.', 0, None)],
    'r04': [('Lônli não escolheu clã nenhum...', 0.15, None), ('porque quer entrar na Akatsuki.', 0, 'ak')],
    'r05': [('Rian.', 0.1, None), ('Ninja Utirra, e fundador!', 0, None)],
    'r06': [('Daniel.', 0.1, None), ('Outro ninja Utirra na área!', 0, None)],
    'r07': [('Bruno.', 0.1, None), ('Ninja Utirra, parceiro de clã do Rian!', 0, None)],
    'r08': [('Clarissi.', 0.1, None), ('Curandeiro do clã Sendju.', 0.15, None), ('Se machucou? Já sabe onde ir!', 0, None)],
    'r09': [('Caetano.', 0.1, None), ('Médico do clã Uzumaki...', 0.15, None), ('e fecha os dez fundadores!', 0, 'f10')],
    'r10': [('Róger chegou com a raposa de nove caudas...', 0.15, None), ('um jinchuriki na aldeia!', 0, None)],
    'r11': [('Guilherme, líder da Guilda da Forja,', 0.1, None), ('chegou com uma oficina portátil...', 0.1, None), ('puxada por dois touros!', 0, 'bull')],
    'r12': [('Heitor.', 0.1, None), ('Ninja do clã Uzumaki!', 0, None)],
    'r13': [('E Rênri.', 0.1, None), ('Ninja Utirra...', 0.15, None), ('que promete ser um futuro renegado.', 0, None)],
    'l03': [('O clã Utirra dominou:', 0.2, None), ('oito ninjas!', 0, None)],
    'l05': [('E a votação deu...', 0.35, None), ('escola ninja!', 0.2, 'esc'), ('Quatro a zero.', 0, None)],
    'l06': [('Mas três moradores falaram da Akatsuki...', 0.3, None), ('Isso... a gente resolve no próximo episódio.', 0, 'nx')],
    'l08': [('E agora, nova votação!', 0.25, None), ('O rosto do Rokague no monte...', 0.35, 'm'), ('ou um hospital?', 0, 'h')],
    'l07': [('Quer a sua casa?', 0.1, None), ('Segue e comenta o seu nome!', 0, None)],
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
