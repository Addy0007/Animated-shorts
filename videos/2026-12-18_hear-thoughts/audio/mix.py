# Soundtrack: Adam voice + light pluck score ducked under speech + synthesized SFX (babble swells, bubble pops), about -15 LUFS.
import json, os, sys
import numpy as np
from scipy import ndimage, signal
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "audio"))
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, st, pan, place, fades, integrated, momentary_max, true_peak, read_wav, write_wav, colored
import instruments as I
import sfx_gen as G

DUR = 1320 / 30
N = ns(DUR)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
assert sr == SR
voice = np.zeros(N); v = x.mean(0); voice[:min(N, len(v))] = v[:N]; voice = st(voice)
V = integrated(voice)
r = rng(21)
F = I.m2f

# ---- music: light bouncy pluck, thins out for the quiet last second
music = np.zeros((2, N))
def note(t, x, g=1.0, p=0.0):
    if 0 <= t < DUR:
        place(music, pan(x, p), t, g)
BEAT = 0.5
chords = [(48, [64, 67, 72]), (45, [64, 69, 72]), (41, [65, 69, 72]), (43, [62, 67, 71])]
for k in range(int(DUR / BEAT)):
    t = k * BEAT
    if t < 0.4 or t > 42.9:
        continue
    root, up = chords[(k // 4) % 4]
    note(t, I.pluck(F(root - (5 if k % 2 else 0)), 0.8, r, 0.7, 0.35), 1.0, -0.15)
    note(t + BEAT / 2, I.pluck(F(up[k % 3]), 0.5, r, 0.45, 0.6), 0.6, 0.35)
    if k % 4 == 3:
        note(t, I.pluck(F(up[1] + 12), 0.45, r, 0.6, 0.6), 0.5, -0.35)

# ---- sfx (level = LU under the voice)
sfx = np.zeros((2, N))
def ev(t, x, lu, p=0.0):
    x = np.asarray(x, float)
    y = pan(x, p) if x.ndim == 1 else x
    m = momentary_max(y)
    if np.isfinite(m):
        place(sfx, y * dbg(V + lu - m), t, 1.0)

def bloop(f=520.0, dur=0.16):
    t = tt(dur)
    ph = 2 * np.pi * np.cumsum(f * (1 + 1.1 * (1 - np.exp(-t / 0.03)))) / SR
    return fades(np.sin(ph) * np.exp(-t / 0.05), 0.002, 0.05)

# the head gets LOUD: layers of babble swell in from the first thought, then everything drops away
for k, (a, b, base, lu) in enumerate(((0.5, 3.3, 150, -20), (0.9, 3.3, 210, -19), (1.4, 3.3, 130, -18), (1.9, 3.3, 240, -17))):
    ev(a, fades(G.babble(b - a, rng(30 + k), base, 1.0, 5.0 + k, 0.9), (b - a) * 0.7, 0.25), lu, -0.5 + 0.35 * k)
ev(0.45, G.whoosh(0.5, rng(40), 0.3, 300, 2200), -14)
LOUD = [0.45 + 0.2 + k * 0.17 for k in range(12)]
POPS = LOUD + [3.5 + i * 0.28 for i in (0, 2, 4, 6, 8)] + [6.9 + (i * 0.4) % 1.6 for i in (0, 1, 3, 4)] \
    + [11.16, 12.0, 13.9, 14.9, 17.7, 20.4, 24.9, 28.1, 30.7] + [38.0 + 0.05 * i for i in range(10)] + [40.3 + 0.12 * i for i in range(10)]
for i, t in enumerate(POPS):
    ev(t, bloop(430 + 90 * (i % 5)), -15 if i > 11 else -19, ((i % 5) - 2) * 0.25)
ev(3.4, fades(G.babble(3.4, rng(50), 170, 1.0, 4.6, 0.9), 0.4, 0.6), -22)
ev(6.9, fades(G.babble(3.9, rng(51), 140, 1.0, 4.4, 0.9), 0.4, 0.6), -24)
ev(36.6, fades(G.babble(3.6, rng(52), 190, 1.0, 4.6, 0.9), 0.4, 0.6), -22)
ev(20.4, I.glock(F(60), 0.4, r), -16)
ev(30.7, I.glock(F(58), 0.4, r), -16)
ev(24.9, G.applause(1.6, rng(60), 24), -22)
ev(35.3, I.glock(F(88), 0.6, r), -10)
ev(35.38, I.glock(F(95), 0.6, r), -11)
ev(42.95, I.glock(F(79), 0.9, r), -12, 0.1)
ev(43.15, I.glock(F(84), 0.9, r), -13, -0.1)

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
