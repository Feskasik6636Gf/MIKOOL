#!/usr/bin/env python3
"""Текст поверх кадров + звук -> mp4.  python3 scripts/post.py --frames out/frames --audio audio/mix.m4a --out out/video.mp4 [--n 300]"""
import argparse, os, subprocess, numpy as np
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from cut import A, B, F0, F1, TOTAL, nt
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
    (9.10, 9.99, 270, [([('ОДИН', 9.14, WH), ('СЛОЙ', 9.48, OR)], 170)]),
    (10.00, 10.84, 270, [([('И', 10.02, WH), ('УТЕПЛЕНИЕ', 10.14, OR)], 170)]),
    (10.90, 12.17, 260, [([('И УКЛОН', 10.96, WH)], 116), ([('ДЛЯ ВОДЫ', 11.48, OR)], 172)]),
    (12.22, 12.90, 290, [([('БЫСТРО', 12.26, OR)], 200)]),
    (12.94, 14.44, 230, [([('ЧИСТО', 12.95, WH)], 170), ([('БЕЗ МЕШКОВ', 13.48, OR)], 150)]),
    (14.48, 16.90, 230, [([('ВАТА', 14.52, WH)], 170), ([('НАМОКАЕТ', 15.40, OR)], 146), ([('И СЛЁЖИВАЕТСЯ', 16.08, OR)], 120)]),
    (16.98, 18.74, 230, [([('ПЕНОПЛАСТ', 17.08, WH)], 128), ([('ГРЫЗУТ', 17.78, OR), ('МЫШИ', 18.22, OR)], 150)]),
    (18.80, 20.07, 290, [([('ПОЛИСТИРОЛБЕТОН', 19.02, OR)], 104)]),
    (20.12, 21.20, 260, [([('НЕ БОИТСЯ', 20.14, WH)], 116), ([('МОРОЗА', 20.70, OR)], 190)]),
    (21.26, 22.67, 260, [([('НЕ ПОДДЕРЖИВАЕТ', 21.30, WH)], 98), ([('ГОРЕНИЕ', 22.10, OR)], 184)]),
    (22.72, 23.87, 260, [([('НЕ ВПИТЫВАЕТ', 22.78, WH)], 110), ([('ВЛАГУ', 23.46, OR)], 200)]),
    (23.92, 25.50, 260, [([('НЕ ПРИВЛЕКАЕТ', 24.02, WH)], 108), ([('ГРЫЗУНОВ', 24.78, OR)], 164)]),
    (25.56, 26.30, 290, [([('ЛЁГКИЙ', 25.78, OR)], 200)]),
    (26.36, 28.10, 250, [([('ПОЧТИ', 26.38, WH), ('НЕ', 26.76, WH), ('НАГРУЖАЕТ', 26.88, WH)], 100), ([('ПЕРЕКРЫТИЯ', 27.38, OR)], 146)]),
    (28.18, 29.70, 260, [([('НЕ ПРОСЕДАЕТ', 28.38, WH)], 112), ([('С ГОДАМИ', 29.06, OR)], 172)]),
    (29.80, 31.04, 260, [([('НО ВАЖНО,', 29.92, WH)], 116), ([('КАКОЙ', 30.58, OR)], 210)]),
    (31.09, 32.77, 260, [([('ПОЛИСТИРОЛБЕТОН', 31.10, WH)], 101), ([('ВАМ ЗАЛЬЮТ', 31.96, OR)], 150)]),
    (32.92, 34.37, 260, [([('МЫ ДЕЛАЕМ', 32.98, WH)], 112), ([('НАСТОЯЩИЙ', 33.58, OR)], 156)]),
    (34.44, 35.24, 270, [([('БЕЗ', 34.52, WH)], 116), ([('ПЕСКА', 34.74, OR)], 210)]),
    (35.29, 36.31, 270, [([('БЕЗ', 35.32, WH)], 116), ([('ПЕНОБЕТОНА', 35.56, OR)], 146)]),
    (36.40, 38.74, 200, [([('НИКОГДА', 36.58, WH)], 116), ([('НЕ ОБМАНЫВАЕМ', 37.18, OR)], 126), ([('НА ПЛОТНОСТИ', 37.86, WH)], 104)]),
    (38.86, 40.71, 230, [([('ОДИН РАЗ СДЕЛАЛ', 38.98, WH)], 100), ([('И ЗАБЫЛ', 40.04, OR)], 180)]),
    (40.86, 42.86, 250, [([('ПОЛИСТИРОЛБЕТОН', 40.90, WH)], 101), ([('НА КРЫШУ', 42.02, OR)], 172)]),
    (43.00, 45.52, 250, [([('ТЁПЛЫЙ ВЕРХ —', 43.02, WH)], 116), ([('ТЁПЛЫЙ ДОМ', 44.06, OR)], 150)]),
    (45.58, 99, 205, [([('ПРИЕДЕМ,', 45.70, WH)], 116), ([('ЗАМЕРИМ,', 46.66, OR)], 162), ([('ПОКАЖЕМ', 47.90, WH), ('ОБРАЗЦЫ', 48.46, WH)], 94)]),
]
PHONE = os.environ.get('PHONE', '')                       # номер на плашке; пусто — просто «ЗВОНИТЕ»
BTN = 51.50 - (F1 - F0)
eo = lambda t: 1 - (1 - min(1, max(0, t))) ** 4


T = [(nt(a), nt(b), y, [([(x, nt(t0), c) for x, t0, c in ws], z) for ws, z in rows]) for a, b, y, rows in T if not (A - .1 < a and b < B + .2 and nt(b) - nt(a) < .3)]; BTN = nt(BTN)


