# Segment 6 · Finding Information: Design Guide (A to Z)

This file describes how Segment 6 looks and behaves: where every element sits, where the narrator and Swiftee appear, what each stage shows, which files are used, and the rules to follow when changing anything.

---

## 1. Basics

| Item | Value |
|---|---|
| Entry file | `index.html` |
| Code | `js/seg6.js` (all stages and helpers), `js/lines.js` (every spoken/written line), `js/narrator.js` (narrator video player), `js/art.js` (small inline SVG icons) |
| Styles | `css/seg6.css` (base), `css/look3.css` (current look, loaded after and overrides the base) |
| Cache-bust | `?v=…` on the CSS/JS links in `index.html`; bump it after every change |
| Design size | 1280 × 720 (also checked at 960 × 540 and 1440 × 900) |
| Font | Outfit (`fonts/outfit-latin-wght-normal.woff2`), weights 100–900 |
| Review mode | add `?review` to the URL: every stage opens, for checking |
| Stage locking | `LOCK_STAGES` at the top of `seg6.js`. **Now `false`** (all stages open). Set `true` to unlock stages one by one |

### Colours

| Token | Hex | Use |
|---|---|---|
| Frame / navy | `#0E1A40` | page frame, primary buttons, text on cards, building board |
| Page background | `#F3F4F6` | inside the stage panel |
| Card | `#FFFFFF` | all containers |
| Accent blue | `#3557C5` (also `#1F4FD8`) | selected states, focus rings, "?" rooms, links |
| Good (green) | `#136C3E` on `#DCF6E6` | right-answer feedback, ticks |
| Fix (amber) | `#A3610C` on `#FDF2DF` | wrong-answer feedback, hints |
| Highlight | `#FFF1A8` / `#FFE08A` | key words, found rooms, marked lines |
| Muted text | `#6A7080` | labels, column heads |

Rounded corners: 28px (panels), 20px (cards), 14px (small items). Soft shadows only.

---

## 2. Screen layout (every stage)

