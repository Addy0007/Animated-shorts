# Original comic military march for the Emu War short, composed and synthesized here (G major, 120 bpm, bar = 2 s).
# Sections follow the picture: mock-heroic hook that deflates on "And lost" | light pizzicato story | plea |
# full march as the army arrives, snare roll into "opened fire" | (dead stop under the first burst) | double-time
# galop chase | sneaky lookout pizzicato | galop for the truck, brass "wah" fall on "faster" | music-box analogy |
# low drone + stab after "tanks" | slow sad brass home | tally plinks | sly field walk | march finale, button on "birds".
import numpy as np
from dsp import SR, ns, rng, pan, place, fades, dbg, make_ir, convolve_st, integrated, lp, hp
import instruments as I
import timeline as T

N = ns(T.DUR)
Q = 0.5  # quarter note (s)

# theme (bar, beat, length in quarters, midi) - original tune in G
THEME = [
    (1, 0, 1, 74), (1, 1, .5, 71), (1, 1.5, .5, 72), (1, 2, 1, 74), (1, 3, 1, 79),
    (2, 0, .75, 78), (2, .75, .25, 76), (2, 1, 1, 74), (2, 2, 1.5, 71),
    (3, 0, 1, 72), (3, 1, .5, 76), (3, 1.5, .5, 74), (3, 2, 1, 72), (3, 3, 1, 69),
    (4, 0, .5, 71), (4, .5, .5, 69), (4, 1, .5, 67), (4, 1.5, .5, 69), (4, 2, 2, 74),
    (5, 0, 1, 74), (5, 1, .5, 71), (5, 1.5, .5, 72), (5, 2, 1, 74), (5, 3, 1, 79),
    (6, 0, .75, 81), (6, .75, .25, 79), (6, 1, .5, 78), (6, 1.5, .5, 76), (6, 2, 1, 74), (6, 3, 1, 71),
    (7, 0, .5, 72), (7, .5, .5, 76), (7, 1, 1, 79), (7, 2, .5, 78), (7, 2.5, .5, 76), (7, 3, 1, 74),
    (8, 0, 1, 78), (8, 1, 1, 74), (8, 2, 2, 79),
]
CHB = {1: ["G"] * 4, 2: ["D7", "D7", "G", "G"], 3: ["C", "C", "Am", "Am"], 4: ["G", "G", "D", "D"], 5: ["G"] * 4,
       6: ["D", "D", "G", "G"], 7: ["C", "C", "D", "D"], 8: ["D7", "D7", "G", "G"]}
CH = {
    "G": dict(oom=(43, 38), pah=[59, 62, 67], hi=[67, 71, 74]),
    "D": dict(oom=(38, 45), pah=[57, 62, 66], hi=[62, 66, 69]),
    "D7": dict(oom=(38, 45), pah=[54, 60, 62], hi=[60, 62, 66]),
    "C": dict(oom=(36, 43), pah=[55, 60, 64], hi=[60, 64, 67]),
    "Am": dict(oom=(45, 40), pah=[57, 60, 64], hi=[60, 64, 69]),
    "Em": dict(oom=(40, 47), pah=[55, 59, 64], hi=[59, 64, 67]),
    "B7": dict(oom=(35, 42), pah=[54, 57, 63], hi=[57, 63, 66]),
}
F = I.m2f

# where each section of the music sits (used for the cue sheet and the level automation)
SECTIONS = [
    ("hook", 0.0, T.FLASH), ("story", T.FLASH, 16.75), ("plea", 16.75, 19.6), ("army", 19.6, 27.43),
    ("dropout", 27.43, 28.7), ("chase", 28.7, 31.75), ("lookout", 31.75, 35.73), ("track", 35.73, 37.97),
    ("truck", 37.97, 43.73), ("analogy", 43.73, 47.67), ("tanks", 47.67, 52.27), ("home", 52.27, 54.53),
    ("tally", 54.53, 56.53), ("field", 56.53, 60.07), ("finale", 60.07, T.DUR),
]


def swingb(b):
    fl = np.floor(b)
    fr_ = b - fl
    return fl + (2 / 3 if fr_ in (0.5, 0.75) else (1 / 3 if fr_ == 0.25 else fr_))


