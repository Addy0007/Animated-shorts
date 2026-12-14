# Picture timeline of the Emu War short, mirrored (read-only) from src/videos/emu/story.ts + cast.ts so every sound
# lands on its frame: shots, the posts falling, gun bursts, dirt kicks, truck motion, the overtaking emus, pigeons.
import math
import json
import numpy as np

FPS = 30
TOTAL = 1950
DUR = TOTAL / FPS            # 65.0 s exactly
fr = lambda f: f / FPS
LEAD = 2 / FPS               # cast.ts: expressions change 2 frames before the word

FLASH = fr(139)
SHOTS = {  # id: (first frame, end frame, light)
    1: (0, 139, "day"), 2: (139, 288, "day"), 3: (288, 383, "day"), 4: (383, 499, "day"), 5: (499, 587, "day"),
    6: (587, 680, "day"), 7: (680, 791, "day"), 8: (791, 953, "day"), 9: (953, 1072, "day"), 10: (1072, 1140, "day"),
    11: (1140, 1229, "day"), 12: (1229, 1312, "day"), 13: (1312, 1430, "golden"), 14: (1430, 1568, "day"),
    15: (1568, 1636, "golden"), 16: (1636, 1802, "day"), 17: (1802, TOTAL, "day"),
}


def shot_t(i):
    a, b = SHOTS[i][:2]
    return fr(a), fr(b)


def hh(i, s=0):
    """same hash as cast.ts"""
    v = math.sin(i * 127.1 + s * 311.7) * 43758.5453
    return v - math.floor(v)


# ---- events (seconds)
HERD = (fr(288), fr(346))                           # shot 3a: the herd walks in
ATE = fr(369) - LEAD                                # the big peck on "ate it"
TRAMPLE0 = 13.05
POSTS = [TRAMPLE0 + k * 0.18 + 0.42 for k in range(3)]   # each gap post hits the ground (lean anim 0.42 s)
RABBITS = [14.55 + i * 0.26 for i in range(7)]      # rabbit i starts hopping (2.4 hops/s) until shot 4 ends
LETTER = fr(545)                                    # letter flies off (1 s)
TICK = fr(591) - LEAD                               # tick pops in on "agreed"
TRUCK_IN = (fr(620), 22.3)                          # truck rolls in and stops (in frame)
SALUTE = fr(708) - LEAD
WAVE = fr(731) - LEAD
FIRE_T = (27.43, 28.6)                              # both Lewis guns (B 1 frame later)
SCATTER = fr(853) - LEAD
WATCH = fr(1012) - LEAD                             # lookout turns to camera
TRACK = (shot_t(10)[0], shot_t(10)[1])              # shot 10: gun follows the zig-zag, 8 rounds/s, dirt where it was
TRUCK_RUN = (shot_t(11)[0], shot_t(12)[1])          # shots 11-12: truck driving at 5.2 m/s
OVERTAKE = fr(1276) - LEAD                          # emus pass the truck
FIRETRUCK = shot_t(13)
SCRIBBLE = (shot_t(14)[0], fr(1467))                # the major writes
HERO = (fr(1467), fr(1551) - LEAD)                  # emu walks through the bullets (7 dirt kicks/s), stops on "tanks"
TANKS = 51.7
TRUCK_HOME = (shot_t(15)[0], shot_t(15)[1])
TALLY = (fr(1648), fr(1690))                        # tally marks 3 -> 64
FIELD = (fr(1696), shot_t(17)[0])
BIRDS_END = 64.0


def tracking_rounds():
    """shot 10: dirt kicks are spawned at th = k/8 (cast.ts), the gun fires ~50 ms earlier (17 m)"""
    a, b = TRACK
    return [k / 8 for k in range(int(math.ceil(a * 8)), int(b * 8) + 1) if a <= k / 8 < b]


def hero_rounds():
    a, b = HERO
    return [k / 7 for k in range(int(math.ceil(a * 7)), int((b + 0.2) * 7) + 1) if a <= k / 7 < b + 0.2]


def lewis_rounds(t0, t1, rate=9.2):
    """Lewis gun cyclic rate ~550 rpm"""
    return list(np.arange(t0, t1, 1 / rate))


def rabbit_hops():
    out = []
    end = shot_t(4)[1]
    for i, t0 in enumerate(RABBITS):
        k = 0
        while True:
            t = t0 + k / 2.4
            z = 4.2 - 2.4 * (t - t0)
            if t >= end or z < -2.0:
                break
            out.append((t, i))
            k += 1
    return out


def pigeon_turns():
    """shot 13: each pigeon turns around every `per` s (cast.ts shot13)"""
    a, b = FIRETRUCK
    out = []
    for i in range(12):
        per = 0.55 + 0.35 * hh(i, 20)
        off = hh(i, 21) * per
        k = math.ceil((a + off) / per)
        while k * per - off < b:
            out.append((k * per - off, i))
            k += 1
    return sorted(out)


def words(path):
    return json.load(open(path, encoding="utf-8"))
