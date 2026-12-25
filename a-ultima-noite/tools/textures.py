"""Texturas PBR do hospital, 100% procedurais. Saída: assets/tex/{a,n}_<nome>[_s].webp
a = albedo sRGB (com cavidade) | n = normal.xy + rugosidade"""
import json, os, sys, time
from multiprocessing import Pool
import numpy as np
from PIL import Image
from noise import *

N = 1024
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'tex')


def plaster_paint():
    peel_t = f01(N, 5, 11, 7, .55)
    peel_t = warp(peel_t, fbm(N, 12, 12, 4) * 24, fbm(N, 12, 13, 4) * 24)
    peel = smooth(.80, .815, peel_t)
    edge = np.exp(-((peel_t - .795) / .012) ** 2)
    roll = fbm(N, 90, 14, 3)
    low = fbm(N, 4, 15, 4)
    ck = cracks(N, 4, 16, .016, 60) * smooth(.45, .7, f01(N, 3, 17, 3))
    st = f01(N, 3, 18, 6)
    dr = drips(N, 19, 46, .15, .8, (2, 9))
    paint = solid(N, (.80, .79, .755))
    paint = mul(paint, 1 + .05 * low + .03 * roll)
    paint = mixc(paint, (.62, .56, .43), smooth(.55, .95, st) * .55)
    paint = mixc(paint, (.42, .37, .28), dr * .5)
    paint = mul(paint, 1 - .5 * spots(N, 20, 160, .6, 2.2, .7))
    pl = solid(N, (.60, .565, .50))
    pl = mul(pl, .86 + .28 * f01(N, 40, 21, 5))
    c = mixc(paint, pl, peel)
    c = mul(c, 1 - .75 * ck)
    c = mul(c, 1 + .10 * edge)
    h = low * .8 + roll * .16 + (1 - peel) * .5 + edge * .28 - ck * .9 + peel * fbm(N, 60, 22, 4) * .35
    r = .52 + .10 * f01(N, 8, 23, 5) + peel * .36 + dr * .05
    return c, h, r, 5.5


def plaster_dmg():
    c0, _, _, _ = plaster_paint()
    t = f01(N, 4, 31, 7, .56)
    t = warp(t, fbm(N, 9, 32, 5) * 40, fbm(N, 9, 33, 5) * 40)
    paint = smooth(.66, .672, t)          # ilhas de tinta que sobraram
    hole = smooth(.40, .385, t)           # reboco caído: tijolo aparente
    e1 = np.exp(-((t - .655) / .012) ** 2)
    e2 = np.exp(-((t - .405) / .012) ** 2)
    lu, lv, d, R = grid(N, 8, 24, 34, .5)
    d = d + fbm(N, 50, 35, 3) * 4
    br = smooth(2.5, 6, d)
    brick = mixc((.31, .195, .155), (.41, .275, .21), R[0])
    brick = mul(brick, .72 + .5 * f01(N, 40, 36, 5))
    mort = mul(solid(N, (.44, .415, .37)), .75 + .4 * f01(N, 60, 37, 4))
    bk = mixc(mort, brick, br)
    pl = mul(solid(N, (.565, .53, .465)), .70 + .5 * f01(N, 14, 38, 7, .6))
    pl = mixc(pl, (.36, .33, .27), smooth(.5, .9, f01(N, 5, 39, 5)) * .5)
    c = mixc(pl, bk, hole)
    c = mixc(c, c0, paint)
    ck = cracks(N, 5, 40, .02, 70) * (1 - hole)
    c = mul(c, 1 - .7 * ck)
    c = mul(c, 1 - .55 * np.exp(-((t - .39) / .02) ** 2))   # sombra na borda do buraco
    h = (1 - hole) * 1.6 + paint * .45 + e1 * .3 + e2 * .4 + hole * (br * .7 + R[1] * .3) + fbm(N, 70, 41, 4) * .55 + fbm(N, 14, 42, 4) * .8 - ck
    r = .92 - paint * .34
    return c, h, r, 6.


