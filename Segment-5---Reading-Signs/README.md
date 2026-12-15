# Segment 5 · Reading Signs

Module 1 (Meeting People & Following Instructions), Segment 5. Built from the sheet tab **"Segment 5"** of
*Level 1 Module 1_Meeting People & Following Instructions*, on the Segment 6 app (same folder format, look,
engine and design guide: `DESIGN.md`).

| Stage | Name | What the learner does | Time limit (lapse) |
|---|---|---|---|
| 5.1 | Meet the Scenario | Opening scene, then the story in 7 pictures: Ananya asks the way to the canteen, reads a sign too quickly and reaches the wrong room | 8 min (restarts stage) |
| 5.2 | Your Turn | Pick the picture closest to a time you went to the wrong place, then type or record what caused it (not marked) | 8 min (restarts stage) |
| 5.3 | Reading Card | Read "What Signs Tell Us" (tap a dotted word for its meaning, Listen reads it aloud), then 3 questions | 12 min (restarts stage) |
| 5.4 | Sign Gallery | Turn over 10 everyday signs, then drag each name onto its sign; ends with the bridge to place words | 12 min (restarts stage) |

Hint rule everywhere: no hint on the first try; after a wrong try the Hint button (Swiftee) opens and points at the
paragraph or sign with the answer; after a second wrong try the right answer is shown with the reason, and the learner
moves on. Ungraded.

## Run
Double-click `Start.command` (or run `python3 -m http.server` in the folder above this one and open
`Segment-5---Reading-Signs/index.html`). Opening the file directly also works.
Add `#stage3` (etc.) to the URL to open a stage; the round list button at the bottom left jumps to any part.

The **Original / Seg 6 design** switch at the bottom left (shortcut **V**) opens the original build
(`../tools/module/segment/index.html`) on the same stage. It needs both folders side by side.

## Assets and content
| Path | What it is |
|---|---|
| `js/lines.js` | Every spoken / shown line, by ID (`s2.ananya`, `r.q1.reveal`, `sign.exit` ...) |
| `assets/vo/<ID>.mp4` | The recorded clip for each line (device voice is only a fallback) |
| `assets/sfx/*.wav` | Tap, correct, wrong, reveal, drop, pickup, time-up, tick, complete, celebrate ... |
| `assets/img/` | The story pictures (`s1`–`s7`), the Your Turn pictures (`r1`–`r4`), the sign collage, the map |
| `assets/vid/` | The narrator (green-screen video, background removed); `assets/img/narrator-sheet.webp` is the Safari fallback |
| `assets/swiftee/` | Swiftee's sprite sheets (only the clips this segment uses) |
| `assets/icons/` | Stage icons and small icons (Noto Emoji, Apache License 2.0) |
| `tools/make_vo.py` | Re-make the clips after changing `lines.js` (macOS `say`: Tara for the narrator and Ananya, Aman for the staff member) |
| `tools/make_swiftee.py` | Copy Swiftee's sheets from `../swiftee-assets` and write `js/swiftee.js` |
| `tools/make_sfx.py` | Re-make the sound effects |

To change a line: edit it in `js/lines.js`, then run `python3 tools/make_vo.py <ID>`, or drop in a studio
recording with the same file name. `python3 tools/make_vo.py --missing` records only lines without a clip.

## Notes
- Only "which stages are done" is kept (sent to the platform). Answers, notes and recordings are never stored.
- The ten signs are drawn in `js/seg5.js` (no image files).
- Files: `index.html`, `css/seg5.css` + `css/look3.css` (the Segment 6 look), `css/stages.css` (this segment's
  screens), `js/seg5.js` (stages + logic), `js/narrator.js`, `js/swiftee.js`, `js/art.js`, `js/saa-bridge.js`.

## Swift AI Academy (SAA) packaging
Follows the same activity contract as Segment 6: `js/saa-bridge.js` is loaded once; progress is saved with
`SAA.saveState({ done: [...] })` and restored from `SAA.onContext`; `SAA.complete()` is sent once, when every stage
is done. No own top bar, exit or Next button; nothing loads from the internet; relative paths only.
A clean activity ZIP (without README, Start.command, tools/ and the switch) is not made yet.
