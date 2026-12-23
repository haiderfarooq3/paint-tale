# Notices

paint-tale is MIT licensed (see LICENSE). Its engine comes from toon-pov (MIT, Haider Farooq), which grew out of cel-story and paper-reel (MIT, Haider Farooq). It uses, but does not include, these open source projects:

- Playwright (Apache-2.0), installed by `npm install`, drives headless Chromium. Every frame is drawn with the browser's Canvas 2D API.
- Phonon, installed separately, for the voice: the `phonon-31m-en` model and its voices by Gradium (Apache-2.0, https://huggingface.co/gradium/phonon-31m-en and https://huggingface.co/gradium/phonon-voices) and the `ptts` package that runs them (MIT or Apache-2.0, https://github.com/gradium-ai/xn-ptts). Only this English 31m model: Gradium's other sizes are CC BY-NC.
- Kokoro (kokoro-onnx, MIT; Kokoro-82M weights, Apache-2.0), installed separately, optional, for the older voices and lines that aren't in English.
- whisper.cpp (MIT), installed separately, for word timing.
- ffmpeg (LGPL/GPL builds), installed separately, for encoding.

Bundled fonts, all under the SIL Open Font License 1.1 (https://openfontlicense.org), with their licence files next to them in `engine/fonts/`:

- `Poppins-Bold.ttf`, `Poppins-ExtraBold.ttf`: Poppins, Copyright 2020 The Poppins Project Authors (https://github.com/itfoundry/Poppins). Licence: `OFL-Poppins.txt`.
- `IMFellEnglish-Regular.ttf`: IM Fell English, Copyright (c) 2010 Igino Marini. Licence: `OFL-IMFellEnglish.txt`.
- `PinyonScript-Regular.ttf`: Pinyon Script, Copyright 2024 The Pinyon Project Authors (https://github.com/SorkinType/Pinyon). Licence: `OFL-PinyonScript.txt`.

`tools/voice.mjs` was adapted from the MIT-licensed animate skill by cth9191 (https://github.com/cth9191/animate), Copyright (c) 2026 cth9191.

No footage, images, characters, fonts or music from anyone else are used: every frame is drawn in code and the music is synthesized at render time. The example story's facts come from the sources listed in `examples/first-card/sources.md`.