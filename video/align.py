import array, math, sys, json, re
raw = sys.argv[1]
a = array.array('h', open(raw, 'rb').read()); sr = 16000; hop = sr // 100
db = []
for i in range(0, len(a), hop):
    s = a[i:i+hop]; r = math.sqrt(sum(x*x for x in s)/len(s)) if s else 0
    db.append(20*math.log10(r+1))
T = len(a)/sr
# trechos de fala: silêncio = <40dB por >=0.18s
segs = []; cur = None; quiet = 0
for i, d in enumerate(db):
    if d >= 40:
        if cur is None: cur = [i, i]
        cur[1] = i; quiet = 0
    elif cur is not None:
        quiet += 1
        if quiet >= 18: segs.append((cur[0]/100, (cur[1]+1)/100)); cur = None; quiet = 0
if cur: segs.append((cur[0]/100, (cur[1]+1)/100))
lines = [
 "E se Lula e Bolsonaro governassem o Brasil juntos",
 "A eleição deu empate exato Cinquenta a cinquenta",
 "Solução Os dois tomam posse",
 "Dia um só tinha uma cadeira",
 "Na reunião um fazia discurso de duas horas e o outro tá ok",
 "Pra decidir qualquer coisa Cara ou coroa",
 "Um decretou churrasco toda sexta o outro motociata todo domingo",
 "Mas o pior ainda estava por vir",
 "Eles tinham que dar nome pro cachorro do Palácio",
 "Trovão Bolinha Trovão Bolinha Trovão Bolinha Trovão Bolinha Trovão Bolinha",
 "e o cachorro fugiu",
 "O Brasil inteiro parou pra procurar",
 "haha Ele voltou e dormiu no colo dos dois Nome Trovãozinho",
 "Primeira decisão unânime da história",
 "Aprovação cem por cento",
 "E você Votaria em quem Comenta aí",
]
def syl(s): return len(re.findall(r'[aeiouáéíóúâêôãõà]+', s.lower()))
S = [syl(l) for l in lines]
n, m = len(lines), len(segs)
tot_syl = sum(S); speech = sum(e-s for s, e in segs)
INF = 1e18
# dp[i][k] = melhor custo com i frases cobrindo k primeiros trechos
dp = [[INF]*(m+1) for _ in range(n+1)]; bk = [[0]*(m+1) for _ in range(n+1)]
dp[0][0] = 0
for i in range(1, n+1):
    exp = S[i-1]/tot_syl*speech
    for k in range(i, m+1):
        for j in range(i-1, k):
            if dp[i-1][j] >= INF: continue
            d = sum(e-s for s, e in segs[j:k])
            c = dp[i-1][j] + (math.log(d/exp))**2
            if c < dp[i][k]: dp[i][k] = c; bk[i][k] = j
res = []; k = m
for i in range(n, 0, -1):
    j = bk[i][k]; res.append((segs[j][0], segs[k-1][1], segs[j:k])); k = j
res.reverse()
out = []
for l, (s, e, g) in zip(lines, res):
    print(f"{s:6.2f}-{e:6.2f}  [{len(g)}] {l}")
    out.append({"line": l, "start": s, "end": e, "segs": g})
json.dump({"total": T, "lines": out, "segs": segs}, open('audio/align.json', 'w'), indent=1)
print("segs", len(segs), "total", T)
