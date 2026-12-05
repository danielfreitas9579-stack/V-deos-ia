"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
L, B, P = 'leo', 'bia', 'pai'
LINES = [
    ('l00', 'Minha irmã me dedurou... e eu virei um mentalista.', 1.0, L),
    ('l01', 'Uma da manhã. Eu tava na partida da minha vida...', 1.05, L),
    ('l02', 'até que a minha irmã viu a luz.', 1.0, L),
    ('b1', 'Paaaai!', 0.9, B),
    ('l03', 'Meu pai é policial investigativo. Em dois segundos: celular confiscado.', 1.08, L),
    ('l04', 'Ele guardou na gaveta do quarto dele. E o meu pai... percebe tudo.', 1.05, L),
    ('l05', 'Foi aí que eu ativei o modo mentalista.', 0.98, L),
    ('l06', 'Pai: sono pesado depois da meia-noite. Corredor: três tábuas que rangem. E o maior problema... a Bia.', 1.08, L),
    ('l07', 'Se eu não posso passar pela Bia... eu uso a Bia.', 0.98, L),
    ('l08', 'Noite um: pisei na tábua de propósito.', 1.05, L),
    ('b2', 'Paaaai! Ele tá pegando o celular!', 1.0, B),
    ('l09', 'Meu pai chegou correndo... e eu tava só tomando água.', 1.05, L),
    ('l10', 'Noite dois: escovando os dentes.', 1.02, L),
    ('l11', 'Noite três: eu tava dormindo de verdade.', 1.02, L),
    ('l12', 'Mas como ela vigiava a noite toda? Com o celular dela.', 1.05, L),
    ('l13', 'Três noites acordando a casa inteira? Celular confiscado.', 1.05, L),
    ('l14', 'E eu? Flagrado três vezes sendo inocente... meu pai me devolveu o celular por bom comportamento.', 1.1, L),
    ('l15', 'O método infalível não é roubar o celular... é fazer o seu pai te devolver.', 1.02, L),
    ('p1', 'Eu sei o que você fez.', 0.85, P),
    ('l16', 'Parte dois? Comenta: quem é mais esperto, eu ou o meu pai?', 1.08, L),
]
VOICE = {L: 'pm_alex', B: 'pf_dora', P: 'pm_santa'}
CHAINS = {
    L: "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
    B: "asetrate=24000*1.28,aresample=44100,atempo=0.78125,highpass=f=150,equalizer=f=3500:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
    P: "asetrate=24000*0.84,aresample=44100,atempo=1.1905,equalizer=f=110:t=q:w=1:g=5,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,aecho=0.8:0.5:50|100:0.18|0.09,volume=1.8",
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
