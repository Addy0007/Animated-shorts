"""Kokoro narration: script.txt -> voice.wav (48 kHz mono).  usage: kokoro_tts.py <script.txt> <out.wav> [voice] [speed]
Runs in ~/Desktop/Work/.venv (Python 3.12). Pauses (KOKORO_GAPS="sentence,line"): 0.2 s between sentences, 0.4 s between script lines (beats)."""
import sys, re, subprocess, tempfile, os
import numpy as np, soundfile as sf
from kokoro import KPipeline

src, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "am_adam"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
SR = 24000
G_SENT, G_LINE = (float(v) for v in os.environ.get("KOKORO_GAPS", "0.2,0.4").split(","))
pipe = KPipeline(lang_code="b" if voice[0] == "b" else "a")
gap = lambda s: np.zeros(int(SR * s), dtype=np.float32)
def trim(a, thr=0.012, keep=0.05):
    """cut the silence Kokoro adds round each sentence (keeps 50 ms), so the gaps above are the real pauses"""
    i = np.flatnonzero(np.abs(a) > thr)
    return a if not len(i) else a[max(0, i[0] - int(SR * keep)):i[-1] + int(SR * keep)]
parts = []
lines = [l.strip() for l in open(src).read().splitlines() if l.strip()]
for li, line in enumerate(lines):
    sents = re.split(r"(?<=[.!?])\s+", line)
    for si, s in enumerate(sents):
        for r in pipe(s, voice=voice, speed=speed, split_pattern=None):
            a = r[2]; parts.append(trim(a.numpy() if hasattr(a, "numpy") else np.asarray(a)))
        if si < len(sents) - 1: parts.append(gap(G_SENT))
    if li < len(lines) - 1: parts.append(gap(G_LINE))
audio = np.concatenate(parts)
tmp = tempfile.mktemp(suffix=".wav"); sf.write(tmp, audio, SR)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-ar", "48000", "-ac", "1", out], check=True)
os.remove(tmp)
print(f"kokoro {voice} x{speed}: {len(audio)/SR:.1f} s")
