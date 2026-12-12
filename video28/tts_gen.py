"""Vídeo 28: despedida da turma (do Daniel) — Kokoro pm_alex, voz aprovada, num tom mais calmo."""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
NAMES = [('Alairis', 'Alaíris'), ('Adelan', 'Adelan'), ('Ayanna', 'Aiána'), ('Bernardo', 'Bernardo'), ('Clarisse', 'Clarisse'), ('Gabriel', 'Gabriel'),
         ('Greycikeli', 'Greicikéli'), ('Lívia', 'Lívia'), ('Lourenzo', 'Lourenzo'), ('Luana', 'Luana'), ('Jordana', 'Jordana'), ('Manuella', 'Manuela'), ('Miguel', 'Miguel'),
         ('Ruan', 'Ruan'), ('Keiti', 'Kêiti'), ('Nicoly', 'Nicóli'), ('Luiz Otávio', 'Luiz Otávio'), ('Henrique', 'Henrique'), ('Pedro', 'Pedro'), ('José Henrique', 'José Henrique')]
LINES = [('i0', 'Pra minha turma...', 0.9), ('i1', 'Esse ano passou rápido demais. E eu não podia ir embora... sem me despedir de cada um de vocês.', 0.95)] + \
        [(f'n{k:02d}', say + '.', 0.92) for k, (_, say) in enumerate(NAMES)] + \
        [('o1', 'Obrigado por cada risada... cada trabalho em grupo... cada recreio.', 0.93), ('o2', 'Onde vocês estiverem... eu vou lembrar de todos.', 0.92),
         ('o3', 'Valeu, turma. Com carinho... Daniel.', 0.9)]
CHAIN = "asetrate=24000*1.15,aresample=44100,atempo=0.8696,highpass=f=90,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,aecho=0.8:0.4:60:0.12,volume=2.0"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text, sp in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text, voice='pm_alex', speed=sp * 1.08, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 400): idx[-1] + 900]
    sf.write(raw, s, sr); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump({'lines': res, 'names': [n for n, _ in NAMES]}, open(os.path.join(D, 'lines.json'), 'w'), indent=1, ensure_ascii=False); print(res)
