#!/usr/bin/env python3
"""Монтаж «Два дома. Одна ночь»: вытеснения, палитра тепловизора, свечение, титры, плашки, звук -> mp4.
PHONE='+996 ...' python3 scripts/montazh.py --frames out/frames --marks out/marks.json --audio audio/mix_noch.wav --out out/video.mp4   (номер только через переменную, в файлы не пишется)"""
import argparse, json, os, sys, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from plan import *
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W, H, SS = 1080, 1920, 2; OR, WH, CY = (255, 122, 26), (255, 255, 255), (120, 205, 255); FT = os.path.join(R, '../krysha3d/fonts/InterDisplay-ExtraBold.otf')
F = lru_cache(None)(lambda s: ImageFont.truetype(FT, int(s)))
PHONE = os.environ.get('PHONE', ''); T_PH = 37.45
sm = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, (x - a) / (b - a)))); eo = lambda t: 1 - (1 - min(1, max(0, t))) ** 4
# начало, конец, y, строки [([(слово, время, цвет)], кегль)]
T = [
    (.00, 1.92, 215, [([('НОЧЬ', -.30, WH)], 150), ([('−20°', .78, OR)], 300)]),
    (2.00, 3.90, 200, [([('В ПОСЁЛКЕ', 2.04, WH)], 112), ([('ОТКЛЮЧИЛИ', 2.80, WH)], 138), ([('СВЕТ', 3.32, OR)], 250)]),
    (3.94, 5.50, 200, [([('ДВА', 3.98, WH)], 150), ([('ОДИНАКОВЫХ', 4.42, OR)], 136), ([('ДОМА', 5.06, WH)], 180)]),
    (5.60, 7.48, 190, [([('КОТЛЫ', 5.68, WH), ('ВСТАЛИ', 6.12, WH)], 116), ([('В ОДНУ', 6.54, OR), ('МИНУТУ', 6.88, OR)], 122)]),
    (7.54, 8.78, 230, [([('ПРОХОДИТ', 7.58, WH)], 130), ([('ЧАС', 8.16, OR)], 270)]),
    (8.84, 11.02, 170, [([('В ПЕРВОМ ДОМЕ', 8.90, WH)], 104), ([('СТАНОВИТСЯ', 9.74, WH)], 104), ([('ПРОХЛАДНО', 10.22, OR)], 146)]),
    (11.08, 12.00, 230, [([('ТРИ', 11.14, WH)], 170), ([('ЧАСА', 11.48, OR)], 250)]),
    (12.04, 13.50, 200, [([('ДЕТИ СПЯТ', 12.08, WH)], 128), ([('В КУРТКАХ', 12.78, OR)], 158)]),
    (13.54, 14.92, 200, [([('А ВО ВТОРОМ', 13.56, WH)], 116), ([('ТИХО', 14.28, OR)], 260)]),
    (14.96, 16.86, 190, [([('ВСЕ СПЯТ', 15.00, WH)], 112), ([('ПОД ОБЫЧНЫМ', 15.58, WH)], 112), ([('ОДЕЯЛОМ', 16.18, OR)], 178)]),
    (16.90, 17.78, 240, [([('ПОЧЕМУ?', 16.94, OR)], 206)]),
    (17.82, 19.14, 200, [([('ВКЛЮЧАЕМ', 17.84, WH)], 126), ([('ТЕПЛОВИЗОР', 18.40, OR)], 140)]),
    (19.20, 20.60, 200, [([('ПЕРВЫЙ ДОМ', 19.24, WH)], 122), ([('СВЕТИТСЯ', 19.86, OR)], 172)]),
    (20.64, 22.36, 200, [([('ТЕПЛО УХОДИТ', 20.68, WH)], 112), ([('ЧЕРЕЗ', 21.44, OR), ('ЧЕРДАК', 21.72, OR)], 124)]),
    (22.40, 23.92, 200, [([('ВТОРОЙ', 22.44, WH)], 150), ([('ПОЧТИ', 22.94, OR), ('ТЁМНЫЙ', 23.28, OR)], 118)]),
    (23.96, 25.28, 200, [([('ТЕПЛО', 24.00, OR)], 214), ([('ОСТАЛОСЬ', 24.34, WH), ('ВНУТРИ', 24.80, WH)], 104)]),
    (25.40, 27.48, 190, [([('ВСЯ РАЗНИЦА', 25.46, WH)], 122), ([('НАД', 26.40, OR), ('ПОТОЛКОМ', 26.72, OR)], 126)]),
    (27.56, 28.94, 190, [([('ТАМ', 27.62, WH)], 150), ([('ПОЛИСТИРОЛБЕТОН', 27.84, OR)], 106)]),
    (28.98, 30.10, 200, [([('ЕГО', 29.02, WH)], 150), ([('НЕ ВИДНО', 29.42, OR)], 172)]),
    (30.14, 31.38, 200, [([('О НЁМ', 30.20, WH)], 140), ([('НЕ ВСПОМИНАЕШЬ', 30.50, OR)], 108)]),
    (31.44, 33.40, 200, [([('ПОКА НЕ НАСТУПИТ', 31.48, WH)], 98), ([('ТАКАЯ', 32.44, OR), ('НОЧЬ', 32.82, OR)], 142)]),
    (33.46, 35.44, 200, [([('ЗИМА', 33.50, WH), ('ПРОВЕРИТ', 34.02, WH)], 110), ([('КАЖДЫЙ', 34.54, OR), ('ДОМ', 35.00, OR)], 134)]),
    (35.52, 37.14, 200, [([('ВАШ', 35.58, WH)], 190), ([('ГОТОВ?', 35.96, OR)], 250)]),
    (37.20, 99, 200, [([('ПОДГОТОВЬТЕ', 37.22, WH)], 126), ([('ДОМ', 37.50, OR), ('К ЗИМЕ', 37.72, OR)], 156)]),
]
DET = dict(p1=('ДОМ 1', OR), p2=('ДОМ 2', CY))


