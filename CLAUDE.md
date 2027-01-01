# Animated Shorts — guide for Claude

Vertical cartoon shorts for YouTube Shorts + Instagram Reels: flat 2D characters in a colourful 3D toon world
(three.js inside Remotion). Repo: https://github.com/Addy0007/Animated-shorts (branch `main`).
Read this file instead of exploring the code. Only open engine files when a change truly needs it.

## The bar (user decision, 2026-12-27)
The ten videos up to 2026-12-26 stay as they are: do not re-render or fix them. **Every video from now on is made in the rich style:**
- `cast: "rich"`, real shadows, a mood per scene, `travel()` cameras (user approved 2027-01-01), sound with 2-4 music drops. `npm run new` sets all of this up: keep it on.
- **The model for every new video (user approved, 2027-01-01): `videos/2027-01-01_eleven-days-awake/`** (see the top of the skill). Copy its structure and style, not its story, sets or tune; real videos run 30-45 s, it is a 24 s test.
- **Also learn from:** the template, `look-lab`, `motion-lab`; for pacing, sun-vanished and santa-hotline. Never copy the pacing, sets or mixes of
  the other eight: first cut after 3.3-8 s, bare walls, flat music.
- Before a final render: `npm run wobble`, `npm run pace`, `npm run frame` and the mix report have no unexplained LOOK line (`npm run render` prints pace and frame again).
- `src/library/characters/rich.local.ts` draws the rich cast. It is private and git-ignored: never commit, paste or upload it. If it is missing the
  cast falls back to classic with a warning: stop and tell the user, do not render.

## Rules (from the user)
- Format: 9:16, 1080x1920 @ 30 fps; final export 1440x2560. **Target 30-45 s, hard max 60 s. If the story needs more, split it into Part 1 / Part 2 (each 30-45 s, Part 1 ends on a cliffhanger, Part 2 opens with a one-line recap); never push the voice past the default speed to fit (faster narration = fewer pauses, skill section 1).**
- English only. Burned-in word-by-word captions: yes (engine/Captions.tsx), 72 px (58 got lost on busy sets; user approved +25% on 2026-12-26) and low (CAPTION_Y 1400).
- Niches: what-if, history, educational, science, psychology. Jokes are researched, real facts. Story, characters and
  voice are always our own; never copy or name the style-reference channel (../cartoon-3d-short/references).
- **Check `STORIES.md` before picking a topic**: never make a story twice. Add ideas to its backlog.
- **Reuse before you build**: check `src/library/LIBRARY.md`. Anything new that could be reused goes into the library
  (and LIBRARY.md + LibrarySheet.tsx), not into the video folder.
- **Do not refactor the engine for a single video.** Per-video work lives in `videos/<folder>/`. Change `src/engine/`
  only for a real bug or a feature every video gets, and re-check the emu-war stills afterwards.
- "Just do it" once the script is approved. Save (commit) after every step; push to GitHub when a video is done.
- Account/channel: **toonout.shorts** (Instagram + YouTube); profile pictures in ~/Desktop/Work/Vids/branding/. No on-video branding unless asked. Voice: clear and brisk (the user found the old 0.9 speed too slow, 2026-12-25). Kokoro (tools/voice/kokoro_tts.py): `npm run voice -- <slug> adam` for most videos (speed 1.0), `nicole` for whisper/spooky ones (speed 1.15); pauses are built in (0.15 s between sentences, 0.25 s between script lines, so start a new line only at a real beat), and the dead air Kokoro adds is trimmed. Delete voice/voice.wav before re-voicing. Karen -r 160 is only a fallback. The user will upgrade audio later.

**How a short must look and move: `.claude/skills/toonout-short/SKILL.md` (the `toonout-short` skill). Read it before writing a shot list, animating or reviewing.**