def theme(t_bar1, bars=range(1, 9), transpose=0, swing=False, late=0.0, q=Q):
    """notes of the given bars, re-based so that the first listed bar starts at t_bar1"""
    ev = []
    b0 = min(bars)
    for (b, beat, d, m) in THEME:
        if b not in bars:
            continue
        bb = swingb(beat) if swing else beat
        ev.append((t_bar1 + (b - b0) * 4 * q + bb * q + late, d * q, m + transpose))
    return sorted(ev)


class Band:
    def __init__(self):
        self.tr = {}
        self.send = {}
        self.cues = []

    def track(self, name, send):
        if name not in self.tr:
            self.tr[name] = np.zeros((2, N))
            self.send[name] = send
        return self.tr[name]

    def add(self, name, x, t, p=0.0, g=1.0, send=0.15):
        buf = self.track(name, send)
        place(buf, pan(x, p) if np.ndim(x) == 1 else x, t, g)


R = rng(1831)


def _r():
    return rng(int(R.integers(1 << 30)))


def oompah(b, t_bar, chords, vel=0.6, every=True, pah_vel=0.4, bounce=False, pah=True, q=Q):
    """tuba on the beats (root/fifth alternating) + after-beat horns on the &s; bounce = octave eighths"""
    for beat in range(4):
        c = CH[chords[beat]]
        t = t_bar + beat * q
        if bounce:
            lo = c["oom"][0] if c["oom"][0] >= 36 else c["oom"][0] + 12
            b.add("tuba", I.brass(F(lo), 0.2, vel, _r(), "tuba", scoop=-30), t, -0.1)
            b.add("tuba", I.brass(F(lo + 12), 0.16, vel * 0.85, _r(), "tuba", scoop=-45), t + q / 2, -0.1)
        elif every or beat in (0, 2):
            m = c["oom"][beat % 2] if every else c["oom"][0 if beat == 0 else 1]
            b.add("tuba", I.brass(F(m), 0.3, vel * (1.0 if beat in (0, 2) else 0.88), _r(), "tuba"), t, -0.1)
        if pah:
            if every:
                for k, m in enumerate(c["pah"]):
                    b.add("pah", I.brass(F(m), 0.15 * q / Q, pah_vel, _r(), "horn", scoop=-12), t + q / 2 + 0.004 * k, 0.32 - 0.12 * k)
            elif beat in (1, 3):
                for k, m in enumerate(c["pah"]):
                    b.add("pah", I.brass(F(m), 0.17, pah_vel, _r(), "horn", scoop=-12), t + 0.004 * k, 0.32 - 0.12 * k)


SN = {
    "light": [1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 2, 0, 1, 1],
    "march": [3, 0, 1, 1, 2, 0, 1, 0, 3, 0, 1, 1, 2, 0, 1, 0],
    "drive": [2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1],
}


def snare_bar(b, t_bar, pat, vel, steps=range(16), cres=0.0, q=Q):
    for s in steps:
        v = SN[pat][s]
        if not v:
            continue
        t = t_bar + s * q / 4
        vv = vel * (1 + cres * s / 16) * {1: 0.5, 2: 0.9, 3: 0.95}[v] * R.uniform(0.93, 1.05)
        if v == 3:
            b.add("snare", I.snare(vv * 0.4, _r()), t - 0.026, 0.05)
        b.add("snare", I.snare(vv, _r()), t + R.normal(0, 0.002), 0.05)


def roll(b, t0, t1, v0, v1, accent=None, at=None):
    for t, v in I.snare_roll(t0, t1, v0, v1, _r()):
        b.add("snare", I.snare(v, _r(), dur=0.14, buzz=True), t, 0.05)
    if accent:
        at = t1 if at is None else at
        b.add("snare", I.snare(accent * 0.4, _r()), at - 0.026, 0.05)
        b.add("snare", I.snare(accent, _r()), at, 0.05)


def melody(b, name, notes, vel, transpose=0, fn="glock", p=0.0, gate=0.9):
    for (t, d, m) in notes:
        m = m + transpose
        if fn == "glock":
            x = I.glock(F(m), vel * R.uniform(0.92, 1.05), _r())
        elif fn == "fife":
            x = I.fife(F(m), d * gate, vel * R.uniform(0.94, 1.04), _r())
        elif fn == "vibes":
            x = I.vibes(F(m), vel * R.uniform(0.92, 1.05), _r(), dur=max(1.2, d + 0.8), damp=d + 0.35)
        elif fn == "musicbox":
            x = I.musicbox(F(m), vel * R.uniform(0.92, 1.05), _r())
        b.add(name, x, t, p)


