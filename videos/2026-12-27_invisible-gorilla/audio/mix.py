# Soundtrack of "You Will Miss This": npm run mix -- invisible-gorilla
# Idea: the sound plays the same trick as the picture. The dinosaur has its own dance tune (DINO). It plays very quietly under the
# counting game, where nobody notices it, and at full size in the replay, at the end and in the loop. Around it: a ticking clock for
# the test, lift music for the lift hall of 1999, a sneaky bass for the viewers, a cold music box for the scan.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, lp, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
DUR = 44.8  # = CUT[-1] in scene/story.ts
N = ns(DUR); r = rng(11); F = I.m2f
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
T = lambda w, n=1, end=False: at(words, w, n, end)

THROW, FLY = [5.2, 5.86, 6.52, 7.18, 7.84, 8.5], 0.42                 # same numbers as scene/story.ts
THUMP, FLIP = [24.55, 24.75, 24.95, 25.15, 25.35], [42.7, 43.12, 43.46, 43.8]
BEAT = 0.33                                                          # the dinosaur's dance step
DINO = [67, 0, 70, 72, 0, 72, 74, 0, 75, 74, 72, 0, 70, 0, 67, 65]     # half-beat steps, G minor strut

# ---- music
def strut(t0, t1, g, k=0, full=True):
    """the dance: tuba on the beat, off-beat plucks, the tune on vibes (+ glock when full)"""
    t = t0
    while t < t1 - 0.02:
        if k % 2 == 0: note(t, I.brass(F([43, 38, 43, 46][(k // 2) % 4] - 12), 0.24, 0.85, r), 0.8 * g, -0.1)
        else:
            for m in (58, 62, 67): note(t, I.pluck(F(m), 0.5, r, 0.25, 0.7), 0.4 * g, 0.25)
        m = DINO[k % 16]
        if m: note(t, I.vibes(F(m), 0.6, r, 0.5), 0.75 * g, 0.1); full and note(t, I.glock(F(m + 12), 0.4, r, 0.6), 0.35 * g, -0.25)
        if full and k % 4 == 2: note(t, I.snare(0.4, r), 0.3 * g, 0.1)
        t += BEAT / 2; k += 1
def clockwork(t0, t1, step=0.33, g=1.0):
    """the test: tick, tock and a curious bass that climbs"""
    t, k = t0, 0
    while t < t1 - 0.02:
        note(t, E.heel_click(rng(k % 2)), (0.32 if k % 2 else 0.5) * g, (-1) ** k * 0.3)
        note(t, I.pluck(F([43, 50, 46, 50, 44, 50, 47, 50][k % 8]), 0.8, r, 0.35, 0.35), 0.9 * g, -0.1)
        if k % 4 == 3: note(t + step / 2, I.pluck(F(62 + (k // 4) % 3), 0.5, r, 0.3, 0.7), 0.4 * g, 0.3)
        t += step; k += 1
note(0.0, I.timpani(F(43), 0.5, r, 0.9), 0.6)
clockwork(0.52, T("ready") - 0.05)
clockwork(5.2, 9.15)                                                  # ticks land on throws and catches
strut(5.86, 8.3, 0.16, 4, False)                                      # hidden: the dinosaur's tune is already here
for i in range(8): note(7.2 + i * 0.24, I.snare(0.2 + 0.05 * i, r), 0.25 + 0.05 * i, 0.15)
for i, m in enumerate([67, 71, 74, 79]): note(T("six") + 0.09 * i, I.glock(F(m + 5), 0.6, r, 1.2), 0.6, 0.2)   # "correct!"
for i, m in enumerate([48, 52, 55, 60]): note(T("six") + 0.33 * i, I.pluck(F(m), 0.8, r, 0.6, 0.6), 0.9)
for i, m in enumerate([55, 54, 53]): note(T("so") + 0.3 * i, I.pluck(F(m - 12), 0.8, r, 0.8, 0.3), 1.0)
keep, music = music, np.zeros((2, N)); strut(0, 0.8, 1.0); clip = music[:, :ns(0.8)]; music = keep
note(14.0, clip[:, ::-1], 0.9); note(14.6, clip[:, ::-1][:, ::2], 0.7)  # the tape runs backwards
strut(15.2, 17.05, 1.0)                                               # and here it is, loud
# 1999: lift music for a lift hall (lazy bossa, C major 7 -> A7 -> D minor -> G)
def lift_music(t0, t1, g=1.0):
    t, k, b = t0, 0, 0.27
    CH = [(36, [64, 67, 71]), (33, [61, 67, 71]), (38, [60, 65, 69]), (31, [59, 65, 69])]; TUNE = [79, 0, 0, 76, 0, 74, 71, 0, 73, 0, 0, 76, 0, 79, 81, 0, 77, 0, 0, 74, 0, 72, 69, 0, 71, 0, 74, 0, 77, 0, 76, 0]
    while t < t1 - 0.02:
        root, up = CH[(k // 8) % 4]
        if k % 8 in (0, 3, 4, 7): note(t, I.pluck(F(root + (7 if k % 8 in (3, 4) else 0)), 0.7, r, 0.5, 0.25), 0.9 * g, -0.1)
        if k % 8 in (2, 5):
            for m in up: note(t, I.vibes(F(m), 0.4, r, 0.4), 0.3 * g, 0.25)
        note(t, I.brush(0.35, r), (0.4 if k % 2 else 0.2) * g, 0.2)
        if TUNE[k % 32]: note(t, I.vibes(F(TUNE[k % 32]), 0.55, r, 1.0), 0.5 * g, -0.2)
        t += b; k += 1
lift_music(17.15, 23.85)
# the viewers: tiptoe bass; half of them scream
def tiptoe(t0, t1, step=0.3, base=40):
    t, k = t0, 0
    while t < t1 - 0.02: note(t, I.pluck(F(base + [0, 3, 6, 3, 7, 6, 3, 1][k % 8]), 0.8, r, 0.3, 0.4), 1.0, (-1) ** k * 0.2); k += 1; t += step
tiptoe(25.72, 29.1)
note(T("again", 2) + 0.02, np.asarray(I.pad([F(m) for m in (40, 46, 52, 58)], 0.7, 0.8, r, 0.02, 0.4), float), 1.0)
# the scan: cold pads, music box, a slow tick
for t0, ch, d in ((30.45, [45, 52, 57, 60], 2.5), (33.0, [41, 48, 53, 57], 2.2), (35.25, [40, 47, 52, 56], 1.8)): note(t0, np.asarray(I.pad([F(m) for m in ch], d, 0.5, r, 0.25, 0.6), float), 0.9)
for i, m in enumerate([81, 76, 72, 76, 83, 76, 72, 71, 77, 72, 69, 72, 81, 77, 72, 69, 80, 76]): note(30.5 + i * 0.36, I.musicbox(F(m), 0.5, r, 1.4), 0.5, (-1) ** i * 0.35)
# back on the street: tiptoe, then the dance creeps in again
tiptoe(37.0, 40.1, 0.33, 43); strut(37.33, 40.1, 0.22, 0, False)
tiptoe(41.32, 42.6, 0.165, 43)
strut(42.7, 44.0, 0.7); strut(44.02, 44.75, 1.0, 8)

# ---- effects
wh(0.12, 0.45, -14); ev(0.48, G.push_thump(rng(2)), -13)              # ball flies in, caught
for t in np.arange(1.05, 2.25, 0.16): ev(t, E.tick_pop(rng(int(t * 50))), -30)  # spinning on the finger
wh(2.5, 0.35, -21); ev(3.2, G.push_thump(rng(4)), -15)
def game(t0, k=1.0, lu=0.0):
    for i, s in enumerate(THROW):
        a = t0 + s * k; wh(a + 0.12, 0.34, -20 + lu); ev(a + FLY * k, G.push_thump(rng(10 + i)), -13 + lu, [0.4, -0.15, -0.4][i % 3])
game(0.0)
ev(9.12, G.hurrah(rng(5), 190.0, 1.0), -21, 0.3)
ev(T("six"), P.stamp(rng(6)), -14)
ev(12.86, X.boing(rng(7), 0.5, 220.0), -17, 0.4); wh(12.8, 0.4, -20)  # head pops in
ev(14.0, E.ratchet(rng(8), 1.1, 34), -20)                              # tape rewinds
ev(15.92, E.pencil(0.35, rng(9), 9.0), -15); ev(16.0, D.squeak(rng(10)), -19)
wh(17.1, 0.6, -12); ev(17.4, E.bell(rng(11), 1568.0, 1.2), -17)        # lift goes "ding"
for i, a in enumerate(np.arange(17.6, 23.0, 0.8)): ev(a, G.push_thump(rng(30 + i)), -23, (-1) ** i * 0.4)
ev(20.94, G.whoa(rng(12), 120.0, 0.6), -19); wh(20.95, 0.35, -20)
for i in range(6): ev(22.34 + i * 0.16, G.push_thump(rng(50 + i)), -17, 0.6 - 0.12 * i)      # big soft feet
ev(23.64, E.tick_pop(rng(13)), -22)
for i, a in enumerate(THUMP): ev(a, I.timpani(F(43 - (i % 2) * 2), 0.9, rng(14 + i), 0.5), -17.5, (-1) ** i * 0.15)
wh(25.7, 0.4, -20); ev(25.95, G.oof(rng(20)), -19, -0.3); ev(26.1, G.whoa(rng(21), 210.0, 0.5), -20, 0.1)
ev(T("again", 2), G.whoa(rng(22), 150.0, 0.7), -23)
wh(30.4, 0.6, -12)
for i in range(4): ev(30.7 + 1.2 * i, P.radar_ping(rng(23), 1100.0), -25)
wh(32.0, 0.6, -18)
for i in range(4): ev(34.15 + 0.06 * i, E.tick_pop(rng(60 + i)), -19, -0.3 + 0.2 * i)
ev(35.62, P.radar_ping(rng(24), 1600.0), -16); ev(36.45, P.radar_ping(rng(25), 1000.0), -20)
wh(37.0, 0.7, -11)
ev(39.98, lp(D.roar(rng(26), 0.7, 130.0), 1400), -30, 0.3)
ev(T("oh"), X.boing(rng(27), 0.6, 260.0), -18); wh(41.55, 0.6, -18)
for i, a in enumerate(FLIP): ev(a, P.stamp(rng(28 + i)), -17); ev(a + 0.02, I.glock(F(79 + [0, 3, 5, 8][i]), 0.7, rng(40), 0.8), -21)
wh(44.62, 0.5, -11)

# ---- what makes it breathe: silence in front of the line that must land, back on the hit
drops = [(9.17, T("six")), (12.3, T("dinosaur", 1, True)), (23.88, THUMP[0]), (40.1, 41.3)]
lifts = [(6.6, 9.1, 5), (38.8, 40.05, 1.5)]
finish(HERE, words, voice, music, sfx, drops, lifts)