def _tile(nx, seed, base, var, grout, gap, dirt, chip=.12, gloss=.16, tilt=.9, bev=3.):
    lu, lv, d, R = grid(N, nx, nx, seed)
    px = N / nx
    d2 = d + fbm(N, 80, seed + 1, 2) * .8
    m = smooth(gap, gap + 1.6, d2)
    pillow = 1 - np.exp(-np.maximum(d - gap, 0) / bev)
    cr = (R[2] > 1 - chip * 1.6) * cracks(N, 7, seed + 2, .012, 24)
    corner = np.hypot(np.minimum(lu, 1 - lu), np.minimum(lv, 1 - lv)) + fbm(N, 26, seed + 3, 4) * .16
    ch = (R[3] > 1 - chip) * smooth(.17, .13, corner) * m
    craz = cracks(N, 60, seed + 4, .05, 5) * .22
    col = solid(N, base) * (1 + var * (R[0] - .5))[..., None]
    col = col * (1 + np.stack([R[1] - .5, (R[2] - .5) * .4, R[3] - .5], -1) * var * .35)
    glaze = f01(N, 9, seed + 5, 5)
    col = mul(col, .93 + .1 * glaze)
    col = mul(col, 1 - .30 * craz)
    col = mul(col, 1 - .6 * cr)
    g = mul(solid(N, grout), .55 + .7 * f01(N, 30, seed + 6, 5))
    c = mixc(g, col, m)
    c = mixc(c, (.52, .46, .38), ch * .9)
    near = np.exp(-np.maximum(d - gap, 0) / (px * .07))
    gr = np.clip(near * .8 * f01(N, 7, seed + 7, 5) + smooth(.62, .98, f01(N, 4, seed + 8, 6)) * .8, 0, 1)
    dr = drips(N, seed + 9, 70, .1, .6, (1.5, 6))
    c = mixc(c, dirt, np.clip(gr * .55 + dr * .42, 0, .9))
    h = pillow * 1.1 * m + ((lu - .5) * (R[0] - .5) + (lv - .5) * (R[1] - .5)) * tilt * px * .018 * m - ch * .8 - cr * .5 + fbm(N, 6, seed + 11, 3) * .25 + (1 - m) * fbm(N, 90, seed + 10, 2) * .3
    r = gloss + .10 * glaze + (1 - m) * .6 + gr * .35 + dr * .22 + ch * .6 + craz * .2
    return c, h, r, m, R, (lu, lv, d)


def tile_wall():
    c, h, r, *_ = _tile(8, 51, (.64, .70, .625), .13, (.40, .385, .32), 2.6, (.30, .265, .18))
    return c, h, r, 5.


def tile_dmg():
    c, h, r, m, R, (lu, lv, d) = _tile(8, 51, (.62, .68, .60), .15, (.37, .35, .29), 2.6, (.25, .215, .14), .35)
    big = f01(N, 3, 61, 5, .5)
    # azulejos caídos: decide por azulejo + ruído para bordas quebradas
    lu2, lv2, d2, R2 = grid(N, 8, 8, 62)
    miss = ((R2[0] * .5 + blur(big, 30) * .75) > .60).astype(F)
    miss = smooth(.45, .55, warp(miss, fbm(N, 30, 63, 3) * 9, fbm(N, 30, 64, 3) * 9))
    part = ((R2[1] > .62) * smooth(.02, -.02, (lu2 * (R2[2] - .3) + lv2 * (R2[3] - .3) - .28) + fbm(N, 14, 65, 4) * .22)).astype(F)
    gone = np.clip(np.maximum(miss, part), 0, 1)
    mort = mul(solid(N, (.47, .44, .385)), .62 + .55 * f01(N, 18, 66, 6, .6))
    ridg = np.sin((np.arange(N)[:, None] / N * 64 + fbm(N, 6, 67, 3) * 1.2) * 2 * np.pi)
    mort = mul(mort, 1 + .03 * ridg)
    c = mixc(c, mort, gone)
    edge = np.exp(-((gone - .5) / .3) ** 2)
    c = mul(c, 1 - .35 * edge)
    h = h * (1 - gone) + (1 - gone) * 1.6 + gone * (fbm(N, 40, 68, 5) * .9 + ridg * .07)
    r = r * (1 - gone) + gone * .93
    return c, h, r, 5.5


