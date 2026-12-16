# Собирает audio/events_full.json: первая минута — как в audio/events.json, дальше музыка по актам и эффекты по событиям.
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = json.load(open(os.path.join(R, 'audio/events.json')))
e['dur'] = 855.4
e['voice'] = {'file': 'voice/narr_full.wav', 'raw': True}
mu = lambda f, a, b, **k: {'file': f'audio/music/{f}.mp3', 'from': a, 'to': b, 'fade_out': k.pop('fo', 0.6), 'fade_in': k.pop('fi', 0.4), **k}
e['music'][-1]['fade_out'] = 0.4
e['music'] += [
    mu('Funkorama', 64.4, 111.9, fi=0.05),
    mu('Movement_Proposition', 111.9, 171.0, dips=[[127.0, 127.6, 0.2], [164.0, 166.2, 0.25]]),
    mu('Carefree', 171.0, 190.5),
    mu('Getting_it_Done', 190.5, 247.0),
    mu('Overworld', 247.0, 300.8),
    mu('Pump', 300.8, 346.9),
    mu('Wallpaper', 346.9, 407.1, dips=[[380.2, 382.0, 0.3]]),
    mu('Inspired', 407.1, 438.8),
    mu('Hitman', 438.8, 471.4, dips=[[463.4, 467.8, 0.12]]),
    mu('Heartbreaking', 471.4, 503.3, fi=1.2),
    mu('Lost_Time', 503.3, 547.3, fi=1.5),
    mu('Long_Note_Four', 547.3, 593.0, fo=1.0),
    mu('Overworld', 593.0, 656.5),
    mu('Ether_Vox', 656.5, 696.7, fi=1.0),
    mu('Movement_Proposition', 696.7, 721.9),
    mu('Hitman', 721.9, 765.5, dips=[[733.5, 736.6, 0.2], [744.6, 750.0, 0.3], [760.3, 765.5, 0.1]]),
    mu('Voltaic', 767.6, 795.7, fi=0.2, muffle=[[767.6, 770.2]]),
    mu('Inspired', 795.7, 828.4, fi=1.5, dips=[[814.4, 815.4, 0.3]]),
    mu('Bossa_Antigua', 828.4, 855.4, fi=1.0, fo=1.5),
]
S = []
def s(t, name, cls='soft', why='', **k): S.append({'t': round(t, 2), 'name': name, 'cls': cls, 'why': why, **k})
# акт 4 — карты, рекорд
for t in (66.0, 69.2, 70.4): s(t, 'paper', why='карта')
s(73.1, 'whoosh_air', 'mid', 'назад'); s(77.5, 'gasp_male', why='челюсть чемпиона'); s(79.7, 'counter', why='1000'); s(82.5, 'tick', why='10 с')
s(86.0, 'chalk_line', why='рекорд'); s(89.3, 'pages', why='52'); s(93.1, 'whoosh_fast', 'mid', 'быстрее'); s(97.0, 'glitter', why='суперсила')
s(99.6, 'staple', why='билет +1'); s(102.7, 'click', why='компостер'); s(106.6, 'swell', why='1000 билетов'); s(109.7, 'whoosh_air', why='облёт города')
# акт 5 — прошлое
s(111.9, 'riser_rev', 'mid', 'перемотка'); s(114.0, 'crowd_laugh_big', why='студия смеётся'); s(121.4, 'horn1', why='автобус'); s(123.0, 'bus_arrive', why='9-й')
s(136.0, 'tick', why='5 вещей'); s(149.6, 'pop', why='банан?'); s(153.2, 'applause_mid', why='чемпион-ребёнок'); s(158.6, 'gasp_male', why='IQ 162')
s(164.1, 'studio_laugh', why='студия взрывается'); s(166.4, 'counter', why='11 млн'); s(171.8, 'pop', why='стикеры'); s(175.0, 'bubble', why='пузыри')
s(178.1, 'bus_pass', why='тихий автобус'); s(181.0, 'door_creak', why='зоомагазин'); s(185.3, 'bubble', why='рыбка в пакете'); s(189.0, 'ding', why='Банан')
# акт 6 — наука, дедушка, маршрут
s(192.0, 'chalk', why='кривая'); s(198.4, 'paper', why='мусор'); s(207.3, 'click', why='компостер'); s(213.4, 'whoosh_air', 'mid', 'в голову')
s(216.0, 'horn2', why='маршрут 9'); s(218.0, 'blow', why='труба'); s(221.4, 'bubble', why='фонтан'); s(224.0, 'boing', why='носок'); s(226.0, 'tick', why='часы')
s(229.0, 'arcade', why='скан'); s(237.4, 'staple', why='день 5'); s(245.8, 'sign', why='день 10'); s(255.7, 'oven_ding', why='повариха'); s(262.4, 'swell', why='открыто')
s(276.8, 'whoosh_fast', why='остановки'); s(290.5, 'achieve', why='9/10'); s(298.6, 'horn2', why='конец маршрута')
# акт 7 — люди, день 100..365
s(301.6, 'chalk', why='обычные люди'); s(309.1, 'counter', why='×2'); s(311.3, 'staple', why='день 100'); s(318.8, 'knock', why='стук'); s(322.6, 'knock', why='ещё стук')
s(326.2, 'riser_short', 'mid', '20%'); s(329.6, 'wood_hit', why='бутерброды'); s(331.1, 'wood_hit', why='третий'); s(334.2, 'chalk', why='крысы'); s(342.6, 'bus_pass', why='ночной автобус')
s(346.9, 'staple', why='день 200'); s(350.4, 'arcade', why='касса'); s(354.4, 'switch', why='выдернул'); s(356.2, 'staple', why='день 250'); s(360.5, 'service_bell', why='звонок')
s(364.0, 'service_bell', why='3 ночи'); s(366.2, 'staple', why='день 300'); s(367.5, 'engine_start', why='автобус'); s(373.4, 'bubble', why='храп'); s(376.9, 'crowd_laugh', why='дедушка смеётся')
s(383.4, 'swell', why='365'); s(393.9, 'arcade', why='буззер'); s(396.7, 'achieve', why='12:0'); s(399.6, 'pop', why='пузырь'); s(401.6, 'click', why='подписка'); s(405.2, 'blow', why='труба')
# акт 8 — записки, полуфинал, проигрыш
for t in (410.5, 411.5, 412.4, 413.5): s(t, 'paper', why='записка')
s(414.3, 'meow', why='кот'); s(421.7, 'whoosh_air', why='город растёт'); s(424.2, 'wood_hit', why='мост'); s(431.0, 'horn1', why='шоссе'); s(438.8, 'glitter', why='конверт')
s(442.3, 'applause_mid', why='та же студия'); s(448.8, 'achieve', why='раунд 1'); s(450.6, 'achieve', why='раунд 2'); s(453.9, 'whoosh_fast', why='числа'); s(457.3, 'tick', why='100'); s(458.7, 'tick', why='150')
s(467.8, 'studio_laugh', why='смех'); s(471.4, 'engine_fail', why='заглох'); s(473.8, 'switch', why='фонари'); s(476.9, 'fail_piano', why='проигрыш'); s(479.7, 'counter', why='клип')
s(483.3, 'elevator', why='больница'); s(492.3, 'elevator', why='лифт'); s(499.8, 'tick', why='пустые гвозди')
# акт 9 — депо, истории
s(503.3, 'door_creak', why='дверь открыта'); s(505.5, 'amb_crowd', why='улица ищет', maxd=2.5); s(508.7, 'horn2', why='старый 9'); s(515.0, 'ding', why='пекарня'); s(515.8, 'ding', why='фонтан'); s(516.2, 'ding', why='школа')
s(519.2, 'bus_pass', why='яма'); s(527.6, 'horn1', why='такси'); s(530.8, 'arcade', why='скан'); s(540.2, 'wood_hit', why='ступенька'); s(545.3, 'click', why='щёлк'); s(546.3, 'click', why='щёлк')
s(548.2, 'engine_start', why='поехали'); s(554.4, 'crowd_laugh', why='смеётся'); s(557.3, 'bubble', why='фонтан'); s(561.1, 'crowd_laugh', why='сильнее'); s(565.1, 'horn2', why='две полосы')
s(577.1, 'crowd_laugh_big', why='весь автобус'); s(581.2, 'staple', why='два билета'); s(591.4, 'service_bell', why='Банан'); s(593.0, 'service_bell', why='дважды')
# акт 10 — дни 550..990
s(593.2, 'staple', why='550'); s(601.7, 'staple', why='600'); s(602.8, 'click', why='ножницы'); s(609.4, 'staple', why='700'); s(616.4, 'wood_hit', why='мат'); s(623.1, 'staple', why='800')
s(624.2, 'fail_piano', why='приложение'); s(628.4, 'amb_crowd', why='очередь', maxd=2.5); s(633.9, 'pop', why='шапка'); s(636.1, 'horn2', why='машет'); s(640.0, 'staple', why='850'); s(641.8, 'boing', why='носок')
s(648.0, 'staple', why='900'); s(649.5, 'swell', why='город'); s(666.9, 'bus_pass', why='ночью'); s(672.9, 'amb_crowd', why='вокзал', maxd=2.5); s(683.0, 'dog_bark', why='Пикл'); s(694.4, 'dog_bark', why='у двери')
s(696.7, 'staple', why='950'); s(707.0, 'engine_start', why='автобус'); s(710.4, 'papers_wind', why='карточки падают'); s(717.7, 'staple', why='990'); s(719.4, 'glitter', why='конверт')
# акт 11 — финал
s(728.2, 'swell', why='день 1000'); s(738.5, 'big_impact', why='пушка'); s(744.8, 'gasp_male', why='зевок'); s(745.8, 'papers_wind', why='карты исчезли')
s(757.0, 'pop', why='тычок 1'); s(758.5, 'pop', why='тычок 2', rate=0.85); s(763.9, 'teens_laugh', why='хихикают'); s(765.5, 'switch', why='мигают')
s(768.7, 'horn2', 'mid', 'два гудка'); s(770.2, 'engine_start', why='маршрут 9 едет'); s(771.5, 'riser_short', why='свет'); s(775.4, 'big_impact', why='пушка'); s(778.0, 'whoosh_fast', why='вперёд'); s(779.0, 'whoosh_fast', why='назад', rev=True)
for i, t in enumerate((785.2, 786.0, 786.8, 787.6, 788.3)): s(t, 'pop', why='предмет', rate=1 + i * 0.06)
s(790.6, 'service_bell', why='Банан'); s(792.4, 'crowd_laugh_big', why='3 млн'); s(795.7, 'door_creak', why='двери'); s(805.8, 'wood_hit', why='шаги'); s(814.6, 'click', why='клик')
s(818.9, 'door_creak', why='закулисье'); s(828.4, 'bubble', why='рыбка'); s(836.9, 'ding', why='звук для рыб'); s(839.8, 'bubble', why='море'); s(845.7, 'swell', why='1000 дней'); s(850.5, 'bus_arrive', why='№9'); s(853.6, 'chalk', why='сегодня?')
e['sfx'] += S
e['amb'] += [[64.4, 'city'], [111.9, 'crowd'], [121.0, 'city'], [190.5, 'night'], [214.0, 'city'], [300.8, 'night'], [346.9, 'city'], [389.9, 'crowd'], [407.1, 'night'],
             [442.3, 'crowd'], [471.4, 'night'], [483.3, 'night'], [505.5, 'city'], [593.0, 'city'], [703.4, 'crowd'], [707.0, 'night'], [721.9, 'crowd'], [818.9, 'night'], [828.4, 'city']]
e['amb_src']['crowd'] = ['amb_crowd', 4000, 0.0]
json.dump(e, open(os.path.join(R, 'audio/events_full.json'), 'w'), ensure_ascii=False, indent=1)
print(len(e['sfx']), 'sfx,', len(e['music']), 'music')