def word(txt, size, col):
    f = F(size); b = f.getbbox(txt); pad = 60 * SS; im = Image.new('RGBA', (b[2] - b[0] + 2 * pad, int(size * SS * 1.1) + 2 * pad), (*col, 0)); ImageDraw.Draw(im).text((pad - b[0], pad), txt, font=f, fill=(*col, 255)); return im, b[2] - b[0], pad


C = {}
def get(txt, size, col):
    k = (txt, size, col)
    if k not in C: C[k] = word(*k)
    return C[k]


def button(t):
    """оранжевая плашка внизу: выпрыгивает, дышит, по ней пробегает блик"""
    k = t - BTN; s = eo(k / .30) * (1 + .10 * np.exp(-k * 9) * np.sin(k * 26)) * (1 + .018 * np.sin(max(0, k - .5) * 5.2)); w, h = 880, 176; big = PHONE or 'ЗВОНИТЕ'; small = 'ЗВОНИТЕ — РАССКАЖЕМ ПОДРОБНЕЕ' if PHONE else 'РАССКАЖЕМ ПОДРОБНЕЕ'
    L = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); B = Image.new('RGBA', (w * SS, h * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(B); d.rounded_rectangle((0, 0, w * SS - 1, h * SS - 1), 46 * SS, fill=(*OR, 255)); x = int(((k * .55) % 1.6 - .3) * w * SS); g = Image.new('L', B.size, 0); ImageDraw.Draw(g).polygon([(x, 0), (x + 70 * SS, 0), (x + 10 * SS, h * SS), (x - 60 * SS, h * SS)], fill=90); q = np.array(B); g = np.asarray(g.filter(ImageFilter.GaussianBlur(9 * SS)), np.float32)[..., None] / 255; q[..., :3] = (q[..., :3] * (1 - g) + 255 * g).astype(np.uint8); B = Image.fromarray(q); d = ImageDraw.Draw(B)
    z = 118
    while F(z).getlength(big) > (w - 90) * SS: z -= 2
    d.text((w * SS / 2, h * SS / 2), big, font=F(z), fill=(12, 16, 28, 255), anchor='mm'); B = B.resize((max(1, int(w * SS * s)), max(1, int(h * SS * s))), Image.LANCZOS); L.alpha_composite(B, (int((W * SS - B.width) / 2), int(1330 * SS - B.height / 2)))
    a = eo((k - .35) / .35)
    if k > .35: ImageDraw.Draw(L).text((W * SS / 2, (1478 + 26 * (1 - a)) * SS), small, font=F(46), fill=(255, 255, 255, int(255 * a)), anchor='mm')
    return np.asarray(L.resize((W, H), Image.LANCZOS), np.float32) / 255


def overlay(t):
    A = np.zeros((H, W, 4), np.float32); hit = False
    for a, b, y0, rows in T:
        if not a <= t < b: continue
        out = min(1, max(0, (t - (b - .16)) / .16)) ** 2; y = y0; L = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); sc = 1 + .035 * min(t - a, 2.4)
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
    if t >= BTN: b = button(t); A = np.where(b[..., 3:] > A[..., 3:], b, A); hit = True
    return A if hit else None


yy = (np.arange(H) / H)[:, None]; xx = (np.arange(W) / W - .5)[None]
VIG = 1 - .34 * np.clip((xx / .5) ** 2 * .35 + ((yy - .5) / .5) ** 2 * .65, 0, 1) ** 1.6; TOPD = 1 - .58 * np.exp(-((yy - .20) / .15) ** 2)


def frame(im, t):
    x = np.asarray(im.convert('RGB').resize((W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 1)) if im.size != (W, H) else im.convert('RGB'), np.float32) / 255; o = overlay(t); x = x * VIG[..., None]
    if o is not None:
        a = o[..., 3:]; k = min(1, a.sum() / 60000); x = x * (1 - (1 - TOPD[..., None]) * k); s = Image.fromarray((o[..., 3] * 255).astype(np.uint8)); sh = np.asarray(s.filter(ImageFilter.GaussianBlur(16)), np.float32) / 255; x = x * (1 - .62 * np.clip(np.roll(sh, 8, 0), 0, 1)[..., None]); x = x * (1 - a) + o[..., :3] * a
    return (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)


def work(q): return frame(Image.open(f'{q[0]}/{q[1]:04d}.png'), q[1] / FPS).tobytes()


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('--frames', default='out/frames'); p.add_argument('--audio'); p.add_argument('--out', default='out/video.mp4'); p.add_argument('--n', type=int, default=TOTAL); p.add_argument('--start', type=int, default=0); p.add_argument('--still', default=''); p.add_argument('--crf', default='15'); p.add_argument('--max', type=int, default=16, help='потолок битрейта, Мбит/с'); a = p.parse_args()
    if a.still:
        for f in a.still.split(','): Image.fromarray(frame(Image.open(f'{a.frames}/{int(f):04d}.png'), int(f) / FPS)).save(f'{a.out}/{int(f):04d}.png')
    else:
        c = ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-'] + (['-ss', f'{a.start / FPS:.4f}', '-i', a.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k'] if a.audio else []) + ['-c:v', 'libx264', '-preset', 'slow', '-crf', a.crf, '-maxrate', f'{a.max}M', '-bufsize', f'{2 * a.max}M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-movflags', '+faststart', '-t', f'{a.n / FPS:.3f}', a.out]
        q = subprocess.Popen(c, stdin=subprocess.PIPE)
        with Pool(os.cpu_count()) as pl:
            for b in pl.imap(work, [(a.frames, f) for f in range(a.start, a.start + a.n)], 2): q.stdin.write(b)
        q.stdin.close(); assert q.wait() == 0
