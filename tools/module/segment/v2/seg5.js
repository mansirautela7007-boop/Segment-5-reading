/* =========================================================
   v2/seg5.js — THE DUPLICATE, built to the Segment 6 design guide (DESIGN.md):
     · an opening scene at the start of every stage (narrator big on the left, the stage's
       picture on the right, her words under it; then the picture zooms to the whole stage)
     · inside a stage the narrator is only a voice: the screen blurs and darkens a little,
       the part she reads stays sharp with a soft blue ring; no caption bar
     · wrong tries: 1st "Not quite" + why, and the Hint (with Swiftee) opens; 2nd "Here it is"
     · Swiftee on the roadmap, on the Hint button, and in the stage-done / segment-complete pop-ups
     · Pause offers "Back to the roadmap"; at 0 the timer shows "Time is up" and the stage restarts
   The original (../seg5.js) is unchanged; the switch in the bottom-left corner moves between them.
   ---------------------------------------------------------
   seg5.js — Segment 5 content: "Reading Signs — The Wrong Room"
   Source: Level 1 Module 1 sheet, "Segment 5 (new)".
   Section C, Beat 1 · LOs: Reading P1 + T1.

   Only the content inside the segment changes. The roadmap, the
   stop card, the notch, the timer and the screen changes are the
   template's, with the rules from STYLING-CHANGES.md:
     · one arc over the timer that fills as time is used
       (amber in the last 30 s, red when time is up);
       the clock runs only on practice screens, and is faded while
       the learner is only watching or listening
     · progress dots to the right of the back button, only where the
       learner does something (Reading card: 3, Sign gallery: 2)
     · two plain facts on the stop card ("3 questions · 12 min time limit")

   Stop 1 · Meet the scenario — Ananya misreads a sign and reaches the wrong room
   Stop 2 · Your turn         — have you ever gone to the wrong place? reflect
   Stop 3 · Reading card      — "What Signs Tell Us", glossary, 3 questions
   Stop 4 · Sign gallery      — 10 flip cards, then match signs to names
   ========================================================= */
