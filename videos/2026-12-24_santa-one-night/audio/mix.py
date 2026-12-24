# Soundtrack: Adam voice + a bouncy original Christmas tune (pluck bass, off-beat plucks, glock melody, sleigh bells,
# brushes) that turns tense for the speed/heat beats (pad + timpani), drops out for the squash, goes music-box soft for
# "who delivers?", then a warm reveal. SFX: bells, whooshes, pops, blink, sonic boom, sizzle, meteor boom, boing. ~-15 LUFS.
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

DUR = 1575 / 30
N = ns(DUR)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
assert sr == SR
voice = np.zeros(N); v = x.mean(0); voice[:min(N, len(v))] = v[:N]; voice = st(voice)
V = integrated(voice)
r = rng(24)
F = I.m2f

# ---- music
music = np.zeros((2, N))
def note(t, y, g=1.0, p=0.0):
    if 0 <= t < DUR:
        place(music, pan(y, p) if np.asarray(y).ndim == 1 else y, t, g)
BEAT = 0.4
chords = [(48, [64, 67, 72]), (53, [65, 69, 72]), (55, [62, 67, 71]), (48, [64, 67, 72]),
          (45, [64, 69, 72]), (50, [62, 65, 69]), (55, [62, 65, 71]), (48, [64, 67, 72])]   # C F G C Am Dm G7 C
tune = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72, 71, 67, 69, 71,
        72, 76, 79, 81, 79, 76, 74, 72, 69, 72, 71, 74, 72, 71, 72, 0]
