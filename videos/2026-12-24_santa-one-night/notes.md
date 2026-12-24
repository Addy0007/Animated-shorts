# Build log: santa-one-night

- Voice: Kokoro adam, 50.7 s. TOTAL 1575 f (52.5 s), 12 shots.
- Sets: snowy night town street (instanced-free Batch, 70 houses along +x, chimney tops kept for gift drops), snow
  plain (HouseCrowd: 900 instanced houses pop in), globe in space (real-map texture + half-sphere night shell that
  sweeps), sky above a cloud sea (clouds stream past, bow-shock paraboloid), living room with tree + a front wall with
  a door (camera turns round to it in shot 12).
- Night look: per-video NIGHT / COSY LightPreset copies of LIGHTS.day (cool lit side, blue shade / warm lamp).
- New library: SANTA outfit (hat "santa" + new `beard` field), christmas.ts (reindeer, sleigh, gift, glow, trail,
  eyelid), winter.ts (snowHouse, HouseCrowd, snowPine, xmasTree), worldmap/globe.ts, sounds/xmas_gen.py.
- Blink: two fxLid cards pinned 1 m in front of the lens (camera basis passed to cast as CamX).
- Squash: world.ts honours per-place sx / sy so Santa's card squashes about his feet.
- Fixes from stills: team framing in 1/7, shock cone too opaque, Santa hidden behind the sleigh back, shot 11 camera
  started outside the front wall (blank purple frames in the draft).
