# Emu War short — build notes

## Layout
- Remotion project: ~/Desktop/Work/my-shorts (composition `EmuShort`, src/videos/emu/, copied from the skill's templates/bridge).
- Script, voice, audio: ~/Desktop/Work/my-shorts/emu-short/ (SCRIPT.md, voice/, audio/).
- Python: ~/Desktop/Work/my-shorts/.venv (numpy, scipy, pillow). faster-whisper does not build on Python 3.15 (av);
  word timings come from whisper.cpp (`brew install whisper-cpp`, model in my-shorts/models/ggml-base.en.bin).
- Renders: export REMOTION_TMP=~/Desktop/Work/remotion-tmp. Stills: scripts/still-test.mjs <out.jpg> <frame> angle '<props>'.

## Steps done
1. Facts + script approved 2026-12-14 (SCRIPT.md).
2. Voice: macOS `say -v Karen -r 190` (user chose the built-in voice for now) -> voice/voice.wav (48 kHz, 64.17 s).
   words.json from whisper.cpp + voice/align.py (207 words, energy-snapped). Re-run align.py if the voice changes.
3. Toolchain on Mac: template renders after replacing @react-three/postprocessing's <EffectComposer> with our own
   synchronous postprocessing.EffectComposer in Bridge.tsx (v3 builds its composer one render late -> blank stills).
   Kenney GLBs are not in the skill repo (public/bridge/kenney/*.glb 404): world loads without them.

4. Picture v1 (2026-12-14): story.ts (17 shots, cams, DOF), world.ts (wheat rows, fence, road, homestead, camp, trucks,
   Lewis guns), cast.ts (per-shot cast), critters.ts (emu/rabbit/pigeon/fx), farmpaint.ts; toon.ts gained slouch/peaked
   hats + beg/notebook/salute/hips poses. Stills rounds r1-r4 in out/emu/.

5. Sound (2026-12-14): audio/timeline.py (emu events from story.ts/cast.ts), emu_gen.py (new generators: Lewis gun,
   dirt hits, truck engine, fire bell, emu steps/boom/grunt, chewing, posts+wire, pigeons, rabbits, pencil, tick pop,
   tank clang), sfx.py (52 cues), music.py (original comic march in G, 15 sections), mix.py adapted.
   `cd audio && rm -rf _cache && ../../.venv/bin/python mix.py` -> mix.wav -15.0 LUFS, TP -2.4, voice margin 9-11 LU.
   If picture timing changes: update timeline.py and re-run (delete _cache).

6. Verifier round 1 (Opus max): scores day 6 / golden 5 / light 5 / ink 6 / tex 4 / chars 7 / depth 6 / comp 4.
   Fixed: wheat ear fringe cards (earsRowHD/earsArcHD, unlit, NOINK) + gold row caps; emus into the wheat (3b);
   8b over-shoulder with dirt kicks; hook gun 3/4; hero emu walks (3/4 cam) with dirt spurts; fire engine red +
   gold ladder + bell + hose reel; 12 wide side-on; 15 looks down the road with 4 emus watching; farmer plain hat;
   emu beak wedge + wheat ear; golden shadows warmed (lights.ts). Sound updated (dirt_fire, no chew_fence).

7. Deep audit (Opus max) FAIL -> fixed: shot 10 reframed (zig closer, ZIG_Z -10, flash per round), lookout head-up +
   9c raised camera, major's pencil writes (notebook + headTilt), burst flashes from the first frame, slower scatter,
   truck stops in frame at 22.3 s (S6b follows it; timeline.py TRUCK_IN updated), right-hand salute, faces lifted out of
   the caption zone (1c/1d/14c/17a/17b), tick pop-in ease (was a 125 % -> 100 % snap at f598).
   Not done (taste/minor): shadow stair-steps (#6), dust card edges (#7).

## Next
- Final 2K render (use --scale 1.3333333333333333: 1.3333 gives height 2559.936 and Remotion rejects it) (out/emu/video.mp4) + mux with audio/mix.wav + short_qa.py with out/emu/shots.json.
