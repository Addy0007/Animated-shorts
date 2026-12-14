# Animated Shorts

Cartoon story shorts (30-60 s, 9:16) for YouTube Shorts and Instagram Reels: flat 2D characters in a colourful 3D
world, rendered with three.js inside Remotion, with synthesized music + sound effects and word-by-word captions.

## Folders
| Folder | What | Changes |
|---|---|---|
| `src/engine/` | renderer, camera moves, captions, shading, colour grade | rarely |
| `src/library/` | characters, animals, icons, sets, sounds ([catalogue](src/library/LIBRARY.md)) | grows with every video |
| `videos/<date>_<slug>/` | one folder per video: script, voice, scene, audio | per video |
| `tools/` | one-command pipeline | rarely |
| `STORIES.md` | every story made + idea backlog | per video |

Finished videos go to `~/Desktop/Work/Vids/<YYYY-MM>/<date>_<slug>/` (video, thumbnail, upload text); temporary
frames and bundles are deleted automatically.

## Daily use
```bash
npm run new -- great-molasses-flood "The Deadly Wave of Syrup" history
npm run voice -- great-molasses-flood      # after writing voice/script.txt
npm run still -- great-molasses-flood 60,400
npm run draft -- great-molasses-flood      # quick low-res check
npm run render -- great-molasses-flood     # final -> ~/Desktop/Work/Vids
npm run posted -- great-molasses-flood     # after uploading: frees the extras
```

## Setup (Mac)
`npm install` · `brew install ffmpeg whisper-cpp` · whisper model in `models/ggml-base.en.bin` ·
`python3 -m venv .venv && .venv/bin/pip install numpy scipy pillow`
