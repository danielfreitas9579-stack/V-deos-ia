"""Narração do vídeo 22 (despedida ECORM Japira) — Kokoro pm_alex, voz aprovada, emotiva"""
import json, os, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(D, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
LINES = [
    ('lin', 'Feita por Daniel Freitas, do nono ano.'),
    ('l00', 'Faltam poucos dias... pra esse ano acabar. E eu ainda não consigo acreditar que já passou.'),
    ('l01', 'Parece que foi ontem que eu cheguei aqui, na Ecórm Japíra... sem conhecer quase ninguém.'),
    ('l02', 'Nessa sala, eu aprendi muito mais do que matéria. Aprendi a ter paciência... a pedir ajuda... e a ajudar também.'),
    ('l03', 'E cada professor que acreditou na gente, mesmo nos dias difíceis... muito obrigado.'),
    ('t00', 'E eu não podia ir embora... sem agradecer cada um de vocês.'),
    ('t01', 'Professora Sílvia, de ciências... obrigado por mostrar que a curiosidade é o começo de toda descoberta.'),
    ('t02', 'Professora Natália, de geografia... com você, o mundo ficou maior... e mais perto da gente.'),
    ('t03', 'Professor Ronaldo, de matemática... obrigado pela paciência em cada conta, até quando a gente achava impossível.'),
    ('t04', 'Professora Évelin, de agropecuária... você ensinou que tudo que é plantado com cuidado... cresce.'),
    ('t05', 'Professor Flávio, de educação física... obrigado pela energia, pelos jogos... e por ensinar a jogar em equipe.'),
    ('t06', 'Professora Francieli, de inglês... obrigado por abrir uma porta pro mundo.'),
    ('t07', 'Professoras Francieli e Bruna, de artes e ensino religioso... juntas, vocês ensinaram a criar, a respeitar... e a ter fé no outro.'),
    ('t08', 'Professor Rodrigo, de informática... obrigado por mostrar que a tecnologia abre muitos caminhos.'),
    ('t09', 'Professor Danilo, de musicalização... obrigado por colocar música nos nossos dias.'),
    ('t10', 'Professora Sirlêni, de português... obrigado por cada texto, e por ensinar a gente a se expressar.'),
    ('t11', 'Professora Gleici, também de português... obrigado pelo carinho em cada aula... e por acreditar na gente.'),
    ('t12', 'Professor Gabriel, também de matemática... obrigado por deixar os números mais leves... e as aulas mais divertidas.'),
    ('t13', 'Diretora Eliêni... obrigado por cuidar dessa escola como uma família. Você fez desse lugar a nossa segunda casa.'),
    ('t14', 'E a pedagoga Xírlei... obrigado por estar sempre do nosso lado, ouvindo, ajudando... e acreditando em cada um de nós.'),
    ('t15', 'Vocês fizeram a diferença... na minha vida.'),
    ('l04', 'E o refeitório? As risadas na hora do lanche... as conversas que nunca acabavam... é disso que eu vou sentir mais falta.'),
    ('l05', 'Algumas pessoas vão seguir outros caminhos. Mas o que a gente viveu aqui... ninguém apaga.'),
    ('l06', 'Obrigado, Ecórm Japíra. Por esse ano... por tudo. Foi bom demais.'),
    ('l07', 'A gente se vê... no próximo capítulo.'),
]
CHAIN = "asetrate=24000*1.2,aresample=44100,atempo=0.8333,highpass=f=90,equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,volume=2.0,aecho=0.8:0.4:60:0.12"
k = Kokoro(os.path.join(D, 'tts', 'kokoro-v1.0.onnx'), os.path.join(D, 'tts', 'voices-v1.0.bin'))
res = {}
for key, text in LINES:
    out = os.path.join(OUT, key + '.wav'); raw = os.path.join(OUT, key + '_raw.wav')
    s, sr = k.create(text, voice='pm_alex', speed=0.9, lang='pt-br')
    thr = 0.01 * np.abs(s).max(); idx = np.where(np.abs(s) > thr)[0]; s = s[max(0, idx[0] - 400): idx[-1] + 800]
    sf.write(raw, s, sr); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', CHAIN, '-ac', '1', out], check=True)
    res[key] = round(sf.info(out).duration, 3)
json.dump(res, open(os.path.join(D, 'lines.json'), 'w'), indent=1); print(res, 'total', round(sum(res.values()), 1))
