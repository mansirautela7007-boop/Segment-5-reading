"""Make the Segment 6 sound effects (pure Python, no libraries): assets/sfx/<name>.wav

  python3 tools/make_sfx.py

Soft, friendly sounds in the course's spirit: mistakes are a gentle low tone (never a harsh buzzer).
Replace any file with your own sound under the same name.
"""
import math, os, random, struct, wave

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'sfx')
random.seed(6)


def blank(sec): return [0.0] * int(SR * sec)


def add(buf, start, samples):
    i0 = int(start * SR)
    if len(buf) < i0 + len(samples): buf.extend([0.0] * (i0 + len(samples) - len(buf)))
    for i, s in enumerate(samples): buf[i0 + i] += s


def tone(freq, sec, amp=.5, decay=8.0, attack=.004, partials=((1, 1),), f_end=None):
    """A bell / marimba-like note: sine partials with an exponential decay; optional pitch glide."""
    n = int(SR * sec); out = []; ph = [0.0] * len(partials)
    for i in range(n):
        t = i / SR
        f = freq if f_end is None else freq + (f_end - freq) * (i / n)
        env = (min(1, t / attack) if attack else 1) * math.exp(-decay * t)
        s = 0
        for k, (mult, a) in enumerate(partials):
            ph[k] += 2 * math.pi * f * mult / SR
            s += a * math.sin(ph[k])
        out.append(amp * env * s)
    return out


def noise(sec, amp=.4, lp_from=.05, lp_to=.4, shape=lambda x: math.sin(math.pi * x)):
    """Filtered noise with a moving one-pole low-pass (a whoosh)."""
    n = int(SR * sec); out = []; y = 0
    for i in range(n):
        x = i / n
        a = lp_from + (lp_to - lp_from) * x
        y += a * (random.uniform(-1, 1) - y)
        out.append(amp * shape(x) * y)
    return out


BELL = ((1, 1), (2.0, .25), (3.01, .08))
MARIMBA = ((1, 1), (3.9, .12))
N = lambda name: 440 * 2 ** ({'C': -9, 'D': -7, 'E': -5, 'F': -4, 'G': -2, 'A': 0, 'B': 2}[name[0]] / 12 + (int(name[1]) - 4))


def sounds():
    s = {}
    b = blank(.07); add(b, 0, tone(1900, .06, .35, 70, .001, f_end=1300)); s['tap'] = b
    b = blank(.6); add(b, 0, tone(N('C6'), .45, .4, 7, partials=BELL)); add(b, .09, tone(N('G6'), .5, .38, 6, partials=BELL)); s['correct'] = b
    b = blank(.36); add(b, 0, tone(196, .3, .45, 11, .006, partials=MARIMBA, f_end=170)); add(b, .1, tone(147, .26, .4, 12, .006, partials=MARIMBA)); s['wrong'] = b
    b = blank(.7); [add(b, d, tone(N(n), .4, .34, 9, partials=MARIMBA)) for d, n in ((0, 'G5'), (.12, 'E5'), (.24, 'C5'))]; s['reveal'] = b
    b = blank(.12); add(b, 0, tone(420, .1, .45, 30, .002, f_end=980)); s['pop'] = b
    b = blank(.09); add(b, 0, tone(600, .08, .3, 35, .002, f_end=900)); s['pickup'] = b
    b = blank(.18); add(b, 0, tone(190, .16, .55, 22, .002, f_end=95)); add(b, 0, noise(.05, .25, .3, .6, lambda x: 1 - x)); s['drop'] = b
    b = blank(.05); add(b, 0, tone(1500, .04, .3, 90, .001, partials=((1, 1), (2.6, .3)))); s['tick'] = b
    b = blank(.12); add(b, 0, tone(900, .1, .3, 26, .003, f_end=1500)); s['bubble'] = b
    b = blank(.4); add(b, 0, tone(N('A5'), .35, .28, 10, partials=MARIMBA)); s['step'] = b
    s['whoosh'] = noise(.55, .55, .02, .35)
    s['zoom'] = noise(.4, .5, .03, .6, lambda x: x ** 1.5 * (1 - x) * 3.2)
    b = blank(1.1); add(b, 0, tone(N('C5'), .9, .4, 3.2, partials=BELL)); add(b, .28, tone(N('G4'), .8, .4, 3.4, partials=BELL)); s['timeup'] = b
    b = blank(1.0); [add(b, d, tone(N(n), .6, .32, 5, partials=BELL)) for d, n in ((0, 'C5'), (.09, 'E5'), (.18, 'G5'), (.27, 'C6'))]; s['complete'] = b
    b = blank(2.0)
    for d, n in ((0, 'C5'), (.1, 'E5'), (.2, 'G5'), (.3, 'C6'), (.42, 'E6')): add(b, d, tone(N(n), .7, .28, 4.5, partials=BELL))
    for n in ('C5', 'E5', 'G5', 'C6'): add(b, .6, tone(N(n), 1.3, .16, 2.4, .02, partials=BELL))
    for _ in range(14): add(b, .5 + random.random() * 1.1, tone(random.choice((2093, 2637, 3136, 3520)), .18, .12, 25, .002))
    s['celebrate'] = b
    return s


def write(name, buf):
    peak = max(1e-9, max(abs(x) for x in buf)); g = min(1, .62 / peak)
    fade = int(SR * .01)
    for i in range(fade): buf[-1 - i] *= i / fade
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, x * g)) * 32767)) for x in buf))


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k, v in sounds().items():
        write(k, v); print('sfx', k)