def _vinyl(seed, dmg=0.):
    lu, lv, d, R = grid(N, 8, 8, seed)
    iy, ix = np.indices((N, N)) * 8 // N
    chk = ((ix + iy) % 2).astype(F)
    m = smooth(.7, 2.0, d + fbm(N, 60, seed + 1, 2) * .5)
    fleck = nrm(fbm(N, 120, seed + 2, 2))
    a = solid(N, (.60, .575, .50))
    b = solid(N, (.275, .315, .275))
    c = mixc(a, b, chk)
    c = mul(c, 1 + .10 * (R[0] - .5))
    c = mul(c, .86 + .28 * smooth(.3, .8, fleck))
    c = mixc(c, (.80, .78, .72), smooth(.86, .9, fleck) * .35)
    wear = f01(N, 3, seed + 3, 6)
    mop = nrm(warp(fbm(N, 10, seed + 4, 4), fbm(N, 4, seed + 5, 3) * 90, fbm(N, 4, seed + 6, 3) * 90))
    sc = scratches(N, seed + 7, 320, 20, 240, None, 0, 1, .05)
    black = scratches(N, seed + 8, 26, 40, 260, .3, .9, 5, .12)
    black = blur(black, 1.1) * f01(N, 30, seed + 9, 3)
    c = mixc(c, (.33, .29, .22), np.clip(smooth(.40, 1., wear) * .60 + (1 - m) * .75 + np.exp(-d / 7) * .35 * wear, 0, .92))
    c = mixc(c, (.10, .095, .09), black * .55)
    c = mul(c, 1 + sc * .16)
    spot = spots(N, seed + 10, 90, 1, 7, 1.2) * f01(N, 40, seed + 11, 2)
    c = mixc(c, (.16, .13, .10), spot * .5)
    h = m * .9 + ((lu - .5) * (R[1] - .5) + (lv - .5) * (R[2] - .5)) * 1.4 + fbm(N, 5, seed + 12, 4) * .5 - sc * .12 + fbm(N, 120, seed + 13, 2) * .05
    r = .30 + .30 * wear + .12 * mop + (1 - m) * .35 + sc * .12 + spot * .1
    return c, h, r, m, (lu, lv, d, R, chk)


def floor_vinyl():
    c, h, r, *_ = _vinyl(71)
    return c, h, r, 3.6


def floor_dmg():
    c, h, r, m, (lu, lv, d, R, chk) = _vinyl(71)
    big = f01(N, 3, 81, 6)
    lu2, lv2, d2, R2 = grid(N, 8, 8, 82)
    t = R2[0] * .45 + blur(big, 24) * .7 + fbm(N, 16, 83, 4) * .10
    gone = smooth(.62, .635, t)
    part = ((R2[1] > .5) * smooth(.015, -.015, (lu2 * (R2[2] - .25) + lv2 * (R2[3] - .25) - .22) + fbm(N, 12, 84, 5) * .26)).astype(F)
    gone = np.maximum(gone, part)
    con = mul(solid(N, (.40, .385, .35)), .6 + .6 * f01(N, 16, 85, 7, .6))
    con = mixc(con, (.20, .17, .12), smooth(.5, .95, f01(N, 5, 86, 5)) * .6)
    c = mixc(c, con, gone)
    ck = cracks(N, 5, 87, .018, 50)
    c = mul(c, 1 - .7 * ck)
    grit = spots(N, 88, 900, .6, 3.2, .5)
    dirt = smooth(.45, .9, f01(N, 4, 89, 7, .6))
    c = mixc(c, (.255, .215, .155), dirt * .68)
    c = mixc(c, (.50, .47, .41), grit * .6 * (.3 + dirt))
    edge = np.exp(-((gone - .5) / .3) ** 2)
    c = mul(c, 1 - .4 * edge)
    h = h * (1 - gone) + (1 - gone) * 1.1 + gone * fbm(N, 40, 90, 5) * .9 - ck * .8 + grit * .9
    r = np.clip(r + dirt * .3, 0, 1) * (1 - gone) + gone * .95
    return c, h, r, 4.5


def ceil_tile():
    lu, lv, d, R = grid(N, 4, 4, 101)
    t = smooth(4.5, 6.5, d)
    f1, f2, _ = worley(N, 110, 102, 1.)
    pin = smooth(.32, .16, f1) * (f01(N, 60, 103, 2) > .5)
    fis = smooth(.62, .72, nrm(fbm(N, 70, 104, 3, fy=28)))
    base = mul(solid(N, (.66, .645, .59)), 1 + .10 * (R[0] - .5))
    base = mul(base, 1 - .30 * pin - .12 * fis)
    st = f01(N, 3, 105, 6)
    ring = np.exp(-((st - .62) / .035) ** 2)
    stain = smooth(.60, .75, st)
    base = mixc(base, (.44, .34, .20), np.clip(stain * .62 + ring * .5, 0, .85))
    base = mixc(base, (.13, .125, .10), smooth(.78, 1., st) * .55 * f01(N, 30, 106, 5))
    bar = mixc(solid(N, (.60, .59, .55)), (.36, .24, .13), smooth(.5, .85, f01(N, 14, 107, 5)) * .7)
    c = mixc(bar, base, t)
    c = mul(c, 1 - .5 * np.exp(-((d - 5) / 1.6) ** 2))
    h = (1 - t) * 2.4 - pin * .45 - fis * .22 + ((lu - .5) * (R[1] - .5) + (lv - .5) * (R[2] - .5)) * 3 * t + fbm(N, 60, 108, 3) * .25
    r = .92 - (1 - t) * .4
    return c, h, r, 4.