## Layout
```
STORIES.md              every story made + idea backlog (status updated by the tools)
src/engine/             FIXED: Renderer.tsx (3D picture + post chain), Captions.tsx, camera.ts (cuts, glides, pushK,
                        dolly/zoom, kicks, DOF), timeline.ts (shots, crossfades), perform.ts (acting beats, springs, lip sync), transitions.ts (whip / into / drop + motion blur),
                        atmos.ts (real shadows, sun, mood, weather per shot: opt-in with SceneDef.atmosOf),
                        stagehand.ts (puts a stage on screen), cards.ts (2D characters as lit cards),
                        build.ts (geometry, houses, trees), look/ (shading, lights, painted textures), post/ (ink, lens
                        blur, colour grade), format.ts (size, fps, safe zone, caption line), video.ts (VideoDef)
src/library/            GROWS: characters/ (people.ts outfits + poses, animals.ts), environments/, sounds/, LIBRARY.md
src/Root.tsx            registers every video automatically (videos/registry.ts is generated: never edit it)
videos/_template/       copied by `npm run new`
videos/_lab/            motion lab: reference scene + engine regression test (`motion-lab`, drafts only, never posted);
                        look.ts = `look-lab`: shadows, moods, weather, blast, calm camera
videos/<YYYY-MM-DD>_<slug>/
  index.ts              VideoDef: slug, title, captions (emphasis words), cover frame, QA hints
  script.md             facts + sources + script      upload.md   title / description / hashtags
  notes.md              build log                     voice/      script.txt, voice.wav, words.json
  scene/                story.ts (shots, cameras, DOF), world.ts (the set), cast.ts (who is where per frame), index.ts
  audio/                mix.py (tune, effects, drops, lifts) -> mix.wav + stems
tools/                  short.mjs (pipeline), registry.mjs, voice/, audio/, short_qa.py, stills.mjs
.work/                  ALL scratch (bundles, frames, drafts, stills). Deleted by the pipeline; never keep files here
~/Desktop/Work/Vids/<YYYY-MM>/<folder>/   delivered: <folder>.mp4, thumbnail.jpg, upload.txt, extras/ (until posted)
```

