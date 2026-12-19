# Build log: everyone-in-a-box
- Voice: Kokoro adam, 37.5 s (78 words). "kilometre" is respelled "kilometer" for Kokoro only; captions show the spoken word.
- 8 shots, 39 s total: 1 crowd walks to a glass box · 2 worm's-eye up the cardboard wall, pull back to the country-sized box, red cross on "Nope" ·
  3 high-to-low sweep into the squash (13 x 11 people converge, frame shrinks, "NO GAPS") · 4 the real box (60 x 60 x 30 m stand-in) with 1 km / 1 km / ½ km dimension bars
  growing on the words, orbit · 5 crane back, "LESS THAN 1 km³" · 6 start on a yellow box on Earth's surface, log zoom out to the globe, tags "THE BOX" / "A SPECK OF DUST" ·
  7 empty plain, "ALL 8 BILLION" · 8 inside the box, push in on the armrest fight.
- Cameras are `orbit()` moves (log-distance, smootherstep) in story.ts; shots 3, 6, 7, 8 crossfade (8-14 f), shots 4 -> 5 is a seamless cut (same camera).
- Gotcha: cards (signs, red cross) turn to face the camera, so a wide card pressed against a wall dips behind it: keep ~20 m in front of a 100 m wall.
- Gotcha: scaling a group of thin bars fattens them: `frame()` in world.ts resizes bars with fixed thickness instead.
- Facts are own arithmetic (8.2 bn x ~0.065 m³ = ~0.5 km³), not source-checked. Standing and stacked would be ~1.4-2.8 km tall; the video uses the tightest packing.
