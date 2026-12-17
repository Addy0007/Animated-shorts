# Synthesized sound sources for the prehistoric / disaster shorts (all original, numpy/scipy): a cartoon T-Rex roar,
# an asteroid fly-by roar, an impact boom + long rumble, a magic poof, a tiny squeak, a beak tapping on glass.
import numpy as np
from dsp import SR, ns, tt, lp, hp, bp, reson, fades, colored, phase

TAU = 2 * np.pi


def roar(r, dur=1.3, f0=95.0):
    """cartoon T-Rex roar: growled sawtooth-ish voice with a rising-falling pitch, rough AM and breath"""
    t = tt(dur)
    env = np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - dur * 0.55) / 0.18)
    f = f0 * (1 + 0.35 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7)
    ph = phase(f)
    y = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 14))
    y *= 1 + 0.6 * np.sin(TAU * 31 * t + r.uniform(0, 6)) * colored(len(t), r, 1.0) * 0.5
    y += bp(colored(len(t), r, 0.5), 300, 2400) * 0.6
    y = reson(y, 520, 3) * 0.5 + reson(y, 1100, 4) * 0.3 + lp(y, 900) * 0.6
    return fades(np.tanh(1.6 * y / (np.abs(y).max() + 1e-9)) * env, 0.02, 0.15)


def flyby(r, dur=2.2, peak=0.45):
    """burning rock passing overhead: filtered roar of noise that swells, brightens and fades (Doppler-ish sweep)"""
    t = tt(dur)
    u = t / dur
    env = np.exp(-((u - peak) / 0.22) ** 2)
    n = colored(len(t), r, 1.2)
    lo = lp(n, 400) * 1.2
    hi = bp(n, 800, 3500) * np.clip(1 - np.abs(u - peak) * 3, 0, 1)
    crackle = (r.random(len(t)) < 0.004) * r.standard_normal(len(t)) * 3
    return fades((lo + hi + lp(crackle, 3000) * env) * env, 0.05, 0.2)


def boom(r, dur=3.5):
    """asteroid impact: hard transient, deep pitch-dropping body, long distorted rumble tail"""
    t = tt(dur)
    body = np.sin(phase(28 + 90 * np.exp(-t / 0.15))) * np.exp(-t / 1.1)
    crack = hp(r.standard_normal(len(t)), 1500) * np.exp(-t / 0.03) * 0.8
    rum = lp(colored(len(t), r, 2.0), 160) * np.exp(-t / 1.6) * 2.5
    y = np.tanh(2.2 * (body + crack + rum))
    return fades(y, 0.001, 0.5)


def rumble(dur, r, level=1.0):
    """long low ground/smoke rumble bed"""
    t = tt(dur)
    y = lp(colored(len(t), r, 2.0), 120) * (1 + 0.4 * np.sin(TAU * 0.7 * t)) * level
    return fades(y, 0.4, 0.8)


def poof(r, dur=0.6):
    """cartoon puff of smoke: soft airy burst + a little rising sparkle"""
    t = tt(dur)
    air = bp(r.standard_normal(len(t)), 500, 5000) * np.exp(-t / 0.12)
    sp = np.sin(phase(1400 + 2600 * t)) * np.exp(-t / 0.08) * 0.25
    return fades(air + sp, 0.003, 0.15)


def squeak(r, f0=None):
    """tiny scared mammal squeak"""
    f0 = f0 or r.uniform(2400, 3000)
    t = tt(0.16)
    f = f0 * (1 + 0.25 * np.sin(np.pi * t / 0.16))
    return fades(np.sin(phase(f)) * np.sin(np.pi * t / 0.16) ** 2, 0.005, 0.02)


def glass_tap(r):
    """beak knock on a window pane: click + short glassy ring"""
    t = tt(0.25)
    click = hp(r.standard_normal(len(t)), 2000) * np.exp(-t / 0.004)
    ring = sum(np.sin(TAU * f * t) * np.exp(-t / d) for f, d in ((2300, 0.05), (3700, 0.03), (5200, 0.02))) * 0.3
    return fades(click + ring, 0.0005, 0.04)
