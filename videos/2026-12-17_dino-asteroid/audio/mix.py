# Soundtrack: Adam voice (gain only) + an original score that changes with each scene, ducked under speech,
# + synthesized SFX (library: sfx_gen, emu_gen, dino_gen). Master about -15 LUFS / -1.2 dBTP.
# Events are in seconds, matching scene/story.ts.
import json, os, sys
import numpy as np
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "audio"))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "src", "library", "sounds"))
from dsp import SR, ns, tt, rng, dbg, lp, hp, bp, st, pan, place, fades, integrated, momentary_max, true_peak, read_wav, write_wav, colored
import instruments as I
import sfx_gen as G
import emu_gen as E
import dino_gen as D

DUR = 1400 / 30
N = ns(DUR)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
assert sr == SR
voice = np.zeros(N); v = x.mean(0); voice[:min(N, len(v))] = v[:N]; voice = st(voice)
V = integrated(voice)
r = rng(17)
F = I.m2f

# story beats (scene/story.ts)
MISS, HIT, OIL, SOOT, DARK, SAFE, KING, STOMP, POOF_YOU, SHEET, SMART, POOF_REX, TAP = 1.4, 7.72, 10.26, 11.59, 12.36, 15.44, 20.0, 24.5, 31.62, 34.45, 35.13, 39.25, 45.0

# ---- music: one mood per scene
music = np.zeros((2, N))
def note(t, x, g=1.0, p=0.0):
    if 0 <= t < DUR:
        place(music, pan(x, p) if np.asarray(x).ndim == 1 else x, t, g)
BEAT = 0.42
MAJOR = [(48, [64, 67, 72]), (41, [65, 69, 72]), (43, [62, 67, 71]), (48, [64, 67, 72])]
MINOR = [(45, [60, 64, 69]), (41, [60, 65, 69]), (40, [59, 64, 68]), (45, [60, 64, 69])]
SECTIONS = [(0.0, MISS, "sneak"), (MISS + 0.05, 3.9, "bounce"), (3.9, HIT - 0.3, "space"), (9.7, 14.2, "dark"), (14.2, SAFE, "space"),
            (SAFE + 0.1, 21.8, "bounce"), (21.8, 27.3, "sneak"), (27.3, 30.6, "party"), (33.1, 37.4, "mystery"), (37.4, 40.8, "space"),
            (40.8, DUR, "bounce")]
