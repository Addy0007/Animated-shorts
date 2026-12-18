# Soundtrack: Adam voice + light pluck score ducked under speech + synthesized SFX (sun sparkle, rain, wind, mower), about -15 LUFS.
import json, os, sys
import numpy as np
from scipy import ndimage, signal
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "audio"))
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, st, pan, place, fades, integrated, momentary_max, true_peak, read_wav, write_wav, colored
import instruments as I
import sfx_gen as G

S = 3.6  # the spoken title question comes first; every event below is in story time
DUR = 1508 / 30
N = ns(DUR)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
assert sr == SR
voice = np.zeros(N); v = x.mean(0); voice[:min(N, len(v))] = v[:N]; voice = st(voice)
V = integrated(voice)
r = rng(31)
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
    if t < 0.4 or t > 43.2 + S:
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
        place(sfx, y * dbg(V + lu - m), t + S, 1.0)

def bloop(f=520.0, dur=0.16):
    t = tt(dur)
    ph = 2 * np.pi * np.cumsum(f * (1 + 1.1 * (1 - np.exp(-t / 0.03)))) / SR
    return fades(np.sin(ph) * np.exp(-t / 0.05), 0.002, 0.05)

def engine(dur):
    t = tt(dur)
    f = 62 + 14 * np.sin(2 * np.pi * 7 * t)
    y = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.5 + signal.square(2 * np.pi * np.cumsum(f * 2.02) / SR) * 0.25
    y = lp(y, 900) + 0.35 * lp(colored(len(t), rng(77), 0.5), 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t))
    return fades(y, 0.25, 0.3)

# 0: title question: sun twinkle, then a thinking bloop
ev(-3.2, G.whoosh(0.5, rng(39), 0.25, 400, 2400), -18)
ev(-2.0, bloop(480), -14)
for k, m in enumerate((88, 93)): ev(-1.5 + k * 0.1, I.glock(F(m), 0.4, r), -15)
# 1: wake, the skin turns green (rising glints)
ev(0.3, G.whoosh(0.5, rng(40), 0.3, 300, 2200), -16)
for k, m in enumerate((84, 88, 91, 96)): ev(1.3 + k * 0.07, I.glock(F(m), 0.5, r), -12)
# 2: sun + 1% battery
ev(4.5, G.bird_chirps(3.5, rng(41), 0.4), -24)
ev(6.1, bloop(380), -12); ev(6.3, I.glock(F(60), 0.4, r), -14)
# 3: parking sheet unfurls
ev(12.8, G.whoosh(1.4, rng(42), 0.5, 200, 1800), -12)
ev(13.6, bloop(300), -14)
# 4/5: leaves grow, then sunbathing sigh
for k in range(6): ev(15.3 + k * 0.28, G.flag_flutter(0.5, rng(50 + k)), -22, (k % 3 - 1) * 0.5)
ev(15.4, G.whoosh(1.6, rng(43), 0.5, 300, 2800), -14)
ev(22.0, bloop(660, 0.2), -14)
# 6: office hum, coffee machine "X"
ev(23.8, fades(G.breeze(3.5, rng(44), 0.5, 0.1, 500), 0.3, 0.5), -24)
ev(26.9, bloop(200, 0.25), -12)
# 7: clouds, low battery beeps
ev(28.0, fades(G.breeze(4.3, rng(45), 0.9, 0.3, 700), 0.4, 0.8), -18)
for k in range(3): ev(30.2 + k * 0.32, bloop(260, 0.18), -12)
# 8: winter wind
ev(32.4, fades(G.breeze(4.0, rng(46), 1.2, 0.5, 1400), 0.5, 0.8), -17)
for k in range(6): ev(34.3 + k * 0.18, bloop(300 + 25 * k, 0.12), -22)
# 9: rain, diet ding
ev(36.3, fades(G.water_bed(3.6, rng(47), 0.9), 0.4, 0.5), -17)
ev(37.7, I.glock(F(84), 0.6, r), -10); ev(37.8, I.glock(F(91), 0.6, r), -11)
# 10: till ka-ching
ev(41.3, I.glock(F(88), 0.5, r), -10); ev(41.4, I.glock(F(95), 0.7, r), -9)
# 11: mower rolls in, snip, leaves, engine away
ev(43.4, fades(engine(3.3), 0.4, 0.5), -13)
ev(45.3, G.wood_crack(rng(48)), -9)
for k in range(9): ev(45.32 + k * 0.05, G.flag_flutter(0.3, rng(60 + k)), -18, (k % 3 - 1) * 0.6)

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