def jolly(t0, t1, k0=0, bells=True):
    k = k0
    t = t0
    while t < t1:
        root, up = chords[(k // 4) % 8]
        note(t, I.pluck(F(root - (12 if k % 2 == 0 else 5)), 0.8, r, 0.7, 0.35), 1.0, -0.2)
        note(t + BEAT / 2, I.pluck(F(up[k % 3]), 0.45, r, 0.4, 0.6), 0.5, 0.3)
        if k % 2 == 1:
            note(t, I.brush(0.4, r), 0.6, 0.1)
        m = tune[k % 32]
        if m:
            note(t, I.glock(F(m), 0.4, r, 0.9), 0.5, -0.3)
        if bells:
            note(t, X.jingle(r, 6), 0.16 if k % 2 == 0 else 0.1, 0.4)
        t += BEAT
        k += 1
jolly(0.25, 24.8)
jolly(25.0, 33.0, 8)
# tension: low pad + timpani pulses through the air / heat, rising
for t0, ch, d in ((33.0, [45, 52, 57, 60], 3.4), (36.3, [44, 52, 56, 59], 3.0)):
    note(t0, np.asarray(I.pad([F(m) for m in ch], d, 0.6, r, 0.4, 0.6), float), 0.9)
for i in range(14):
    note(33.2 + i * 0.43, I.timpani(F(33 + (i // 5)), 0.5 + i * 0.03, r, 0.8), 0.7)
# squash: silence, then the boing (sfx); soft music box for "who delivers?"
for i, m in enumerate([76, 79, 74, 72, 71, 72, 74, 67]):
    note(43.3 + i * 0.45, I.musicbox(F(m), 0.5, r, 1.4), 0.6, 0.2)
note(43.2, np.asarray(I.pad([F(m) for m in (53, 60, 65, 69)], 4.2, 0.4, r, 0.8, 1.0), float), 0.6)
# reveal: sting then the warm jolly ending
note(48.35, I.glock(F(84), 0.8, r, 1.6), 0.8); note(48.35, I.glock(F(79), 0.7, r, 1.6), 0.6)
jolly(48.8, 52.3, 0)
note(51.6, I.triangle(0.6, r, 1.6), 0.7)
note(51.6, I.glock(F(84), 0.7, r, 1.8), 0.6)

# ---- sfx
sfx = np.zeros((2, N))
def ev(t, y, lu, p=0.0):
    y = np.asarray(y, float)
    y = pan(y, p) if y.ndim == 1 else y
    m = momentary_max(y)
    if np.isfinite(m):
        place(sfx, y * dbg(V + lu - m), t, 1.0)

# cuts
for t0, d, lu in ((4.0, 0.45, -19), (8.85, 0.5, -19), (12.9, 0.6, -17), (17.0, 0.5, -18), (25.0, 0.6, -16), (32.9, 0.5, -18),
                  (35.9, 0.5, -18), (39.9, 0.5, -18), (43.0, 0.6, -19)):
    ev(t0, G.whoosh(d, rng(int(t0 * 10)), 0.3, 300, 2600), lu)
# 1: the sleigh flies in with bells, tag pop
ev(0.0, X.sleigh_bells(3.8, rng(1), 6.0), -17, -0.5)
ev(0.2, D.flyby(rng(2), 2.4, 0.6), -22, -0.3)
ev(2.6, I.glock(F(84), 0.6, r), -15)
# 2: kids pop up, giggle; Santa hats poof on "Christmas"
for i, t0 in enumerate(np.linspace(4.45, 5.9, 16)):
    ev(t0, E.tick_pop(rng(20 + i)), -24 + (i % 3), ((i * 5) % 7 - 3) / 5)
ev(5.3, G.hurrah(rng(31), 330, 1.4, kid=True), -21)
for i in range(4):
    ev(7.2 + i * 0.08, D.poof(rng(40 + i)), -21, (i - 1.5) / 2)
ev(7.25, X.jingle(rng(45), 9), -16)
# 3: houses pop across the plain
for i in range(22):
    ev(10.5 + i * 0.05, E.tick_pop(rng(50 + i)), -25 + (i % 3), (i % 5 - 2) / 3)
ev(11.6, I.glock(F(79), 0.6, r), -15)
# 4: globe: soft space air, tag chime
ev(13.0, fades(G.breeze(4.0, rng(60), 0.6, 0.1, 600), 0.4, 0.8), -26)
ev(14.75, I.glock(F(86), 0.6, r), -15); ev(14.75, I.triangle(0.4, r, 1.2), -20)
# 5: the dash: running bells, gift pops speeding up, tag
ev(17.0, X.sleigh_bells(5.0, rng(70), 9.0), -21)
tp = 17.3
i = 0
while tp < 22.0:
    ev(tp, E.tick_pop(rng(80 + i)), -24 + (i % 3), ((i * 3) % 5 - 2) / 3)
    tp += max(0.04, 0.35 - (tp - 17.3) * 0.07); i += 1
ev(17.6, I.glock(F(84), 0.6, r), -15)
ev(19.5, G.whoosh(2.4, rng(81), 0.7, 500, 4000), -22)
# 6: blink: lids, then the 300-houses stinger and a pant
ev(22.06, X.blink(rng(90)), -14); ev(22.4, X.blink(rng(91)), -18)
ev(22.45, X.jingle(rng(92), 10), -15)
ev(23.75, I.glock(F(79), 0.6, r), -15); ev(23.9, I.glock(F(84), 0.6, r), -15)
ev(24.0, G.oof(rng(93), "oof"), -22)
# 7: sleigh at speed: bells, wind, then the sonic boom
ev(25.0, X.sleigh_bells(5.2, rng(100), 7.0), -20, -0.3)
ev(25.0, fades(G.breeze(8.0, rng(101), 1.0, 0.25, 2200), 0.5, 0.5), -21)
ev(27.5, I.glock(F(86), 0.6, r), -16)
ev(30.2, X.sonic_boom(rng(102)), -8); ev(30.2, I.cymbal(0.8, r, 2.2), -16)
ev(30.4, fades(G.breeze(2.6, rng(103), 1.4, 0.3, 4000), 0.05, 0.6), -18)
# 8: the air piles up: roaring rumble
ev(33.0, fades(D.rumble(3.0, rng(110), 1.0), 0.6, 0.4), -15)
ev(33.6, fades(G.breeze(2.6, rng(111), 1.6, 0.4, 5000), 0.3, 0.4), -18)
# 9: heat sizzle, then the meteor flash
ev(36.4, X.sizzle(2.9, rng(120)), -13)
ev(37.0, D.flyby(rng(121), 2.2, 0.85), -16)
ev(39.21, D.boom(rng(122), 1.8), -10); ev(39.25, D.poof(rng(123)), -14)
ev(39.6, G.oof(rng(124), "oof"), -21)
# 10: squash creak, then the boing on "flat"
ev(41.5, G.creak(1.1, rng(130), 80, 50), -18)
ev(42.73, X.boing(rng(131)), -11)
# 11: tree twinkles + gift pops
for i in range(6):
    ev(43.4 + 0.15 * i, E.tick_pop(rng(140 + i)), -22)
for i, m in enumerate((96, 91, 98)):
    ev(44.0 + i * 0.6, I.glock(F(m), 0.35, r, 0.6), -24, 0.4)
# 12: turn round (fast whoosh), caught! tags, jingle at the end
ev(47.35, G.whoosh(0.9, rng(150), 0.5, 400, 4000), -14)
ev(48.3, G.whoa(rng(151)), -19)
ev(49.2, E.tick_pop(rng(152)), -17); ev(49.85, E.tick_pop(rng(153)), -17)
ev(50.6, X.jingle(rng(154), 10), -15); ev(50.6, I.glock(F(88), 0.6, r), -16)

# ---- mix: duck music under speech, voice on top, limiter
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
