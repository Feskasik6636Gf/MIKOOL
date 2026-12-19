# Yard-Kai — полная версия

Файл `yard_kai_full.mp4` разбит на куски по 90 МБ (лимит GitHub — 100 МБ на файл).
Видео: 1920x1080, 30 fps, 817.6 с, **без пересжатия** (исходный рендер, crf 16). Аудио: AAC 320 kbps.

Склейка:
- Linux/Mac: `sh join.sh` (или `cat yard_kai_full.mp4.part* > yard_kai_full.mp4`)
- Windows (cmd): `copy /b yard_kai_full.mp4.part00+yard_kai_full.mp4.part01+... yard_kai_full.mp4`

Проверка: `sha256sum -c SHA256.txt`
