# Engine reference

A project folder holds `script.json`, `vo.wav`, `vo.json` (made by timing.py) and `story.js`. Results go to `out/`.

```js
import {lerp,clamp,ease,INK} from '/studio/util.js';        // absolute paths, always
export default function(vo){
  const L=i=>vo.lines[i].start, E=i=>vo.lines[i].end;       // times of sentence i
  const W=(i,w)=>vo.lines[i].words.find(q=>q[0].toLowerCase().startsWith(w))[1]; // time of a word
  return { dur:vo.dur, lines:vo.lines,                      // lines drive the mouths: who must equal a cast id
    cast:{ you:{hair:'cowlick',hairCol:'#46273a',top:'jacket',topCol:'#e0452c'} },
    shots:[ {id:'open',start:0,set:'living',cam:{pos:[0,1.3,2.2],at:[0,1.1,-.6]},actors:[{id:'you',pos:[0,-.7]}]} ] };
}
```
Without a voiceover, give each shot `dur` in place of `start`, and set the total `dur` yourself.

Long stories, one file per section:
```js
import hook from '/project/s1_hook.js';           // export default (vo,h)=>[ {id,start,...}, ... ]
export default function(vo){ const h={L:i=>vo.lines[i].start}; return {dur:vo.dur, lines:vo.lines, cast, shots:[...hook(vo,h), ...trigger(vo,h)]}; }
```
Shots must stay in time order. Write numbers into the shots and not into outside constants, because a piece is redone only when its shots, cast, sets, props or inserts change.

## Space
Metres. x right, y up, z towards the camera. The back wall is at z about -2.3. A grown-up is 1.62 m, eyes at about 1.25 m, head 0.68 m wide. Put cameras between z 0.4 (face fill) and z 3.2 (wide). The living-room coffee table is at (-0.5, 0.55), so stand actors behind it at z -0.7 for a wide.

| Size | cam pos to actor | `at` height | dof |
|---|---|---|---|
| Wide | 3.3 to 4 m | 0.85 | 0 |
| Medium | 2.4 to 3 m | 1.1 | 2 to 3 |
| Close | 1.5 to 1.9 m | 1.2 | 5 |
| Face fill | 0.9 to 1.3 m | 1.25 | 7 to 8 |
Scale heights for children and shrunken actors. Over the shoulder: put the front actor 1.4 to 1.7 m from the camera, off to one side, with `back:true`.

## Shot
| Key | Meaning |
|---|---|
| `start` | seconds. The end is the next shot's start |
| `set` | `living kitchen bedroom classroom street yard` or your own |
| `mood` | `day golden dusk night gloom outdoor`. `light:{amb,pow,sun,...}` overrides single values |
| `cam` | one camera, or keys `[{t,pos,at,fov,roll,ease}]`. Leave out `t` on the last key to end with the shot. `ease`: `io out in lin whip back` |
| `dof` | background blur in 1080p pixels. Actors stay sharp |
| `hand` | camera drift, 0.35 normal, 0.1 for quiet scenes |
| `shake` | `[{t,a:.035,d:.5}]` |
| `actors` | see below |
| `props` | `[{type,id,pos,rot,size,args,act:[keys]}]` |
| `over` | overlays, `t` inside the shot |
| `sfx` | `[{t,n:'pop',g:1}]` |
| `insert` | full-frame 2D shot, used in place of `set` |

## Actor
`{id, pos:[x,z], y:0, act:[keys], move:[{t,pos,pop:seconds,ease}], dark:.1, tint, noBlob}`

Keys: `{t, pose, face, yaw, ...}`. A key changes only what it names. Numbers glide over `pop` seconds (0.24 by default) with a small overshoot.
- **yaw** -1 to 1 turns the head and body (positive looks to the right of frame). `back:true` shows the back.
- **pose**: `idle walk shrug armsOut cheer panic crossed hips think pointR pointL pointUp facepalm wave phone clasp behind crouch sit snap`
- **face**: `smug flat worried scared happy sweet angry yell sad closed relief smile`
- **fine control**: `hL hR` hand targets in puppet units (100 = grown-up height, feet at 0, up is negative, shoulder at about [±12,-52], mouth [0,-64], top of head -97). `gL gR`: `relax open fist point thumb none`. `eyes brow mouth look:[x,y] tilt lean lift drop squash size sleeve blush tear sweat armsUnder`
- **prop** `(g,q)=>{}` draws something in a hand with canvas calls, `q.hR` is the hand position. See the biscuit in the example.
- Sitting on a chair: `pose:'sit'`, `y:.12` for a grown-up, behind a table. Children and tiny people: `y` is the seat height (.47).
- Mouths move by themselves while a line of that `who` plays.

## Cast options
`hair`: `cowlick short bob long ponytail buns bun curls granny cap beanie bald`. `top`: `jacket hoodie tee shirt plaid cardigan dress dungarees`.
Also `hairCol topCol trim pants shoes skin hat` (colours), `glasses beard moustache` (colour), `lashes freckles blush badge`, `build` (width), `scale` (a child is .6 to .75), `seed` (offsets the blinks: give everyone a different one).
For crowds, make 6 to 8 cast members and repeat them at different depths.

## Props
`plant sofa cushion table diner chair shelf lamp pendant tv cabinet window curtain door frame ball vase shards tree bush bench desk bag gift plate salt cake`. Arguments are in `studio/sets.js`. Dining table top y is .77.

## Inserts
- `snap` {at, sleeve, trim, bg:[c1,c2]}: finger snap
- `watch` {buzz, at}, `digital` {text or (t)=>text, buzz}, `clock` {from,to in hours}
- `phone` {name, msgs:[{text,me,t}]}
- `paper` {title, rows:[{text,right,bold,col,t}]}: bill, list, letter
- `diagram` {items, result, gap}: the rule card
- your own: `inserts:{name(g,W,H,t,shot){...}}`. Draw relative to W and H.

## Overlays (`over`)
`badge` {text,x,y,col}, `lines` {d}, `puff` {x,y,r,s}, `flash` {d,col}, `fade` {d,out}, `rewind` {d}, `eyelids` {d,close}. x and y run from 0 to 1.

## Your own set
```js
import {S,P,box,plane,mat,at,grp} from '/studio/sets.js';
sets:{ attic:()=>({ root:grp(...), sun:{dir:[.6,.6,.8], holes:[[1.2,1.4,-2.3,1.1,1.5]]} }) }
```
`holes` are sun patches: `[x,y,z where it lands, width, height]`. Outdoors, use `sun:{dir}`, `out:true` and `sky:[top,horizon]`.

## Effects
`pop snap whoosh thud crack crunch sparkle buzz rewind door ding heart step tick`

## When something looks wrong
| Seen | Cause |
|---|---|
| story failed to load | the message names the line. Usually a word that `W()` could not find |
| black or empty frame | the camera is outside the room or inside furniture |
| arm over the mouth | move `hL`/`hR` out by 6 to 10, or down |
| actor cut by a table | intended at the legs. If the face is cut, raise the camera |
| flat, dull room | no sun patch in frame. Turn the camera, or add a hole |
| you want one section only | `render.py PROJECT video --from 60 --to 75` |
| slow render | use `--size 1280x720` for tests, and lower `dof` shots (they cost two passes) |
