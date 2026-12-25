# Synthesized retro-office sounds (all original, numpy/scipy): an old twin-bell telephone ring, rotary-dial clicks,
# a handset pick-up clunk, a rubber-stamp thud, an alarm buzzer, a radar ping. First used: santa-hotline.
import numpy as np
from dsp import SR, ns, tt, lp, hp, bp, fades, colored, phase

TAU = 2 * np.pi


def _gong(f0, dur, r):
    t = tt(dur)
    return sum(np.sin(TAU * f0 * k * t + r.uniform(0, 6)) * np.exp(-t / (0.25 / k)) / k for k in (1, 2.76, 5.4))


def phone_ring(dur, r, f0=1050.0, rate=20.0):
    """electro-mechanical bell: a clapper hammering two bells ~20 times a second, for `dur` seconds"""
    out = np.zeros(ns(dur) + ns(0.6))
    k = 0
    while k / rate < dur:
        g = _gong(f0 * (1.0 if k % 2 == 0 else 1.19), 0.5, r)
        i = ns(k / rate); out[i:i + len(g)] += g * 0.5
        k += 1
    return fades(hp(out, 400)[: ns(dur) + ns(0.4)], 0.002, 0.3)


def ring_pattern(r, rings=2, on=1.0, off=0.6):
    """'brrring... brrring' """
    out = np.zeros(ns(rings * (on + off) + 0.5))
    for k in range(rings):
        y = phone_ring(on, r); i = ns(k * (on + off)); out[i:i + len(y)] += y[: len(out) - i]
    return out


def dial(r, digits=(5, 3, 7)):
    """rotary dial: a wind-up ratchet then one click per pulse returning, for each digit"""
    out = []
    for d in digits:
        wind = np.zeros(ns(0.35))
        for j in range(6):
            i = ns(0.05 * j); c = bp(r.standard_normal(ns(0.006)), 1500, 5000) * 0.3; wind[i:i + len(c)] += c
        ret = np.zeros(ns(0.1 * d + 0.15))
        for j in range(d):
            i = ns(0.1 * j); c = bp(r.standard_normal(ns(0.008)), 800, 4000) * np.exp(-np.arange(ns(0.008)) / ns(0.002)); ret[i:i + len(c)] += c
        out += [wind, ret]
    return fades(np.concatenate(out), 0.002, 0.05)


def pickup(r):
    """handset lifted off the cradle: plastic clunk + a tiny bell tick"""
    t = tt(0.25)
    thud = lp(r.standard_normal(len(t)), 900) * np.exp(-t / 0.03)
    tick = np.sin(TAU * 1050 * t) * np.exp(-t / 0.05) * 0.15
    return fades(thud + tick, 0.001, 0.05)


def stamp(r):
    """rubber stamp slammed on paper: low thump + papery slap"""
    t = tt(0.35)
    return fades(np.sin(TAU * 70 * t) * np.exp(-t / 0.06) + bp(r.standard_normal(len(t)), 800, 5000) * np.exp(-t / 0.02) * 0.6, 0.001, 0.05)


def buzzer(dur, r, f0=110.0):
    """alarm klaxon: harsh square-ish buzz with a slow wah, pulsing"""
    t = tt(dur)
    y = np.sign(np.sin(phase(f0 * (1 + 0.08 * np.sin(TAU * 2 * t))))) * 0.5 + np.sin(phase(f0 * 2.01)) * 0.3
    gate = (np.sin(TAU * 2 * t) > -0.3).astype(float)
    return fades(bp(y, 200, 3000) * lp(gate, 30), 0.01, 0.1)


def radar_ping(r, f0=1400.0):
    """sonar/radar ping: pure tone with a long shimmering tail"""
    t = tt(1.4)
    return fades(np.sin(TAU * f0 * t) * np.exp(-t / 0.35) * (1 + 0.15 * np.sin(TAU * 6 * t)), 0.003, 0.2)