def ceil_dmg():
    base = mul(solid(N, (.63, .61, .555)), .9 + .16 * f01(N, 6, 111, 5))
    st = f01(N, 3, 112, 7, .55)
    ring = np.exp(-((st - .55) / .02) ** 2) + .7 * np.exp(-((st - .66) / .02) ** 2)
    base = mixc(base, (.40, .315, .195), np.clip(smooth(.52, .8, st) * .6 + ring * .35, 0, .85))
    f1, f2, _ = worley(N, 46, 113, 1.)
    colony = smooth(.55, .15, f1 + fbm(N, 60, 114, 3) * .5) * smooth(.48, .85, f01(N, 4, 115, 6))
    base = mixc(base, (.075, .08, .062), np.clip(colony * .85, 0, .9))
    fl = f01(N, 9, 116, 6, .6)
    flake = smooth(.70, .712, fl)
    e = np.exp(-((fl - .695) / .012) ** 2)
    base = mixc(base, (.50, .465, .40), flake * .85)
    ck = cracks(N, 3, 117, .012, 80)
    base = mul(base, 1 - .7 * ck)
    h = (1 - flake) * .5 + e * .5 + fbm(N, 50, 118, 4) * .35 - ck * .8 + fbm(N, 4, 119, 3) * .9
    r = .9 - .1 * f01(N, 8, 120, 3)
    return c_(base), h, r, 5.


def c_(x):
    return x


def concrete(seed=131, wet=False):
    b = f01(N, 4, seed, 7, .55)
    fine = f01(N, 90, seed + 1, 4)
    c = mul(solid(N, (.43, .425, .40)), .74 + .34 * b + .12 * (fine - .5))
    f1, f2, rid = worley(N, 34, seed + 2, 1.)
    hole = smooth(.10, .05, f1 / (.25 + rid * 1.1)) * (rid > .80)
    # marcas de tábua da forma
    Y = np.arange(N)[:, None] / N * 6
    seam = np.exp(-((Y - np.round(Y)) * N / 6 / 2.2) ** 2) * np.ones((1, N))
    seam = warp(seam.astype(F), 0 * b, fbm(N, 8, seed + 3, 3) * 5)
    plk = np.random.default_rng(seed + 4).random(6)[(np.floor(Y + .5).astype(int) % 6)] * np.ones((1, N))
    c = mul(c, .93 + .14 * plk.astype(F))
    c = mul(c, 1 - .35 * seam - .6 * hole)
    dr = drips(N, seed + 5, 60, .2, .9, (3, 16))
    c = mixc(c, (.21, .195, .165), dr * .55)
    ck = cracks(N, 3, seed + 6, .010, 90)
    c = mul(c, 1 - .65 * ck)
    h = b * .7 + fbm(N, 90, seed + 7, 3) * .22 - hole * 1.6 + seam * .5 - ck + plk.astype(F) * .5
    r = .84 - .14 * b
    if wet:
        w = f01(N, 3, seed + 8, 6)
        wm = smooth(.42, .62, w)
        c = mul(c, 1 - .45 * wm)
        rust = drips(N, seed + 9, 26, .2, .9, (3, 12)) * f01(N, 20, seed + 10, 4)
        c = mixc(c, (.36, .19, .075), rust * .85)
        sal = smooth(.62, .80, f01(N, 7, seed + 11, 7, .62)) * smooth(.6, .3, w)
        c = mixc(c, (.68, .67, .62), sal * .7)
        moss = smooth(.70, .92, f01(N, 6, seed + 12, 7, .6))
        c = mixc(c, (.13, .155, .075), moss * .75)
        ck2 = cracks(N, 4, seed + 13, .016, 90)
        c = mul(c, 1 - .7 * ck2)
        h = h - ck2 * 1.3 + sal * .3
        r = np.clip(.86 - wm * .55 + sal * .3, .12, 1)
    return c, h, r, 4.5


def concrete_dmg():
    return concrete(151, True)


def small_tile():
    c, h, r, *_ = _tile(12, 171, (.70, .70, .66), .10, (.29, .27, .225), 2.2, (.27, .225, .14), .10, .15, 1.0, 2.4)
    return c, h, r, 4.2


