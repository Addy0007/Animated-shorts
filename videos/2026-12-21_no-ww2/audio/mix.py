# Soundtrack: Adam voice + a light storybook "atlas" march (pluck, glock, soft brushes; a warm pad for the Moon and the
# grandparents) ducked under speech + synthesized SFX (stamp on the date, crowd cheer, map ripple ticks, the wall crumbling,
# flag pops, jet, computer beeps, rocket rumble + sputter, phone->radio poof, classroom gasp), about -15 LUFS.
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

DUR = 1716 / 30
N = ns(DUR)
words = json.load(open(os.path.join(HERE, "..", "voice", "words.json")))
x, sr = read_wav(os.path.join(HERE, "..", "voice", "voice.wav"))
assert sr == SR
voice = np.zeros(N); v = x.mean(0); voice[:min(N, len(v))] = v[:N]; voice = st(voice)
V = integrated(voice)
r = rng(77)
F = I.m2f

# ---- music: pluck bass + off-beat chords + glock tune, brushes; pad under the Moon and the living room
music = np.zeros((2, N))
def note(t, y, g=1.0, p=0.0):
    if 0 <= t < DUR:
        place(music, pan(y, p) if np.asarray(y).ndim == 1 else y, t, g)
BEAT = 0.46
chords = [(50, [62, 66, 69]), (47, [62, 66, 71]), (43, [62, 67, 71]), (45, [61, 64, 69])]   # D  Bm  G  A
tune = [74, 76, 78, 76, 74, 71, 74, 69, 71, 73, 74, 76, 78, 81, 78, 76]
for k in range(int(DUR / BEAT)):
    t = 2.6 + k * BEAT
    if t > 55.6:
        break
    root, up = chords[(k // 4) % 4]
    soft = 41.8 <= t < 51.0
    note(t, I.pluck(F(root - (12 if k % 2 == 0 else 5)), 0.8, r, 0.7, 0.35), 0.55 if soft else 1.0, -0.2)
    note(t + BEAT / 2, I.pluck(F(up[k % 3]), 0.45, r, 0.4, 0.6), 0.5, 0.3)
    if not soft and k % 2 == 0:
        note(t + BEAT / 2, I.brush(0.35, r), 0.6, 0.1)
    if k % 2 == 0 and (12.5 < t < 31.5 or 51 < t):
        note(t, I.glock(F(tune[(k // 2) % 16]), 0.35, r, 1.0), 0.45, -0.3)
for t0, ch, d in ((41.8, [50, 57, 62, 66], 4.6), (46.4, [43, 55, 59, 62], 4.6)):
    pd = np.asarray(I.pad([F(m) for m in ch], d, 0.55, r, 0.8, 1.2), float)
    note(t0, pd, 0.9)
note(0.0, I.timpani(F(38), 0.9, r, 2.6), 0.8)
note(1.33, I.timpani(F(38), 1.0, r, 2.4), 1.0)

# ---- sfx
sfx = np.zeros((2, N))
def ev(t, y, lu, p=0.0):
    y = np.asarray(y, float)
    y = pan(y, p) if y.ndim == 1 else y
    m = momentary_max(y)
    if np.isfinite(m):
        place(sfx, y * dbg(V + lu - m), t, 1.0)

# cuts / camera flights
for t0, d, lu in ((3.5, 0.5, -18), (10.3, 0.6, -18), (12.85, 0.45, -18), (18.35, 0.5, -17), (21.6, 0.45, -18), (25.65, 0.45, -18),
                  (27.2, 0.6, -14), (29.0, 0.8, -16), (31.4, 0.5, -17), (33.6, 0.6, -16), (37.1, 0.5, -17), (41.7, 0.5, -18), (46.0, 0.5, -18), (50.8, 0.5, -18), (54.9, 0.9, -16)):
    ev(t0, G.whoosh(d, rng(int(t0 * 10)), 0.3, 300, 2600), lu)
# hook: tag pop, the big stamp on "never"
ev(0.4, I.glock(F(81), 0.6, r), -14); ev(1.33, D.boom(rng(5), 1.4), -9); ev(1.35, E.tally_stroke(rng(6)), -14)
# survivors: pops as they appear, a cheer, the flag
for i, t0 in enumerate(np.linspace(3.95, 5.3, 12)):
    ev(t0, E.tick_pop(rng(20 + i)), -24 + (i % 3), ((i * 5) % 7 - 3) / 5)
ev(4.0, I.glock(F(86), 0.6, r), -14)
ev(4.4, fades(G.babble(4.0, rng(30), 180, 1.0, 4.6, 0.85), 0.3, 1.2), -24)
ev(5.4, G.hurrah(rng(31), 170, 1.0), -19)
ev(8.2, G.flag_flutter(1.6, rng(32)), -22); ev(8.3, I.glock(F(79), 0.6, r), -14)
# "now watch the map": ripple of little wooden ticks
for i in range(16):
    ev(10.95 + i * 0.07, E.tick_pop(rng(40 + i)), -25 + (i % 3), (i % 5 - 2) / 3)
# Germany: merge thunk, flag, the wall crumbles
ev(14.2, E.tank_clank(rng(50)), -18); ev(14.65, G.flag_flutter(1.2, rng(51)), -22); ev(14.7, I.glock(F(83), 0.6, r), -15)
ev(16.5, G.timber_tear(rng(52), 0.9), -14); ev(16.6, D.rumble(1.6, rng(53), 0.9), -18)
for i in range(6):
    ev(16.55 + i * 0.09, G.wood_crack(rng(54 + i)), -20, (i % 3 - 1) / 2)
ev(17.0, D.poof(rng(60)), -20)
# Korea: fence sinks, halves click together, flag
ev(19.35, E.wire_twang(rng(61)), -20); ev(19.8, E.tank_clank(rng(62)), -17); ev(20.3, I.glock(F(86), 0.6, r), -14); ev(20.3, G.flag_flutter(1.0, rng(63)), -23)
# Poland: lifts (whoosh up), slides, lands with a thump; Germany fills in
ev(22.6, G.whoosh(1.4, rng(64), 0.5, 200, 1600), -17); ev(24.27, G.push_thump(rng(65)), -12); ev(24.6, E.tick_pop(rng(66)), -16)
ev(24.6, I.glock(F(79), 0.5, r), -15)
# empire: flag pops and the red tiles flipping
ev(26.15, G.flag_flutter(1.0, rng(70)), -22)
for i in range(10):
    ev(27.8 + i * 0.09, E.tick_pop(rng(71 + i)), -23)
for i, t0 in enumerate((28.7, 29.4, 29.6, 29.8, 30.0)):
    ev(t0, I.glock(F(79 + 3 * i), 0.45, r), -17)
for i in range(14):
    ev(29.2 + i * 0.06, E.tick_pop(rng(90 + i)), -24)
ev(30.1, I.glock(F(91), 0.6, r), -14)
# UN cross + flag drop; cold war: fence rises (ratchet) then crashes
ev(32.45, D.boom(rng(100), 1.0), -13); ev(32.5, E.tally_stroke(rng(101)), -16)
ev(34.0, E.ratchet(rng(102), 0.4), -18); ev(34.9, G.timber_tear(rng(103), 0.7), -16); ev(35.35, D.boom(rng(104), 1.0), -13)
# tech: fast-forward zip, jet fly-by, computer beeps, rocket clunk
ev(38.2, G.whoosh(0.35, rng(110), 0.2, 800, 4000), -16)
ev(38.4, D.flyby(rng(111), 2.0, 0.5), -12, -0.4)
for i in range(8):
    ev(39.6 + i * 0.11, I.glock(F(96 + (i * 5) % 12), 0.3, r, 0.25), -21, 0.2)
ev(40.27, E.tank_clank(rng(112)), -16)
# Moon: lift-off rumble, the sputter, a sad slide-whistle-ish glock fall
ev(42.3, fades(D.rumble(3.2, rng(120), 1.0), 0.2, 1.0), -12)
ev(42.4, fades(E.engine(1.8, rng(121), lambda tt: 900 + 600 * tt), 0.1, 0.6), -18)
for i in range(6):
    ev(43.85 + i * 0.16, E.lewis_shot(rng(130 + i), 2.0), -21)
for i, m in enumerate((79, 76, 72, 67)):
    ev(44.45 + i * 0.14, I.glock(F(m), 0.5, r, 0.6), -16)
# grandparents: arrivals, warm chatter, poof phone -> radio, radio crackle
for i in range(10):
    ev(46.4 + i * 0.16, E.tick_pop(rng(140 + i)), -23, (i % 5 - 2) / 3)
ev(46.6, fades(G.babble(2.6, rng(150), 140, 1.0, 3.2, 0.7), 0.2, 0.8), -22)
ev(49.06, D.poof(rng(151)), -14)
ev(49.3, fades(G.breeze(1.4, rng(152), 1.0, 0.3, 3000), 0.05, 0.4), -26)
# classroom: page flip, gasp, end whoosh into the map
ev(51.4, E.paper_flutter(0.6, rng(160)), -18)
ev(53.75, G.whoa(rng(161)), -15)
ev(53.9, I.glock(F(86), 0.7, r), -13); ev(54.05, I.glock(F(91), 0.7, r), -14)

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
