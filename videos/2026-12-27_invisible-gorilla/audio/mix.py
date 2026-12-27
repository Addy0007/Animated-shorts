# Soundtrack of "You Will Miss This": npm run mix -- invisible-gorilla
# Write down the idea of the music first (instrument, mood, what changes and where), then place notes and effects on the words.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
DUR = words[-1]["e"] + 0.8  # must equal TOTAL / 30 in scene/story.ts
N = ns(DUR); r = rng(1); F = I.m2f
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav")); assert sr == SR
v = x.mean(0)[:N]; voice = np.zeros(N); voice[:len(v)] = v; voice = st(voice); V = integrated(voice)

music, sfx = np.zeros((2, N)), np.zeros((2, N))
def note(t, y, g=1.0, p=0.0):
    if 0 <= t < DUR: place(music, pan(y, p) if np.asarray(y).ndim == 1 else y, t, g)
def ev(t, y, lu, p=0.0):
    """effect at t; lu = loudness against the voice: -8 a blast, -15 clear, -24 a detail"""
    y = np.asarray(y, float); y = pan(y, p) if y.ndim == 1 else y; m = momentary_max(y)
    if np.isfinite(m) and 0 <= t < DUR: place(sfx, y * dbg(V + lu - m), t, 1.0)
wh = lambda t, d=0.5, lu=-15: ev(max(0, t - 0.3 * d), G.whoosh(d, rng(int(t * 77)), 0.3, 250, 2800), lu)  # peaks on the cut
T = lambda w, n=1, end=False: at(words, w, n, end)  # T("click") = when the voice says it

# ---- music: a starter groove, replace it with a tune of this story's own (never the same tune twice)
t, k = 0.0, 0
while t < DUR - 0.6:
    root, up = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [60, 64, 67]), (43, [59, 62, 67])][(k // 8) % 4]
    if k % 2 == 0: note(t, I.pluck(F(root - 12), 0.8, r, 0.6, 0.3), 0.95, -0.15)
    else:
        for m in up: note(t, I.pluck(F(m), 0.5, r, 0.35, 0.6), 0.4, 0.25)
    if k % 4 == 2: note(t, I.brush(0.4, r), 0.5, 0.1)
    t += 0.3; k += 1

# ---- effects: a whoosh on every designed transition, a sound for every hit the viewer sees
# wh(T("but")); ev(T("click"), E.heel_click(rng(1)), -8)

# ---- what makes it breathe (required, 2-4 drops): silence in front of the line that must land, back on the hit
drops = []  # [(T("already"), T("old")), ...]   seconds [from, to], 0.3-2.5 s each
lifts = []  # [(T("three"), T("click"), 4)]     climb by 4 dB into a drop
finish(HERE, words, voice, music, sfx, drops, lifts)
