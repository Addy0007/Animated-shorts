# Every sound effect + ambience bed of the Emu War short as a cue list timed to the picture (timeline.py), rendered
# into one stereo SFX stem. Levels follow the user's standard mix: each EVENT has a "naive" level (LU relative to the
# voice stem, measured as the event's max momentary loudness) and is placed SFX_DB = -6 dB under it; ambience BEDS
# (integrated loudness) are not reduced. Distant sources get a low-pass and more reverb send.
import math
import numpy as np
from dsp import (SR, ns, tt, rng, dbg, lp, hp, bp, peq, shelf, pan, st, place, fades, widen, make_ir, convolve_st,
                 momentary_max, integrated, colored, smooth_noise, modal)
import sfx_gen as G
import emu_gen as E
import timeline as T

N = ns(T.DUR)
SFX_DB = -6.0


class Cue:
    def __init__(self, t, name, desc, gen, naive, kind="event", p=0.0, extra=0.0, lpf=None, send=0.12, group=None, cut=None):
        self.t, self.name, self.desc, self.gen, self.naive = t, name, desc, gen, naive
        self.kind, self.p, self.extra, self.lpf, self.send, self.cut = kind, p, extra, lpf, send, cut
        self.group = group or name
        self.applied = naive + (SFX_DB if kind == "event" else 0.0) + extra
        self.measured = None



def _many(items, dur, fin=0.002, fout=0.05):
    """items = [(t_rel, mono or stereo array, gain, pan)] -> one stereo buffer"""
    def g():
        out = np.zeros((2, ns(dur)))
        for t, x, gain, p in items:
            if t < 0 or t >= dur:
                continue
            place(out, pan(x, p) if np.ndim(x) == 1 else x, t, gain)
        return fades(out, fin, fout), 0.0
    return g


def _outback(dur, r, golden=False):
    n = ns(dur)
    x = G.breeze(dur, r, 1.0, 0.12, 700 if golden else 900)
    if golden:
        x += widen(G.crickets(dur, r, 4) * 0.012, r, 9, 1.0)
        x += pan(G.bird_chirps(dur, r, 0.25, "blackbird") * 0.035, 0.5)
    else:
        x += pan(G.bird_chirps(dur, r, 0.35, "blackbird") * 0.05, -0.5)   # magpie-like fluting far off
        x += pan(G.bird_chirps(dur, r, 0.3, "sparrow") * 0.04, 0.6)
        x += st(bp(colored(n, r, 0.2), 3500, 7000, 1) * 0.004 * (0.6 + 0.4 * smooth_noise(n, r, 0.2)))  # insect hum
    return x


