"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
L, C = 'voce', 'cel'
LINES = [
    ('l00', 'E se o seu celular virasse uma pessoa de verdade?', 1.0, L),
    ('l01', 'Você acorda... e ele tá sentado na sua cama.', 1.02, L),
    ('c1', 'Bom dia! Você dormiu às três da manhã. De novo.', 1.0, C),
    ('l02', 'Primeiro problema: ele lembra de tudo.', 1.02, L),
    ('c2', 'Você pesquisou como ficar rico dormindo, quarenta vezes.', 1.02, C),
    ('l03', 'Na escola, ele sentou do seu lado... e mostrou suas fotos pra turma inteira.', 1.08, L),
    ('l04', 'No almoço, ele só comia... tomada.', 1.0, L),
    ('l05', 'E toda vez que chegava mensagem... ele vibrava inteiro!', 1.05, L),
    ('l06', 'Mas o pior... ainda estava por vir.', 0.92, L),
    ('l07', 'A bateria dele chegou em um por cento.', 1.0, L),
    ('p0', 'Sofá!', 1.1, L), ('p1', 'Gaveta!', 1.1, L), ('p2', 'Mochila!', 1.1, L), ('p3', 'Debaixo da cama!', 1.1, L),
    ('l08', 'Achei! Mas era o carregador... do celular antigo.', 1.02, L),
    ('l09', 'Zero por cento. Ele apagou no meio da sala.', 1.0, L),
    ('l10', 'Sem celular, você saiu de casa... e descobriu o mundo real.', 1.02, L),
    ('l11', 'Jogou bola, conversou com gente de verdade, viu o pôr do sol...', 1.05, L),
    ('l12', 'Quando você voltou, ele tinha carregado... e tava com ciúmes!', 1.05, L),
    ('c3', 'Quem é esse tal de mundo real?', 0.98, C),
    ('l13', 'E você? Ficaria com o seu celular... ou com o mundo real? Comenta!', 1.08, L),
]
VOICE = {L: 'pm_alex', C: 'pm_santa'}
CHAINS = {
    L: "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
    C: "asetrate=24000*1.08,aresample=44100,atempo=0.9259,flanger=delay=3:depth=2:speed=0.5,aecho=0.8:0.85:7:0.35,highpass=f=120,equalizer=f=2500:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
}
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text, sp, who in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text.lstrip('.'), voice=VOICE[who], speed=min(1.45, sp * 1.22), lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAINS[who], '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
