"""make-vo.py — records Segment 5's voice-overs with the Mac's Indian English voices.

  Narrator      Tara  (en_IN)
  Ananya        Tara, pitched up a little so she sounds different from the narrator
  Staff member  Aman  (en_IN)

1. Every spoken line is in lines.json (["narr" | "ananya" | "staff", "text"]).
   After changing text in seg5.js, export it again: open the segment page, and in the
   browser console run   copy(JSON.stringify(__seg5.lines()))   and paste into lines.json.
2. Run on a Mac:   python3 tools/module/segment/assets/seg5/vo/make-vo.py
   It writes one .m4a per line and manifest.js (text -> file), which seg5.js reads.
   Lines that already have a file are skipped, so re-running only records what changed.

Licence note: Apple's macOS licence allows audio made with the system voices for
personal, non-commercial use. Check with your team before shipping these recordings.
"""
import hashlib, json, os, subprocess, tempfile, wave

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = {
    "narr":   {"voice": "Tara", "rate": 165, "pitch": 1.0},
    "ananya": {"voice": "Tara", "rate": 150, "pitch": 1.09},   # slower, then played faster = higher, same pace
    "staff":  {"voice": "Aman", "rate": 160, "pitch": 1.0},
}
SR = 22050


def name_for(who, text):
    return f"{who}-{hashlib.md5(text.encode('utf-8')).hexdigest()[:10]}.m4a"


def record(who, text, out):
    v = VOICE[who]
    with tempfile.TemporaryDirectory() as tmp:
        raw = os.path.join(tmp, "raw.wav")
        subprocess.run(["say", "-v", v["voice"], "-r", str(v["rate"]), "--file-format=WAVE",
                        f"--data-format=LEI16@{SR}", "-o", raw, text], check=True)
        src = raw
        if v["pitch"] != 1.0:   # play the same samples faster: higher voice
            src = os.path.join(tmp, "pitched.wav")
            with wave.open(raw) as r:
                params, frames = r.getparams(), r.readframes(r.getnframes())
            with wave.open(src, "wb") as w:
                w.setparams(params); w.setframerate(int(SR * v["pitch"])); w.writeframes(frames)
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac@24000", "-b", "48000", src, out], check=True)


def main():
    lines = json.load(open(os.path.join(HERE, "lines.json"), encoding="utf-8"))
    manifest, made = {}, 0
    for who, text in lines:
        fn = name_for(who, text)
        manifest[f"{who}|{text}"] = fn
        path = os.path.join(HERE, fn)
        if not os.path.exists(path):
            record(who, text, path); made += 1
    keep = set(manifest.values())
    for f in os.listdir(HERE):   # remove recordings of lines that no longer exist
        if f.endswith(".m4a") and f not in keep:
            os.remove(os.path.join(HERE, f))
    with open(os.path.join(HERE, "manifest.js"), "w", encoding="utf-8") as fh:
        fh.write("/* Segment 5 voice-overs: \"who|text\" -> file. Made by make-vo.py, don't edit by hand. */\n")
        fh.write("window.SEG5_VO = " + json.dumps(manifest, ensure_ascii=False, indent=1) + ";\n")
    print(f"{len(manifest)} lines, {made} recorded now")


if __name__ == "__main__":
    main()
