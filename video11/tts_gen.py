"""Narração do vídeo 4 (Kokoro pm_alex, animada) — gera audio/lines/*.wav e lines.json"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
L, C = 'voce', 'cel'
LINES = [
    ('l00', 'E se você ganhasse um centavo... a cada milissegundo?', 1.0, L),
    ('l01', 'Parece pouco, né? Um centavinho.', 1.0, L),
    ('l02', 'Mas um segundo tem mil milissegundos.', 1.0, L),
    ('l03', 'Ou seja: dez reais por segundo!', 1.0, L),
    ('l04', 'Enquanto você lê essa frase, já ganhou uns trinta reais.', 1.05, L),
    ('l05', 'Um pastel? Pago em menos de um segundo.', 1.02, L),
    ('l06', 'Um minuto: seiscentos reais.', 1.0, L),
    ('l07', 'Em treze minutos: um celular novinho.', 1.02, L),
    ('l08', 'Em menos de três horas: um carro zero quilômetro.', 1.02, L),
    ('l09', 'Uma noite de sono... duzentos e oitenta e oito mil reais!', 1.02, L),
    ('l10', 'Você acorda... e compra uma casa.', 1.0, L),
    ('l11', 'Em um mês: quase vinte e seis milhões.', 1.02, L),
    ('l12', 'Em um ano: trezentos e quinze milhões de reais!', 1.0, L),
    ('l13', 'E em pouco mais de três anos... você vira bilionário.', 1.02, L),
    ('l14', 'Mas o pior... ainda estava por vir.', 0.92, L),
    ('l15', 'O dinheiro não caía no banco... caía em moedinhas de um centavo!', 1.05, L),
    ('l16', 'Mil moedas por segundo... direto na sua cabeça!', 1.05, L),
    ('l17', 'Em uma hora: quase nove toneladas de moedas.', 1.02, L),
    ('l18', 'O quarto encheu. A casa encheu. A rua inteira encheu!', 1.05, L),
    ('l19', 'Os vizinhos começaram a nadar em moeda.', 1.02, L),
    ('l20', 'E pra pagar um pastel? Oitocentas moedinhas... contadas uma por uma.', 1.05, L),
    ('l21', 'Até que você teve uma ideia genial...', 1.0, L),
    ('l22', 'construiu o maior escorregador de moedas do mundo... direto pro banco!', 1.05, L),
    ('l23', 'Resultado: rico, famoso... e o banco mais feliz da história.', 1.02, L),
    ('l24', 'E você? Gastaria tudo em quê? Comenta aí!', 1.05, L),
]
VOICE = {L: 'pm_alex', C: 'pm_santa'}
CHAINS = {
    L: "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
    C: "asetrate=24000*1.08,aresample=44100,atempo=0.9259,flanger=delay=3:depth=2:speed=0.5,aecho=0.8:0.85:7:0.35,highpass=f=120,equalizer=f=2500:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0",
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
