# Soundtrack of "He Stayed Awake for 11 Days": npm run mix -- eleven-days-awake
# Idea: a lullaby that is not allowed to sleep. A music-box cradle song in G (3/4) is kept awake by a ticking, wide-awake pizzicato.
# In the arcade the same tune turns into a bright bouncing vibraphone. While he counts, single notes step down and simply stop.
# In bed the lullaby finally gets to play slowly, alone.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P, time_gen as C

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
DUR = 24.4; WIN, STOP, FALL = 9.3, 15.62, 21.27; COUNT = (12.95, 14.28, 14.48, 14.68, 14.84, 15.02)  # same as scene/story.ts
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

# ---- the lullaby that may not sleep: 3/4, tick on every step
TUNE = [71, 0, 74, 71, 0, 74, 71, 74, 79, 78, 76, 76, 74, 0, 69, 71, 72, 69, 69, 71, 72, 69, 0, 0]
BASS = [43, 43, 43, 38, 38, 38, 38, 43]; CH = {43: (59, 62, 67), 38: (57, 60, 66)}
def cradle(t0, t1, step, up=0, lead="box", awake=True):
    t, k = t0, 0
    while t < t1 - 0.05:
        b = BASS[(k // 3) % 8]; m = TUNE[k % 24]
        if k % 3 == 0: note(t, I.pluck(F(b + up), 0.85, r, 0.6, 0.3), 1.0, -0.15)
        elif awake: [note(t, I.pluck(F(c + up), 0.5, r, 0.22, 0.7), 0.42, 0.25) for c in CH[b][1:]]
        if m: note(t, I.musicbox(F(m + up), 0.7, r, 1.2) if lead == "box" else I.vibes(F(m + up), 0.75, r, 0.6), 0.85 if lead == "box" else 0.9, 0.1)
        if awake: note(t, C.tick(rng(k), k % 3 == 0), 0.35, 0.3)
        t += step; k += 1
cradle(0.0, 5.75, 0.24)
cradle(5.9, 8.95, 0.17, 5, "vibes"); [note(t, I.brush(0.45, r), 0.5, 0.1) for t in np.arange(6.07, 8.9, 0.34)]
for m in (60, 64, 67, 72): note(WIN, I.brass(F(m), 0.45, 0.8, r), 0.55)
cradle(10.1, 12.9, 0.24)
for t, m in zip(COUNT, (79, 77, 74, 72, 69, 66)): note(t, I.vibes(F(m), 0.8, r, 0.9), 1.0); note(t, I.pluck(F(m - 24), 0.8, r, 0.4, 0.3), 0.9)
cradle(16.75, 18.0, 0.34, 0, "box", False)                       # it forgot what it was doing, too
for i, t in enumerate(np.arange(18.16, 20.9, 0.3)): note(t, I.pluck(F(43 if i % 4 else 38), 0.7, r, 0.5, 0.25), 0.9); note(t, C.tick(rng(90 + i), i % 2 == 0), 0.45, 0.2)
cradle(21.65, 24.1, 0.36, 0, "box", False)
note(21.65, np.asarray(I.pad([F(m) for m in (43, 55, 59, 62)], 2.7, 0.5, r, 0.4, 0.5), float), 0.5)

# ---- effects
ev(0.0, X.boing(rng(2), 0.3, 420), -17); ev(0.45, D.squeak(rng(3)), -19)
for i in range(6): ev(2.3 + 0.33 * i, E.pencil(0.2, rng(4 + i)) if hasattr(E, "pencil") else G.boot(rng(4 + i), 0.3), -21, 0.2)
ev(4.8, I.triangle(0.6, r, 1.0), -17); wh(5.9, 0.5, -13); wh(10.08, 0.5, -13); wh(18.16, 0.6, -14)
for i, t in enumerate((6.5, 7.05, 7.6, 8.15, 8.6)): ev(t, I.glock(F((84, 88, 91, 86, 96)[i]), 0.8, r, 0.5), -14, (-1) ** i * 0.2); ev(t, G.clink(rng(30 + i)), -19)
ev(WIN, I.glock(F(96), 0.9, r, 1.2), -12); ev(WIN + 0.05, G.applause(0.7, rng(40), 20), -20)
for t in COUNT: ev(t - 0.02, D.poof(rng(int(t * 50)), 0.25), -19)
ev(STOP, D.squeak(rng(50)), -18); ev(16.35, G.crickets(0.5, rng(51)), -19); ev(16.75, X.boing(rng(52), 0.35, 260), -18)
for i in range(8): ev(18.5 + 0.12 * i, C.beep(700 + 40 * i, 0.05), -21)
ev(20.04, P.buzzer(0.35, rng(54)), -17); ev(FALL + 0.1, G.whoosh(0.4, rng(55), 0.6, 250, 1800), -16); ev(FALL + 0.34, G.push_thump(rng(56)), -9); ev(FALL + 0.36, G.creak(0.35, rng(57)), -19)
for t in (22.16, 23.72): ev(t, C.snore(rng(int(t * 10)), 0.6), -18)

# ---- silence in front of the three lines that must land
drops = [(8.95, WIN), (15.2, 16.72), (21.0, FALL + 0.34)]
lifts = [(7.2, 8.93, 5), (12.95, 15.18, 5)]
finish(HERE, words, voice, music, sfx, drops, lifts)
