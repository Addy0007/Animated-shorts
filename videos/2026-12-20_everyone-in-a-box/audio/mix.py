# Soundtrack: Adam voice + light pluck score (a wonder pad for space) ducked under speech + synthesized SFX
# (footsteps, whooshes, thud on "Nope", squeaks in the squash, dimension dings, space hum, armrest grunts), about -15 LUFS.
import json, os, sys
import numpy as np
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "audio"))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "src", "library", "sounds"))
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, st, pan, place, fades, integrated, momentary_max, true_peak, read_wav, write_wav, colored
import instruments as I
import sfx_gen as G
import dino_gen as D

DUR = 1170 / 30
N = ns(DUR)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
assert sr == SR
voice = np.zeros(N); v = x.mean(0); voice[:min(N, len(v))] = v[:N]; voice = st(voice)
V = integrated(voice)
r = rng(41)
F = I.m2f

# ---- music: light bouncy pluck; a held pad while we are in space; thins out for the last line
music = np.zeros((2, N))
def note(t, x, g=1.0, p=0.0):
    if 0 <= t < DUR:
        place(music, pan(x, p), t, g)
BEAT = 0.5
chords = [(48, [64, 67, 72]), (45, [64, 69, 72]), (41, [65, 69, 72]), (43, [62, 67, 71])]
for k in range(int(DUR / BEAT)):
    t = k * BEAT
    if t < 0.4 or t > 37.6:
        continue
    root, up = chords[(k // 4) % 4]
    space = 26.0 <= t < 30.2
    note(t, I.pluck(F(root - (5 if k % 2 else 0)), 0.8, r, 0.7, 0.35), 0.6 if space else 1.0, -0.15)
    if not space or k % 2 == 0:
        note(t + BEAT / 2, I.pluck(F(up[k % 3]), 0.5, r, 0.45, 0.6), 0.6, 0.35)
    if k % 4 == 3:
        note(t, I.pluck(F(up[1] + 12), 0.45, r, 0.6, 0.6), 0.5, -0.35)
pd = np.asarray(I.pad([F(48), F(55), F(64), F(67)], 4.4, 0.6, r, 1.0, 1.2), float)
place(music, pd if pd.ndim == 2 else pan(pd, 0.0), 26.1, 0.9)

# ---- sfx (level = LU under the voice)
sfx = np.zeros((2, N))
def ev(t, x, lu, p=0.0):
    x = np.asarray(x, float)
    y = pan(x, p) if x.ndim == 1 else x
    m = momentary_max(y)
    if np.isfinite(m):
        place(sfx, y * dbg(V + lu - m), t, 1.0)

# 0-4.2 s: the crowd walks (soft steps, a few every beat)
for k in range(26):
    ev(0.25 + k * 0.155 + 0.03 * (k % 3), G.stroll_step(r, 0.4), -24 - (k % 3), ((k * 37) % 11 - 5) / 12)
ev(0.0, fades(G.babble(4.0, rng(60), 160, 1.0, 4.2, 0.8), 0.5, 0.8), -27)
# cuts: whooshes (the pull-back to Earth is a long one)
for t0, d, lu in ((4.15, 0.55, -16), (9.65, 0.4, -18), (14.35, 0.4, -18), (20.95, 0.45, -17), (26.1, 1.7, -13), (30.15, 0.5, -17), (34.7, 0.45, -17)):
    ev(t0, G.whoosh(d, rng(int(t0 * 10)), 0.3, 250, 2600), lu)
# the worm's-eye reveal, then the red cross: big thud
ev(5.0, D.rumble(2.6, rng(70), 0.8), -24)
ev(8.37, D.boom(rng(71), 1.6), -9)
ev(8.4, G.wood_crack(rng(72)), -16)
# the squash: squeaks and groans, pressure creak, the "no gaps" pop
for i, t0 in enumerate(np.linspace(10.1, 13.1, 14)):
    ev(t0, D.squeak(rng(80 + i), 1800 + 90 * (i % 5)), -24 + (i % 3), ((i * 5) % 7 - 3) / 5)
ev(10.0, fades(G.babble(3.2, rng(90), 190, 1.0, 5.0, 0.9), 0.3, 0.8), -22)
ev(11.4, G.creak(1.8, rng(91), 90, 150, scale=1.0), -22)
ev(12.02, I.glock(F(84), 0.6, r), -13)
ev(13.0, G.oof(rng(92), "oof"), -20)
# dimensions: three dings that climb, then "that's it"
for t0, m in ((15.4, 76), (16.9, 79), (18.9, 83)):
    ev(t0, I.glock(F(m), 0.7, r), -11)
    ev(t0, G.whoosh(0.3, rng(int(t0)), 0.2, 600, 3000), -22)
ev(21.12, I.glock(F(72), 0.6, r), -13)
ev(24.0, I.glock(F(91), 0.7, r), -12); ev(24.08, I.glock(F(96), 0.7, r), -13)
# space: low hum, ring pings, the dust sparkle
ev(26.1, fades(D.rumble(4.0, rng(100), 0.7), 1.0, 1.4), -22)
ev(27.9, I.glock(F(88), 0.5, r), -14); ev(29.6, I.glock(F(100), 0.5, r), -12); ev(29.68, I.glock(F(105), 0.5, r), -14)
ev(29.6, D.poof(rng(101)), -22)
# "ALL 8 BILLION" tag pop
ev(31.3, I.glock(F(79), 0.6, r), -13)
# the armrest: grunts, a burst, a muttering room
ev(34.9, fades(G.babble(4.0, rng(110), 150, 1.0, 4.0, 0.7), 0.5, 0.6), -26)
ev(35.85, G.oof(rng(111), "oof"), -15, -0.4)
ev(36.55, G.oof(rng(112), "oof"), -13, 0.4)
ev(36.6, D.squeak(rng(113), 1500), -22)
ev(37.7, I.glock(F(79), 0.9, r), -13, 0.1); ev(37.9, I.glock(F(84), 0.9, r), -14, -0.1)

# ---- mix: duck music under speech, voice on top, limiter
env = np.zeros(N)
for w in words:
    env[ns(max(0, w["s"] - 0.1)):ns(min(DUR, w["e"] + 0.2))] = 1
env = ndimage.uniform_filter1d(env, ns(0.25))
music *= dbg(V - 13 - integrated(music))
music *= dbg(-4.0 * env)[None, :]
music = fades(music, 0.02, 0.4)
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