@lru_cache(None)
def word(txt, size, col):
    f = F(size * SS); b = f.getbbox(txt); pad = 60 * SS; im = Image.new('RGBA', (b[2] - b[0] + 2 * pad, int(size * SS * 1.12) + 2 * pad), (*col, 0)); ImageDraw.Draw(im).text((pad - b[0], pad), txt, font=f, fill=(*col, 255)); return im, b[2] - b[0], pad


def captions(L, t):
    for a, b, y0, rows in T:
        if not a <= t < b: continue
        out = min(1, max(0, (t - (b - .14)) / .14)) ** 2; y = y0
        for ws, size in rows:
            tot = sum(word(x, size, c)[1] for x, _, c in ws) + size * .27 * SS * (len(ws) - 1); k = min(1, 930 * SS / tot); size = int(size * k); gap = size * .27 * SS; tot = sum(word(x, size, c)[1] for x, _, c in ws) + gap * (len(ws) - 1); x = (W * SS - tot) / 2
            for txt, t0, col in ws:
                im, w, pad = word(txt, size, col); k = eo((t - t0) / .30)
                if t >= t0:
                    dy = (1 - k) * size * .95 * SS - out * size * .45 * SS; m = im
                    if dy > 0: q = np.array(m); q[max(0, int(pad + int(size * SS * 1.06) - dy)):, :, 3] = 0; m = Image.fromarray(q)
                    if k < .98: m = m.filter(ImageFilter.GaussianBlur((1 - k) * 5 * SS))
                    al = min(1, (t - t0) / .09) * (1 - out)
                    if al < 1: r = m.split(); m = m.copy(); m.putalpha(r[3].point(lambda v: int(v * al)))
                    X, Y = int(x - pad), int(y * SS - pad + dy); cx, cy = max(0, -X), max(0, -Y); L.alpha_composite(m, (max(0, X), max(0, Y)), (cx, cy))
                x += w + gap
            y += size * 1.05


