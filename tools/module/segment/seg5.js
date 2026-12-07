/* =========================================================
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
  const hush = () => { sayToken++; filmTok++; readTok++; stopVO(); try { TTS && TTS.cancel(); } catch(e){} document.querySelectorAll(".s5-play.on, .s5-listen.on").forEach(b => b.classList.remove("on")); };

  const NARR = { name: "Narrator", f: true, pitch: 1, v: "narr" };
  const ANANYA = { name: "Ananya", f: true, pitch: 1.15, v: "ananya" };
  const STAFF = { name: "Staff member", f: false, pitch: .9, v: "staff" };
  const sfx = name => { try { window.GameSFX && window.GameSFX.play(name); } catch(e){} };

  /* =========================================================
     CONTENT (from the sheet)
     ========================================================= */
  // Part 1 · Meet the scenario (rows 1.1–1.3). The video is played as a moving storyboard of the seven scene pictures.
  const SCENES = [
    { img: "s1", lines: [[NARR, "After registration, Ananya has a short break. She decides to visit the canteen."]] },
    { img: "s2", lines: [[ANANYA, "Excuse me, where is the canteen?"], [STAFF, "The canteen is next to the library, opposite the staff room."]] },
    { img: "s3", lines: [[NARR, "Ananya walks along the corridor, reading the signs as she goes."]], hold: 1800 },
    { img: "s4", lines: [[NARR, "She looks for the staff room to find the canteen opposite it."]], hold: 1800 },
    { img: "s5", lines: [[ANANYA, "The canteen should be opposite the staff room."]] },
    { img: "s6", lines: [[ANANYA, "Oh! This isn't the canteen."], [NARR, "Ananya was looking for the canteen, but she has misread the sign and reached the wrong room."]] },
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
    story: () => ({ scene: 0, line: 0, playing: false, ended: false }),
    turn: () => ({ step: "ask", pick: null, note: "", audio: null }),
    read: () => ({ step: "intro", q: 0, sel: [], solved: [], tries: [], wrongShown: false }),
    signs: () => ({ step: "gallery", seen: new Set(), matched: new Set(), wrong: 0, tile: null }),
  };
  const ST = { story: fresh.story(), turn: fresh.turn(), read: fresh.read(), signs: fresh.signs() };
  const cur = () => { const t = STASKS[sCurrent]; return t && t.s5 ? t.s5 : null; };

  // the clock runs only on practice screens; on watch / listen screens it waits (and the timer is faded)
  function observing(){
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

  const _overview = renderOverview;
  renderOverview = function(k){
    _overview(k);
    const t = STASKS[k], box = $("overview"); if (!t || !t.s5 || !box) return;
    const st = box.querySelector(".ov-stats");
    if (st) st.innerHTML = t.stats.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("");
  };

  const view = () => $("speakView");
  const box = () => $("sPromptBox");
  const setNoRec = on => view().classList.toggle("s2-norec", !!on);

  const _prompt = renderSPrompt;
  renderSPrompt = function(){
    const t = STASKS[sCurrent];
    view().classList.toggle("s5-on", !!(t && t.s5));
    if (!t || !t.s5){ setNoRec(false); hush(); return _prompt.apply(this, arguments); }
    setNoRec(true);
    $("sRubricInfo").innerHTML = "";
    draw();
    $("manualText").value = ""; $("manualSecs").value = "";
    $("sTitle").textContent = "Segment 5";
    if (typeof lvRender === "function"){ lvLast = performance.now(); lvRender(); }
  };
  function draw(){
    const k = cur(); if (!k) return;
    ({ story: drawStory, turn: drawTurn, read: drawRead, signs: drawSigns })[k]();
    queueMicrotask(() => { lvRender(); const pb = document.querySelector("#speakView .pane-body"); if (pb) pb.scrollTop = 0; });
  }
  // page title: "Segment 5" (the stop's name already shows in the notch above)
  const _rco = renderCutout; renderCutout = function(){ _rco.apply(this, arguments); if (cur()) $("sTitle").textContent = "Segment 5"; };

  // opening a stop that is already finished starts it again; re-opening the open stop redraws it
  const _open = openTask;
  openTask = function(k){
    const t = STASKS[k];
    if (t && t.s5){
      if (ST[t.s5].completed) ST[t.s5] = fresh[t.s5]();   // finished and moved on: play it again from the start
      if (k === sCurrent && !recState.on){ _open.apply(this, arguments); renderSPrompt(); return; }
    }
    return _open.apply(this, arguments);
  };
  // leaving a stop stops every voice
  $("backBtn").addEventListener("click", hush, true);
  const goNext = k => { hush(); const t = STASKS[k]; if (t && t.s5) ST[t.s5].completed = true; const n = nextOf(k); if (n) setTimeout(() => window.openTask(n), 60); else segmentDone(); };

  /* =========================================================
     DRAWING HELPERS
     ========================================================= */
  const PLAY = {};   // id -> () => Promise
  const playBtn = (id, label = "Listen") => `<button class="s2-play s5-play" type="button" data-s5play="${id}" aria-label="${esc(label)}" title="${esc(label)}">${ICON.speaker}</button>`;
  // the narrator (picture) and a speech bubble with a Listen button
  // the first time a line shows, typing dots come first; when the same screen is redrawn, it stays still
  const shown = new Set();
  const narr = (text, id, pose = 1, cls = "") => { const still = shown.has(id + text); shown.add(id + text); return `
    <div class="s5-narr ${cls} ${still ? "still" : ""}">
      <img class="s5-narr-img" src="${A}narr${pose}.png" alt="">
      <div class="s2-talk narr"><div class="s2-bubble" aria-label="Narrator">
        <i class="s2-typing" aria-hidden="true"><i></i><i></i><i></i></i><div class="s2-line">${esc(text)}</div>
        <div class="s2-tools">${playBtn(id)}</div>
      </div></div>
    </div>`; };
  const msg = (cls, html) => `<div class="s2-say show ${cls}" role="status">${html}</div>`;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-s5play]"); if (!b || !PLAY[b.dataset.s5play]) return;
    if (b.classList.contains("on")){ hush(); return; }
    hush(); b.classList.add("on"); PLAY[b.dataset.s5play]().then(() => b.classList.remove("on"));
  });
  // a narrator line that plays by itself when the screen opens
  function speakOnOpen(id, text, who = NARR){
    PLAY[id] = () => say(text, who);
    setTimeout(() => {
      if (view().hidden || !PLAY[id]) return;
      const b = document.querySelector(`[data-s5play="${id}"]`); if (!b) return;
      hush(); b.classList.add("on"); PLAY[id]().then(() => b.classList.remove("on"));
    }, 600);
  }
  function toast(text){
    const n = document.createElement("div"); n.className = "s2-toast"; n.textContent = text;
    document.body.appendChild(n); setTimeout(() => n.classList.add("show"), 20);
    setTimeout(() => { n.classList.remove("show"); setTimeout(() => n.remove(), 400); }, 3000);
  }

  /* =========================================================
     STOP 1 · MEET THE SCENARIO (watch)
     ========================================================= */
  let filmTok = 0;
  function drawStory(){
    const s = ST.story;
    box().innerHTML = `
      <div class="q-card s2-card s5-film-card">
        <div class="s5-film ${s.playing ? "" : "paused"} ${s.ended ? "ended" : ""}" id="s5Film">
          <div class="s5-frames">${SCENES.map((sc, i) => `<img src="${A}${sc.img}.jpg" alt="" class="${i === s.scene ? "on" : ""}" data-i="${i}" width="1400" height="788" decoding="async">`).join("")}</div>
          <div class="s5-cap" id="s5Cap" aria-live="polite"></div>
          <button class="s2-vbtn s5-fbtn" type="button" aria-label="Play">${ICON_PLAY}${ICON_PAUSE}</button>
          <ol class="s5-fprog" aria-hidden="true">${SCENES.map((_, i) => `<li class="${i < s.scene ? "done" : i === s.scene ? "now" : ""}"><i></i></li>`).join("")}</ol>
        </div>
        <div class="s2-next s5-after ${s.ended ? "s2-show" : "s2-wait"}">
          <p class="s2-ask">Ananya reached the wrong room. Has this ever happened to you?</p>
          <span class="s2-row s5-row">
            <button class="ghost" type="button" data-s5replay>${ICON.replay} Watch again</button>
            <button class="primary" type="button" data-s5next="s5story">Continue ${ICON.arrow}</button>
          </span>
        </div>
      </div>`;
    const film = $("s5Film");
    film.addEventListener("click", e => {
      if (e.target.closest(".s5-fprog")) return;
      if (ST.story.playing){ pauseFilm(); }
      else { if (ST.story.ended){ ST.story = fresh.story(); film.classList.remove("ended"); } playFilm(); }
      film.classList.remove("flash"); void film.offsetWidth; film.classList.add("flash");
    });
    if (s.ended){ showScene(SCENES.length - 1); return; }
    showScene(s.scene);
    setTimeout(() => { if (!view().hidden && cur() === "story" && !ST.story.playing && !ST.story.ended) playFilm(); }, 450);
  }
  function showScene(i){
    const film = $("s5Film"); if (!film) return;
    film.querySelectorAll(".s5-frames img").forEach(im => {
      const on = +im.dataset.i === i;
      if (on && !im.classList.contains("on")){ im.classList.remove("kb"); void im.offsetWidth; }
      im.classList.toggle("on", on); if (on) im.classList.add("kb");
    });
    film.querySelectorAll(".s5-fprog li").forEach((li, j) => { li.className = j < i ? "done" : j === i ? "now" : ""; });
  }
  function setCap(who, text){
    const c = $("s5Cap"); if (!c) return;
    c.innerHTML = text ? `<span class="s5-cap-in"><b>${esc(who.name)}</b>${esc(text)}</span>` : "";
  }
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
        const [who, text] = sc.lines[s.line];
        setCap(who, text);
        await Promise.all([say(text, who), wait(900 + nWords(text) * 330)]);
        if (!alive()) return;
        await wait(350); if (!alive()) return;
      }
      if (sc.hold){ await wait(sc.hold); if (!alive()) return; }
    }
    s.scene = SCENES.length - 1; s.playing = false; s.ended = true; sfx("complete");
    setCap({ name: "" }, ""); if (f) f.classList.add("paused", "ended");
    const nx = document.querySelector(".s5-after"); if (nx) nx.classList.replace("s2-wait", "s2-show");
    if (!RESULTS["s:s5story"]) RESULTS["s:s5story"] = "1/1";
    renderSTabs(); lvRender();
  }

  /* =========================================================
     STOP 2 · YOUR TURN (personal connection)
     ========================================================= */
  function drawTurn(){
    const s = ST.turn;
    if (s.step === "ask"){
      const picked = XP.find(x => x.key === s.pick);
      box().innerHTML = `
        <div class="q-card s2-card">
          ${narr(TURN.ask, "turnAsk", 2)}
          <p class="s2-big s5-q">Have you ever gone to the wrong place by mistake?</p>
          <div class="s5-xp" role="radiogroup" aria-label="Choose one">${XP.map(x => `
            <button type="button" role="radio" class="s5-xcard ${s.pick === x.key ? "on" : ""}" data-s5xp="${x.key}" aria-checked="${s.pick === x.key}">
              <img src="${A}${x.img}.jpg" alt="" width="216" height="116"><b>${esc(x.label)}</b>${s.pick === x.key ? `<span class="s2-pok">${ICON.check}</span>` : ""}
            </button>`).join("")}</div>
          ${picked ? `<div class="s2-row s2-between s5-fbrow">${msg("ok", esc(TURN.askFb))}<button class="primary" type="button" data-s5turn="${s.pick === "never" ? "bridge" : "reflect"}">Continue ${ICON.arrow}</button></div>` : ""}
        </div>`;
      if (!picked) speakOnOpen("turnAsk", TURN.ask);
      return;
    }
    if (s.step === "reflect"){
      const x = XP.find(v => v.key === s.pick) || XP[0];
      box().innerHTML = `
        <div class="q-card s2-card">
          ${narr(TURN.reflect, "turnRef", 3)}
          <div class="s5-ref">
            <div class="s5-xcard on s5-xmini" aria-hidden="true"><img src="${A}${x.img}.jpg" alt=""><b>${esc(x.label)}</b></div>
            <div class="s5-refmain">
              <p class="s2-big s5-q">What happened? What caused the confusion?</p>
              <textarea id="s5Note" rows="3" maxlength="400" placeholder="Type here, or record your answer.">${esc(s.note)}</textarea>
              <div class="s5-recrow">
                <button class="ghost s5-rec ${s.audio ? "has" : ""}" type="button" data-s5rec>${ICON.mic}<span>${s.audio ? "Record again" : "Record"}</span></button>
                ${s.audio ? `<audio class="s2-audio" controls src="${s.audio}"></audio>` : ""}
                <span class="s5-opt">Optional · not marked</span>
              </div>
            </div>
          </div>
          <div class="s2-row s2-between">
            <span class="s5-say-slot"></span>
            <span class="s2-row s5-row"><button class="ghost" type="button" data-s5turn="bridge">Skip</button><button class="primary" type="button" data-s5turndone>Done ${ICON.arrow}</button></span>
          </div>
        </div>`;
      speakOnOpen("turnRef", TURN.reflect);
      return;
    }
    // bridge to the reading card (watch and listen)
    box().innerHTML = `
      <div class="q-card s2-card">
        ${narr(TURN.bridge, "turnBridge", 2)}
        <div class="s5-bridge">
          <figure class="s5-fig"><img src="${A}s7.jpg" alt="Two handwritten signs: Staff Room and Store Room"></figure>
          <figure class="s5-fig s5-late"><img src="${A}signs.png" alt="Common signs: Stop, Give Way, U-turn, Reception, Exit, No Entry, Wet Floor, Silence"></figure>
        </div>
        <div class="s2-next s2-show">
          <p class="s5-kicker">Up next</p>
          <p class="s2-big s5-title">${esc(READ.title)}</p>
          <button class="primary s2-go" type="button" data-s5next="s5turn">Continue ${ICON.arrow}</button>
        </div>
      </div>`;
    if (!RESULTS["s:s5turn"]) { RESULTS["s:s5turn"] = "1/1"; renderSTabs(); }
    speakOnOpen("turnBridge", TURN.bridge);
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
      if (slot) slot.innerHTML = msg("warn", "The microphone isn't available here. You can type your answer instead.");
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
  const readingCard = (inDrawer = false) => `
    <article class="s5-reading ${inDrawer ? "in-drawer" : ""}" aria-labelledby="${inDrawer ? "s5RtD" : "s5Rt"}">
      <div class="s5-rhead"><img src="${A}signs.png" alt="" width="298" height="245"></div>
      <div class="s5-rtop">
        <h2 id="${inDrawer ? "s5RtD" : "s5Rt"}">${esc(READ.title)}</h2>
        <button type="button" class="ghost s5-listen" data-s5listen>${ICON.speaker}<span>Listen</span></button>
      </div>
      <div class="s5-passage">${passageHTML()}</div>
      ${glossHTML()}
    </article>`;

  function drawRead(){
    const s = ST.read;
    closeGloss();
    if (s.step === "intro"){
      box().innerHTML = `
        <div class="q-card s2-card">
          ${narr(READ.intro, "readIntro", 2)}
          <div class="s5-bridge one"><figure class="s5-fig s5-pop"><img src="${A}signs.png" alt="Common signs: Stop, Give Way, U-turn, Exit, No Entry, Wet Floor, Reception and Silence"></figure></div>
          <div class="s2-next s2-show">
            <p class="s2-big s5-title">${esc(READ.title)}</p>
            <button class="primary s2-go" type="button" data-s5read="card">Start reading ${ICON.arrow}</button>
          </div>
        </div>`;
      speakOnOpen("readIntro", READ.intro);
      return;
    }
    if (s.step === "card"){
      box().innerHTML = `
        <div class="s5-readwrap" data-nofit>
          ${readingCard()}
          <div class="s5-stick"><span>Then 3 questions</span><button class="primary" type="button" data-s5read="q">Answer the questions ${ICON.arrow}</button></div>
        </div>`;
      return;
    }
    if (s.step === "q"){ drawQ(); return; }
    // bridge to the sign gallery
    const first = READ.qs.filter((_, i) => s.tries[i] === 1).length;
    box().innerHTML = `
      <div class="q-card s2-card">
        <div class="s5-score"><span class="s2-ok">${ICON.check}</span><span><b>Reading done.</b> ${first} of ${READ.qs.length} right on the first try.</span></div>
        ${narr(READ.bridge, "readBridge", 4)}
        <div class="s5-chips" aria-hidden="true">${["exit", "noentry", "wetfloor", "reception", "silence"].map((k, i) => `<span style="--i:${i}">${signSVG(k)}</span>`).join("")}</div>
        <div class="s2-next s2-show">
          <p class="s5-kicker">Up next</p>
          <p class="s2-big s5-title">Explore everyday signs.</p>
          <button class="primary s2-go" type="button" data-s5next="s5read">Continue ${ICON.arrow}</button>
        </div>
      </div>`;
    speakOnOpen("readBridge", READ.bridge);
  }
  function drawQ(){
    const s = ST.read, q = READ.qs[s.q], solved = !!s.solved[s.q], id = "q" + s.q;
    queueMicrotask(() => shown.add(id));
    PLAY[id] = () => say(q.ask, NARR);
    const L = "ABCD";
    const opts = q.type === "two"
      ? `<div class="s5-signpick ${solved ? "locked" : ""}" role="group" aria-label="Signs">${q.options.map(([k, name], i) => {
          const on = solved ? q.ok.includes(i) : s.sel.includes(i);
          return `<button type="button" class="s5-scard ${on ? "on" : ""} ${solved && q.ok.includes(i) ? "right" : ""}" data-s5opt="${i}" aria-pressed="${on}" ${solved ? "disabled" : ""}>
            ${signSVG(k, name)}<b>${esc(name)}</b><span class="s5-tick">${ICON.check}</span></button>`; }).join("")}</div>`
      : `<div class="s2-opts ${solved ? "locked" : ""}" role="radiogroup">${q.options.map((o, i) => `<button type="button" role="radio" class="s2-opt ${solved && q.ok.includes(i) ? "right" : ""}" data-s5opt="${i}" aria-checked="${solved && q.ok.includes(i)}" ${solved ? "disabled" : ""}><span class="s2-l">${L[i]}</span>${esc(o)}</button>`).join("")}</div>`;
    box().innerHTML = `
      <div class="q-card s2-card s5-qcard">
        <div class="s5-qtop">
          <span class="s5-of">Question ${s.q + 1} of ${READ.qs.length}</span>
          <button type="button" class="ghost s5-showtext" data-s5drawer>${ICON.book}<span>Show text</span></button>
        </div>
        <div class="s2-talk narr ${shown.has(id) ? "still" : ""}"><div class="s2-bubble"><i class="s2-typing" aria-hidden="true"><i></i><i></i><i></i></i><div class="s2-line s5-qline">${esc(q.ask)}</div><div class="s2-tools">${playBtn(id)}</div></div></div>
        ${q.img ? `<figure class="s5-fig s5-qimg"><img src="${A}${q.img}.jpg" alt="Two handwritten signs that look alike: Staff Room and Store Room"></figure>` : ""}
        ${q.ost ? `<p class="s2-ask">${esc(q.ost)}</p>` : `<p class="s2-ask">Read the question and select the correct answer.</p>`}
        ${opts}
        ${solved ? `
          <div class="s2-row s2-between"><span class="s2-okline"><span class="s2-ok">${ICON.check}</span>${esc(q.right)}</span>
            <button class="primary" type="button" data-s5qnext>${s.q < READ.qs.length - 1 ? "Next" : "Finish"} ${ICON.arrow}</button></div>`
          : `${q.type === "two" ? `<div class="s2-row s2-between"><span class="s5-count">${s.sel.length} of 2 selected</span><button class="primary" type="button" data-s5submit ${s.sel.length === 2 ? "" : "disabled"}>Submit</button></div>` : ""}
             <div class="s2-say" role="status"></div>`}
      </div>`;
    if (!solved) setTimeout(() => { if (!view().hidden && cur() === "read" && ST.read.step === "q" && ST.read.q === s.q){ const b = document.querySelector(`[data-s5play="${id}"]`); if (b){ hush(); b.classList.add("on"); PLAY[id]().then(() => b.classList.remove("on")); } } }, 550);
  }
  function answer(ok, q){
    sfx(ok ? "correct" : "wrong");
    const s = ST.read, m = document.querySelector(".s2-say");
    s.tries[s.q] = (s.tries[s.q] || 0) + 1;
    if (ok){
      s.solved[s.q] = true; s.sel = [];
      if (m){ m.className = "s2-say show ok"; m.innerHTML = `<b>${esc(q.right)}</b>`; }
      say(q.right, NARR); lvRender();
      const at = s.q; setTimeout(() => { if (ST.read.q === at && ST.read.step === "q") drawQ(); }, 1300);
      return;
    }
    if (m){ m.className = "s2-say show warn"; m.innerHTML = `<b>Not quite.</b> ${esc(q.wrong)}`; }
    say(q.wrong, NARR);
  }
  // passage drawer (the passage stays available during the questions)
  function openDrawer(){
    if (document.querySelector(".s5-drawer")) return;
    const d = document.createElement("div");
    d.className = "s5-drawer"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "The passage");
    d.innerHTML = `<div class="s5-dpanel"><button type="button" class="fb-close s5-dclose" aria-label="Close the passage">${ICON.x}</button>${readingCard(true)}</div>`;
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add("show"));
    d.addEventListener("click", e => { if (e.target === d || e.target.closest(".s5-dclose")) closeDrawer(); });
  }
  function closeDrawer(){ const d = document.querySelector(".s5-drawer"); if (!d) return; closeGloss(); readTok++; d.classList.remove("show"); setTimeout(() => d.remove(), 260); }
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
  function drawSigns(){
    const s = ST.signs;
    if (s.step === "gallery"){
      const n = s.seen.size, all = n >= SIGNS.length;
      box().innerHTML = `
        <div class="q-card s2-card">
          ${narr(GALLERY.intro, "galIntro", 2)}
          <div class="s2-ask-row"><p class="s2-ask">Explore the signs.</p><span class="s5-count" id="s5Seen">Explored ${n} of ${SIGNS.length}</span></div>
          <div class="s5-flips">${SIGNS.map(([k, name, mean]) => `
            <button type="button" class="s5-flip ${s.seen.has(k) ? "seen" : ""}" data-s5flip="${k}" aria-pressed="false" aria-label="${esc(name)} sign. Tap to see what it means.">
              <span class="s5-face front">${signSVG(k, name)}</span>
              <span class="s5-face back"><b>${esc(name)}</b><small>${esc(mean)}</small></span>
              <span class="s5-seen">${ICON.check}</span>
            </button>`).join("")}</div>
          <div class="s2-row s2-between">
            <span class="s5-hint">${all ? "You have seen all ten signs." : "Tap a card to flip it. Tap again to turn it back."}</span>
            <button class="primary" type="button" data-s5signs="match" ${all ? "" : "disabled"}>Start matching ${ICON.arrow}</button>
          </div>
        </div>`;
      speakOnOpen("galIntro", GALLERY.intro);
      return;
    }
    if (s.step === "match"){
      const n = s.matched.size, done = n >= SIGNS.length;
      box().innerHTML = `
        <div class="q-card s2-card s5-matchcard">
          <div class="s2-talk narr ${n ? "still" : ""}"><div class="s2-bubble"><i class="s2-typing" aria-hidden="true"><i></i><i></i><i></i></i><div class="s2-line">${esc(GALLERY.match)}</div><div class="s2-tools">${playBtn("matchIns")}</div></div></div>
          <div class="s2-ask-row"><p class="s2-ask">Match the signs. Drag a name onto its sign, or tap a name and then the sign.</p><span class="s5-count" id="s5Matched">Matched: <b>${n}</b> of ${SIGNS.length}</span></div>
          <div class="s5-targets">${SIGNS.map(([k, name]) => `
            <div class="s5-target ${s.matched.has(k) ? "ok" : ""}" data-s5target="${k}">
              ${signSVG(k, s.matched.has(k) ? name : "Sign")}
              <span class="s5-slot">${s.matched.has(k) ? `<b>${esc(name)}</b>` : ""}</span>
            </div>`).join("")}</div>
          <div class="s5-tray" aria-label="Names">${tileOrder.filter(k => !s.matched.has(k)).map(k => `<button type="button" class="s5-tile ${s.tile === k ? "sel" : ""}" data-s5tile="${k}">${esc(SIGNS.find(x => x[0] === k)[1])}</button>`).join("")}</div>
          ${done ? `<div class="s2-row s2-between">${msg("ok", `<b>${esc(GALLERY.done)}</b>`)}<button class="primary" type="button" data-s5signs="bridge">Continue ${ICON.arrow}</button></div>` : `<div class="s2-say" role="status"></div>`}
        </div>`;
      PLAY.matchIns = () => say(GALLERY.match, NARR);
      if (!n) speakOnOpen("matchIns", GALLERY.match);
      return;
    }
    // bridge to grammar (prepositions of place)
    box().innerHTML = `
      <div class="q-card s2-card">
        ${narr(GALLERY.bridge, "galBridge", 2)}
        <div class="s5-bridge one"><figure class="s5-fig s5-map"><img src="${A}map.png" alt="A map: the Canteen is next to the Library and opposite the Staff Room"></figure></div>
        <p class="s5-sentence">The canteen is <mark style="--d:.6s">next to</mark> the library, <mark style="--d:1.2s">opposite</mark> the staff room.</p>
        <div class="s2-next s2-show">
          <p class="s5-kicker">Up next · Grammar</p>
          <p class="s2-big s5-title">Words that show where things are</p>
          <button class="primary s2-go" type="button" data-s5next="s5signs">Finish ${ICON.arrow}</button>
        </div>
      </div>`;
    speakOnOpen("galBridge", GALLERY.bridge);
  }
  function tryMatch(tileKey, targetKey){
    const s = ST.signs, m = document.querySelector(".s2-say"), tgt = document.querySelector(`[data-s5target="${targetKey}"]`);
    s.tile = null;
    if (tileKey === targetKey){
      s.matched.add(tileKey);
      const done = s.matched.size >= SIGNS.length;
      if (done){
        sfx("complete");
        if (!RESULTS["s:s5signs"]) RESULTS["s:s5signs"] = `${Math.max(0, SIGNS.length - s.wrong)}/${SIGNS.length}`;
        renderSTabs(); drawSigns(); say(GALLERY.done, NARR); lvRender();
        return;
      }
      sfx("match");
      drawSigns();
      const t2 = document.querySelector(`[data-s5target="${targetKey}"]`); if (t2){ t2.classList.add("pop"); }
      const m2 = document.querySelector(".s2-say"); if (m2){ m2.className = "s2-say show ok"; m2.innerHTML = `<b>${esc(GALLERY.right)}</b>`; }
      say(GALLERY.right, NARR); lvRender();
      return;
    }
    s.wrong++; sfx("wrong");
    if (tgt){ tgt.classList.remove("wrong"); void tgt.offsetWidth; tgt.classList.add("wrong"); }
    document.querySelectorAll(".s5-tile.sel").forEach(b => b.classList.remove("sel"));
    if (m){ m.className = "s2-say show warn"; m.innerHTML = `<b>Not quite.</b> ${esc(GALLERY.wrong)}`; }
    say(GALLERY.wrong, NARR);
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
     CLICKS
     ========================================================= */
  document.addEventListener("click", e => {
    if (!cur()) return;
    const T = e.target;
    // next stop
    const nx = T.closest("[data-s5next]"); if (nx){ goNext(nx.dataset.s5next); return; }
    // Stop 1
    if (T.closest("[data-s5replay]")){ ST.story = fresh.story(); drawStory(); return; }
    // Stop 2
    const xp = T.closest("[data-s5xp]");
    if (xp){ sfx("select"); ST.turn.pick = xp.dataset.s5xp; hush(); drawTurn(); say(TURN.askFb, NARR); lvRender(); return; }
    const tn = T.closest("[data-s5turn]");
    if (tn){ hush(); const ta = $("s5Note"); if (ta) ST.turn.note = ta.value; ST.turn.step = tn.dataset.s5turn; drawTurn(); lvRender(); return; }
    if (T.closest("[data-s5turndone]")){
      const ta = $("s5Note"); if (ta) ST.turn.note = ta.value;
      const slot = document.querySelector(".s5-say-slot"); if (slot) slot.innerHTML = msg("ok", `<b>${esc(TURN.reflectFb)}</b>`);
      const b = T.closest("[data-s5turndone]"); b.disabled = true; sfx("correct");
      say(TURN.reflectFb, NARR).then(() => { if (cur() === "turn" && ST.turn.step === "reflect"){ ST.turn.step = "bridge"; drawTurn(); lvRender(); } });
      return;
    }
    const rb = T.closest("[data-s5rec]"); if (rb){ toggleRec(rb); return; }
    // Stop 3
    const rs = T.closest("[data-s5read]");
    if (rs){ hush(); closeDrawer(); const s = ST.read; s.step = rs.dataset.s5read; if (s.step === "q"){ s.q = s.solved.findIndex(x => !x); if (s.q < 0) s.q = 0; s.sel = []; } drawRead(); lvRender(); return; }
    const g = T.closest("[data-s5g]"); if (g){ if (g.classList.contains("open")) closeGloss(); else openGloss(g); return; }
    const gs = T.closest("[data-s5gsay]"); if (gs){ const [w, m] = READ.gloss[+gs.dataset.s5gsay]; hush(); gs.classList.add("on"); say(`${w}. ${m}`, NARR).then(() => gs.classList.remove("on")); return; }
    const ls = T.closest("[data-s5listen]"); if (ls){ listen(ls); return; }
    if (T.closest("[data-s5drawer]")){ openDrawer(); return; }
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
    if (T.closest("[data-s5qnext]")){
      hush(); const s = ST.read;
      if (s.q < READ.qs.length - 1){ s.q++; s.sel = []; drawQ(); }
      else {
        s.step = "bridge"; sfx("complete");
        RESULTS["s:s5read"] = `${READ.qs.filter((_, i) => s.tries[i] === 1).length}/${READ.qs.length}`;
        renderSTabs(); drawRead();
      }
      lvRender();
      return;
    }
    // Stop 4
    const fl = T.closest("[data-s5flip]");
    if (fl){
      const k = fl.dataset.s5flip, sg = SIGNS.find(x => x[0] === k), open = !fl.classList.contains("open");
      fl.classList.toggle("open", open); fl.setAttribute("aria-pressed", open); sfx("flip");
      if (open){
        hush(); say(`${sg[1]}. ${sg[2]}`, NARR);
        if (!ST.signs.seen.has(k)){
          ST.signs.seen.add(k); fl.classList.add("seen");
          const n = ST.signs.seen.size, c = $("s5Seen"); if (c) c.textContent = `Explored ${n} of ${SIGNS.length}`;
          if (n >= SIGNS.length){ const b = document.querySelector('[data-s5signs="match"]'); if (b) b.disabled = false; const h = document.querySelector(".s5-hint"); if (h) h.textContent = "You have seen all ten signs."; }
        }
      }
      return;
    }
    const sgo = T.closest("[data-s5signs]");
    if (sgo){ hush(); ST.signs.step = sgo.dataset.s5signs; if (ST.signs.step === "match"){ tileOrder = shuffle(SHUF); ST.signs.tile = null; } drawSigns(); lvRender(); return; }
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
      else { const m = document.querySelector(".s2-say"); if (m){ m.className = "s2-say show"; m.innerHTML = "Tap a name first, then tap its sign."; } }
      return;
    }
    // a tap anywhere else closes a glossary meaning
    if (!T.closest(".s5-gpop")) closeGloss();
  });
  document.addEventListener("input", e => { if (e.target.id === "s5Note") ST.turn.note = e.target.value; });
  document.addEventListener("click", e => {
    const b = e.target.closest("button.primary, button.ghost, .ov-go, .s5-play, .s5-gsay, #backBtn, .rm-step button, .s5-showtext, .s5-dclose");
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
    try { localStorage.setItem("cs-seg5-done", "1"); sessionStorage.setItem("cs-seg5-celebrate", "1"); } catch (e) {}
    hush();
    const go = () => { location.href = "../index.html"; };
    if (window.scBlack) window.scBlack("Segment 5 · Complete", "Well done!", () => setTimeout(go, 900));
    else go();
  }

  /* ---------- for the Dev map (tools/dev-map.js): jump straight to any screen; and every spoken line (make-vo.py) ---------- */
  window.__seg5 = {
    lines(){
      const L = [], add = (who, t) => L.push([who.v, t]);
      SCENES.forEach(sc => sc.lines.forEach(([w, t]) => add(w, t)));
      Object.values(TURN).forEach(t => add(NARR, t));
      [READ.intro, READ.title, READ.bridge].forEach(t => add(NARR, t));
      SENTS.flat().forEach(t => add(NARR, t));
      READ.gloss.forEach(([w, m]) => add(NARR, `${w}. ${m}`));
      READ.qs.forEach(q => [q.ask, q.right, q.wrong].forEach(t => add(NARR, t)));
      [GALLERY.intro, GALLERY.match, GALLERY.right, GALLERY.wrong, GALLERY.done, GALLERY.bridge].forEach(t => add(NARR, t));
      SIGNS.forEach(([, n, m]) => add(NARR, `${n}. ${m}`));
      return L;
    },
    set(k, part){
      hush(); closeDrawer();
      if (k === "s5story"){ ST.story = fresh.story(); if (part === "end"){ ST.story.ended = true; ST.story.scene = SCENES.length - 1; } else ST.story.scene = +part || 0; }
      if (k === "s5turn"){ ST.turn = fresh.turn(); ST.turn.step = part; if (part !== "ask") ST.turn.pick = "room"; }
      if (k === "s5read"){ ST.read = fresh.read(); if (/^q\d$/.test(part)){ ST.read.step = "q"; ST.read.q = +part[1]; for (let i = 0; i < ST.read.q; i++){ ST.read.solved[i] = true; ST.read.tries[i] = 1; } } else ST.read.step = part; }
      if (k === "s5signs"){ ST.signs = fresh.signs(); if (part !== "gallery") SIGNS.forEach(x => ST.signs.seen.add(x[0])); ST.signs.step = part === "matchdone" ? "match" : part; if (part === "matchdone") SIGNS.forEach(x => ST.signs.matched.add(x[0])); if (part === "match") tileOrder = shuffle(SHUF); }
    },
  };
})();
