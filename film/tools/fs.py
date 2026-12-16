#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Звуки Freesound (https://freesound.org/apiv2) — только CC0 (или CC BY с указанием автора), без NonCommercial.
Ключ берётся из переменной окружения FREESOUND_KEY и никуда не пишется.

  python tools/fs.py spec.json        # spec: {"имя": {"q": "запрос", "min": 0.3, "max": 6, "by": false}, ...}
Файлы: audio/sfx/fs_<имя>.mp3 (HQ-превью), авторство — audio/sfx/fs_credits.tsv
"""
import json, os, sys, time, urllib.parse, urllib.request
sys.stdout.reconfigure(encoding='utf-8', line_buffering=True)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio', 'sfx'); CRED = os.path.join(OUT, 'fs_credits.tsv')
KEY = os.environ.get('FREESOUND_KEY', '')
if not KEY: sys.exit('нет FREESOUND_KEY в окружении')
API = 'https://freesound.org/apiv2/search/text/'
CC0 = 'license:"Creative Commons 0"'; BY = 'license:"Attribution"'

def search(q, lic, dmin, dmax, n=15):
    p = {'query': q, 'filter': f'{lic} duration:[{dmin} TO {dmax}]', 'sort': 'rating_desc', 'page_size': n,
         'fields': 'id,name,license,duration,username,previews,avg_rating,num_ratings,num_downloads,url'}
    u = API + '?' + urllib.parse.urlencode(p) + '&token=' + KEY
    for k in range(4):
        try: return json.loads(urllib.request.urlopen(u, timeout=30).read())['results']
        except Exception as e:
            if k == 3: print('  ошибка поиска:', type(e).__name__); return []
            time.sleep(2 + k * 3)

def pick(rs):
    # надёжность: рейтинг × log(скачивания), с минимумом оценок
    import math
    rs = [r for r in rs if '-nc' not in r['license'] and 'sampling' not in r['license']]
    rs = [r for r in rs if r.get('num_ratings', 0) >= 2] or rs
    return max(rs, key=lambda r: (r.get('avg_rating') or 0) * math.log(10 + r.get('num_downloads', 0))) if rs else None

def main():
    spec = json.load(open(sys.argv[1], encoding='utf-8')); os.makedirs(OUT, exist_ok=True)
    have = open(CRED, encoding='utf-8').read() if os.path.exists(CRED) else 'name\tid\ttitle\tauthor\tlicense\turl\n'
    lines = have.splitlines(); done = {l.split('\t')[0] for l in lines[1:]}
    for name, s in spec.items():
        out = os.path.join(OUT, f'fs_{name}.mp3')
        if name in done and os.path.exists(out): continue
        r = pick(search(s['q'], CC0, s.get('min', 0.2), s.get('max', 8)))
        if not r and s.get('by', True): r = pick(search(s['q'], BY, s.get('min', 0.2), s.get('max', 8)))
        if not r: print('НЕ НАЙДЕНО', name, '|', s['q']); continue
        try:
            data = urllib.request.urlopen(urllib.request.Request(r['previews']['preview-hq-mp3'], headers={'User-Agent': 'film-sfx/1.0'}), timeout=60).read()
        except Exception as e: print('НЕ СКАЧАЛОСЬ', name, type(e).__name__); continue
        open(out, 'wb').write(data)
        lic = 'CC0' if 'zero' in r['license'] else 'CC BY'
        lines = [l for l in lines if not l.startswith(name + '\t')] + [f"{name}\t{r['id']}\t{r['name']}\t{r['username']}\t{lic}\t{r['url']}"]
        print(f"ok {name:16s} {lic:5s} {r['duration']:5.1f}s  {r['name'][:60]}")
        time.sleep(1.1)
    open(CRED, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')

main()
