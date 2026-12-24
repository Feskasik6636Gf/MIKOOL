#!/usr/bin/env python3
"""Текст поверх кадров + звук -> mp4.  python3 scripts/post.py --frames out/frames --audio audio/mix.m4a --out out/video.mp4 [--n 300]"""
import argparse, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FPS = 30; W, H = 1080, 1920; SS = 2
OR, WH = (255, 122, 26), (255, 255, 255)
F = lambda s: ImageFont.truetype(f'{ROOT}/fonts/InterDisplay-ExtraBold.otf', int(s * SS))
# фраза: начало, конец, y верхней строки, строки [(слова (текст, время появления, цвет), кегль)]
T = [
    (.10, 1.32, 300, [([('ПОЛИСТИРОЛБЕТОН', .14, WH)], 101)]),
    (1.40, 3.72, 250, [([('УТЕПЛЕНИЕ', 1.60, WH)], 86), ([('НОВОГО', 2.30, OR)], 150), ([('ПОКОЛЕНИЯ', 2.70, OR)], 150)]),
    (3.98, 5.00, 280, [([('ЗАЛИВАЮТ', 4.02, WH)], 104), ([('НАСОСОМ', 4.46, OR)], 170)]),
    (5.02, 6.09, 250, [([('ПРЯМО', 5.04, WH)], 104), ([('НА КРЫШУ', 5.36, OR)], 162)]),
    (6.16, 7.65, 230, [([('ОДНИМ', 6.18, WH)], 92), ([('МОНОЛИТНЫМ', 6.60, OR)], 134), ([('СЛОЕМ', 7.22, WH)], 134)]),
    (7.72, 9.02, 270, [([('БЕЗ ЕДИНОГО', 7.74, WH)], 116), ([('ШВА', 8.50, OR)], 250)]),
    (9.10, 99, 270, [([('ОДИН', 9.14, WH), ('СЛОЙ', 9.48, OR)], 170)]),
]
eo = lambda t: 1 - (1 - min(1, max(0, t))) ** 4


def word(txt, size, col):
    f = F(size); b = f.getbbox(txt); pad = 60 * SS; im = Image.new('RGBA', (b[2] - b[0] + 2 * pad, int(size * SS * 1.1) + 2 * pad), (*col, 0)); ImageDraw.Draw(im).text((pad - b[0], pad), txt, font=f, fill=(*col, 255)); return im, b[2] - b[0], pad


C = {}
def get(txt, size, col):
    k = (txt, size, col)
    if k not in C: C[k] = word(*k)
    return C[k]


def overlay(t):
    A = np.zeros((H, W, 4), np.float32); hit = False
    for a, b, y0, rows in T:
        if not a <= t < b: continue
        out = min(1, max(0, (t - (b - .16)) / .16)) ** 2; y = y0; L = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); sc = 1 + .035 * (t - a)
        for ws, size in rows:
            fit = sum(get(x, size, c)[1] for x, _, c in ws) + size * .27 * SS * (len(ws) - 1); size *= min(1, 900 * SS / fit); gap = size * .27 * SS; tot = sum(get(x, size, c)[1] for x, _, c in ws) + gap * (len(ws) - 1); x = (W * SS - tot) / 2
            for txt, t0, col in ws:
                im, w, pad = get(txt, size, col); k = eo((t - t0) / .34)
                if t >= t0:
                    hit = True; dy = (1 - k) * size * .95 * SS - out * size * .5 * SS; m = im.copy()
                    # слово выезжает из-под невидимой линии
                    base = pad + int(size * SS * 1.06); cut = int(base - dy) if dy > 0 else m.height
                    if dy > 0: q = np.array(m); q[max(0, cut):, :, 3] = 0; m = Image.fromarray(q)
                    if k < 1: m = m.filter(ImageFilter.GaussianBlur((1 - k) * 5 * SS))
                    al = min(1, (t - t0) / .10) * (1 - out)
                    if al < 1: r = m.split(); m.putalpha(r[3].point(lambda v: int(v * al)))
                    L.alpha_composite(m, (max(0, int(x - pad)), int(y * SS - pad + dy)))
                x += w + gap
            y += size * 1.04
        if sc != 1: nw, nh = int(W * SS / sc), int(H * SS / sc); cy = (y0 + y) / 2 * SS; L = L.crop((int((W * SS - nw) / 2), int(cy - cy / sc), int((W * SS - nw) / 2) + nw, int(cy - cy / sc) + nh))
        L = L.resize((W, H), Image.LANCZOS); A = np.asarray(L, np.float32) / 255
    return A if hit else None


yy = (np.arange(H) / H)[:, None]; xx = (np.arange(W) / W - .5)[None]
VIG = 1 - .34 * np.clip((xx / .5) ** 2 * .35 + ((yy - .5) / .5) ** 2 * .65, 0, 1) ** 1.6; TOPD = 1 - .58 * np.exp(-((yy - .20) / .15) ** 2)


def frame(im, t):
    x = np.asarray(im.convert('RGB').resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 1)) if im.size != (W, H) else im.convert('RGB'), np.float32) / 255; o = overlay(t); x = x * VIG[..., None]
    if o is not None:
        a = o[..., 3:]; k = min(1, a.sum() / 60000); x = x * (1 - (1 - TOPD[..., None]) * k); s = Image.fromarray((o[..., 3] * 255).astype(np.uint8)); sh = np.asarray(s.filter(ImageFilter.GaussianBlur(16)), np.float32) / 255; x = x * (1 - .62 * np.clip(np.roll(sh, 8, 0), 0, 1)[..., None]); x = x * (1 - a) + o[..., :3] * a
    return (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--frames', default='out/frames'); p.add_argument('--audio'); p.add_argument('--out', default='out/video.mp4'); p.add_argument('--n', type=int, default=300); p.add_argument('--still', default=''); a = p.parse_args()
    if a.still:
        for f in a.still.split(','): Image.fromarray(frame(Image.open(f'{a.frames}/{int(f):04d}.png'), int(f) / FPS)).save(f'{a.out}/{int(f):04d}.png')
    else:
        c = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-'] + (['-i', a.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k'] if a.audio else []) + ['-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-movflags', '+faststart', '-t', f'{a.n / FPS:.3f}', a.out]
        q = subprocess.Popen(c, stdin=subprocess.PIPE)
        for f in range(a.n): q.stdin.write(frame(Image.open(f'{a.frames}/{f:04d}.png'), f / FPS).tobytes())
        q.stdin.close(); assert q.wait() == 0
