# Soundtrack of "What If Your Watch Was Your Life? (Part 1)": npm run mix -- life-watch-1
# Idea: a clock is the drummer. Cheeky pizzicato while the rules are explained, a limping version when the time is nearly gone, a sleepy
# music box for the man on the bench, a rush of bells while 900 years pour over, and then nothing at all for the question.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P, time_gen as C

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
OPEN = 31 / 30  # every time below is story time = video time - OPEN (the first line got longer, see scene/story.ts)
DUR = 41.0 + OPEN
BUMP, GRAB, ZERO = 17.62, 33.3, 37.6  # same moments as scene/story.ts
N = ns(DUR); r = rng(1); F = I.m2f
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav")); assert sr == SR
v = x.mean(0)[:N]; voice = np.zeros(N); voice[:len(v)] = v; voice = st(voice); V = integrated(voice)

music, sfx = np.zeros((2, N)), np.zeros((2, N))
def note(t, y, g=1.0, p=0.0):
    t += OPEN
    if 0 <= t < DUR: place(music, pan(y, p) if np.asarray(y).ndim == 1 else y, t, g)
def ev(t, y, lu, p=0.0):
    """effect at t; lu = loudness against the voice: -8 a blast, -15 clear, -24 a detail"""
    t += OPEN; y = np.asarray(y, float); y = pan(y, p) if y.ndim == 1 else y; m = momentary_max(y)
    if np.isfinite(m) and 0 <= t < DUR: place(sfx, y * dbg(V + lu - m), t, 1.0)
wh = lambda t, d=0.5, lu=-15: ev(max(0, t - 0.3 * d), G.whoosh(d, rng(int(t * 77)), 0.3, 250, 2800), lu)  # peaks on the cut
T = lambda w, n=1, end=False: at(words, w, n, end)  # T("click") = when the voice says it

