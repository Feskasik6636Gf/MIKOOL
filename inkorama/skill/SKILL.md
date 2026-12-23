---
name: inkorama-animation
description: Animate a script or finished voiceover the user already has as ink puppets in sunlit 3D cartoon sets (the Inkorama look), fast-cut and timed to the words, rendered in code to MP4. Animation only, it does not write scripts or make voices.
license: Inkorama Free Use License 1.0, see LICENSE
---

# Inkorama Animation

The user brings the words, and usually the voice. This skill makes the pictures.

The look: flat 2D ink puppets with big round heads act inside real 3D rooms lit by hard window sun, with a cut on almost every sentence. Pictures are drawn in code (three.js and canvas, filmed with Chrome, joined with ffmpeg), with no AI image or video generators.

Built from a measured study of two long "what if" videos (46 minutes, about 1,490 shots, 1,329 sentences).

Read `references/look.md` and `references/engine.md` before writing shots. Open `example/story.js` for the shape of a finished story.

## 1. Words and timing
Run `bash scripts/setup.sh` once per workspace. Make a project folder and put the script in `script.md`, one spoken line per row: `NARRATOR: You open the fridge.` or `MUM: Who ate it?`. `## HEADING` starts a section, `[pause]` leaves a gap. Do not change the user's words. Then `python3 scripts/timing.py read PROJECT`.

| The user has | Do |
|---|---|
| Script and recording | `bash scripts/setup.sh --listen`, then `timing.py time PROJECT recording.mp3` |
| Recording only | Ask for the script. If there is none, write down what is heard with a speech tool, show it for correction, then the same |
| Script only | `timing.py silent PROJECT` for estimated timing. The video is silent, or gets the voice later: run `time` then and render again |
| One scene or a wordless clip | Skip this step and give each shot a `dur` (engine.md) |

If the user wants a script or a voiceover made, say that this version only animates and that the full Inkorama skill does both.

## 2. Shots
1. `python3 scripts/timing.py shots PROJECT` makes `shotlist.md`, every line with its time. Fill in the last column for the whole video before writing code: size, set, who, what changes, sound. Aim for a median shot of 1.4 to 1.9 s. No more than two shots of the same size in a row.
2. Design the cast, then send **one full-size still per main character in their set** as a look check. For more than a minute of video, wait for a yes here: this is the cheap moment to change the look.
3. Write `story.js` section by section. For more than about 2 minutes, put each section in its own file and join them in `story.js` (engine.md). Time shots from `vo.lines[i].start` and word times, never from typed-in seconds, starting about 0.05 s before the sentence.
4. After each section: `render.py PROJECT sheet`, then full-size `stills` of the close-ups, then a `strip` of each fast movement. Look for faces hidden by arms, a wrong emotion, an actor inside furniture, a camera inside a wall, floating props, three alike in a row.

## 3. Render and sound
1. `python3 scripts/render.py PROJECT video --budget 540`, and run the same command again until it stops saying that pieces are left. Finished pieces are kept, and an edit redoes only the pieces it touches. Vertical: `--size 1080x1920`, with the cameras re-aimed.
2. `python3 scripts/sound.py PROJECT` adds the voice and effects and writes `out/final.mp4`. Add `--music file` for a track the user supplies.
3. Pull 8 to 10 frames from `final.mp4` and check its length against `vo.json`. Send it.

At 1080p without a graphics card, expect about 10 minutes of rendering for each minute of video on two cores, plus the time to write the shots. Tell the user before a long one, send the first finished minute early, and say that a long render only moves while you are working. With a graphics card, set `INKORAMA_GL=gl` (Linux), `metal` (Mac) or `d3d11` (Windows).

## Rules for every video
1. **Original cast.** Do not recreate a channel's own recurring characters, such as a bald white-headed boy in a blue hoodie or a boy in a padlocked metal mask, nor any film or game character. The look is free to use; someone's mascot is not.
2. **Original story.** Take the structure, never the lines or premise of a video the user shows you.
3. **The picture shows what the sentence says, as it is said.**
4. **No subtitles** unless asked. On-screen text lives on objects.
5. **Look before you render, and say what you could not check.** You cannot hear the sound.

## Extending it
New set, prop, insert or overlay: write it inside `story.js` (`sets`, `props`, `inserts`, `overlays`) using the helpers in `studio/`. Match the look: rounded edges, saturated paint, one strong pattern per room, dark skirting line, a contact shadow under everything that stands on the floor.
