# Build log: santa-hotline

- v2 (same day): the user found the first cut slow and "not attractive at all", so the voice and the whole picture were redone.
- Voice: Kokoro adam at speed 1.0, 0.2 / 0.4 s gaps, silence trimmed: 35.0 s (was 53.5). whisper hears "Klaus": fix to
  "Claus" in words.json after every re-voice. TOTAL 1086 f (36.2 s), 16 shots (was 12).
- Sets: teal 1955 living room (tree, fire, night window), breakfast table, snowy village (street + under the sleigh),
  control room (plotting board, scopes, string lights, alarm), modern room.
- v1 defects: the plotting board sat behind its own frame, so it never showed; handsets floated next to the heads.
- New library: cosy.ts, fxShout, phone props; plus COLONEL + airman(v), retro.ts, sleighteam.ts, phone_gen.py from v1.
- Engine fix: captions now also break after punctuation followed by a closing quote (Captions.tsx).
