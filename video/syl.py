import array, math, sys, json
a = array.array('h', open(sys.argv[1], 'rb').read()); sr = 16000; hop = 160
db = []
for i in range(0, len(a), hop):
    s = a[i:i+hop]; r = math.sqrt(sum(x*x for x in s)/len(s)) if s else 0
    db.append(20*math.log10(r+1))
# suaviza
k = 5; sm = [sum(db[max(0,i-k):i+k+1])/len(db[max(0,i-k):i+k+1]) for i in range(len(db))]
peaks = []
for i in range(1, len(sm)-1):
    if sm[i] > 50 and sm[i] >= sm[i-1] and sm[i] > sm[i+1]:
        lo = min(sm[max(0,i-12):i]); lo2 = min(sm[i+1:i+13])
        if sm[i]-max(lo, lo2) >= 3 and (not peaks or i-peaks[-1] >= 9): peaks.append(i)
d = json.load(open('audio/align.json'))
for s, e in d['segs']:
    n = sum(1 for p in peaks if s*100 <= p < e*100)
    print(f"{s:6.2f}-{e:6.2f} dur {e-s:4.2f} peaks {n}")