def metal_paint():
    base = solid(N, (.74, .735, .70))
    o = fbm(N, 130, 181, 2)
    low = f01(N, 3, 182, 5)
    base = mul(base, .93 + .1 * low)
    t = f01(N, 7, 183, 7, .62)
    t = warp(t, fbm(N, 16, 184, 4) * 16, fbm(N, 16, 185, 4) * 16)
    sc = scratches(N, 186, 90, 30, 260, None, 0, 2, .03)
    ch = np.clip(smooth(.80, .81, t) + smooth(.35, .6, blur(sc, .8)) * (f01(N, 20, 187, 3) > .52), 0, 1)
    halo = smooth(.70, .81, t)
    rust = mixc((.235, .125, .062), (.41, .225, .10), f01(N, 40, 188, 5))
    c = mixc(base, (.46, .33, .20), halo * .5)
    dr = drips(N, 189, 34, .06, .4, (1.5, 5)) * smooth(.4, .7, f01(N, 5, 190, 3))
    c = mixc(c, (.40, .25, .125), dr * .6)
    grime = smooth(.5, 1, f01(N, 4, 191, 6))
    c = mixc(c, (.34, .30, .235), grime * .42)
    c = mixc(c, rust, ch)
    e = np.exp(-((t - .797) / .008) ** 2)
    c = mul(c, 1 + e * .10)
    h = (1 - ch) * .7 + e * .25 + o * .05 + fbm(N, 3, 192, 3) * 1.4 + ch * fbm(N, 70, 193, 4) * .5 - sc * .12
    r = .30 + .14 * grime + ch * .52 + .05 * low + dr * .2
    return c, h, r, 3.6


def metal_rust():
    a, b = f01(N, 6, 201, 7, .6), f01(N, 40, 202, 5)
    c = mixc((.17, .095, .055), (.44, .235, .10), nrm(a * .6 + b * .5))
    c = mixc(c, (.52, .34, .19), smooth(.74, .95, b) * .5)
    c = mixc(c, (.13, .12, .115), smooth(.62, .8, f01(N, 5, 203, 6)) * .7)
    f1, _, rid = worley(N, 60, 204, 1.)
    pit = smooth(.3, .1, f1) * (rid > .4)
    c = mul(c, 1 - .45 * pit)
    dr = drips(N, 205, 50, .1, .7, (2, 8))
    c = mixc(c, (.29, .14, .06), dr * .5)
    h = a * .9 + b * .8 - pit * .9
    return c, h, .72 + .2 * b, 4.5


def steel():
    br = nrm(fbm(N, 4, 211, 5, .75, fy=256))
    br2 = nrm(fbm(N, 2, 212, 4, .8, fy=128))
    c = mul(solid(N, (.60, .61, .61)), .84 + .2 * br * .6 + .12 * br2)
    sm = f01(N, 5, 213, 6)
    sc = scratches(N, 214, 260, 15, 160, None, 0, 1, .06)
    st = smooth(.62, .95, f01(N, 4, 215, 6))
    c = mixc(c, (.36, .32, .26), st * .45)
    c = mul(c, 1 + sc * .15)
    ws = spots(N, 216, 120, 3, 14, 1.5)
    ring = np.clip(ws - blur(ws, 3), 0, 1)
    c = mul(c, 1 - ring * .8)
    h = br * .30 + br2 * .1 - sc * .25 + fbm(N, 3, 217, 3) * 1.0
    r = .24 + .16 * sm + .08 * br + st * .22 + sc * .1 + ring * .4
    return c, h, r, 1.8


def _grain(seed, f=3):
    w = fbm(N, 3, seed, 4, fy=2) * 60
    g = nrm(warp(fbm(N, 48, seed + 1, 4, .6, fy=2), w, 0 * w))
    fib = nrm(fbm(N, 220, seed + 2, 2, fy=5))
    return g, fib


def wood_door():
    g, fib = _grain(221)
    base = solid(N, (.72, .70, .635))
    base = mul(base, .93 + .10 * g)
    t = f01(N, 7, 224, 7, .6, fy=3)
    ch = smooth(.78, .80, t)
    wood = mixc((.27, .185, .115), (.47, .345, .22), nrm(g * .7 + fib * .4))
    c = mixc(base, (.43, .37, .27), smooth(.45, .95, f01(N, 4, 225, 6)) * .5)
    sc = scratches(N, 226, 130, 20, 220, None, 0, 1, .03)
    c = mixc(c, wood, np.clip(ch + sc * .5, 0, 1))
    dr = drips(N, 227, 30, .1, .5, (2, 6))
    c = mixc(c, (.33, .27, .19), dr * .45)
    e = np.exp(-((t - .785) / .01) ** 2)
    h = (1 - ch) * .6 + e * .25 + g * .28 + fib * .12 - sc * .3
    r = .46 + .32 * ch + .10 * f01(N, 6, 228, 4)
    return c, h, r, 3.6


