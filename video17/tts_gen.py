"""Narração do vídeo 17 (Kokoro pm_alex, voz fina aprovada, mais lenta e emotiva) + áudio da vó (pf_dora envelhecida)"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
N, V = 'n', 'vo'
LINES = [
    ('l00', 'O que pesa mais?', 0.82, N),
    ('l01', 'Uma mochila cheia de livros...', 0.85, N),
    ('l02', 'ou mandar mensagem pra pessoa que você gosta... e ela não responder?', 0.88, N),
    ('l03', 'Você escreve, apaga, e escreve de novo. Dez vezes. Até ficar perfeito.', 0.92, N),
    ('l04', 'Entregue. Visualizado. E nada.', 0.8, N),
    ('l05', 'Mas ela tá online. Postando story. Rindo com todo mundo... menos com você.', 0.9, N),
    ('l06', 'Três horas depois, finalmente, chega a resposta.', 0.88, N),
    ('vo1', 'Ah. Tá.', 0.85, V),
    ('l07', 'Só isso. Duas palavras... pra quem escreveu um texto inteiro.', 0.88, N),
    ('l08', 'E mesmo assim, você relê. Procurando um carinho que não tá ali.', 0.86, N),
    ('l09', 'A mochila, você tira das costas quando chega em casa.', 0.88, N),
    ('l10', 'Mas esse peso... você leva pra cama. Todo dia.', 0.8, N),
    ('l11', 'Então escuta: quem quer ficar, responde.', 0.84, N),
    ('l12', 'E você merece alguém... que tenha vontade de falar com você.', 0.8, N),
]
VOICE = {N: 'pm_alex', V: 'pf_dora'}
CHAINS = {
    N: "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,aecho=0.8:0.4:60:0.12,volume=2.0",
    # menina: voz seca e fria
    V: "asetrate=24000*1.04,aresample=44100,atempo=0.9615,highpass=f=200,lowpass=f=5000,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.2",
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