def cues():
    C = []
    R = rng(1932)
    rr = lambda: rng(int(R.integers(1 << 30)))
    add = C.append
    S = T.shot_t

    # ------------------------------------------------ ambience beds (not reduced by the -6 dB event rule)
    def bed(t0, t1, golden, seed, lvl, fin=0.3, fout=0.3, name=None, desc=""):
        d = t1 - t0
        add(Cue(t0, name or ("amb_golden" if golden else "amb_day"), desc, _cut(lambda: (_outback(d, rng(seed), golden), 0.0), d, fin, fout),
                lvl, "bed", send=0.0))
    bed(0.0, S(13)[0] + 0.27, False, 1, -30, 0.05, 0.25, desc="outback day air: dry breeze, far birds, insect hum (shots 1-12)")
    bed(S(13)[0], S(14)[0] + 0.27, True, 2, -31, desc="golden hour: soft breeze, crickets (shot 13)")
    bed(S(14)[0], S(15)[0] + 0.27, False, 3, -30, desc="day air (shot 14)")
    bed(S(15)[0], S(16)[0] + 0.27, True, 4, -31, desc="golden hour (shot 15)")
    bed(S(16)[0], T.DUR, False, 5, -30, 0.3, 0.1, desc="day air (shots 16-17)")

    # ------------------------------------------------ shot 1: hook
    r = rr()
    add(Cue(2.9, "chew_hook", "the hook emu crunching its wheat stalk (3 bites/s)",
            _many([(k / 3, E.chew(r), r.uniform(0.7, 1.0), 0.1) for k in range(5)], 1.8), -18))
    add(Cue(T.FLASH, "flash", "white flash cut: whoosh into a soft low thump", lambda: _flash(rng(25)), -8))

    # ------------------------------------------------ shot 2: the windpump turning by the homestead
    def windpump():
        r = rng(7)
        d = S(2)[1] - S(2)[0]
        out = np.zeros(ns(d))
        for k in range(int(d / 1.1)):
            G._place_mono(out, G.creak(0.35, r, 140, 210, G.SMALLMETAL, rough=0.2, scale=0.8) * 0.5, 0.3 + k * 1.1)
        return fades(lp(out, 3500, 1), 0.2, 0.3), 0.0
    add(Cue(S(2)[0], "windpump", "far windpump turning, a squeak per turn (shot 2)", windpump, -24, p=0.4, send=0.25))

    # ------------------------------------------------ shot 3: the herd walks in, then eats
    r = rr()
    a, b = T.HERD
    add(Cue(a, "herd_steps", "about 90 emus walking over the hard ground: a soft patter of big feet",
            _many([(r.uniform(0, b - a), lp(E.emu_step(r, r.uniform(0.4, 0.9)), 2500, 1), r.uniform(0.3, 1.0), r.uniform(-0.8, 0.8))
                   for _ in range(int((b - a) * 22))], b - a + 0.2, 0.3, 0.2), -15, send=0.2))
    add(Cue(b, "wheat_rustle", "emus pushing into the wheat", _cut(lambda b=b: (st(E.wheat_rustle(S(3)[1] - b + 0.3, rng(8), 1.5)), 0.0), 1.5, 0.1, 0.2), -20))
    r = rr()
    add(Cue(T.ATE, "peck", "the big peck on 'ate it': a beakful of wheat crunched",
            _many([(0.12 + k * 0.13, E.chew(r), 1.0 - 0.15 * k, -0.1) for k in range(4)], 0.8), -11))

    # ------------------------------------------------ shot 4: the fence goes down, rabbits come through
    r = rr()
    add(Cue(12.5, "fence_steps", "four emus stepping up to the fence", _many([(i * 0.35 + k / 1.4 / 2 + r.uniform(0, 0.03), E.emu_step(r, 0.8), 0.8, -0.3 + 0.2 * i)
                                                                        for i in range(4) for k in range(5)], 2.2), -16))
    for k, tp in enumerate(T.POSTS):
        r = rr()
        add(Cue(tp, f"post_fall{k + 1}", f"gap post {k + 1} creaks over and hits the ground ('fences')", lambda r=r: E.post_fall(r), -6 - 2 * k, p=-0.3 + 0.3 * k))
        add(Cue(tp + 0.02, f"wire{k + 1}", f"slack wire springs as post {k + 1} falls", lambda r=r, k=k: (E.wire_twang(r, 150 + 25 * k), 0.0), -13 - k, p=-0.3 + 0.3 * k))
    hops = T.rabbit_hops()
    r = rr()
    t0 = hops[0][0]
    add(Cue(t0, "rabbit_hops", "seven rabbits hopping through the gap toward the lens",
            _many([(t - t0, E.rabbit_hop(r), 0.6 + 0.4 * (t - T.RABBITS[i]), -0.6 + 0.2 * i) for t, i in hops], S(4)[1] - t0 + 0.1), -19))

    # ------------------------------------------------ shots 5-7: the letter, the tick, the truck, the lineup
    add(Cue(T.LETTER, "letter", "the letter flutters off to the minister", _cut(lambda: (pan(E.paper_flutter(1.0, rng(9)), 0.3), 0.0), 1.0, 0.02, 0.15), -16))
    add(Cue(T.TICK, "tick", "the tick pops in on 'agreed'", lambda: (E.tick_pop(rng(10)), 0.0), -8, p=0.2))
    a, b = T.TRUCK_IN
    rpm_in = lambda t, a=a, b=b: np.interp(t, [0, b - a - 0.4, b - a, b - a + 3.8], [1500, 1300, 700, 650])
    load_in = lambda t, a=a, b=b: np.interp(t, [0, b - a - 0.4, b - a], [1.0, 0.6, 0.25])
    add(Cue(a, "truck_arrive", "the army truck rumbles in along the road and stops (engine idles on)",
            _cut(lambda a=a, b=b: (pan(E.engine(b - a + 3.7, rng(11), rpm_in, load_in), -0.2), 0.0), b - a + 3.7, 0.4, 1.2), -12, send=0.15))
    add(Cue(b - 0.4, "brakes", "brake squeak as it stops", lambda: (E.brake_squeak(rng(12)), 0.0), -18, p=-0.2))
    add(Cue(T.SALUTE, "salute", "the major's heels click for the salute", lambda: (E.heel_click(rng(13)), 0.0), -13, p=-0.2))

    # ------------------------------------------------ shot 8: "opened fire"
    def burst(seed, t_off, p):
        def g():
            r = rng(seed)
            rounds = T.lewis_rounds(T.FIRE_T[0] + t_off, T.FIRE_T[1])
            items = [(t - T.FIRE_T[0], E.lewis_shot(r), r.uniform(0.85, 1.0), p) for t in rounds]
            items += [(rounds[-1] - T.FIRE_T[0] + 0.12, G.clink(r, 2400, 0.1), 0.4, p)]
            return _many(items, T.FIRE_T[1] - T.FIRE_T[0] + 0.6, 0.0005, 0.25)()
        return g
    add(Cue(T.FIRE_T[0], "lewis_A", "Lewis gun A: 1.2 s burst (~9 rounds/s) on 'opened fire'", burst(21, 0.0, -0.35), -2, send=0.18))
    add(Cue(T.FIRE_T[0], "lewis_B", "Lewis gun B, a frame behind", burst(22, 0.033, 0.35), -4, send=0.18))
    r = rr()
    hits = [k / 8 for k in range(int(T.FIRE_T[0] * 8) + 1, int(T.FIRE_T[1] * 8) + 1)]
    add(Cue(hits[0], "dirt_fire", "rounds kicking dirt among the emus out in the wheat",
            _many([(t - hits[0], lp(E.dirt_hit(r), 3500, 1), r.uniform(0.6, 1.0), r.uniform(-0.5, 0.3)) for t in hits], hits[-1] - hits[0] + 0.5), -17, send=0.3))
    r = rr()
    add(Cue(T.FIRE_T[0] + 0.3, "startle", "the emus ahead grunt and bolt",
            _many([(r.uniform(0, 0.6), E.emu_grunt(r), r.uniform(0.5, 1.0), r.uniform(-0.7, 0.7)) for _ in range(6)], 0.9), -16, lpf=4000))
    r = rr()
    a = T.FIRE_T[0] + 0.3
    b = S(8)[1]
    add(Cue(a, "scatter_run", "dozens of emus sprinting off in every direction: drumming feet thinning out",
            _many([(t, lp(E.emu_step(r, 1.0), 3000, 1), (1 - t / (b - a)) ** 1.2, r.uniform(-0.9, 0.9))
                   for t in np.sort(r.uniform(0, b - a, int((b - a) * 30)))], b - a + 0.2, 0.05, 0.4), -13, send=0.2))

    # ------------------------------------------------ shot 9: the lookout
    add(Cue(32.0, "boom_far", "an emu drumming somewhere in the flock (a real emu call: low booming)", lambda: (lp(E.emu_boom(rng(14), 1.3), 900, 1), 0.0), -18, p=-0.5, send=0.3))
    r = rr()
    add(Cue(S(9)[0] + 0.2, "chew_flock", "the rest of the group keep eating",
            _many([(r.uniform(0, 3.6), E.chew(r), r.uniform(0.3, 0.8), r.uniform(-0.6, 0.6)) for _ in range(22)], 3.8), -22))
    add(Cue(T.WATCH, "boom_lookout", "the lookout's own low boom as it turns to watch us", lambda: (E.emu_boom(rng(15), 0.9, 70), 0.0), -15, p=-0.15))

    # ------------------------------------------------ shot 10: the gun chases the zig-zag
    def tracking():
        r = rng(23)
        a = T.TRACK[0]
        items = [(t - 0.05 - a, E.lewis_shot(r), r.uniform(0.8, 1.0), -0.15) for t in T.tracking_rounds()]
        items += [(k * 0.45, E.ratchet(r, 0.22), 0.25, -0.1) for k in range(5)]
        return _many(items, T.TRACK[1] - a + 0.4, 0.0005, 0.2)()
    add(Cue(T.TRACK[0], "lewis_track", "the gun swings after the zig-zagging emu, 8 rounds/s, ratchet of the traverse", tracking, -5, send=0.18))
    r = rr()
    add(Cue(T.TRACK[0], "dirt_track", "every round kicks dirt where the emu just was",
            _many([(t - T.TRACK[0], E.dirt_hit(r), r.uniform(0.7, 1.0), float(np.clip((-2.4 + 3.0 * np.sin((t - 0.3 - 35.7) * 3.1)) / 5, -0.8, 0.8)))
                   for t in T.tracking_rounds()], T.TRACK[1] - T.TRACK[0] + 0.5), -14, lpf=6000, send=0.25))

    # ------------------------------------------------ shots 11-12: the truck chase
    a, b = T.TRUCK_RUN
    rpm_run = lambda t, a=a, b=b: np.interp(t, [0, 2.0, b - a], [1900, 2100, 2200])
    add(Cue(a, "truck_run", "the truck flat out on the road: engine, rattling body and gun mount",
            _cut(lambda a=a, b=b: (pan(E.engine(b - a + 0.3, rng(16), rpm_run), -0.05), 0.0), b - a + 0.3, 0.1, 0.3), -11))
    r = rr()
    items = []
    for i in range(6):
        for k in range(16):
            t = T.OVERTAKE - 0.9 + i * 0.25 + k / 3.1 / 2 + r.uniform(0, 0.02)
            items.append((t - (T.OVERTAKE - 1.0), E.emu_step(r, 1.0), 0.8, -0.6 + 0.6 * min(1, k / 10)))
    add(Cue(T.OVERTAKE - 1.0, "overtake_feet", "six emus come up from behind and overtake: thundering feet left to right", _many(items, 4.0, 0.3, 0.3), -12))
    for i in range(3):
        add(Cue(T.OVERTAKE + i * 0.45, f"pass{i + 1}", "air of an emu shooting past", lambda i=i: (widen(G.whoosh(0.7, rng(30 + i), 0.2, 400, 2600, 0.8, 0.15), rng(40 + i), 10, 0.6), 0.2), -17, p=0.3))

    # ------------------------------------------------ shot 13: the fire engine and the pigeons
    a, b = T.FIRETRUCK
    add(Cue(a, "fire_engine", "a fire engine crawling after the pigeons", _cut(lambda a=a, b=b: (pan(E.engine(b - a + 0.3, rng(17), lambda t: 900 + 0 * t, lambda t: 0.4 + 0 * t), 0.1), 0.0), b - a + 0.3, 0.3, 0.3), -17))
    r = rr()
    add(Cue(a + 0.2, "bell", "its brass bell clanging", _many([(k * 0.42, E.bell(r), 0.9 if k % 2 == 0 else 0.7, 0.1) for k in range(9)], b - a), -12, send=0.2))
    r = rr()
    add(Cue(a, "pigeons", "every pigeon flutters round on its own beat; a few coo",
            _many([(t - a, E.flap(r), r.uniform(0.5, 1.0), float(np.clip((T.hh(i, 22) - 0.5) * 1.6, -0.8, 0.8))) for t, i in T.pigeon_turns()]
                  + [(r.uniform(0.2, b - a - 0.6), E.coo(r), r.uniform(0.5, 0.9), r.uniform(-0.5, 0.5)) for _ in range(5)], b - a + 0.4), -16))

    # ------------------------------------------------ shot 14: the report, the emu walking through the bullets, "tanks"
    a, b = T.SCRIBBLE
    add(Cue(a + 0.2, "pencil", "the major scribbling his report", _cut(lambda a=a, b=b: (pan(E.pencil(b - a - 0.2, rng(18)), 0.1), 0.0), b - a - 0.2, 0.02, 0.05), -15))
    a, b = T.HERO
    rounds = T.hero_rounds()
    r = rr()
    add(Cue(a, "lewis_far", "guns firing from off screen", _many([(t - a - 0.08, lp(E.lewis_shot(r), 5000, 1), r.uniform(0.7, 1.0), -0.6) for t in rounds], b - a + 0.6), -11, send=0.3))
    add(Cue(a, "dirt_hero", "dirt kicking up all round the walking emu", _many([(t - a, E.dirt_hit(r), r.uniform(0.6, 1.0), r.uniform(-0.6, 0.6)) for t in rounds], b - a + 0.6), -13))
    add(Cue(a, "hero_steps", "the emu's calm steps toward the lens", _many([(k * 0.77, E.emu_step(r, 0.7), 0.8, 0.0) for k in range(int((b - a) / 0.77) + 1)], b - a + 0.3), -17))
    add(Cue(52.30, "tank", "a low armoured clang right after 'tanks'", lambda: (E.tank_clank(rng(19)), 0.0), -7, send=0.2))

    # ------------------------------------------------ shot 15: the truck drives home
    a, b = T.TRUCK_HOME
    add(Cue(a, "truck_home", "the truck drives off home, receding", _cut(lambda a=a, b=b: (pan(lp(E.engine(b - a + 0.3, rng(20), lambda t: 1500 + 0 * t), 1800, 1), 0.4), 0.0), b - a + 0.3, 0.2, 1.2), -18, send=0.3))

    # ------------------------------------------------ shot 16: the tally, then the field still full of emus
    a, b = T.TALLY
    r = rr()
    add(Cue(a, "tally", "the major's pencil racing through the tally marks", _many([(k * (b - a) / 61 + r.uniform(0, 0.01), E.tally_stroke(r), r.uniform(0.6, 1.0), 0.05) for k in range(61)], b - a + 0.2), -15))
    a, b = T.FIELD
    r = rr()
    add(Cue(a, "field_flock", "a field full of emus: chewing everywhere, two far booms",
            _many([(r.uniform(0, b - a), E.chew(r), r.uniform(0.2, 0.7), r.uniform(-0.9, 0.9)) for _ in range(60)]
                  + [(0.6, lp(E.emu_boom(r, 1.2), 700, 1), 0.6, -0.6), (2.3, lp(E.emu_boom(r, 1.0), 700, 1), 0.5, 0.5)], b - a + 0.2, 0.3, 0.3), -19, send=0.25))

    # ------------------------------------------------ shot 17: the winner, chewing
    r = rr()
    a = T.shot_t(17)[0]
    add(Cue(a, "chew_final", "the hat-wearing emu chewing", _many([(k / 3, E.chew(r), 0.8, 0.0) for k in range(14)], 4.9), -19))
    add(Cue(T.BIRDS_END + 0.12, "boom_final", "a satisfied emu boom after 'birds'", lambda: (E.emu_boom(rng(24), 0.8, 66), 0.0), -14))
    return C


