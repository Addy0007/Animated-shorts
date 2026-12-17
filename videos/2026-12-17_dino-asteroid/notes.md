# What If the Asteroid Missed the Dinosaurs? — build notes
## Steps
1. Script + facts approved: 2026-12-17 (no "Luckily/Unluckily"; contrast = "Great news for dinosaurs. Terrible news for you.")
2. Voice: Adam. First takes ran 61 s and 52 s, trimmed to 78 words / 46 s. "T. rex" read as a full stop -> "T-Rex".
   "sculpted" -> "designed" (an artist built the 1982 model). Whisper timings drifted up to 1 s late, so words.json is
   re-timed inside the measured speech segments of voice.wav (syllable-weighted).
3. Picture: 15 shots. Wide dinosaurs use a 1500 x 1000 card (world.ts WIDE actors), no engine change.
4. Sound: audio/mix.py (own score per scene, sad trombone, impact boom; rumble kept under the voice in the speech band).
5. Final render: see extras/qa_report.md.
## New library items made for this video
- src/library/characters/dinos.ts: trex, sauropod, shrew, dinosauroid, fern, fxCrown, fxSheet
- people.ts SCIENTIST outfit · src/library/sounds/dino_gen.py: roar, flyby, boom, rumble, poof, squeak, glass_tap
