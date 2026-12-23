---
name: "paint-tale"
description: "Make a narrated 2D story video in a warm painted storybook look: rich period rooms and streets in golden light, round-faced people with dot eyes, big close-ups of the object the story is about, a yellow 'PLACE, YEAR' title at the top, bold white captions mid-frame and a slow push or pan on every shot. A second preset ('anime') gives expressive anime faces and small karaoke captions for 'your life as ...' stories. Free and local: Canvas 2D in headless Chromium, Phonon or Kokoro voice, whisper.cpp word timing, ffmpeg. 9:16 and 16:9 from the same piece. Use when the user asks for a painted 2D history or invention story, a 'how X started' Short, a storybook-style explainer, or this painted storybook style."
argument-hint: "[story or topic] [9:16 | 16:9] [storybook | anime]"
---

# paint-tale

You make 45-90 s story videos where every frame is a small 2D painting built in code: warm period rooms full of books,
tools and lamps, golden window light and rim light, people with big round heads and two dot eyes, giant close-ups of
the object the story turns on (a letter, a card, a coin, a tool), a yellow place-and-year title on establishing shots,
and white uppercase captions that change with the narration. The voice is the clock: each spoken line is a shot, and you
cut again inside a line on a word. Every shot moves (a slow eased push or pan).

Everything runs through `bin/paint-tale.mjs` in this skill folder. Call it `PT="node <this skill dir>/bin/paint-tale.mjs"`.
Pieces live in the user's project, e.g. `<project>/pieces/<name>/`. Read `references/look-breakdown.md` once: it lists
what the look is made of (pacing, shot mix, faces, light, title and caption placement).

## 0. Setup check
`$PT doctor` checks Node, ffmpeg, Playwright + Chromium, whisper-cli + model and the narrator, and prints the fix for
anything missing. No Phonon yet? `$PT voice --setup` installs it once (free, Python 3.9 or newer). The older Kokoro voices are
optional: set `KOKORO_PY` to a Python that has `kokoro-onnx` and `soundfile` if `python`
on PATH doesn't.

## 1. Script (facts first)
- 12-14 lines for a 45-60 s Short (about 2.8-3 words a second), one idea per line, short sentences.
- The storybook arc: a hook with a year and a small problem -> the person -> the idea -> making it -> the object in
  close-up -> money or a setback -> the turn -> the place today -> a last line that loops back into the first one
  ("All because ...").
- Check every claim against a primary source (the patent, the object in a museum, a diary, a letter, an official record)
  and two reliable secondary sources. Keep the list next to the piece (`sources.md`) and in the video description. When
  sources disagree, use the safer claim or cut it.
- Write digits in `text` (they show in the captions) and the spoken form in `say` when the narrator would misread them:
  `{ "id": "hook", "text": "In 1843, ...", "say": "In eighteen forty-three, ..." }`.
- A line id can't be `voice`. Put the script in `voice/script.json`: `{ "lead": 0.25, "tail": 1.2, "lines": [{ "id": "hook", "text": "...", "after": 0.2 }] }`.

## 2. Voice + timing
`$PT new <project>/pieces/<name>` copies the starter (`--from first-card` copies the full example). Edit the script, then
`$PT voice <piece> [--voice Juniper] [--speed 1.1]`.
- The narrator writes one take per line, `voice.mjs` joins them, `align.mjs` times every word with whisper.cpp, line by line.
- Read the `align: N/M words heard` line (aim for 90%+). Re-voice lines that read faster than ~3.5 words a second at
  speed 1.0: `--speed 1.0 --only id1,id2`. Reword anything misheard.
- **The narrator** is Phonon, a small voice model that runs on the CPU and reads English only. The default here is `Juniper` at speed 1.1: warm, for storybook stories. Others: `Miles` (drops low and comes back up: stories, twists, how things work), `Preston` (low, steady, clear: facts, numbers, news, documentary), `Sterling` (a showman: old newsreels, ads), `Micah` (bright and quick: light, funny videos). Pick one with `--voice`, or put `"voice": "Preston"` at the top of script.json; a line can have its own `"voice"` and `"speed"`. Phonon reads a year the way people say it (1849 is "eighteen forty-nine"); for a count, write 1,849 with the comma.
- **One line again:** `--only id1` keeps the voice of the lines around it, and `--seed 2` gives another reading. Put `"seed": 2` on that line in script.json to keep that reading when the whole script is read again.
- **Kokoro** still reads when a script or `--voice` names a Kokoro voice (`am_michael`, `af_heart`, `bm_george` ...), with `--engine kokoro`, when a line isn't in English (Kokoro then reads it with English sounds), and when Phonon isn't installed.

