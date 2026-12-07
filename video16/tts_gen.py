"""Narração do vídeo 16 (Kokoro pm_alex, voz fina aprovada, mais lenta e emotiva) + áudio da vó (pf_dora envelhecida)"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
N, V = 'n', 'vo'
LINES = [
    ('l00', 'O que pesa mais?', 0.82, N),
    ('l01', 'Uma mochila cheia de livros...', 0.85, N),
    ('l02', 'ou uma mensagem que você deixou pra responder depois?', 0.88, N),
    ('l03', 'Era só um áudio da sua vó.', 0.88, N),
    ('vo1', 'Oi, meu amor. Tô com saudade. Quando você vem me ver?', 0.8, V),
    ('l04', 'Você ouviu. Mas tava cansado. E pensou: amanhã eu respondo.', 0.9, N),
    ('l05', 'O amanhã virou semana. A semana virou mês.', 0.86, N),
    ('l06', 'E toda tarde, ela abria a conversa... e via só: visualizado.', 0.88, N),
    ('l07', 'Até que um dia, o seu celular tocou. Mas não era ela.', 0.86, N),
    ('l08', 'Era a sua mãe. Com a voz baixinha.', 0.82, N),
    ('l09', 'E aquele áudio... virou o último.', 0.78, N),
    ('l10', 'Hoje, você daria tudo pra ouvir aquela voz de novo. Só pra dizer: eu também tô com saudade, vó.', 0.86, N),
    ('l11', 'Não deixa pra amanhã. Responde hoje. Liga hoje.', 0.84, N),
    ('l12', 'Porque tem gente... que não pode esperar.', 0.78, N),
]
VOICE = {N: 'pm_alex', V: 'pf_dora'}
CHAINS = {
    N: "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,aecho=0.8:0.4:60:0.12,volume=2.0",
    # vó: mais grave, trêmula e com som de áudio de celular
    V: "asetrate=24000*0.93,aresample=44100,atempo=1.0753,vibrato=f=5.5:d=0.18,highpass=f=300,lowpass=f=3400,equalizer=f=1500:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.2",
}
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text, sp, who in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text, voice=VOICE[who], speed=sp * 0.92, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAINS[who], '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
