"""Make js/swiftee.js from the Swiftee asset pack (../swiftee-assets next to this folder, or pass its path).

Copies only the clips this segment uses into assets/swiftee/ (the @1x sprite sheets: 256 px cells, pivot at the
centre, 20 fps) and writes their grid sizes into js/swiftee.js. Run again when the Swiftee assets change:

    python3 tools/make_swiftee.py [path/to/swiftee-assets]
"""
import json, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACK = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(os.path.dirname(ROOT), 'swiftee-assets')
OUT_IMG = os.path.join(ROOT, 'assets', 'swiftee')
OUT_JS = os.path.join(ROOT, 'js', 'swiftee.js')
CLIPS = ['talking', 'talk_start', 'talk_stop', 'blinking', 'reading', 'learning', 'thinking', 'writing', 'focussed', 'curious',
         'puzzleing', 'playful', 'proud', 'celebrating', 'happy', 'love', 'waving', 'flapping', 'listening', 'surprised']
RUNTIME = 'const Swiftee = (() => {\n  const live = new Set();\n  function draw(p) {\n    const c = SWIFTEE_CLIPS[p.clip]; if (!c) return;\n    const size = p.el.clientWidth || 64, col = p.f % c.cols, row = Math.floor(p.f / c.cols);\n    p.el.style.backgroundImage = `url("${c.src}")`;\n    p.el.style.backgroundSize = `${c.cols * size}px auto`;\n    p.el.style.backgroundPosition = `${-col * size}px ${-row * size}px`;\n  }\n  setInterval(() => {\n    live.forEach(p => {\n      if (!document.body.contains(p.el)) { live.delete(p); return; }\n      const c = SWIFTEE_CLIPS[p.clip]; if (!c) return;\n      if (c.pingpong) { p.f += p.dir; if (p.f >= c.frames - 1 || p.f <= 0) p.dir *= -1; }\n      else if (++p.f >= c.frames) { if (p.then) { p.clip = p.then; p.then = null; } p.f = 0; }\n      draw(p);\n    });\n  }, 50);\n  return {\n    mount(el, clip, then) {\n      let p = [...live].find(x => x.el === el);\n      if (!p) { p = { el, f: 0, dir: 1 }; live.add(p); el.classList.add(\'swiftee\'); }\n      if (p.clip !== clip) { p.clip = clip; p.f = 0; p.dir = 1; }\n      p.then = then || null; draw(p); return p;\n    },\n    play(el, clip, then) { return this.mount(el, clip, then); }\n  };\n})();\n'

m = json.load(open(os.path.join(PACK, 'atlas', 'swiftee.manifest.json'), encoding='utf-8'))
sheets = m['scales']['1x']['sheets']
os.makedirs(OUT_IMG, exist_ok=True)
clips = {}
for n in CLIPS:
    s = sheets[n]
    name = os.path.basename(s['image'])
    shutil.copy2(os.path.join(PACK, s['image']), os.path.join(OUT_IMG, name))
    clips[n] = {'src': 'assets/swiftee/' + name, 'cols': s['cols'], 'frames': s['frames'], 'pingpong': bool(m['animations'].get(n, {}).get('pingpong'))}
for f in os.listdir(OUT_IMG):
    if f not in {os.path.basename(c['src']) for c in clips.values()}: os.remove(os.path.join(OUT_IMG, f))
with open(OUT_JS, 'w', encoding='utf-8') as fh:
    fh.write("/* Swiftee, the course mascot (sprite sheets from swiftee-assets: 256 px cells, pivot at the centre, 20 fps).\n"
             "   Swiftee.mount(el, 'reading')  plays that loop inside el (el's size sets the size). Only the clips this segment uses are copied in.\n"
             "   Made by tools/make_swiftee.py from swiftee-assets/atlas/swiftee.manifest.json. */\n'use strict';\n")
    fh.write('const SWIFTEE_CLIPS = ' + json.dumps(clips, indent=1) + ';\n' + RUNTIME)
print('wrote', OUT_JS, len(clips), 'clips')
