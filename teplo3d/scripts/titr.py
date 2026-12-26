#!/usr/bin/env python3
"""Титры, плашки с градусами поверх кадров (1080×1920). Метки (0..1) приходят из kadr.py — плашки держатся за дом."""
import os, sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
K3 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../krysha3d/fonts'); W, H, SS = 1080, 1920, 2; WH, OR, RED, BL, GR = (255, 255, 255), (255, 122, 26), (226, 58, 22), (24, 96, 214), (52, 199, 110)
F = lambda s: ImageFont.truetype(f'{K3}/InterDisplay-ExtraBold.otf', int(s * SS))


def rows(L, y, lines, a=1.):
    """крупные слова: lines = [([(текст, цвет)], кегль)]"""
    d = ImageDraw.Draw(L)
    for ws, z in lines:
        t = ' '.join(w for w, _ in ws)
        while F(z).getlength(t) > 940 * SS: z -= 2
        f = F(z); x = (W * SS - f.getlength(t)) / 2
        for w, c in ws: d.text((x, y * SS), w, font=f, fill=(*c, int(255 * a))); x += f.getlength(w + ' ')
        y += z * 1.06


def badge(L, p, txt, col, s=1., z=50):
    """плашка с градусами: белая обводка, цветное тело"""
    f = F(z * s); w = f.getlength(txt) + 52 * SS * s; h = z * 1.62 * SS * s; x, y = min(max(p[0], .085), .915) * W * SS, (1 - p[1]) * H * SS; d = ImageDraw.Draw(L); b = 5 * SS * s
    d.rounded_rectangle((x - w / 2 - b, y - h / 2 - b, x + w / 2 + b, y + h / 2 + b), h / 2 + b, fill=(255, 255, 255, 255)); d.rounded_rectangle((x - w / 2, y - h / 2, x + w / 2, y + h / 2), h / 2, fill=(*col, 255)); d.text((x, y), txt, font=f, fill=(255, 255, 255, 255), anchor='mm')


def comp(im, L):
    x = im.convert('RGB').resize((W, H), Image.LANCZOS)
    if im.size != (W, H): x = x.filter(ImageFilter.UnsharpMask(1.6, 55, 1))
    L = L.resize((W, H), Image.LANCZOS); a = np.asarray(L, np.float32) / 255; q = np.asarray(x, np.float32) / 255; sh = np.asarray(Image.fromarray((a[..., 3] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)), np.float32)[..., None] / 255; q = q * (1 - .5 * np.roll(sh, 8, 0)); return Image.fromarray(((q * (1 - a[..., 3:]) + a[..., :3] * a[..., 3:]).clip(0, 1) * 255 + .5).astype(np.uint8))


STILL = dict(do=([([('ВЫ ТОПИТЕ', WH)], 118), ([('УЛИЦУ', OR)], 200)], [('room', '+22°', RED), ('attic', '+5°', OR), ('sky', '−15°', BL)]),
             led=([([('ВОТ ВАМ', WH)], 118), ([('СОСУЛЬКИ', OR)], 170)], [('attic', '+5°', OR)]),
             zaliv=([([('ЗАЛИВАЕМ', WH)], 118), ([('ПОЛИСТИРОЛБЕТОН', OR)], 104)], []),
             posle=([([('В ДОМЕ', WH), ('ТЕПЛО', OR)], 120), ([('СОСУЛЕК', WH), ('НЕТ', OR)], 120)], [('room', '+22°', RED), ('attic', '−12°', BL), ('sky', '−15°', BL)]))
if __name__ == '__main__':
    d = sys.argv[1]
    for n in sys.argv[2].split(','):
        L = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); t, b = STILL[n]; rows(L, 170, t); m = json.load(open(f'{d}/{n}.json')); [badge(L, m[k], x, c) for k, x, c in b]; comp(Image.open(f'{d}/{n}.png'), L).save(f'{d}/{n}_t.png')
