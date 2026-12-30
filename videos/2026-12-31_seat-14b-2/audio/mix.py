# Soundtrack of "Seat 14A Got the Same Note (Part 2)": npm run mix -- seat-14b-2
# Idea: the waltz of Part 1 is gone; two agents walk in on a sly swing in D minor (walking pizzicato bass, finger-snap brush, vibraphone). It trips over every
# awkward pause. A galloping chase to the cockpit. Then a cheerful little music-box tune for the Ghost, who has won. Wind, then the dive.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
from scipy.signal import butter, sosfilt
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P, time_gen as C

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
DUR = 40.0  # = CUT[-1] in scene/story.ts
ON, WHAT, QMARK, SAME, DING, HELLO, FROZEN, BANG, KICK, TILT, BLACK = 3.35, 6.05, 10.0, 15.6, 21.2, 23.76, 25.0, 28.0, 28.6, 38.2, 39.6  # same as scene/story.ts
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
def swing(t0, t1, beat=0.42, g=1.0, lead=True):
    B = [38, 41, 45, 47, 48, 47, 45, 41, 43, 46, 50, 46, 45, 44, 43, 40]; M = [0, 74, 77, 0, 80, 79, 77, 74, 0, 0, 82, 81, 0, 76, 73, 0]; t, k = t0, 0
    while t < t1 - 0.02:
        note(t, I.pluck(F(B[k % 16]), 0.95, r, 0.55, 0.3), 1.2 * g, -0.1)
        if k % 2: note(t, I.brush(0.5, r), 0.5 * g, 0.2); note(t, C.tick(rng(k)), 0.22 * g, 0.3); [note(t + beat * 0.66, I.vibes(F(m), 0.4, r, 0.5, 0.25), 0.3 * g, 0.25) for m in (65, 69, 72)]
        if lead and M[k % 16]: note(t + (beat * 0.66 if k % 3 == 1 else 0), I.vibes(F(M[k % 16]), 0.6, r, 1.0), 0.7 * g, 0.1)
        t += beat; k += 1
