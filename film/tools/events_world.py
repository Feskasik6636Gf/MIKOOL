# -*- coding: utf-8 -*-
"""Звуковой мир всего фильма -> audio/events_world.json.
1) Разбирает src/tl/act4..act11.ts: время каждого шота (tw), локацию (по функциям сцены) и действия (walk/laugh/...)
   -> фоновые подложки по локациям + автоматические шаги/реакции.
2) Ручные акценты по сюжету (предметы, транспорт, животные, зал, комедия, переходы).
Первая минута (0–64.4) — одобренные события из audio/events.json + подложка студии/улицы."""
import json, os, re, bisect
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = json.load(open(os.path.join(R, 'src/film/words.json')))
starts = [w[0] for w in W]
def tw(t):   # как в kit2.tw: ближайшее начало слова минус 3 кадра
    i = bisect.bisect_left(starts, t); c = [j for j in (i - 1, i) if 0 <= j < len(starts)]
    j = min(c, key=lambda j: abs(starts[j] - t)); return round(max(0, starts[j] - 3 / 40) * 40) / 40

# ---------- 1. разбор шотов ----------
SHOTS = []   # (t0, text)
for a in range(4, 12):
    s = open(os.path.join(R, f'src/tl/act{a}.ts'), encoding='utf-8').read()
    for m in re.finditer(r"\{a: tw\(([\d.]+)\)(.*?)(?=\n\t(?:\{a: tw\(|\.\.\.|\];))", s, re.S):
        SHOTS.append((tw(float(m.group(1))), m.group(2)))
    for m in re.finditer(r"\.\.\.ITEMS\.map\(\(it, i\) => \(\{a: tw\(\[([\d., ]+)\]", s):
        for x in m.group(1).split(','): SHOTS.append((tw(float(x)), "fin( items"))
SHOTS.sort()
def loc(txt):
    night = 'night' in txt and ('night: true' in txt or 'night: 1' in txt or "'night_blue'" in txt or "'lamp_night'" in txt)
    if re.search(r'\b(lab|useLab)\(', txt): return 'sea' if 'L_SEA' in txt else 'lab'
    if re.search(r'\b(depot)\(', txt): return 'depot'
    if re.search(r'\b(bus|ride|useBus9)\(', txt): return 'bus_night' if night else 'bus'
    if re.search(r'\b(studio|studioNow|past|semi|fin|useStudio)\(', txt): return 'studio'
    if re.search(r'\b(mind|memory|mindLights|useMind)\(', txt) or 'mindState' in txt: return 'mind_night' if night else 'mind'
    if re.search(r'\b(home|wall|useHome|sleeper)\(', txt): return 'home_night' if night else 'home'
    if 'useInside' in txt or 'insideState' in txt:
        if 'I_HOSP' in txt or 'DOC_POS' in txt or 'ELEV' in txt: return 'hosp'
        if 'I_CAF' in txt: return 'caf'
        if 'I_QUIZ' in txt or 'QUIZ' in txt: return 'quiz'
        if 'I_BACK' in txt: return 'back'
        return 'hosp'
    if re.search(r'\b(town|useTown)\(', txt) or 'townState' in txt:
        if night: return 'street_night'
        if 'T_CHESS' in txt: return 'park'
        if 'T_MACHINE' in txt: return 'station'
        if 'T_BARBER' in txt or 'T_SHOP' in txt or 'T_PET' in txt and 'interior' in txt: return 'shop'
        return 'street'
    return None
LOCS = []
for t, txt in SHOTS:
    l = loc(txt)
    if l: LOCS.append((t, l))