```
┌──────────────────────── stage panel (rounded, on navy frame) ────────────────────────┐
│ [‹ back]  ● ● ▬ ○ ○  Stage title                          [Hint] [❚❚] [🔊]  (timer)  │  ← header
│ ┌──────────────────────────────────────────────────────────────────────────────────┐ │
│ │ Instruction panel (blue left edge): the question / what to do                    │ │  ← top
│ └──────────────────────────────────────────────────────────────────────────────────┘ │
│ ┌────────── left card: the VISUAL ──────────┐ ┌──────── right card: the ANSWERS ────┐ │
│ │ list / board / plan / notice              │ │ options / note / boxes / sign      │ │  ← body
│ └───────────────────────────────────────────┘ └────────────────────────────────────┘ │
│ ┌──────────────────────────────────────────────────────────────────────────────────┐ │
│ │ ✓ / 💡  Feedback bar (green = right, yellow = not quite / here it is)            │ │  ← bottom
│ └──────────────────────────────────────────────────────────────────────────────────┘ │
│ (☰ jump menu, bottom-left)                                                            │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

Rules (team content standards):

- **Instruction panel on top.** Only the instruction text: no "Practice", "Every day" or "Round 1 of 3" chips (removed).
- **Containers.** Everything sits in white cards.
- **Visual on the left, answers on the right.**
- **No Next buttons.** Each screen moves on by itself after the feedback or narration ends.
- **120px side margin** at 1280 wide; content is centred.
- **No picture behind questions** anywhere in the segment (all cards are plain white). The only pictures are the opening scenes, the step pictures in 6.2, and the floor plans in 6.6.
- **Fit to screen:** if a screen is too tall, it scales itself down a little (`Fit` in `seg6.js`); it never scrolls.

### Header

| Element | Details |
|---|---|
| Back `‹` | returns to the stages screen |
| Progress dots | one dot per question in the stage; done = green, current = long navy bar |
| Stage title | stage name. **No stage icon** next to it (hidden) |
| Hint button | appears only after the first wrong try. Shows a small Swiftee with the word "Hint" |
| Pause | stops the timer and the voice; pop-up with "Resume" / "Back to the roadmap" |
| Listen (speaker) | replays the current line |
| Timer | half-ring that fills as time is used; last 30s amber; at 0 a "Time is up" pop-up with "Keep going": nothing restarts and no answer is lost |

### Feedback bar (bottom)

- Green with a tick: **"That's it!"** + the reason.
- Yellow with a bulb: **"Not quite"** (1st wrong) or **"Here it is"** (the answer is shown).
- Height: about 66px, text 16–19px. The stage always keeps this space free, so the bar never covers the question and the screen never jumps.
- The narrator **speaks** the feedback (voice only, no narrator on screen).

---

## 3. The narrator (Indian woman in a green blazer)

She is the same character in every segment. Voice: **Kokoro `hf_alpha`** (free, offline), speed 0.95.

### Where she appears

| When | Where on screen | What is shown |
|---|---|---|
| **Start of every stage** (opening scene) | **Left side, big, standing on the bottom edge of the screen**, cut at the upper thighs (the video ends there) | Video `assets/vid/narrator-outside.webm` (transparent, lip-synced, waves / points / open palm) |
| Inside the stages (questions, steps, explanations) | **Not on screen** | Only her **voice** + the **highlight** |
| Feedback (right / wrong) | **Not on screen** | Only her **voice**; the words are in the feedback bar |

### The highlight (inside stages)

While she speaks inside a stage, the screen goes slightly blurred and dark, and only the part she is talking about stays sharp with a soft blue ring (`Focus` + the `FOCUS` map in `seg6.js`, class `nar-focus`, `body.nar-talk`). If no part is named in `FOCUS`, the card that contains the words being read stays sharp.

There is **no caption bar** at the bottom inside stages.

### Files

| File | Use |
|---|---|
| `assets/vid/narrator-outside.webm` | opening scene (big) |
| `assets/vid/narrator-inside.webm` | old bottom-left presenter, now hidden |
| `assets/img/narrator-sheet.webp` (+ `narrator*.webp`) | sprite-sheet fallback (Safari) |
| `assets/vo/*.mp4` | every voice line (named by line id, e.g. `p6b.i1.right.mp4`) |

---

## 4. Opening scene (start of every stage)

```
┌─────────────────────────────────────────────────────────────┐
│ [‹]  Stage title                                  [❚❚] [🔊] │
│                       ┌──────────────────────────────────┐  │
│   ┌───────────┐       │                                  │  │
│   │ narrator  │       │      stage picture (white frame) │  │
│   │  (big,    │       │                                  │  │
│   │  speaking)│       └──────────────────────────────────┘  │
│   │           │         Her words, centred, navy, under     │
│   │           │         the picture (the word being said    │
└───┴───────────┴─────────is lightly highlighted)─────────────┘
```

Sequence:

1. Narrator on the left + picture on the right (smaller) + her words under the picture.
2. She speaks the opening line.
3. When she finishes: she slides away, the words fade, the picture **zooms to full width** (`zoom` sound).
4. Then the first question appears.

No "Watch and listen" label and no "Skip intro" link (both removed). The timer starts only after the opening.

Code: `INTROS` list + `introScene()` in `seg6.js`. A stage opened at a later part (jump menu) skips the opening.

| Stage | Picture | Opening line (id) |
|---|---|---|
| 6.1 The Room List | `room-ananya.jpg` (Ananya in Room 2 near the list) | `p1.narr6` |
| 6.2 How to Scan a List | `kw-bg.jpg` (room list on the notice board) | `p2.intro2` |
| 6.3 Scan 3 Lists | `bus_stand2.jpg` (bus stand) | `p3.intro` |
| 6.4 Note It Down | `ananya_phone.jpg` (Ananya with her phone) | `p4.intro` |
| 6.5 Check the Copy | `check_copy.jpg` (Ananya comparing the notice board with her phone) | `p5.narr2` |
| 6.6 Practice: Place Words | `office_directory.jpg` (corridor, lift, directory) | `p6b.intro` |

---

## 5. Swiftee (the bird mascot)

Animated webp files in `assets/swiftee/` (`swiftee_<mood>@1x.webp`), placed with `Swiftee.mount(el, mood)`.

| Where | Mood |
|---|---|
| **Stages screen (roadmap)**: sits on the dot of the selected stage; flies along the green line to a new stage when you pick it | `flapping` while flying, `blinking` when it lands |
| **Hint button** (header, after the first wrong try) | depends on the question: `reading`, `curious`, `thinking`, `learning`, `focussed`, `writing` |
| **Stage done / segment complete** pop-up | `celebrating` |
| Place-word pop (old 6.6 word cards) | `flapping` → `happy` |

Swiftee is **never** used as a break pop-up (those were removed) and never replaces the narrator.

---

## 6. Stages screen (roadmap)

- Left: "Segment 6 · Finding Information", "Your 6 stages", a vertical list of the six stages (number, dot, name, "Read · 4 ± 2 min"). The selected stage is a white card; "Up next" in green on the next stage to play.
- A green line runs from the title to the selected stage; Swiftee sits on its end.
- Right: the stage overview card: big title, one-line description, stat boxes (e.g. "2 questions", "4 min time limit"), the **Start** button (navy), and the stage icon in two dashed rings.
- Stage icons (3D, transparent PNG, no tile behind): `assets/icons/st6-door`, `st6-scan`, `st6-lists`, `st6-memo`, `st6-check`, `st6-plan` (.png).
- **No "x of 6 done" bar** (hidden).
- Locked look (when `LOCK_STAGES = true`): grey text, a small lock in the dot, "· Locked"; tapping only shakes the row.
- ☰ jump menu (bottom-left): jump to any part of any stage (locked stages are greyed when locking is on).

---

## 7. The six stages

### 6.1 The Room List (4 min)
- Opening scene → Q1: the **room list** fills the whole card (nine tall rows, equal gaps, radio circle on each). Tap the line where new students register (Room 12). The key word "register" glows on a wrong try.
- Q2: list on the left (read-only), three big answer cards on the right: next to / opposite / behind the Reception (place word underlined).

### 6.2 How to Scan a List (3 min)
- Teaching screen: room list left; right = step picture (`step1-key` … `step4-across.jpg`) above the four steps. Each step lights up and is acted out on the list (key word glows, a marker runs down the column, stops on Room 12, the line glows across).
- Check 1: tap the key word in "Your friend wants to find the library." (big word buttons in a white card).
- Check 2: find the Library line in the list (steps shown on the right).
- Check 3: why scanning works (answer cards with pictures `why-*.jpg`).

### 6.3 Scan 3 Lists (7 min)
- Bus timetable → every-day word (leaves/opens) with sentence preview → word card with the bus picture `every-day-bus.jpg` → hospital board → office directory.
- Lists sit in plain white cards (no place pictures behind any more).

### 6.4 Note It Down (8 min)
- Worked example: list left, note card right; "Room 7, Computer Lab, next to the stairs." builds part by part, then the three chips (same order / comma / full stop).
- Notes: Room 12 → bus route 34 → hospital Eye dept → paracetamol label. List/board left, lined note card right (textarea + **Check my copy**). Both cards fill the height; bigger table text.
- Copy checking marks each word (missing, extra, wrong); pasting is blocked.

### 6.5 Check the Copy (4.5 min, 3 rounds)
- Sort: pinned **notice** (paper, two red pins) + **class-group phone chat** (teal header, message bubbles) on the left; two drop boxes on the right: **Exact copy** (green) and **Has a mistake** (amber). Drag or tap-then-tap.
- Round 1 only: a hand drags a ghost message to a box, with the tip "Drag a message into a box" (stops on first touch; hidden while she speaks).
- Fix: tap the wrong word in the copy, type the right word in the reply box.

### 6.6 Practice: Place Words (5 min)
- Left (wide): **floor plan picture** (`plan-G.jpg` ground floor, `plan-F.jpg` first floor, top-down cartoon) with clear tap areas laid exactly over each room. Room names on small white labels; empty rooms show a pulsing blue "?"; found rooms turn yellow with a tick; tried rooms go grey with ✕. Floor switch above: "G Ground floor / 1 First floor".
- Right: navy **building board** sign (screws in the corners), the sentence with the place word in yellow, "Place 1 of 5" under it.
- Items: Cash Counter *between* Room 7 and Room 11 · Enquiry desk *opposite* the lift · canteen *at the end of* the corridor · Reception *on the ground floor* (plan opens on First; tap Ground) · Passport Office Help Desk *on the first floor, at the end of* the corridor.
- 1st wrong: the place word glows and a mini picture of it pops up. 2nd wrong: the right room glows with the reason.
- Between items 4 and 5: four **place-word cards** light up one by one (tiny drawn plans: middle room glows / arrow across the corridor / walker stops at the last room / bottom floor glows, person walks in).
- End card: corridor picture, "Next: Asking for Help".
- Room positions for each picture are measured in pixels in `PICS` (`seg6.js`). If a plan picture is replaced, these numbers must be measured again.

---

## 8. Interaction rules

| Rule | Detail |
|---|---|
| Wrong-try ladder | 1st wrong: why it is wrong + hint unlocks. 2nd wrong: the answer is shown ("Here it is") with the reason |
| Hint | only after the first wrong try; points at the key word / line / room |
| Drag | `dragify()`: drag or tap; the drop box is found by its outline; a missed drop always returns the item visibly |
| Timer | per stage (6.4 and 6.5 per note/round); at 0 a "Time is up" pop-up, then the learner carries on (no restart) |
| Sounds | `assets/sfx/`: tap, correct, wrong, reveal, pop, whoosh, zoom, pickup, drop, tick, timeup, celebrate |
| Progress | saved only through the platform (`SAA.saveState`); no browser storage |
| Completion | `SAA.complete()` when every stage is done |

---

## 9. Picture and asset list

| Folder | Files |
|---|---|
| `assets/img/` | `room-ananya.jpg`, `kw-bg.jpg`, `step1-key.jpg`, `step2-scan.jpg`, `step3-stop.jpg`, `step4-across.jpg`, `why-no-reading.jpg`, `why-one-room.jpg`, `why-short-list.jpg`, `bus_stand2.jpg`, `every-day-bus.jpg`, `hospital.jpg`, `office_directory.jpg`, `home_table.jpg`, `ananya_phone.jpg`, `check_copy.jpg`, `plan-G.jpg`, `plan-F.jpg`, narrator sprites, `ananya-*.png` |
| `assets/icons/` | `st6-*.png` (stage icons) + small UI icons |
| `assets/vid/` | `narrator-outside.webm`, `narrator-inside.webm` |
| `assets/vo/` | all narration (`.mp4`, Kokoro `hf_alpha`) |
| `assets/sfx/` | sound effects |
| `assets/swiftee/` | Swiftee animations |

Unused (safe to delete): `plan-G.svg`, `plan-F.svg`, old `st-*.svg` stage icons.

---

## 10. How to change things

- **A line of text/voice:** edit it in `js/lines.js`, then make a new `.mp4` with the same id in `assets/vo/` (Kokoro `hf_alpha`, speed 0.95). Use a new id if the old file can't be replaced.
- **An opening picture or line:** edit `INTROS` in `seg6.js`.
- **What stays sharp while she speaks:** add the line id to `FOCUS` in `seg6.js`.
- **A floor plan picture:** replace `plan-G.jpg` / `plan-F.jpg` and re-measure the room boxes in `PICS`.
- **Lock stages again:** `LOCK_STAGES = true`.
- After any change: bump `?v=` in `index.html`, then check at 1280 × 720 and 960 × 540.

---

## 11. Swift AI Academy platform fit (`swift-ai-academy-content-formats`)

Segment 6 is one **interactive HTML activity** (multi-file) inside a module ZIP. These are the platform rules it follows, and the points still to check before upload.

### How it is packaged

| Item | Value for Segment 6 |
|---|---|
| Kind / label in the course CSV | `html` / `Lab` (shows the Practice icon) |
| `file` | path to this folder's `index.html` inside the module ZIP (the entry page must be named `index.html`) |
| `completion` | **`activity_event`** (the lesson completes when the activity calls `SAA.complete()`) |
| `duration_minutes` | about 31 (sum of the six stage times: 4 + 3 + 7 + 8 + 4.5 + 5) |
| `lesson_description` | one line, ≤300 chars, e.g. "Help Ananya find Room 12: scan a room list, read three real lists, copy a line exactly, check copies and use place words on a floor plan." |
| Files | everything is inside the folder (fonts, pictures, videos, voice, sounds); all paths are relative; nothing loads from the internet |
| Graded quiz | none inside the page: all questions here are practice. A graded module quiz goes in the quiz sheet, not in this HTML |

### Messaging contract (`js/saa-bridge.js`)

| Call | Where it is used |
|---|---|
| `saa-bridge.js` | loaded once in `index.html`, before the other scripts |
| `SAA.saveState({ done: [...] })` | every time a stage is finished (which stages are done) |
| `SAA.onContext(...)` | on load: restores the done stages from `ctx.state.done` (resume) |
| `SAA.complete()` | once, when **all six stages** are done |
| `SAA.respond(...)` / `SAA.score(...)` | not used (no answers are kept for later activities; no practice score is sent) |

Rules that are met:

- **No browser storage:** progress lives in memory and goes to the platform with `saveState` (no localStorage, sessionStorage, IndexedDB or cookies).
- **No server calls:** no API calls or fetches to a server, and no links out of the activity.
- **Narration plays by itself:** the player's frame allows `autoplay`.
- **Sizes:** designed at 1280×720 and checked at 1440, 1280 and 960 wide. The screen scales itself to fit instead of scrolling.

### To check before upload

- **Own header:** the platform asks for no own header, menu, exit or Next button. Segment 6 has its own stage header (back to the stages screen, pause, listen, timer), its own stages screen and a jump menu. The back button and the stages screen act as an in-activity hub, so confirm with engineering that this is acceptable. If it isn't, the stages would need to run one after another with no back button.
- **Jump menu and `?review`:** they are for review only. Hide the ☰ jump menu (and keep `LOCK_STAGES` decided) before the learner build.
- **Width with the outline open:** also test at about 1060–1100 px wide (the player's course outline takes 340 px) and on a 1366×768 laptop.
- **Fit vs. reflow:** the platform says "reflow; don't cut or zoom". Segment 6 scales a screen down slightly when it is too tall (as low as 0.62 in code; seen about 0.84–0.92 at 1280×720). Check this is acceptable, or reflow those screens (6.1 Q1 and the 6.4 Room 12 note).
- **Remove unused files** from the ZIP: `plan-G.svg`, `plan-F.svg`, old `st-*.svg` icons, `narrator-inside.webm` if the presenter stays off. The import shows warnings for ZIP files no row uses.
- **Single vs. multi-file:** this is a multi-file activity, so it is served unencrypted behind an expiring link, in an iframe with `allow-same-origin`. That is expected.