def wood_dark():
    g, fib = _grain(231)
    c = mixc((.105, .062, .038), (.285, .175, .105), nrm(g * .75 + fib * .35))
    wear = smooth(.55, .95, f01(N, 4, 234, 6))
    c = mixc(c, (.37, .27, .18), wear * .38)
    sc = scratches(N, 235, 170, 15, 200, None, 0, 1, .03)
    c = mixc(c, (.45, .34, .23), sc * .4)
    dust = f01(N, 6, 236, 6)
    c = mixc(c, (.42, .39, .33), smooth(.45, 1, dust) * .25)
    h = g * .3 + fib * .18 - sc * .4
    r = .34 + .3 * wear + .2 * smooth(.4, 1, dust) + .06 * fib
    return c, h, r, 3.


def cloth():
    X, Y = np.meshgrid(np.arange(N), np.arange(N))
    wv = (np.sin(X * 2 * np.pi * 128 / N) * np.sin(Y * 2 * np.pi * 128 / N)).astype(F)
    w1 = nrm(warp(fbm(N, 5, 241, 4, .5, ridge=True), fbm(N, 4, 242, 3) * 80, fbm(N, 4, 243, 3) * 80))
    w2 = nrm(fbm(N, 12, 244, 4, .5, ridge=True))
    c = mul(solid(N, (.70, .685, .63)), .90 + .06 * wv + .10 * w1)
    s = f01(N, 3, 245, 6)
    ring = np.exp(-((s - .66) / .02) ** 2)
    c = mixc(c, (.50, .41, .26), np.clip(smooth(.62, .85, s) * .55 + ring * .4, 0, .8))
    c = mixc(c, (.35, .31, .25), smooth(.5, 1, f01(N, 5, 246, 5)) * .35)
    h = w1 * 3.2 + w2 * 1.2 + wv * .16
    return c, h, .93 + 0 * s, 3.6


def leather():
    f1, f2, rid = worley(N, 80, 251, 1.)
    gr = smooth(.02, .22, f2 - f1)
    c = mul(solid(N, (.155, .20, .165)), .72 + .4 * gr + .2 * (rid - .5))
    t = f01(N, 6, 252, 7, .6)
    ck = cracks(N, 9, 253, .05, 40) * smooth(.4, .7, f01(N, 4, 254, 4))
    tear = smooth(.86, .87, t)
    c = mixc(c, (.40, .36, .28), ck * .45)
    c = mixc(c, (.56, .47, .28), tear)
    c = mixc(c, (.32, .29, .22), smooth(.5, 1, f01(N, 4, 255, 5)) * .4)
    h = gr * .5 - ck * .8 - tear * 1.6 + fbm(N, 5, 256, 4) * .8
    return c, h, .40 + .2 * smooth(.4, 1, f01(N, 5, 257, 4)) + tear * .5, 3.4


def plastic():
    n = f01(N, 5, 261, 6)
    sc = scratches(N, 262, 200, 10, 150, None, 0, 1, .05)
    c = mul(solid(N, (.78, .77, .74)), .88 + .14 * n)
    c = mixc(c, (.45, .40, .30), smooth(.55, 1, f01(N, 4, 263, 6)) * .42)
    c = mul(c, 1 + sc * .10)
    sp = spots(N, 264, 240, .6, 2.4, .7)
    c = mul(c, 1 - sp * .4)
    h = fbm(N, 150, 265, 2) * .10 - sc * .25 + fbm(N, 3, 266, 3) * .5
    return c, h, .42 + .18 * n + sc * .1, 2.6


def paper():
    fib = nrm(fbm(N, 160, 271, 3))
    c = mul(solid(N, (.74, .70, .60)), .90 + .14 * fib)
    s = f01(N, 3, 272, 6)
    c = mixc(c, (.50, .39, .24), smooth(.45, .95, s) * .6)
    fold = np.zeros((N, N), F)
    for k in (.25, .5, .75):
        i = int(k * N)
        fold[i - 1:i + 2] = .8
        fold[:, i - 1:i + 2] = .8
    fold = blur(fold, 1.2)
    cr = nrm(fbm(N, 9, 273, 5, .5, ridge=True))
    c = mul(c, 1 - fold * .15)
    h = cr * 1.6 + fold * .8 + fib * .2
    return c, h, .94 + 0 * s, 2.6


def porcelain():
    n = f01(N, 4, 281, 5)
    cz = cracks(N, 26, 282, .035, 12)
    c = mul(solid(N, (.79, .785, .75)), .93 + .08 * n)
    c = mul(c, 1 - .22 * cz * f01(N, 5, 283, 3))
    dr = drips(N, 284, 40, .15, .7, (2, 9))
    c = mixc(c, (.42, .30, .155), dr * .6)
    c = mixc(c, (.40, .34, .24), smooth(.58, 1, f01(N, 4, 285, 6)) * .55)
    h = fbm(N, 3, 286, 3) * .5 - cz * .12
    return c, h, .13 + .10 * n + dr * .3 + .3 * smooth(.58, 1, f01(N, 4, 285, 6)), 2.2


