"""Desenha a planta do hospital (decalque da sala de segurança) a partir dos dados do mapa. O laboratório secreto fica em branco."""
import json, os
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); m = json.load(open(os.path.join(H, '../assets/data/world.json'))); S = 4; W, HH = 640 * S, 448 * S
im = Image.new('RGBA', (W, HH), (222, 214, 186, 255)); d = ImageDraw.Draw(im); F = lambda s, n='SpecialElite': ImageFont.truetype(font, int(s * S)); import glob
fs = glob.glob('/tmp/claude-0/-home-user-V-deos-ia/f779ce79-ee96-5151-86f7-65998ac1f04e/scratchpad/fonts/*.ttf'); font = next((f for f in fs if 'elite' in f.lower()), fs[0]); ink = (38, 52, 84, 255)
k = 14.6 * S; ox, oz = 52 * S, 150 * S; X = lambda x: ox + x * k; Z = lambda z: oz + z * k * .84
d.rectangle([10 * S, 10 * S, W - 10 * S, HH - 10 * S], outline=ink, width=2 * S); d.rectangle([14 * S, 14 * S, W - 14 * S, HH - 14 * S], outline=ink, width=S)
names = {'q05': '05', 'q06': '06', 'q07': '07', 'q08': '08', 'banh': 'W.C.', 'posto': 'POSTO', 'corrN': 'ALA B', 'seg': 'SEG.', 'arq': 'ARQUIVO', 'dir': 'DIRETORIA', 'ante': 'ANTE.', 'raiox': 'RAIO-X', 'cir': 'C. CIRÚRGICO', 'ester': 'ESTERIL.', 'recep': 'RECEPÇÃO', 'capela': 'CAPELA', 'farm': 'FARMÁCIA', 'corrS': 'CORREDOR PRINCIPAL'}
for r in m['rooms'].values():
    if r['y'] < -1 or r['id'] in ('ext', 'lab', 'cela', 'esc'): continue
    a, b, c, e = r['r']; d.rectangle([X(a), Z(b), X(c), Z(e)], outline=ink, width=int(2.2 * S))
    t = names.get(r['id']); 
    if t: f = F(8.5 if len(t) > 6 else 9.5); w = d.textlength(t, font=f); d.text(((X(a) + X(c)) / 2 - w / 2, (Z(b) + Z(e)) / 2 - 5 * S), t, font=f, fill=ink)
a, b, c, e = 25.6, .2, 33.0, 11.0; d.rectangle([X(a), Z(b), X(c), Z(e)], outline=ink, width=int(2.2 * S))
for o in m['open']:
    if o['pos'][1] < -1 or 'lab' in (o['a'], o['b']) or 'cela' in (o['a'], o['b']): continue
    if o.get('win') or o.get('hole'): continue
    x, z = o['pos'][0], o['pos'][2]; w = o['w'] / 2
    if o['ax'] == 'z': d.rectangle([X(x - w), Z(z) - 3 * S, X(x + w), Z(z) + 3 * S], fill=(222, 214, 186, 255))
    else: d.rectangle([X(x) - 3 * S, Z(z - w), X(x) + 3 * S, Z(z + w)], fill=(222, 214, 186, 255))
# anotação à mão: circulo vermelho em volta da área em branco
red = (150, 26, 20, 255); d.ellipse([X(24.9), Z(-.8), X(33.8), Z(12.0)], outline=red, width=int(2.6 * S)); hw = next((f for f in fs if 'apple' in f.lower() or 'nothing' in f.lower()), font); d.text((X(27.6), Z(2.6)), '?', font=ImageFont.truetype(hw, 46 * S), fill=red); d.text((X(24.6), Z(17.4)), 'o que tem aqui?', font=ImageFont.truetype(hw, 13 * S), fill=red)
d.text((26 * S, 24 * S), 'HOSPITAL SANTA HELENA', font=F(17), fill=ink); d.text((26 * S, 46 * S), 'PLANTA DO PAVIMENTO TÉRREO  —  ESC. 1:200', font=F(9), fill=ink); im.resize((1280, 896), Image.LANCZOS).save(os.path.join(H, 'plan.png')); im.resize((1280, 896), Image.LANCZOS).convert('RGB').save(os.path.join(H, '../assets/tex/planta.webp'), quality=80); print('ok')
