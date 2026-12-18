#!/usr/bin/env python3
"""Скачивает звуки Freesound (только CC0 / CC BY — коммерческое использование разрешено). Ключ — ТОЛЬКО из переменной окружения FSKEY.
Предпросмотры hq-mp3 берутся публично. Атрибуция пишется в audio/CREDITS.json."""
import os, sys, json, urllib.parse, urllib.request, time
KEY = os.environ.get('FSKEY'); assert KEY, 'нет FSKEY'
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'audio')
os.makedirs(OUT + '/sfx', exist_ok=True)
CUES = json.load(open(sys.argv[1]))   # {name: [query, mind, maxd]}
cred = json.load(open(OUT + '/CREDITS.json')) if os.path.exists(OUT + '/CREDITS.json') else {}
def get(u):
    for i in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'yk-sfx'}), timeout=60).read()
        except Exception as e:
            time.sleep(1.5 * (i + 1)); err = e
    raise err
for name, (q, mind, maxd) in CUES.items():
    if os.path.exists(f'{OUT}/sfx/{name}.mp3') and name in cred: continue
    got = None
    for lic in ('"Creative Commons 0"', '"Attribution"'):
        f = f'license:{lic} duration:[{mind} TO {maxd}]'
        u = 'https://freesound.org/apiv2/search/text/?' + urllib.parse.urlencode({'query': q, 'filter': f, 'sort': 'rating_desc', 'page_size': 8,
            'fields': 'id,name,username,license,duration,avg_rating,num_ratings,previews,url', 'token': KEY})
        try: res = json.loads(get(u))['results']
        except Exception as e: print(name, 'ERR search', type(e).__name__); continue
        res = [r for r in res if r['license'].startswith('http') and ('nc' not in r['license'].lower().split('/')[-3:][0:1][0] if False else '/by-nc' not in r['license'])]
        if res: got = res[0]; break
    if not got: print('NONE', name, q); continue
    data = get(got['previews']['preview-hq-mp3'])
    open(f'{OUT}/sfx/{name}.mp3', 'wb').write(data)
    cred[name] = {'id': got['id'], 'title': got['name'], 'author': got['username'], 'license': got['license'], 'url': got['url'], 'dur': got['duration']}
    print('OK', name, got['id'], got['license'].split('/')[-3:-1], round(got['duration'], 1))
json.dump(cred, open(OUT + '/CREDITS.json', 'w'), ensure_ascii=False, indent=1)
