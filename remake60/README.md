# remake60 — стиль ролика, собранный заново в Blender и коде

Здесь две вещи:
1. **Повтор первой минуты** (1800 кадров, 73 плана, 1920×1080, 30 к/с).
2. **Инструмент для новых роликов** в том же стиле: сценарий в одном файле + своя озвучка.

## Что нужно
Blender 4.5.18, Python 3 (`numpy opencv-python-headless pillow`), ffmpeg.

## Новый ролик одной командой
```
mkdir films/moy_rolik                       # папка ролика
cp films/example/scenario.json films/moy_rolik/
# положи рядом озвучку: films/moy_rolik/voice.wav
python3 scripts/film.py moy_rolik --draft   # быстрый черновик
python3 scripts/film.py moy_rolik           # полное качество
```
Готовое видео: `films/moy_rolik/out/moy_rolik.mp4`. Рты двигаются **по громкости озвучки** у тех, у кого `"speaks": true`.
Если рендер прервался, запусти ту же команду: готовые кадры не пересчитываются.

### Сценарий
Каждый план — один блок:
```json
{"seconds": 2.0, "place": "shops",
 "camera": {"view": "medium", "angle": "eye", "side": "front", "move": "push", "on": "old"},
 "actors": {"old": {"x": -0.3, "turn": 40, "do": "talk", "speaks": true},
            "hero": {"x": 0.36, "turn": -35, "do": "stand", "eye": "calm"}},
 "bubble": {"text": "YOU DIDN'T|RUN.", "by": "old"}}
```
| Поле | Что можно написать |
|---|---|
| `place` | `arena`, `night` (ночная улица), `shops` (витрины на закате), `street` (вдоль улицы на закате), `market` (касса) |
| `camera.view` | `wide`, `full`, `medium`, `close`, `detail` |
| `camera.angle` | `eye`, `low`, `high`, `top` или число градусов |
| `camera.side` | `front`, `left`, `right` |
| `camera.move` | `drift`, `push`, `pull`, `pan_left`, `pan_right` |
| `camera.on` | на кого смотрит камера: имя или список имён |
| `camera.shake` | `[[секунда, сила]]`, например `[[0.5, 0.02]]` |
| персонажи | `hero`, `rival`, `kid`, `old`, `woman`, `man` |
| `x`, `d`, `turn` | вправо по экрану (м), вглубь (м), поворот вправо (°). Два числа `[от, до]` = движение |
| `do` | `stand`, `talk`, `walk`, `run`, `sit`, `guard`, `punch`, `point`, `wave`, `shrug`, `think`, `hands_up` |
| `eye` | `calm`, `open`, `wide`, `half`, `angry`, `sad`, `closed`, `happy`, `squeeze` |
| `mouth` | `line`, `smile`, `smirk`, `frown`, `grit`, `open`, `oh`, `yell`, `talk` |
| `holds` | `jar` или `bag` |
| `bubble` | реплика, `\|` = новая строка; место выбирается само |

Глаза, рот, брови и уши у персонажей **сами гуляют по лицу**, не выходя за его край.

### Рендер в облаке (GitHub Actions)
1. `python3 scripts/film.py moy_rolik --lip` — движения рта по озвучке.
2. В `cloud.json`: `{"name":"moy_rolik","film":"moy_rolik","w":1920,"spp":10,"jobs":20}`.
3. Закоммитить и запушить: рендер стартует от изменения `cloud.json`.
4. `scripts/fetch_cloud.sh НОМЕР_ЗАПУСКА render/moy_rolik`, потом
   `python3 scripts/assemble.py --frames render/moy_rolik/f --audio films/moy_rolik/voice.wav --name moy_rolik`

Репозиторий публичный: озвучка и референс **не коммитятся** (см. `.gitignore`).

## Минута-повтор
```
blender -b -P blend/render.py -- --shots 1-73 --spp 10 --out render/raw --skip   # кадры, продолжает после обрыва
python3 scripts/fx.py render/raw render/final/f                                  # цвет, свет, блики, пыль, реплики
python3 scripts/assemble.py                                                      # видео + звук из project.json
```
**Своя озвучка одной командой:** `python3 scripts/assemble.py --audio my_voice.wav --save`

## Где что лежит
| Файл | Что это |
|---|---|
| `style_preset.json` | весь стиль: цвета персонажей, контур, свет, цвет, блум, глубина резкости |
| `project.json` | звук, кадры и имя итогового видео |
| `blend/lib/actor.py` | библиотека персонажей |
| `blend/lib/props.py` | предметы: автобус, фургон, банка, пакет, самокат, табло |
| `blend/lib/arena.py`, `night.py`, `sunset.py`, `market.py`, `city.py` | локации |
| `blend/lib/toon.py` | шейдеры |
| `blend/lib/anim.py` | позы, ходьба, бег, камера |
| `blend/shots_a…d.py` | 73 плана |
| `blend/look.json` | цвет и резкость каждого плана по замерам |
| `blend/cam`, `blend/mocap` | камеры и движения, снятые по кадрам |
| `blend/film.py`, `scripts/film.py` | новые ролики по сценарию |
| `scripts/fx.py` | 2D-обработка кадров |
