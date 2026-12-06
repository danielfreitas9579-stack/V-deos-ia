"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
L, DR = 'voce', 'doc'
LINES = [
    ('l00', 'E se você sofresse um acidente... e ficasse em coma por dez anos?', 1.0, L),
    ('l01', 'Um segundo olhando o celular... e tudo apagou.', 0.98, L),
    ('l02', 'Você acorda num quarto de hospital. Tudo parece normal...', 1.0, L),
    ('d1', 'Bem-vindo de volta! Hoje é primeiro de março... de dois mil e trinta e seis.', 1.0, DR),
    ('l03', 'Dez anos. Você perdeu dez anos.', 0.95, L),
    ('l04', 'A sua mãe entra no quarto... com o cabelo branquinho.', 1.0, L),
    ('l05', 'Seu irmão mais novo? Agora é mais alto que você... e tem barba!', 1.05, L),
    ('l06', 'O seu celular virou peça de museu.', 1.0, L),
    ('l07', 'E os carros... andam sozinhos.', 0.98, L),
    ('l08', 'Mas o pior... ainda estava por vir.', 0.92, L),
    ('l09', 'Você abre as suas redes sociais...', 1.0, L),
    ('l10', 'Cento e oitenta mil mensagens não lidas.', 1.0, L),
    ('l11', 'E a sua última foto... virou meme no mundo inteiro.', 1.02, L),
    ('l12', 'Você virou o famoso... cara que dormiu dez anos.', 1.0, L),
    ('l13', 'Agora tem até figurinha sua no celular de todo mundo.', 1.02, L),
    ('l14', 'E você? O que faria primeiro depois de dez anos? Comenta aí!', 1.05, L),
]
VOICE = {L: 'pm_alex', DR: 'pm_santa'}
CHAINS = {
    L: "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
    DR: "asetrate=24000*0.9,aresample=44100,atempo=1.1111,equalizer=f=120:t=q:w=1:g=4,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=2.0",
}
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text, sp, who in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text.lstrip('.'), voice=VOICE[who], speed=min(1.45, sp * 1.12), lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAINS[who], '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