def chorus(b, name, notes, voices, seed, joins=None, falters=None, spread=0.75, vel=1.0, solo_gain=1.0):
    """several soldiers whistling the same tune: own detune, timing, vibrato, breath and place in the column"""
    rr = rng(seed)
    for v in range(voices):
        rv = rng(seed * 101 + v)
        nv = [(t, d, m, vel * rv.uniform(0.85, 1.0)) for (t, d, m) in notes if joins is None or t >= joins[v] - 1e-6]
        if not nv:
            continue
        fal = (falters[v], -rv.uniform(1.2, 3.2)) if falters else None
        t0, y = I.whistle(nv, rv, detune=rv.uniform(-11, 11) if v else 0.0, jit=0.010, lag=rv.uniform(0, 0.022) if v else 0.0,
                          vib_rate=rv.uniform(5.0, 6.6), vib_depth=rv.uniform(10, 22), breath=rv.uniform(0.04, 0.07), falter=fal)
        g = (solo_gain if v == 0 else rv.uniform(0.45, 0.8))
        p = 0.0 if v == 0 else spread * rr.uniform(-1, 1)
        if v:  # the rest of the column is further away: a little duller
            y = lp(y, rv.uniform(5000, 9000), 1)
        b.add(name, y, t0, p, g)


def pizz_bass(b, t_bar, chords, vel=0.5, q=Q, walk=False):
    for beat in range(4):
        c = CH[chords[beat]]
        m = c["oom"][beat % 2] + 12
        if walk and beat == 3:
            m += 2
        b.add("pluck", I.pluck(F(m), vel * (1.0 if beat in (0, 2) else 0.8), _r(), 0.5, 0.4), t_bar + beat * q, -0.15)


def chord_stab(b, t, chord, vel=0.8, dur=0.35, name="stab", fall=0.0):
    c = CH[chord]
    for k, m in enumerate([c["oom"][0] + 12] + c["hi"]):
        b.add(name, I.brass(F(m), dur, vel, _r(), "stab", scoop=-18, fall=fall), t + 0.003 * k, -0.3 + 0.2 * k)