## 3. Scenes
Write `story.js` in the piece folder: `const { scenes, split, core, PROPS } = TALE;` then one
`scenes.<line id> = (S) => { ... }` per line. Cut inside a line with `split(lineId, word, n, newKey)` and add
`scenes[newKey]`. Aim for a new shot every 2-3 s. Read `examples/first-card/story.js` first: 22 shots with a study, a
street, a painter's studio, a print shop, a shop, a parlour, a modern living room and seven prop close-ups.

World units are centimetres, y points down, and a set's floor line is y = 0, so a standing 176 cm person has feet at
y = 0 and the top of the head near y = -176. Everything in a shot is placed as the camera sees it at the start of the shot.

Every shot needs:
1. **A look:** `S.look(name)`: storybook looks `sunlit` (golden window light, the default), `candle` (evening, lamp lit),
   `wintergold` (snowy street, low warm sun), `cozy` (modern evening indoors), `today` (bright modern day), plus the
   toon-pov looks `day, morning, golden, dusk, night, lamp, storm, indoor`. `S.look('wintergold', { sky: [top, bottom] })`
   overrides parts of a look.
2. **A set:** `const A = S.set('room', {...})` or `S.set('street', {...})` (below), or paint your own background with
   `S.draw((ctx, t, k) => {...}, { depth })`. For prop close-ups draw a surface (a desk top with
   `core.TEXTURES.wood(ctx, shape, { amt, scale })`) at depth 0.99 and put the props on it.
3. **A subject that acts:** a person doing something with their hands (holding the object at chest height reads best),
   or a big prop close-up (`S.prop(name, {...})`) that changes during the shot (a coin drops, letters land on a pile,
   colour fills a card).
4. **A moving camera:** people: `S.cam.frame(actor or [actors and boxes], { shot: 'mcu', move: 'in', amt: 0.1 })`;
   props: `S.cam.push({ x, y, from, to })` (h = world height in view; close-ups 8-40 cm) or
   `S.cam.move({ from: {x, y, h}, to: {...} })` for a pan. Every shot moves 6-15%.
5. **The place title** on establishing shots only: `S.title('LONDON, 1843')`, `S.title('BRITAIN, TODAY')`, and a
   question hook on the first shot or two: `S.title('WHY SEND CARDS?', { icon: 'holly' })`.
6. **Both formats:** the same h shows ~0.56 h of width in 9:16 and ~1.78 h in 16:9. `S.cam.frame` works this out per
   format; for hand-set cameras keep the subject inside the narrow 9:16 view and let the set fill the wide one
   (`S.wide` is true in 16:9).
7. **Declared subjects for prop close-ups:** `S.subject([x0, y0, x1, y1] or a prop handle, { name, crop })` tells the check
   what must stay in frame and centred (people are checked automatically).

## Framing (`S.cam.frame`, `S.view`)
- `shot`: `xcu`, `cu` (head and shoulders), `mcu` (chest up: the storybook default for one person), `ms` (waist up: two
  people), sized on the first actor's head; `fs` and `ws` fit everything listed. `at` sets the eye line (default 0.29-0.42
  of the frame, above the captions at 0.715).
- Heads, raised or working hands and held props stay inside the safe area (9:16: x 0.06-0.94, 0.06-0.86 in the lower
  half where the Shorts buttons are, y 0.06-0.80; 16:9: 0.05-0.95 / 0.06-0.80); the camera pulls back if they don't fit.
- `move`: `in` (default), `out`, `left`, `right`, `none`; `amt` = how much (0.07); `dx`, `dy` nudge the view.
- The storybook look puts dense things right behind the subject: a bookcase behind a desk, shelves behind a counter,
  a fireplace behind a sofa. Big empty walls look cheap.

## People (`engine/kit/char.js`)
`const p = S.char({ ... })` draws a person with feet at (x, y). The preset decides the face: `storybook` = a big round
head (`headScale` 1.22), two dot eyes set a little low, no nose or mouth unless an expression needs one (shock and
surprise: a small round mouth; smile and laugh: a smile line; anger and worry: short brows); `anime` = full eyes, brows
and mouths. Override per person with `face: 'dots' | 'full'`, `dotY`, `dotGap`.
- Placement: `x, y, scale, depth, blur, flip, seed` (reuse the seed to keep a person the same across shots).
- Look: `body` slim | average | heavy | muscular, `height`, `headScale`, `fem: true`; `skin` (a name or a colour),
  `hair` `mop` (the storybook fringe) | short | messy | curly | sidepart | bald | buzz | long | bun, `hairColor`;
  `beard` none | stubble | full | mustache | chin | goatee | merchant; `jaw`.
