# Soundtrack of "The Man Who Survived Zero (Part 2)": npm run mix -- life-watch-2
# Idea: starts inside the rush that ended Part 1 and stops dead at zero. A warm old waltz for the man who is free, a march for the guards,
# sirens, then no music at all from the bare arm to the last second. When nothing happens, the waltz comes back in major for everybody.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P, time_gen as C

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
DUR = 42.6  # = CUT[-1] in scene/story.ts
EYES, SLAM, CATCH, TEAR, RIP, FLIP = 4.02, 16.45, 25.95, 27.4, 30.2, 40.75  # same moments as scene/story.ts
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

# ---- music
def waltz(t0, t1, g=1.0, major=False, step=0.2, k=0):
    """the free man's tune: oom-pah-pah with vibes; major and with bells when the street joins in"""
    CH = [(38, [62, 65, 69]), (43, [62, 67, 70]), (36, [60, 64, 67]), (41, [60, 65, 69])] if not major else [(43, [59, 62, 67]), (36, [60, 64, 67]), (38, [57, 62, 66]), (43, [59, 62, 67])]
    M = [74, 0, 77, 81, 0, 79, 77, 0, 74, 72, 0, 70, 72, 0, 76, 79, 0, 77, 76, 0, 72, 69, 0, 72] if not major else [79, 0, 83, 86, 0, 83, 88, 0, 86, 84, 0, 79, 81, 0, 86, 90, 0, 86, 91, 0, 86, 83, 0, 86]
    t = t0
    while t < t1 - 0.02:
        root, up = CH[(k // 6) % 4]
        if k % 3 == 0: note(t, I.brass(F(root), 0.24, 0.75, r), 0.7 * g, -0.1)
        else:
            for m in up: note(t, I.pluck(F(m), 0.6, r, 0.3, 0.6), 0.35 * g, 0.25)
        m = M[k % 24]
        if m: note(t, I.vibes(F(m), 0.6, r, 0.6), 0.7 * g, 0.1); major and note(t, I.glock(F(m + 12), 0.4, r, 0.6), 0.3 * g, -0.25)
        if major and k % 3: note(t, I.snare(0.25, r), 0.22 * g, 0.1)
        t += step; k += 1
t, k = 0.0, 0
while t < 1.62: note(t, I.pluck(F(58 + k // 4 + [0, 3, 7, 12][k % 4]), 0.9, r, 0.3, 0.8), 0.9, (-1) ** k * 0.3); k % 4 == 0 and note(t, I.brass(F(38 + k // 4), 0.3, 0.9, r), 0.9); t += 0.115; k += 1
for i, m in enumerate((62, 65, 69, 74)): note(EYES + 0.07 * i, I.pluck(F(m), 0.9, r, 0.8, 0.7), 0.9, 0.1 * i)
waltz(5.08, 7.75)
note(7.85, np.asarray(I.pad([F(m) for m in (38, 44, 50, 56)], 1.7, 0.6, r, 0.05, 0.4), float), 0.9)
# "have you ever seen it happen?": a question in the low strings
for i in range(12): note(9.75 + i * 0.28, I.pluck(F([38, 45, 44, 45, 39, 45, 44, 41, 37, 44, 43, 44][i]), 0.8, r, 0.4, 0.35), 1.0, (-1) ** i * 0.2)
note(11.4, np.asarray(I.pad([F(m) for m in (50, 56, 62)], 1.7, 0.5, r, 0.3, 0.3), float), 0.7)
# guards: march, first in the memory, then for real and faster
def march(t0, t1, step, g=1.0, base=38):
    t, k = t0, 0
    while t < t1 - 0.02:
        note(t, I.brass(F(base + [0, 0, 3, 0, -2, -2, 1, -4][k % 8]), step * 0.8, 0.9, r), 0.85 * g, -0.1); note(t, I.snare(0.5, r), 0.45 * g, 0.1); note(t + step / 2, I.snare(0.25, r), 0.3 * g, 0.1); k % 2 == 0 and note(t, I.timpani(F(base), 0.6, r, 0.7), 0.5 * g)
        t += step; k += 1
march(13.95, SLAM - 0.05, 0.4)
march(17.75, 23.6, 0.3, 1.0, 41)
for i in range(5): note(23.7 + 0.3 * i, I.pluck(F([57, 56, 55, 54, 53][i]), 0.8, r, 0.3, 0.5), 0.9)                                  # "everybody knows that"
march(25.25, TEAR - 0.05, 0.24, 1.0, 43)
for i in range(7): note(29.5 + i * 0.1, I.snare(0.25 + 0.08 * i, r), 0.5)
note(34.28, I.cymbal(0.6, r, 1.6), 0.4); waltz(34.3, FLIP - 0.65, 1.0, True, 0.18)
note(FLIP, I.timpani(F(38), 0.9, r, 1.3), 1.0); note(FLIP, I.brass(F(38), 0.9, 0.9, r), 0.9); note(FLIP, I.brass(F(44), 0.9, 0.9, r), 0.7)
for i, m in enumerate((74, 77, 81, 86)): note(41.75 + 0.11 * i, I.pluck(F(m), 0.8, r, 0.4, 0.8), 0.8)                                 # runs back into the start

# ---- effects
wh(13.95); wh(17.65, 0.5, -12); wh(38.55, 0.5, -16)
ev(0.0, C.shimmer(1.4, rng(1)), -15)
for t in (1.75, 2.12): ev(t, C.beep(1480, 0.1), -13)
ev(2.45, C.alarm(0.62), -13); ev(EYES, X.blink(rng(2)), -12); ev(5.12, X.boing(rng(3), 0.5, 300), -18); ev(8.52, I.timpani(F(36), 0.8, r, 0.8), -14); ev(10.13, C.tick(rng(4), True), -13)
for i in range(6): ev(14.0 + 0.4 * i, G.boot(rng(10 + i), 1.0), -16)
ev(SLAM - 0.3, G.creak(0.3, rng(5)), -18); ev(SLAM, C.vault(rng(6)), -5)
ev(17.7, C.siren(9.6), -21)
for i in range(7): ev(18.62 + 0.28 * i, G.boot(rng(20 + i), 1.0), -15)
for t in (23.97, 24.62): ev(t, G.push_thump(rng(int(t))), -17)
ev(CATCH, G.push_thump(rng(7)), -9); ev(CATCH + 0.03, G.oof(rng(8)), -14); ev(TEAR, C.tear(rng(9)), -7); ev(28.35, G.crickets(0.95, rng(33)), -23)
ev(RIP, E.wire_twang(rng(11)), -14); wh(RIP + 0.12, 0.4, -12); ev(30.92, C.drop(rng(12)), -11)
for w in ("three", "two", "one"): ev(T(w) - 0.04, C.beep(1480, 0.12), -13); ev(T(w) + 0.32, C.heart(rng(3)), -13)
ev(32.94, C.alarm(0.34), -14); ev(33.56, X.blink(rng(14)), -15); ev(34.55, G.hurrah(rng(15), 300, 1.15, True), -14)
for i, t in enumerate((35.55, 35.95, 36.3, 36.35, 36.42)): ev(t, E.wire_twang(rng(40 + i)), -16, (-1) ** i * 0.3)
ev(36.3, G.applause(2.2, rng(16), 30), -19)
q = rng(17)
for i in range(46): ev(36.65 + 1.75 * q.random(), C.drop(rng(100 + i)), -17 - 6 * q.random(), 1.4 * q.random() - 0.7)
ev(39.45, G.hurrah(rng(18), 160, 1.0), -17); ev(FLIP - 0.2, C.beep(2600, 0.05), -18); ev(FLIP - 0.12, C.beep(2200, 0.05), -18); ev(FLIP, P.stamp(rng(19)), -9)

drops = [(1.68, EYES), (SLAM, 17.72), (TEAR, 29.48), (FLIP - 0.6, FLIP - 0.01)]  # and no notes at all from the rip (30.2) to "You're alive" (34.3)
lifts = [(15.0, SLAM - 0.01, 4), (25.3, TEAR - 0.01, 5), (35.4, 37.4, 3)]
finish(HERE, words, voice, music, sfx, drops, lifts)
