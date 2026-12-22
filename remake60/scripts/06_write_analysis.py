# -*- coding: utf-8 -*-
import json,sys,numpy as np; sys.path.insert(0,'scripts')
from shot_notes import N_
SH=json.load(open('analysis/shots.json'));ME=json.load(open('analysis/measure.json'));FR={r['f']:r for r in json.load(open('analysis/frames.json'))}
TR=json.load(open('analysis/transcript.json')); W=[w for s in TR['segments'] for w in s['words']]
ST=json.load(open('analysis/style_measure.json')) if True else {}
BIBLE=dict(
 characters=dict(common='Плоско-объёмные «куклы»: идеально круглая голова (≈1/4 роста), тонкая шея, торс-капсула, руки и ноги — трубки постоянной толщины, крупные кисти-перчатки, низкополигональный сгиб локтя и колена. Кожа почти чёрная, глаза светлые светящиеся без зрачков, рот — тонкая черта.',
  hero='Герой, рост ≈4.2 головы. Тёплый яркий верх, белые кроссовки, головной убор во всю верхнюю половину головы.',
  rival='Соперник, рост ≈1.25 роста героя, широкие плечи; холодный яркий верх, острые волосы, повязка, серьга, шрам; зрачки видны.',
  kid='Ребёнок ≈0.65 роста героя, шлем, самокат.', oldman='Старик ≈0.8 роста героя, белые волосы по бокам, усы, светлая накидка, тапки, пакет продуктов.',
  crowd='7 зрителей крупно, в 2D-подаче (заливка + контур), дальние зрители — точки 3–4 цветов.',
  cloth='Ткань одним куском, складки нарисованы тонкими тёмными линиями (2–4 на рукав), шнурки капюшона белые, карман-кенгуру линией. Манжеты/рубчик — короткие вертикальные штрихи. Симуляции ткани не видно; вторичное движение — лёгкое запаздывание шнурков и подола.',
  hair='Волосы — жёсткие клинья, 2 тона, без динамики.'),
 materials=dict(shading='Cel/toon: 2 ступени (основа + тень ≈0.7 яркости) + узкий светлый блик на круглых формах. Порог резкий.',
  outline='Чёрно-синий контур вокруг каждой крупной формы: ≈14 px на крупном плане (кадр 190), ≈6 px на среднем (1590), ≈2.5 px на общем (72). На окружении контура почти нет. С внешней стороны контура персонажа — тонкая светло-оранжевая кайма (rim) ≈1–2 px.',
  pbr='Карты PBR на персонажах не видны (плоский цвет). На полу и асфальте — отражения с вытянутыми бликами, анизотропный «штрих». normal/metallic: не определено.',
  sss='не видно'),
 light=dict(arena='Холодный синий ambient, вертикальные мягкие столбы света по трибунам, верхний ключ слегка слева. Пол глянцевый, в нём синие и красные столбы отражений.',
  night='Тёмно-фиолетовый ambient, тёплые витрины и окна как emissive, фонари, мокрый асфальт с сильными отражениями.',
  sunset='Розово-персиковое небо, солнце низко слева за улицей, тени лилово-синие, тёплые витрины, пятнистая тень листвы на дороге.',
  market='Тёплый мягкий верхний свет + закат в окне, бирюзовая мебель, оранжевая столешница.',
  shadows='Под ногами — мягкий эллипс контактной тени. AO/GI: не определено (похоже на запечённый градиент).'),
 post=dict(bloom='слабый на лампах и окнах, сильный на заряде 899–946',vignette='нет (радиальный профиль яркости ровный: %s)'%ST['radial_luma_mean'],grain='нет (σ 0–0.34)',chromatic_aberration='нет (сдвиг R–B < 0.2 px)',motion_blur='на фоне при быстрых проводках; на кулаках — нарисованный полупрозрачный smear',dof='только на закатной улице: фон размыт за персонажем',flash='на ударе 2–4 кадра бело-бежевой дымки поверх кадра',camera_shake='на ударах, затухание 4–8 кадров'),
 engine_guess='Предположение: веб-3D (three.js/WebGL) или аналог с toon-шейдером и inverted-hull контуром, рендер 30 fps, без захвата движения. Доказать по видео нельзя.')