def build():
    b = Band()
    for name, send in [("fife", 0.16), ("glock", 0.22), ("tuba", 0.10), ("pah", 0.18), ("snare", 0.13), ("cymbal", 0.16),
                       ("stab", 0.16), ("timpani", 0.18), ("pad", 0.25), ("vibes", 0.26), ("musicbox", 0.26), ("pluck", 0.18),
                       ("lead", 0.18), ("triangle", 0.25)]:
        b.track(name, send)
    C = b.cues.append

    # ============ HOOK 0 - 4.63: mock-heroic: snare + brass + fife, theme bars 1-2; a sagging brass "wah" on "And lost"
    h = theme(0.0, bars=[1, 2])
    melody(b, "fife", h, 0.7, 0, "fife", 0.15)
    for (t, d, m) in h:
        b.add("lead", I.brass(F(m - 12), d * 0.92, 0.7, _r(), "horn", scoop=-14), t, -0.2)
    for bar in (1, 2):
        tb = (bar - 1) * 2.0
        oompah(b, tb, CHB[bar], 0.7, True, 0.42)
        snare_bar(b, tb, "march", 0.6, steps=range(16) if bar == 1 else range(8))
    b.add("cymbal", I.cymbal(0.45, _r()), 0.0, 0.0)
    for k, m in enumerate([67, 66, 65]):                       # deflating trombone-ish "wah wah waaah" after "lost." (4.41)
        b.add("lead", I.brass(F(m - 12), 0.11 if k < 2 else 0.2, 0.6, _r(), "soft", scoop=-30, fall=-1.5 if k == 2 else 0), 4.36 + k * 0.09, 0.0)
    C((0.0, "hook: theme bars 1-2 tutti (fife + horn lead, tuba, after-beats, snare, cymbal)"))
    C((4.36, "brass 'wah-wah-waah' sagging down a semitone right after 'And lost.', cut by the white flash at 4.63"))

    # ============ STORY 4.63 - 16.75: light, pizzicato + glock theme; a little stagger as the fence goes
    s0 = 4.75
    st_ = theme(s0, bars=range(1, 7))
    melody(b, "glock", st_, 0.42, 12, "glock", 0.3)
    for bar in range(1, 7):
        tb = s0 + (bar - 1) * 2.0
        pizz_bass(b, tb, CHB[bar], 0.5)
        if bar >= 4:
            snare_bar(b, tb, "light", 0.3)
    b.add("cymbal", I.cymbal(0.25, _r()), 13.47, 0.3)            # the first post hits the ground
    b.add("timpani", I.timpani(F(43), 0.6, _r()), 13.47, 0.0)
    C((s0, "story: theme bars 1-6, glock over pizzicato bass; light snare from the herd arriving"))
    C((13.47, "timpani + soft cymbal as the first fence post hits the ground"))

    # ============ PLEA 16.75 - 19.6: soft pad Em - C - D, vibes sigh
    for k, (ch, t, d) in enumerate([("Em", 16.75, 1.0), ("C", 17.75, 1.0), ("D", 18.75, 0.9)]):
        b.add("pad", I.pad([F(m) for m in CH[ch]["pah"]], d, 0.5, _r(), att=0.15, rel=0.35), t)
    melody(b, "vibes", [(16.75, 0.9, 71), (17.75, 0.9, 72), (18.75, 0.8, 74)], 0.5, 0, "vibes", 0.2)
    C((16.75, "plea: soft pad Em - C - D, vibes rising under 'begged the defence minister'"))

    # ============ ARMY 19.6 - 27.43: the tick, then the full march (bars 1-3 + half of 4), roll into 'opened fire'
    b.add("triangle", I.triangle(0.5, _r()), T.TICK, 0.3)
    a0 = 19.75
    ar = theme(a0, bars=[1, 2, 3, 4])
    ar = [n for n in ar if n[0] < 26.75]
    melody(b, "fife", ar, 0.72, 0, "fife", 0.15)
    melody(b, "glock", ar, 0.32, 12, "glock", 0.35)
    for (t, d, m) in ar:
        b.add("lead", I.brass(F(m - 12), d * 0.9, 0.62, _r(), "horn", scoop=-14), t, -0.2)
    for bar in range(1, 5):
        tb = a0 + (bar - 1) * 2.0
        oompah(b, tb, CHB[bar], 0.72, True, 0.45)
        snare_bar(b, tb, "march", 0.58, steps=range(16) if bar < 4 else range(8))
    b.add("cymbal", I.cymbal(0.5, _r()), a0, 0.0)
    b.add("cymbal", I.cymbal(0.35, _r()), 23.75, 0.0)
    roll(b, 26.75, 27.36, 0.25, 0.75)
    C((19.63, "triangle ting with the tick on 'agreed', march begins 19.75 (theme bars 1-4, fife + brass + snare)"))
    C((26.75, "snare roll crescendo 26.75-27.36 - DEAD STOP on 'opened fire' (27.43): the guns take over"))

    # ============ CHASE 28.7 - 31.75: double-time galop (bars 5-7 at 240 bpm)
    q2 = Q / 2
    c0 = 28.75
    ch = theme(c0, bars=[5, 6, 7], q=q2)
    melody(b, "fife", ch, 0.7, 12, "fife", 0.15, gate=0.75)
    melody(b, "glock", ch, 0.3, 12, "glock", 0.35)
    for bar, cb in enumerate([5, 6, 7]):
        tb = c0 + bar * 4 * q2
        oompah(b, tb, CHB[cb], 0.68, True, 0.4, bounce=True, q=q2)
        snare_bar(b, tb, "drive", 0.5, q=q2)
    oompah(b, c0 + 3, ["D", "D", "D", "D"], 0.6, True, 0.35, bounce=True, q=q2)
    roll(b, 31.0, 31.6, 0.3, 0.5)
    C((28.75, "galop: theme bars 5-7 in double time (fife up an octave, bouncing tuba, driving snare) as the emus scatter"))

    # ============ LOOKOUT 31.75 - 35.73: sneaky staccato pizzicato in E minor, vibes
    sneak = [(0, 64), (0.5, 67), (1.0, 71), (1.5, 67), (2.0, 64), (2.5, 66), (3.0, 67), (3.5, 63)]
    for rep in range(2):
        t0 = 31.85 + rep * 2.0
        for (dt, m) in sneak:
            b.add("pluck", I.pluck(F(m - 12), 0.55, _r(), 0.35, 0.3), t0 + dt * 0.5, -0.2)
        b.add("pluck", I.pluck(F(40), 0.5, _r(), 0.6, 0.3), t0, -0.1)
        b.add("pluck", I.pluck(F(47), 0.45, _r(), 0.6, 0.3), t0 + 1.0, -0.1)
    melody(b, "vibes", [(33.73, 0.5, 76), (33.98, 0.8, 79)], 0.45, 0, "vibes", 0.3)   # 'watching'
    C((31.85, "lookout: sneaky staccato pizzicato in E minor; two vibes notes as the lookout turns on 'watching'"))

    # ============ TRACK 35.73 - 37.97: snare drive + tuba bounce under the gun
    for bar in range(2):
        tb = 35.75 + bar * 1.0
        oompah(b, tb, ["Em", "Em", "B7", "B7"], 0.6, True, 0.3, bounce=True, pah=False, q=q2)
        snare_bar(b, tb, "drive", 0.42, q=q2)
    C((35.75, "tracking: bouncing tuba Em-B7 + snare drive under the swinging gun"))

    # ============ TRUCK 37.97 - 43.73: galop again (bars 1-4 double time), brass fall on "faster" (42.52)
    t0 = 38.0
    tr = theme(t0, bars=[1, 2, 3, 4], q=q2)
    tr = [n for n in tr if n[0] < 42.45]
    melody(b, "fife", tr, 0.68, 12, "fife", 0.15, gate=0.75)
    for (t, d, m) in tr:
        b.add("lead", I.brass(F(m - 12), d * 0.85, 0.55, _r(), "horn", scoop=-14), t, -0.2)
    for bar in range(5):
        tb = t0 + bar * 1.0
        if tb >= 42.45:
            break
        oompah(b, tb, CHB[bar % 4 + 1], 0.66, True, 0.4, bounce=True, q=q2)
        snare_bar(b, tb, "drive", 0.5, q=q2)
    b.add("cymbal", I.cymbal(0.4, _r()), t0, 0.0)
    chord_stab(b, 42.50, "D", 0.7, 0.55, "stab", fall=-4.0)          # brass slides down as the emus pass
    b.add("tuba", I.brass(F(38), 0.9, 0.6, _r(), "tuba", fall=-5.0), 42.55, -0.1)
    C((38.0, "truck galop: theme bars 1-4 double time, fife + horns, bouncing tuba"))
    C((42.50, "brass chord slides down (a deflating fall) on 'faster' as the emus overtake; tuba sags under it"))

    # ============ ANALOGY 43.73 - 47.67: music box theme bars 1-2 (+ triangle on each bell? no: room for the bell)
    mb = theme(43.8, bars=[1, 2])
    melody(b, "musicbox", mb, 0.5, 12, "musicbox", 0.2)
    for bar in range(2):
        pizz_bass(b, 43.8 + bar * 2.0, CHB[bar + 1], 0.35)
    C((43.8, "analogy: music-box theme bars 1-2 over soft pizzicato (golden light)"))

    # ============ TANKS 47.67 - 52.27: low drone, timpani roll, stab + cymbal right after 'tanks.'
    b.add("pad", I.pad([F(40), F(47), F(52)], 4.5, 0.45, _r(), att=0.8, rel=0.4, warm=600), 47.75)
    for k in range(22):
        tm = 50.6 + k * 0.05
        b.add("timpani", I.timpani(F(40), 0.12 + 0.35 * k / 22, _r(), 0.5), tm, 0.0)
    chord_stab(b, 52.30, "Em", 0.85, 0.45)
    b.add("timpani", I.timpani(F(40), 0.9, _r()), 52.30, 0.0)
    b.add("cymbal", I.cymbal(0.55, _r()), 52.30, 0.0)
    C((47.75, "deadpan: low Em drone under the major's report and the emu walking through the bullets"))
    C((52.30, "timpani roll 50.6-51.7 then brass stab + timpani + cymbal right after 'tanks.' (ends 52.28)"))

    # ============ HOME 52.3 - 54.53: slow sad brass descending (original), pad
    for k, (dt, d, m) in enumerate([(0.15, 0.45, 71), (0.6, 0.45, 69), (1.05, 0.45, 67), (1.5, 0.8, 66)]):
        b.add("lead", I.brass(F(m - 12), d, 0.5, _r(), "soft", scoop=-25), 52.6 + dt, 0.0)
    b.add("pad", I.pad([F(m) for m in CH["Em"]["pah"]], 1.2, 0.35, _r(), att=0.4, rel=0.6), 52.7)
    b.add("pad", I.pad([F(m) for m in CH["B7"]["pah"]], 0.8, 0.35, _r(), att=0.3, rel=0.5), 53.9)
    C((52.6, "going home: a slow sad soft-brass line B-A-G-F# over Em - B7"))

    # ============ TALLY 54.53 - 56.53: glock plinks climbing with the tally marks
    for k in range(12):
        b.add("glock", I.glock(F(79 + [0, 2, 4, 5, 7, 9, 11, 12, 11, 12, 14, 16][k]), 0.35, _r()), 54.95 + k * 0.12, 0.35)
    pizz_bass(b, 54.75, ["G", "G", "D", "D"], 0.35)
    C((54.95, "tally: glock plinks scurrying up with the tally marks (bragging)"))

    # ============ FIELD 56.53 - 60.07: sly walking pizzicato + vibes, the field is still full of emus
    for bar in range(2):
        tb = 56.6 + bar * 1.75
        for k, m in enumerate([40, 43, 45, 46]):
            b.add("pluck", I.pluck(F(m), 0.55, _r(), 0.5, 0.35), tb + k * 0.44, -0.15)
    melody(b, "vibes", [(57.05, 0.4, 71), (57.5, 0.4, 70), (57.9, 0.9, 69), (58.8, 0.4, 67), (59.2, 0.8, 64)], 0.45, 0, "vibes", 0.3)
    roll(b, 60.1, 61.05, 0.18, 0.55)
    C((56.6, "field: sly walking pizzicato + vibes; snare pickup roll 60.1-61.05"))

    # ============ FINALE 61.1 - 65: march bars 7-8 tutti, last G chord AFTER 'birds.' (64.0) at 64.1
    f0 = 61.1
    fi = theme(f0, bars=[7, 8])
    fi = [n if n[0] < 64.0 else (64.1, 0.9, 79) for n in fi]
    melody(b, "fife", fi, 0.7, 0, "fife", 0.15)
    melody(b, "glock", fi, 0.35, 12, "glock", 0.35)
    for (t, d, m) in fi[:-1]:
        b.add("lead", I.brass(F(m - 12), d * 0.9, 0.62, _r(), "horn", scoop=-14), t, -0.2)
    oompah(b, f0, CHB[7], 0.68, True, 0.42)
    oompah(b, f0 + 2.0, ["D7", "D7"] + ["G", "G"], 0.68, True, 0.42)
    snare_bar(b, f0, "march", 0.55)
    snare_bar(b, f0 + 2.0, "march", 0.55, steps=range(8))
    chord_stab(b, 64.1, "G", 0.8, 0.6)
    b.add("cymbal", I.cymbal(0.55, _r()), 64.1, 0.0)
    b.add("timpani", I.timpani(F(43), 0.8, _r()), 64.1, 0.0)
    C((61.1, "finale: theme bars 7-8 tutti under 'who won the Emu War'"))
    C((64.1, "final G chord + cymbal right after 'birds.' (64.0); rings out, fades to silence at 65.0"))

    end = np.ones(N)
    a = ns(64.5)
    end[a:] = np.linspace(1, 0, N - a) ** 1.5
    for k in b.tr:
        b.tr[k] *= end[None, :]
    return b


TARGET = {  # relative balance inside the band (LU, measured on each track's own active span)
    "lead": -2.0, "fife": -1.0, "glock": -6.0, "tuba": -2.5, "pah": -7.5, "snare": -5.5, "cymbal": -11.0,
    "stab": -3.0, "timpani": -5.0, "pad": -3.5, "vibes": -2.0, "musicbox": -1.5, "pluck": -3.0, "triangle": -15.0,
}


def render(b, ref=-20.0):
    hall = make_ir(1.5, 7, pre=0.018, hf=1.4)
    dry = np.zeros((2, N))
    wet_hall = np.zeros((2, N))
    levels = {}
    for k, x in b.tr.items():
        if not np.any(x):
            continue
        L = integrated(x)
        g = dbg(ref + TARGET.get(k, -6) - L)
        levels[k] = (round(L, 1), round(ref + TARGET.get(k, -6), 1))
        x = x * g
        b.tr[k] = x
        dry += x
        wet_hall += b.send[k] * x
    out = dry + 0.7 * convolve_st(wet_hall.mean(0), hall)
    out = hp(out, 30, 2)
    return out, levels
