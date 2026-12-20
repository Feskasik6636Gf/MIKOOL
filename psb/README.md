# Полистиролбетон — моушн-дизайн 45 с (9:16, 1080×1920, 30 fps)

- `src/` — сцены (Remotion, 2D + CSS 3D), `src/timing.json` — тайминги слов озвучки.
- `public/voice.mp3` — озвучка (ElevenLabs, голос Daniel, multilingual v2), `public/mix.m4a` — сведённый звук.
- `tools/sound.py` — синтез музыки и эффектов и сведение с голосом → `public/mix.m4a`.
- Рендер: изменить `psb/render.json` и запушить → workflow `psb-render` → `renders/<name>.mp4` в ветке `render-output`.
