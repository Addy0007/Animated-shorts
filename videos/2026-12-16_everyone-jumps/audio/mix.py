# Soundtrack: Adam voice (gain only) + light original pizzicato/vibes score ducked under speech + synthesized SFX,
# mastered to about -15 LUFS / -1.2 dBTP. Events are in seconds, matching scene/story.ts.
import json, os, sys
import numpy as np
from scipy import ndimage, signal
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "audio"))
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, st, pan, place, fades, integrated, momentary_max, true_peak, read_wav, write_wav, colored
import instruments as I
import sfx_gen as G

DUR = 1335 / 30
N = ns(DUR)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
assert sr == SR
voice = np.zeros(N); v = x.mean(0); voice[:min(N, len(v))] = v[:N]; voice = st(voice)
V = integrated(voice)
r = rng(8)
F = I.m2f

# ---- music: bouncy C major bass + pluck, drops out for the countdown, sparse in space
music = np.zeros((2, N))
def note(t, x, g=1.0, p=0.0):
    if 0 <= t < DUR:
        place(music, pan(x, p), t, g)
BEAT = 0.5
chords = [(48, [64, 67, 72]), (45, [64, 69, 72]), (41, [65, 69, 72]), (43, [62, 67, 71])]
for k in range(int(DUR / BEAT)):
    t = k * BEAT
    if 12.0 <= t < 18.9:
        continue
    root, up = chords[(k // 4) % 4]
    space = 18.9 <= t < 23.0 or 28.5 <= t < 34.3
    if space:
        if k % 2 == 0:
            note(t, I.vibes(F(up[(k // 2) % 3] + 12), 0.4, r, 1.4), 0.7, 0.3 * (-1) ** (k // 2))
        continue
    note(t, I.pluck(F(root - (5 if k % 2 else 0)), 0.8, r, 0.7, 0.35), 1.0, -0.15)
    note(t + BEAT / 2, I.pluck(F(up[k % 3]), 0.5, r, 0.45, 0.6), 0.6, 0.35)
    if k % 4 == 3:
        note(t, I.pluck(F(up[1] + 12), 0.45, r, 0.6, 0.6), 0.5, -0.35)
# countdown: rising timpani on each number
for t, m in ((12.25, 36), (14.04, 38), (16.32, 40)):
    note(t, I.timpani(F(m + 12), 0.8, r, 1.4), 1.4)
for t, s in I.snare_roll(16.4, 17.0, 0.15, 0.8, r):
    note(t, I.snare(s, r, 0.2), 0.5)

# ---- sfx (level = LU under the voice)
sfx = np.zeros((2, N))
def ev(t, x, lu, p=0.0):
    x = np.asarray(x, float)
    y = pan(x, p) if x.ndim == 1 else x
    m = momentary_max(y)
    if np.isfinite(m):
        place(sfx, y * dbg(V + lu - m), t, 1.0)

def thud(big=1.0):
    t = tt(0.9)
    body = np.sin(2 * np.pi * np.cumsum(38 + 55 * np.exp(-t / 0.08)) / SR) * np.exp(-t / (0.22 * big))
    dirt = lp(colored(len(t), rng(3), 0.4), 900) * np.exp(-t / 0.12) * 0.5
    return fades(body + dirt, 0.002, 0.1)

def horn():
    t = tt(0.55)
    y = sum(signal.sawtooth(2 * np.pi * f * t) for f in (311.0, 392.0))
    return fades(lp(y, 1800) * 0.3, 0.02, 0.06)

murmur = G.babble(3.6, rng(5), 150, 1.0, 5.0, 0.9)
ev(0.0, fades(murmur, 0.1, 0.6), -17, -0.3)
ev(0.1, fades(G.babble(3.4, rng(6), 210, 1.1, 4.4, 0.9), 0.1, 0.6), -19, 0.3)
for a, b, lu in ((0.25, 1.25, -8), (1.9, 3.25, -5)):  # opening leaps: take off, land
    ev(a, G.whoosh(0.7, rng(20), 0.35, 250, 2400), lu - 5)
    ev(b, thud(0.9), lu)
    for i in range(16):
        ev(b + r.uniform(0, 0.1), G.boot(rng(300 + i), 0.8), lu - 12, r.uniform(-0.8, 0.8))
ev(3.75, G.whoosh(0.9, rng(10)), -12)
ev(7.75, G.whoosh(1.1, rng(11)), -12)
ev(36.0, fades(G.babble(3.0, rng(9), 170, 1.0, 4.6, 0.9), 0.3, 0.6), -18)
for i in range(40):  # the whole crowd takes off
    ev(17.05 + r.uniform(0, 0.12), G.boot(rng(100 + i), 0.8), -18, r.uniform(-0.8, 0.8))
ev(17.05, G.whoosh(1.2, rng(12), 0.35, 250, 2600), -7)
ev(18.85, G.whoosh(0.8, rng(13)), -14)
ev(19.45, thud(0.5), -16)
ev(21.0, I.glock(F(88), 0.6, r), -13, 0.3)
ev(23.0, fades(G.water_bed(3.6, rng(14), 0.6), 0.2, 0.3), -17)
for k in range(7):
    ev(23.65 + k * 0.571, I.pluck(F(84 + k % 2 * 3), 0.7, r, 0.2, 0.8), -14, -0.1)
ev(27.45, thud(1.4), -2)
for i in range(30):
    ev(27.45 + r.uniform(0, 0.15), G.boot(rng(200 + i), 1.0), -15, r.uniform(-0.8, 0.8))
ev(28.8, G.whoosh(1.2, rng(15), 0.5, 200, 1200), -15)
ev(33.4, I.glock(F(84), 0.8, r), -9)
ev(33.52, I.glock(F(91), 0.8, r), -9)
ev(40.55, horn(), -11, 0.3)
ev(41.05, horn(), -13, 0.3)
for k in range(3):
    ev(43.8 + k * 0.13, I.pluck(F(79 + 4 * k), 0.7, r, 0.4, 0.7), -12)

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