# подложка по локации: (источник, полоса ФНЧ, сдвиг дБ)
AMB_SRC = {'studio': ['fs_amb_studio', 6000, 0.0], 'bus': ['fs_amb_bus', 5000, 2.0], 'bus_night': ['fs_amb_bus', 3000, 0.0],
           'depot': ['fs_amb_crickets', 6000, -2.0], 'home': ['fs_amb_room', 6000, 2.0], 'home_night': ['fs_amb_nightcity', 2500, -4.0],
           'mind': ['fs_amb_street', 7000, 0.0], 'mind_night': ['fs_amb_nightcity', 4000, -1.0], 'street': ['fs_amb_street', 8000, 0.0],
           'street_night': ['fs_amb_crickets', 6000, -1.0], 'park': ['fs_amb_park', 8000, 0.0], 'station': ['fs_amb_station', 7000, 0.0],
           'shop': ['fs_amb_room', 6000, 1.0], 'hosp': ['fs_amb_hosp', 6000, 0.0], 'caf': ['fs_amb_cafeteria', 7000, -2.0],
           'quiz': ['fs_amb_cafeteria', 5000, -5.0], 'back': ['fs_amb_lab', 4000, -3.0], 'lab': ['fs_amb_lab', 6000, 0.0], 'sea': ['fs_amb_sea', 5000, 1.0],
           'night': ['amb_night', 3000, 0.0], 'city': ['amb_city', 4500, 0.0]}
amb = [[0, 'night'], [55.85, 'city']]
last = None
for t, l in LOCS:
    if l != last: amb.append([t, l]); last = l

# ---------- 2. события ----------
e = json.load(open(os.path.join(R, 'audio/events_full.json')))
first = [x for x in json.load(open(os.path.join(R, 'audio/events.json')))['sfx']]
S = list(first)
def s(t, name, cls='soft', why='', **k): S.append({'t': round(t, 2), 'name': name, 'cls': cls, 'why': why, **k})
STEP = {'street': 'fs_steps_street', 'mind': 'fs_steps_street', 'park': 'fs_gravel_steps', 'station': 'fs_steps_street', 'street_night': 'fs_steps_street',
        'home': 'fs_steps_wood', 'home_night': 'fs_steps_wood', 'studio': 'fs_steps_wood', 'hosp': 'fs_steps_tile', 'caf': 'fs_steps_tile', 'quiz': 'fs_steps_tile',
        'back': 'fs_steps_tile', 'bus': 'fs_steps_wood', 'depot': 'fs_gravel_steps', 'lab': 'fs_steps_tile', 'shop': 'fs_steps_tile'}
for i, (t, txt) in enumerate(SHOTS):
    t1 = SHOTS[i + 1][0] if i + 1 < len(SHOTS) else t + 2; l = loc(txt) or 'street'
    if 'walk(' in txt:
        who = re.findall(r"walk\(st, '(\w+)'", txt)
        nm = 'fs_steps_shuffle' if who and who[0] == 'grandpa' else ('fs_steps_crowd' if len(who) > 2 else STEP.get(l, 'fs_steps_street'))
        s(t + 0.1, nm, 'soft', 'шаги ' + ','.join(who), maxd=round(max(0.8, t1 - t - 0.2), 2), d=-5)
    if "'laugh'" in txt and l == 'studio' and 'laughRow' not in txt and 'laughCrowd' not in txt: pass
    if 'laughRow' in txt or 'laughCrowd' in txt: s(t + 0.05, 'fs_laugh_studio', 'soft', 'зал смеётся', maxd=round(t1 - t, 2), d=-2)
    if "'cheer'" in txt: s(t + 0.1, 'fs_kids_cheer' if 'KID' in txt or "'girl'" in txt else 'fs_crowd_cheer', 'soft', 'радость', maxd=round(t1 - t, 2), d=-6)
    if "'phone'" in txt and l in ('street', 'station'): s(t + 0.4, 'fs_phone_notif', 'soft', 'телефоны', d=-6)
    if 'daySign(' in txt or re.search(r'\bday\(st,', txt) or 'function wall' in txt or re.search(r'\bwall\(st,', txt): s(t + 0.05, 'fs_pin_push', 'soft', 'день: табличка/билет', d=-3)