def flesh():
    b = f01(N, 5, 291, 6)
    v = nrm(warp(fbm(N, 5, 292, 5, .5, ridge=True), fbm(N, 6, 293, 4) * 50, fbm(N, 6, 294, 4) * 50))
    vein = smooth(.80, .97, v)
    c = mixc((.52, .455, .40), (.43, .375, .355), b)
    c = mixc(c, (.27, .26, .30), vein * .55)
    blot = smooth(.55, .9, f01(N, 7, 295, 6))
    c = mixc(c, (.33, .20, .185), blot * .55)
    f1, f2, _ = worley(N, 120, 296, 1.)
    por = smooth(.0, .30, f2 - f1)
    c = mul(c, .86 + .16 * por)
    wr = nrm(fbm(N, 16, 297, 4, .55, fy=40, ridge=True))
    h = por * .35 + vein * .9 + wr * .7 + b * .5
    return c, h, .42 + .16 * b - .08 * vein, 3.6


def ground():
    f1, f2, rid = worley(N, 90, 301, 1.)
    st = smooth(.5, .2, f1)
    c = mul(solid(N, (.165, .165, .16)), .6 + .7 * rid * st + .25 * f01(N, 60, 302, 3))
    w = f01(N, 3, 303, 6)
    wet = smooth(.42, .60, w)
    c = mul(c, 1 - .5 * wet)
    rng = np.random.default_rng(304)
    leaf = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(leaf)
    for _ in range(150):
        x, y = rng.random(2) * N
        a, L, W = rng.random() * 7, rng.uniform(9, 20), rng.uniform(3, 7)
        ca, sa = np.cos(a), np.sin(a)
        col = tuple(int(v * 255) for v in np.array([.27, .175, .075]) * rng.uniform(.5, 1.3)) + (255,)
        pts = [(L, 0), (L * .3, W), (-L * .5, W * .8), (-L, 0), (-L * .5, -W * .8), (L * .3, -W)]
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                p = [(x + ox + px * ca - py * sa, y + oy + px * sa + py * ca) for px, py in pts]
                d.polygon(p, fill=col)
    la = np.asarray(leaf, F) / 255
    m = la[..., 3]
    c = mixc(c, la[..., :3], m * .9)
    ck = cracks(N, 4, 305, .02, 80)
    c = mul(c, 1 - ck * .6)
    h = st * .8 * (1 - wet * .8) + m * .8 - ck
    r = np.clip(.88 - wet * .72 + m * .15, .1, 1)
    return c, h, r, 4.


def floor_wood():
    # taco (parquet) escama de peixe simplificada em blocos 4x4 alternados
    n = 8
    y, x = np.indices((N, N)).astype(F)
    bx, by = np.floor(x / N * n).astype(int), np.floor(y / N * n).astype(int)
    alt = (bx + by) % 2
    lx, ly = x / N * n - bx, y / N * n - by
    u = np.where(alt == 0, lx, ly)
    v = np.where(alt == 0, ly, lx)
    k = np.floor(v * 4).astype(int)
    lv = v * 4 - k
    rng = np.random.default_rng(311)
    r0 = rng.random((n, n, 4)).astype(F)[by % n, bx % n, k]
    r1 = rng.random((n, n, 4)).astype(F)[by % n, bx % n, k]
    px = N / n
    d = np.minimum(np.minimum(u, 1 - u) * px, np.minimum(lv, 1 - lv) * px / 4)
    g1, f1 = _grain(312)
    g = np.where(alt == 0, g1.T, g1)
    fb = np.where(alt == 0, f1.T, f1)
    c = mixc((.20, .115, .062), (.42, .27, .155), nrm(g * .5 + fb * .3 + r0 * .8))
    m = smooth(.6, 2.2, d)
    wear = smooth(.4, .95, f01(N, 3, 315, 6))
    c = mixc(c, (.35, .30, .235), wear * .5)
    c = mul(c, .35 + .65 * m)
    miss = (r1 > .972).astype(F)
    c = mixc(c, (.13, .115, .095), miss)
    sc = scratches(N, 316, 220, 20, 220, None, 0, 1, .04)
    c = mixc(c, (.46, .37, .27), sc * .3)
    h = m * .8 + (r0 - .5) * .5 + g * .15 - miss * 1.8 - sc * .25 + ((lv - .5) * (r1 - .5)) * 1.2
    r = .36 + .34 * wear + (1 - m) * .3 + miss * .4 + .08 * fb
    return c, h, r, 3.6


