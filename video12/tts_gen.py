"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
L, B, P = 'leo', 'bia', 'pai'
LINES = [
    ('l00', 'E se você pegasse a sua namorada... com o seu melhor amigo?', 1.0, L),
    ('l01', 'Tudo começou quando ela passou a esconder o celular.', 1.02, L),
    ('l02', 'Toda vez que você chegava perto... ela desligava a tela.', 1.02, L),
    ('l03', 'E o seu melhor amigo? Sumiu. Não respondia nem o bom dia.', 1.05, L),
    ('l04', 'Até que, num sábado, você viu os dois juntos... cochichando na padaria.', 1.05, L),
    ('l05', 'Foi aí que você ativou o modo detetive.', 0.98, L),
    ('l06', 'Pista número um: ela comprou um bolo enorme.', 1.02, L),
    ('l07', 'Pista número dois: ele tava carregando uma sacola cheia de balões.', 1.05, L),
    ('l08', 'Pista número três: você ouviu ela cochichando...', 1.02, L),
    ('j1', 'Ele não pode descobrir de jeito nenhum!', 1.05, B),
    ('l09', 'Mas o pior... ainda estava por vir.', 0.92, L),
    ('l10', 'Na sexta, ela te chamou pra ir na casa do seu amigo.', 1.02, L),
    ('l11', 'Você entrou pronto pra brigar... e a luz tava apagada.', 1.02, L),
    ('sur', 'Surpresa!', 1.0, L),
    ('l12', 'Era a sua festa de aniversário surpresa!', 1.0, L),
    ('l13', 'O bolo, os balões, o segredo... era tudo pra você.', 1.02, L),
    ('l14', 'E você ali, quase chorando... de vergonha.', 1.0, L),
    ('l15', 'E você? Teria desconfiado também? Comenta aí!', 1.05, L),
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
# 'Surpresa!' gritado por várias vozes ao mesmo tempo
extra = []
for i, (v, ch) in enumerate([('pf_dora', B), ('pm_santa', P), ('pm_alex', L)]):
    s2, sr2 = k.create('Surpresa!', voice=v, speed=1.1, lang='pt-br'); rawp = os.path.join(OUT, f'sur{i}_raw.wav'); sf.write(rawp, s2, sr2)
    outp = os.path.join(OUT, f'sur{i}.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', rawp, '-af', CHAINS[ch], '-ac', '1', outp], check=True); extra.append(outp)
outs = os.path.join(OUT, 'sur.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *sum([['-i', e] for e in extra], []), '-i', os.path.join(OUT, 'sur_single.wav') if False else extra[0], '-filter_complex', '[0][1]amix=inputs=2:normalize=0[a];[a][2]amix=inputs=2:normalize=0,volume=0.9[o]', '-map', '[o]', outs], check=True)
res['sur'] = round(sf.info(outs).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