for a, b, kind in SECTIONS:
    k0 = 0
    t = a
    while t < b - 0.05:
        k = k0
        if kind in ("bounce", "party"):
            root, up = MAJOR[(k // 4) % 4]
            note(t, I.pluck(F(root - (5 if k % 2 else 0)), 0.8, r, 0.7, 0.35), 1.0, -0.15)
            note(t + BEAT / 2, I.pluck(F(up[k % 3]), 0.5, r, 0.45, 0.6), 0.6, 0.35)
            if kind == "party":
                note(t, I.glock(F(up[(k + 1) % 3] + 12), 0.45, r, 0.8), 0.45, -0.3)
                if k % 2 == 0: note(t, I.snare(0.35, r, 0.2), 0.35)
        elif kind == "sneak":
            root, up = MINOR[(k // 4) % 4]
            note(t, I.pluck(F(root), 0.7, r, 0.25, 0.3), 1.0, -0.2)
            if k % 2: note(t, I.pluck(F(up[(k // 2) % 3]), 0.45, r, 0.2, 0.7), 0.55, 0.3)
        elif kind == "space":
            if k % 2 == 0: note(t, I.vibes(F([64, 67, 71, 74][(k // 2) % 4] + 12), 0.35, r, 1.6), 0.6, 0.3 * (-1) ** (k // 2))
        elif kind == "mystery":
            note(t, I.musicbox(F([76, 79, 83, 81, 79, 76, 74, 76][k % 8]), 0.5, r, 1.2), 0.7, 0.2 * (-1) ** k)
        t += BEAT; k0 += 1
# the dark soot pad (low A minor, slow swell)
note(9.7, I.pad([F(45), F(52), F(57), F(60)], 4.6, 0.5, r, att=1.5, rel=1.2, warm=600), 1.6)
# punches
note(MISS, I.timpani(F(43), 0.9, r, 1.6), 1.3)
note(MISS + 0.05, I.cymbal(0.4, r, 1.6), 0.4)
for t in (HIT - 0.5, HIT - 0.32, HIT - 0.16):
    note(t, I.timpani(F(40), 0.6, r, 0.6), 0.8)
for k, m in enumerate((72, 76, 79, 84)):  # crown fanfare
    note(KING - 0.05 + k * 0.07, I.glock(F(m), 0.8, r), 0.9)
note(KING, I.brass(F(60), 0.5, 0.8, r, "horn"), 0.6)
note(KING, I.brass(F(64), 0.5, 0.8, r, "horn"), 0.5)
for k, m in enumerate((55, 54, 53)):  # sad trombone on "Terrible news for you"
    note(30.7 + k * 0.32, I.brass(F(m), 0.28, 0.7, r, "soft", fall=0.0), 1.0)
note(30.7 + 3 * 0.32, I.brass(F(52), 0.75, 0.7, r, "soft", fall=-60.0), 1.0)
for k, m in enumerate((72, 76, 79)):  # reveal "ta-da"
    note(SHEET + 0.15 + k * 0.06, I.glock(F(m), 0.7, r), 0.8)
note(SHEET + 0.15, I.cymbal(0.35, r, 1.8), 0.35)

# ---- sfx (level = LU relative to the voice)
sfx = np.zeros((2, N))
def ev(t, x, lu, p=0.0):
    x = np.asarray(x, float)
    y = pan(x, p) if x.ndim == 1 else x
    m = momentary_max(y)
    if np.isfinite(m) and 0 <= t < DUR:
        place(sfx, y * dbg(V + lu - m), t, 1.0)

def thud(big=1.0, seed=3):
    t = tt(0.9)
    body = np.sin(2 * np.pi * np.cumsum(38 + 55 * np.exp(-t / 0.08)) / SR) * np.exp(-t / (0.22 * big))
    dirt = lp(colored(len(t), rng(seed), 0.4), 900) * np.exp(-t / 0.12) * 0.5
    return fades(body + dirt, 0.002, 0.1)

# prehistoric bed: birds/insects in the valley
for a, b in ((0, 3.9), (16.33, 30.6), (37.33, 40.8)):
    ev(a, fades(G.crickets(b - a, rng(int(a * 10) + 1), 2), 0.2, 0.4), -24)
    ev(a, fades(G.bird_chirps(b - a, rng(int(a * 10) + 2), 0.4, "blackbird"), 0.2, 0.4), -22)
ev(0.1, D.flyby(rng(30), 2.4, (MISS - 0.1) / 2.4), -6)          # rock streaks over and misses
ev(2.7, D.roar(rng(31), 0.9, 120), -13, 0.2)                    # smug little roar
ev(4.0, D.flyby(rng(32), 2.6, 0.8), -14)                       # space approach
ev(6.38, E.tick_pop(rng(33)), -12)                              # city comparison pops in
ev(HIT - 0.45, G.whoosh(0.5, rng(34), 0.8, 300, 3000), -6)
ev(HIT, D.boom(rng(35), 2.4), -3)                                # impact
ev(HIT + 0.5, D.rumble(7.0, rng(36)), -19)
ev(OIL, fades(G.bubbles(0.7, rng(37), 30, 150, 900), 0.01, 0.2), -17)  # oil glug
ev(SOOT, D.rumble(3.0, rng(38), 1.2), -18)
ev(SAFE - 0.6, G.whoosh(0.6, rng(39), 0.8), -14)
ev(SAFE, D.poof(rng(40)), -12)
ev(SAFE + 0.15, E.tick_pop(rng(41)), -10)
ev(16.5, D.roar(rng(42), 1.0, 110), -12, -0.2)                  # happy roar
for k in range(10):
    ev(16.5 + k * 0.08, I.snare(0.4, rng(50 + k), 0.12), -22, (k % 3 - 1) * 0.6)  # confetti pops
ev(KING - 0.4, G.whoosh(0.4, rng(43), 0.8, 600, 3600), -16)
ev(KING, I.triangle(0.5, r, 1.4), -14)
ev(22.45, E.tick_pop(rng(44)), -14)                             # YOU arrow
for t in (23.0, 23.2, 26.6):
    ev(t, D.squeak(rng(int(t * 10))), -16, 0.3)
for t in (STOMP - 0.6,):
    ev(t, thud(0.7, 5), -12)
ev(STOMP, thud(1.6, 6), -5)                                     # the foot
ev(STOMP + 0.15, D.squeak(rng(60), 3200), -12, 0.3)
ev(STOMP + 0.3, D.squeak(rng(61), 3400), -14, 0.3)
ev(27.6, D.roar(rng(62), 1.0, 105), -12)
for k in range(10):
    ev(27.5 + k * 0.1, I.snare(0.4, rng(70 + k), 0.12), -22, (k % 3 - 1) * 0.6)
ev(POOF_YOU, D.poof(rng(63)), -8)
ev(SHEET, G.whoosh(0.5, rng(64), 0.4, 400, 3000), -14)
ev(SMART, I.glock(F(96), 0.5, r, 0.4), -14)                     # blink
ev(38.4, D.roar(rng(65), 0.6, 140), -16)
ev(POOF_REX, D.poof(rng(66), 0.8), -6)
ev(POOF_REX + 0.35, E.coo(rng(67)), -10)
ev(POOF_REX + 0.5, E.flap(rng(68)), -14)
ev(40.83, fades(G.bird_chirps(5.8, rng(69), 0.5, "sparrow"), 0.2, 0.4), -22)
ev(40.83, fades(G.breeze(5.8, rng(70), 0.6), 0.3, 0.5), -26)
ev(43.75, E.coo(rng(71)), -12)
for t in (TAP + 0.09, TAP + 0.44):
    ev(t, D.glass_tap(rng(int(t * 100))), -8)
ev(46.0, E.coo(rng(72)), -11)

# ---- mix: duck music under speech, voice on top, limiter
env = np.zeros(N)
for w in words:
    env[ns(max(0, w["s"] - 0.1)):ns(min(DUR, w["e"] + 0.2))] = 1
env = ndimage.uniform_filter1d(env, ns(0.25))
music *= dbg(V - 12 - integrated(music))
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