- Clothes: `outfit` `gent1840` (tweed frock coat, check waistcoat, cravat), `tweedsuit` (tweed suit, red tie),
  `waistcoat`, `painter`, `printer1840` (apron), `lady1840`, `sweater` (modern), and the toon-pov outfits farmer1840 |
  farmerVest | miner1849 | merchant1840 | hoodie | tee | shirt | apron | dress | blouse. `colors: { coat, vest, shirt,
  pants, tie }` overrides colours; `coatTex`, `vestTex`, `shirtTex`, `pantsTex` (tweed | check | herringbone | knit)
  set fabric textures. `hat` brim | top | cap.
- Start state: `expr, pose, poseOpts, stance` (stand | sit | crouch), `turn` (0 front .. 1 profile; 0.3-0.5 reads best),
  `gaze: [gx, gy]`, `tilt`, `nod`.
- Methods (`at` = seconds or a spoken word): `expr(name, at, blend)` (neutral, smile, grin, sad, worried, tired, shock,
  surprised, awe, hope, determined, angry, laugh ...), `pose(name, at, blend, opts)` (down, hips, crossed, shrug, point,
  wave, reach, hold-both `{ w, y }`, hold-one `{ dx, y }`, facepalm, cheer, think, write, carry, table `{ top }`),
  `stance`, `look(gx, gy, at)`, `turn`, `head({ tilt, nod }, at)`, `move({ to: [x, y], t0, t1, ease })`.
- Sitting at a desk: `stance: 'sit'` with `pose: 'table', poseOpts: { top: A.desk.top }` (hands on the desk) or
  `pose: 'hold-both'` (holding a letter or a card up) plus `armsDepth: 1.004` so the arms draw over the desk.
- Props in hands: `p.hold(draw, { hand: 'R' | 'L' | 'both', grip: 'wrap' | 'pinch' | 'hook' | 'rest', anchor, anchors,
  angle, name })`. `anchor` is the point of your drawing that sits in the grip (the edge of a sheet, never its middle);
  two-hand props give `anchors: [[xL, yL], [xR, yR]]`. Example:
  `p.hold((c) => PROPS.card1843(c, { w: 13 }), { hand: 'both', grip: 'pinch', anchors: [[-6.3, 0], [6.3, 0]] })`.
- Crowds: `S.char({ kind: 'crowd', n, x0, x1, y, spread, far, seed, actions: ['walk', 'stand', 'carry'] })`.

## Sets (`engine/kit/tale.js`)
- `room`: a rich period interior. `wall: { kind: 'paper' | 'panel' | 'brick' | 'plaster', color, accent }`, `dado`,
  `window: { x, w, h, top, cols, rows, curtains, shafts }` (snowy rooftops outside, sun shafts and dust inside),
  `bookcases: [{ x, w, h, rows }]`, `fireplace: { x, w, color }` (live fire, a mirror or picture above; `mirror: false`),
  `frames: [{ x, y, w, h, portrait }]`, `shelves: [{ x, w, y, kind: 'books' | 'paper' | 'jars' }]`, `clock: { x, y }`,
  `desk: { x, y, w }` or `counter: { x, y, w }` (in front of the subject plane), `lamp: { x, lit }`, `rug`, `beams`,
  `extra(ctx, t)` (static drawing on the back wall), `live(ctx, t)`, `onDesk(ctx, t, top)`, `dark`, `lightR`, `dof`.
  Returns `{ desk: { x, y, top }, counter: { top }, window, fire, mantel, lamp }`.
- `street`: a snowy period street: brick and stone houses with lit windows, shop fronts with bow windows and painted
  signs (`shops: ['STATIONER', 'PRINTS']`), gas lamps (`lamps: [x, ...]`), cobbles under snow, far rooftops and
  chimneys, small walking figures (`crowd: n`), falling snow (`snow: 0..1`). People walk on the pavement at y 20-35.
- The toon-pov sets still work: cabin, river, sea, camp, store, studio, kitchen, bedroom.

