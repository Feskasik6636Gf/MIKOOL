#!/usr/bin/env python3
"""Мебель и текстуры Poly Haven (CC0) для дома в разрезе -> teplo3d/assets. Остальное (рабочий, насос, растения) берётся из ../krysha3d/assets."""
import json, os, sys, concurrent.futures as cf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../krysha3d/scripts'))
import fetch as f
f.ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets')
f.OBJ_PATHS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'objaverse_paths.json')))      # модели Objaverse/Sketchfab, CC BY — авторы в CREDITS.md
MODELS = '''sofa_02 sofa_03 modern_coffee_table_01 modern_ceiling_lamp_01 television_02 modern_wooden_cabinet hanging_picture_frame_01 fancy_picture_frame_01 wooden_bookshelf_worn
modern_arm_chair_01 electric_stove dining_chair_02 round_wooden_table_01 GothicBed_01 painted_wooden_nightstand drawer_cabinet desk_lamp_arm_01 metal_office_desk SchoolChair_01 wall_clock
side_table_tall_01 potted_plant_04 wicker_basket_01 decorative_book_set_01 fir_sapling wooden_crate_01'''.split()
TEX = '''laminate_floor_02 red_brick_03 brick_4 excavated_soil_wall plywood wool_boucle snow_02 rough_wood concrete_wall_008 white_plaster_rough_01 plaster_grey_04 dirt'''.split()
with cf.ThreadPoolExecutor(10) as e:
    bad = 0
    for q in [e.submit(f.model, n) for n in MODELS] + [e.submit(f.tex, n, '1k') for n in TEX] + [e.submit(f.obj, k) for k in f.OBJ_PATHS]:
        try: print('ok', q.result())
        except Exception as x: print('FAIL', repr(x)[:200]); bad = 1
sys.exit(bad)
