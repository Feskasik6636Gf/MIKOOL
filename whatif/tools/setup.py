#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Установка проекта ролика в рабочую папку.

  python setup.py <папка проекта> [--no-check] [--no-sound]

Проверяет Node.js / ffmpeg / Python, копирует шаблон (assets/template) и инструменты (scripts/*.py -> tools/),
ставит пакеты npm и Python, скачивает стартовые звуки Mixkit и две музыки (incompetech, CC BY 4.0),
рендерит пробный кадр демо. Повторный запуск безопасен: ваш фильм (src/film, src/tl, voice, audio) не перезаписывается.
"""
import importlib, os, shutil, subprocess, sys

sys.stdout.reconfigure(encoding='utf-8', line_buffering=True)
HERE = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.dirname(HERE)
TEMPLATE = os.path.join(SKILL, 'assets', 'template')
NPM = 'npm.cmd' if os.name == 'nt' else 'npm'
KEEP = ('src/film/', 'src/tl/act', 'voice/', 'audio/')     # файлы фильма пользователя не трогаем при повторе
PIP = [('numpy', 'numpy'), ('scipy', 'scipy'), ('soundfile', 'soundfile'), ('librosa', 'librosa'), ('PIL', 'pillow'),
       ('edge_tts', 'edge-tts'), ('faster_whisper', 'faster-whisper')]

def ver(cmd):
    try: return subprocess.run(cmd, capture_output=True, text=True).stdout.strip().splitlines()[0]
    except Exception: return ''

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: print(__doc__); sys.exit(1)
    dst = os.path.abspath(args[0]); missing = []
    nv = ver(['node', '-v'])
    if not nv or int(nv.lstrip('v').split('.')[0]) < 18: missing.append('Node.js 18+ (https://nodejs.org, кнопка LTS)')
    if not shutil.which('ffmpeg') or not shutil.which('ffprobe'): missing.append('ffmpeg (Windows: winget install Gyan.FFmpeg, затем новое окно терминала)')
    if sys.version_info < (3, 10): missing.append('Python 3.10+ (https://python.org)')
    if missing: sys.exit('Нужно установить вручную:\n  - ' + '\n  - '.join(missing))
    print('Node', nv, '| Python', sys.version.split()[0], '| ffmpeg', ver(['ffmpeg', '-version'])[:40])
    for mod, pkg in PIP:
        try: importlib.import_module(mod)
        except ImportError:
            print('pip install', pkg); subprocess.run([sys.executable, '-m', 'pip', 'install', '--quiet', pkg], check=False)
    # шаблон
    os.makedirs(dst, exist_ok=True); fresh = not os.path.exists(os.path.join(dst, 'src', 'film', 'film.ts'))
    for root, dirs, files in os.walk(TEMPLATE):
        rel = os.path.relpath(root, TEMPLATE); os.makedirs(os.path.join(dst, rel), exist_ok=True)
        for f in files:
            r = (os.path.join(rel, f) if rel != '.' else f).replace('\\', '/'); t = os.path.join(dst, r)
            if os.path.exists(t) and not fresh and r.startswith(KEEP): continue
            shutil.copy2(os.path.join(root, f), t)
    os.makedirs(os.path.join(dst, 'tools'), exist_ok=True)
    for f in os.listdir(HERE):
        if f.endswith('.py') and f != 'setup.py': shutil.copy2(os.path.join(HERE, f), os.path.join(dst, 'tools', f))
    for d in ('voice', 'out', 'audio/sfx', 'audio/music', 'review'): os.makedirs(os.path.join(dst, d), exist_ok=True)
    # планка качества и пары картинок — для пакета проверяющего (tools/review.py кладёт их в каждый review/rN)
    bar = os.path.join(dst, 'tools', 'bar'); shutil.rmtree(bar, ignore_errors=True); os.makedirs(os.path.join(bar, 'img'))
    shutil.copy2(os.path.join(SKILL, 'references', 'QUALITY.md'), bar)
    shutil.copy2(os.path.join(SKILL, 'references', 'REVIEW.md'), bar)
    for f in os.listdir(os.path.join(SKILL, 'references', 'img')): shutil.copy2(os.path.join(SKILL, 'references', 'img', f), os.path.join(bar, 'img', f))
    # npm
    if not os.path.isdir(os.path.join(dst, 'node_modules', 'remotion')):
        print('npm install (3–6 минут)…')
        if subprocess.run([NPM, 'install', '--no-audit', '--no-fund'], cwd=dst).returncode != 0:
            sys.exit('npm install завершился с ошибкой — проверь интернет и запусти setup.py ещё раз')
    # звук: стартовый набор Mixkit и две музыки (скачиваются, а не лежат в скилле: так велят лицензии)
    if '--no-sound' not in sys.argv:
        subprocess.run([sys.executable, os.path.join(dst, 'tools', 'mk.py'), 'base'], cwd=dst)
        subprocess.run([sys.executable, os.path.join(dst, 'tools', 'mk.py'), 'music', 'Voltaic', 'Protofunk'], cwd=dst)
    # пробный кадр демо (первый запуск ещё и скачивает браузер для рендера ~100 МБ)
    if '--no-check' not in sys.argv:
        out = os.path.join(dst, 'out', 'stills', 'f0045.png')
        if os.path.exists(out): os.remove(out)
        subprocess.run([sys.executable, os.path.join(dst, 'tools', 'render.py'), 'stills', '45', '--frames'], cwd=dst)
        if not os.path.exists(out): sys.exit('Пробный кадр не отрендерился — смотри out/stills.log; проверь интернет (браузер для рендера) и запусти ещё раз.')
        print('Пробный кадр:', out, '— герой с шаровой головой приземляется у гаражей.')
    print('Готово. Проект:', dst)

if __name__ == '__main__':
    main()
