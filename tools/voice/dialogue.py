"""Several speakers in one track: voice/cast.txt -> voice.wav (48 kHz mono) + script.txt. Then run `npm run voice -- <slug>` for the word timings.
usage: ~/Desktop/Work/.venv/bin/python tools/voice/dialogue.py videos/<folder>/voice
cast.txt, one line per sentence:  <kokoro voice> <speed> <silence before, s> | <text>      (# = comment)
voice a+b = both say it together; a trailing ~ = heard through a loudspeaker, e.g. am_puck~"""
import os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro import KPipeline

def speak(v, say, sp):
    if v[0] not in pipes: pipes[v[0]] = KPipeline(lang_code=v[0])
    a = np.concatenate([r[2].numpy() if hasattr(r[2], 'numpy') else np.asarray(r[2]) for r in pipes[v[0]](say, voice=v, speed=sp, split_pattern=None)])
    i = np.flatnonzero(np.abs(a) > 0.012); a = a[max(0, i[0] - 1200):i[-1] + 1200]
    return (a * (0.09 / np.sqrt(np.mean(a ** 2)))).astype(np.float32)  # every speaker equally loud

def speaker(a):
    F = np.fft.rfft(a); f = np.fft.rfftfreq(len(a), 1 / SR); return np.fft.irfft(F / (1 + (400 / np.maximum(f, 1)) ** 6) / (1 + (f / 3300) ** 6), len(a)).astype(np.float32)

d = sys.argv[1]; SR = 24000; pipes = {}; parts = []; text = []; t = 0.0
for line in open(os.path.join(d, "cast.txt"), encoding="utf-8"):
    if not line.strip() or line[0] == "#": continue
    head, say = line.split("|", 1); v, sp, gap = head.split(); say = say.strip()
    a = np.zeros(1, np.float32)
    for one in v.rstrip('~').split('+'):
        b = speak(one, say, float(sp)); n = max(len(a), len(b)); a = np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))
    if v.endswith('~'): a = np.tanh(1.3 * speaker(a) / np.abs(a).max())
    a = a * (0.09 / np.sqrt(np.mean(a ** 2)))
    parts += [np.zeros(int(SR * float(gap)), np.float32), a.astype(np.float32)]; t += float(gap)
    print(f"{t:6.2f} - {t + len(a) / SR:6.2f}  {v}: {say}"); t += len(a) / SR; text.append(say)
y = np.concatenate(parts); y *= min(1, 0.95 / np.abs(y).max())
tmp = tempfile.mktemp(suffix=".wav"); sf.write(tmp, y, SR)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-ar", "48000", "-ac", "1", os.path.join(d, "voice.wav")], check=True); os.remove(tmp)
open(os.path.join(d, "script.txt"), "w", encoding="utf-8").write("\n".join(text) + "\n")
