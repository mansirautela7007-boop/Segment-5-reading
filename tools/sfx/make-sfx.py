"""make-sfx.py — makes the game's sound effects from scratch (pure synthesis, no samples,
so there is nothing to license). Writes tools/sfx/<name>.m4a (AAC, plays in every browser).

Run from anywhere on a Mac:  python3 tools/sfx/make-sfx.py
(uses only the Python standard library + macOS's afconvert)
"""
import math, os, random, struct, subprocess, wave

SR = 44100
OUT = os.path.dirname(os.path.abspath(__file__))
random.seed(5)


def silence(sec):
    return [0.0] * int(SR * sec)


def mix(dst, src, at=0.0, gain=1.0):
    i0 = int(at * SR)
    if len(dst) < i0 + len(src):
        dst.extend([0.0] * (i0 + len(src) - len(dst)))
    for i, v in enumerate(src):
        dst[i0 + i] += v * gain
    return dst


def env(n, attack, decay):
    """fast attack, exponential decay (seconds)"""
    a = max(1, int(attack * SR))
    return [(i / a if i < a else math.exp(-(i - a) / (decay * SR))) for i in range(n)]


def tone(freq, sec, decay, attack=0.004, partials=((1, 1.0),), glide=None):
    n = int(sec * SR)
    e = env(n, attack, decay)
    out, ph = [], [0.0] * len(partials)
    for i in range(n):
        f = freq if glide is None else freq + (glide - freq) * min(1, i / n * 1.4)
        v = 0.0
        for k, (mult, amp) in enumerate(partials):
            ph[k] += 2 * math.pi * f * mult / SR
            v += amp * math.sin(ph[k])
        out.append(v * e[i])
    return out


BELL = ((1, 1.0), (2.0, .45), (3.01, .22), (4.2, .08))
SOFT = ((1, 1.0), (2, .18), (3, .06))


def noise_sweep(sec, f0, f1, q=0.7, shape=None):
    """white noise through a moving band-pass (state-variable filter)"""
    n = int(sec * SR)
    low = band = 0.0
    out = []
    for i in range(n):
        t = i / n
        fc = f0 * (f1 / f0) ** t
        f = 2 * math.sin(math.pi * min(fc, SR / 6) / SR)
        x = random.uniform(-1, 1)
        high = x - low - q * band
        band += f * high
        low += f * band
        amp = shape(t) if shape else math.sin(math.pi * t)
        out.append(band * amp)
    return out


def normalise(x, peak=0.9):
    m = max(1e-9, max(abs(v) for v in x))
    x = [v / m * peak for v in x]
    fade = int(0.004 * SR)   # no click at the end
    for i in range(min(fade, len(x))):
        x[-1 - i] *= i / fade
    return x


def save(name, x):
    x = normalise(x)
    wav = os.path.join(OUT, name + ".wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v)) * 32767)) for v in x))
    m4a = os.path.join(OUT, name + ".m4a")
    subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "96000", wav, m4a], check=True)
    os.remove(wav)
    print(name, f"{len(x) / SR:.2f}s")


# tap: a soft, short click for buttons
tap = mix(tone(1900, .05, .010, .001, SOFT), tone(3100, .03, .006, .001), 0, .35)
save("tap", tap)

# select: a light tick when a card or option is chosen
save("select", tone(1320, .09, .025, .002, SOFT, glide=1560))

# correct: two bright bell notes going up
c = silence(.0)
mix(c, tone(784, .55, .22, .003, BELL))
mix(c, tone(1175, .7, .28, .003, BELL), .09)
save("correct", c)

# wrong: two soft low notes going down (gentle, never harsh)
w = silence(.0)
mix(w, tone(311, .22, .09, .006, SOFT, glide=300))
mix(w, tone(233, .32, .12, .006, SOFT, glide=220), .11)
save("wrong", w)

# flip: a quick card whoosh
save("flip", noise_sweep(.2, 1400, 4200, .8))

# match: a pop and a small chime as a name locks onto its sign
m = tone(520, .06, .02, .001, SOFT, glide=1400)
mix(m, tone(1568, .45, .2, .003, BELL), .035, .7)
save("match", m)

# lift / drop: picking up and letting go of a name tile
save("lift", tone(480, .08, .03, .003, SOFT, glide=900))
save("drop", tone(240, .14, .05, .002, SOFT, glide=120))

# complete: a rising four-note arpeggio with a sparkle on top
done = silence(0)
for k, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
    mix(done, tone(f, 1.1 if k == 3 else .5, .45 if k == 3 else .18, .003, BELL), k * .085, .9 if k == 3 else .75)
mix(done, tone(2093, .6, .25, .003, BELL), .34, .25)
save("complete", done)

# whoosh: the black screen sweeping across between stops
save("whoosh", noise_sweep(.65, 260, 2600, .55, shape=lambda t: math.sin(math.pi * t) ** 1.6))

# recorder beeps
r1 = tone(880, .08, .05, .003, SOFT); mix(r1, tone(1320, .1, .06, .003, SOFT), .09)
save("rec-start", r1)
r2 = tone(1320, .08, .05, .003, SOFT); mix(r2, tone(880, .12, .07, .003, SOFT), .09)
save("rec-stop", r2)
