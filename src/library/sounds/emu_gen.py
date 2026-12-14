# Synthesized sound sources for the Emu War short (all original, numpy/scipy): Lewis gun rounds, bullet hits in dirt,
# a 1930s truck engine, a fire-engine bell, emu feet / booming / grunts, wheat chewing, fence posts and wire,
# pigeons, rabbits, paper and pencil, the tick pop.
import numpy as np
from dsp import SR, ns, tt, lp, hp, bp, reson, modal, fades, colored, smooth_noise, phase, pan, st, widen
from sfx_gen import _place_mono, creak, rattle, whoosh, WOOD

TAU = 2 * np.pi


def lewis_shot(r, dist=1.0):
    """one .303 round from an air-cooled Lewis gun: supersonic crack, chamber thump, bolt clack, short outdoor tail"""
    dur = 0.32
    t = tt(dur)
    nz = r.standard_normal(len(t))
    crack = hp(nz, 1800) * np.exp(-t / 0.0035) * 1.4
    body = np.sin(phase(r.uniform(85, 110) * (1 + 0.6 * np.exp(-t / 0.006)))) * np.exp(-t / 0.035) * 1.2
    blast = bp(nz, 250, 2500, 1) * np.exp(-t / 0.018)
    clack = np.zeros(len(t))
    _place_mono(clack, modal(0.06, [(r.uniform(1700, 2100), 0.5, 0.008), (r.uniform(3100, 3600), 0.35, 0.006)], r), 0.045)
    tail = lp(nz, 1500, 1) * np.exp(-t / 0.09) * 0.25
    y = crack + body + blast + 0.5 * clack + tail
    if dist > 1:
        y = lp(y, max(1500, 12000 / dist), 1)
    return fades(y, 0.0005, 0.05)


def dirt_hit(r):
    """a round hitting dry red dirt: dull thud + a spray of grit settling"""
    dur = 0.4
    t = tt(dur)
    nz = r.standard_normal(len(t))
    thud = np.sin(phase(r.uniform(70, 95))) * np.exp(-t / 0.025)
    puff = bp(nz, 500, 2500, 1) * np.exp(-t / 0.03) * 0.7
    grit = hp(nz, 2500) * (np.exp(-t / 0.12) - np.exp(-t / 0.01)) * (0.5 + 0.5 * (r.uniform(size=len(t)) > 0.985)) * 0.4
    return fades(thud + puff + grit, 0.0005, 0.05)


def engine(dur, r, rpm, load=None):
    """old 4-cylinder petrol truck: firing pulses (2 per rev) through exhaust/body resonances + chassis rattle.
    rpm, load: functions of t (s)"""
    n = ns(dur)
    t = np.arange(n) / SR
    rp = rpm(t) * (1 + 0.012 * smooth_noise(n, r, 6.0))
    f = rp / 60 * 2
    ph = np.cumsum(f) / SR
    fr_ = ph % 1
    amp = 1 + 0.25 * np.sin(TAU * np.floor(ph) * 0.37)          # uneven cylinders
    pulse = np.exp(-fr_ * 9) * amp
    ld = load(t) if load else np.ones(n)
    nz = r.standard_normal(n)
    y = lp(pulse - pulse.mean(), 700, 2) * 1.0
    y += reson(pulse * nz * 0.3, 180, 3) * 0.6 + reson(pulse, 95, 4) * 0.5
    y += bp(nz, 800, 3000, 1) * lp(pulse, 30, 1) * 0.12 * ld
    y += rattle(dur, r, 18, None, heavy=True) * 0.12
    y *= 0.6 + 0.4 * ld
    return fades(y, 0.05, 0.1)


def brake_squeak(r, dur=0.45):
    t = tt(dur)
    f = r.uniform(1700, 2100) * (1 + 0.03 * np.sin(TAU * 13 * t))
    y = np.sin(phase(f)) * np.sin(np.pi * t / dur) ** 0.7 * 0.5 + hp(r.standard_normal(len(t)), 3000) * 0.04
    return fades(y, 0.01, 0.05)


def bell(r, f0=1050.0, dur=1.4):
    """brass hand bell on the fire engine"""
    y = modal(dur, [(f0, 1.0, 0.9), (f0 * 2.32, 0.6, 0.5), (f0 * 3.98, 0.4, 0.3), (f0 * 5.6, 0.25, 0.18), (f0 * 0.51, 0.3, 0.6)], r)
    t = tt(dur)
    y += hp(r.standard_normal(len(t)), 3000) * np.exp(-t / 0.004) * 0.3
    return fades(y, 0.0005, 0.1)