def ease(sp):
    if len(sp)<6: return 'мало данных'
    a=np.array(sp); n=len(a)//3; x,y,z=a[:n].mean(),a[n:2*n].mean(),a[2*n:].mean(); m=max(x,y,z)
    if m<.004: return 'почти неподвижна'
    if y>=x and y>=z: return 'ease-in-out (пик в середине)'
    return 'ease-out (быстро в начале, потом тормозит)' if x>z*1.3 else 'ease-in (разгон к концу)' if z>x*1.3 else 'ровная скорость'
master=dict(source='00:00–01:00',width=1920,height=1080,fps=30,frames=1800,color='bt709 limited, yuv420p, H.264 High',audio='AAC 44.1 kHz stereo → WAV 60.000 s',bible=BIBLE,transcript=TR,shots=[])
for s,m in zip(SH,ME):
    n=N_[s['shot']]; f0,f1=s['start'],s['end']; t0,t1=(f0-1)/30,f1/30
    vo=' '.join(w['w'].strip() for w in W if t0<=w['s']<t1) or '—'
    act={k:[(f,FR[f][k][:4]) for f in (f0,(f0+f1)//2,f1) if FR[f][k]] for k in ('red','purple')}
    sp=[FR[f]['cam'] for f in range(f0+1,f1+1) if FR[f]['cam']]; e=ease(m['camera']['speed_per_frame'])
    sharp=np.mean([FR[f]['sharp'] for f in range(f0,f1+1)],axis=0).round(1).tolist()
    d=dict(s,**n,voice=vo,palette=m['palette'],luma_mean=m['mean_luma'],luma_p2_p98=m['luma_p2_p98'],saturation=m['saturation'],camera_measured={k:v for k,v in m['camera'].items() if k!='speed_per_frame'},easing=e,actor_boxes=act,sharpness_grid_3x4=sharp); master['shots'].append(d)
    b=lambda k,t: f"- {t}: "+('; '.join(f'кадр {f}: x {v[0]:.2f}–{v[2]:.2f}, y {v[1]:.2f}–{v[3]:.2f}' for f,v in act[k]) or 'не в кадре / не определено')
    env='арена' if 'арена' in n['loc'] else ''
    lk={'арена':'arena','ночная улица':'night','закатная улица':'sunset','маркет (интерьер)':'market','ночная улица → арена':'night'}[n['loc']]
    c=m['camera']
    open(f"analysis/shot_{s['shot']:02d}.md",'w').write(f"""# Шот {s['shot']:02d} — {n['loc']}
Кадры **{f0}–{f1}** ({s['frames']} кадров, {s['sec']:.2f} с). Вход: {s['transition_in']}. Голос: «{vo}»

## A. Персонажи
- Действие: {n['act']}
- Лицо: {n['face']}
{b('red','Герой, рамка костюма')}
{b('purple','Соперник, рамка костюма')}
- Модель, одежда, волосы: см. master.json → bible.characters

## B. Материалы
- Палитра среднего кадра: {', '.join(f"{p['hex']} {p['share']*100:.0f}%" for p in m['palette'])}
- Шейдинг: {BIBLE['materials']['shading']}
- normal / metallic: не определено

## C. Окружение
- Локация: {n['loc']}. Надписи: {n['text']}

## D. Свет и цвет
- {BIBLE['light'][lk]}
- Средняя яркость {m['mean_luma']}, диапазон 2–98%: {m['luma_p2_p98'][0]}–{m['luma_p2_p98'][1]}, насыщенность {m['saturation']} (0–255)
- Виньетка, зерно, хром. аберрация: нет

## E. Камера
- План: {n['plan']}
- Движение: {n['cam']}
- Замер по фону: zoom ×{c['zoom_total']}, pan x {c['pan_x']}, y {c['pan_y']} (доли кадра), крен {c['roll']}°, отслежено кадров {c['tracked_frames']}. Скорость: {e}
- FOV: точно не определено (подбирается по перспективе на Этапе 5)
- DOF: {n['dof']}. Резкость по сетке 3×4: {sharp}
- Композиция: {n['comp']}

## F. Анимация и физика
- {n['phys']}

## G. Эффекты и графика
- {n['fx']}. Кадры-вспышки: {', '.join(map(str,s['flash_frames'])) or 'нет'}
""")
json.dump(master,open('analysis/master.json','w'),ensure_ascii=False,indent=1); print(len(master['shots']),'shots written')