# ручные акценты (секунды фильма)
H = [
 # акт 4: прогулка по картам, рекорды
 (64.6, 'fs_card_shuffle', 'mid', 'карты шуршат', {'d': -4}), (66.2, 'fs_card_flip', 'soft', 'туз пик', {}), (68.0, 'fs_bus_pass', 'soft', 'автобус мимо', {'d': -6}),
 (69.3, 'fs_card_flip', 'soft', '7 червей', {'rate': 1.1}), (70.5, 'fs_card_flip', 'soft', '2 треф', {'rate': 0.95}), (71.9, 'papers_wind', 'soft', '+997', {}),
 (73.2, 'fs_whoosh_cartoon', 'mid', 'назад', {'rev': True}), (77.6, 'fs_crowd_gasp', 'soft', 'челюсть', {}), (80.0, 'fs_crowd_ooh', 'soft', '1000', {}),
 (82.6, 'fs_tick_tock_fast', 'soft', '10 с', {'maxd': 2.0}), (86.2, 'fs_chalk_write', 'soft', 'рекорд', {}), (89.4, 'fs_card_shuffle', 'soft', '52', {}),
 (93.2, 'fs_whoosh_soft', 'mid', 'быстрее', {}), (97.0, 'fs_sparkle', 'soft', 'суперсила', {}), (99.7, 'fs_pin_push', 'soft', 'билет +1', {}), (102.8, 'fs_ticket_punch', 'soft', 'компостер', {}),
 (106.7, 'fs_heart_warm', 'soft', '1000 билетов', {}), (109.8, 'fs_whoosh_soft', 'soft', 'облёт', {}),
 # акт 5: прошлое
 (112.0, 'fs_tv_static', 'mid', 'перемотка', {'maxd': 0.6}), (114.1, 'fs_laugh_studio', 'soft', 'смех над тобой', {}), (121.5, 'fs_bus_brake', 'soft', 'автобус 9', {}), (122.6, 'fs_bus_door', 'soft', 'двери', {}),
 (127.9, 'fs_page_flip', 'soft', 'стоматолог/очки', {}), (136.1, 'fs_mic_tap', 'soft', 'ведущий', {}), (140.0, 'fs_trumpet', 'soft', 'труба', {'maxd': 1.2, 'd': -4}), (141.0, 'fs_umbrella', 'soft', 'зонт', {}),
 (142.0, 'fs_duck_squeak', 'soft', 'уточка', {}), (149.7, 'fs_boing', 'soft', 'банан?', {}), (153.3, 'fs_applause', 'soft', 'чемпион-ребёнок', {'maxd': 3}), (158.7, 'fs_camera_shutter', 'soft', 'IQ 162 вспышки', {}),
 (164.2, 'fs_laugh_studio', 'soft', 'взрыв смеха', {'maxd': 3}), (166.5, 'fs_phone_notif', 'soft', '11 млн', {}), (167.5, 'fs_phone_vibe', 'soft', 'уведомления', {}), (171.9, 'fs_pop', 'soft', 'стикеры', {}),
 (175.1, 'fs_gum_pop', 'soft', 'пузырь соседа', {}), (178.2, 'fs_amb_bus', 'soft', 'тихий автобус', {'maxd': 3, 'd': -4}), (181.1, 'fs_door_squeak', 'soft', 'зоомагазин', {}), (183.0, 'fs_bubbles', 'soft', 'аквариумы', {'maxd': 2.5}),
 (185.4, 'bubble', 'soft', 'рыбка в пакете', {}), (188.0, 'fs_bubbles', 'soft', 'Банан', {'maxd': 2}),
 # акт 6: Эббингауз, дедушка, маршрут
 (192.1, 'fs_chalk_write', 'soft', 'кривая забывания', {}), (198.5, 'fs_paper_rustle', 'soft', 'в мусор', {}), (205.0, 'fs_chair_squeak', 'soft', 'дедушка за столом', {}),
 (207.4, 'fs_ticket_punch', 'soft', 'компостер', {}), (210.5, 'fs_clock_tick', 'soft', 'глаза закрыты', {'maxd': 3, 'd': -6}), (213.5, 'fs_whoosh_soft', 'mid', 'в голову', {}),
 (215.0, 'fs_bus_start', 'soft', 'маршрут 9', {'maxd': 2.5}), (217.5, 'fs_trumpet', 'soft', 'пекарь трубит', {'maxd': 1.5}), (220.2, 'fs_fountain', 'soft', 'фонтан', {'maxd': 2.5, 'd': -4}),
 (221.5, 'fs_umbrella', 'soft', 'зонт', {}), (223.5, 'fs_boing', 'soft', 'носок', {}), (225.8, 'fs_clock_tick', 'soft', 'часы −5', {'maxd': 1.8}), (228.0, 'boing', 'soft', 'страннее', {}),
 (229.1, 'fs_power_up', 'soft', 'сканер', {}), (237.5, 'wood_hit', 'soft', 'вещи на кровать', {}), (255.8, 'wood_hit', 'soft', 'повариха', {}), (262.5, 'fs_door_open', 'soft', 'открыто', {}),
 (290.6, 'fs_quiz_correct', 'soft', '9/10', {}), (298.7, 'fs_bus_horn', 'soft', 'конец маршрута', {}),
 # акт 7
 (301.7, 'fs_chalk_write', 'soft', 'обычные люди', {}), (304.0, 'fs_clock_tick', 'soft', '30 мин', {'maxd': 2}), (306.7, 'fs_sparkle', 'soft', '×2', {}),
 (315.0, 'fs_paper_rustle', 'soft', 'номера', {}), (316.8, 'fs_phone_vibe', 'soft', 'контакты', {}), (318.9, 'fs_door_knock', 'mid', 'стук', {}), (319.6, 'fs_door_open', 'soft', 'открыл', {}),
 (322.7, 'fs_door_knock', 'soft', 'ещё стук', {'rate': 0.9}), (329.7, 'wood_hit', 'soft', 'бутерброды', {}), (331.2, 'wood_hit', 'soft', 'третий', {'rate': 1.1}),
 (332.4, 'fs_snore', 'soft', 'спит 9 ч', {'maxd': 1.8, 'd': -4}), (334.3, 'fs_rat_squeak', 'soft', 'крысы', {}), (337.5, 'fs_rat_squeak', 'soft', 'во сне', {'rate': 0.8, 'd': -6}),
 (342.7, 'fs_bus_pass', 'soft', 'ночной автобус', {'d': -4}), (348.2, 'fs_door_open', 'soft', 'магазин', {}), (349.6, 'fs_register_beep', 'soft', 'касса', {}), (350.0, 'fs_register_beep', 'soft', 'касса', {'rate': 1.05}),
 (350.4, 'fs_register_beep', 'soft', 'касса', {}), (352.6, 'fs_cash_register', 'soft', '23.47', {}), (354.5, 'fs_plug_pull', 'soft', 'выдернул', {}), (354.7, 'fs_power_down', 'soft', 'касса гаснет', {}),
 (358.0, 'fs_service_bell', 'soft', 'колокольчик', {'d': -6}), (360.5, 'fs_service_bell', 'soft', 'звонок', {}), (361.2, 'fs_fish_food', 'soft', 'корм', {}), (364.0, 'fs_service_bell', 'mid', '3 ночи', {}),
 (364.4, 'fs_clock_tick', 'soft', 'ночь', {'maxd': 1.8, 'd': -8}), (367.6, 'fs_bus_door', 'soft', 'чемпион входит', {}), (370.0, 'fs_paper_rustle', 'soft', 'беруши/карточки', {}),
 (371.8, 'fs_phone_vibe', 'soft', 'репетитор', {}), (373.5, 'fs_snore', 'soft', 'спит', {'maxd': 1.8}), (375.5, 'fs_bus_pass', 'soft', 'его остановка', {}), (377.0, 'fs_giggle_few', 'soft', 'дедушка смеётся', {}),
 (380.5, 'fs_sigh', 'soft', 'тишина', {}), (386.6, 'fs_heart_warm', 'soft', '365', {}), (388.4, 'fs_paper_rustle', 'soft', 'обои', {}), (390.0, 'fs_amb_cafeteria', 'soft', 'школа', {'maxd': 2, 'd': -6}),
 (394.1, 'fs_quiz_buzzer', 'mid', 'буззер', {}), (396.8, 'fs_quiz_correct', 'soft', '12', {}), (397.8, 'fs_quiz_correct', 'soft', '12', {'rate': 1.1}), (399.6, 'fs_gum_pop', 'soft', 'пузырь лопнул', {}),
 (401.7, 'fs_pop', 'soft', 'подписка', {}), (405.3, 'fs_trumpet', 'soft', 'труба', {'maxd': 1.0}),
 # акт 8
 (408.9, 'paper_slide', 'soft', 'записка', {}), (410.6, 'fs_fridge_open', 'soft', 'холодильник', {'maxd': 1}), (411.6, 'fs_kettle', 'soft', 'чайник', {'maxd': 0.9, 'd': -6}),
 (412.5, 'paper_slide', 'soft', 'дверь', {}), (413.6, 'fs_keys_jingle', 'soft', 'ключи', {}), (414.4, 'fs_cat_meow', 'soft', 'кот', {}), (415.5, 'fs_cat_purr', 'soft', 'кот', {'maxd': 0.8}),
 (419.0, 'fs_whoosh_soft', 'soft', 'город', {}), (421.8, 'fs_impact', 'soft', 'вырастают', {'d': -6}), (424.3, 'fs_metal_creak', 'soft', 'мост', {}), (425.4, 'fs_seagulls', 'soft', 'гавань', {'maxd': 2.2}),
 (427.7, 'fs_tv_static', 'soft', 'ТВ', {'maxd': 0.4}), (429.8, 'fs_applause', 'soft', 'титул 5', {'maxd': 1.6, 'd': -6}), (431.1, 'fs_car_honk', 'soft', 'шоссе', {}),
 (436.0, 'fs_sigh', 'soft', 'диван', {}), (437.1, 'fs_bubbles', 'soft', 'Банан смотрит', {'maxd': 1.5}), (439.3, 'paper', 'soft', 'конверт', {}), (441.3, 'fs_sparkle', 'soft', 'полуфинал', {}),
 (442.4, 'fs_amb_studio', 'soft', 'студия', {'maxd': 1.2, 'd': -4}), (444.0, 'fs_impact', 'mid', 'VS', {'d': -4}), (447.1, 'fs_dust_cloth', 'soft', 'кепка', {}),
 (448.9, 'fs_quiz_correct', 'soft', 'раунд 1', {}), (450.7, 'fs_quiz_correct', 'soft', 'раунд 2', {}), (452.0, 'fs_riser', 'soft', '200 чисел', {'maxd': 2}),
 (454.0, 'fs_whoosh_soft', 'soft', 'как окна поезда', {'maxd': 1}), (455.0, 'fs_whoosh_soft', 'soft', 'окна', {'rate': 1.2, 'maxd': 1}), (456.1, 'fs_bus_start', 'soft', 'паркуешь', {'maxd': 1.5}),
 (460.8, 'fs_heartbeat', 'soft', 'кепка в руках', {'maxd': 2.8}), (463.7, 'fs_heartbeat', 'soft', 'наклоняется', {'maxd': 2.8, 'rate': 0.9}), (465.8, 'fs_mic_tap', 'soft', 'микрофон', {}),
 (467.9, 'fs_laugh_studio', 'soft', 'тот же смех', {}), (471.5, 'engine_fail', 'soft', 'заглох', {}), (473.9, 'fs_power_down', 'soft', 'фонари гаснут', {}), (475.0, 'fs_flicker', 'soft', 'фонари', {'maxd': 2}),
 (477.0, 'fs_quiz_wrong', 'soft', 'проигрыш', {}), (480.0, 'fs_phone_notif', 'soft', 'клип', {}), (481.5, 'fs_phone_vibe', 'soft', 'опять', {}),
 (487.0, 'fs_chair_squeak', 'soft', 'дедушка', {}), (492.4, 'fs_elev_doors', 'soft', 'лифт', {'maxd': 2.2}), (493.8, 'fs_elev_ding', 'soft', 'лифт', {}), (500.0, 'fs_clock_tick', 'soft', 'пустые гвозди', {'maxd': 1.6, 'd': -6}),
 (502.0, 'fs_bubbles', 'soft', 'Банан не ест', {'maxd': 1.2, 'd': -6}),
 # акт 9
 (503.4, 'fs_door_squeak', 'soft', 'открытая дверь', {}), (505.6, 'fs_steps_crowd', 'soft', 'улица ищет', {'maxd': 1.4}), (507.2, 'fs_amb_crickets', 'soft', 'депо', {'maxd': 1.4}),
 (508.8, 'fs_metal_creak', 'soft', 'старый 9-й', {}), (511.4, 'fs_dust_cloth', 'soft', 'пыль', {}), (512.6, 'fs_bus_start', 'soft', 'мотор (в голове)', {'maxd': 2.2, 'd': -8}),
 (515.0, 'fs_seat_belt', 'soft', 'пекарня', {}), (515.8, 'fs_seat_belt', 'soft', 'фонтан', {'rate': 1.06}), (516.3, 'fs_seat_belt', 'soft', 'школа', {'rate': 1.12}),
 (519.3, 'fs_bus_brake', 'soft', 'притормозил', {}), (522.0, 'fs_cat_purr', 'soft', 'кот на заплатке', {'maxd': 2}), (527.7, 'fs_car_honk', 'soft', 'Лондон', {'d': -6}),
 (530.9, 'fs_power_up', 'soft', 'скан', {}), (536.8, 'fs_sparkle', 'soft', '41 год', {}), (540.3, 'fs_metal_creak', 'soft', 'ступенька', {}),
 (545.3, 'fs_ticket_punch', 'mid', 'щёлк', {}), (546.3, 'fs_ticket_punch', 'mid', 'щёлк', {'rate': 1.05}), (548.3, 'fs_bus_start', 'soft', 'поехали', {'maxd': 2}),
 (551.7, 'fs_trumpet', 'soft', 'пекарня (воспоминание)', {'maxd': 0.8, 'd': -8}), (553.2, 'fs_heart_warm', 'soft', 'женился', {}), (557.4, 'fs_water_splash', 'soft', 'прыгнул в фонтан', {}),
 (559.8, 'fs_kids_cheer', 'soft', 'девочка рада', {'maxd': 1.4}), (563.7, 'fs_heart_warm', 'soft', 'дочь', {}), (565.2, 'fs_car_honk', 'soft', 'две полосы', {}), (566.0, 'fs_car_honk', 'soft', 'гудят', {'rate': 0.9}),
 (568.8, 'fs_sigh', 'soft', 'кивает', {}), (575.0, 'fs_power_up', 'soft', 'свет возвращается', {}), (577.2, 'fs_metal_creak', 'soft', 'автобус трясётся', {'rate': 1.2}), (579.5, 'fs_metal_creak', 'soft', 'трясётся', {}),
 (581.3, 'fs_nail_hammer', 'soft', 'гвоздь', {}), (582.5, 'fs_pin_push', 'soft', 'билет 1', {}), (583.3, 'fs_pin_push', 'soft', 'билет 2', {}), (590.5, 'fs_fish_food', 'soft', 'ест', {}),
 # акт 10
 (595.0, 'wood_hit', 'soft', 'кухня', {}), (600.3, 'fs_kettle', 'soft', 'чайник', {'maxd': 1.5, 'd': -8}), (602.9, 'fs_scissors', 'soft', 'парикмахер', {'maxd': 3.5}),
 (606.7, 'fs_cash_register', 'soft', 'скидка', {}), (611.1, 'fs_chess_piece', 'soft', 'шахматы', {}), (612.0, 'fs_chess_piece', 'soft', 'шахматы', {'rate': 1.1}),
 (616.5, 'fs_chess_piece', 'soft', 'ход', {}), (617.0, 'fs_chess_piece', 'soft', 'ход', {'rate': 1.1}), (617.5, 'fs_chess_piece', 'soft', 'ход', {'rate': 0.95}), (618.0, 'fs_chess_piece', 'soft', 'мат', {'rate': 0.85}),
 (618.6, 'fs_dust_cloth', 'soft', 'шапка', {}), (624.3, 'fs_quiz_wrong', 'soft', 'приложение упало', {}), (626.3, 'fs_phone_notif', 'soft', 'каждая линия', {}), (627.3, 'fs_phone_notif', 'soft', 'каждый автобус', {'rate': 1.1}),
 (628.5, 'fs_door_knock', 'soft', 'очередь', {'d': -4}), (634.0, 'paper', 'soft', 'посылка', {}), (636.2, 'fs_bus_pass', 'soft', '9-й', {}), (638.8, 'fs_bus_horn2', 'soft', 'машет', {}),
 (641.9, 'fs_boing', 'soft', 'носок', {}), (644.5, 'fs_kids_laugh', 'soft', 'школа', {'maxd': 2, 'd': -6}), (649.6, 'fs_whoosh_soft', 'soft', 'город', {}), (651.7, 'fs_ship_horn', 'soft', 'гавань', {'maxd': 2.5, 'd': -6}),
 (654.0, 'fs_seagulls', 'soft', 'чайки', {'maxd': 2}), (656.6, 'fs_heart_warm', 'soft', 'дедушкин квартал', {}), (661.3, 'fs_bus_start', 'soft', 'вечерний рейс', {'maxd': 1.5}),
 (667.0, 'fs_bus_pass', 'soft', 'ночью', {'d': -6}), (675.7, 'fs_sniffle', 'soft', 'девочка плачет', {}), (683.1, 'fs_dog_bark', 'soft', 'Пикл!', {}), (684.1, 'fs_tv_static', 'soft', 'день 30', {'maxd': 0.4}),
 (685.3, 'fs_dog_pant', 'soft', 'питомцы', {'maxd': 1.5}), (688.1, 'fs_phone_vibe', 'soft', 'звонок', {}), (692.8, 'fs_dog_bark', 'soft', 'Пикл у двери', {'rate': 1.1}), (694.5, 'fs_dog_pant', 'soft', 'радость', {'maxd': 1.5}),
 (698.4, 'fs_tv_static', 'soft', 'ТВ', {'maxd': 0.3}), (703.5, 'fs_camera_shutter', 'soft', 'камера', {}), (707.1, 'fs_bus_door', 'soft', 'автобус', {}), (708.0, 'fs_snore', 'soft', 'спит', {'maxd': 1.8}),
 (710.4, 'papers_wind', 'soft', 'карточки падают', {}), (713.6, 'fs_card_flip', 'soft', 'поднимаешь', {}), (714.2, 'fs_card_flip', 'soft', 'поднимаешь', {'rate': 1.1}), (714.8, 'fs_card_flip', 'soft', '…', {'rate': 0.95}),
 (715.4, 'fs_card_shuffle', 'soft', 'по порядку', {}), (719.5, 'paper', 'soft', 'конверт', {}), (720.9, 'fs_sparkle', 'soft', 'финал', {}),
 # акт 11
 (722.0, 'fs_elev_ding', 'soft', 'больница', {'d': -6}), (726.4, 'paper_slide', 'soft', 'табличка', {}), (728.3, 'fs_amb_studio', 'soft', 'день 1000', {'maxd': 1.5}),
 (732.3, 'fs_crowd_ooh', 'soft', 'зал', {'d': -8}), (735.0, 'fs_door_squeak', 'soft', 'дверь — никого', {'d': -6}), (738.5, 'fs_confetti_cannon', 'mid', 'пушка', {}), (739.2, 'papers_wind', 'soft', 'карты', {}),
 (744.9, 'fs_yawn', 'soft', 'зевок', {}), (745.9, 'fs_slide_whistle', 'soft', 'карты исчезли', {}), (747.3, 'fs_crowd_gasp', 'soft', 'семь лет', {}),
 (751.6, 'fs_snore', 'soft', 'спишь', {'maxd': 1.6}), (757.0, 'fs_pop', 'soft', 'тычок', {}), (758.5, 'fs_pop', 'soft', 'тычок 2', {'rate': 0.85}), (759.4, 'fs_chair_squeak', 'soft', 'встаёшь', {}),
 (761.5, 'fs_mic_tap', 'soft', 'микрофон', {}), (764.0, 'fs_giggle_few', 'soft', 'хихикают', {}), (765.6, 'fs_flicker', 'soft', 'фонари мигают', {'maxd': 2}),
 (768.7, 'fs_bus_horn2', 'mid', 'два гудка', {}), (770.3, 'fs_bus_start', 'soft', 'маршрут 9 едет', {'maxd': 2}), (771.6, 'fs_power_up', 'soft', 'свет', {}), (773.2, 'fs_power_up', 'soft', 'квартал', {'rate': 1.1}),
 (775.5, 'fs_confetti_cannon', 'mid', 'пушка', {}), (776.5, 'papers_wind', 'soft', 'каждая карта', {}), (778.1, 'fs_whoosh_cartoon', 'soft', 'вперёд', {}), (779.1, 'fs_whoosh_cartoon', 'soft', 'назад', {'rev': True}),
 (780.1, 'fs_chair_squeak', 'soft', 'ведущий встаёт', {}), (785.3, 'fs_trumpet', 'soft', 'труба', {'maxd': 0.6}), (786.1, 'fs_umbrella', 'soft', 'зонт', {}), (786.9, 'fs_boing', 'soft', 'носок', {}),
 (787.7, 'fs_keys_jingle', 'soft', 'ключ', {'maxd': 0.6}), (788.4, 'fs_duck_squeak', 'soft', 'уточка', {}), (789.6, 'boing', 'soft', 'никакого банана', {}),
 (790.8, 'fs_service_bell', 'mid', 'Банан звонит', {}), (792.5, 'fs_laugh_studio', 'soft', '3 млн смеются', {}), (794.0, 'fs_applause', 'soft', 'вместе', {'maxd': 1.6}),
 (795.8, 'fs_double_door', 'mid', 'двери студии', {}), (797.7, 'fs_steps_shuffle', 'soft', 'дедушка идёт', {'maxd': 1.8}), (799.6, 'fs_crowd_gasp', 'soft', 'дедушка', {'d': -6}),
 (800.5, 'fs_bus_door', 'soft', 'поехал один', {}), (802.9, 'fs_seat_belt', 'soft', 'остановки', {}), (803.6, 'fs_seat_belt', 'soft', 'остановки', {'rate': 1.1}),
 (808.9, 'fs_chair_squeak', 'soft', 'садится', {}), (810.0, 'fs_keys_jingle', 'soft', 'достаёт компостер', {'maxd': 0.6}), (814.7, 'fs_ticket_punch', 'mid', 'клик', {}), (816.8, 'fs_heart_warm', 'soft', 'имя', {}),
 (817.5, 'fs_applause', 'soft', 'зал встаёт', {'maxd': 1.4, 'd': -4}), (819.0, 'fs_door_close', 'soft', 'закулисье', {}), (828.5, 'bubble', 'soft', 'рыбка', {}), (830.8, 'fs_bubbles', 'soft', 'Девять', {'maxd': 1.4}),
 (834.5, 'fs_service_bell', 'soft', 'Банан', {'d': -6}), (837.0, 'fs_bubbles', 'soft', 'море', {'maxd': 1.5}), (840.0, 'fs_service_bell', 'soft', 'звук для рыб', {'rate': 0.8, 'd': -6}),
 (843.5, 'fs_bubbles', 'soft', 'рыбка', {'maxd': 1.5}), (845.8, 'fs_pin_push', 'soft', '1000', {}), (850.6, 'fs_bus_brake', 'soft', '№9 подъезжает', {}), (851.8, 'fs_bus_door', 'soft', 'двери', {}),
 (853.8, 'fs_chalk_write', 'soft', 'сегодня?', {}),
]
for t, n, c, w, k in H: s(t, n, c, w, **k)
# убираем дубли ближе 0.25 с с одинаковым именем
S.sort(key=lambda x: x['t']); out = []
for x in S:
    if out and any(abs(x['t'] - y['t']) < 0.25 and x['name'] == y['name'] for y in out[-4:]): continue
    out.append(x)
e['sfx'] = out; e['amb'] = amb; e['amb_src'] = AMB_SRC; e['amb_rel'] = -35.0; e['amb_xf'] = 1.0; e['fx_per_min'] = 40
json.dump(e, open(os.path.join(R, 'audio/events_world.json'), 'w'), ensure_ascii=False, indent=1)
print(len(SHOTS), 'шотов,', len(amb), 'смен подложки,', len(out), 'эффектов')
from collections import Counter; print(Counter(l for _, l in LOCS).most_common())
