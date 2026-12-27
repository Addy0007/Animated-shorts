# Soundtrack of "Never Steal From a Sleeping Man (Part 2)": npm run mix -- life-watch-2
# Idea: starts inside the rush that ended Part 1 and stops dead at zero. Then a trickster's tango: sly, plucked, very pleased with itself. March for
# the arrest, no music under the sentence and the punchline. Part 1's sleepy music box for the years, Part 1's clock when the next kid runs in.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P, time_gen as C

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
DUR = 41.0  # = CUT[-1] in scene/story.ts
EYES, SNATCH, OFFT, REVEAL, BAIT, STAMP, COAT, SIT, WINK = 4.22, 5.14, 7.42, 10.72, 19.68, 24.72, 29.72, 31.3, 40.25  # same moments as scene/story.ts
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
def tango(t0, t1, step=0.21, g=1.0, lead=True):
    """D minor, sneaky: bass on 1, 4, 7 of eight, off-beat chords, a tune that slides up a half step"""
    B = [38, 38, 43, 45]; CH = [[62, 65, 69], [62, 65, 69], [62, 67, 70], [61, 64, 67]]; M = [74, 73, 74, 0, 77, 0, 76, 0, 74, 0, 69, 0, 0, 68, 69, 0, 79, 78, 79, 0, 82, 0, 81, 0, 79, 0, 76, 0, 73, 0, 74, 0]
    t, k = t0, 0
    while t < t1 - 0.02:
        b = (k // 8) % 4
        if k % 8 in (0, 3, 6): note(t, I.pluck(F(B[b] + (7 if k % 8 == 6 else 0)), 0.9, r, 0.5, 0.3), 1.1 * g, -0.1)
        if k % 8 in (2, 4, 7):
            for m in CH[b]: note(t, I.pluck(F(m), 0.6, r, 0.25, 0.7), 0.33 * g, 0.25)
        if lead and M[k % 32]: note(t, I.vibes(F(M[k % 32]), 0.35, r, 0.6), 0.6 * g, 0.1); note(t, I.pluck(F(M[k % 32]), 0.7, r, 0.3, 0.8), 0.45 * g, 0.1)
        if k % 2 == 0: note(t, C.tick(rng(k), k % 4 == 0), 0.16 * g, 0.4)
        if k % 8 == 4: note(t, I.brush(0.4, r), 0.35 * g, 0.1)
        t += step; k += 1
t, k = 0.0, 0
while t < 1.68: note(t, I.pluck(F(58 + k // 4 + [0, 3, 7, 12][k % 4]), 0.9, r, 0.3, 0.8), 0.9, (-1) ** k * 0.3); k % 4 == 0 and note(t, I.brass(F(38 + k // 4), 0.3, 0.9, r), 0.9); t += 0.115; k += 1
for i, m in enumerate((62, 65, 68, 74)): note(EYES + 0.07 * i, I.pluck(F(m), 0.9, r, 0.8, 0.7), 0.9, 0.1 * i)
tango(5.2, 9.6)
note(9.6, np.asarray(I.pad([F(m) for m in (50, 56, 62)], 1.0, 0.7, r, 0.3, 0.1), float), 0.8)
for m, l in ((38, 1.1), (45, 1.1), (50, 1.1), (53, 1.1)): note(REVEAL, I.brass(F(m), l, 0.95, r), 0.75, 0.0)                         # ta-daa
note(REVEAL, I.cymbal(0.6, r, 1.4), 0.4); tango(12.15, 17.3, 0.21)
SL = [81, 77, 74, 77, 79, 76, 72, 76, 77, 74, 70, 74, 76, 73, 69, 73]; PD = ([50, 57, 65], [48, 55, 64], [46, 53, 62], [45, 52, 61])
def lullaby(t0, n, step=0.4, g=1.0):
    for i in range(n): note(t0 + i * step, I.musicbox(F(SL[i % 16]), 0.6, r, 1.4), 0.8 * g, 0.15); i % 4 == 0 and note(t0 + i * step, np.asarray(I.pad([F(m) for m in PD[(i // 4) % 4]], step * 4, 0.4, r, 0.2, 0.4), float), 0.6 * g)
lullaby(17.35, 5)
for m in (38, 44, 50): note(BAIT, I.brass(F(m), 0.6, 0.95, r), 0.8)
def march(t0, t1, step, g=1.0, base=38):
    t, k = t0, 0
    while t < t1 - 0.02:
        note(t, I.brass(F(base + [0, 0, 3, 0, -2, -2, 1, -4][k % 8]), step * 0.8, 0.9, r), 0.85 * g, -0.1); note(t, I.snare(0.5, r), 0.45 * g, 0.1); note(t + step / 2, I.snare(0.25, r), 0.3 * g, 0.1); k % 2 == 0 and note(t, I.timpani(F(base), 0.6, r, 0.7), 0.5 * g)
        t += step; k += 1
march(20.5, 23.85, 0.29)
note(28.02, I.vibes(F(86), 0.6, r, 1.2), 0.9)
tango(28.95, 31.2, 0.21, 0.9)
lullaby(31.9, 8, 0.4)
def clockwork(t0, t1, step=0.25, g=1.0):
    B = [38, 45, 41, 45, 36, 43, 40, 43]; M = [74, 0, 77, 76, 74, 0, 69, 0, 72, 0, 76, 74, 72, 0, 67, 0]; t, k = t0, 0
    while t < t1 - 0.02:
        note(t, C.tick(rng(k), k % 2 == 0), 0.24 * g, (-1) ** k * 0.3); k % 2 == 0 and note(t, I.pluck(F(B[(k // 2) % 8]), 0.85, r, 0.5, 0.3), 1.0 * g, -0.1)
        if M[k % 16]: note(t, I.pluck(F(M[k % 16]), 0.7, r, 0.4, 0.7), 0.6 * g, 0.2)
        t += step; k += 1
clockwork(35.1, 39.55)
for i, m in enumerate((74, 80, 86)): note(WINK + 0.09 * i, I.pluck(F(m), 0.9, r, 0.4, 0.8), 0.9, 0.1 * i)

# ---- effects
wh(12.1, 0.5, -12); wh(20.45, 0.5, -12); wh(35.05, 0.5, -16)
ev(0.0, C.shimmer(1.5, rng(1)), -15)
for t in (1.78, 2.12): ev(t, C.beep(1480, 0.1), -13)
ev(2.5, C.alarm(0.6), -13); ev(EYES, X.blink(rng(2)), -12)
ev(SNATCH, G.push_thump(rng(3)), -10); ev(SNATCH + 0.05, G.whoa(rng(10), 330, 0.4), -18)
ev(6.98, E.wire_twang(rng(4)), -19); ev(OFFT, G.whoosh(0.35, rng(5), 0.3, 500, 4000), -14); ev(8.02, C.drop(rng(6)), -14); ev(8.88, X.boing(rng(7), 0.4, 300), -18)
ev(REVEAL - 0.05, G.whoosh(0.5, rng(8), 0.2, 250, 3000), -10); ev(REVEAL + 0.35, E.heel_click(rng(9)), -13); ev(REVEAL + 0.5, E.flap(rng(12)), -17)
ev(14.55, C.tear(rng(13), 0.2), -20); ev(14.9, C.beep(220, 0.25), -17)
for t in (17.5, 18.4): ev(t, C.snore(rng(int(t * 10))), -18, 0.2)
ev(BAIT, X.boing(rng(15), 0.5, 260), -13); ev(BAIT + 0.2, X.blink(rng(16)), -16)
ev(20.5, C.siren(8.2), -22)
for i in range(3): ev(20.52 + 0.14 * i, G.boot(rng(20 + i), 1.0), -15)
ev(20.88, G.push_thump(rng(17)), -12); ev(21.64, G.rattle(0.3, rng(18)), -15)
ev(23.95, E.paper_flutter(0.6, rng(19)), -14); ev(STAMP, P.stamp(rng(23)), -5); ev(STAMP, D.boom(rng(24), 1.0), -12)
ev(COAT - 0.4, G.whoosh(0.5, rng(25), 0.5, 200, 1800), -14); ev(COAT, G.push_thump(rng(26)), -11); ev(SIT, G.push_thump(rng(27)), -10); ev(SIT + 0.05, G.creak(0.3, rng(28)), -16)
for i, t in enumerate((33.2, 33.65, 34.1, 34.55)): ev(t, C.tick(rng(i), True), -11); ev(t, I.glock(F(74 + 3 * i), 0.6, r, 0.6), -16)
ev(33.2, C.shimmer(1.7, rng(29), False, 14), -21)
for i in range(6): ev(35.4 + 0.18 * i, G.boot(rng(30 + i), 0.8), -17, -0.5 + 0.08 * i)
ev(36.55, E.brake_squeak(rng(36), 0.25), -18)
for i in range(3): ev(37.2 + 0.24 * i, C.beep(1480, 0.1), -14)
for t in (35.9, 38.75): ev(t, C.snore(rng(int(t * 10))), -18, 0.2)
ev(WINK, X.blink(rng(37)), -10); ev(WINK + 0.12, I.glock(F(98), 0.8, r, 1.0), -12)

drops = [(1.8, EYES - 0.01), (19.2, BAIT - 0.01), (23.9, 28.0), (39.55, WINK - 0.01)]
drops[2] = (25.55, 28.0)
lifts = [(9.6, REVEAL - 0.01, 4), (21.9, 23.88, 4)]
finish(HERE, words, voice, music, sfx, drops, lifts)
