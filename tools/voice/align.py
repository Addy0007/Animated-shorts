# Align whisper word times (whisper_raw.json) to the exact script words (script.txt) and refine them with the
# voice's energy envelope: starts snap to the speech onset, ends to the offset, never across a pause.
# Writes words.json: [{"w": word, "s": start_s, "e": end_s}, ...] (format read by audio/timeline.py + story.ts).
import json, os, re, difflib, wave
import numpy as np

import sys
HERE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.getcwd()  # the video's voice/ folder
norm = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())

script = open(os.path.join(HERE, "script.txt"), encoding="utf-8").read().split()
raw = json.load(open(os.path.join(HERE, "whisper_raw.json")))["transcription"]
wh = [(s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000, s["text"].strip()) for s in raw if s["text"].strip()]

# 1. token alignment
sm = difflib.SequenceMatcher(a=[norm(w) for w in script], b=[norm(w[2]) for w in wh], autojunk=False)
times = [None] * len(script)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1): times[i1 + k] = list(wh[j1 + k][:2])
    elif j2 > j1:  # replace: spread the whisper span over the script words
        s0, e0 = wh[j1][0], wh[j2 - 1][1]
        n = i2 - i1
        for k in range(n): times[i1 + k] = [s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n]
# words whisper missed: split the gap between neighbours
for i, t in enumerate(times):
    if t is None:
        j = i
        while j < len(times) and times[j] is None: j += 1
        a = times[i - 1][1] if i else 0.0
        b = times[j][0] if j < len(times) else a + 0.3 * (j - i)
        for k in range(i, j): times[k] = [a + (b - a) * (k - i) / (j - i), a + (b - a) * (k - i + 1) / (j - i)]

# 2. energy refine (10 ms RMS frames)
with wave.open(os.path.join(HERE, "_16k.wav")) as f:
    sr = f.getframerate(); x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
hop = sr // 100
rms = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, "same"))[::hop]
db = 20 * np.log10(rms + 1e-9)
voiced = db > (np.percentile(db, 95) - 38)
fr = lambda t: int(round(t * 100))
for t in times:
    a, b = fr(t[0]), fr(t[1])
    # start: if in silence, move forward to the first voiced frame (max 250 ms)
    k = a
    while k < min(b, a + 25) and k < len(voiced) and not voiced[k]: k += 1
    t[0] = k / 100
    # end: pull back off trailing silence (max 300 ms), keep >= 60 ms long
    k = b
    while k > fr(t[0]) + 6 and k - 1 < len(voiced) and not voiced[k - 1] and b - k < 30: k -= 1
    t[1] = k / 100
for i in range(1, len(times)):  # no overlaps
    if times[i][0] < times[i - 1][1]: times[i - 1][1] = times[i][0]

out = [{"w": w, "s": round(t[0], 3), "e": round(t[1], 3)} for w, t in zip(script, times)]
json.dump(out, open(os.path.join(HERE, "words.json"), "w"), indent=0)
print(len(out), "words;", "end", out[-1]["e"])
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag != "equal": print(tag, script[i1:i2], [w[2] for w in wh[j1:j2]])
