"""Vídeo 33 (Léo, parte 1): falas com Kokoro. Narrador = pm_alex agudo; família com vozes próprias."""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
FX = {
  'nar': ('pm_alex', 1.2, 2.2), 'leo': ('pm_alex', 0.97, 2.0), 'pai': ('pm_santa', 0.88, 2.2),
  'mae': ('pf_dora', 1.02, 2.2), 'irm': ('pm_santa', 1.12, 2.2),
}
# cena, chave, quem, velocidade, fala, legenda (palavras em neon; *palavra* = destaque colorido)
LINES = [
  (0, 'a0', 'nar', 1.0, 'Parte um.', 'PARTE *1*'),
  (0, 'a1', 'nar', 1.0, 'Dezenove anos... e trinta dias pra mudar tudo.', '19 ANOS... E *30 DIAS* PRA MUDAR *TUDO*'),
  (1, 'b0', 'nar', 1.0, 'Esse é o Léo.', 'ESSE É O *LÉO*'),
  (1, 'b1', 'nar', 1.0, 'Roupa rasgada, cabelo que não vê pente há meses...', 'ROUPA *RASGADA* CABELO QUE NÃO VÊ *PENTE* HÁ MESES'),
  (1, 'b2', 'nar', 1.0, 'e um cheiro que chega antes dele.', 'E UM *CHEIRO* QUE CHEGA *ANTES* DELE'),
  (2, 'c0', 'nar', 1.0, 'Em casa... ninguém acredita nele.', 'EM CASA... *NINGUÉM* ACREDITA NELE'),
  (2, 'c1', 'pai', 0.95, 'Olha o seu primo. Já tem carro, já tem casa. E você?', 'OLHA O SEU *PRIMO*... E *VOCÊ*?'),
  (2, 'c2', 'irm', 1.05, 'Sai daqui, cara! Tá fedendo!', 'SAI DAQUI... TÁ *FEDENDO*!'),
  (2, 'c3', 'mae', 0.9, 'Eu tenho vergonha... de dizer que você é meu filho.', 'EU TENHO *VERGONHA* DE DIZER QUE VOCÊ É MEU *FILHO*'),
  (3, 'd0', 'nar', 0.95, 'Naquela noite... ele se olhou no espelho.', 'NAQUELA NOITE... ELE SE OLHOU NO *ESPELHO*'),
  (3, 'd1', 'leo', 0.92, 'Daqui a trinta dias... eu vou ser o orgulho dessa família.', 'DAQUI A *30 DIAS* EU VOU SER O *ORGULHO* DESSA FAMÍLIA'),
  (4, 'e0', 'nar', 1.0, 'A meta? Trezentos mil por semana.', 'A META? *300 MIL* POR *SEMANA*'),
  (4, 'e1', 'nar', 1.0, 'Dia um de trinta começa agora.', 'DIA *1* DE *30* COMEÇA AGORA'),
  (5, 'f0', 'nar', 1.0, 'E vocês decidem o primeiro passo.', 'E *VOCÊS* DECIDEM O PRIMEIRO PASSO'),
  (5, 'f1', 'nar', 1.0, 'Ele arruma o cabelo... ou troca a roupa rasgada?', 'ARRUMA O *CABELO* OU TROCA A *ROUPA RASGADA*?'),
  (5, 'f2', 'nar', 1.0, 'Comenta aí!', '*COMENTA* AÍ!'),
]
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for sc, key, who, sp, text, cap in LINES:
    voice, pitch, vol = FX[who]
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text, voice=voice, speed=sp * 1.05, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 400): idx[-1] + 900]
    sf.write(raw, s, sr)
    chain = f"asetrate=24000*{pitch},aresample=44100,atempo={1/pitch:.4f},highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume={vol}"
    if who == 'leo': chain += ",aecho=0.8:0.5:45:0.18"
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', chain, '-ac', '1', out], check=True); os.remove(raw)
    res[key] = round(sf.info(out).duration, 3)
json.dump({'lines': res, 'meta': [[sc, key, who, cap] for sc, key, who, sp, text, cap in LINES]}, open(os.path.join(D, 'lines.json'), 'w'), indent=1, ensure_ascii=False); print(res, round(sum(res.values()), 1))
