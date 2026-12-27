# paint-tale

Make warm, painted 2D story videos in code: period rooms and snowy streets in golden light, round-faced people with dot eyes, big close-ups of the object the story is about, a yellow place-and-year title at the top and bold white captions in the middle of the frame. It is a Claude Code skill: give Claude a real story, it checks the facts, writes the script, voices it, builds every shot in code and exports the MP4.

Free and local. Frames are drawn with Canvas 2D in headless Chromium, the voice is Phonon (or Kokoro), word timing comes from whisper.cpp and ffmpeg encodes the result. No API keys, no image models, no stock art. One piece renders both a 9:16 Short and a 16:9 video.

Demo: [docs/demo.mp4](docs/demo.mp4), a 55 second Short made from `examples/first-card` (how the first Christmas card came about in London in 1843).

Demo Short: [Why We Send Christmas Cards: London, 1843](https://youtube.com/shorts/gYvHpDtEquk) (public from December 10, 2026).

Write-up: https://haiderfarooq.dev/blog/paint-tale-painted-storybook-videos-in-code

![Frames from the demo](docs/demo-frames.jpg)

## What's in it

- **Storybook people**: big round heads with two dot eyes, a chunky painted fringe, sturdy bodies and big hands. Faces stay simple; a small round mouth or short brows appear only for shock, laughter, anger or worry. Period outfits with tweed, check and herringbone fabric: frock coats, waistcoats, red ties, aprons, dresses, a modern sweater.
- **Rich period sets**: a room builder (wallpaper, panelling, brick or plaster walls, a tall window with snowy rooftops outside and sun shafts inside, bookcases full of books, a fireplace with a live fire, framed paintings, shelves, a clock, a desk or a shop counter, rugs, ceiling beams) and a snowy street (brick and stone houses with lit windows, shop fronts with painted signs, gas lamps, cobbles under snow, walking figures).
- **Props for close-ups**: letters with wax seals and stamps, a pile of letters that grows, a quill, an inkwell, a diary in handwriting, an 1843-style greeting card whose hand colouring can fade in, coins, an easel, a hand press, a pillar box, a Christmas tree and more. People hold props in their hands with a grip system.
- **Paint made in code**: layered gradients, wood, tweed, brick, plaster and paper textures, brush mottling, warm dark outlines, cel shading with soft edges, rim light, sun shafts and dust, a warm contrast grade, paper grain and parallax layers for the slow push and pan on every shot.
- **Titles and captions**: a yellow "PLACE, YEAR" title on establishing shots, bold white uppercase captions at the same height in every shot, and an SRT file from the word timings.
- **Two presets**: `storybook` (the look above) and `anime` (expressive faces, thinner lines, small sentence-case captions where each word lights up as it is spoken).
- **Music made in code**: an original, seeded music-box tune with a soft pad and plucked bass, optional sleigh bells, mixed under the voice at about -14 LUFS.
- **A check step** that fails captions or titles outside the Shorts safe zone, heads or held props leaving the frame, props floating off a hand, people off-centre, and frames that don't render the same twice.

## Install

```bash
git clone https://github.com/haiderfarooq3/paint-tale ~/.claude/skills/paint-tale
cd ~/.claude/skills/paint-tale
npm install
npx playwright install chromium
node bin/paint-tale.mjs voice --setup
node bin/paint-tale.mjs doctor
```

`doctor` checks Node 18+, ffmpeg, Playwright + Chromium, whisper.cpp (`whisper-cli` and `ggml-base.en.bin` in `~/.cache/whisper/`) and the narrator, Phonon, which `voice --setup` installs once (free, about 100 MB with its model; it needs Python 3.9 or newer). It prints the fix for anything missing. The older Kokoro voices are optional: `pip install kokoro-onnx soundfile`, plus `kokoro-v1.0.onnx` and `voices-v1.0.bin` in `~/.cache/kokoro/models` and `~/.cache/kokoro/voices`.

## Use it

Ask Claude Code for a story ("make a 60 second paint-tale Short about how the paper bag machine was invented"), or run the steps yourself:

```bash
PT="node ~/.claude/skills/paint-tale/bin/paint-tale.mjs"
$PT new pieces/my-story                  # or: --from first-card for the full example
# edit pieces/my-story/voice/script.json, then:
$PT voice pieces/my-story                 # Phonon voice + whisper.cpp word times
# write pieces/my-story/story.js (one scene per voice line), then:
$PT still pieces/my-story shots sheet.png --scale 0.25 --cols 8
$PT check pieces/my-story
$PT export pieces/my-story my-story.mp4                  # 1080x1920
$PT export pieces/my-story my-story-wide.mp4 --format 16:9
```

`SKILL.md` has the full scene API (people, outfits, sets, props, textures, camera moves, titles, captions, presets) and `references/look-breakdown.md` explains what the look is made of.

## The voice

The narrator is [Phonon](https://huggingface.co/gradium/phonon-31m-en), a small open voice model that runs on your own CPU. It reads English only. The model and its voices are Apache 2.0, so you can use them in paid work too.

- `Miles`: drops low and comes back up. For stories, twists, how things work
- `Preston`: low, steady, clear. For facts, numbers, news, documentary
- `Juniper` (the default here): a warm woman's voice. For gentle and personal stories
- `Sterling`: a showman. For old newsreels, ads
- `Micah`: bright and quick. For light, funny videos

Pick one with `--voice Preston`, or put `"voice": "Preston"` at the top of `voice/script.json`. The older Kokoro voices still work: name one (`--voice am_michael`) or add `--engine kokoro`. A script that already names a Kokoro voice keeps it. A line that isn't in English goes to Kokoro too, which reads it with English sounds.

## Windows notes

- Tested on a Windows 11 laptop (Intel Iris Xe, Node 26, Chromium from Playwright) from PowerShell. Frames render on the GPU through ANGLE (Direct3D 11): about 55 ms a frame with 3 workers, so a 55 second Short exports in about 2 minutes.
- Put `whisper-cli.exe` (from a whisper.cpp release) and `ggml-base.en.bin` in `%USERPROFILE%\.cache\whisper\`, or set `WHISPER_CLI` and `WHISPER_MODEL`.
- Set `KOKORO_PY` (only for the Kokoro voices) to a Python that has `kokoro-onnx` and `soundfile` if `python` on your PATH doesn't: `$env:KOKORO_PY = "C:/path/to/python.exe"`.
- macOS and Linux should work the same way (same Node, Chromium and ffmpeg), but this release was only tested on Windows.

## How close it gets

The look comes from studying painted storybook Shorts frame by frame: pacing, shot mix, faces, light, title and caption placement (notes in `references/look-breakdown.md`). Those videos look like generated paintings with endless detail. paint-tale draws every shape in code, so rooms are simpler, faces are simpler and hands are stylised. It gets closest on prop close-ups, warm light, and the title and caption layout.

## Credits

MIT licensed. Built on the engine of [toon-pov](https://github.com/haiderfarooq3/toon-pov) (MIT). Fonts: Poppins, IM Fell English and Pinyon Script, all under the SIL Open Font License (licence files in `engine/fonts`). See `NOTICE.md` for the open source tools it uses. The example's facts and sources are in `examples/first-card/sources.md`. Everything you see is drawn in code: no characters, logos, fonts, artwork or footage from anyone else.

Want one made for your product or channel instead? [Pick a style and say what it's for](https://haiderfarooq.dev/content?style=paint-tale#start). Or ask for [a style of your own](https://haiderfarooq.dev/content?style=own#start), as finished videos or as a skill like this one.