def pill(L, x, y, txt, fill, fg, z=46, s=1., line=None):
    """плашка: середина в пикселях 1080×1920"""
    if s <= .30: return
    f = F(z * s * SS); w = f.getlength(txt) + 50 * s * SS; h = z * 1.62 * s * SS; x = min(max(x * SS, w / 2 + 36 * SS), W * SS - w / 2 - 36 * SS); y *= SS; d = ImageDraw.Draw(L); d.rounded_rectangle((x - w / 2, y - h / 2, x + w / 2, y + h / 2), h / 2, fill=fill, outline=line, width=int(4 * SS)); d.text((x, y), txt, font=f, fill=fg, anchor='mm')


def spot(L, p, txt, col, k):
    """точка замера тепловизора: перекрестие и градусы"""
    if k <= .02 or not (0 < p[0] < 1 and 0 < p[1] < 1 and p[2] > 0): return
    x, y = p[0] * W * SS, (1 - p[1]) * H * SS; d = ImageDraw.Draw(L); r = 26 * SS * (2 - k); a = int(255 * k); [d.line((x + a0 * r * .45, y + b0 * r * .45, x + a0 * r * 1.5, y + b0 * r * 1.5), fill=(255, 255, 255, a), width=5 * SS) for a0, b0 in ((1, 0), (-1, 0), (0, 1), (0, -1))]; d.ellipse((x - r, y - r, x + r, y + r), outline=(255, 255, 255, a), width=5 * SS); pill(L, p[0] * W, (1 - p[1]) * H + 92, txt, (10, 12, 22, int(215 * k)), (*col, a), 58, .7 + .3 * k)


def pal():
    """палитра «раскалённое железо»"""
    K = [(0, (4, 3, 18)), (.10, (22, 8, 74)), (.24, (74, 10, 132)), (.40, (164, 22, 128)), (.55, (226, 62, 58)), (.70, (250, 128, 20)), (.86, (255, 210, 60)), (1, (255, 252, 225))]; x = np.linspace(0, 1, 256); return np.stack([np.interp(x, [k for k, _ in K], [c[i] for _, c in K]) for i in range(3)], -1).astype(np.float32) / 255
PAL = pal()
PALY = (np.arange(H) / H)[:, None]; PX = (np.arange(W) / W - .5)[None]; VIG = (1 - .34 * np.clip((PX / .5) ** 2 * .40 + ((PALY - .5) / .5) ** 2 * .60, 0, 1) ** 1.5)[..., None].astype(np.float32); TOPD = (1 - .42 * np.exp(-((PALY - .20) / .15) ** 2))[..., None].astype(np.float32)


def load(d, f, sfx=''):
    im = Image.open(f'{d}/{f:04d}{sfx}.png').convert('RGB'); return im if im.size == (W, H) else im.resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 1))