MATS = [  # nome, função, metros por repetição, metálico
    ('plaster_paint', plaster_paint, 2.4, 0), ('plaster_dmg', plaster_dmg, 2.0, 0),
    ('tile_wall', tile_wall, 1.2, 0), ('tile_dmg', tile_dmg, 1.2, 0),
    ('floor_vinyl', floor_vinyl, 2.4, 0), ('floor_dmg', floor_dmg, 2.4, 0),
    ('ceil_tile', ceil_tile, 2.4, 0), ('ceil_dmg', ceil_dmg, 3.0, 0),
    ('concrete', concrete, 2.6, 0), ('concrete_dmg', concrete_dmg, 2.6, 0),
    ('small_tile', small_tile, 1.2, 0), ('metal_paint', metal_paint, 1.2, 0),
    ('metal_rust', metal_rust, 1.0, .35), ('steel', steel, .8, 1),
    ('wood_door', wood_door, 1.4, 0), ('wood_dark', wood_dark, 1.0, 0),
    ('cloth', cloth, 1.2, 0), ('leather', leather, .8, 0),
    ('plastic', plastic, .6, 0), ('paper', paper, .6, 0),
    ('porcelain', porcelain, 1.0, 0), ('flesh', flesh, .7, 0),
    ('ground', ground, 2.4, 0), ('floor_wood', floor_wood, 2.4, 0),
]


def make(i):
    name, fn, scale, metal = MATS[i]
    t0 = time.time()
    c, h, r, k = fn()
    c = np.clip(mul(c, cavity(h, .55, 5)), 0, 1)
    n = normal_from(h, k)
    r = np.clip(np.broadcast_to(r, (N, N)), .04, 1)
    a8 = Image.fromarray((c * 255 + .5).astype(np.uint8))
    nr = np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, r], -1)
    n8 = Image.fromarray((np.clip(nr, 0, 1) * 255 + .5).astype(np.uint8))
    a8.save(f'{OUT}/a_{name}.webp', quality=80, method=5)
    n8.save(f'{OUT}/n_{name}.webp', quality=82, method=5)
    a8.resize((512, 512), Image.LANCZOS).save(f'{OUT}/a_{name}_s.webp', quality=78, method=5)
    n8.resize((512, 512), Image.LANCZOS).save(f'{OUT}/n_{name}_s.webp', quality=80, method=5)
    # prévia iluminada
    Y, X = np.indices((N, N)) / N
    L = np.stack([.25 - X, Y - .2, np.full_like(X, .35)], -1)
    dist = np.linalg.norm(L, axis=-1, keepdims=True)
    L = L / dist
    nl = np.clip((n * L).sum(-1), 0, 1)
    H = L + np.array([0, 0, 1.])
    H /= np.linalg.norm(H, axis=-1, keepdims=True)
    al = np.maximum(r, .08) ** 2
    nh = np.clip((n * H).sum(-1), 0, 1)
    D = al ** 2 / (np.pi * (nh ** 2 * (al ** 2 - 1) + 1) ** 2)
    lin = c ** 2.2
    f0 = lin * metal + .04 * (1 - metal)
    img = (lin * (1 - metal) * nl[..., None] + np.minimum(D, 60)[..., None] * f0 * nl[..., None] * .25) * (.5 / (dist ** 2 + .1)) + lin * .05
    img = np.clip(img, 0, 1) ** (1 / 2.2)
    prev = Image.fromarray((img * 255).astype(np.uint8)).resize((384, 384), Image.LANCZOS)
    lin_avg = (c ** 2.2).mean((0, 1))
    return i, name, scale, metal, [round(float(x), 4) for x in lin_avg], round(float(r.mean()), 3), prev, round(time.time() - t0, 1)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    idx = [i for i, m in enumerate(MATS) if not only or m[0] in only]
    with Pool(4) as p:
        res = sorted(p.map(make, idx, chunksize=1))
    mj = os.path.join(os.path.dirname(__file__), 'materials.json')
    old = {m['name']: m for m in json.load(open(mj))} if os.path.exists(mj) else {}
    for i, name, scale, metal, avg, rm, prev, dt in res:
        old[name] = dict(name=name, id=i, scale=scale, metal=metal, albedo=avg, rough=rm)
    json.dump([old[m[0]] for m in MATS if m[0] in old], open(mj, 'w'), indent=0)
    cols = 6 if len(res) > 6 else len(res)
    sh = Image.new('RGB', (384 * cols, 384 * ((len(res) + cols - 1) // cols)))
    for k, r in enumerate(res):
        sh.paste(r[6], (384 * (k % cols), 384 * (k // cols)))
    sh.save(sys.argv[1])
    print([(r[1], r[7]) for r in res])
