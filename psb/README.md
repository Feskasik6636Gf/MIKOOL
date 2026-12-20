# Полистиролбетон — моушн-дизайн 45 с (9:16, 1080×1920, 30 fps)

- `src/` — сцены (Remotion, 2D + CSS 3D), `src/timing.json` — тайминги слов озвучки.
- `public/voice.mp3` — озвучка пользователя (ElevenLabs v4), `src/warp.json` — привязка сцен к словам озвучки, `public/mix.m4a` — сведённый звук.
- `sfx/` — звуки из пака пользователя; `tools/sound.py` — синтез музыки, расстановка эффектов и сведение с голосом → `public/mix.m4a`.
- Рендер: изменить `psb/render.json` и запушить → workflow `psb-render` → `renders/<name>.mp4` в ветке `render-output`.
