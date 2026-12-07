"""Narração do vídeo 18 (Kokoro pm_alex, voz fina aprovada, mais lenta e emotiva) + áudio da vó (pf_dora envelhecida)"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
N, V = 'n', 'vo'
LINES = [
    ('l00', 'E se você descobrisse que a sua namorada... era um homem?', 0.85, N),
    ('l01', 'Vocês se conheceram na internet. Ela era linda, carinhosa... e sempre sabia o que dizer.', 0.92, N),
    ('l02', 'Seis meses de conversa. Bom dia todo dia. Mas áudio? Nunca.', 0.9, N),
    ('l03', 'Chamada de vídeo? A câmera dela tava sempre quebrada.', 0.9, N),
    ('l04', 'Encontro? Sempre aparecia um imprevisto na última hora.', 0.9, N),
    ('l05', 'Mas você tava apaixonado. E quem tá apaixonado... não enxerga.', 0.86, N),
    ('l06', 'Até que um dia, ela pediu um pix. Uma emergência.', 0.88, N),
    ('l07', 'E você mandou. Sem pensar duas vezes.', 0.88, N),
    ('l08', 'Mas o pior... ainda estava por vir.', 0.8, N),
    ('l09', 'Você pesquisou a foto dela... e achou o perfil de outra pessoa. Uma modelo, de outro país.', 0.92, N),
    ('l10', 'E do outro lado da tela... tinha um homem. Fazendo isso com dezenas de pessoas.', 0.88, N),
    ('l11', 'Seis meses de carinho. E nada daquilo era real.', 0.82, N),
    ('l12', 'O que mais doeu não foi o dinheiro. Foi amar alguém... que nunca existiu.', 0.82, N),
    ('l13', 'Então, se alguém nunca aparece... talvez seja porque não existe.', 0.8, N),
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
    s, sr = k.create(text, voice=VOICE[who], speed=sp * 1.06, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAINS[who], '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