# ================================================================ helpers for composite cues
def _cut(gen, dur, fin, fout):
    def g():
        x, a = gen()
        return fades(x, fin, fout), a
    return g


def _env(gen, dur, fin, fout):
    return _cut(gen, dur, fin, fout)


def _flash(r):
    dur = 0.75
    y = G.whoosh(dur, r, 0.33, 500, 4200, 0.9, 0.09, 0.4)
    t = tt(dur)
    boom = np.where(t > 0.33, np.exp(-(t - 0.33) / 0.12) * np.sin(2 * np.pi * 62 * (t - 0.33)), 0) * 0.8
    return widen(y + boom, r, 12, 0.9), 0.33


# ================================================================ render
def render(v_ref, on_event=None):
    """v_ref = integrated loudness of the voice stem (stereo). Returns (stereo stem, cue list with measured levels).
    on_event(cue, x, t0) is called with every placed (dry) event, for analysis."""
    C = cues()
    out = np.zeros((2, N))
    send = np.zeros(N)
    for c in C:
        x, anchor = c.gen()
        x = np.asarray(x, float)
        x = pan(x, c.p) if x.ndim == 1 else x
        if c.cut is not None:
            k = ns(c.cut - (c.t - anchor))
            if 0 < k < x.shape[1]:
                x = fades(x[:, :k], 0.0, 0.02)
        tgt = v_ref + c.applied
        cur = momentary_max(x) if c.kind == "event" else integrated(x)
        if np.isfinite(cur):
            x = x * dbg(tgt - cur)
        if c.lpf:
            x = lp(x, c.lpf, 1)
        c.measured = momentary_max(x) - v_ref if c.kind == "event" else integrated(x) - v_ref
        t0 = c.t - anchor
        place(out, x, t0)
        if on_event:
            on_event(c, x, t0)
        if c.send > 0:
            G._place_mono(send, c.send * x.mean(0), t0)
    valley = make_ir(1.1, 77, pre=0.01, hf=1.6, early=[(0.09, 0.45, -0.5), (0.14, 0.3, 0.6), (0.23, 0.2, -0.2)])
    out += 0.55 * convolve_st(send, valley)
    out = hp(out, 25, 2)
    end = ns(T.DUR - 0.12)
    out[:, end:] *= np.linspace(1, 0, N - end)[None, :] ** 2
    return out, C
