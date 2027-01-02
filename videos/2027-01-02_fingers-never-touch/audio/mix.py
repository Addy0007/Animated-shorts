# Soundtrack of "What If You Zoomed In Until Your Fingers Touched?": npm run mix -- fingers-never-touch
# Idea: a con man's caper in D minor (sneaky pizzicato, finger-snap ticks) for the bet. It swells into mountain brass, tumbles down a run of bells
# in the dive, and turns into a slow, dark music box between the atoms. The hugs get three bars of sunny waltz; the caper comes back for the money.
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", "..", "..")
sys.path[:0] = [os.path.join(ROOT, "tools", "audio"), os.path.join(ROOT, "src", "library", "sounds")]
from dsp import SR, ns, rng, dbg, place, pan, integrated, momentary_max, read_wav, st
from master import at, finish
import instruments as I, sfx_gen as G, dino_gen as D, emu_gen as E, xmas_gen as X, phone_gen as P, time_gen as C

words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
DUR = 46.6  # times below: same as scene/story.ts
BET, EDGE, BUMP, REFUSE, SHOVE, CALLS, HUG, FIVE, KISS, NO, PAYS, SLAP = 3.63, 22.62, 26.4, 29.5, 31.5, 35.2, 36.45, 37.4, 38.46, 40.14, 41.49, 42.79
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
wh = lambda t, d=0.5, lu=-14: ev(max(0, t - 0.3 * d), G.whoosh(d, rng(int(t * 77)), 0.3, 250, 2800), lu)  # peaks on the cut

