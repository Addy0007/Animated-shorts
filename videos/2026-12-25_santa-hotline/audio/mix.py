# Soundtrack: Adam voice + a 1950s-style Christmas swing (walking pluck bass, vibes chords, brushes, sleigh bells) that
# stops dead for the military hotline (low pad, timpani, alarm), creeps back as a music box on "Are you Santa Claus?",
# swings again from "Ho ho ho", and ends warm. SFX: paper, pen circle, dial, phone bells, stamp, pick-up, alarm, radar
# pings, many phones, sleigh bells, year ticks, tablet chime. About -15 LUFS.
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

DUR = 1086 / 30
N = ns(DUR)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
assert sr == SR
voice = np.zeros(N); v = x.mean(0); voice[:min(N, len(v))] = v[:N]; voice = st(voice)
V = integrated(voice)
r = rng(25)
F = I.m2f

music = np.zeros((2, N))
def note(t, y, g=1.0, p=0.0):
    if 0 <= t < DUR:
        place(music, pan(y, p) if np.asarray(y).ndim == 1 else y, t, g)
BEAT = 0.38
# F  Dm  Gm  C7 (walking bass), vibes on 2 and 4, a tune on vibes
chords = [(41, [57, 60, 65]), (38, [57, 62, 65]), (43, [58, 62, 67]), (36, [58, 64, 67])]
walk = [0, 4, 7, 9]
tune = [72, 74, 72, 69, 70, 69, 65, 0, 67, 69, 70, 74, 72, 0, 0, 0]
def swing(t0, t1, bells=True, k=0):
    t = t0
    while t < t1:
        root, up = chords[(k // 4) % 4]
        note(t, I.pluck(F(root + walk[k % 4] - 12 * (k % 4 == 0)), 0.8, r, 0.6, 0.3), 1.0, -0.2)
        if k % 2 == 1:
            for m in up:
                note(t, I.vibes(F(m), 0.35, r, 0.8), 0.35, 0.25)
            note(t, I.brush(0.45, r), 0.6, 0.1)
        m = tune[k % 16]
        if m:
            note(t + 0.02, I.vibes(F(m), 0.55, r, 1.0), 0.55, -0.3)
        if bells and k % 2 == 0:
            note(t, X.jingle(r, 6), 0.12, 0.4)
        t += BEAT; k += 1
swing(0.1, 8.6)
# hotline: tension
for t0, ch, d in ((8.75, [38, 45, 50, 53], 4.4), (13.0, [37, 44, 49, 52], 3.0)):
    note(t0, np.asarray(I.pad([F(m) for m in ch], d, 0.55, r, 0.4, 0.8), float), 0.9)
for i in range(14):
    note(8.8 + i * 0.5, I.timpani(F(31), 0.45, r, 0.9), 0.6)
# kid asks: music box
for i, m in enumerate([77, 76, 74, 72, 74, 69]):
    note(16.0 + i * 0.48, I.musicbox(F(m), 0.5, r, 1.4), 0.6, 0.2)
# ho ho ho: swing comes back with bells to the end
swing(20.5, 34.3, True, 0)
for m in (65, 69, 72, 77):
    note(34.45, I.vibes(F(m), 0.6, r, 1.7), 0.6)
note(34.45, I.triangle(0.5, r, 1.6), 0.6); note(35.0, X.jingle(r, 10), 0.3)

sfx = np.zeros((2, N))
def ev(t, y, lu, p=0.0):
    y = np.asarray(y, float)
    y = pan(y, p) if y.ndim == 1 else y
    m = momentary_max(y)
    if np.isfinite(m):
        place(sfx, y * dbg(V + lu - m), t, 1.0)

CUTS = [2.2, 4.05, 6.2, 7.38, 8.75, 11.25, 13.05, 15.95, 18.9, 20.45, 23.0, 24.1, 27.25, 30.75, 33.25]
for i, t0 in enumerate(CUTS):
    ev(max(0, t0 - 0.12), G.whoosh(0.35, rng(200 + i), 0.3, 300, 2600), -20)
pop = lambda t0, lu=-15: ev(t0, E.tick_pop(rng(int(t0 * 100))), lu)
# 1-3: page, year, ad, pen circle, typo
ev(0.0, E.paper_flutter(0.6, rng(1)), -19); ev(0.08, I.vibes(F(84), 0.6, r, 1.2), -15); pop(3.45)
ev(4.35, E.pencil(0.7, rng(2)) if hasattr(E, "pencil") else E.paper_flutter(0.5, rng(2)), -18)
ev(5.46, E.tally_stroke(rng(3)), -13); ev(5.5, D.squeak(rng(4), 900), -18)
# 4-5: snow bells, dial
ev(6.25, X.sleigh_bells(1.0, rng(61), 6.0), -20); ev(7.95, P.dial(rng(10), (6, 8)), -17)
# 6-7: the red phone, stamp, pick-up
ev(8.75, P.ring_pattern(rng(11), 2, 1.0, 0.35), -12); ev(10.58, P.stamp(rng(12)), -11); ev(11.4, P.ring_pattern(rng(13), 1, 0.9, 0.1), -14)
ev(12.35, P.pickup(rng(14)), -12)
# 8: alarm
ev(13.6, P.buzzer(2.2, rng(15)), -16); ev(14.05, P.stamp(rng(16)), -14)
pop(17.3)
# 11: ho ho ho pops, hat poof
for i, t0 in enumerate((20.52, 20.85, 21.15)):
    pop(t0, -13); ev(t0, I.timpani(F(41 + 3 * i), 0.6, r, 0.7), -15)
ev(21.6, D.poof(rng(20)), -13); ev(21.65, X.jingle(rng(21), 10), -15)
# 12: phones everywhere, then answered
for i in range(4):
    ev(22.95 + i * 0.12, P.ring_pattern(rng(30 + i), 1, 0.6, 0.1), -17, (i - 1.5) / 2)
    ev(23.34 + i * 0.16, P.pickup(rng(40 + i)), -19, (i - 1.5) / 2)
# 13: radar pings, blip
for t0 in (24.2, 25.1):
    ev(t0, P.radar_ping(rng(int(t0 * 10))), -17)
ev(25.92, P.radar_ping(rng(55), 1900), -13); ev(26.46, X.jingle(rng(56), 10), -16)
# 14: sleigh bells, year ticks
ev(27.2, X.sleigh_bells(3.6, rng(60), 6.0), -18, -0.3)
for i in range(18):
    ev(27.5 + i * 0.12, E.tick_pop(rng(70 + i)), -24)
ev(29.78, I.glock(F(84), 0.6, r), -15); ev(29.78, P.stamp(rng(71)), -17)
# 15-16: tablet chime, end pop
ev(30.8, I.glock(F(88), 0.5, r, 0.6), -17); ev(30.95, I.glock(F(91), 0.5, r, 0.6), -17); pop(32.95)

env = np.zeros(N)
for w in words:
    env[ns(max(0, w["s"] - 0.1)):ns(min(DUR, w["e"] + 0.2))] = 1
env = ndimage.uniform_filter1d(env, ns(0.25))
music *= dbg(V - 13 - integrated(music))
music *= dbg(-4.0 * env)[None, :]
music = fades(music, 0.02, 0.8)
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
