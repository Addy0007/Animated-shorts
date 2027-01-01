# Soundtrack of "What If Your Body Absorbed Everything You Eat?": npm run mix -- absorb-everything
# Idea: a greedy little tuba and pizzicato march in F that struts while the plan works; it trips over when the stomach rumbles. Inside the
# gut: a slinky vibraphone lounge in D minor (the city that never sleeps). A music box for the baby. Low brass when the exit shuts.
# Then the march returns, faster, for the chase, and stops on the chord that the first bar answers.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P, time_gen as C

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
DUR = 36.9; FULL, SLAM, BROWN = 5.3, 27.2, 22.68  # same as scene/story.ts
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
pad = lambda ms, d, a=0.3: np.asarray(I.pad([F(m) for m in ms], d, 0.5, r, a, 0.4), float)

# ---- the march
def march(t0, t1, step, up=0):
    B = [41, 48, 41, 48, 46, 53, 48, 43]; M = [77, 0, 81, 84, 0, 81, 77, 0, 82, 0, 86, 82, 84, 0, 79, 76]
    t, k = t0, 0
    while t < t1 - 0.05:
        if k % 2 == 0: note(t, I.brass(F(B[(k // 2) % 8] + up - 12 + 12), 0.16, 0.7, r), 0.75, -0.15)
        else: [note(t, I.pluck(F(m + up), 0.5, r, 0.25, 0.7), 0.4, 0.25) for m in ([65, 69] if (k // 2) % 8 < 4 else [65, 70] if (k // 2) % 8 < 6 else [64, 70])]
        if M[k % 16]: note(t, I.pluck(F(M[k % 16] + up), 0.75, r, 0.35, 0.8), 0.6, 0.15); note(t, I.glock(F(M[k % 16] + up), 0.25, r, 0.5), 0.25, 0.2)
        if k % 4 == 2: note(t, I.brush(0.45, r), 0.5, 0.1)
        t += step; k += 1
march(0.0, 13.0, 0.2)
for i, m in enumerate((65, 64, 62)): note(13.02 + 0.17 * i, I.pluck(F(m - 12), 0.6, r, 0.5, 0.3), 0.7)          # sleepy, then it trips
# ---- the gut lounge
def lounge(t0, t1, step=0.27):
    B = [38, 0, 45, 41, 0, 43, 44, 45, 34, 0, 41, 38, 0, 40, 43, 37]; M = [0, 77, 0, 81, 80, 0, 77, 74, 0, 74, 77, 0, 82, 81, 0, 76]
    t, k = t0, 0
    while t < t1 - 0.05:
        if B[k % 16]: note(t, I.pluck(F(B[k % 16]), 0.9, r, 0.7, 0.25), 1.1, -0.1)
        if M[k % 16]: note(t, I.vibes(F(M[k % 16]), 0.6, r, 1.0), 0.7, 0.2)
        if k % 2: note(t, I.brush(0.3, r), 0.45, 0.15)
        if k % 8 == 0: note(t, pad([50, 57, 65, 72] if k % 16 == 0 else [46, 53, 62, 69], 8 * step, 0.3), 0.5)
        t += step * (1.12 if k % 2 == 0 else 0.88); k += 1
lounge(15.5, 23.4)
for i, m in enumerate([84, 79, 76, 79, 81, 77, 72, 77]): note(23.5 + 0.33 * i, I.musicbox(F(m), 0.65, r, 1.2), 0.85, 0.15)      # the baby
# ---- shut in, turning yellow
for i in range(4): note(26.3 + 0.22 * i, I.pluck(F(38 + i), 0.8, r, 0.3, 0.4), 0.9, (-1) ** i * 0.2)
t, k = 27.75, 0
while t < 31.6:
    note(t, I.brass(F([26, 26, 27, 26, 29, 27][k % 6] + 12), 0.24, 0.8, r), 0.8, -0.1)
    if k % 2: note(t, I.vibes(F([74, 75, 80, 81, 86, 87][(k // 2) % 6]), 0.5, r, 0.5), 0.5, 0.3)
    t += 0.3; k += 1
march(31.72, 34.2, 0.2, 2); march(34.3, 35.95, 0.15, 4)
note(36.05, I.brass(F(48), 0.3, 0.8, r), 0.8); [note(36.05, I.pluck(F(m), 0.8, r, 0.6, 0.7), 0.6) for m in (64, 70, 72)]  # C7: the first bar (F) answers it

# ---- effects
wh(7.66, 0.5, -13); wh(15.3, 0.9, -11); wh(31.68, 0.5, -13)
for t in (0.72, 1.5, 2.22): ev(t, D.poof(rng(int(t * 50)), 0.35), -14); ev(t + 0.02, I.glock(F(84 + int(t * 3)), 0.6, r, 0.5), -17)
ev(0.0, G.whoosh(0.6, rng(2), 0.6, 300, 2500), -16); ev(3.16, E.chew(rng(3)), -12); ev(3.35, C.shimmer(1.2, rng(4), True, 20), -21)
for m in (89, 96): ev(FULL, I.glock(F(m), 0.9, r, 1.4), -11)
for i in range(7): ev(6.56 + 0.1 * i, C.beep(660 * 2 ** (i / 7), 0.06), -19)
for i in range(8): ev(7.75 + i * 0.222, G.boot(rng(20 + i), 0.5), -21, (-1) ** i * 0.1)
ev(8.8, E.chew(rng(5)), -14); ev(10.68, I.glock(F(93), 0.7, r, 0.8), -15); ev(10.34, D.squeak(rng(6)), -18)
ev(11.42, E.engine(1.5, rng(7), lambda t: 1100 + 500 * t), -18); ev(11.5, E.bell(rng(8), 1250, 0.8), -18); ev(12.06, E.paper_flutter(0.4, rng(9)), -18)
ev(13.56, D.rumble(0.55, rng(10)), -9); ev(13.6, E.emu_grunt(rng(11)), -12); ev(14.52, G.whoa(rng(12), 330, 0.5), -14)
ev(15.35, G.bubbles(2.1, rng(13), 9), -22)
for i in range(3): ev(18.08 + 0.09 * i, X.boing(rng(14 + i), 0.3, 300 + 60 * i), -19, (i - 1) * 0.3)
ev(18.95, I.triangle(0.6, r, 1.0), -17); ev(20.74, G.wood_crack(rng(17)), -21); ev(22.08, C.shimmer(0.6, rng(18), True, 24), -18); ev(BROWN, D.poof(rng(19), 0.4), -12); ev(BROWN + 0.04, I.glock(F(86), 0.7, r, 0.9), -15)
ev(24.1, E.emu_grunt(rng(21)), -12); ev(24.3, G.bubbles(0.5, rng(22), 14, 200, 900), -17); ev(25.06, G.clink(rng(23)), -14)
ev(SLAM, C.vault(rng(24)), -7); ev(SLAM, G.push_thump(rng(25)), -9)
for i in range(7): ev(27.6 + 0.085 * i, D.squeak(rng(30 + i)), -20, (i - 3) * 0.12)
ev(29.35, C.shimmer(0.7, rng(26), True, 16), -17); ev(30.86, G.whoa(rng(27), 360, 0.6), -13)
for i in range(7): ev(34.3 + 0.18 * i, G.boot(rng(40 + i), 0.7), -19, (-1) ** i * 0.1)
ev(34.28, E.engine(1.3, rng(28), lambda t: 1500 + 500 * t), -20); ev(36.2, G.whoosh(0.8, rng(29), 0.7, 300, 2500), -16)

drops = [(13.5, 15.28), (SLAM - 0.02, 27.72), (33.72, 34.28)]
lifts = [(3.6, FULL, 7), (20.0, 21.7, 7), (25.9, SLAM - 0.04, 8), (28.8, 31.6, 8), (34.3, 35.95, 5)]
finish(HERE, words, voice, music, sfx, drops, lifts)
