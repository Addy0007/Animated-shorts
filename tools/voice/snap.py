"""Snap words.json to the real speech. whisper.cpp puts the last word of a sentence up to 0.5 s late; here the audio is cut into
spoken stretches (gaps >= 0.12 s), the words are shared out over them (dynamic programming: syllables vs duration, breaks prefer
punctuation) and spread by syllables inside each stretch.   python snap.py <video>/voice (voice.sh runs it after align.py)"""
import json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "audio"))
from dsp import read_wav

def syl(w):
    s = re.sub(r"[^a-z0-9]", "", w.lower())
    if s.isdigit(): return max(2, len(s) + 1)
    s = re.sub(r"(?<![aeiouy])e$|(?<=[^aeiouytd])ed$|es$", "", s) or s
    return max(1, len(re.findall(r"[aeiouy]+", s)))

def main(d):
    p = os.path.join(d, "words.json"); W = json.load(open(p)); x, sr = read_wav(os.path.join(d, "voice.wav")); x = x.mean(0)
    h = int(sr * 0.01); e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); on = 20 * np.log10(e + 1e-6) > -42
    seg, s, last = [], None, 0
    for i, o in enumerate(on):
        if o:
            if s is None: s = i
            last = i
        elif s is not None and i - last > 12: seg.append([s / 100, (last + 1) / 100]); s = None
    if s is not None: seg.append([s / 100, (last + 1) / 100])
    seg = [g for g in seg if g[1] - g[0] > 0.08]
    n, m = len(W), len(seg)
    if m > n: print("snap: more stretches than words, left alone"); return
    S = np.array([syl(w["w"]) + 0.5 * bool(re.search(r"[.,?!:;]$", w["w"])) for w in W], float); C = np.r_[0, np.cumsum(S)]; rate = sum(b - a for a, b in seg) / S.sum()
    best = np.full((m + 1, n + 1), 1e18); back = np.zeros((m + 1, n + 1), int); best[0, 0] = 0
    for j in range(1, m + 1):
        dur = seg[j - 1][1] - seg[j - 1][0]
        for i in range(j, n + 1):
            brk = 0 if re.search(r"[.,?!:;]$", W[i - 1]["w"]) else 0.3
            for k in range(max(j - 1, i - 30), i):
                old = 0.15 * abs(W[k]["s"] - seg[j - 1][0])
                c = best[j - 1, k] + (dur - rate * (C[i] - C[k])) ** 2 + brk + old
                if c < best[j, i]: best[j, i] = c; back[j, i] = k
    i, moved = n, 0.0
    for j in range(m, 0, -1):
        k = back[j, i]; a, b = seg[j - 1]; t = a
        for q in range(k, i):
            u = t + (b - a) * S[q] / (C[i] - C[k]); moved = max(moved, abs(W[q]["s"] - t)); W[q]["s"], W[q]["e"] = round(t, 2), round(u, 2); t = u
        i = k
    json.dump(W, open(p, "w"), ensure_ascii=False, indent=0); print(f"snap: {n} words over {m} spoken stretches, largest shift {moved:.2f} s")
main(sys.argv[1])
