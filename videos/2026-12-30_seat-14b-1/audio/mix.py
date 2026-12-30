# Soundtrack of "Never Look Under Seat 14B (Part 1)": npm run mix -- seat-14b-1
# Idea: a night flight that is a little too calm. Engine hum all the way. A slow waltz on vibraphone and pizzicato in B minor whose tune keeps leaning on
# the wrong note; when he is watched it loses the tune and only creeps upward. No music for the note, the whisper and the dark. Low brass for the end card.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
from scipy.signal import butter, sosfilt
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P, time_gen as C

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
DUR = 30.0  # = CUT[-1] in scene/story.ts
GRAB, PULL, OPEN, TURN, JACKET, DOWN, HEAD, OUT, CLICK1, CLICK2, RISE, FALL, CARD = 0.42, 0.62, 4.42, 7.5, 13.05, 13.75, 18.2, 21.95, 23.72, 24.57, 25.3, 26.25, 27.0  # same as scene/story.ts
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

# ---- music
def waltz(t0, t1, step=0.27, g=1.0):
    B = [35, 35, 31, 30]; CH = [[59, 62, 66], [59, 62, 67], [59, 62, 67], [58, 61, 64]]; M = [78, 0, 77, 78, 0, 74, 79, 0, 78, 74, 0, 0, 76, 0, 75, 76, 0, 73, 74, 0, 70, 71, 0, 0]
    t, k = t0, 0
    while t < t1 - 0.02:
        b = (k // 3) % 4
        if k % 3 == 0: note(t, I.pluck(F(B[b] + 12), 0.95, r, 0.9, 0.3), 1.2 * g, -0.1)
        else:
            for m in CH[b]: note(t, I.pluck(F(m), 0.5, r, 0.3, 0.6), 0.36 * g, 0.25)
        if M[k % 24]: note(t, I.vibes(F(M[k % 24]), 0.5, r, 1.3), 0.75 * g, 0.1)
        t += step; k += 1
def creep(t0, t1, base=47, step=0.4, g=1.0):
    t, k = t0, 0
    note(t0, np.asarray(I.pad([F(35), F(42), F(48)], t1 - t0, 0.7, r, 0.5, 0.3), float), 0.8 * g)
    while t < t1 - 0.02: note(t, I.pluck(F(base + k // 2 + (12 if k % 2 else 0)), 0.9, r, 0.45, 0.5), 0.95 * g, (-1) ** k * 0.25); t += step; k += 1
waltz(0.0, 4.95)
creep(7.15, 10.3); waltz(10.35, 12.6, 0.27, 0.8); creep(12.6, 17.75, 48, 0.3)
note(OUT, I.brass(F(23 + 12), 1.0, 0.8, r), 0.7)
for i, m in enumerate((35, 41, 47, 54)): note(CARD, I.brass(F(m), 1.7, 0.9, r), 0.7, 0.1 * (i - 1)); note(CARD + 0.55, I.brass(F(m + 1), 1.6, 0.95, r), 0.6, 0.1 * (i - 1))
note(CARD, I.timpani(F(35), 0.9, r), 0.9); note(CARD + 0.55, I.timpani(F(36), 0.9, r), 0.9)
for i, m in enumerate((78, 77, 78)): note(28.6 + 0.27 * i, I.vibes(F(m), 0.5, r, 1.3), 0.8, 0.1)

# ---- engine hum: the cabin, louder outside, sinking when the power goes
tt = np.arange(N) / SR; n = sosfilt(butter(2, [70, 420], "band", fs=SR, output="sos"), rng(5).standard_normal(N)); n /= np.abs(n).max()
hum = n + 0.12 * np.sin(2 * np.pi * 92 * tt) + 0.08 * np.sin(2 * np.pi * 138.5 * tt); lvl = np.interp(tt, [0, 1.9, 2.0, 4.0, 4.15, OUT, OUT + 0.8, DUR - 0.05, DUR], [1, 1, 2.6, 2.6, 1, 1, 0.55, 0.7, 0.7])
sfx += st(hum * lvl * dbg(V - 25 - momentary_max(st(hum))))

# ---- effects
ev(0.0, E.paper_flutter(0.35, rng(1)), -20); ev(GRAB, G.push_thump(rng(2)), -17); ev(PULL, C.tear(rng(3), 0.25), -13); ev(PULL + 0.12, G.whoosh(0.3, rng(4), 0.3, 500, 3500), -18)
wh(1.95, 0.6, -12); ev(2.12, I.vibes(F(83), 0.6, r, 1.2), -18); ev(2.4, I.vibes(F(79), 0.6, r, 1.4), -18)   # cabin chime
ev(OPEN, E.paper_flutter(0.4, rng(6)), -14); ev(5.0, G.whoosh(0.3, rng(7), 0.2, 300, 2500), -15); ev(5.05, D.boom(rng(8), 1.4), -15)
for t in (5.35, 6.05, 6.75): ev(t, C.heart(rng(int(t * 9))), -10)
wh(8.25, 0.45, -13); ev(11.6, C.tick(rng(9), True), -17); ev(12.1, C.tick(rng(10)), -17)
ev(JACKET, E.flap(rng(11)), -21); ev(DOWN, G.whoosh(0.25, rng(12), 0.3, 500, 3000), -18); ev(14.1, E.paper_flutter(0.35, rng(13)), -14)
for t in (15.45, 16.7): ev(t, E.heel_click(rng(int(t * 5))), -17)
ev(HEAD, G.creak(0.55, rng(14), 90, 150), -14)
ev(21.25, C.heart(rng(15)), -11)
d = 0.9; q = np.arange(ns(d)) / SR; ev(OUT, np.sin(2 * np.pi * np.cumsum(420 * np.exp(-3.4 * q)) / SR) * np.exp(-2.2 * q) * (1 + 0.4 * np.sign(np.sin(2 * np.pi * 50 * q))), -9)  # power dies
ev(OUT, E.tank_clank(rng(16)), -13)
for t in (22.45, 22.9, 23.1): ev(t, X.blink(rng(int(t * 10))), -16)
for t, p in ((CLICK1, -0.4), (CLICK2, 0.4)): ev(t, E.heel_click(rng(int(t * 3))), -5, p); ev(t + 0.015, G.clink(rng(int(t * 7)), 2300, 0.2), -9, p); ev(t + 0.09, G.whoosh(0.25, rng(int(t * 11)), 0.2, 600, 3500), -19, p)
ev(RISE, G.creak(0.4, rng(18), 100, 190), -15); ev(RISE + 0.1, E.flap(rng(19)), -19)
wh(26.1, 0.5, -13); ev(FALL + 0.1, E.paper_flutter(0.6, rng(20)), -17); ev(FALL + 0.75, G.push_thump(rng(21)), -14); ev(CARD, D.boom(rng(22), 1.6), -10); ev(CARD + 0.55, P.stamp(rng(23)), -10)

drops = [(4.95, 7.1), (18.75, 20.95), (24.6, CARD - 0.01)]
lifts = [(2.6, 4.94, 3), (14.1, 17.7, 5)]
finish(HERE, words, voice, music, sfx, drops, lifts)
