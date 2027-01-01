# The last step of every soundtrack: voice + music + sfx -> mix.wav, stems and a report. It makes the sound breathe:
#   under speech the music sits 17 LU below the voice (never fights the words); between the lines it comes up by itself (GAP dB);
#   drops: the music stops dead right before a punchline or a fact that must land, and comes back on the hit;
#   lifts: the music climbs into a drop or a reveal.
# The voice is never touched. Loudness -15 LUFS, peaks below -1.5 dB.
import os
import numpy as np
from scipy import ndimage
from dsp import SR, ns, dbg, fades, integrated, lra, momentary, true_peak, write_wav

UNDER, GAP = -17.0, 6.0


def at(words, w, n=1, end=False):
    """second at which the n-th `w` is spoken (its end with end=True): at(words, "click")"""
    key = lambda s: "".join(c for c in s.lower() if c.isalnum())
    hits = [x for x in words if key(x["w"]) == key(w)]
    if len(hits) < n:
        raise SystemExit(f'the voice never says "{w}" {n} time(s)')
    return hits[n - 1]["e" if end else "s"]


def limit(y, ceil=dbg(-1.5)):
    g = np.minimum(1.0, ceil / np.maximum(np.abs(y).max(0), 1e-9))
    g = ndimage.uniform_filter1d(ndimage.minimum_filter1d(g, ns(0.006) | 1), ns(0.004) | 1)
    return y * g[None, :]


def ride(n, words, drops=(), lifts=()):
    """gain curve of the music (linear), n samples"""
    talk = np.zeros(n)
    for w in words:
        talk[ns(max(0, w["s"] - 0.06)):ns(w["e"] + 0.06)] = 1
    db = UNDER + GAP * (1 - ndimage.uniform_filter1d(talk, ns(0.16)))
    for a, b, up in lifts:
        i, j = ns(a), min(n, ns(b))
        db[i:j] += up * np.linspace(0, 1, j - i)
        k = min(n, j + ns(0.4)); db[j:k] += up * np.linspace(1, 0, k - j)
    g = dbg(db)
    for a, b in drops:
        i, j = max(0, ns(a)), min(n, ns(b)); f, h = ns(0.07), ns(0.015)
        g[max(0, i - f):i] *= np.linspace(1, 0, i - max(0, i - f)); g[i:j] = 0
        g[j:j + h] *= np.linspace(0, 1, len(g[j:j + h]))
    return g


def finish(here, words, voice, music, sfx, drops=(), lifts=()):
    for a, b in list(drops) + [l[:2] for l in lifts]:
        if b <= a:
            raise SystemExit(f"a drop or lift ends ({b:.1f} s) before it starts ({a:.1f} s): the word may come up earlier too, use T(\"word\", 2)")
    n = voice.shape[1]; dur = n / SR; V = integrated(voice)
    music = music * dbg(V - integrated(music)) * ride(n, words, drops, lifts)[None, :]
    music = fades(music, 0.02, 0.35)
    mix = voice + music + sfx; gain = -15.0 - integrated(mix)
    for _ in range(4):
        out = limit(mix * dbg(gain)); gain += -15.0 - integrated(out)
    write_wav(os.path.join(here, "mix.wav"), out)
    for name, s in (("voice", voice), ("music", music), ("sfx", sfx)):
        write_wav(os.path.join(here, f"stem_{name}.wav"), s * dbg(gain))
    print(f"mix {dur:.1f} s, {integrated(out):.1f} LUFS, peak {true_peak(out):.1f} dB")
    say = lambda ok, t: print(("  ok   " if ok else " LOOK  ") + t)
    say(2 <= len(drops) <= 4, f"{len(drops)} music drops (want 2-4: before the snap, the hardest fact, the last line)")
    for a, b in drops:
        say(0.3 <= b - a <= 2.5, f"drop {a:.1f}-{b:.1f} s ({b - a:.1f} s; 0.3-2.5)")
    R = lra(out); say(R <= 4.0, f"loudness range {R:.1f} LU (4 at most; over it: a stretch without speech, fill it or cut it)")
    say(len(lifts) >= 1, f"{len(lifts)} lifts (want at least 1, into a drop)")
    m = momentary(music * dbg(gain)); m = np.asarray(m[1] if isinstance(m, tuple) else m); m = m[np.isfinite(m) & (m > -60)]
    if len(m):
        r = np.percentile(m, 95) - np.percentile(m, 10); say(r >= 10, f"music moves {r:.1f} LU between quiet and loud (want 10 or more; the flat 2026-12 mixes had about 8)")
    return out
