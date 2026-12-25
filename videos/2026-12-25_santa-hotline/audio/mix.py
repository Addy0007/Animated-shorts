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

DUR = 1650 / 30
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
BEAT = 0.44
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
swing(0.2, 12.2)
# hotline: tension
for t0, ch, d in ((12.3, [38, 45, 50, 53], 5.0), (17.4, [37, 44, 49, 52], 6.0)):
    note(t0, np.asarray(I.pad([F(m) for m in ch], d, 0.55, r, 0.4, 0.8), float), 0.9)
for i in range(8):
    note(12.4 + i * 0.6, I.timpani(F(31), 0.45, r, 0.9), 0.6)
# kid asks: music box
for i, m in enumerate([77, 76, 74, 72, 74, 69]):
    note(23.6 + i * 0.55, I.musicbox(F(m), 0.5, r, 1.4), 0.6, 0.2)
# ho ho ho: swing comes back with bells to the end (soft under the years / tablet)
swing(30.5, 52.2, True, 0)
note(52.4, I.vibes(F(77), 0.7, r, 2.0), 0.7); note(52.4, I.vibes(F(81), 0.6, r, 2.0), 0.6); note(52.4, I.triangle(0.5, r, 1.8), 0.6)
note(53.2, X.jingle(r, 10), 0.3)

sfx = np.zeros((2, N))
def ev(t, y, lu, p=0.0):
    y = np.asarray(y, float)
    y = pan(y, p) if y.ndim == 1 else y
    m = momentary_max(y)
    if np.isfinite(m):
        place(sfx, y * dbg(V + lu - m), t, 1.0)

for t0, d, lu in ((8.9, 0.45, -20), (12.1, 0.4, -19), (23.3, 0.4, -20), (27.9, 0.4, -20), (34.9, 0.45, -19), (37.0, 0.4, -20), (41.3, 0.6, -18), (47.0, 0.5, -19), (51.1, 0.4, -20)):
    ev(t0, G.whoosh(d, rng(int(t0 * 10)), 0.3, 300, 2600), lu)
# 1-2: paper rustle, tag, the pen circle, typo strike
ev(0.1, E.paper_flutter(0.6, rng(1)), -20); ev(0.3, I.vibes(F(84), 0.6, r, 1.2), -16)
ev(5.7, E.pencil(0.8, rng(2)) if hasattr(E, "pencil") else E.paper_flutter(0.5, rng(2)), -18)
ev(7.5, E.tally_stroke(rng(3)), -14); ev(7.55, D.squeak(rng(4), 900), -20)
# 3: dial
ev(11.3, P.dial(rng(10), (6, 6, 8)), -18)
# 4: the red phone rings, stamp on "top-secret"
ev(12.2, P.ring_pattern(rng(11), 2, 1.1, 0.5), -12)
ev(12.85, P.stamp(rng(12)), -12)
ev(14.9, P.ring_pattern(rng(13), 1, 0.9, 0.3), -14)
# 5: pick-up, alarm
ev(18.55, P.pickup(rng(14)), -13)
ev(20.9, P.buzzer(2.4, rng(15)), -16)
# 7: the hat poof
ev(32.65, D.poof(rng(20)), -15); ev(32.7, X.jingle(rng(21), 10), -16)
# 8: phones everywhere, then answered
for i in range(4):
    ev(35.1 + i * 0.22, P.ring_pattern(rng(30 + i), 1, 0.8, 0.2), -17, (i - 1.5) / 2)
    ev(35.8 + i * 0.25, P.pickup(rng(40 + i)), -20, (i - 1.5) / 2)
# 9: radar pings, blip
for i in range(3):
    ev(37.4 + i * 1.3, P.radar_ping(rng(50 + i)), -18)
ev(40.8, P.radar_ping(rng(55), 1900), -14)
# 10: sleigh bells, year ticks
ev(41.4, X.sleigh_bells(5.6, rng(60), 6.0), -19, -0.3)
for i in range(22):
    ev(42.6 + i * 0.16, E.tick_pop(rng(70 + i)), -25)
ev(45.4, I.glock(F(84), 0.6, r), -16)
# 11: tablet chime
ev(47.3, I.glock(F(88), 0.5, r, 0.6), -18); ev(47.45, I.glock(F(91), 0.5, r, 0.6), -18)
# 12: tag pop
ev(51.7, E.tick_pop(rng(90)), -17)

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
