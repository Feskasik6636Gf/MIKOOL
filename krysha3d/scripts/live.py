#!/usr/bin/env python3
"""Новый монтаж: живая съёмка + 3D → папка кадров 0000…1556.png для post.py.
python3 scripts/live.py --d3 КАДРЫ_3D --live ПАПКА(f1,f2,u1,u2) --out ПАПКА [--only 0,40,…]
f1/f2 — кадры двух видео заказчика, u1/u2 — они же после нейросети ×4 (Real-ESRGAN general-x4v3). Видео в репозитории нет."""
import argparse, os, numpy as np
from multiprocessing import Pool
from PIL import Image, ImageFilter
from cut import new
W, H = 1080, 1920
# старый кадр от, до, видео, первый кадр видео — остальное берём из 3D
LIVE = [(0, 40, 2, 566), (152, 183, 2, 535), (183, 230, 1, 20), (362, 388, 2, 213), (892, 932, 2, 605), (984, 1008, 1, 208), (1008, 1032, 1, 279), (1222, 1258, 1, 68)]


def sm(a, b, x): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)


def grade(x, v):
    """вытянуть тени, добавить объём, тени — в синий, как в 3D"""
    if v == 2:                                                       # струя — серый бетон, а не белая вода: света приглушить, синеву убрать
        x = np.clip((x ** .78 - .03) / .97, 0, 1); x = x * (1 - .26 * sm(.35, 1, x)); hi = sm(.30, .62, x.mean(-1, keepdims=True)); g = x.mean(-1, keepdims=True); x = x * (1 - .75 * hi) + g * np.array([1.005, 1.0, .985], np.float32) * .75 * hi
    else: x = np.clip((x - .012) / .988, 0, 1); x = x * (1 - .13 * sm(.45, 1, x))
    x = x + (.08 if v == 2 else .05) * (x - .5) * 4 * x * (1 - x); l = (x @ np.array([.2126, .7152, .0722], np.float32))[..., None]; x = l + (x - l) * (1.12 if v == 2 else 1.10)
    sh = (1 - sm(0, .55, l)) * (.55 if v == 2 else 1); return x * (1 - sh * np.array([.16, .07, -.10], np.float32)) + sh * np.array([.004, .010, .026], np.float32)


def live(q):
    d, out, f, v, s, i, n = q; a = Image.open(f'{d}/u{v}/{s + i:04d}.png').convert('RGB'); b = Image.open(f'{d}/f{v}/{s + i:04d}.png').convert('RGB')
    z = 1.015 + .085 * np.exp(-i / 1.7) + .045 * i / max(1, n)                                      # толчок на склейке и медленный наезд
    def fit(im): k = max(W / im.width, H / im.height) * z; w, h = W / k, H / k; x, y = (im.width - w) / 2, (im.height - h) / 2; return im.resize((W, H), Image.LANCZOS, box=(x, y, x + w, y + h))
    k = .74 if v == 2 else .60; x = k * np.asarray(fit(a), np.float32) + (1 - k) * np.asarray(fit(b), np.float32); m = Image.fromarray(x.clip(0, 255).astype(np.uint8)); y, cb, cr = m.convert('YCbCr').split(); m = Image.merge('YCbCr', (y, *(c.filter(ImageFilter.GaussianBlur(9)) for c in (cb, cr)))).convert('RGB')   # цветной шум телефона — убрать
    m = m.filter(ImageFilter.UnsharpMask(22, 14 if v == 2 else 6, 0)).filter(ImageFilter.UnsharpMask(1.3, 45 if v == 2 else 28, 2))
    x = grade(np.asarray(m, np.float32) / 255, v); x = x * (1 + .30 * np.exp(-i / 1.3)); x += np.random.default_rng(f).normal(0, .010, (H, W, 1)).astype(np.float32); Image.fromarray((x.clip(0, 1) * 255 + .5).astype(np.uint8)).save(f'{out}/{new(f):04d}.png', compress_level=1); return f


if __name__ == '__main__':
    p = argparse.ArgumentParser(); [p.add_argument('--' + k, required=True) for k in ('d3', 'live', 'out')]; p.add_argument('--only', default=''); a = p.parse_args(); os.makedirs(a.out, exist_ok=True); jobs = {}; only = set(map(int, a.only.split(','))) if a.only else None
    for f0, f1, v, s in LIVE:
        for f in range(f0, f1): jobs[f] = (a.live, a.out, f, v, s, f - f0, f1 - f0)
    for f in range(1650):
        if new(f) is None or f in jobs or only: continue
        o = f'{a.out}/{new(f):04d}.png'
        if os.path.lexists(o): os.remove(o)
        os.symlink(os.path.realpath(f'{a.d3}/{f:04d}.png'), o)
    with Pool(4) as pl: print(len(pl.map(live, [q for f, q in jobs.items() if not only or f in only], 2)), 'живых кадров')
