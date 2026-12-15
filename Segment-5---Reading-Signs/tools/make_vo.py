"""Make the voice-over clips for Segment 5 from js/lines.js (macOS only: uses `say` and `afconvert`).

  python3 tools/make_vo.py                 # every line, default voice
  python3 tools/make_vo.py --voice "Aman (English (India))" --rate 160
  python3 tools/make_vo.py s1.narr t1.q    # only these lines
  python3 tools/make_vo.py --missing       # only lines that have no clip yet

Lines whose ID ends in .ananya are read by Ananya (the same voice, a little higher), .staff by the
staff member (Aman); every other line by the narrator (Tara).
Each line becomes assets/vo/<ID>.mp4 (AAC audio in an MP4 file, mono). A studio recording saved under the same name replaces it.
List the voices on this Mac with:  say -v '?' | grep en_IN
"""
import argparse, html, json, os, re, subprocess, sys, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINES = os.path.join(ROOT, 'js', 'lines.js')
OUT = os.path.join(ROOT, 'assets', 'vo')


def load_lines():
    src = open(LINES, encoding='utf-8').read()
    body = src[src.index('{'):src.rindex('}') + 1]
    return json.loads(body)


def spoken(text):
    """What the voice should say: no markup, plain quotes, blanks read as 'blank'."""
    t = re.sub(r'<[^>]+>', '', text)
    t = html.unescape(t)
    t = t.replace('‘', '').replace('’', "'").replace('“', '').replace('”', '')
    t = re.sub(r"(^|\s)'|'(\s|[.,:;?!]|$)", r'\1\2', t)  # drop quote marks around words, keep apostrophes
    t = re.sub(r'_{2,}', 'blank', t)
    t = re.sub(r'(\d) am\b', r'\1 A M', t)
    t = re.sub(r'(\d) pm\b', r'\1 P M', t)
    return re.sub(r'\s+', ' ', t).strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ids', nargs='*')
    ap.add_argument('--missing', action='store_true', help='only lines that have no clip yet')
    ap.add_argument('--voice', default='Tara (English (India))')
    ap.add_argument('--rate', type=int, default=158, help='words per minute')
    a = ap.parse_args()
    lines = load_lines()
    ids = a.ids or list(lines)
    if a.missing: ids = [k for k in ids if not os.path.exists(os.path.join(OUT, k + '.mp4'))]
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for i, k in enumerate(ids, 1):
            if k not in lines:
                print('unknown id', k, file=sys.stderr); continue
            voice, rate, pitch = a.voice, a.rate, 1.0
            if k.endswith('.ananya'): rate, pitch = a.rate - 12, 1.09          # slower, then played faster: higher, same pace
            if k.endswith('.staff'): voice = 'Aman (English (India))'
            wav = os.path.join(tmp, 'line.wav')
            # a short pause first, so the clip never starts clipped
            subprocess.run(['say', '-v', voice, '-r', str(rate), '--file-format=WAVE', '--data-format=LEI16@22050', '-o', wav, '[[slnc 120]] ' + spoken(lines[k])], check=True)
            if pitch != 1.0:
                with wave.open(wav) as r: params, frames = r.getparams(), r.readframes(r.getnframes())
                wav2 = os.path.join(tmp, 'pitched.wav')
                with wave.open(wav2, 'wb') as w: w.setparams(params); w.setframerate(int(22050 * pitch)); w.writeframes(frames)
                wav = wav2
            subprocess.run(['afconvert', '-f', 'mp4f', '-d', 'aac', '-c', '1', '-b', '40000', wav, os.path.join(OUT, k + '.mp4')], check=True)
            print(f'{i:3}/{len(ids)}  {k}')


if __name__ == '__main__':
    main()