def coo(r):
    """pigeon 'coo-roo': two breathy low hoots with a pitch rise-fall"""
    dur = 0.55
    t = tt(dur)
    f0 = r.uniform(330, 420)
    seg = np.where(t < 0.2, np.sin(np.pi * t / 0.2), np.where(t > 0.25, np.sin(np.pi * np.clip((t - 0.25) / 0.3, 0, 1)), 0))
    f = f0 * (1 + 0.15 * np.sin(np.pi * np.clip(t / dur, 0, 1)))
    ph = phase(f)
    y = (np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph)) * seg ** 1.5
    y += reson(r.standard_normal(len(t)), f0 * 2, 6) * seg * 0.15
    return fades(lp(y, 2500, 1), 0.01, 0.03)


def flap(r, dur=0.32):
    """wing claps / flutter of a pigeon taking a hop"""
    t = tt(dur)
    rate = r.uniform(11, 16)
    gate = np.maximum(0, np.sin(TAU * rate * t)) ** 6 * np.exp(-t / 0.15)
    nz = r.standard_normal(len(t))
    return fades(bp(nz, 700, 4500, 1) * gate, 0.002, 0.03)


def emu_step(r, hard=1.0):
    """a big three-toed foot on hard dirt: short low thump + dirt scuff"""
    dur = 0.18
    t = tt(dur)
    nz = r.standard_normal(len(t))
    thump = np.sin(phase(r.uniform(55, 80) * (1 + 0.4 * np.exp(-t / 0.01)))) * np.exp(-t / 0.03) * hard
    scuff = bp(nz, 900, 4000, 1) * (np.exp(-t / 0.035) - np.exp(-t / 0.004)) * 0.5
    return fades(thump + scuff, 0.0005, 0.03)


def emu_boom(r, dur=1.2, f0=None):
    """emus 'drum': a low pulsing boom from the throat sac (several thuds per second)"""
    n = ns(dur)
    t = np.arange(n) / SR
    f0 = f0 or r.uniform(62, 78)
    rate = r.uniform(4.5, 6.0)
    gate = np.maximum(0, np.sin(TAU * rate * t)) ** 2 * np.sin(np.pi * t / dur) ** 0.5
    ph = phase(f0 * (1 + 0.04 * np.sin(TAU * rate * t)))
    y = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * gate
    y += lp(r.standard_normal(n), 300, 2) * gate * 0.3
    return fades(y, 0.01, 0.08)


def emu_grunt(r):
    """short guttural grunt"""
    dur = r.uniform(0.12, 0.2)
    t = tt(dur)
    f0 = r.uniform(90, 130)
    src = (np.sin(phase(f0)) > 0.3).astype(float) + 0.4 * r.standard_normal(len(t))
    y = reson(src, r.uniform(350, 450), 4) + 0.6 * reson(src, r.uniform(800, 1000), 5)
    return fades(y * np.sin(np.pi * t / dur) ** 0.6, 0.005, 0.02)


def chew(r):
    """beak crunching a dry wheat head"""
    dur = 0.12
    t = tt(dur)
    nz = r.standard_normal(len(t))
    crack = (r.uniform(size=len(t)) > 0.97) * nz * 3
    y = hp(nz * 0.3 + crack, 1500) * np.exp(-t / 0.03)
    return fades(y, 0.001, 0.02)


def wheat_rustle(dur, r, density=1.0):
    """dry stalks brushing: filtered noise in soft swells"""
    n = ns(dur)
    g = np.clip(smooth_noise(n, r, 2.0 * density), 0, 1) ** 1.5
    nz = colored(n, r, 0.3)
    return fades(bp(nz, 2000, 8000, 1) * g, 0.1, 0.2)


def post_fall(r):
    """a fence post creaks over, hits the ground: creak, thud, a little dust"""
    dur = 0.9
    y = np.zeros(ns(dur))
    _place_mono(y, creak(0.35, r, 90, 160, WOOD, rough=0.15, scale=0.6), 0.0)
    t = tt(0.5)
    nz = r.standard_normal(len(t))
    thud = np.sin(phase(r.uniform(65, 80) * (1 + 0.3 * np.exp(-t / 0.01)))) * np.exp(-t / 0.05) * 1.6
    wood = modal(0.5, [(r.uniform(180, 240), 0.6, 0.05), (r.uniform(420, 520), 0.4, 0.03), (r.uniform(900, 1100), 0.2, 0.015)], r)
    dirt = bp(nz, 600, 3000, 1) * np.exp(-t / 0.06) * 0.4
    _place_mono(y, thud + wood + dirt, 0.4)
    return y, 0.4


