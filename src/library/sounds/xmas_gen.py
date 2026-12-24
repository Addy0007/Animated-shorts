# Synthesized Christmas / cartoon-physics sounds (all original, numpy/scipy): sleigh-bell jingle, a single jingle shake,
# a spring "boing", a fire sizzle/crackle, a soft eyelid blink, a sonic-boom crack. First used: santa-one-night.
import numpy as np
from dsp import SR, ns, tt, lp, hp, bp, fades, colored, phase

TAU = 2 * np.pi


def _bell(r, f0=None, dur=0.35):
    """one tiny jingle bell: a few inharmonic partials with fast decays"""
    f0 = f0 or r.uniform(2200, 3600)
    t = tt(dur)
    y = sum(np.sin(TAU * f0 * k * t + r.uniform(0, 6)) * np.exp(-t / (0.09 / k ** 0.5)) / k for k in (1, 1.52, 2.31, 3.17))
    return y * (0.6 + 0.4 * r.random())


def jingle(r, n=7, spread=0.035):
    """one shake of a strap of bells: n bells struck within a few ms of each other, plus a metallic rattle"""
    out = np.zeros(ns(0.5))
    for _ in range(n):
        b = _bell(r); i = ns(r.uniform(0, spread))
        out[i:i + len(b)] += b[: len(out) - i]
    out += bp(r.standard_normal(len(out)), 5000, 9000) * np.exp(-tt(0.5) / 0.03) * 0.4
    return fades(out / (np.abs(out).max() + 1e-9), 0.001, 0.08)


def sleigh_bells(dur, r, rate=4.0, swing=0.0):
    """continuous sleigh bells: jingle shakes at `rate` per second (gallop-ish accent on every other)"""
    out = np.zeros(ns(dur) + ns(0.5))
    k = 0
    t = 0.0
    while t < dur:
        j = jingle(r, 5 + (k % 2) * 3) * (1.0 if k % 2 == 0 else 0.6)
        i = ns(t); out[i:i + len(j)] += j
        t += 1.0 / rate + (swing / rate if k % 2 == 0 else -swing / rate)
        k += 1
    return fades(out[: ns(dur)], 0.01, 0.2)


def boing(r, dur=0.9, f0=180.0):
    """cartoon spring: a wobbling pitch (vibrato decaying) with a twangy timbre"""
    t = tt(dur)
    f = f0 * (1 + 0.5 * np.exp(-t / 0.25) * np.sin(TAU * 11 * t)) * (1 + 0.6 * np.exp(-t / 0.06))
    ph = phase(f)
    y = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph + 0.3)
    return fades(y * np.exp(-t / 0.35), 0.002, 0.1)


def sizzle(dur, r, level=1.0):
    """fire / heat: hissing noise band that swells, with random crackle pops"""
    t = tt(dur)
    hiss = bp(colored(len(t), r, 0.3), 2500, 9000) * (0.3 + 0.7 * t / dur)
    pops = (r.random(len(t)) < 30 / SR) * r.standard_normal(len(t))
    pops = bp(np.convolve(pops, np.exp(-np.arange(ns(0.004)) / ns(0.001)), "same"), 800, 6000) * 3
    roar = lp(colored(len(t), r, 1.0), 300) * (t / dur) * 1.5
    return fades((hiss + pops + roar) * level, 0.05, 0.2)


def blink(r):
    """soft wet eyelid blink: tiny low tick + airy swish"""
    t = tt(0.18)
    tick = np.sin(TAU * 140 * t) * np.exp(-t / 0.015)
    air = bp(r.standard_normal(len(t)), 600, 3000) * np.exp(-t / 0.04) * 0.3
    return fades(tick + air, 0.001, 0.05)


def sonic_boom(r, dur=1.6):
    """N-wave crack: two sharp bangs ~0.12 s apart and a rolling low tail"""
    t = tt(dur)
    y = np.zeros(len(t))
    for t0, g in ((0.0, 1.0), (0.12, 0.8)):
        i = ns(t0); k = np.arange(len(t) - i)
        y[i:] += g * np.exp(-k / ns(0.01)) * r.standard_normal(len(k))
    y = lp(y, 2500) * 2 + lp(colored(len(t), r, 1.4), 120) * np.exp(-t / 0.5) * 3
    return fades(y, 0.001, 0.3)
