"""Narração do vídeo 15 (Kokoro pm_alex, voz fina aprovada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
LINES = [
    ('l00', 'Esses vídeos que estão viralizando... foram feitos inteirinhos com inteligência artificial. E eu vou te mostrar como.', 1.02),
    ('l01', 'Sem câmera, sem programa de edição, sem desenhar nada. Só com o Claude.', 1.04),
    ('l02', 'Passo um: você abre o Claude e escreve a ideia. Tipo: e se você ganhasse um centavo a cada milissegundo?', 1.04),
    ('l03', 'Mas o segredo tá nos detalhes. Fala o formato: vertical, noventa segundos, estilo desenho ou palitinho.', 1.05),
    ('l04', 'E fala o ritmo: corte a cada dois segundos, flash branco, e legenda com a palavra chave em amarelo.', 1.05),
    ('l05', 'Passo dois: o Claude escreve o roteiro inteiro. Gancho, história, reviravolta e final.', 1.03),
    ('l06', 'Passo três: ele programa a animação. Cada cena vira código... e o código vira desenho.', 1.02),
    ('l07', 'Cenários, objetos, explosões... tudo desenhado linha por linha, sem nenhuma imagem pronta.', 1.04),
    ('l08', 'Passo quatro: a voz. Ele gera a narração com inteligência artificial, e ainda muda o tom: mais grossa, mais fina, mais animada.', 1.06),
    ('l09', 'E sincroniza tudo: a boca mexe junto com a voz, e os efeitos sonoros entram na hora certa.', 1.04),
    ('l10', 'Mas o melhor... ainda estava por vir.', 0.92),
    ('l11', 'Passo cinco: ele renderiza o vídeo sozinho. Quadro por quadro, trinta quadros por segundo.', 1.03),
    ('l12', 'Em poucos minutos, sai o vídeo pronto. Com título, descrição e hashtags pra postar.', 1.03),
    ('l13', 'Não gostou de alguma coisa? É só pedir: troca a voz, muda a cor, deixa mais longo. Ele refaz na hora.', 1.05),
    ('l14', 'Foi assim que eu fiz todos os vídeos desse perfil.', 1.0),
    ('l15', 'Quer os meus prompts de comando? Digita PROMPT aqui nos comentários, que eu te mando!', 1.03),
]
CHAIN = "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text, sp in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text, voice='pm_alex', speed=min(1.45, sp * 1.06), lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]
    s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1)
print(res); print('total', round(sum(res.values()), 1))