def wire_twang(r, f0=None):
    """slack fence wire springing: plucked steel with a pitch sag and buzzing against the post"""
    dur = 1.2
    t = tt(dur)
    f0 = f0 or r.uniform(140, 200)
    f = f0 * (1 - 0.08 * (1 - np.exp(-t / 0.15)))
    ph = phase(f)
    y = np.zeros(len(t))
    for k in range(1, 12):
        y += np.sin(k * ph + r.uniform(0, TAU)) / k ** 0.9 * np.exp(-t * (1.5 + 0.8 * k))
    buzz = np.clip(np.sin(ph) * 3, -1, 1) * np.exp(-t / 0.08) * 0.2
    return fades((y + buzz) * 0.5, 0.0005, 0.1)


def rabbit_hop(r):
    dur = 0.08
    t = tt(dur)
    y = np.sin(phase(r.uniform(110, 150))) * np.exp(-t / 0.012) + bp(r.standard_normal(len(t)), 1500, 5000, 1) * np.exp(-t / 0.008) * 0.3
    return fades(y, 0.0005, 0.02)


def tick_pop(r):
    """cartoon 'pop' as the tick appears: a fast upward blip + bright click"""
    dur = 0.18
    t = tt(dur)
    f = 380 * 2 ** (np.clip(t / 0.05, 0, 1) * 1.6)
    y = np.sin(phase(f)) * np.exp(-t / 0.04)
    y += hp(r.standard_normal(len(t)), 4000) * np.exp(-t / 0.002) * 0.4
    y += np.sin(phase(1760)) * np.exp(-t / 0.05) * 0.25 * (t > 0.03)
    return fades(y, 0.0005, 0.03)


def paper_flutter(dur, r):
    n = ns(dur)
    t = np.arange(n) / SR
    rate = 18 + 6 * smooth_noise(n, r, 2.0)
    gate = (0.5 + 0.5 * np.sin(TAU * np.cumsum(rate) / SR)) ** 3
    nz = colored(n, r, 0.2)
    y = bp(nz, 1500, 7000, 1) * gate * np.sin(np.pi * t / dur) ** 0.5
    return fades(y, 0.02, 0.1)


def pencil(dur, r, strokes=6.0):
    """pencil writing: graphite hiss in quick strokes"""
    n = ns(dur)
    t = np.arange(n) / SR
    g = np.zeros(n)
    tm = 0.0
    while tm < dur:
        L = r.uniform(0.06, 0.18)
        a, b = ns(tm), min(n, ns(tm + L))
        g[a:b] = np.sin(np.pi * np.linspace(0, 1, b - a)) ** 0.6 * r.uniform(0.6, 1.0)
        tm += L + r.exponential(1 / strokes) * 0.4
    nz = colored(n, r, 0.1)
    y = bp(nz, 2500, 9000, 1) * lp(g, 60, 1) + reson(nz, r.uniform(1200, 1600), 3) * lp(g, 60, 1) * 0.15
    return fades(y, 0.005, 0.03)


def tally_stroke(r):
    return pencil(r.uniform(0.05, 0.08), r, 30)


def heel_click(r):
    """boots together for the salute"""
    dur = 0.15
    t = tt(dur)
    y = modal(dur, [(r.uniform(900, 1200), 0.6, 0.012), (r.uniform(2200, 2800), 0.4, 0.008)], r)
    y += np.sin(phase(120)) * np.exp(-t / 0.02) * 0.7 + hp(r.standard_normal(len(t)), 3000) * np.exp(-t / 0.002) * 0.3
    return fades(y, 0.0005, 0.02)


def ratchet(r, dur=0.25, rate=28):
    """the gun's swivel/traverse clicking as it is swung"""
    y = np.zeros(ns(dur))
    for k in range(int(dur * rate)):
        c = modal(0.03, [(r.uniform(2500, 3500), 0.5, 0.004)], r)
        _place_mono(y, c * r.uniform(0.5, 1.0), k / rate + r.normal(0, 0.002))
    return y


def tank_clank(r):
    """'tanks': a low armoured clang under the word's punch - an iron plate hit + a deep thump"""
    dur = 1.4
    t = tt(dur)
    y = modal(dur, [(r.uniform(140, 160), 0.8, 0.5), (r.uniform(330, 360), 0.6, 0.35), (r.uniform(610, 650), 0.4, 0.22),
                    (r.uniform(1150, 1250), 0.25, 0.12)], r)
    y += np.sin(phase(48 * (1 + 0.5 * np.exp(-t / 0.02)))) * np.exp(-t / 0.18) * 1.5
    return fades(y, 0.0005, 0.2)