## Props
Real size in cm, origin at the bottom centre: `S.prop(name, { x, y, scale, rot, depth, ...options })`, or
`PROPS.name(ctx, o, t, S)` inside your own drawings and held props.
- Storybook (`engine/kit/taleprops.js`): `letter` (folded, wax seal, a red stamp, an address in script), `letterOpen`
  (`lines`), `letterpile` (`n`, `w`, `grow` 0..1), `quill`, `inkwell`, `diary` (`date`, `lines` in handwriting),
  `card1843` (a period greeting card; `colour` 0..1 fades the hand colouring in; origin = card centre), `cardstack`,
  `coin` (`kind: 'shilling' | 'penny'`, origin = centre), `easel` (`sketch` 0..1), `press` (a hand press, `turn`),
  `pillarbox`, `xmastree`, `sofa`, `mantelcards`, `wineglass`, `brush`.
- toon-pov props: table, chair, stool, oillamp, candle, newspaper, map, crate, barrel, sack, scale, coins, bucket, mug,
  notebook, laptop, phone, window, door, plant and more.

Textures for your own shapes: `paint(ctx, shape, { fill, tex: 'tweed' | 'check' | 'herringbone' | 'knit' | 'wood' |
'paper' | 'plaster' | 'canvas' | 'brush', texAmt, texScale })`. Helpers in tale.js: `sp` (the storybook finish with a dark
warm outline), `wallpaper`, `panelling`, `bricks`, `bookcase`, `books`, `framedPicture`, `bigWindow`.

Effects: `S.fx(name, {...})`: light (a lamp pool), shafts (god rays), dust, snow, rain, glints, smoke, steam, embers,
flare, flash, bokeh. Timing helpers: `core.span(t, t0, t1, 'out3')`, `core.lerp`, `core.EASE`. Animate props by changing
their handle in `S.every((t, k) => { h.y = ...; h.rot = ...; h.hidden = ...; })`.

## Presets (piece.json)
- `"preset": "storybook"` (default): dot-eyed people, thick warm outlines (`STYLE.ink` 1.3), uppercase white Poppins
  captions at 0.715 of the height that change chunk by chunk, yellow Poppins titles at 0.135, a contrast and colour grade.
- `"preset": "anime"`: expressive faces, thinner lines, sentence-case captions at 0.70 where each word turns from grey
  to white as it is spoken, no titles by default. Add `wall: { weathered: true }` to rooms for peeling plaster and damp
  stains. Second-person scripts ("You buy ...") suit it.
- Fine-tune with `"captions": { "size", "y", "uppercase", "reveal": "chunk" | "karaoke" | "pop" }`, `"title": { "size",
  "y", "color" }`, `"post": { "contrast", "saturate" }`, `"style": { "ink", "charInk", "headScale", "face" }`.
- Music: `"music": { "mood": "storybook", "seed", "key", "bpm", "bells": true }` writes an original, seeded music-box tune
  in code (sleigh-bell shimmer for winter stories); `"musicDb": -17` sets it under the voice. `"music": false` = voice only.

## 4. Check, then export
- `$PT still <piece> shots sheet.png --scale 0.25 --cols 8` renders every shot (60% in). Also look at late frames and at
  full size (`--scale 0.5` with a few times). Add `--format 16:9` for the wide cut.
- `$PT check <piece>` (and `--format 16:9`) must say `text: PASS`, `layout: PASS` and `deterministic: true`. Text:
  captions, titles and callouts inside the Shorts safe zone and not overlapping. Layout: heads, raised hands and held props
  in frame and inside the safe area, props in the hands, people and declared subjects centred.
- `$PT export <piece> out.mp4 [--format 16:9] [--workers 3]` renders 1080x1920 (or 1920x1080) at 30 fps, H.264 + AAC
  at about -14 LUFS, writes `out.srt` from the word times, and deletes the frame cache. About 55 ms a frame on a laptop
  iGPU: a 55 s Short takes about 2 minutes.
- You can't hear the mix. Run whisper on the final MP4, say so, and ask the user to listen once.

## 5. Deliver
Give the MP4 and SRT paths, the shot sheet, the check results, the weakest shot, and the source list. Never post
anywhere without the user's go-ahead.

## Gotchas
- Deterministic only: `core.RNG(...keys)`, `core.noise1` and the shot time `t`; never `Math.random()` or the clock.
- Sets paint their still parts once per shot, so `extra(ctx)` must not animate; use `live` or `onDesk` for moving things.
- A person in front of a desk or counter needs `depth: 1.002`; one sitting behind it uses `armsDepth: 1.004`.
- `paint()` fills are opaque: for an outline only, stroke the shape yourself.
- Keep text on props inside the 9:16 width in close-ups, or let the captions carry the words.
- The look is generic and drawn from scratch: never copy a channel's characters, logos, fonts or frames.