(function(){
  "use strict";

  const A = "assets/seg5/";
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const nWords = s => (String(s).match(/\S+/g) || []).length;

  /* ---------- line icons (same stroke style as the template's icons) ---------- */
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    speaker: svg('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    check:   svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    arrow:   svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    replay:  svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>'),
    book:    svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>'),
    info:    svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>'),
    mic:     svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
    stop:    svg('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none"/>'),
    x:       svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  };
  const ICON_PLAY = `<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>`;
  const ICON_PAUSE = `<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/></svg>`;

  /* ---------- the signs, drawn as flat plates (64 × 64) ---------- */
  const W = "#fff";
  const plate = (bg, inner) => `<rect x="2" y="2" width="60" height="60" rx="11" fill="${bg}"/>${inner}`;
  const runner = (dx = 0, c = W) => `<g transform="translate(${dx} 0)" stroke="${c}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="35" cy="14" r="4.4" fill="${c}" stroke="none"/><path d="M32 21l-5 12 8 6-2 11M27 33l-8 9M30 25l8 4 5-4M30 25l-8 2-4 6"/></g>`;
  const walker = (x, y, s = 1, c = W) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="0" cy="-20" r="4.2" fill="${c}" stroke="none"/><path d="M0-13v13l-6 12M0 0l6 12M0-10l-7 7M0-10l7 6"/></g>`;
  const SIGN_ART = {
    exit:      plate("#14874b", `${runner(-6)}<path d="M50 12v40" stroke="${W}" stroke-width="4.5" stroke-linecap="round"/><path d="M41 50h6" stroke="${W}" stroke-width="4" stroke-linecap="round"/>`),
    entry:     plate("#1f5fbf", `<rect x="34" y="12" width="18" height="40" rx="2" fill="none" stroke="${W}" stroke-width="4"/><path d="M10 32h22M24 23.5l8.5 8.5-8.5 8.5" fill="none" stroke="${W}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`),
    noentry:   `<circle cx="32" cy="32" r="29" fill="#d92d2d"/><rect x="13" y="26.5" width="38" height="11" rx="2.5" fill="${W}"/>`,
    wetfloor:  `<path d="M32 4.5 61 57H3z" fill="#f6c515" stroke="#1b1b1b" stroke-width="3.4" stroke-linejoin="round"/><g stroke="#1b1b1b" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="28" cy="23" r="3.6" fill="#1b1b1b" stroke="none"/><path d="M29 28l4 10 8 3M33 38l-9 7M30 31l-8-1M30 31l7-5"/><path d="M14 51c4-3 8 3 12 0s8 3 12 0 8 3 12 0"/></g>`,
    reception: plate("#0f6e6e", `<path d="M15 41a17 17 0 0 1 34 0z" fill="${W}"/><rect x="11" y="43" width="42" height="5" rx="2" fill="${W}"/><circle cx="32" cy="21.5" r="3" fill="${W}"/>`),
    silence:   plate("#2563a8", `<path d="M20 53v-8c-5-3-8-8-8-15 0-10 8-18 19-18 10 0 17 7 17 16l4 7-4 1v4c0 3-2 4-5 4h-3v9z" fill="${W}"/><circle cx="38" cy="25" r="2.2" fill="#2563a8"/><rect x="47.5" y="25" width="6" height="22" rx="3" fill="${W}" stroke="#2563a8" stroke-width="2.4"/>`),
    noparking: `<circle cx="32" cy="32" r="27" fill="${W}" stroke="#d92d2d" stroke-width="6.5"/><text x="32" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="32" fill="#1f5fbf">P</text><path d="M14 14l36 36" stroke="#d92d2d" stroke-width="6.5"/>`,
    firstaid:  plate("#14874b", `<rect x="25" y="12" width="14" height="40" rx="2.5" fill="${W}"/><rect x="12" y="25" width="40" height="14" rx="2.5" fill="${W}"/>`),
    fireexit:  plate("#d62f2f", `${runner(2)}<path d="M15 52c-5 0-7-4-6-8 1-3 3-4 3-8 3 2 4 4 4 6 1-2 2-3 2-5 3 3 4 6 3 9-1 4-3 6-6 6z" fill="${W}"/>`),
    queue:     plate("#1f5fbf", [12, 27, 42].map((x, i) => `<circle cx="${x + 5}" cy="${20 + i}" r="${4.6 - i * .4}" fill="${W}"/><rect x="${x}" y="${27 + i}" width="10" height="${22 - i * 1.5}" rx="4.5" fill="${W}"/>`).join("") + `<path d="M8 55h48" stroke="${W}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 5"/>`),
    uturn:     plate("#1f5fbf", `<path d="M41 50V27a9 9 0 0 0-18 0v11" fill="none" stroke="${W}" stroke-width="6.5" stroke-linecap="round"/><path d="M13.5 35h19L23 49z" fill="${W}"/>`),
    zebra:     plate("#1f5fbf", `${[0, 1, 2, 3, 4].map(i => `<rect x="${9 + i * 10}" y="45" width="6" height="11" rx="1" fill="${W}"/>`).join("")}${walker(32, 37, .95)}`),
  };
  const signSVG = (k, label = "") => `<svg class="s5-sign" viewBox="0 0 64 64" role="img" aria-label="${esc(label)}">${SIGN_ART[k] || ""}</svg>`;

  /* ---------- voices (browser text-to-speech) ---------- */
  const TTS = window.speechSynthesis;
  let voices = [];
  const loadVoices = () => { try { voices = TTS.getVoices() || []; } catch(e){ voices = []; } };
  if (TTS){ loadVoices(); TTS.onvoiceschanged = loadVoices; }
  const pickVoice = female => {
    const en = voices.filter(v => /^en[-_]/i.test(v.lang));
    const fem = /female|zira|heera|veena|susan|samantha|serena|aria|jenny|neerja|libby|sonia|kalpana/i, mal = /male|ravi|david|daniel|guy|ryan|prabhat|george|mark|hemant/i;
    for (const l of ["en-IN", "en-GB", "en-US"]){
      const inLang = en.filter(v => v.lang.replace("_", "-") === l);
      const g = inLang.find(v => (female ? fem : mal).test(v.name) && !(female ? /\bmale/i : /female/i).test(v.name));
      if (g) return g;
      if (inLang[0]) return inLang[0];
    }
    return en[0] || null;
  };
  let sayToken = 0, voAudio = null;
  // recorded voice-overs (assets/seg5/vo, listed in vo/manifest.js): "narr|text" -> file
  const VO = window.SEG5_VO || {};
  const voFile = (text, who) => VO[((who && who.v) || "narr") + "|" + text];
  const stopVO = () => { if (voAudio){ try { voAudio.pause(); } catch(e){} voAudio = null; } };
  // resolves true when the line was spoken to the end, false if it was cut off
  function say(text, who){
    const tok = ++sayToken;
    stopVO();
    const file = voFile(text, who);
    if (file){
      try { TTS && TTS.cancel(); } catch(e){}
      const a = new Audio(A + "vo/" + file); voAudio = a;
      return new Promise(res => {
        a.onended = () => res(tok === sayToken);
        a.onerror = () => res(tok === sayToken ? ttsSay(text, who, tok) : false);
        a.play().catch(() => res(tok === sayToken ? ttsSay(text, who, tok) : false));   // blocked or missing: the browser voice reads it
      });
    }
    return ttsSay(text, who, tok);
  }
  function ttsSay(text, who, tok){
    if (!TTS) return Promise.resolve(true);
    try { TTS.cancel(); } catch(e){}
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(!who || who.f !== false); if (v){ u.voice = v; u.lang = v.lang; } else u.lang = "en-IN";
    u.rate = .92; u.pitch = (who && who.pitch) || 1;
    return new Promise(res => {
      u.onend = u.onerror = () => res(tok === sayToken);
      try { TTS.speak(u); } catch(e){ res(tok === sayToken); }
      setTimeout(() => res(tok === sayToken), 1800 + nWords(text) * 420);   // no voice on this device: carry on
    });
  }
  const hush = () => { sayToken++; if (typeof autoTok === "number") autoTok++; if (typeof narTok === "number") endNarr(); filmTok++; readTok++; stopVO(); try { TTS && TTS.cancel(); } catch(e){} document.querySelectorAll(".s5-play.on, .s5-listen.on").forEach(b => b.classList.remove("on")); };

  const NARR = { name: "Narrator", f: true, pitch: 1, v: "narr" };
  const ANANYA = { name: "Ananya", f: true, pitch: 1.15, v: "ananya" };
  const STAFF = { name: "Staff member", f: false, pitch: .9, v: "staff" };
  const sfx = name => { try { window.GameSFX && window.GameSFX.play(name); } catch(e){} };

  /* =========================================================
     CONTENT (from the sheet)
     ========================================================= */
  // Part 1 · Meet the scenario (rows 1.1–1.3). The video is played as a moving storyboard of the seven scene pictures.
  const SCENES = [
    // focus / zoom: where the camera rests on this picture (the intro moves in to it; 1 = whole picture)
    { img: "s1", focus: { x: 0.60, y: 0.55 }, zoom: 1.35, lines: [[NARR, "After registration, Ananya has a short break. She decides to visit the canteen."]] },
    // character lines: [who, text, bubble { l: left %, t: top %, w: width %, tail: tail position along the bubble % }]
    { img: "s2", lines: [[ANANYA, "Excuse me, where is the canteen?", { l: 2, t: 3, w: 25, tail: 78 }], [STAFF, "The canteen is next to the library, opposite the staff room.", { l: 61, t: 3, w: 35, tail: 10 }]] },
    { img: "s3", lines: [[NARR, "Ananya walks along the corridor, reading the signs as she goes."]], hold: 1800 },
    { img: "s4", lines: [[NARR, "She looks for the staff room to find the canteen opposite it."]], hold: 1800 },
    { img: "s5", lines: [[ANANYA, "The canteen should be opposite the staff room.", { l: 24, t: 4, w: 31, tail: 92 }]] },
    { img: "s6", lines: [[ANANYA, "Oh! This isn't the canteen.", { l: 49, t: 5, w: 28, tail: 8 }], [NARR, "Ananya was looking for the canteen, but she has misread the sign and reached the wrong room."]] },
    { img: "s7", lines: [], hold: 3000 },
  ];

  // Part 2 · Your turn (rows 2.1–2.3)
  const XP = [
    { key: "room", label: "Wrong Room", img: "r1" },
    { key: "address", label: "Wrong Address", img: "r2" },
    { key: "bus", label: "Wrong Bus", img: "r3" },
    { key: "never", label: "Never Happened to Me", img: "r4" },
  ];
  const TURN = {
    ask: "Has something like this ever happened to you? Have you ever entered the wrong room, reached the wrong address?",
    askFb: "Sometimes, a small misunderstanding can take us to the wrong place.",
    reflect: "Think about what happened. What caused the confusion?",
    reflectFb: "Reading signs and instructions carefully can help us avoid such mistakes.",
    bridge: "Ananya's experience shows how easily similar signs can be confused. Signs are everywhere, and understanding them can help us find the right place. Let's read about how signs work and why it is important to read them carefully.",
  };

  // Part 3 · Reading card (rows 3.1–3.7)
  const READ = {
    intro: "Signs help us find places, follow rules and stay safe. Read the passage to learn how signs share information and how we can avoid confusing them.",
    title: "What Signs Tell Us",
    paras: [
      "A sign is something that gives us information without using a full sentence. We see signs on roads, in schools, colleges, offices, hospitals and other public places. Signs help us find places, follow rules and stay safe. Many signs use short words, pictures, colours or symbols to share a message quickly.",
      "A road sign usually uses a symbol instead of a long sentence. A red Stop sign tells drivers to stop. A Give Way sign tells drivers to let other vehicles go first. A U-turn sign shows where drivers can turn around. A zebra crossing shows where people can cross the road. Traffic lights also use colours to give signals to drivers and people walking.",
      "Inside buildings, signs help people find their way. A Reception sign shows where people can ask for information. An Exit sign shows the way out. A No Entry sign tells people not to enter a place. A Wet Floor sign warns people to walk carefully because the floor may be slippery. A Silence sign asks people to remain quiet.",
      "Signs are useful because we can read them quickly. However, signs can sometimes look alike, especially if they are handwritten. For example, Staff Room and Store Room may look similar if someone reads them too quickly. The words Push and Pull may also be confused. A small mistake can take a person to the wrong place or cause an accident.",
      "When reading a sign, look at every letter, number and symbol. Do not guess its meaning by looking at only one part. If a sign is unclear, ask someone for help. Reading a sign carefully, and checking it twice if you are not sure, helps you go to the right place the first time.",
    ],
    // glossary: word, meaning, how it appears in the passage (first match is marked)
    gloss: [
      ["Sign", "A word, picture or object that gives information.", /\bsign\b/i],
      ["Symbol", "A picture or mark that represents something.", /\bsymbols?\b/i],
      ["Signal", "Something that gives a message or instruction.", /\bsignals?\b/i],
      ["Traffic", "Vehicles moving on a road.", /\btraffic\b/i],
      ["Give Way", "Let other vehicles go first.", /\bgive way\b/i],
      ["U-turn", "A turn that takes you in the opposite direction.", /\bu-turn\b/i],
      ["Zebra Crossing", "A marked place where people can cross a road.", /\bzebra crossing\b/i],
      ["Reception", "A place where visitors can get information or help.", /\breception\b/i],
      ["Handwritten", "Written by hand rather than printed.", /\bhandwritten\b/i],
    ],
    qs: [
      { type: "one", ask: "What does a road sign usually use instead of a full sentence?",
        options: ["A symbol", "A long paragraph", "A story"], ok: [0],
        right: "That's right! Road signs often use symbols to share information quickly.",
        wrong: "Read the part about road signs again." },
      { type: "two", ask: "Select two signs you might see inside a building.", ost: "Select two signs found inside buildings.",
        options: [["reception", "Reception"], ["exit", "Exit"], ["uturn", "U-turn"], ["zebra", "Zebra Crossing"]], ok: [0, 1],
        right: "Correct! Reception and Exit signs help people find their way inside buildings.",
        wrong: "Look for signs that help people inside a building rather than on a road." },
      { type: "one", ask: "Why can signs sometimes be confused?", img: "s7",
        options: ["They may look alike.", "They always have long sentences.", "They are always written clearly."], ok: [0],
        right: "Exactly! Similar signs can be confusing, especially when they are handwritten.",
        wrong: "Think about what happens when two signs look similar." },
    ],
    bridge: "Now you know how signs help us and why reading them carefully is important. Let's explore some signs you may come across in your everyday life.",
  };

  // Part 4 · Sign gallery and matching game (rows 4.1–4.4)
  const SIGNS = [
    ["exit", "Exit", "Way out."],
    ["entry", "Entry", "Way in."],
    ["noentry", "No Entry", "Do not enter."],
    ["wetfloor", "Wet Floor", "Walk carefully; the floor is wet."],
    ["reception", "Reception", "Ask for information here."],
    ["silence", "Silence", "Keep quiet."],
    ["noparking", "No Parking", "Do not park here."],
    ["firstaid", "First Aid", "Basic medical help is available here."],
    ["fireexit", "Fire Exit", "Use this exit during a fire emergency."],
    ["queue", "Queue Here", "Stand in line here."],
  ];
  const GALLERY = {
    intro: "Signs help us understand what to do and where to go. Tap each sign to learn its meaning.",
    match: "Match each sign with its correct name.",
    right: "That's a match!",
    wrong: "Look at the sign again and try another word.",
    done: "Great work! You matched all ten signs.",
    bridge: "Remember the directions given to Ananya? The canteen is next to the library, opposite the staff room. Signs help us identify places, while words like ‘next to’ and ‘opposite’ help us understand where those places are. Let's learn more about these words.",
  };

  // v2: the answer shown after a second wrong try (DESIGN.md §8), the paragraph the Hint points at, and Swiftee's mood on the Hint
  [["Here it is. A road sign usually uses a symbol to share information quickly.", 1, "reading"],
   ["Here it is. Reception and Exit signs help people find their way inside buildings.", 2, "curious"],
   ["Here it is. Signs can be confused when they look alike, especially when they are handwritten.", 3, "thinking"]]
    .forEach(([reveal, para, mood], i) => Object.assign(READ.qs[i], { reveal, para, mood }));

  /* =========================================================
     TASKS — added to the template's task list
     ========================================================= */
  Object.assign(STASKS, {
    s5story: { s5: "story", kind: "s5story", label: "Meet the scenario", minSec: 0, maxSec: 0, custom: true, points: [],
      meta: { kind: "Watch", time: "7 scenes" },
      blurb: "Ananya is looking for the canteen. Watch what happens when she reads a sign too quickly.",
      stats: [["7", "scenes"], ["8 min", "time limit"]] },
    s5turn: { s5: "turn", kind: "s5turn", label: "Your turn", minSec: 0, maxSec: 0, custom: true, points: [],
      meta: { kind: "Reflect", time: "2 questions" },
      blurb: "Have you ever gone to the wrong place by mistake? Think about what caused it.",
      stats: [["2", "questions"], ["8 min", "time limit"]] },
    s5read: { s5: "read", kind: "s5read", label: "Reading card", minSec: 0, maxSec: 0, custom: true, points: [],
      meta: { kind: "Read", time: "3 questions" },
      blurb: "Read “What Signs Tell Us”, then answer three questions about it.",
      stats: [["3", "questions"], ["12 min", "time limit"]] },
    s5signs: { s5: "signs", kind: "s5signs", label: "Sign gallery", minSec: 0, maxSec: 0, custom: true, points: [],
      meta: { kind: "Explore & match", time: "10 signs" },
      blurb: "Learn ten everyday signs, then match each sign with its name.",
      stats: [["10", "signs"], ["12 min", "time limit"]] },
  });
  Object.assign(S_COLORS, { s5story: "#ffb547", s5turn: "#3cc8e0", s5read: "#8b9bff", s5signs: "#3ee08f" });
  Object.assign(LV_LIMIT, { s5story: 480, s5turn: 480, s5read: 720, s5signs: 720 });
  const ORDER = ["s5story", "s5turn", "s5read", "s5signs"];
  const nextOf = k => ORDER[ORDER.indexOf(k) + 1];

  /* ---------- state ---------- */
  const fresh = {
    story: () => ({ scene: 0, line: 0, playing: false, ended: false, phase: "intro" }),   // phase: intro → transition → story
    turn: () => ({ step: "ask", pick: null, note: "", audio: null, opened: false }),
    read: () => ({ step: "intro", q: 0, sel: [], solved: [], tries: [], wrongShown: false, revealed: [], opened: false }),
    signs: () => ({ step: "gallery", seen: new Set(), matched: new Set(), wrong: 0, tile: null, tileWrong: {}, opened: false }),
  };
  const ST = { story: fresh.story(), turn: fresh.turn(), read: fresh.read(), signs: fresh.signs() };
  let intro = null;   // the opening scene (NarratorIntro) while it is on
  const cur = () => { const t = STASKS[sCurrent]; return t && t.s5 ? t.s5 : null; };

  // the clock runs only on practice screens; on watch / listen screens it waits (and the timer is faded)
  function observing(){
    if (intro && intro.state !== "story") return true;   // the opening scene: the clock starts after it
    const k = cur();
    if (k === "story") return true;
    if (k === "turn") return ST.turn.step === "bridge";
    if (k === "read") return ["intro", "bridge"].includes(ST.read.step);
    if (k === "signs") return ST.signs.step === "bridge";
    return false;
  }

  /* =========================================================
     TIMER — one arc that fills as the stop's time is used
     ========================================================= */
  function lvArcOne(){
    const svgEl = $("lvArc"); if (!svgEl || svgEl.dataset.one) return;
    const d = `M${-LV_R} 0 A${LV_R} ${LV_R} 0 0 1 ${LV_R} 0`;
    svgEl.innerHTML = `<path class="lv-track" d="${d}" pathLength="1"/><path class="lv-fill" d="${d}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`;
    svgEl.dataset.one = "1";
  }
  const _lvRender = lvRender;
  lvRender = function(){
    const t = STASKS[sCurrent];
    if (!t || !t.s5){ const s = $("lvArc"); if (s && s.dataset.one){ delete s.dataset.one; lvBuild(); } return _lvRender.apply(this, arguments); }
    const el = $("lvTimer"); if (!el) return;
    lvArcOne();
    const lim = lvLimit(), used = lvUsed[sCurrent] || 0, left = lim - used;
    const fill = $("lvArc").querySelector(".lv-fill");
    const f = Math.max(0, Math.min(1, used / lim));
    if (fill){ fill.style.strokeDashoffset = String(1 - f); fill.style.visibility = f < .004 ? "hidden" : ""; }
    el.classList.toggle("warn", left <= LV_WARN && left > 0);
    el.classList.toggle("over", left <= 0);
    el.classList.toggle("paused", observing());
    if (left <= 0 && !observing() && !view().hidden && !ST.timeUp) setTimeout(timeUp, 0);
    el.style.setProperty("--left", Math.max(0, Math.min(1, left / LV_WARN)));
    $("lvLeft").textContent = left > 0 ? fmtTime(Math.ceil(left)) : "+" + fmtTime(-left);
    $("lvSub").textContent = left > 0 ? "left" : "over";
    el.title = observing() ? "The clock waits while you watch and listen" : (left > 0 ? `${fmtTime(Math.ceil(left))} left for this stop` : "Time is up");
    renderDots();
  };
  const _lvTick = lvTick;
  lvTick = function(){
    const t = STASKS[sCurrent];
    if (t && t.s5 && observing()){ lvLast = performance.now(); return lvRender(); }
    return _lvTick.apply(this, arguments);
  };

  /* =========================================================
     PROGRESS DOTS — right of the back button, only where the learner acts
     ========================================================= */
  const dotsEl = document.createElement("div");
  dotsEl.className = "s2-dots"; dotsEl.hidden = true; dotsEl.setAttribute("role", "img");
  document.body.appendChild(dotsEl);
  function dotsState(){
    const k = cur();
    if (k === "read"){
      const s = ST.read, n = READ.qs.length, inQ = s.step === "q", all = ["done", "bridge"].includes(s.step);
      return Array.from({ length: n }, (_, i) => all || s.solved[i] ? "ok" : inQ && i === s.q ? "cur" : "");
    }
    if (k === "signs"){
      const s = ST.signs, all = s.step === "bridge";
      return [all || s.step === "match" ? "ok" : "cur", all || s.matched.size >= SIGNS.length ? "ok" : s.step === "match" ? "cur" : ""];
    }
    if (k === "turn"){
      const st = ST.turn.step; if (!ST.turn.opened) return null;
      return [st === "ask" ? "cur" : "ok", st === "reflect" ? "cur" : st === "bridge" ? "ok" : ""];
    }
    return null;   // Meet the scenario (watch only) and Your turn: no dots
  }
  function renderDots(){
    const st = !$("speakView").hidden && dotsState();
    if (!st){ dotsEl.hidden = true; return; }
    const b = $("backBtn").getBoundingClientRect();
    dotsEl.style.left = Math.round(b.right + 14) + "px";
    dotsEl.style.top = Math.round(b.top + b.height / 2) + "px";
    const html = st.map(c => `<i class="${c}"></i>`).join("");
    if (dotsEl.innerHTML !== html) dotsEl.innerHTML = html;
    const done = st.filter(c => c === "ok").length;
    dotsEl.setAttribute("aria-label", `${done} of ${st.length} done`);
    dotsEl.hidden = false;
  }
  addEventListener("resize", () => requestAnimationFrame(renderDots));

  /* ---------- template hooks ---------- */
  const _taskMeta = taskMeta, _taskBlurb = taskBlurb;
  taskMeta = function(t){ return t && t.s5 ? Object.assign({ skill: "Reading" }, t.meta) : _taskMeta(t); };
  taskBlurb = function(t){ return t && t.s5 ? t.blurb : _taskBlurb(t); };

  /* ---------- roadmap (reference: segment-6): a stop opens once the one before it is done ---------- */
  const MINS = { s5story: "8", s5turn: "8", s5read: "12", s5signs: "12" };
  const unlocked = k => { const i = ORDER.indexOf(k); return i <= 0 || !!RESULTS["s:" + ORDER[i - 1]]; };
  const upNextKey = () => ORDER.find(k => !RESULTS["s:" + k]);
  const LOCK = svg('<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>');
  const _overview = renderOverview;
  renderOverview = function(k){
    _overview(k);
    const t = STASKS[k], box = $("overview"); if (!t || !t.s5 || !box) return;
    const st = box.querySelector(".ov-stats");
    if (st) st.innerHTML = t.stats.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("");
    // the stop's name, big, above what you will do
    const body = box.querySelector(".ov-body"); if (body) body.insertAdjacentHTML("afterbegin", `<h2 class="ov-title">${esc(taskName(t))}</h2>`);
    if (!unlocked(k)){
      const prev = STASKS[ORDER[ORDER.indexOf(k) - 1]];
      const foot = box.querySelector(".ov-foot"); if (foot) foot.innerHTML = `<p class="ov-lock">${LOCK}<span>Finish <b>${esc(taskName(prev))}</b> to open this stage.</span></p>`;
      box.classList.add("is-locked");
    } else box.classList.remove("is-locked");
  };
  // each stop on the line: what kind, how long, Up next / Locked / Done
  function decorateRoadmap(){
    const nx = upNextKey();
    document.querySelectorAll("#rmSteps .rm-step").forEach(li => {
      const b = li.querySelector("[data-pick]"), k = b && b.dataset.pick, t = STASKS[k]; if (!t || !t.s5) return;
      const lock = !unlocked(k), done = !!RESULTS["s:" + k];
      li.classList.toggle("locked", lock);
      const txt = li.querySelector(".rm-txt"); if (!txt) return;
      txt.querySelectorAll(".rm-meta, .rm-sub, small").forEach(x => x.remove());
      txt.insertAdjacentHTML("beforeend", `<small class="rm-meta">${esc(t.meta.kind)} · ${MINS[k]} ± 2 min · ${done ? `<em class="ok">Done</em>` : k === nx ? `<em class="nx">Up next</em>` : lock ? "Locked" : "Open"}</small>`);
    });
    // (no "x of 4 done" bar: DESIGN.md §6)
  }
  window.__s5canOpen = k => !STASKS[k] || !STASKS[k].s5 || unlocked(k);
  const _rseg = renderSegment;
  renderSegment = function(){ const r = _rseg.apply(this, arguments); try { decorateRoadmap(); } catch (e) {} return r; };

  const view = () => $("speakView");
  const box = () => $("sPromptBox");
  const setNoRec = on => view().classList.toggle("s2-norec", !!on);

  const _prompt = renderSPrompt;
  renderSPrompt = function(){
    const t = STASKS[sCurrent];
    view().classList.toggle("s5-on", !!(t && t.s5));
    if (!t || !t.s5){ setNoRec(false); cancelIntro(); hush(); placeStage(); return _prompt.apply(this, arguments); }
    setNoRec(true);
    $("sRubricInfo").innerHTML = "";
    draw();
    $("manualText").value = ""; $("manualSecs").value = "";
    $("sTitle").textContent = "Segment 5";
    if (typeof lvRender === "function"){ lvLast = performance.now(); lvRender(); }
  };
  /* the stage keeps a 120 px margin from the screen's left, right and bottom edges (less on small
     screens). The template's panels shift fixed boxes a little, so the real position is measured and corrected. */
  const stageMargin = () => Math.round(Math.min(120, Math.max(16, (innerWidth - 900) / 2.5 + 24)));
  function placeStage(){
    const pb = box(), tt = $("sTitle"); if (!pb) return;
    const clear = el => ["left", "right", "top", "bottom"].forEach(p => el.style.removeProperty(p));
    clear(pb); if (tt) clear(tt);
    view().classList.toggle("s5-story", cur() === "story");
    document.body.classList.toggle("s5-story-on", cur() === "story" && !view().hidden);   // hides the notch
    if (!cur() || view().hidden || innerWidth <= 900){ placeHead(); return; }
    const m = stageMargin();
    document.documentElement.style.setProperty("--s5mx", m + "px");
    const fix = (el, want) => {
      const r = el.getBoundingClientRect(), c = getComputedStyle(el);
      const off = { left: r.left - parseFloat(c.left), top: r.top - parseFloat(c.top), right: (innerWidth - r.right) - parseFloat(c.right), bottom: (innerHeight - r.bottom) - parseFloat(c.bottom) };
      Object.entries(want).forEach(([p, v]) => { el.style[p] = (v - (off[p] || 0)) + "px"; });
    };
    fix(pb, { left: m, right: m, top: m, bottom: m });   // 120 px on every side (no page title above)
    if (tt) fix(tt, { left: m, top: 96 });
    view().style.setProperty("--s5avail", pb.clientHeight + "px");   // the story film sizes itself to this
    fitStage(); placeHead();
  }
  // content taller than the space inside the margins shrinks to fit (never below 60%); on phones it scrolls instead
  function fitStage(){
    const pb = box(), st = pb && pb.firstElementChild;
    if (!st || !st.classList.contains("s5-stage")) return;
    st.style.zoom = "";
    if (st.classList.contains("fill") || innerWidth <= 900) return;
    const avail = pb.clientHeight, need = st.scrollHeight;
    if (avail && need > avail + 1) st.style.zoom = Math.max(.6, (avail - 2) / need).toFixed(3);
  }
  let stageRO = null;
  function watchStage(){
    const st = box() && box().firstElementChild; if (!st || !window.ResizeObserver) return;
    if (stageRO) stageRO.disconnect();
    let busy = false;
    stageRO = new ResizeObserver(() => { if (busy) return; busy = true; requestAnimationFrame(() => { fitStage(); busy = false; }); });
    [...st.children].forEach(c => stageRO.observe(c));   // the boxes, not the stage (whose size the zoom changes)
  }
  addEventListener("resize", () => requestAnimationFrame(placeStage));
  // every new screen (also the ones drawn inside a stop): fit it, and re-fit when its boxes change size
  new MutationObserver(() => {
    if (!cur()) return;
    watchStage(); fitStage();
    document.querySelectorAll("#sPromptBox img").forEach(im => { if (!im.complete) im.addEventListener("load", fitStage, { once: true }); });
  }).observe(box(), { childList: true });
  view().addEventListener("animationend", e => { if (e.target === view() || e.target.classList.contains("pane")) placeStage(); });
  function draw(){
    const k = cur(); if (!k) return;
    watchTok++;   // a new stop cancels any automatic move of the screen before
    hideFb(); endNarr(); clearHint(); if (k !== "story") cancelIntro();
    ({ story: drawStory, turn: drawTurn, read: drawRead, signs: drawSigns })[k]();
    requestAnimationFrame(placeStage); setTimeout(placeStage, 700);
    queueMicrotask(() => { lvRender(); const pb = document.querySelector("#speakView .pane-body"); if (pb) pb.scrollTop = 0; });
  }
  // page title: "Segment 5" (the stop's name already shows in the notch above)
  const _rco = renderCutout; renderCutout = function(){ _rco.apply(this, arguments); if (cur()) $("sTitle").textContent = "Segment 5"; };

  // opening a stop that is already finished starts it again; re-opening the open stop redraws it
  const _open = openTask;
  openTask = function(k){
    const t = STASKS[k];
    if (t && t.s5 && !unlocked(k) && !window.__noCover && !window.__devJump) return;
    if (t && t.s5){
      if (ST[t.s5].completed) ST[t.s5] = fresh[t.s5]();   // finished and moved on: play it again from the start
      if (k === sCurrent && !recState.on){ _open.apply(this, arguments); renderSPrompt(); return; }
    }
    return _open.apply(this, arguments);
  };
  // leaving a stop stops every voice
  $("backBtn").addEventListener("click", () => { cancelIntro(); clearHint(); hush(); }, true);
  // a stage is done: the pop-up with Swiftee celebrating, then the next stage opens by itself (no Next button)
  const goNext = k => {
    hush(); const t = STASKS[k]; if (t && t.s5) ST[t.s5].completed = true;
    const n = nextOf(k); if (!n) return segmentDone();
    celebrate("Stage complete!", `Next: ${taskName(STASKS[n])}`, () => { if (!view().hidden && sCurrent === k) window.openTask(n); });
  };

  /* =========================================================
     LAYOUT — every screen is built from separate containers:
       ┌──────────── instruction (always its own box, on top) ────────────┐
       ├──── visual: what the learner looks at ────┬──── input: answers ──┤
     Boxes size to their content. The whole stage keeps a 120 px margin
     from the screen edges (clean.css / seg5.css) and shrinks to fit inside it.
     ========================================================= */
  const PLAY = {};   // id -> () => Promise
  const playBtn = (id, label = "Listen") => `<button class="s2-play s5-play" type="button" data-s5play="${id}" aria-label="${esc(label)}" title="${esc(label)}">${ICON.speaker}</button>`;
  // the first time a line shows, typing dots come first; when the same screen is redrawn, it stays still
  const shown = new Set();
  // instruction box: narrator, the line (with Listen), and an optional note / counter on the right
  // tag chips like the reference: a yellow one for the kind of screen, a blue one for where you are
  const TAG = { story: "Watch", turn: "Your turn", read: "Read", signs: "Explore" };
  const instr = (text, id, { kicker = "", note = "", side = "", tag = "" } = {}) => { const still = shown.has(id + text); shown.add(id + text); if (id && typeof INSTR_TEXT === "object") INSTR_TEXT[id] = text; tag = tag || TAG[cur()] || ""; return `
    <section class="s5-box s5-instr ${still ? "still" : ""}" aria-label="Instructions">
      <div class="s5-instr-txt">
        <p class="s2-line s5-instr-line"><span class="s5-itext">${esc(text)}</span></p>
        ${note ? `<small class="s5-note">${esc(note)}</small>` : ""}
      </div>
      ${side}
      ${id ? playBtn(id) : ""}
    </section>`; };
  // the stage: instruction on top, then visual (left) and input (right)
  const BG = { turn: "s6", read: "s3", signs: "s5", story: "s1" };
  const scene = (inner, bg = BG[cur()] || "s1") => `<div class="s5-scenebg" style="--bg:url('${A}${bg}.jpg')">${inner}</div>`;
  const stage = (top, left, right, { split = "", fill = false, cls = "", bg } = {}) => `
    <div class="s5-stage ${cls} ${fill ? "fill" : ""}" data-nofit>
      ${top}
      ${scene(`<div class="s5-split ${split} ${right ? "" : "solo"}">
        <section class="s5-box s5-visual" aria-label="Look">${left}</section>
        ${right ? `<section class="s5-box s5-input" aria-label="Your answer">${right}</section>` : ""}
      </div>`, bg)}
    </div>`;
  const upNext = (kicker, title, btn = autoNote()) => `
    <div class="s5-next"><small class="s5-kick">${esc(kicker)}</small><p class="s5-title">${esc(title)}</p>${btn}</div>`;
  const msg = (cls, html) => `<div class="s2-say show ${cls}" role="status">${html}</div>`;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-s5play]"); if (!b || !PLAY[b.dataset.s5play]) return;
    if (b.classList.contains("on")){ hush(); return; }
    hush(); b.classList.add("on"); PLAY[b.dataset.s5play]().then(() => b.classList.remove("on"));
  });
  // a narrator line that plays by itself when the screen opens (resolves when it has been said)
  function speakOnOpen(id, text, who = NARR){
    PLAY[id] = () => say(text, who);
    return new Promise(res => setTimeout(() => {
      if (view().hidden || !PLAY[id]) return res();
      const b = document.querySelector(`[data-s5play="${id}"]`); if (!b) return res();
      if (ST.paused) return res();
      const ib = b.closest(".s5-instr"), hs = ib && $("s5Speak");
      hush(); b.classList.add("on"); if (hs) hs.classList.add("on");
      (ib ? narrate(text, ib) : PLAY[id]()).then(() => { b.classList.remove("on"); if (hs) hs.classList.remove("on"); res(); });
    }, 600));
  }
  /* watch-and-listen screens have no button: they move on once the narrator has finished
     (if the learner replays the line, it waits for that too). Any new screen cancels it. */
  let watchTok = 0;
  const speaking = () => !!(voAudio && !voAudio.paused && !voAudio.ended) || !!(TTS && TTS.speaking);
  function autoWatch(spoken, still, go, pause = 1400){
    const tok = watchTok;
    const bar = document.querySelector(".s5-autobar");
    (async () => {
      await spoken;
      for (;;){
        while (speaking() || ST.paused) await wait(250);
        if (bar) bar.classList.add("go");
        await wait(pause);
        if (tok !== watchTok || view().hidden || !still()) return;
        if (!speaking()) break;
        if (bar) bar.classList.remove("go");
      }
      hideFb(); go();
    })();
  }
  // shown where the Continue button used to be
  const autoNote = (label = "Continues by itself") => `<div class="s5-auto"><span class="s5-autobar"><i></i></span><small>${esc(label)}</small></div>`;
  // no Next buttons: once the answer is right, move on by itself after the feedback has been heard
  let autoTok = 0;
  function autoNext(spoken, still, go){
    const tok = ++autoTok;
    Promise.resolve(spoken).then(() => wait(650)).then(async () => { while (ST.paused) await wait(250); if (tok === autoTok && !view().hidden && still()){ hideFb(); go(); } });
  }

  const STORY_INS = "Watch and listen. Ananya is looking for the canteen.";
  const CARD_INS = "Read the passage. Tap a dotted word to see its meaning, or tap Listen to hear the whole passage.";

  /* =========================================================
     STOP 1 · MEET THE SCENARIO (watch)
     ========================================================= */
  let filmTok = 0;
  // one wide picture (reference design): instruction on top, the picture below; characters speak in
  // speech bubbles next to them, the narrator in a caption box at the bottom
  /* the opening: the narrator presents the first picture (NarratorIntro, narrator-intro.js); when her line
     ends the picture grows into the whole stage, the camera moves in, and the story starts from that frame */
  const cancelIntro = () => { if (intro){ intro.cancel(); intro = null; } };
  const storyLive = () => cur() === "story" && !view().hidden;
  /* ---------- the opening scene at the start of every stage (DESIGN.md §4) ----------
     the narrator (big, on the left) presents the stage's picture (right) and says its line under it; then she
     slides away, the words fade, the picture zooms to the whole stage, and the stage's first screen comes in.
     A stage opened at a later part (Game map) skips it; the clock starts after it. */
  const OPEN = {
    turn:  { img: "s6.jpg", alt: "Ananya at the door of the wrong room", line: "Ananya reached the wrong room because she read a sign too quickly. Now it's your turn to think about a time like this." },
    read:  { img: "signs.png", alt: "Common signs", line: READ.intro, contain: true },
    signs: { img: "s3.jpg", alt: "Signs in the college corridor", line: "Signs are all around us, in corridors, on roads and in shops. Let's look at ten signs you will see every day." },
  };
  // the opening covers the stage panel exactly (the navy frame stays around it); the picture grows to below the header
  function frameNi(){
    const n = document.querySelector(".ni"); if (!n) return;
    const v = view(), r = v.getBoundingClientRect(), bb = $("backBtn").getBoundingClientRect();
    if (!r.width) return;
    Object.assign(n.style, { top: r.top + "px", left: r.left + "px", width: r.width + "px", height: r.height + "px", borderRadius: getComputedStyle(v).borderTopLeftRadius });
    n.style.setProperty("--ni-ctop", Math.max(56, Math.round(bb.bottom + 16 - r.top)) + "px");
  }
  addEventListener("resize", () => requestAnimationFrame(frameNi));
  const enterFade = () => { const st = box() && box().firstElementChild; if (st && st.animate) st.animate([{ opacity: 0, transform: "scale(.985)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" }); };
  function drawOpening(k, then){
    cancelIntro(); clearHint();
    const o = OPEN[k], vo = voFile(o.line, NARR);
    const pic = document.createElement("img"); pic.className = "ni-scene" + (o.contain ? " contain" : ""); pic.src = A + o.img; pic.alt = o.alt;
    box().innerHTML = `<div class="s5-introroot"></div>`;
    intro = window.NarratorIntro(box().firstElementChild, {
      title: taskName(STASKS[sCurrent]), narratorImage: A + "host.png", sceneEl: pic, instruction: o.line,
      introAudio: vo ? A + "vo/" + vo : () => say(o.line, NARR), zoom: 1,
      isAlive: () => cur() === k && !view().hidden,
      onGrow: () => sfx("whoosh"),
      onIntroComplete: () => { intro = null; ST[k].opened = true; if (cur() === k && !view().hidden){ then(); enterFade(); lvRender(); renderDots(); } },
    });
    frameNi(); lvRender();
  }
  function drawStory(){
    cancelIntro();
    const s = ST.story;
    if (s.ended || s.scene > 0) s.phase = "story";
    if (s.phase === "transition") s.phase = "intro";   // left half way: the intro starts again
    PLAY.storyIns = () => say(STORY_INS, NARR);
    const tmp = document.createElement("div");
    tmp.innerHTML = `
          <div class="s5-film ${s.playing ? "" : "paused"} ${s.ended ? "ended" : ""}" id="s5Film" aria-label="The story">
            <div class="s5-scene">
              <div class="s5-frames" data-ni-camera>${SCENES.map((sc, i) => `<img src="${A}${sc.img}.jpg" alt="" class="${i === s.scene ? "on" : ""}" data-i="${i}" width="1400" height="788" decoding="async">`).join("")}</div>
              <div class="s5-bubbles" id="s5Bubbles" aria-live="polite"></div>
            </div>
            <div class="s5-cap" id="s5Cap" aria-live="polite"></div>
            <button class="s2-vbtn s5-fbtn" type="button" aria-label="Play">${ICON_PLAY}${ICON_PAUSE}</button>
            <div class="s5-endcard ${s.ended ? "show" : ""}">
              <p>Ananya reached the wrong room. Has this ever happened to you?</p>
              ${autoNote("Next: Your turn")}
              <button class="ghost" type="button" data-s5replay>${ICON.replay} Watch again</button>
            </div>
          </div>`;
    const film = tmp.firstElementChild;
    box().innerHTML = `<div class="s5-introroot"></div>`;
    const vo = voFile(STORY_INS, NARR);
    intro = window.NarratorIntro(box().firstElementChild, {
      title: "Meet the scenario",
      narratorImage: A + "host.png",
      sceneImage: A + SCENES[0].img + ".jpg",
      sceneEl: film,
      instruction: STORY_INS,
      introAudio: vo ? A + "vo/" + vo : () => say(STORY_INS, NARR),
      focusPoint: SCENES[0].focus, zoom: SCENES[0].zoom,
      startState: s.phase === "story" ? "story" : "intro",
      isAlive: storyLive,
      onStateChange: st => { ST.story.phase = st; },
      onGrow: () => sfx("whoosh"),
      onIntroComplete: () => { if (storyLive() && !ST.paused && !ST.story.playing && !ST.story.ended){ showScene(ST.story.scene); playFilm(); } },
    });
    frameNi();
    film.addEventListener("click", e => {
      if (ST.story.phase !== "story") return;   // the intro is still on
      if (e.target.closest(".s5-fprog, .s5-endcard")) return;
      if (ST.story.playing){ pauseFilm(); }
      else { if (ST.story.ended){ ST.story = Object.assign(fresh.story(), { phase: "story" }); film.classList.remove("ended"); document.querySelector(".s5-endcard")?.classList.remove("show"); } playFilm(); }
      film.classList.remove("flash"); void film.offsetWidth; film.classList.add("flash");
    });
    if (s.ended){ showScene(SCENES.length - 1); storyDone(); return; }
    showScene(s.scene);
    if (s.phase === "story") setTimeout(() => { if (storyLive() && !ST.paused && !ST.story.playing && !ST.story.ended) playFilm(); }, 450);
  }
  function showScene(i){
    const film = $("s5Film"); if (!film) return;
    film.querySelectorAll(".s5-frames img").forEach(im => {
      const on = +im.dataset.i === i;
      if (on && !im.classList.contains("on")){ im.classList.remove("kb"); void im.offsetWidth; }
      im.classList.toggle("on", on); if (on) im.classList.add("kb");
    });
    const fr = film.querySelector(".s5-frames"), sc = SCENES[i];
    if (fr && ST.story.phase === "story"){
      if (sc && sc.focus){ fr.style.transformOrigin = `${sc.focus.x * 100}% ${sc.focus.y * 100}%`; fr.style.transform = `scale(${sc.zoom || 1})`; }
      else fr.style.transform = "none";
    }
    film.querySelectorAll(".s5-fprog li").forEach((li, j) => { li.className = j < i ? "done" : j === i ? "now" : ""; });
    const c = $("s5Scene"); if (c) c.textContent = `Scene ${i + 1} of ${SCENES.length}`;
    if (+film.dataset.scene !== i){ film.dataset.scene = i; const b = $("s5Bubbles"); if (b) b.innerHTML = ""; setCap(NARR, ""); }   // a new picture starts clear
  }
  // a line of the story: a speech bubble by the character, or the narrator's caption box
  function setCap(who, text, pos){
    if (who !== NARR && pos && text){
      const b = $("s5Bubbles"); if (!b) return;
      b.querySelectorAll(".s5-bubble").forEach(x => x.classList.add("past"));   // the earlier line stays, a little quieter
      b.insertAdjacentHTML("beforeend", `<div class="s5-bubble" style="left:${pos.l}%;top:${pos.t}%;width:${pos.w}%;--tail:${pos.tail}%"><b>${esc(who.name)}</b><span>${esc(text)}</span></div>`);
      return;
    }
    const c = $("s5Cap"); if (!c) return;
    c.innerHTML = text ? `<span class="s5-cap-in"><b>${esc(who.name)}</b>${esc(text)}</span>` : "";
  }
  // the story has ended: on to "Your turn" by itself (Watch again stops it)
  function storyDone(){ autoWatch(wait(400), () => cur() === "story" && ST.story.ended, () => goNext("s5story"), 2600); }
  function pauseFilm(){ ST.story.playing = false; hush(); const f = $("s5Film"); if (f) f.classList.add("paused"); }
  async function playFilm(){
    hush();
    const tok = ++filmTok, s = ST.story, f = $("s5Film");
    s.playing = true; if (f) f.classList.remove("paused");
    const alive = () => tok === filmTok && cur() === "story" && !view().hidden && document.body.contains(f);
    for (; s.scene < SCENES.length; s.scene++, s.line = 0){
      const sc = SCENES[s.scene];
      showScene(s.scene);
      if (!sc.lines.length) setCap(NARR, "");
      await wait(s.line ? 150 : 700); if (!alive()) return;
      for (; s.line < sc.lines.length; s.line++){
        const [who, text, pos] = sc.lines[s.line];
        setCap(who, text, pos);
        await Promise.all([say(text, who), wait(900 + nWords(text) * 330)]);
        if (!alive()) return;
        await wait(350); if (!alive()) return;
      }
      if (sc.hold){ await wait(sc.hold); if (!alive()) return; }
    }
    s.scene = SCENES.length - 1; s.playing = false; s.ended = true; sfx("complete");
    setCap(NARR, ""); const bb = $("s5Bubbles"); if (bb) bb.innerHTML = ""; if (f) f.classList.add("paused", "ended");
    document.querySelector(".s5-endcard")?.classList.add("show");
    if (!RESULTS["s:s5story"]) RESULTS["s:s5story"] = "1/1";
    renderSTabs(); lvRender(); storyDone();
  }

  /* =========================================================
     STOP 2 · YOUR TURN (personal connection)
     ========================================================= */
  function drawTurn(){
    const s = ST.turn;
    if (s.step === "ask" && !s.opened) return drawOpening("turn", drawTurn);
    if (s.step === "ask"){
      const picked = XP.find(x => x.key === s.pick);
      box().innerHTML = stage(
        instr(TURN.ask, "turnAsk", { tag: "Your turn", kicker: "Question 1 of 2" }),
        `<figure class="s5-fig s5-photo"><img src="${A}s6.jpg" alt="Ananya opens the wrong door and finds a room with stacked chairs"><figcaption>Ananya reached the wrong room.</figcaption></figure>`,
        `<p class="s5-ask">Have you ever gone to the wrong place by mistake?</p>
          <div class="s5-xp" role="radiogroup" aria-label="Choose one">${XP.map(x => `
            <button type="button" role="radio" class="s5-xcard ${s.pick === x.key ? "on" : ""}" data-s5xp="${x.key}" aria-checked="${s.pick === x.key}" ${picked ? "disabled" : ""}>
              <img src="${A}${x.img}.jpg" alt="" width="216" height="116"><b>${esc(x.label)}</b>${s.pick === x.key ? `<span class="s2-pok">${ICON.check}</span>` : ""}
            </button>`).join("")}</div>
          ${picked ? msg("ok", esc(TURN.askFb)) : ""}`);
      if (!picked) speakOnOpen("turnAsk", TURN.ask);
      return;
    }
    if (s.step === "reflect"){
      const x = XP.find(v => v.key === s.pick) || XP[0];
      box().innerHTML = stage(
        instr(TURN.reflect, "turnRef", { tag: "Your turn", kicker: "Question 2 of 2" }),
        `<figure class="s5-fig s5-photo s5-chosen"><img src="${A}${x.img}.jpg" alt=""><figcaption>You chose: <b>${esc(x.label)}</b></figcaption></figure>`,
        `<p class="s5-ask">What happened? What caused the confusion?</p>
          <textarea id="s5Note" rows="4" maxlength="400" placeholder="Type here, or record your answer.">${esc(s.note)}</textarea>
          <div class="s5-recrow">
            <button class="ghost s5-rec ${s.audio ? "has" : ""}" type="button" data-s5rec>${ICON.mic}<span>${s.audio ? "Record again" : "Record"}</span></button>
            ${s.audio ? `<audio class="s2-audio" controls src="${s.audio}"></audio>` : ""}
            <span class="s5-opt">Optional · not marked</span>
          </div>
          <span class="s5-say-slot"></span>
          <div class="s5-btns"><button class="ghost" type="button" data-s5turn="bridge">Skip</button><button class="primary" type="button" data-s5turndone>Done</button></div>`);
      speakOnOpen("turnRef", TURN.reflect);
      return;
    }
    // bridge to the reading card (watch and listen)
    box().innerHTML = stage(
      instr(TURN.bridge, "turnBridge", { tag: "Listen" }),
      `<div class="s5-bridge">
          <figure class="s5-fig"><img src="${A}s7.jpg" alt="Two handwritten signs: Staff Room and Store Room"></figure>
          <figure class="s5-fig s5-late"><img src="${A}signs.png" alt="Common signs: Stop, Give Way, U-turn, Reception, Exit, No Entry, Wet Floor, Silence"></figure>
        </div>`,
      "",
      { split: "wide" });
    if (!RESULTS["s:s5turn"]) { RESULTS["s:s5turn"] = "1/1"; renderSTabs(); }
    autoWatch(speakOnOpen("turnBridge", TURN.bridge), () => cur() === "turn" && ST.turn.step === "bridge", () => goNext("s5turn"));
  }
  // simple voice recorder for the reflection (optional, not marked)
  const rec = { mr: null, chunks: [], stream: null };
  async function toggleRec(btn){
    if (rec.mr && rec.mr.state === "recording"){ rec.mr.stop(); return; }
    hush();
    try {
      rec.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      rec.chunks = []; rec.mr = new MediaRecorder(rec.stream);
      rec.mr.ondataavailable = e => e.data.size && rec.chunks.push(e.data);
      rec.mr.onstop = () => {
        sfx("rec-stop");
        rec.stream.getTracks().forEach(t => t.stop());
        const ta = $("s5Note"); if (ta) ST.turn.note = ta.value;
        ST.turn.audio = URL.createObjectURL(new Blob(rec.chunks, { type: rec.mr.mimeType || "audio/webm" }));
        drawTurn();
      };
      sfx("rec-start"); rec.mr.start();
      btn.classList.add("live"); btn.innerHTML = `${ICON.stop}<span>Stop</span>`;
    } catch (e){
      const slot = document.querySelector(".s5-say-slot");
      showFb("info", "No microphone", "The microphone isn't available here. You can type your answer instead.", false);
    }
  }

  /* =========================================================
     STOP 3 · READING CARD + COMPREHENSION
     ========================================================= */
  let readTok = 0;
  const SENTS = READ.paras.map(p => p.match(/[^.!?]+[.!?]+/g).map(x => x.trim()));
  // the passage, sentence by sentence, with each glossary word marked once (dotted underline + info icon)
  function passageHTML(){
    const used = new Set();
    return SENTS.map((ss, pi) => `<p>${ss.map((sn, si) => {
      let h = esc(sn);
      READ.gloss.forEach(([w], gi) => {
        if (used.has(gi)) return;
        const re = new RegExp(READ.gloss[gi][2].source, "i"), m = h.match(re);
        if (!m) return;
        used.add(gi);
        h = h.replace(re, `<button type="button" class="s5-g" data-s5g="${gi}">${m[0]}<span class="s5-gi">${ICON.info}</span></button>`);
      });
      return `<span class="s5-sent" data-s="${pi}-${si}">${h}</span>`;
    }).join(" ")}</p>`).join("");
  }
  const glossHTML = () => `
    <section class="s5-gloss" aria-labelledby="s5GlossT">
      <h3 id="s5GlossT">Glossary</h3>
      <ul>${READ.gloss.map(([w, m], gi) => `<li><button type="button" class="s2-play s5-gsay" data-s5gsay="${gi}" aria-label="Hear ${esc(w)}">${ICON.speaker}</button><span><b>${esc(w)}</b>${esc(m)}</span></li>`).join("")}</ul>
    </section>`;
  // compact = inside a question screen (no header picture, smaller text)
  const readingCard = (compact = false) => `
    <article class="s5-reading ${compact ? "compact" : ""}" aria-labelledby="${compact ? "s5RtD" : "s5Rt"}">
      ${compact ? "" : `<div class="s5-rhead"><img src="${A}signs.png" alt="" width="298" height="245"></div>`}
      <div class="s5-rtop">
        <h2 id="${compact ? "s5RtD" : "s5Rt"}">${esc(READ.title)}</h2>
        <button type="button" class="ghost s5-listen" data-s5listen>${ICON.speaker}<span>Listen</span></button>
      </div>
      <div class="s5-passage">${passageHTML()}</div>
      ${glossHTML()}
      ${compact ? "" : `<div class="s5-rdone"><button class="primary" type="button" data-s5read="q">I've finished reading ${ICON.arrow}</button></div>`}
    </article>`;

  function drawRead(){
    const s = ST.read;
    closeGloss();
    if (s.step === "intro" && !s.opened) return drawOpening("read", () => { ST.read.step = "card"; drawRead(); });
    if (s.step === "intro") s.step = "card";   // (the opening has been seen: straight to the card)
    if (s.step === "intro"){
      box().innerHTML = stage(
        instr(READ.intro, "readIntro", { tag: "Listen" }),
        `<figure class="s5-fig s5-pop s5-collage"><img src="${A}signs.png" alt="Common signs: Stop, Give Way, U-turn, Exit, No Entry, Wet Floor, Reception and Silence"></figure>`,
        "",
        { split: "wide" });
      autoWatch(speakOnOpen("readIntro", READ.intro), () => cur() === "read" && ST.read.step === "intro", () => { hush(); ST.read.step = "card"; drawRead(); lvRender(); });
      return;
    }
    if (s.step === "card"){
      PLAY.cardIns = () => say(CARD_INS, NARR);
      box().innerHTML = stage(
        instr(CARD_INS, "cardIns", { tag: "Read" }),
        readingCard(),
        "",
        { split: "read", fill: true });
      return;
    }
    if (s.step === "q"){ drawQ(); return; }
    // bridge to the sign gallery
    const first = READ.qs.filter((_, i) => s.tries[i] === 1).length;
    box().innerHTML = stage(
      instr(READ.bridge, "readBridge", { tag: "Listen" }),
      `<div class="s5-score"><span class="s2-ok">${ICON.check}</span><span><b>Reading done.</b> ${first} of ${READ.qs.length} right on the first try.</span></div>
        <div class="s5-chips" aria-hidden="true">${["exit", "noentry", "wetfloor", "reception", "silence"].map((k, i) => `<span style="--i:${i}">${signSVG(k)}</span>`).join("")}</div>`,
      "",
      { split: "wide" });
    autoWatch(speakOnOpen("readBridge", READ.bridge), () => cur() === "read" && ST.read.step === "bridge", () => goNext("s5read"));
  }
  function drawQ(){
    const s = ST.read, q = READ.qs[s.q], solved = !!s.solved[s.q], id = "q" + s.q;
    if (HINT.key && HINT.key !== id) clearHint();
    PLAY[id] = () => say(q.ask, NARR);
    const L = "ABCD";
    const opts = q.type === "two"
      ? `<div class="s5-signpick ${solved ? "locked" : ""}" role="group" aria-label="Signs">${q.options.map(([k, name], i) => {
          const on = solved ? q.ok.includes(i) : s.sel.includes(i);
          return `<button type="button" class="s5-scard ${on ? "on" : ""} ${solved && q.ok.includes(i) ? "right" : ""}" data-s5opt="${i}" aria-pressed="${on}" ${solved ? "disabled" : ""}>
            ${signSVG(k, name)}<b>${esc(name)}</b><span class="s5-tick">${ICON.check}</span></button>`; }).join("")}</div>`
      : `<div class="s2-opts ${solved ? "locked" : ""}" role="radiogroup">${q.options.map((o, i) => `<button type="button" role="radio" class="s2-opt ${solved && q.ok.includes(i) ? "right" : ""}" data-s5opt="${i}" aria-checked="${solved && q.ok.includes(i)}" ${solved ? "disabled" : ""}><span class="s2-l">${L[i]}</span>${esc(o)}</button>`).join("")}</div>`;
    box().innerHTML = stage(
      instr(q.ask, id, { tag: "Practice", kicker: `Question ${s.q + 1} of ${READ.qs.length}` }),
      `${q.img ? `<figure class="s5-fig s5-qimg"><img src="${A}${q.img}.jpg" alt="Two handwritten signs that look alike: Staff Room and Store Room"></figure>` : ""}${readingCard(true)}`,
      `<p class="s5-ask">${esc(q.ost || "Select the correct answer.")}</p>
        ${opts}
        ${q.type === "two" && !solved ? `<div class="s5-btns"><span class="s5-count">${s.sel.length} of 2 selected</span><button class="primary" type="button" data-s5submit ${s.sel.length === 2 ? "" : "disabled"}>Submit</button></div>` : ""}
        ${solved ? (s.revealed[s.q] ? `<span class="s2-okline s5-shown"><span class="s2-ok">${FB_ICON.show}</span>${esc(q.reveal.replace(/^Here it is\.\s*/, ""))}</span>` : `<span class="s2-okline"><span class="s2-ok">${ICON.check}</span>${esc(q.right)}</span>`) : `<div class="s2-say" role="status"></div>`}`,
      { split: "read", fill: true });
    if (!solved) setTimeout(() => { if (!view().hidden && cur() === "read" && ST.read.step === "q" && ST.read.q === s.q && !ST.paused){ const ib = document.querySelector(".s5-instr"); hush(); const hs = $("s5Speak"); hs.classList.add("on"); narrate(q.ask, ib, 3).then(() => hs.classList.remove("on")); } }, 550);
  }
  // after a right answer: the next question (or the end of the reading) comes by itself
  function nextQuestion(){
    const s = ST.read; hush();
    if (s.q < READ.qs.length - 1){ s.q++; s.sel = []; drawQ(); }
    else {
      s.step = "bridge"; sfx("complete");
      RESULTS["s:s5read"] = `${READ.qs.filter((_, i) => s.tries[i] === 1).length}/${READ.qs.length}`;
      renderSTabs(); drawRead();
    }
    lvRender();
  }
  function answer(ok, q){
    sfx(ok ? "correct" : "wrong");
    const s = ST.read, m = document.querySelector(".s2-say");
    s.tries[s.q] = (s.tries[s.q] || 0) + 1;
    if (ok){
      s.solved[s.q] = true; s.sel = [];
      document.querySelectorAll("[data-s5opt]").forEach(b => { b.disabled = true; });
      const sb = document.querySelector("[data-s5submit]"); if (sb) sb.closest(".s5-btns").remove();
      lvRender();
      const at = s.q;
      clearHint();
      autoNext(showFb("good", "That's it!", q.right), () => cur() === "read" && ST.read.step === "q" && ST.read.q === at, nextQuestion);
      return;
    }
    if (s.tries[s.q] >= 2){   // second wrong try: here is the answer, with the reason; then on by itself (DESIGN.md §8)
      s.solved[s.q] = true; s.revealed[s.q] = true; s.sel = []; clearHint();
      const at = s.q; drawQ(); lvRender();
      autoNext(showFb("show", "Here it is", q.reveal.replace(/^Here it is\.\s*/, ""), q.reveal), () => cur() === "read" && ST.read.step === "q" && ST.read.q === at, nextQuestion);
      return;
    }
    showFb("fix", "Not quite", q.wrong);   // first wrong try: why, and the Hint opens
    offerHint("q" + s.q, q.mood, () => hintPara(q));
  }
  // the Hint for a reading question: the paragraph with the answer glows, and the narrator says where to look
  function hintPara(q){
    const p = document.querySelectorAll(".s5-reading .s5-passage > p")[q.para]; if (!p) return;
    document.querySelectorAll(".s5-hintglow").forEach(e => e.classList.remove("s5-hintglow"));
    p.classList.add("s5-hintglow"); p.scrollIntoView({ block: "center", behavior: "smooth" });
    hush(); say(q.wrong, NARR);
  }
  // (kept for the Esc key and the dev map; the passage now sits beside the questions)
  function closeDrawer(){ const d = document.querySelector(".s5-drawer"); if (d) d.remove(); }
  // tap a glossary word: its meaning opens under it, and it is read aloud
  function openGloss(btn){
    closeGloss();
    const [w, m] = READ.gloss[+btn.dataset.s5g];
    const p = document.createElement("div"); p.className = "s5-gpop"; p.setAttribute("role", "status");
    p.innerHTML = `<b>${esc(w)}</b><span>${esc(m)}</span>`;
    document.body.appendChild(p);
    const r = btn.getBoundingClientRect(), pw = Math.min(300, innerWidth - 24);
    p.style.width = pw + "px";
    p.style.left = Math.max(12, Math.min(innerWidth - pw - 12, r.left + r.width / 2 - pw / 2)) + "px";
    const below = r.bottom + 10, h = p.offsetHeight;
    p.style.top = (below + h > innerHeight - 12 ? r.top - h - 10 : below) + "px";
    requestAnimationFrame(() => p.classList.add("show"));
    btn.classList.add("open"); sfx("select");
    say(`${w}. ${m}`, NARR);
  }
  function closeGloss(){ document.querySelectorAll(".s5-gpop").forEach(p => p.remove()); document.querySelectorAll(".s5-g.open").forEach(b => b.classList.remove("open")); }
  document.addEventListener("scroll", closeGloss, true);
  // Listen: the whole passage is read aloud, the sentence being read lights up
  async function listen(btn){
    const scope = btn.closest(".s5-reading");
    if (btn.classList.contains("on")){ hush(); scope.querySelectorAll(".s5-sent.on").forEach(x => x.classList.remove("on")); return; }
    hush(); closeGloss();
    const tok = ++readTok; btn.classList.add("on"); btn.querySelector("span").textContent = "Stop";
    const all = [...scope.querySelectorAll(".s5-sent")];
    for (const el of [{ t: READ.title }, ...all]){
      if (tok !== readTok || !document.body.contains(btn)) break;
      if (el.classList){ all.forEach(x => x.classList.toggle("on", x === el)); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      const ok = await Promise.all([say(el.t || el.textContent, NARR), wait(500 + nWords(el.t || el.textContent) * 120)]).then(r => r[0]);
      if (!ok && tok !== readTok) break;
    }
    all.forEach(x => x.classList.remove("on"));
    if (document.body.contains(btn)){ btn.classList.remove("on"); btn.querySelector("span").textContent = "Listen"; }
  }

  /* =========================================================
     STOP 4 · SIGN GALLERY + MATCHING GAME
     ========================================================= */
  const SHUF = (() => { const a = SIGNS.map(x => x[0]); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
  let tileOrder = SHUF;
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // the panel under the cards: the sign tapped last, with its name and meaning
  const bigSign = k => {
    const sg = SIGNS.find(x => x[0] === k);
    return sg ? `<div class="s5-mean" data-k="${k}">${signSVG(k, sg[1])}<span><b>${esc(sg[1])}</b><span>${esc(sg[2])}</span></span><button type="button" class="s2-play s5-play" data-s5say="${k}" aria-label="Hear it again">${ICON.speaker}</button></div>`
              : `<div class="s5-mean empty"><span class="s5-big-q">?</span><span>Tap a sign above to see what it means.</span></div>`;
  };
  const seenSlot = name => `<b>${esc(name)}</b><span class="s5-slot-ok">${ICON.check}</span>`;
  function drawSigns(){
    const s = ST.signs;
    if (s.step === "gallery" && !s.opened) return drawOpening("signs", drawSigns);
    if (s.step !== "match") clearHint();
    if (s.step === "gallery"){
      const n = s.seen.size;
      // same look as the matching game: the signs in one panel; a card's back shows its name and meaning
      box().innerHTML = `
        <div class="s5-stage s5-matchstage" data-nofit>
          ${instr(GALLERY.intro, "galIntro", { tag: "Explore", note: "Tap a card to flip it. Tap again to turn it back." })}
          ${scene(`<section class="s5-box s5-signsbox" aria-label="Signs">
            <div class="s5-targets s5-flipgrid">${SIGNS.map(([k, name, mean]) => `
              <button type="button" class="s5-flip ${s.seen.has(k) ? "seen" : ""}" data-s5flip="${k}" aria-pressed="false" aria-label="${esc(name)} sign. Tap to see what it means.">
                <span class="s5-face front">${signSVG(k, name)}<span class="s5-slot">${s.seen.has(k) ? seenSlot(name) : ""}</span></span>
                <span class="s5-face back"><b>${esc(name)}</b><small>${esc(mean)}</small></span>
              </button>`).join("")}</div>
          </section>`)}
        </div>`;
      speakOnOpen("galIntro", GALLERY.intro);
      return;
    }
    if (s.step === "match"){
      const n = s.matched.size, done = n >= SIGNS.length;
      PLAY.matchIns = () => say(GALLERY.match, NARR);
      // signs on top, the Answer Bank (name tiles + Reset) underneath; the instruction stays in its own box above
      const GRIP = `<svg class="s5-grip" viewBox="0 0 10 16" aria-hidden="true">${[3, 8, 13].map(y => `<circle cx="2.5" cy="${y}" r="1.5"/><circle cx="7.5" cy="${y}" r="1.5"/>`).join("")}</svg>`;
      box().innerHTML = `
        <div class="s5-stage s5-matchstage" data-nofit>
          ${instr(GALLERY.match, "matchIns", { tag: "Practice", note: "Drag a name onto its sign, or tap a name and then the sign.", side: `<span class="s5-tag b s5-count" id="s5Matched">Matched ${n} of ${SIGNS.length}</span>` })}
          ${scene(`<section class="s5-box s5-signsbox" aria-label="Signs">
            <div class="s5-targets">${SIGNS.map(([k, name]) => `
              <div class="s5-target ${s.matched.has(k) ? "ok" : ""}" data-s5target="${k}">
                ${signSVG(k, s.matched.has(k) ? name : "Sign")}
                <span class="s5-slot">${s.matched.has(k) ? `<b>${esc(name)}</b><span class="s5-slot-ok">${ICON.check}</span>` : ""}</span>
              </div>`).join("")}</div>
          </section>
          ${done ? "" : `<section class="s5-bank" aria-label="Answer Bank">
            <span class="s5-bank-tab">Answer Bank</span>
            <div class="s5-bank-row">
              ${done ? msg("ok", `<b>${esc(GALLERY.done)}</b>`) : `<div class="s5-bank-tiles">${tileOrder.filter(k => !s.matched.has(k)).map(k => `<button type="button" class="s5-tile ${s.tile === k ? "sel" : ""}" data-s5tile="${k}">${GRIP}<span>${esc(SIGNS.find(x => x[0] === k)[1])}</span></button>`).join("")}</div>`}
              ${done ? "" : `<button type="button" class="s5-reset" data-s5reset ${n ? "" : "disabled"}>${ICON.replay}<span>Reset</span></button>`}
            </div>
            <div class="s2-say" role="status"></div>
          </section>`}`)}
        </div>`;
      if (!n) speakOnOpen("matchIns", GALLERY.match);
      return;
    }
    // bridge to grammar (prepositions of place)
    box().innerHTML = stage(
      instr(GALLERY.bridge, "galBridge", { tag: "Listen" }),
      `<figure class="s5-fig s5-map"><img src="${A}map.png" alt="A map: the Canteen is next to the Library and opposite the Staff Room"></figure>
        <p class="s5-sentence">The canteen is <mark style="--d:.6s">next to</mark> the library, <mark style="--d:1.2s">opposite</mark> the staff room.</p>`,
      "",
      { split: "wide" });
    autoWatch(speakOnOpen("galBridge", GALLERY.bridge), () => cur() === "signs" && ST.signs.step === "bridge", () => goNext("s5signs"), 2000);
  }
  const toMatch = () => { hush(); ST.signs.step = "match"; tileOrder = shuffle(SHUF); ST.signs.tile = null; drawSigns(); lvRender(); };
  const toGrammar = () => { hush(); ST.signs.step = "bridge"; drawSigns(); lvRender(); };
  function tryMatch(tileKey, targetKey, quiet){
    const s = ST.signs, m = document.querySelector(".s2-say"), tgt = document.querySelector(`[data-s5target="${targetKey}"]`);
    s.tile = null;
    if (tileKey === targetKey){
      s.matched.add(tileKey);
      const done = s.matched.size >= SIGNS.length;
      if (done){
        sfx("complete");
        if (!RESULTS["s:s5signs"]) RESULTS["s:s5signs"] = `${Math.max(0, SIGNS.length - s.wrong)}/${SIGNS.length}`;
        renderSTabs(); drawSigns(); lvRender();
        autoNext(showFb("good", "All ten matched!", GALLERY.done), () => cur() === "signs" && ST.signs.step === "match", toGrammar);
        return;
      }
      sfx("match");
      drawSigns();
      const t2 = document.querySelector(`[data-s5target="${targetKey}"]`); if (t2){ t2.classList.add("pop"); }
      const cnt = $("s5Matched"); if (cnt) cnt.textContent = `Matched ${s.matched.size} of ${SIGNS.length}`;
      if (HINT.key === "m" + tileKey) clearHint();
      if (!quiet) showFb("good", "That's it!", GALLERY.right);
      lvRender();
      return;
    }
    s.wrong++; sfx("wrong");
    if (tgt){ tgt.classList.remove("wrong"); void tgt.offsetWidth; tgt.classList.add("wrong"); }
    document.querySelectorAll(".s5-tile.sel").forEach(b => b.classList.remove("sel"));
    s.tileWrong[tileKey] = (s.tileWrong[tileKey] || 0) + 1;
    if (s.tileWrong[tileKey] >= 2){   // second wrong try with this name: here is its sign (DESIGN.md §8)
      const [, name, mean] = SIGNS.find(x => x[0] === tileKey);
      clearHint();
      tryMatch(tileKey, tileKey, true);
      if (ST.signs.matched.size < SIGNS.length) showFb("show", "Here it is", `${name}: ${mean}`, `${name}. ${mean}`);
      return;
    }
    showFb("fix", "Not quite", GALLERY.wrong);   // first wrong try: the Hint opens
    offerHint("m" + tileKey, "thinking", () => hintSign(tileKey));
  }
  // the Hint for a name: its sign glows, and the narrator says what it means
  function hintSign(k){
    const t = document.querySelector(`[data-s5target="${k}"]`); if (!t) return;
    document.querySelectorAll(".s5-hintglow").forEach(e => e.classList.remove("s5-hintglow"));
    t.classList.add("s5-hintglow");
    const [, name, mean] = SIGNS.find(x => x[0] === k);
    hush(); say(`${name}. ${mean}`, NARR);
  }
  // drag a name tile onto a sign (mouse, touch or pen)
  let drag = null;
  document.addEventListener("pointerdown", e => {
    const t = e.target.closest("[data-s5tile]"); if (!t || e.button > 0) return;
    drag = { el: t, k: t.dataset.s5tile, x: e.clientX, y: e.clientY, ghost: null, id: e.pointerId };
  });
  document.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.ghost){
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      const r = drag.el.getBoundingClientRect();
      const g = drag.el.cloneNode(true); g.className = "s5-tile s5-ghost"; g.style.width = r.width + "px";
      g.style.left = r.left + "px"; g.style.top = r.top + "px"; drag.dx = e.clientX - r.left; drag.dy = e.clientY - r.top;
      document.body.appendChild(g); drag.ghost = g; drag.el.classList.add("lifted"); hush(); sfx("lift");
    }
    e.preventDefault();
    drag.ghost.style.left = (e.clientX - drag.dx) + "px"; drag.ghost.style.top = (e.clientY - drag.dy) + "px";
    document.querySelectorAll(".s5-target.over").forEach(x => x.classList.remove("over"));
    drag.ghost.style.display = "none";
    const under = document.elementFromPoint(e.clientX, e.clientY);
    drag.ghost.style.display = "";
    const tg = under && under.closest("[data-s5target]:not(.ok)"); if (tg) tg.classList.add("over");
  }, { passive: false });
  document.addEventListener("pointerup", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    document.querySelectorAll(".s5-target.over").forEach(x => x.classList.remove("over"));
    if (!d.ghost) return;   // a tap: handled by the click below
    d.ghost.style.display = "none";
    const under = document.elementFromPoint(e.clientX, e.clientY), tg = under && under.closest("[data-s5target]:not(.ok)");
    d.suppress = true; suppressClick = Date.now();
    if (tg){ d.ghost.remove(); d.el.classList.remove("lifted"); tryMatch(d.k, tg.dataset.s5target); return; }
    // dropped somewhere else: the tile goes back to its place
    sfx("drop"); d.ghost.style.display = "";
    const r = d.el.getBoundingClientRect();
    d.ghost.animate([{ left: d.ghost.style.left, top: d.ghost.style.top }, { left: r.left + "px", top: r.top + "px" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }).finished.catch(() => {}).then(() => { d.ghost.remove(); d.el.classList.remove("lifted"); });
  });
  document.addEventListener("pointercancel", () => { if (drag && drag.ghost){ drag.ghost.remove(); drag.el.classList.remove("lifted"); } drag = null; });
  let suppressClick = 0;

  /* =========================================================
     THE NARRATOR PRESENTS (reference: segment-6.vercel.app)
     While she reads an instruction: the page blurs a little, the instruction stays sharp
     with a blue ring, she stands at the bottom left, and a caption bar shows her words,
     each word lighting up as it is said. Feedback comes in a slim bar along the bottom.
     ========================================================= */
  const pres = document.createElement("div"); pres.className = "s5-presenter"; pres.setAttribute("aria-hidden", "true");
  pres.innerHTML = `<img src="${A}narr2.png" alt="">`;
  const capBar = document.createElement("div"); capBar.className = "s5-capbar"; capBar.setAttribute("aria-hidden", "true");
  const fbBar = document.createElement("div"); fbBar.className = "s5-fb"; fbBar.hidden = true; fbBar.setAttribute("role", "status");
  fbBar.innerHTML = `<span class="s5-fb-badge"></span><p><b class="s5-fb-t"></b><span class="s5-fb-m"></span></p>`;
  document.body.append(pres, capBar, fbBar);
  let narTok = 0;
  function narrate(text, focusEl, pose = 2){
    const tok = ++narTok;
    if (!text || view().hidden){ return Promise.resolve(true); }
    pres.querySelector("img").src = `${A}narr${pose}.png`;
    capBar.innerHTML = String(text).split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : `<span class="w">${esc(w)}</span>`).join("");
    document.body.classList.add("s5-nar");
    pres.classList.add("on"); capBar.classList.add("on");
    document.querySelectorAll(".s5-focus").forEach(e => e.classList.remove("s5-focus"));
    if (focusEl) focusEl.classList.add("s5-focus");
    const spoken = say(text, NARR), words = [...capBar.querySelectorAll(".w")], t0 = performance.now(), est = 700 + words.length * 360, a = voAudio;
    const step = () => {
      if (tok !== narTok) return;
      const f = a && a.duration ? a.currentTime / a.duration : (performance.now() - t0) / est;
      const k = Math.min(words.length - 1, Math.floor(f * words.length * 1.02));
      words.forEach((w, i) => { w.classList.toggle("on", i === k); });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return spoken.then(r => { if (tok === narTok) endNarr(); return r; });
  }
  function endNarr(){
    narTok++;
    document.body.classList.remove("s5-nar", "s5-fbnar");
    pres.classList.remove("on"); capBar.classList.remove("on");
    document.querySelectorAll(".s5-focus").forEach(e => e.classList.remove("s5-focus"));
  }
  const BULB = svg('<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>');
  const FB_ICON = { good: ICON.check, fix: BULB, show: BULB, info: ICON.info };
  // the feedback bar; the narrator says it, standing at its left
  function showFb(kind, title, text, speak = true){
    fbBar.className = `s5-fb ${kind}`; fbBar.hidden = false;
    fbBar.querySelector(".s5-fb-badge").innerHTML = FB_ICON[kind] || "";
    fbBar.querySelector(".s5-fb-t").textContent = title;
    fbBar.querySelector(".s5-fb-m").textContent = text || "";
    fbBar.classList.remove("pop"); void fbBar.offsetWidth; fbBar.classList.add("pop");
    if (!speak || !text) return Promise.resolve(true);
    const tok = ++narTok;
    pres.querySelector("img").src = `${A}narr${kind === "fix" ? 3 : 4}.png`;
    document.body.classList.add("s5-fbnar"); pres.classList.add("on");
    return say(typeof speak === "string" ? speak : text, NARR).then(r => { if (tok === narTok){ document.body.classList.remove("s5-fbnar"); pres.classList.remove("on"); } return r; });
  }
  function hideFb(){ fbBar.hidden = true; document.body.classList.remove("s5-fbnar"); }
  // the instruction of each screen, by its Listen id (the header speaker reads it again)
  const INSTR_TEXT = {};

  /* =========================================================
     HEADER ROW (reference design): back · dots · stop name ……… pause · listen · timer
     ========================================================= */
  const ICON_PAUSE2 = svg('<rect x="6.5" y="5" width="3.6" height="14" rx="1.3" fill="currentColor" stroke="none"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.3" fill="currentColor" stroke="none"/>');
  const ICON_PLAY2 = svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>');
  const head = document.createElement("div"); head.className = "s5-head"; head.hidden = true;
  head.innerHTML = `<h1 class="s5-htitle" id="s5HTitle"></h1>`;
  const ctl = document.createElement("div"); ctl.className = "s5-ctl"; ctl.hidden = true;
  ctl.innerHTML = `<button type="button" class="s5-cbtn" id="s5Pause" aria-label="Pause" title="Pause">${ICON_PAUSE2}</button><button type="button" class="s5-cbtn" id="s5Speak" aria-label="Listen to the instruction" title="Listen">${ICON.speaker}</button>`;
  const pauseCard = document.createElement("div"); pauseCard.className = "s5-pausecard"; pauseCard.hidden = true;
  pauseCard.innerHTML = `<div><b>Paused</b><span>Take your time. The clock has stopped.</span><button type="button" class="primary" id="s5Resume">${ICON_PLAY2} Resume</button><button type="button" class="ghost" id="s5PauseHome">Back to the roadmap</button></div>`;
  document.body.append(head, ctl, pauseCard);
  function placeHead(){
    const on = !!cur() && !view().hidden;
    head.hidden = ctl.hidden = !on || innerWidth <= 900;
    document.body.classList.toggle("s5-hdr", on);
    if (!on){ if (ST.paused) setPaused(false); return; }
    const t = $("s5HTitle"), name = taskName(STASKS[sCurrent]); if (t.textContent !== name) t.textContent = name;
    if (head.hidden) return;
    const bb = $("backBtn").getBoundingClientRect(), dr = !dotsEl.hidden && dotsEl.getBoundingClientRect();
    head.style.left = Math.round((dr && dr.width ? dr.right : bb.right) + 22) + "px";
    head.style.top = Math.round(bb.top + bb.height / 2) + "px";
    const tm = $("lvTimer").getBoundingClientRect();
    ctl.style.right = Math.round(innerWidth - tm.left + 12) + "px";
    ctl.style.top = Math.round(tm.top + tm.height / 2) + "px";
  }
  const _sv = showView; showView = function(){ _sv.apply(this, arguments); requestAnimationFrame(placeHead); };
  const _rd = renderDots; renderDots = function(){ _rd.apply(this, arguments); placeHead(); };
  // pause: everything stops (voice, story, clock, automatic moves) until Resume
  ST.paused = false;
  function setPaused(on){
    ST.paused = !!on;
    pauseCard.hidden = !on; document.body.classList.toggle("s5-paused", !!on);
    const b = $("s5Pause"); b.innerHTML = on ? ICON_PLAY2 : ICON_PAUSE2; b.setAttribute("aria-label", on ? "Resume" : "Pause"); b.title = on ? "Resume" : "Pause"; b.classList.toggle("on", !!on);
    const inIntro = !!intro && intro.state !== "story";
    if (on){ hush(); if (inIntro) intro.pause(); if (cur() === "story" && ST.story.playing) pauseFilm(); }
    else if (inIntro) intro.resume();
    else if (cur() === "story" && !ST.story.ended && !ST.story.playing && !view().hidden) playFilm();
    lvRender();
  }
  $("s5Pause").addEventListener("click", () => setPaused(!ST.paused));
  $("s5Resume").addEventListener("click", () => setPaused(false));
  $("s5PauseHome").addEventListener("click", () => { setPaused(false); cancelIntro(); clearHint(); hush(); window.goHome(); });

  /* ---------- Hint (DESIGN.md §2): only after the first wrong try; a small Swiftee with the word "Hint" ---------- */
  const HINT = { key: "", run: null };
  const hintBtn = document.createElement("button");
  hintBtn.type = "button"; hintBtn.className = "s5-hintbtn"; hintBtn.hidden = true; hintBtn.title = "Hint";
  hintBtn.innerHTML = `<span class="s5-hintbird"></span><b>Hint</b>`;
  ctl.prepend(hintBtn);
  let hintBird = null;
  function offerHint(key, mood, run){
    HINT.run = run;
    if (HINT.key === key && !hintBtn.hidden) return;
    HINT.key = key;
    if (hintBird) hintBird.destroy();
    hintBird = window.Swiftee ? window.Swiftee.mount(hintBtn.querySelector(".s5-hintbird"), mood || "curious", { size: 44 }) : null;
    hintBtn.hidden = false; hintBtn.classList.remove("pop"); void hintBtn.offsetWidth; hintBtn.classList.add("pop");
    placeHead();
  }
  function clearHint(){
    HINT.key = ""; HINT.run = null;
    if (!hintBtn.hidden){ hintBtn.hidden = true; placeHead(); }
    if (hintBird){ hintBird.destroy(); hintBird = null; }
    document.querySelectorAll(".s5-hintglow").forEach(e => e.classList.remove("s5-hintglow"));
  }
  hintBtn.addEventListener("click", () => { if (!HINT.run) return; sfx("tap"); if (hintBird) hintBird.play("happy", { hold: 1800 }); HINT.run(); });

  /* ---------- Time is up (DESIGN.md §2): at 0 a pop-up, and the stage starts again ---------- */
  const timeCard = document.createElement("div"); timeCard.className = "s5-pausecard s5-popcard"; timeCard.hidden = true;
  timeCard.innerHTML = `<div><span class="s5-popbird"></span><b>Time is up</b><span>Let's start this stage again.</span><button type="button" class="primary" id="s5Again">Start again</button></div>`;
  document.body.appendChild(timeCard);
  let timeBird = null;
  function timeUp(){
    if (ST.timeUp || !cur() || view().hidden) return;
    ST.timeUp = true; hush(); cancelIntro(); clearHint(); hideFb();
    if (cur() === "story" && ST.story.playing) pauseFilm();
    timeCard.hidden = false; sfx("wrong");
    if (window.Swiftee){ if (timeBird) timeBird.destroy(); timeBird = window.Swiftee.mount(timeCard.querySelector(".s5-popbird"), "surprised", { size: 120 }); }
  }
  $("s5Again").addEventListener("click", () => {
    const k = cur(); timeCard.hidden = true; ST.timeUp = false; if (timeBird){ timeBird.destroy(); timeBird = null; }
    if (!k) return;
    lvUsed[sCurrent] = 0; ST[k] = fresh[k]();
    if (k === "story") ST.story.phase = "story"; else ST[k].opened = true;   // straight back to the stage's first screen
    draw();
  });

  /* ---------- stage done / segment complete (DESIGN.md §5): a pop-up with Swiftee celebrating; it moves on by itself ---------- */
  function celebrate(title, sub, then, ms = 2800){
    const pop = document.createElement("div"); pop.className = "s5-pausecard s5-popcard s5-donecard";
    pop.innerHTML = `<div><span class="s5-popbird"></span><b>${esc(title)}</b><span>${esc(sub)}</span></div>`;
    document.body.appendChild(pop); sfx("complete");
    const bird = window.Swiftee ? window.Swiftee.mount(pop.querySelector(".s5-popbird"), "celebrating", { size: 150 }) : null;
    setTimeout(() => { pop.classList.add("out"); setTimeout(() => { if (bird) bird.destroy(); pop.remove(); then(); }, 320); }, ms);
  }
  if (window.Swiftee) window.Swiftee.preload("celebrate_start", "celebrating", "flapping", "blinking");
  // listen: the instruction of the screen that is open
  const spk = $("s5Speak");
  spk.addEventListener("click", () => {
    if (intro && intro.state === "intro"){ if (ST.paused) setPaused(false); intro.replay(); return; }
    const b = document.querySelector(".s5-instr [data-s5play]"); if (!b || !PLAY[b.dataset.s5play]) return;
    if (spk.classList.contains("on")){ hush(); spk.classList.remove("on"); return; }
    if (ST.paused) setPaused(false);
    hush(); spk.classList.add("on");
    const ib = b.closest(".s5-instr"), t = INSTR_TEXT[b.dataset.s5play];
    (t ? narrate(t, ib) : PLAY[b.dataset.s5play]()).then(() => spk.classList.remove("on"));
  });
  const _tick5 = lvTick;
  lvTick = function(){ if (ST.paused || ST.timeUp){ lvLast = performance.now(); return; } return _tick5.apply(this, arguments); };

  /* =========================================================
     CLICKS
     ========================================================= */
  document.addEventListener("click", e => {
    if (!cur()) return;
    const T = e.target;
    // next stop
    const nx = T.closest("[data-s5next]"); if (nx){ goNext(nx.dataset.s5next); return; }
    // Stop 1
    if (T.closest("[data-s5replay]")){ ST.story = Object.assign(fresh.story(), { phase: "story" }); drawStory(); return; }
    // Stop 2
    const xp = T.closest("[data-s5xp]");
    if (xp && !ST.turn.pick){
      sfx("correct"); ST.turn.pick = xp.dataset.s5xp; hush(); drawTurn(); lvRender();
      const to = ST.turn.pick === "never" ? "bridge" : "reflect";   // "Never happened to me" skips the reflection
      autoNext(showFb("good", "Thank you!", TURN.askFb), () => cur() === "turn" && ST.turn.step === "ask", () => { ST.turn.step = to; drawTurn(); lvRender(); });
      return;
    }
    const tn = T.closest("[data-s5turn]");
    if (tn){ hush(); const ta = $("s5Note"); if (ta) ST.turn.note = ta.value; ST.turn.step = tn.dataset.s5turn; drawTurn(); lvRender(); return; }
    if (T.closest("[data-s5turndone]")){
      const ta = $("s5Note"); if (ta) ST.turn.note = ta.value;
      const b = T.closest("[data-s5turndone]"); b.disabled = true; sfx("correct");
      autoNext(showFb("good", "Well done!", TURN.reflectFb), () => cur() === "turn" && ST.turn.step === "reflect", () => { ST.turn.step = "bridge"; drawTurn(); lvRender(); });
      return;
    }
    const rb = T.closest("[data-s5rec]"); if (rb){ toggleRec(rb); return; }
    // Stop 3
    const rs = T.closest("[data-s5read]");
    if (rs){ hush(); closeDrawer(); const s = ST.read; s.step = rs.dataset.s5read; if (s.step === "q"){ s.q = s.solved.findIndex(x => !x); if (s.q < 0) s.q = 0; s.sel = []; } drawRead(); lvRender(); return; }
    const g = T.closest("[data-s5g]"); if (g){ if (g.classList.contains("open")) closeGloss(); else openGloss(g); return; }
    const gs = T.closest("[data-s5gsay]"); if (gs){ const [w, m] = READ.gloss[+gs.dataset.s5gsay]; hush(); gs.classList.add("on"); say(`${w}. ${m}`, NARR).then(() => gs.classList.remove("on")); return; }
    const ls = T.closest("[data-s5listen]"); if (ls){ listen(ls); return; }
    const op = T.closest("[data-s5opt]");
    if (op && cur() === "read"){
      const s = ST.read, q = READ.qs[s.q], i = +op.dataset.s5opt;
      if (q.type === "two"){
        s.sel = s.sel.includes(i) ? s.sel.filter(x => x !== i) : s.sel.concat(i).slice(-2); sfx("select");
        document.querySelectorAll(".s5-scard").forEach(b => { const on = s.sel.includes(+b.dataset.s5opt); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.classList.remove("wrong"); });
        const c = document.querySelector(".s5-count"); if (c) c.textContent = `${s.sel.length} of 2 selected`;
        const sb = document.querySelector("[data-s5submit]"); if (sb) sb.disabled = s.sel.length !== 2;
        return;
      }
      document.querySelectorAll("[data-s5opt]").forEach(b => { b.setAttribute("aria-checked", b === op); b.classList.remove("wrong"); });
      const ok = q.ok.includes(i);
      if (ok){ op.classList.add("right"); op.closest(".s2-opts").classList.add("locked"); }
      else { op.classList.remove("wrong"); void op.offsetWidth; op.classList.add("wrong"); }
      answer(ok, q);
      return;
    }
    if (T.closest("[data-s5submit]")){
      const s = ST.read, q = READ.qs[s.q], ok = s.sel.length === 2 && q.ok.every(i => s.sel.includes(i));
      if (!ok) document.querySelectorAll(".s5-scard.on").forEach(b => { if (!q.ok.includes(+b.dataset.s5opt)){ b.classList.remove("wrong"); void b.offsetWidth; b.classList.add("wrong"); } });
      answer(ok, q);
      return;
    }
    // Stop 4
    const fl = T.closest("[data-s5flip]");
    if (fl){
      const k = fl.dataset.s5flip, sg = SIGNS.find(x => x[0] === k), open = !fl.classList.contains("open");
      fl.classList.toggle("open", open); fl.setAttribute("aria-pressed", open); sfx("flip");
      if (open){
        hush(); ST.signs.last = k;
        const big = $("s5Big"); if (big){ big.innerHTML = bigSign(k); }
        const spoken = say(`${sg[1]}. ${sg[2]}`, NARR);
        if (!ST.signs.seen.has(k)){
          ST.signs.seen.add(k); fl.classList.add("seen");
          const sl = fl.querySelector(".front .s5-slot"); if (sl) sl.innerHTML = seenSlot(sg[1]);   // explored: the green name bar, as when matched
          const n = ST.signs.seen.size, c = $("s5Seen"); if (c) c.textContent = `Explored ${n} of ${SIGNS.length}`;
          lvRender();
          if (n >= SIGNS.length) autoNext(spoken, () => cur() === "signs" && ST.signs.step === "gallery", toMatch);
        }
      }
      return;
    }
    const hs = T.closest("[data-s5say]");
    if (hs){ const sg = SIGNS.find(x => x[0] === hs.dataset.s5say); hush(); hs.classList.add("on"); say(`${sg[1]}. ${sg[2]}`, NARR).then(() => hs.classList.remove("on")); return; }
    const sgo = T.closest("[data-s5signs]");
    if (sgo){ if (sgo.dataset.s5signs === "match") toMatch(); else toGrammar(); return; }
    if (T.closest("[data-s5reset]")){ sfx("tap"); hush(); ST.signs.matched = new Set(); ST.signs.tile = null; tileOrder = shuffle(SHUF); drawSigns(); lvRender(); return; }
    if (Date.now() - suppressClick < 300 && T.closest("[data-s5tile], [data-s5target]")) return;   // the end of a drag, not a tap
    const tile = T.closest("[data-s5tile]");
    if (tile){
      const k = tile.dataset.s5tile; ST.signs.tile = ST.signs.tile === k ? null : k; sfx("select");
      document.querySelectorAll(".s5-tile").forEach(b => b.classList.toggle("sel", b.dataset.s5tile === ST.signs.tile));
      return;
    }
    const tg = T.closest("[data-s5target]");
    if (tg && !tg.classList.contains("ok")){
      if (ST.signs.tile) tryMatch(ST.signs.tile, tg.dataset.s5target);
      else showFb("info", "Tip", "Tap a name first, then tap its sign.", false);
      return;
    }
    // a tap anywhere else closes a glossary meaning
    if (!T.closest(".s5-gpop")) closeGloss();
  });
  document.addEventListener("input", e => { if (e.target.id === "s5Note") ST.turn.note = e.target.value; });
  document.addEventListener("click", e => {
    const b = e.target.closest("button.primary, button.ghost, .ov-go, .s5-play, .s5-gsay, #backBtn, .rm-step button");
    if (b && !b.disabled && !b.matches("[data-s5submit], [data-s5turndone]")) sfx("tap");
  }, true);
  // Esc closes the passage drawer or a meaning before it leaves the stop
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (document.querySelector(".s5-gpop")){ e.stopImmediatePropagation(); closeGloss(); return; }
    if (document.querySelector(".s5-drawer")){ e.stopImmediatePropagation(); closeDrawer(); }
  }, true);
  // Space is only for the template's recorder, which this segment doesn't use
  addEventListener("keydown", e => {
    if (e.code !== "Space" || !cur() || view().hidden) return;
    if (e.target.closest && e.target.closest("input, textarea, select, button, summary, [contenteditable]")) return;
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);

  /* ---------- the segment is finished: back to "Choose your segment" ---------- */
  function segmentDone(){
    sfx("complete");
    try { localStorage.setItem("cs-seg5-done", "1"); } catch (e) {}
    hush();
    ORDER.forEach(k => { if (!RESULTS["s:" + k]) RESULTS["s:" + k] = "1/1"; });
    const go = () => { segSel = ORDER[ORDER.length - 1]; window.goHome(); renderSTabs(); };   // back to the roadmap: every stop shows done
    celebrate("Segment 5 complete!", "Well done! You finished every stage.", go, 3400);
  }

  /* ---------- for the Dev map (tools/dev-map.js): jump straight to any screen; and every spoken line (make-vo.py) ---------- */
  window.__seg5 = {
    complete(){ window.openTask(ORDER[ORDER.length - 1]); setTimeout(segmentDone, 300); },
    lines(){
      const L = [], add = (who, t) => L.push([who.v, t]);
      SCENES.forEach(sc => sc.lines.forEach(([w, t]) => add(w, t)));
      [STORY_INS, CARD_INS].forEach(t => add(NARR, t));
      Object.values(TURN).forEach(t => add(NARR, t));
      [READ.intro, READ.title, READ.bridge].forEach(t => add(NARR, t));
      SENTS.flat().forEach(t => add(NARR, t));
      READ.gloss.forEach(([w, m]) => add(NARR, `${w}. ${m}`));
      READ.qs.forEach(q => [q.ask, q.right, q.wrong].forEach(t => add(NARR, t)));
      [GALLERY.intro, GALLERY.match, GALLERY.right, GALLERY.wrong, GALLERY.done, GALLERY.bridge].forEach(t => add(NARR, t));
      SIGNS.forEach(([, n, m]) => add(NARR, `${n}. ${m}`));
      Object.values(OPEN).forEach(o => add(NARR, o.line));
      READ.qs.forEach(q => add(NARR, q.reveal));
      return L;
    },
    set(k, part){
      hush(); closeDrawer();
      if (k === "s5story"){ ST.story = fresh.story(); if (part === "story") ST.story.phase = "story"; if (part === "end"){ ST.story.ended = true; ST.story.scene = SCENES.length - 1; } else ST.story.scene = +part || 0; }
      if (k === "s5turn"){ ST.turn = fresh.turn(); ST.turn.step = part; if (part !== "ask") ST.turn.pick = "room"; }
      if (k === "s5read"){ ST.read = fresh.read(); if (/^q\d$/.test(part)){ ST.read.step = "q"; ST.read.q = +part[1]; for (let i = 0; i < ST.read.q; i++){ ST.read.solved[i] = true; ST.read.tries[i] = 1; } } else ST.read.step = part; }
      if (k === "s5turn") ST.turn.opened = part !== "ask";
      if (k === "s5read") ST.read.opened = part !== "intro";
      if (k === "s5signs"){ ST.signs = fresh.signs(); ST.signs.opened = part !== "gallery"; if (part !== "gallery") SIGNS.forEach(x => ST.signs.seen.add(x[0])); ST.signs.step = part === "matchdone" ? "match" : part; if (part === "matchdone") SIGNS.forEach(x => ST.signs.matched.add(x[0])); if (part === "match") tileOrder = shuffle(SHUF); }
    },
  };
})();
