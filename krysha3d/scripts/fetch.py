#!/usr/bin/env python3
"""Скачивает ассеты в assets/: модели и текстуры Poly Haven (CC0), модели Objaverse/Sketchfab (CC-BY, авторы в CREDITS.md)."""
import json, os, sys, time, urllib.request, concurrent.futures as cf
ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets')
H = {'User-Agent': 'video-build/1.0'}
MODELS = '''street_lamp_01 street_lamp_02 tree_small_02 cement_bag wooden_ladder exterior_aircon_unit shrub_01 shrub_04 grass_medium_01
portable_generator tool_cart trowel_01 garden_gloves_01 covered_car utility_box_01 flood_lights old_military_compressor wooden_bucket_01
industrial_pastic_container potted_plant_04 metal_jerrycan propane_torch rusted_spade_01 wooden_crate_01 measuring_tape_01'''.split()
TEX = '''white_plaster_rough_01 dark_planks brick_wall_10 concrete_floor_02 concrete_wall_008 asphalt_02 concrete_pavers_02 leafy_grass
bitumen concrete_floor_worn_001 wood_floor_deck wood_planks rough_wood snow_02 damp_sand'''.split()
OBJ_PATHS = json.load(open(os.path.join(os.path.dirname(__file__), 'objaverse_paths.json')))

def rd(u):
    for i in range(5):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=H if 'polyhaven' in u else {'User-Agent': 'curl/8'}), timeout=180).read()
        except Exception as e:
            if i == 4: raise
            time.sleep(2 ** i)

def get(u, o):
    if os.path.exists(o) and os.path.getsize(o) > 0: return
    os.makedirs(os.path.dirname(o), exist_ok=True)
    d = rd(u); open(o + '.tmp', 'wb').write(d); os.replace(o + '.tmp', o)

def model(n):
    d = json.loads(rd(f'https://api.polyhaven.com/files/{n}'))['blend']; b = d['1k' if '1k' in d else sorted(d)[0]]['blend']
    get(b['url'], f'{ROOT}/models/{n}/{n}.blend')
    for k, v in b['include'].items(): get(v['url'], f'{ROOT}/models/{n}/{k}')
    return n

def tex(n, res='2k'):
    d = json.loads(rd(f'https://api.polyhaven.com/files/{n}'))
    for k, a in (('Diffuse', 'diff'), ('Rough', 'rough'), ('Displacement', 'disp')):
        if k in d:
            f = d[k][res]; e = 'jpg' if 'jpg' in f else 'png'; get(f[e]['url'], f'{ROOT}/tex/{n}_{a}.{e}')
    return n

def obj(k):
    get('https://huggingface.co/datasets/allenai/objaverse/resolve/main/' + OBJ_PATHS[k], f'{ROOT}/obj/{k}.glb'); return k

if __name__ == '__main__':
    with cf.ThreadPoolExecutor(10) as e:
        fs = [e.submit(model, n) for n in MODELS] + [e.submit(tex, n) for n in TEX] + [e.submit(obj, k) for k in OBJ_PATHS]
        bad = 0
        for f in fs:
            try: print('ok', f.result())
            except Exception as x: print('FAIL', repr(x)); bad = 1
    sys.exit(bad)