def stab(t, ms, l=0.5, g=0.7): [note(t, I.brass(F(m), l, 0.95, r), g, 0.08 * i) for i, m in enumerate(ms)]
note(0.0, np.asarray(I.pad([F(38), F(45), F(56)], 3.2, 0.7, r, 0.3, 0.1), float), 0.8)
for i in range(8): note(0.1 + 0.4 * i, I.pluck(F(50 + i), 0.9, r, 0.4, 0.5), 0.9, (-1) ** i * 0.25)
stab(ON, (50, 57, 62, 65)); note(ON, I.timpani(F(38), 0.9, r), 0.8); stab(4.42, (51, 58, 63, 66), 0.4)
for i, m in enumerate((62, 61)): note(6.85 + 0.17 * i, I.pluck(F(m), 0.9, r, 0.4, 0.6), 0.9)
swing(7.3, 15.3); stab(QMARK, (44, 50, 56), 0.35, 0.5); note(16.85, I.vibes(F(73), 0.6, r, 1.2), 0.8); swing(17.0, 19.0, 0.42, 0.8, False)
stab(20.2, (38, 44, 50, 53), 0.9, 0.8); note(20.2, I.timpani(F(38), 0.9, r), 0.8)
stab(FROZEN + 0.75, (50, 56, 62, 65), 0.35)
t, k = 26.0, 0
while t < BANG - 0.02:
    note(t, I.pluck(F(38 + [0, 0, 7, 0, 8, 0, 7, 5][k % 8] + k // 8), 0.95, r, 0.25, 0.6), 1.1, -0.1); note(t, I.snare(0.5 if k % 4 == 2 else 0.22, r), 0.5, 0.1)
    if k % 2 == 0: note(t, I.brass(F(62 + [0, 3, 6, 5][(k // 2) % 4] + k // 8), 0.16, 0.8, r), 0.45, 0.2)
    t += 0.125; k += 1
stab(KICK, (38, 50, 57, 62), 0.6, 0.8); note(KICK, I.cymbal(0.7, r, 1.4), 0.45)
GH = [86, 0, 90, 93, 91, 0, 90, 88, 86, 0, 85, 88, 86, 0, 0, 0]
for i in range(14):  # the Ghost's happy tune
    t = 31.05 + 0.21 * i
    if GH[i % 16]: note(t, I.musicbox(F(GH[i % 16] - 12), 0.7, r, 1.0), 0.95, 0.15)
    if i % 2 == 0: note(t, I.pluck(F([50, 57, 54, 57][(i // 2) % 4]), 0.6, r, 0.3, 0.5), 0.6, -0.15)
for i, m in enumerate((62, 61, 60, 59)): note(36.2 + 0.36 * i, I.pluck(F(m), 0.9, r, 0.5, 0.5), 1.0, 0.0)
for i in range(11): t = TILT + 0.125 * i; stab(t, (50 + i, 56 + i), 0.14, 0.6); note(t, I.snare(0.4 + 0.05 * i, r), 0.5)

# ---- cabin hum, wind in the cockpit
tt = np.arange(N) / SR; nz = rng(5).standard_normal(N)
hum = sosfilt(butter(2, [70, 420], "band", fs=SR, output="sos"), nz); hum /= np.abs(hum).max(); hum = hum + 0.12 * np.sin(2 * np.pi * 92 * tt)
sfx += st(hum * np.interp(tt, [0, ON, ON + 0.05, KICK, 29.7, 31.5, 33.2, BLACK, BLACK + 0.02], [0.6, 0.6, 1, 1, 0.8, 0.4, 0.8, 1.2, 0]) * dbg(V - 25 - momentary_max(st(hum))))
wind = sosfilt(butter(2, [350, 1500], "band", fs=SR, output="sos"), nz) * (1 + 0.45 * np.sin(2 * np.pi * 0.45 * tt) + 0.2 * np.sin(2 * np.pi * 1.3 * tt))
sfx += st(wind * np.interp(tt, [KICK, KICK + 0.1, 31.4, 31.6, 33.1, 33.3, 36, TILT, BLACK, BLACK + 0.02], [0, 0.9, 0.9, 1.3, 1.3, 0.6, 0.7, 1.0, 1.8, 0]) * dbg(V - 18 - momentary_max(st(wind))))

# ---- effects
ev(0.02, E.paper_flutter(0.35, rng(1)), -15); ev(1.75, C.heart(rng(2)), -13); ev(2.6, C.heart(rng(3)), -12)
ev(ON, E.tank_clank(rng(4)), -10); ev(ON + 0.05, C.beep(880, 0.08), -20); ev(4.42, G.whoosh(0.3, rng(5), 0.3, 400, 3000), -14); ev(4.5, G.clink(rng(6), 3100, 0.3), -14)
ev(5.75, X.blink(rng(7)), -13); ev(8.0, G.whoosh(0.2, rng(8), 0.3, 600, 3500), -20); wh(8.9, 0.45, -13); ev(8.98, E.paper_flutter(0.35, rng(9)), -16); ev(QMARK, X.boing(rng(10), 0.4, 320), -14)
ev(12.95, C.beep(1320, 0.09), -14); ev(13.07, C.beep(1760, 0.12), -14); ev(15.3, C.beep(1320, 0.09), -15); ev(15.42, C.beep(1760, 0.12), -15); ev(17.45, E.paper_flutter(0.4, rng(11)), -16)
ev(DING, I.vibes(F(83), 0.8, r, 1.4), -9); ev(DING + 0.28, I.vibes(F(79), 0.8, r, 1.6), -9); ev(21.65, P.pickup(rng(12)), -16); ev(FROZEN + 0.72, G.whoa(rng(13), 260, 0.4), -16)
wh(26.0, 0.5, -12)
for i in range(12): ev(26.08 + 0.12 * i, G.boot(rng(20 + i), 1.0), -14, 0.15 * (-1) ** i)
ev(BANG, G.push_thump(rng(33)), -8); ev(BANG, G.rattle(0.25, rng(34)), -16); ev(KICK, G.wood_crack(rng(35)), -7); ev(KICK, D.boom(rng(36), 1.0), -11); ev(KICK + 0.35, G.creak(0.4, rng(37), 120, 80), -17)
ev(29.75, P.pickup(rng(38)), -15); wh(31.5, 0.5, -12); ev(31.6, E.flap(rng(39)), -14); ev(31.85, G.flag_flutter(1.2, rng(40)), -18); ev(33.2, E.paper_flutter(0.6, rng(41)), -14); ev(33.24, P.stamp(rng(42)), -13)
ev(36.6, X.blink(rng(43)), -17); ev(TILT, G.creak(1.2, rng(44), 60, 140), -9); ev(TILT + 0.2, G.whoa(rng(45), 320, 0.6), -13, -0.3); ev(TILT + 0.35, G.whoa(rng(46), 190, 0.7), -13, 0.3)
q = np.arange(ns(BLACK - TILT)) / SR; ev(TILT, np.sin(2 * np.pi * np.cumsum(900 - 420 * q) / SR) * np.linspace(0.3, 1, len(q)) * (1 + 0.3 * np.sin(2 * np.pi * 7 * q)), -12)  # the dive

drops = [(4.95, 6.8), (18.95, 20.19), (33.7, 36.15), (37.6, TILT - 0.01)]
lifts = [(13.0, 15.3, 3), (26.0, BANG, 4), (TILT, BLACK, 4)]
finish(HERE, words, voice, music, sfx, drops, lifts)
