# krysha3d — ролик «Полистиролбетон на крышу» в Blender

Вертикальный 9:16, 1080×1920, 30 к/с. Сейчас собраны первые 10 секунд (кадры 0–299).

- `scripts/fetch.py` — скачивает модели и текстуры в `assets/` (в git не хранятся), авторы — в `CREDITS.md`.
- `scripts/film.py` — сцены, камера, анимация: `blender -b --python scripts/film.py -- --frames 0-39 --res 50 --spp 20 --out out/frames`.
- `scripts/sound.py` — звук, `scripts/post.py` — текст поверх кадров и сборка mp4.
- Рендер на GitHub: пуш, меняющий `render.json`, запускает `.github/workflows/krysha3d-render.yml`; готовое — в ветке `render-output`, `renders/<name>.mp4`.