# ---- the caper: creeping bass, off-beat chords, a cheeky answer on the vibes
BASS = [38, 45, 41, 45, 38, 45, 43, 44, 46, 41, 38, 41, 45, 40, 37, 40]
LEAD = [0, 74, 0, 77, 76, 0, 74, 0, 0, 70, 0, 74, 73, 0, 69, 0, 0, 74, 77, 81, 80, 0, 77, 0, 82, 0, 81, 77, 76, 73, 69, 0]
def caper(t0, t1, step=0.29, up=0):
    t, k = t0, 0
    while t < t1 - 0.05:
        b = BASS[(k // 2) % 16]
        if k % 2 == 0: note(t, I.pluck(F(b + up), 0.9, r, 0.5, 0.3), 1.1, -0.1)
        else: note(t, I.pluck(F(b + 24 + up), 0.5, r, 0.18, 0.7), 0.5, 0.25); note(t, C.tick(rng(k), True), 0.3, 0.3)
        m = LEAD[k % 32]
        if m: note(t, I.vibes(F(m + up), 0.7, r, 0.5), 0.75, 0.15)
        t += step * (1.1 if k % 2 == 0 else 0.9); k += 1
caper(0.0, 8.1); caper(13.9, 15.4, 0.26, 2); caper(41.0, 42.35); caper(43.7, 45.15, 0.27)
# ---- skin mountains: wide brass
for t, ch in ((9.5, (38, 50, 57, 62, 66)), (11.35, (43, 50, 59, 62, 67)), (12.3, (45, 52, 57, 61, 64))):
    for m in ch: note(t, I.brass(F(m), 1.35 if t > 11 else 1.75, 0.6, r), 0.34)
    note(t, I.timpani(F(38 if t < 10 else 43), 0.7, r, 1.4), 0.6)
for i, t in enumerate(np.arange(9.9, 13.7, 0.3)): note(t, I.pluck(F((62, 66, 69, 74)[i % 4]), 0.6, r, 0.4, 0.5), 0.45, 0.2)
# ---- the dive: bells tumble down, slower and slower
t, k = 15.6, 0
while t < 19.3:
    note(t, I.glock(F(98 - (k * 2) % 24 - k // 6), 0.6, r, 0.7), 0.5, 0.3 * (-1) ** k); k % 4 or note(t, I.pluck(F(50 - k // 4), 0.8, r, 0.6, 0.3), 0.9)
    t += 0.1 + 0.006 * k; k += 1
# ---- between the atoms: music box in the dark
def dark(t0, t1, step=0.42, tense=False):
    for j, t in enumerate(np.arange(t0, t1 - 0.1, step)):
        note(t, I.musicbox(F((74, 81, 77, 76, 69, 73, 74, 65)[j % 8] + (j // 4 if tense else 0)), 0.7, r, 1.3), 0.8, 0.2); j % 2 or note(t, I.pluck(F((38, 41, 43, 37)[(j // 2) % 4]), 0.8, r, 0.8, 0.2), 0.8)
for t, d, ch in ((19.4, 2.9, (38, 50, 57, 65)), (22.7, 4.6, (34, 50, 58, 65)), (27.35, 3.6, (37, 49, 55, 64))): note(t, np.asarray(I.pad([F(m) for m in ch], d, 0.5, r, 0.4, 0.5), float), 0.45)
dark(20.35, 22.2); dark(22.75, 27.2); dark(27.35, 31.0, 0.26, True)
for i, t in enumerate(np.arange(28.6, 31.0, 0.1)): note(t, I.brush(0.25 + 0.02 * i, r), 0.45, 0.1)
caper(32.4, 35.0, 0.24, 5)
# ---- hugs: sunny waltz
for i, t in enumerate(np.arange(35.85, 39.55, 0.24)):
    b = (41, 46, 43, 48, 41)[(i // 3) % 5]; note(t, I.pluck(F(b if i % 3 == 0 else b + 16), 0.8, r, 0.4, 0.4), 1.0 if i % 3 == 0 else 0.5)
    note(t, I.glock(F((77, 81, 84, 82, 86, 82, 79, 82, 86, 84, 88, 84)[i % 12]), 0.5, r, 0.6), 0.4, 0.2)
for m in (37, 49, 55, 58): note(NO, I.brass(F(m), 0.5, 0.9, r), 0.5)
for m in (50, 57, 62, 66): note(45.95, I.pluck(F(m), 0.9, r, 0.6, 0.5), 0.8)

# ---- effects
ev(0.0, G.creak(0.9, rng(2), 90, 260), -19); ev(1.6, D.squeak(rng(3)), -18); ev(BET, E.paper_flutter(0.3, rng(4)), -15); ev(BET + 0.02, I.triangle(0.7, r, 0.9), -17)
ev(6.6, G.hurrah(rng(5), 130, 1.0), -21, 0.3); wh(8.3, 0.7, -16); wh(9.5, 0.6, -12); ev(10.4, G.breeze(2.6, rng(6)), -22)
ev(12.75, X.boing(rng(7), 0.35, 420), -18, -0.3); ev(14.1, D.squeak(rng(8)), -20); wh(15.6, 0.7, -12); ev(15.9, G.whoosh(2.8, rng(9), 0.4, 200, 1500), -17)
for i in range(7): ev(15.95 + 0.17 * i, G.bubbles(0.18, rng(20 + i), 30), -19, 0.5 * (-1) ** i)
for i in range(6): ev(17.3 + 0.2 * i, G.clink(rng(30 + i)), -19, 0.5 * (-1) ** i)
ev(19.45, P.radar_ping(rng(40)), -16); ev(20.87, I.glock(F(93), 0.7, r, 0.8), -18); ev(21.85, E.pencil(0.5, rng(41)), -18)
ev(EDGE, D.glass_tap(rng(42)), -13); ev(EDGE + 0.02, D.poof(rng(43), 0.4), -14); ev(23.74, C.shimmer(1.3, rng(44)), -18)
for i in range(3): ev(BUMP - 0.3 + 0.13 * i, E.emu_step(rng(45 + i)), -18)
wh(BUMP, 0.45, -13); ev(26.8, X.boing(rng(48), 0.5, 200), -17); ev(28.3, G.creak(1.0, rng(49), 60, 200), -17); ev(REFUSE, E.emu_grunt(rng(50)), -17); ev(30.3, G.creak(0.9, rng(51), 90, 330), -16)
ev(SHOVE, D.boom(rng(52), 1.3), -8); ev(SHOVE + 0.02, X.boing(rng(53), 0.7, 150), -13); wh(SHOVE + 0.25, 0.6, -14)
ev(33.03, D.squeak(rng(54), 300), -16); ev(33.5, X.sizzle(0.45, rng(55)), -16); ev(34.2, P.phone_ring(0.45, rng(56)), -17); ev(34.75, P.pickup(rng(57)), -17); ev(CALLS, I.glock(F(96), 0.9, r, 0.9), -14)
wh(35.8, 0.5, -14); ev(HUG, G.push_thump(rng(58)), -15); ev(FIVE, G.wood_crack(rng(59)), -12); ev(KISS, E.tick_pop(rng(60)), -12); ev(KISS + 0.1, I.glock(F(98), 0.6, r, 0.8), -19)
ev(NO, P.buzzer(0.4, rng(61)), -13); wh(40.9, 0.5, -14); ev(PAYS, E.paper_flutter(0.35, rng(62)), -15)
ev(SLAP - 0.12, G.whoosh(0.2, rng(63), 0.6, 500, 3500), -14); ev(SLAP, G.wood_crack(rng(64)), -7); ev(SLAP + 0.01, G.push_thump(rng(65)), -11); ev(43.3, G.crickets(0.45, rng(66)), -20); ev(44.55, I.triangle(0.6, r, 0.8), -18); ev(45.45, D.squeak(rng(67)), -18)

drops = [(22.25, EDGE + 0.05), (31.05, SHOVE), (42.4, 43.7), (45.2, 45.95)]
lifts = [(7.4, 8.9, 4), (28.1, 31.0, 5)]
finish(HERE, words, voice, music, sfx, drops, lifts)
