# Sounds of the world where time is money: watch beeps, alarm, flowing time, heartbeat, snore, siren, cloth tearing, vault door,
# watches falling on stone. Synthesized, no licences needed. First used: life-watch-1 / life-watch-2.
import numpy as np
from dsp import SR, ns, lp, hp


def place(y, x, t, g=1.0):
    """mono x into mono y at t seconds"""
    i = ns(t); n = min(len(x), len(y) - i)
    if n > 0: y[i:i + n] += g * x[:n]


def _t(d): return np.arange(ns(d)) / SR
def _env(n, a=0.004, r=0.03): e = np.ones(n); i, j = ns(a), ns(r); e[:i] = np.linspace(0, 1, i); e[-j:] *= np.linspace(1, 0, j); return e


def beep(f=1760.0, d=0.09):
    t = _t(d); return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * _env(len(t))


def alarm(d=0.7, f=1480.0):
    """flat-line: the watch has reached zero"""
    t = _t(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sign(np.sin(2 * np.pi * f / 2 * t)) * 0.4) * _env(len(t), 0.004, 0.12)


def tick(r, hi=False):
    t = _t(0.05); f = 2600 if hi else 1900
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 130) + 0.5 * r.standard_normal(len(t)) * np.exp(-t * 500))


def shimmer(d, r, up=True, rate=26.0):
    """time that flows: a stream of tiny bells, climbing (up) or falling"""
    y = np.zeros(ns(d + 0.4)); sc = [0, 2, 4, 7, 9]; n = int(d * rate)
    for k in range(n):
        u = k / max(1, n - 1); u = u if up else 1 - u; m = 72 + 24 * u + r.integers(0, 3) * 0; m = 12 * (m // 12) + sc[int((m % 12) / 12 * 5)] + 12 * (k % 2); f = 440 * 2 ** ((m - 69) / 12); t = _t(0.35)
        place(y, (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t)) * np.exp(-t * 14), k / rate, 0.5 + 0.5 * k / n)
    return y


def heart(r):
    y = np.zeros(ns(0.45))
    for t0, g in ((0, 1.0), (0.17, 0.7)): t = _t(0.2); place(y, np.sin(2 * np.pi * (48 * t + 2.2 * (1 - np.exp(-t * 28)))) * np.exp(-t * 17), t0, g)
    return y


def snore(r, d=0.85):
    t = _t(d); n = lp(r.standard_normal(len(t)), 900); am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * t + 1.5 * np.sin(5 * t))); y = n * lp(am, 300) + 0.25 * np.sin(2 * np.pi * 62 * t)
    return y * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.3


def siren(d, f0=620.0, f1=980.0, rate=1.4):
    t = _t(d); f = f0 + (f1 - f0) * (0.5 - 0.5 * np.cos(2 * np.pi * rate * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return lp(np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph), 3200) * _env(len(t), 0.15, 0.4)


def tear(r, d=0.34):
    t = _t(d); n = hp(r.standard_normal(len(t)), 900); g = np.repeat(r.random(len(t) // 240 + 1), 240)[:len(t)]; return n * (0.25 + g ** 2) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.5


def vault(r):
    t = _t(1.6); y = np.sin(2 * np.pi * (44 * t + 3 * (1 - np.exp(-t * 20)))) * np.exp(-t * 5)
    for f, a in ((183, 0.5), (311, 0.35), (523, 0.25), (871, 0.15)): y += a * np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5)
    return y + 0.8 * lp(r.standard_normal(len(t)), 1800) * np.exp(-t * 40)


def drop(r):
    """one watch hitting stone, with its bounce"""
    y = np.zeros(ns(0.5)); f = r.uniform(1500, 3600)
    for t0, g in ((0, 1.0), (r.uniform(0.12, 0.2), 0.4)): t = _t(0.16); place(y, (np.sin(2 * np.pi * f * t) * np.exp(-t * 45) + 0.6 * np.sin(2 * np.pi * f * 1.63 * t) * np.exp(-t * 60) + 0.7 * r.standard_normal(len(t)) * np.exp(-t * 260)), t0, g)
    return y
