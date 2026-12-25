"""Junta as fotos em folhas 2x3 para revisão. uso: folha.py <pasta>"""
import sys, glob, os; from PIL import Image
d = sys.argv[1]; F = sorted(glob.glob(d + '/[0-9]*.jpg')); W = 780
for k in range(0, len(F), 6):
    ims = [Image.open(f) for f in F[k:k + 6]]; h = round(ims[0].height * W / ims[0].width); s = Image.new('RGB', (W * 2 + 4, (h + 4) * 3)); [s.paste(im.resize((W, h), Image.LANCZOS), ((i % 2) * (W + 4), i // 2 * (h + 4))) for i, im in enumerate(ims)]; s.save(f'{d}/folha{k // 6}.jpg', quality=88)
print(len(F))
