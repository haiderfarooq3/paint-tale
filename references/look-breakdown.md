# paint-tale: what the look is made of

Notes from studying two short vertical story videos frame by frame (scene cuts found with ffmpeg's scene filter,
stills pulled at every cut and mid-shot, the narration transcribed with whisper.cpp, the audio checked with ebur128,
an RMS trace and a spectrogram). Only the look and the pacing were studied. No frames, characters, text or audio
from those videos are used anywhere in this skill.

## Preset `storybook` (the main look)

### Pacing
- 1080x1920, 24 fps, 30.3 s, 13 shots: cuts at 1.25, 3.46, 5.42, 6.83, 7.0, 10.25, 12.04, 15.21, 17.54, 20.58,
  23.46 and 26.29 s. Average shot 2.3 s, shortest ~1.3 s (a fast push into a close-up), longest ~3.2 s.
- Narration: one lively male voice, 85 words in 30 s = 2.8 words a second, short sentences, no pauses longer than
  ~0.3 s. The story is a loop: the last line ("all because...") runs straight back into the first.
- Arc: hook with a date and a small accident -> the fix -> building it -> money -> a big offer and a refusal -> the
  place today -> loop line.

### Shots
- Every shot moves: a slow eased push in, or a pan left/right. About 8-15% of the frame over 2-3 s. Close-ups push
  faster (a whip into the object once).
- Mix per minute: ~40% medium shots of one person doing something with their hands (waist or chest up, the person
  fills 70-90% of the frame width), ~35% big prop close-ups that fill the frame (a tool, a hand holding wood, the
  object the story is about at 3-4x life size), ~25% wide establishing shots of a place (street, workshop, office,
  a school today).
- Faces sit in the upper half (eye line around 0.30-0.38 of the height) so the captions at ~0.72 never cover them.
- One object morphs or swaps between two close-ups to show the invention (old version -> new version).

### Characters
- Big rounded heads (about 1/5 of the standing height, wide, soft square jaw), smooth warm skin with a soft
  gradient, NO mouth or nose in most shots, two small black oval dot eyes set a little below the middle of the face.
  Ears show. Chunky painted hair in 3-4 tones (brown with warm highlights, black, grey) that covers the brows.
- Bodies in normal proportions, clothes with real detail: tweed and check fabric, lapels, waistcoat buttons, a red
  tie, rolled sleeves, a hat brim. Big readable hands with clean outlines and nail shapes.
- Expression comes from head tilt, body pose and what the hands do, not from the face.

### Paint
- Thick, even, dark warm-brown outlines (not black) on everything, including background objects.
- Cel shading with soft edges, rich textures on every big surface: wood grain, brick, cobbles, fabric weave,
  painted walls. Backgrounds are dense with period objects (shelves of tools, belts and pulleys, bookcases, lamps,
  crates, crowds) but a little softer and lower in contrast than the subject.
- Light: golden late-afternoon sun from a window or low in the sky, visible light shafts, warm rim light on edges,
  bright warm highlights on metal. Overall grade pushes orange/amber; shadows go warm brown, not grey.
- Palette: amber, tan, rust, olive green, warm cream; one strong accent (a red tie, a red flag) per shot.

### Text
- Place title: yellow (#ffe11d), uppercase, heavy geometric sans, dark outline and a soft drop shadow, centred at
  ~0.14 of the height. Format "PLACE, YEAR" (or "PLACE, TODAY"). Only on establishing shots; a question hook title
  ("WHY A ...?") sits in the same spot on the first shot or two.
- Captions: white, uppercase, bold geometric sans (~6% of the width), thin dark outline + soft shadow, centred at
  ~0.715 of the height. 1-4 words per chunk; the chunk appears whole on its first word (no per-word pop), with one
  empty frame between chunks.

### Sound
- A quiet, sparse plucked/music-box melody runs under the whole video (15-20 dB below the voice), plus a soft low
  bed. No silences anywhere. Loudness -14.1 LUFS, very compressed (LRA 1.8 LU).

## Preset `anime` (second look)

- 1080x1920, 30 fps, 136.7 s, 36 shots: a new shot every 3.8 s on average (2-7 s).
- Second-person story ("You buy ...", "You frame the receipt"), calm male narrator, ~2.8 words a second.
- Painted anime-style people: expressive eyes with highlights, brows and mouths that act; lived-in, weathered
  interiors (peeling plaster, damp stains, old trophies, papers everywhere), muted warm palette with one team colour.
- Captions: smaller (~4.4% of the width), sentence case, bold sans with a dark outline, centred at ~0.70 of the
  height; a 2-4 word window where words already spoken are white and the next words are pale grey (karaoke).
- No place titles.

## How paint-tale gets close in code (and where it can't)
- Layers of gradients + procedural textures (wood, brick, cobbles, wallpaper, tweed, paper) + seeded brush strokes,
  an ink outline pass, cel shading with soft edges, rim light, bloom, light shafts, dust, a warm grade, paper grain
  and a vignette. Parallax layers give the slow push/pan depth.
- The references look like generated paintings with endless detail. paint-tale draws everything from shapes, so
  backgrounds are simpler and cleaner, faces are simpler, and hands are stylised. Close-ups of objects come closest.
