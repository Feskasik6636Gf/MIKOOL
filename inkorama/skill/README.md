# Inkorama Animation (animation only)

Bring a script or a finished voiceover. Get it animated.

![Frames from the example](preview.jpg)

Flat ink puppets with big round heads act inside sunlit 3D rooms, cut fast and timed to your words. Every picture is drawn in code. No AI image or video generator is used, and no paid service is needed.

This version does **not** write scripts or make voices. The full **inkorama** package does both. Install one of the two, not both, so that Claude does not have to choose between them.

## What is inside
| Part | What it does |
|---|---|
| `SKILL.md` | The workflow Claude follows |
| `references/look.md` | The visual style, with measured shot lengths and camera moves |
| `references/engine.md` | Every pose, face, set, prop, insert and effect |
| `studio/` | The drawing engine: characters, sets, camera, light, inserts |
| `scripts/` | Word timing, renderer, sound mixer, setup |
| `example/` | A finished 31-second story to learn from |

## What you need
- Claude with skills and code execution, or Claude Code. Any computer or workspace with Python 3.10+, Node.js, FFmpeg and Chrome or Chromium.
- About 500 MB of disk. Optional speech models add 490 MB (finding the words in your recording).
- A graphics card helps but is not needed.

## Install
**Claude app**: open the skills page in your settings, choose to upload a skill, and pick this zip as it is. Skills and code execution must be turned on. On a Team or Enterprise plan, an admin may have to allow it.
**Claude Code**: unzip into `~/.claude/skills/`, so that `~/.claude/skills/inkorama-animation/SKILL.md` exists.
The needed software is downloaded the first time Claude runs `scripts/setup.sh`.

## Use
- "Animate this voiceover in the Inkorama style" (attach the audio and the script)
- "Here is a script without a voice, make a silent version first"
- "Give the sister curly hair and a green hoodie"
- "Make it vertical for Shorts"

## How long it takes
At 1080p on two processor cores, about 10 minutes of rendering for each minute of video, plus the time to write the shots. Finished pieces are kept: stop any time and carry on later, and an edit redoes only the pieces it touches.

## Try it without Claude
```
bash scripts/setup.sh
python3 scripts/render.py example sheet          # contact sheet of the example story
python3 scripts/render.py example stills 1.0     # one full-size frame
python3 scripts/render.py example video          # the 31 s example, silent
python3 scripts/sound.py example                 # adds the sound effects
```

## Good to know
- The characters are original designs. Please keep it that way: do not use the skill to copy another channel's mascot or a film or game character.
- The built-in sets are living room, kitchen, bedroom, classroom, street and yard. Claude can build more inside a story.
- Hands and rooms are simpler than in hand-made 3D animation.

## Licence
Inkorama Free Use License 1.0, Copyright (c) 2026 GrowKaz. In short: free to use, also commercially. The videos you make are yours. You may share unmodified copies for free. You may not sell the skill or pass on changed or renamed versions. The full text in `LICENSE` is what counts. Third-party software is listed in `THIRD-PARTY-NOTICES.md`.
