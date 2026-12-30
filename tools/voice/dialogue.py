"""Several speakers in one track: voice/cast.txt -> voice.wav (48 kHz mono) + script.txt. Then run `npm run voice -- <slug>` for the word timings.
usage: ~/Desktop/Work/.venv/bin/python tools/voice/dialogue.py videos/<folder>/voice
cast.txt, one line per sentence:  <kokoro voice> <speed> <silence before, s> | <text>      (# = comment)"""
import os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro import KPipeline

d = sys.argv[1]; SR = 24000; pipes = {}; parts = []; text = []; t = 0.0
for line in open(os.path.join(d, "cast.txt"), encoding="utf-8"):
    if not line.strip() or line[0] == "#": continue
    head, say = line.split("|", 1); v, sp, gap = head.split(); say = say.strip(); lang = v[0]
    pipe = pipes.setdefault(lang, KPipeline(lang_code=lang))
    a = np.concatenate([r[2].numpy() if hasattr(r[2], "numpy") else np.asarray(r[2]) for r in pipe(say, voice=v, speed=float(sp), split_pattern=None)])
    i = np.flatnonzero(np.abs(a) > 0.012); a = a[max(0, i[0] - 1200):i[-1] + 1200]
    a = a * (0.09 / np.sqrt(np.mean(a ** 2)))  # every speaker equally loud
    parts += [np.zeros(int(SR * float(gap)), np.float32), a.astype(np.float32)]; t += float(gap)
    print(f"{t:6.2f} - {t + len(a) / SR:6.2f}  {v}: {say}"); t += len(a) / SR; text.append(say)
y = np.concatenate(parts); y *= min(1, 0.95 / np.abs(y).max())
tmp = tempfile.mktemp(suffix=".wav"); sf.write(tmp, y, SR)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-ar", "48000", "-ac", "1", os.path.join(d, "voice.wav")], check=True); os.remove(tmp)
open(os.path.join(d, "script.txt"), "w", encoding="utf-8").write("\n".join(text) + "\n")