# ---- music
def clockwork(t0, t1, step=0.25, g=1.0, tune=True):
    """D minor, tick-tock on the beat, plucked bass, a nosy little tune"""
    B = [38, 45, 41, 45, 36, 43, 40, 43, 34, 41, 38, 41, 33, 40, 37, 40]; M = [74, 0, 77, 76, 74, 0, 69, 0, 72, 0, 76, 74, 72, 0, 67, 0, 70, 0, 74, 72, 70, 0, 65, 0, 69, 73, 76, 0, 81, 0, 79, 76]
    t, k = t0, 0
    while t < t1 - 0.02:
        note(t, C.tick(rng(k), k % 2 == 0), 0.22 * g, (-1) ** k * 0.3)
        if k % 2 == 0: note(t, I.pluck(F(B[(k // 2) % 16]), 0.85, r, 0.5, 0.3), 1.0 * g, -0.1)
        if tune and M[k % 32]: note(t, I.pluck(F(M[k % 32]), 0.7, r, 0.4, 0.7), 0.55 * g, 0.2); note(t, I.vibes(F(M[k % 32]), 0.4, r, 0.5), 0.25 * g, 0.2)
        if k % 4 == 2: note(t, I.brush(0.4, r), 0.35 * g, 0.1)
        t += step; k += 1
clockwork(-1.0, 15.05)
# one day left: the same clock, slower and lower
def low(t0, t1, step, base, g=1.0):
    t, k = t0, 0
    while t < t1 - 0.02: note(t, I.pluck(F(base + [0, 3, 1, 6][k % 4]), 0.85, r, 0.6, 0.3), 1.0 * g, -0.1); note(t + step / 2, C.tick(rng(k), k % 2 == 0), 0.25 * g, 0.3); k += 1; t += step
low(15.12, 17.5, 0.42, 38); note(15.12, np.asarray(I.pad([F(m) for m in (50, 57, 62)], 2.3, 0.4, r, 0.2, 0.3), float), 0.7)
note(18.75, np.asarray(I.pad([F(m) for m in (38, 44, 50, 56)], 1.5, 0.7, r, 0.02, 0.4), float), 0.9)
# the crime: heavy steps in the brass
t, k = 20.3, 0
while t < 25.9:
    note(t, I.brass(F([26, 26, 29, 25][(k // 2) % 4] + 12), 0.26, 0.8, r), 0.8, -0.1); k % 2 and note(t, I.snare(0.45, r), 0.4, 0.1)
    if k % 4 == 0: note(t, I.timpani(F(38), 0.7, r, 0.9), 0.7)
    if t > 23.1 and k % 2 == 0: note(t, I.pluck(F([62, 65, 68, 71][(k // 2) % 4]), 0.8, r, 0.4, 0.8), 0.7, 0.3)
    t += 0.35 if t < 23.2 else 0.24; k += 1
# asleep on a bench: a music box that nods off
SL = [81, 77, 74, 77, 79, 76, 72, 76, 77, 74, 70, 74, 76, 73, 69, 73]
for i in range(16): note(26.6 + i * 0.4, I.musicbox(F(SL[i]), 0.6, r, 1.4), 0.8, 0.15); i % 4 == 0 and note(26.6 + i * 0.4, np.asarray(I.pad([F(m) for m in ([50, 57, 65], [48, 55, 64], [46, 53, 62], [45, 52, 61])[i // 4]], 1.6, 0.4, r, 0.2, 0.4), float), 0.6)
for i in range(6): note(30.95 + i * 0.36, I.pluck(F([38, 41, 44, 38, 41, 45][i]), 0.8, r, 0.3, 0.4), 0.9, (-1) ** i * 0.2)     # tiptoe
# it will not stop: climbs a step every beat
t, k = 33.35, 0
while t < ZERO - 0.62:
    s = min(14, k // 4); note(t, I.pluck(F(50 + s + [0, 3, 7, 12][k % 4]), 0.9, r, 0.3, 0.8), 0.8, (-1) ** k * 0.3); k % 2 == 0 and note(t, I.snare(0.25 + 0.012 * k, r), 0.4); k % 8 == 0 and note(t, I.brass(F(26 + s + 12), 0.5, 0.9, r), 0.9)
    t += 0.115; k += 1
note(38.75, np.asarray(I.pad([F(m) for m in (38, 45, 51)], 1.4, 0.5, r, 0.3, 0.3), float), 0.55)
note(40.27, I.timpani(F(38), 0.9, r, 1.0), 1.0); note(40.27, I.brass(F(38), 0.5, 0.9, r), 0.9); note(40.27, I.brass(F(44), 0.5, 0.9, r, "tuba"), 0.7)

# ---- effects
wh(10.85); wh(26.45, 0.5, -12); wh(30.9, 0.5, -17)
ev(0.08 - OPEN, X.boing(rng(4), 0.5, 330), -17); ev(1.0 - OPEN, C.beep(2093, 0.07), -17); ev(1.63 - OPEN, C.beep(1046, 0.16), -16); ev(2.92, I.timpani(F(36), 0.8, r, 0.9), -13); ev(2.3, C.beep(880, 0.14), -18)
ev(4.72, G.whoosh(0.4, rng(5), 0.3, 500, 4000), -16); ev(4.8, E.paper_flutter(0.7, rng(6)), -17)
for i, m in enumerate((84, 88, 91)): ev(5.8 + 0.09 * i, I.glock(F(m), 0.6, r, 0.5), -16)
ev(5.75, C.shimmer(0.7, rng(7), False, 18), -22); ev(7.86, C.beep(1318, 0.1), -16); ev(8.27, E.chew(rng(8)), -11); ev(9.75, P.stamp(rng(9)), -11); ev(9.84, G.whoa(rng(10), 330, 0.5), -15)
ev(14.18, G.boot(rng(11), 1.0), -13); ev(15.12, C.beep(1046, 0.16), -15); ev(BUMP, G.push_thump(rng(12)), -8); ev(BUMP + 0.02, G.oof(rng(13)), -12); ev(BUMP + 0.05, C.shimmer(0.55, rng(14), False, 30), -16)
for i in range(3): ev(19.28 + 0.22 * i, C.beep(1480, 0.1), -14)
ev(20.3, C.siren(2.3), -22); ev(21.5, G.rattle(0.3, rng(15)), -15); ev(23.2, C.shimmer(1.3, rng(16)), -19); ev(24.55, C.alarm(0.35, 1100), -19)
for i in range(3): ev(25.32 + 0.2 * i, G.boot(rng(20 + i), 0.8), -17)
for t in (25.45, 25.95, 26.15): ev(t, C.beep(1480, 0.1), -14)
for t in (24.95, 25.55, 26.02): ev(t, C.heart(rng(3)), -13)
ev(26.97, E.brake_squeak(rng(17), 0.25), -18)
for t in (27.2, 28.72, 32.32): ev(t, C.snore(rng(int(t * 10))), -17, 0.2)
ev(29.77, I.glock(F(86), 0.8, r, 1.2), -13); ev(29.86, I.glock(F(93), 0.8, r, 1.4), -13); ev(GRAB, G.push_thump(rng(18)), -11); ev(GRAB + 0.05, C.shimmer(3.55, rng(19)), -15); ev(35.25, D.rumble(1.7, rng(20)), -17)
for t in (37.05, 37.22): ev(t, C.beep(1480, 0.1), -13)
ev(ZERO, C.alarm(0.75), -13); ev(38.95, C.snore(rng(31), 1.0), -13, 0.1); ev(40.3, C.snore(rng(32), 0.6), -15, 0.1)

drops = [(BUMP - 0.02, 18.72), (26.02, 26.58), (ZERO - 0.55, 38.72), (39.75, 40.26)]
lifts = [(23.2, 25.9, 4), (33.4, ZERO - 0.56, 6)]
finish(HERE, words, voice, music, sfx, [(a + OPEN, b + OPEN) for a, b in drops], [(a + OPEN, b + OPEN, g) for a, b, g in lifts])