def grade(im, t, n):
    x = np.asarray(im, np.float32) / 255; q = im.resize((W // 4, H // 4), Image.BILINEAR); s = np.asarray(q, np.float32) / 255; hi = np.clip(s.max(-1, keepdims=True) - .62, 0, 1) / .38 * s; hi = Image.fromarray((np.clip(hi, 0, 1) * 255).astype(np.uint8)); g = sum(k * np.asarray(hi.filter(ImageFilter.GaussianBlur(r)).resize((W, H), Image.BILINEAR), np.float32) / 255 for r, k in ((4, .40), (14, .42), (38, .38))); k = .55 if n in ('razrez',) else 1.; x = 1 - (1 - x) * (1 - np.clip(g * k * .95, 0, 1)); l = x.mean(-1, keepdims=True)
    if SHOTS[n][2] == 'selo': x = np.clip(x * 1.10, 0, 1); x = x * .55 + x * x * (3 - 2 * x) * .45; x = l + (x - l) * 1.06
    else: x = np.clip(x * 1.16, 0, 1); x = x * .72 + x * x * (3 - 2 * x) * .28
    return x


def thermo(d, f, t):
    im = Image.open(f'{d}/{f:04d}_t.png').convert('L'); im = im.resize((W // 3, H // 3), Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.2)).resize((W, H), Image.BICUBIC); v = np.asarray(im, np.float32) / 255; rng = np.random.default_rng(f); nz = np.asarray(Image.fromarray((rng.random((H // 6, W // 6)) * 255).astype(np.uint8)).resize((W, H), Image.NEAREST), np.float32) / 255 - .5; v = np.clip(v * 1.04 + nz * .022, 0, 1); x = PAL[(v * 255).astype(np.uint8)]; hot = Image.fromarray(((x * np.clip(v - .55, 0, 1)[..., None] / .45) * 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(16)).resize((W, H), Image.BILINEAR); x = 1 - (1 - x) * (1 - .55 * np.asarray(hot, np.float32) / 255); return x


def hud(L, t, k):
    """рамка прибора: уголки, шкала, мигающая точка"""
    a = int(255 * k); d = ImageDraw.Draw(L); m, q, w = 44 * SS, 92 * SS, 6 * SS; y0, y1 = 120 * SS, 1560 * SS
    for x, sx in ((m, 1), (W * SS - m, -1)):
        for y, sy in ((y0, 1), (y1, -1)): d.line((x, y, x + sx * q, y), fill=(255, 255, 255, a), width=w); d.line((x, y - sy * w / 2, x, y + sy * q), fill=(255, 255, 255, a), width=w)
    X, Y0, Y1 = (W - 92) * SS, 760 * SS, 1300 * SS
    for i in range(108): c = PAL[int(255 * (1 - i / 107))]; d.rectangle((X, Y0 + (Y1 - Y0) * i / 108, X + 30 * SS, Y0 + (Y1 - Y0) * (i + 1) / 108), fill=(*[int(v * 255) for v in c], a))
    d.rectangle((X - 3 * SS, Y0 - 3 * SS, X + 33 * SS, Y1 + 3 * SS), outline=(255, 255, 255, a), width=3 * SS); f = F(34 * SS); d.text((X + 15 * SS, Y0 - 32 * SS), '0°', font=f, fill=(255, 255, 255, a), anchor='mm'); d.text((X + 15 * SS, Y1 + 32 * SS), '−20°', font=f, fill=(255, 255, 255, a), anchor='mm')
    if t * 1.6 % 1 < .6: d.ellipse((74 * SS, 1492 * SS, 98 * SS, 1516 * SS), fill=(255, 60, 50, a))
    d.text((112 * SS, 1504 * SS), 'ТЕПЛОВИЗОР', font=f, fill=(255, 255, 255, a), anchor='lm')


def button(L, t):
    k = t - T_PH
    if k < 0: return
    s = eo(k / .30) * (1 + .10 * np.exp(-k * 9) * np.sin(k * 26)) * (1 + .018 * np.sin(max(0, k - .5) * 5.2)); w, h = 900, 180; big = PHONE or 'ЗВОНИТЕ'; B = Image.new('RGBA', (w * SS, h * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(B); d.rounded_rectangle((0, 0, w * SS - 1, h * SS - 1), 46 * SS, fill=(*OR, 255)); x = int(((k * .55) % 1.6 - .3) * w * SS); g = Image.new('L', B.size, 0); ImageDraw.Draw(g).polygon([(x, 0), (x + 70 * SS, 0), (x + 10 * SS, h * SS), (x - 60 * SS, h * SS)], fill=90); q = np.array(B); g = np.asarray(g.filter(ImageFilter.GaussianBlur(9 * SS)), np.float32)[..., None] / 255; q[..., :3] = (q[..., :3] * (1 - g) + 255 * g).astype(np.uint8); B = Image.fromarray(q); d = ImageDraw.Draw(B); z = 122
    while F(z * SS).getlength(big) > (w - 90) * SS: z -= 2
    d.text((w * SS / 2, h * SS / 2), big, font=F(z * SS), fill=(12, 16, 28, 255), anchor='mm'); B = B.resize((max(1, int(w * SS * s)), max(1, int(h * SS * s))), Image.LANCZOS); L.alpha_composite(B, (int((W * SS - B.width) / 2), int(1500 * SS - B.height / 2)))
    a = eo((k - .30) / .35); k > .30 and ImageDraw.Draw(L).text((W * SS / 2, (1352 + 26 * (1 - a)) * SS), 'ЗВОНИТЕ', font=F(64 * SS), fill=(255, 255, 255, int(255 * a)), anchor='mm')


def labels(L, t, n, M):
    pop = lambda t0, t1=99: eo((t - t0) / .28) * (1 - sm(t1 - .14, t1, t)); P = lambda k: (M[k][0] * W, (1 - M[k][1]) * H); D1, D2 = ((*OR, 255), (12, 16, 28, 255)), ((*CY, 255), (12, 16, 28, 255))
    if n == 'dva':
        for k, t0, c, x in (('tA', 4.10, D1, 'ДОМ 1'), ('tB', 4.30, D2, 'ДОМ 2')): x0, y0 = P(k); pill(L, x0, y0 - 14, x, *c, 48, pop(t0, 5.52))
    if n == 'kotly': pill(L, W * .25, 1500, 'ДОМ 1', *D1, 50, pop(5.62, 7.50)); pill(L, W * .75, 1500, 'ДОМ 2', *D2, 50, pop(5.70, 7.50))
    if n in ('chas', 'holod'): pill(L, W * .5, 112, 'ДОМ 1', *D1, 44, 1.)
    if n == 'teplo': pill(L, W * .5, 112, 'ДОМ 2', *D2, 44, pop(13.66))
    if n in ('chas', 'holod'):
        c = 21 - 5 * sm(8.75, 10.75, t) - 6 * sm(11.1, 11.9, t); k = pop(8.86, 11.05) if n == 'chas' else pop(12.10, 13.52); pill(L, W * .5, 1600 if n != 'chas' else 1560, f'В КОМНАТЕ +{c:.0f}°', (10, 14, 28, 225), (*(CY if c < 18.5 else WH), 255), 64, k, (*CY, 255))
    if n == 'teplo': pill(L, W * .5, 1600, 'В КОМНАТЕ +20°', (10, 14, 28, 225), (*OR, 255), 64, pop(13.95, 16.93), (*OR, 255))
    if n in ('vopros', 'teplovizor'):
        k = sm(17.80, 18.05, t); k > 0 and hud(L, t, k)
        if t >= 18.98: spot(L, M['rA'], '−5°', (255, 214, 90), pop(19.30, 22.60)); spot(L, M['rB'], '−18°', CY, pop(22.75, 25.30)); pill(L, *P('wB'), 'ВНУТРИ +20°', (10, 14, 28, 225), (*OR, 255), 56, pop(24.10, 25.30), (*OR, 255))
    if n == 'razrez' and t < 27.2:
        for k, t0, c, x in (('tA', 25.62, D1, 'ДОМ 1'), ('tB', 25.72, D2, 'ДОМ 2')): x0, y0 = P(k); pill(L, x0, y0 - 10, x, *c, 48, pop(t0, 26.55))
    if n == 'razrez' and 27.3 < t < 29.0: pill(L, W * .5, 1600, 'ТАК ЕГО ЗАЛИВАЛИ', (10, 14, 28, 225), (255, 255, 255, 255), 50, pop(27.36, 28.98), (*OR, 255))
    if n == 'razrez' and t > 29.0: pill(L, W * .5, 1500, 'БЕЗ ОТОПЛЕНИЯ: +20°', (10, 14, 28, 225), (*OR, 255), 50, pop(30.62, 31.40), (*OR, 255))


def line_mix(a, b, m, e):
    """a→b по маске m (0..1), e — светящаяся кромка"""
    return a * (1 - m) + b * m + e


def frame(d, f, M):
    t = f / FPS; n = shot_of(t); ps = passes(f); s = [p[0] for p in ps]
    if s == ['_t']: x = thermo(d, f, t)
    else: x = grade(load(d, f), t, n)
    if '_t' in s and '' in s:                        # луч тепловизора сверху вниз
        k = (t - W_TERM[0]) / (W_TERM[1] - W_TERM[0]); y = -.06 + 1.12 * k ** .9; m = np.clip((y - PALY) / .010 + .5, 0, 1)[..., None]; e = (np.exp(-((PALY - y) / .006) ** 2) + .35 * np.exp(-((PALY - y) / .035) ** 2))[..., None] * np.array([1, .75, .45]); x = line_mix(x, thermo(d, f, t), m, e)
    if '_b' in s and n == 'teplo':                   # холод → тепло: тёплая волна слева направо
        k = sm(0, 1, (t - W_KOMN[0]) / (W_KOMN[1] - W_KOMN[0])); u = PX + .5 + .10 * (PALY - .5) + .012 * np.sin(PALY * 40 + t * 20); y = -.2 + 1.4 * k; m = np.clip((y - u) / .05 + .5, 0, 1)[..., None]; e = np.exp(-((u - y) / .035) ** 2)[..., None] * np.array([1, .55, .18]) * .7; x = line_mix(grade(load(d, f, '_b'), t, n), x, m, e)
    if '_b' in s and n == 'razrez':                  # фасад снимается снизу вверх
        k = sm(0, 1, (t - W_OPEN[0]) / (W_OPEN[1] - W_OPEN[0])); y = .84 - .58 * k; m = np.clip((PALY - y) / .006 + .5, 0, 1)[..., None]; e = (np.exp(-((PALY - y) / .0035) ** 2) + .30 * np.exp(-((PALY - y) / .022) ** 2))[..., None] * np.array([1, .52, .14]) * (1 - sm(.85, 1, (t - W_OPEN[0]) / (W_OPEN[1] - W_OPEN[0]))) * sm(0, .12, (t - W_OPEN[0]) / (W_OPEN[1] - W_OPEN[0])); x = line_mix(x, grade(load(d, f, '_b'), t, n), m, e)
    dt = t - SHOTS['razrez'][0]
    if -.001 <= dt < .12: x = x + (1 - dt / .12) * .55
    for t0, k in ((27.30, .50), (29.05, .35)):       # вспышка: заглянули в прошлое и вернулись
        dt = t - t0; x = x + k * np.exp(-abs(dt) / (.035 if dt < 0 else .09)) * np.array([1, .90, .74], np.float32) if -.12 < dt < .4 else x
    x = x * VIG; L = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); labels(L, t, n, M); lb = L.copy() if 0 else L; captions(L, t); button(L, t); o = np.asarray(L.resize((W, H), Image.BOX), np.float32) / 255; a = o[..., 3:]; k = min(1, a[:900].sum() / 60000); x = x * (1 - (1 - TOPD) * k); sh = np.asarray(Image.fromarray((o[..., 3] * 255).astype(np.uint8)).resize((W // 2, H // 2)).filter(ImageFilter.GaussianBlur(8)).resize((W, H)), np.float32) / 255; x = x * (1 - .60 * np.clip(np.roll(sh, 8, 0), 0, 1)[..., None]); x = x * (1 - a) + o[..., :3] * a
    return (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)


def work(q): return frame(*q).tobytes()


if __name__ == '__main__':
    p = argparse.ArgumentParser(); [p.add_argument('--' + k, default=v) for k, v in dict(frames='out/frames', marks='out/marks.json', audio='', out='out/video.mp4', still='', crf='16', fps_step='1', max='14', a='0', b=str(N)).items()]; a = p.parse_args(); M = json.load(open(a.marks))
    if a.still:
        for f in a.still.split(','): Image.fromarray(frame(a.frames, int(f), M[int(f)])).save(f'{a.out}/{int(f):04d}.jpg', quality=92)
    else:
        A, B = int(a.a), int(a.b); c = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-'] + (['-ss', f'{A / FPS:.4f}', '-i', a.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k'] if a.audio else []) + ['-c:v', 'libx264', '-preset', 'medium', '-crf', a.crf, '-maxrate', f'{a.max}M', '-bufsize', f'{2 * int(a.max)}M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-movflags', '+faststart', '-t', f'{(B - A) / FPS:.3f}', a.out]; q = subprocess.Popen(c, stdin=subprocess.PIPE)
        with Pool(os.cpu_count()) as pl:
            for b in pl.imap(work, [(a.frames, f, M[f]) for f in range(A, B)], 2): q.stdin.write(b)
        q.stdin.close(); assert q.wait() == 0
