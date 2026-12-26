# Soundtrack: Adam voice + a sunny ukulele-style pluck tune with a ticking clock that stops dead on "Click", near silence with
# crickets, a lonely music box for the Moon, low pads as Earth drifts, icy glock for the freeze, a bubbly bass groove at the vents,
# then the sunny tune slows down and ends on a question. Whooshes peak on the designed transitions. About -15 LUFS.
import json, os, sys
import numpy as np
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "audio"))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "src", "library", "sounds"))
from dsp import SR, ns, rng, dbg, place, pan, fades, integrated, momentary_max, true_peak, read_wav, write_wav, st
import instruments as I
import sfx_gen as G
import dino_gen as D
import emu_gen as E
import xmas_gen as X
import phone_gen as P

DUR = 1239 / 30
N = ns(DUR)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
assert sr == SR
voice = np.zeros(N); v = x.mean(0); voice[:min(N, len(v))] = v[:N]; voice = st(voice)
V = integrated(voice)
r = rng(26)
F = I.m2f

music = np.zeros((2, N))
def note(t, y, g=1.0, p=0.0):
    if 0 <= t < DUR:
        place(music, pan(y, p) if np.asarray(y).ndim == 1 else y, t, g)
BEAT = 0.31
chords = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [59, 62, 67])]
tune = [76, 0, 79, 76, 72, 0, 74, 76, 77, 0, 76, 74, 71, 0, 74, 0]
def sunny(t0, t1, k=0, beat=BEAT, slow=0.0):
    t = t0
    while t < t1:
        root, up = chords[(k // 4) % 4]
        if k % 2 == 0: note(t, I.pluck(F(root - 12 + (7 if k % 4 == 2 else 0)), 0.8, r, 0.6, 0.3), 0.95, -0.15)
        for j, m in enumerate(up): note(t + 0.012 * j + (0.0 if k % 2 else 0.155), I.pluck(F(m), 0.5, r, 0.35, 0.6), 0.4, 0.25)
        if k % 2: note(t, I.brush(0.4, r), 0.5, 0.1)
        if tune[k % 16]: note(t, I.glock(F(tune[k % 16]), 0.4, r, 0.7), 0.4, -0.3)
        beat *= 1 + slow; t += beat; k += 1
# pop, a beat of nothing, then the clueless sunny day, faster as the clock runs down, cut dead on the click
note(0.0, I.timpani(F(36), 0.5, r, 1.0), 0.6)
sunny(1.87, 9.2); sunny(9.25, 12.4, 0, 0.27); sunny(12.5, 14.9, 0, 0.23)
# moon: music box
for i, m in enumerate([76, 72, 69, 67, 64, 60]): note(16.5 + i * 0.6, I.musicbox(F(m), 0.45, r, 1.6), 0.5, 0.2)
# drift: big pads
for t0, ch, d in ((20.3, [36, 43, 51, 55], 1.6), (21.75, [32, 44, 51, 56, 60], 2.0), (23.6, [34, 46, 53, 58, 62], 2.4), (25.9, [33, 45, 52, 57], 2.2), (28.2, [29, 41, 48, 53], 2.0)):
    note(t0, np.asarray(I.pad([F(m) for m in ch], d, 0.55, r, 0.15, 0.8), float), 1.0)
for i in range(8): note(23.65 + i * 0.27, I.timpani(F(34), 0.5, r, 0.5), 0.55)
for i, m in enumerate([88, 83, 81, 76, 88, 83, 81, 76, 72]): note(25.95 + i * 0.46, I.glock(F(m), 0.4, r, 1.4), 0.4, (-1) ** i * 0.4)
# vent party: bouncy off-beat groove
g0, k = 31.5, 0
while g0 + k * 0.227 < 36.7:
    t = g0 + k * 0.227; root = [45, 45, 41, 43][(k // 8) % 4]
    if k % 2 == 0: note(t, I.pluck(F(root - 12 + [0, 0, 7, 12][(k // 2) % 4]), 0.9, r, 0.4, 0.3), 1.1)
    else:
        for m in (root + 12, root + 15 + (root != 45), root + 19): note(t, I.vibes(F(m), 0.45, r, 0.4), 0.4, 0.2)
    if k % 4 == 2: note(t, I.snare(0.4, r), 0.35)
    if k % 8 in (0, 3, 6): note(t, I.vibes(F([81, 84, 88, 84, 79][(k // 3) % 5]), 0.5, r, 0.5), 0.5, -0.3)
    k += 1
# the tune comes back, slows down, hangs
sunny(36.9, 39.8, 0, 0.3, 0.035)
for m in (59, 65, 68, 74): note(40.15, I.vibes(F(m), 0.5, r, 1.4), 0.6)

sfx = np.zeros((2, N))
def ev(t, y, lu, p=0.0):
    y = np.asarray(y, float)
    y = pan(y, p) if y.ndim == 1 else y
    m = momentary_max(y)
    if np.isfinite(m):
        place(sfx, y * dbg(V + lu - m), t, 1.0)

wh = lambda t0, d=0.5, lu=-15: ev(max(0, t0 - 0.3 * d), G.whoosh(d, rng(int(t0 * 77)), 0.3, 250, 2800), lu)
pop = lambda t0, lu=-15: ev(t0, E.tick_pop(rng(int(t0 * 100))), lu)
for t0 in (1.85, 20.4, 30.2, 36.85, 40.65): wh(t0, 0.6, -14)           # designed transitions
for t0 in (3.45, 5.6, 7.7, 9.25, 10.95, 12.48, 13.3, 14.2, 23.6, 25.82, 35.0): wh(t0, 0.3, -23)
# the sun swells and pops
ev(0.1, D.squeak(rng(1), 420), -20); ev(0.42, D.squeak(rng(2), 560), -19); ev(0.64, D.squeak(rng(3), 720), -18)
ev(0.83, D.poof(rng(4)), -8); ev(0.84, E.emu_boom(rng(5), 1.0), -11); ev(0.91, X.jingle(rng(6), 9), -18); ev(1.3, P.stamp(rng(7)), -13)
# the clock ticks all day, faster and faster
t = 2.2
while t < 12.4:
    ev(t, E.heel_click(rng(int(t * 90))), -24); t += 0.42 - 0.27 * (t - 2.2) / 10.2
ev(2.4, D.squeak(rng(8), 900), -26)
for i in range(6): ev(3.6 + i * 0.3, D.squeak(rng(20 + i), 900 + 120 * (i % 3)), -23, (i - 3) / 4)
ev(5.6, G.bird_chirps(3.8, rng(9), 1.2), -25, 0.4); ev(7.7, G.bubbles(1.5, rng(10), 26), -24, -0.4)
ev(9.95, D.poof(rng(11), 0.35), -13); ev(10.0, D.squeak(rng(12), 300), -17); pop(10.4)
for i in range(6): wh(11.02 + i * 0.15, 0.16, -25)
for t0, m in ((12.5, 60), (13.3, 60), (14.24, 67)): ev(t0, P.stamp(rng(int(t0))), -13); ev(t0, I.timpani(F(m - 24), 0.6, r, 0.7), -14)
# CLICK, then nothing but crickets and two blinks
ev(14.95, E.heel_click(rng(13)), -8); ev(14.955, E.ratchet(rng(14), 0.06), -14); ev(15.3, G.crickets(1.3, rng(15)), -27)
for t0 in (15.27, 15.57, 16.0): ev(t0, X.blink(rng(int(t0 * 10))), -17)
pop(16.8, -17); ev(17.76, E.heel_click(rng(16)), -9); ev(17.86, G.whoa(rng(17), 330, 0.4), -19)
ev(19.05, D.squeak(rng(18), 500), -21); ev(19.12, X.boing(rng(19), 0.6, 260), -18)
# tether strains and snaps, Earth goes
ev(20.7, G.creak(1.0, rng(20)), -18); ev(21.72, E.wire_twang(rng(21)), -10); ev(21.74, E.emu_boom(rng(22), 1.2), -13); ev(21.8, D.flyby(rng(23), 2.0, 0.3), -16)
ev(23.6, G.breeze(2.2, rng(24), 1.0, 0.4, 1500), -16); ev(23.86, P.stamp(rng(25)), -14); ev(25.05, D.squeak(rng(26), 700), -20)
# freeze
ev(25.8, G.breeze(4.4, rng(27), 1.0, 0.3, 700), -21)
for i in range(14): ev(25.95 + i * 0.085, E.heel_click(rng(300 + i)), -26, 0.2)
for i in range(5): ev(27.2 + i * 0.06, G.clink(rng(30 + i)), -19)
ev(28.15, D.glass_tap(rng(36)), -15); ev(29.12, P.stamp(rng(37)), -10); ev(29.12, G.wood_crack(rng(38)), -17)
# dive and party
ev(30.35, G.splash_big(rng(39)), -14); ev(30.8, G.bubbles(6.0, rng(40), 14), -23)
for i in range(12): ev(32.65 + i * 0.238, D.squeak(rng(50 + i), 800 + 150 * (i % 4)), -25, (i % 5 - 2) / 3)
pop(35.5, -13); ev(35.6, D.squeak(rng(70), 520), -20); ev(35.9, D.squeak(rng(71), 660), -20)
# window, birds, the thought lands
ev(36.95, G.bird_chirps(2.6, rng(72), 1.0), -26, 0.4); pop(39.95, -19); ev(40.16, X.boing(rng(73), 0.5, 300), -17)

env = np.zeros(N)
for w in words:
    env[ns(max(0, w["s"] - 0.1)):ns(min(DUR, w["e"] + 0.2))] = 1
env = ndimage.uniform_filter1d(env, ns(0.25))
music *= dbg(V - 13 - integrated(music))
music *= dbg(-4.0 * env)[None, :]
music = fades(music, 0.02, 0.35)
mix = voice + music + sfx
def limit(y, ceil=dbg(-1.5)):
    pk = np.abs(y).max(0)
    g = np.minimum(1.0, ceil / np.maximum(pk, 1e-9))
    g = ndimage.minimum_filter1d(g, ns(0.006) | 1)
    g = ndimage.uniform_filter1d(g, ns(0.004) | 1)
    return y * g[None, :]
gain = -15.0 - integrated(mix)
for _ in range(4):
    out = limit(mix * dbg(gain))
    gain += -15.0 - integrated(out)
write_wav(os.path.join(HERE, "mix.wav"), out)
for name, s in (("voice", voice), ("music", music), ("sfx", sfx)):
    write_wav(os.path.join(HERE, f"stem_{name}.wav"), s * dbg(gain))
print(f"mix {DUR:.1f} s, {integrated(out):.1f} LUFS, TP {true_peak(out):.1f} dBTP")
