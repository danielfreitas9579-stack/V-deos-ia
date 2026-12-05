"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
L, B, P = 'leo', 'bia', 'pai'
LINES = [
    ('l00', 'Meu irmão virou mentalista... então eu virei uma também.', 1.0, B),
    ('l01', 'Ele me fez gritar três noites à toa. E ainda pegou o meu celular.', 1.08, B),
    ('l02', 'Mas eu ouvi tudo... pela parede.', 1.0, B),
    ('l03', 'Ativando... o modo mentalista.', 0.95, B),
    ('l04', 'Ponto fraco número um: ele dorme com o celular debaixo do travesseiro.', 1.08, B),
    ('l05', 'Ponto fraco número dois: o papai é policial... e policial ama uma prova.', 1.05, B),
    ('l06', 'Primeiro passo: virar a filha perfeita.', 1.0, B),
    ('l07', 'Lavei a louça... fiz a lição... e dormi cedinho.', 1.05, B),
    ('l08', 'Resultado: celular devolvido. Por bom comportamento.', 1.05, B),
    ('l09', 'Mas o pior... ainda estava por vir.', 0.92, B),
    ('l10', 'Duas da manhã. Pulei as três tábuas que rangem... e peguei o celular dele.', 1.08, B),
    ('l11', 'Joguei a noite inteira. Bateria: dois por cento. Celular quentinho.', 1.08, B),
    ('l12', 'Devolvi pro travesseiro... e cochichei pro papai: acho que ele tá jogando.', 1.08, B),
    ('p1', 'Léo! Celular quente, bateria acabando, jogo aberto. Isso é prova!', 1.0, P),
    ('e1', 'Mas eu tava dormindo!', 1.05, L),
    ('l13', 'Celular dele: confiscado de novo.', 1.0, B),
    ('l14', 'Mentalista é bom... mas irmã mais nova é melhor.', 1.0, B),
    ('l15', 'Parte três? Comenta: quem venceu, eu ou o Léo?', 1.08, B),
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