## Commands (from my-shorts/)
| Step | Command |
|---|---|
| New video folder + STORIES row | `npm run new -- <slug> "<Title>" <category>` |
| Voice → word timings | write `voice/script.txt`, then `npm run voice -- <slug>` (uses an existing voice.wav, else macOS say) |
| Soundtrack | `npm run mix -- <slug>` (runs the video's audio/mix.py) |
| Rhythm check (instant) | `npm run pace -- <slug>` |
| Framing check (instant): cut heads, faces behind captions, early camera moves | `npm run frame -- <slug>` |
| Wobble check (instant): do people sway or jiggle? Blocks the final render | `npm run wobble -- <slug>` |
| Test stills (with captions) | `npm run still -- <slug> 60,300,900 [scale]` → `.work/stills/<slug>/` |
| Draft 540x960 with audio + QA (dark shot, loudness range) | `npm run draft -- <slug>` → `.work/drafts/`; fix its LOOK lines before the final |
| Final + deliver + clean | `npm run render -- <slug>` (QA runs; scratch is deleted afterwards) |
| Fix captions only | `npm run recaption -- <slug>` (no 3D re-render) |
| After posting | `npm run posted -- <slug> [yt\|ig\|both]` (fills STORIES.md, deletes extras/) |
| Videos on the phone (same Wi-Fi) | `npm run phone` → open the printed http://<mac-ip>:8765 (tools/phone_server.py) |
| Upload to YouTube: **NOT USED since 2026-12-26, the user uploads by hand** (API uploads got ~0 views) | `npm run yt -- <slug> [--public\|--private\|--at 2026-12-21T18:00]` (tools/yt_upload.py; secrets in ~/.config/toonout/, never in git; `--login` once, `--check`). Then `npm run yt -- <slug> --comment` posts upload.txt's pinned-comment text (own token, yt_token_comment.json; the API cannot pin: pin it in the YouTube app) |
| Studio / typecheck / clean | `npm run studio` · `npm run typecheck` · `npm run clean` |

## Making a video (pipeline)
1. **Topic**: one surprising true story (or what-if / science idea) that is visual, with an everyday analogy.
   Facts with sources at the top of script.md; mark anything unverified.
2. **Script** ~3.1-3.5 words/s with pauses (185-210 a minute; user decision 2027-01-01, replaces 2.8), so **~95-155 words for 30-45 s**. Get there with fewer pauses, not a faster voice (skill, section 1). Over ~155 words means two parts. Beats: hook (absurd fact, first 2 s) → setting → escalation (3-4 beats) →
   snap → a deadpan contrast or punchline (vary the form every video: "Luckily… / Unluckily…" is only one option, and
   should be rare; check the last few scripts so no wording repeats) → one idea via an analogy → consequence → callback twist that loops to the
   start. Never narrate what the viewer already sees. **Grade the opening first** (skill, section 1: action, face, doubt, new device, mute test). Get the user's approval.
3. **Voice** → `words.json`. Everything is timed to it (frame = word onset × 30; reactions land 0-3 f before the word).
4. **Picture**: `scene/story.ts` shots + cameras, `world.ts` set (the template street, or a library set; dress it, no bare walls), `cast.ts`, light and weather in `AIR`.
   Keep faces and key action inside `SAFE` (format.ts) and above the caption line. Check with `npm run frame`, then `npm run still`.
5. **Sound**: `audio/mix.py` comes from the template: write this story's own tune and effects, then set `drops` and `lifts`
   (skill, section 5). `tools/audio/master.py` does the levels: voice untouched, music 17 LU under speech and up in the gaps, -15 LUFS, loudness range 4 LU at most.
6. **upload.md** (title, description, hashtags), then `npm run render`. Read `extras/qa_report.md`. Commit + push.

## Look checklist (the user called the flat version "not attractive": every shot must pass this)
- **No bare walls or floors**: painted materials (cosy.ts wallpaper / wood / rug, panels), something behind every head.
- **Real light sources in frame**: string lights, screens, lamps, fire, windows (`hdr()`, `glow()`, `pool()`, `Lights`).
- **Contrast of colours**: the hero's clothes must pop against the wall (yellow on teal, not blue on dark blue).
- **Characters act**: `perform()` beats for every human (skill section 2), a clear new pose every 1-1.5 s for the hero, the others hold still. Never arms down.
- **Weight and touch** (user approved, 2027-01-01): falls and landings wind up, speed up, hit and bounce; hands are on the object and it reacts. When the story changes the hero (tired, hurt, older), their look changes step by step (`worn` on the outfit). Details: skill section 2.
- **No wobble** (user rule, 2026-12-27): people snap into a pose and hold it. `npm run wobble` must pass; the final render refuses to start otherwise. Never use `--wobbly` without the user's OK.
- **Real shadows** under everyone who stands on a floor, and one clear mood per scene (`AIR`). **At least one dark shot per video** (skill, section 4).
- **~2-3 s per shot, plus one or two long shots of 4-5 s**; the camera lands softly, then makes one clear push + sideways move through most of the shot (`travel()` in the template; skill, section 4), never a dead frame; mix close-up / wide / low angle / overhead. One wow shot (vista) per video.
- **Text only as short `fxShout` lettering** (1-2 words, a few times); no boxes, never repeat the caption.
- **No visible blur** (user rule, 2026-12-26): text and acting faces always sharp (`pin()` for all on-screen text), motion blur max 5 % of frames, background softness `cInf` max 4. `npm run pace` checks it; details in the skill, section 3.
- Look at stills at full size before the draft, then at the draft in motion.

## Mac notes
- @react-three/postprocessing v3 renders blank frames under Remotion: Renderer.tsx builds its own EffectComposer. Keep it.
- `voice.sh` ends with `tools/voice/snap.py`: whisper put sentence-final words up to 0.5 s late, snap spreads words over the real speech stretches.
- Word timings use whisper.cpp (`whisper-cli`, model `models/ggml-base.en.bin`); faster-whisper does not build on Python 3.15.
- Python tools use `.venv/` (numpy, scipy, pillow). Final scale must be 1.3333333333333333 (1.3333 is rejected).
- Renders use `gl: angle` (Metal); set `REMOTION_GL=swiftshader` if a render comes out blank.
