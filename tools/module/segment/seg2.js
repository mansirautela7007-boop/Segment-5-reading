/* =========================================================
   seg2.js — Segment 2 content: "Making It Yours"
   Source: Level 1 Module 1 sheet, "Copy of Segment 2".
   Only the content inside Segment 2 changes. The map, the
   cards, the recorder, the feedback pop-up and every other part
   of the template are reused as they are.

   Stop 1 · Five situations   — watch Ananya's example, then speak in 5 places
   Stop 2 · Introduce someone — pick a person, introduce them, reflect
   Stop 3 · Spot the mistake  — listen, find what's wrong, see it fixed
   ========================================================= */
(function(){
  "use strict";

  /* ---------- small helpers ---------- */
  const lc = c => c.lc;
  const GREET = /\b(hello|hi|hey|namaste|good (morning|afternoon|evening)|welcome)\b/;
  const NAME = c => /\b(my name is|my name's|i am [A-Z]|i'm [A-Z]|myself [A-Z]|this is [A-Z]|call me)/.test(c.text) || /\b(my name is|my name's|myself|call me)\b/.test(c.lc);
  const CLOSE = /\b(nice to meet|pleased to meet|glad to meet|happy to meet|good to meet|thank you|thanks|looking forward)\b/;
  const pGreet = P("A greeting", c => GREET.test(lc(c)));
  const pName  = P("Your name", NAME);
  const pClose = P("A polite ending", c => CLOSE.test(lc(c)));

  /* ---------- simple line icons (same stroke style as the template's icons) ---------- */
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    hall:   svg('<rect x="3" y="4" width="18" height="10" rx="1.5"/><path d="M12 14v3M7 21l5-4 5 4"/>'),
    desk:   svg('<path d="M3 10h18v3H3zM5 13v7M19 13v7"/><circle cx="12" cy="5.5" r="2.5"/>'),
    class:  svg('<rect x="3" y="4" width="18" height="11" rx="1.5"/><path d="M7 8h7M7 11h4M8 20l2-5M16 20l-2-5"/>'),
    lab:    svg('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/>'),
    ball:   svg('<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.5h-5L8 10z"/><path d="M12 3v4M21 10.5l-5-.5M18 19l-3.5-4.5M6 19l3.5-4.5M3 10.5l5-.5"/>'),
    music:  svg('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
    house:  svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    office: svg('<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2"/>'),
    speaker:svg('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    bulb:   svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
    friend: svg('<circle cx="8.5" cy="8" r="3"/><circle cx="16" cy="8.5" r="2.6"/><path d="M3 19c.8-3 3-4.6 5.5-4.6S13.2 16 14 19M14.5 14.6c2.6-.4 4.8 1 5.5 4.4"/>'),
    family: svg('<circle cx="7" cy="6.5" r="2.5"/><circle cx="17" cy="6.5" r="2.5"/><circle cx="12" cy="12" r="2"/><path d="M3 20c0-4 1.8-7 4-7s3 1.4 3 1.4M21 20c0-4-1.8-7-4-7s-3 1.4-3 1.4M9 20c0-2.5 1.3-4 3-4s3 1.5 3 4"/>'),
    relative:svg('<circle cx="12" cy="5" r="2.5"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/><path d="M12 7.5v4M5.5 16v-4.5h13V16"/>'),
    check:  svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    arrow:  svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    replay: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>'),
  };

  /* ---------- character voices (browser text-to-speech) ---------- */
  const TTS = window.speechSynthesis;
  let voices = [];
  const loadVoices = () => { try { voices = TTS.getVoices() || []; } catch(e){ voices = []; } };
  if (TTS){ loadVoices(); TTS.onvoiceschanged = loadVoices; }
  const pickVoice = female => {
    const en = voices.filter(v => /^en[-_]/i.test(v.lang));
    const pref = ["en-IN", "en-GB", "en-US"];
    const fem = /female|zira|heera|veena|susan|samantha|serena|aria|jenny|neerja|libby|sonia/i, mal = /male|ravi|david|daniel|guy|ryan|prabhat|george|mark/i;
    for (const l of pref){
      const inLang = en.filter(v => v.lang.replace("_", "-") === l);
      const g = inLang.find(v => (female ? fem : mal).test(v.name) && !(female ? /\bmale/i : /female/i).test(v.name));
      if (g) return g;
      if (inLang[0]) return inLang[0];
    }
    return en[0] || null;
  };
  let sayToken = 0;
  function say(text, who){
    if (!TTS) return Promise.resolve(true);
    const tok = ++sayToken;
    try { TTS.cancel(); } catch(e){}
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(who && who.f); if (v){ u.voice = v; u.lang = v.lang; } else u.lang = "en-IN";
    u.rate = .94; u.pitch = who && who.pitch || 1;
    return new Promise(res => { u.onend = u.onerror = () => res(tok === sayToken); TTS.speak(u); setTimeout(() => res(false), 15000); });
  }
  const hush = () => { sayToken++; try { TTS && TTS.cancel(); } catch(e){} document.querySelectorAll("video.s2-vid").forEach(v => v.pause()); };

  /* =========================================================
     CONTENT (from the sheet)
     ========================================================= */
  const ICON_PLAY = `<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor"/></svg>`;
  const ICON_PAUSE = `<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/></svg>`;
  const NARR = { name: "Narrator", f: true, pitch: 1, init: "N", hue: 230 };
  const EXAMPLE = {
    narr1: "Let's see how to introduce yourself when you meet someone new.",
    scene: { icon: "hall", place: "Conference hall", note: "Registration opens at 10. While she waits, Ananya meets other new people." },
    who: { name: "Ananya", role: "New student", f: true, pitch: 1.08, init: "A", hue: 18 },
    lines: [
      ["Good morning!", "Greeting"],
      ["My name is Ananya.", "Name"],
      ["I'm a college student.", "Who you are"],
      ["I'm here to learn new skills.", "Why you're here"],
      ["Nice to meet you!", "Polite ending"],
    ],
    narr2: "Now, if you meet new people in different places, how will you introduce yourself?",
    // Ananya's video: when each line starts and ends (seconds), one per line above
    video: "assets/ananya.mp4",
    // measured from the audio of assets/ananya.mp4 (the 10 s version with gaps between lines)
    // word ends checked with speech recognition: morning 1.24, Ananya 3.16, student 5.11, skills 7.40, you 9.02
    cues: [[0.27, 1.24], [1.88, 3.16], [3.84, 5.11], [5.76, 7.40], [8.02, 9.02]],
  };

  const SITS = [
    { key: "job", short: "Front desk", title: "New job", icon: "office", place: "Office reception · Front desk",
      who: { name: "Receptionist", role: "Front desk", f: true, pitch: 1.05, init: "R", hue: 200 },
      line: "Welcome! Are you joining us today? Tell me about yourself.",
      hint: "Say your name and why you are here.",
      starters: ["Good morning!", "My name is …", "I'm joining … today.", "Nice to meet you!"],
      point: P("Why you are here", c => /\b(join|joining|joined|new|start|starting|first day|work|working|here (to|for)|employee|trainee|intern|position|role|team|department|interview)\b/.test(c.lc)),
      sample: "good morning my name is Ravi I am joining the accounts team today as a new trainee nice to meet you", sampleSecs: 9 },
    { key: "class", short: "Classroom", title: "New class", icon: "class", place: "Classroom",
      who: { name: "Teacher", role: "Class teacher", f: false, pitch: .95, init: "T", hue: 260 },
      line: "Welcome to the class! Can you introduce yourself to everyone?",
      hint: "Say your name and something you enjoy doing.",
      starters: ["Hello everyone!", "I'm …", "I enjoy …", "Nice to meet you all!"],
      point: P("Something you enjoy", c => /\b(enjoy|enjoys|like|likes|love|loves|hobby|hobbies|fond of|interested in|passion|favourite|favorite|free time)\b/.test(c.lc)),
      sample: "hello everyone I am Neha I enjoy drawing and listening to music nice to meet you all", sampleSecs: 8 },
    { key: "team", short: "New team", title: "New team", icon: "lab", place: "Practical lab",
      who: { name: "Teammate", role: "Team member", f: false, pitch: 1, init: "K", hue: 150 },
      line: "Hi! You're new to our team. Tell us a little about yourself.",
      alt: {
        lab:    { label: "Lab", icon: "lab", place: "Practical lab", hint: "Say your name and what you are here to learn or practise.",
                  starters: ["Hi!", "I'm …", "I'm here to learn …", "Nice to meet you!"],
                  point: P("What you want to learn", c => /\b(learn|learning|practi[cs]e|practi[cs]ing|improve|work on|understand|experiment|project|skill|skills|here to|try)\b/.test(c.lc)),
                  sample: "hi I am Arjun I am here to learn how to use the machines in this lab nice to meet you" },
        ground: { label: "Playground", icon: "ball", place: "Sports ground", hint: "Say your name and which sport you enjoy playing.",
                  starters: ["Hi!", "I'm …", "I enjoy playing …", "Nice to meet you!"],
                  point: P("A sport you enjoy", c => /\b(play|playing|plays|football|cricket|sport|sports|game|basketball|badminton|kabaddi|volleyball|hockey|tennis|running|kho kho|chess|athletics)\b/.test(c.lc)),
                  sample: "hi I am Arjun I enjoy playing football and cricket nice to meet you" },
      },
      sampleSecs: 8 },
    { key: "club", short: "Club", title: "New club", icon: "music", place: "Cultural club room",
      who: { name: "Club member", role: "Cultural club", f: true, pitch: 1.12, init: "M", hue: 320 },
      line: "Hello! Welcome to our club. Can you tell us about yourself?",
      hint: "Say your name and why you want to join the club.",
      starters: ["Hello!", "My name is …", "I want to join because …", "Thank you!"],
      point: P("Why you want to join", c => /\b(join|joining|because|want to|wanted to|would like to|love|like|enjoy|interested|music|dance|dancing|drama|theatre|theater|art|sing|singing|paint|painting|learn|perform)\b/.test(c.lc)),
      sample: "hello my name is Sana I want to join this club because I love dancing and I want to perform on stage thank you", sampleSecs: 9 },
    { key: "neighbour", short: "Neighbour", title: "New neighbour", icon: "house", place: "Housing lane · Near your new home",
      who: { name: "Neighbour", role: "Lives next door", f: false, pitch: .9, init: "N", hue: 95 },
      line: "Hi! Are you new here? Tell me a little about yourself.",
      hint: "Say your name and something about yourself.",
      starters: ["Hi!", "Yes, I'm …", "I just moved here from …", "Nice to meet you!"],
      point: P("Something about you", c => /\b(i am a|i'm a|i work|i study|i'm studying|i am studying|student|moved|shifted|live|living|from|enjoy|like|family|new here|just came)\b/.test(c.lc)),
      sample: "hi yes I am new here my name is Rohit I just moved here from Pune with my family I am a student nice to meet you", sampleSecs: 10 },
  ];

  const PEOPLE = [
    { key: "friend",   label: "Friend",        icon: "friend",   noun: "your friend",       eg: "This is my friend Rahul. We study together. He loves cricket." },
    { key: "family",   label: "Family member", icon: "family",   noun: "a family member",   eg: "This is my sister Priya. She is in Class 10. She enjoys painting." },
    { key: "relative", label: "Relative",      icon: "relative", noun: "a relative",        eg: "This is my cousin Aman. He lives in Delhi. He works in a bank." },
  ];
  const REL = /\b(my|our) (best )?(friend|friends|brother|sister|mother|father|mom|mum|mummy|dad|daddy|papa|parents?|cousin|uncle|aunt|aunty|auntie|grandfather|grandmother|grandma|grandpa|nani|dadi|nana|dada|niece|nephew|relative|classmate|neighbou?r|husband|wife|son|daughter|son-in-law|bhaiya|didi|chacha|chachi|mama|mami|bua|mausi)\b/;
  const SOMEONE_POINTS = [
    P("Their name", c => /\b(this is|meet|her name|his name|their name|name is|called|say hello to)\b/.test(c.lc)),
    P("How you know them", c => REL.test(c.lc)),
    P("One thing about them", c => /\b(he|she|they)('s| is| are| was| enjoys?| likes?| loves?| works?| studies| study| plays?| lives?| has| have| can| teaches| cooks?| sings?)\b|\b(enjoys|likes|loves|works|studies|lives|plays)\b/.test(c.lc)),
  ];

  const SPOT = [
    // Round 1: pick the picture (full-resolution images, 1671×941)
    { type: "pick", name: "Polite or not?", place: "Three first meetings", icon: "hall",
      situation: "Three people meet someone new: at the college gate, at the metro and at a bus stop.",
      ask: "Tap the picture that shows a polite introduction.",
      question: "Which of these shows a polite way to introduce yourself to someone new?",
      options: [
        { img: "assets/spot4-a-polite.png", alt: "Two people facing each other, smiling, with one person introducing themselves politely", ok: true },
        { img: "assets/spot4-b-phone.png", alt: "Two people standing together, with one person looking at their mobile phone while introducing themselves" },
        { img: "assets/spot4-c-looking-away.png", alt: "Two people standing together, with one person looking away while introducing themselves" },
      ],
      right: "That's right! Face the person and greet them politely when introducing yourself.",
      wrong: "Look at how each person interacts. Which one shows a polite introduction?",
      hint: "Where is each person looking while they talk?",
      skill: "Body language", tip: "Face the person, look at them and smile when you introduce yourself.", wrongWhat: "Picture A shows the polite introduction" },
    { name: "Meena", place: "Housing lane", icon: "house", who: { f: true, pitch: 1.1, init: "M", hue: 330 },
      situation: "Meena introduces her sister, Priya, to a neighbour.",
      parts: ["Hello! This is my ", { bad: "friend", fix: "sister" }, " Priya. She enjoys painting."],
      options: [
        { t: "Meena forgets to say Priya's name.", why: "Listen again — Meena does say “Priya”." },
        { t: "She shouldn't say Priya enjoys painting.", why: "One detail about the person is good — it helps the neighbour start a chat." },
        { t: "Priya is her sister, not her friend.", ok: true },
      ],
      hint: "Read the situation again. Who is Priya to Meena?",
      skill: "Saying how you know someone", tip: "Use the right word for the person: <i>sister, friend, neighbour, classmate</i>.",
      fixed: "Hello! This is my sister Priya. She enjoys painting." },
    { name: "Aman", place: "Workplace", icon: "office", who: { f: false, pitch: .92, init: "A", hue: 40 },
      situation: "Aman meets his new manager on his first day at work.",
      parts: [{ bad: "Hey buddy! What's up?", fix: "Good morning!" }, " I'm Aman. I'm joining your team today."],
      options: [
        { t: "The greeting is too casual for a manager.", ok: true },
        { t: "He shouldn't tell a manager his name.", why: "Saying your name is always part of an introduction." },
        { t: "He should say “Goodbye” instead.", why: "“Goodbye” is for leaving. Aman is meeting someone." },
      ],
      hint: "Who is Aman speaking to — a friend, or someone at work?",
      skill: "Matching the greeting to the person", tip: "With a manager or teacher, say <i>“Good morning”</i> or <i>“Hello”</i>; keep <i>“Hey buddy”</i> for friends.",
      fixed: "Good morning! I'm Aman. I'm joining your team today." },
    // Round 4
    { name: "Rahul", place: "Classroom", icon: "class", who: { f: false, pitch: 1, init: "R", hue: 210 },
      situation: "Rahul is in his new class. He introduces himself to his classmates.",
      parts: ["Hello everyone! ", { gap: "I'm Rahul. " }, "I'm new here. I enjoy reading."],
      options: [
        { t: "His greeting is too formal for a class.", why: "“Hello everyone!” is a good way to greet a whole class. Look for what is missing." },
        { t: "He doesn't say his name.", ok: true },
        { t: "He shouldn't say what he enjoys.", why: "Sharing something you enjoy is good — it gives people something to talk about." },
      ],
      hint: "What is the first thing people need to know about someone new?",
      skill: "Saying your name", tip: "Say your name early: <i>“I'm …”</i> or <i>“My name is …”</i>.",
      fixed: "Hello everyone! I'm Rahul. I'm new here. I enjoy reading." }
  ];

  /* =========================================================
     TASKS — added to the template's task list
     ========================================================= */
  const sitStops = ["Accuracy", "Pace", "Phrasing"].map(l => P(l, () => false));
  Object.assign(STASKS, {
    s2sit: { s2: "sit", kind: "scene", label: "Five situations", minSec: 8, maxSec: 40, custom: true, points: sitStops,
      meta: { kind: "Speak", time: "5 situations" },
      blurb: "Watch Ananya introduce herself, then introduce yourself in five new places.",
      stats: [["5", "situations"], ["20:00", "level time"], ["8–40 s", "each answer"]] },
    s2someone: { s2: "someone", kind: "pair", label: "Introduce someone", minSec: 15, maxSec: 60, custom: true, points: SOMEONE_POINTS,
      meta: { kind: "Speak", time: "15–60 s" },
      blurb: "Introduce a friend, family member or relative to someone new.",
      stats: [["15–60 s", "to speak"], ["10:00", "level time"], ["3", "points to cover"]] },
    s2spot: { s2: "spot", kind: "quiz", label: "Spot the mistake", minSec: 0, maxSec: 0, custom: true,
      points: sitStops,
      meta: { kind: "Listen & fix", time: "4 rounds" },
      blurb: "Three introductions need fixing, then pick the polite introduction from three pictures.",
      stats: [["4", "rounds"], ["10:00", "level time"], ["3", "choices each"]] },
  });
  Object.assign(S_COLORS, { s2sit: "#ffb547", s2someone: "#3cc8e0", s2spot: "#ff7a8a" });
  Object.assign(LV_LIMIT, { scene: 1200, pair: 600, quiz: 600 });

  SEGMENTS[1] = { name: "Making It Yours", style: "town", tasks: ["s2spot", "s2sit", "s2someone"] };

  /* ---------- state ---------- */
  const ST = {
    prog: { rec: false, saved: false },
    sit: { step: 0, done: new Set(), team: "lab", hint: false, best: null, seen: false },
    someone: { who: null, recorded: false, audio: null, reflect: null, note: "", saved: false },
    spot: { i: 0, pick: null, solved: [], tries: [], hint: false, finished: false },
  };
  // Stop 1 counts as done only after all five situations have been spoken
  Object.defineProperty(RESULTS, "s:s2sit", {
    configurable: true, enumerable: true,
    get(){ return ST.sit.done.size >= SITS.length ? ST.sit.best : undefined; },
    set(v){ const r = x => { const [a, b] = String(x).split("/").map(Number); return a / b; }; if (!ST.sit.best || r(v) > r(ST.sit.best)) ST.sit.best = v; },
  });

  /* ---------- progress bar on the dashed arc above the timer ----------
     The arc has one dash per screen of the stop that's open and fills up
     to the screen you are on, so it moves forward as you go.
     Stop 1: Ananya's example + 5 situations. Stop 2: choose → speak → reflect.
     Stop 3: one dash per round. The centre keeps showing the time left. */
  function lvBuildN(n){
    const svg = $("lvArc"); if (!svg || +svg.dataset.n === n) return;
    const span = 180 / n, gap = span * (n > 8 ? .5 : .28), pt = a => [LV_R * Math.cos(a * Math.PI / 180), LV_R * Math.sin(a * Math.PI / 180)];
    let h = "";
    for (let i = 0; i < n; i++){
      const [x1, y1] = pt(180 + i * span + gap / 2), [x2, y2] = pt(180 + (i + 1) * span - gap / 2);
      h += `<path d="M${x1.toFixed(2)} ${y1.toFixed(2)} A${LV_R} ${LV_R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}"/>`;
    }
    svg.innerHTML = h; svg.dataset.n = n;
  }
  function stopProgress(kind){
    if (kind === "sit"){
      const s = ST.sit, n = SITS.length + 1;
      if (s.step > SITS.length) return { n, on: () => true, cur: -1 };
      return { n, cur: s.step, on: i => i <= s.step || s.done.has(i) || (i === 0 && s.seen), ok: i => i > 0 && s.done.has(i) };
    }
    if (kind === "someone"){
      const s = ST.someone, at = s.saved ? 3 : !s.who ? 0 : s.recorded ? 2 : 1;
      return { n: 3, cur: s.saved ? -1 : at, on: i => i <= at };
    }
    const s = ST.spot;
    if (s.finished) return { n: SPOT.length, on: () => true, cur: -1 };
    return { n: SPOT.length, cur: s.i, on: i => i <= s.i || !!s.solved[i], ok: i => !!s.solved[i] };
  }
  const _lvRender = lvRender;
  lvRender = function(){
    const t = STASKS[sCurrent];
    if (!t || !t.s2){ lvBuildN(LV_N); return _lvRender.apply(this, arguments); }
    const el = $("lvTimer"); if (!el) return;
    const lim = lvLimit(), used = lvUsed[sCurrent] || 0, left = lim - used;
    const p = stopProgress(t.s2); lvBuildN(p.n);
    let lit = 0;
    [...$("lvArc").children].forEach((d, i) => {
      const on = p.on(i); if (on) lit++;
      if (d.classList.contains("on") !== on) d.classList.toggle("on", on);
      d.classList.toggle("cur", i === p.cur);
      d.classList.toggle("ok", !!(p.ok && p.ok(i)));
    });
    el.classList.toggle("warn", left <= LV_WARN && left > 0);
    el.classList.toggle("over", left <= 0);
    el.style.setProperty("--left", Math.max(0, Math.min(1, left / LV_WARN)));
    $("lvLeft").textContent = left > 0 ? fmtTime(Math.ceil(left)) : "+" + fmtTime(-left);
    $("lvSub").textContent = left > 0 ? "left" : "over";
    el.title = `Progress: ${lit} of ${p.n}. ${left > 0 ? fmtTime(Math.ceil(left)) + " left for this stop" : "Time is up"}`;
  };

  /* ---------- template hooks ---------- */
  const _taskMeta = taskMeta, _taskBlurb = taskBlurb;
  taskMeta = function(t){ return t && t.s2 ? Object.assign({ skill: "Speaking" }, t.meta) : _taskMeta(t); };
  taskBlurb = function(t){ return t && t.s2 ? t.blurb : _taskBlurb(t); };

  const _overview = renderOverview;
  renderOverview = function(k){
    _overview(k);
    const t = STASKS[k], box = $("overview"); if (!t || !t.s2 || !box) return;
    const ch = box.querySelector(".ov-chips");
    if (ch) ch.innerHTML = ["Accuracy", "Pace", "Phrasing"].map(c => `<span>${esc(c)}</span>`).join("");
    const st = box.querySelector(".ov-stats");
    if (st) st.innerHTML = t.stats.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("");
  };

  const view = () => $("speakView");
  const setNoRec = on => view().classList.toggle("s2-norec", !!on);

  const _prompt = renderSPrompt;
  renderSPrompt = function(){
    const t = STASKS[sCurrent];
    if (!t || !t.s2){ setNoRec(false); hush(); return _prompt.apply(this, arguments); }
    $("sTitle").textContent = taskName(t);
    $("sRubricInfo").innerHTML = "";
    ({ sit: drawSit, someone: drawSomeone, spot: drawSpot })[t.s2]();
    $("manualText").value = ""; $("manualSecs").value = "";
    if (typeof lvRender === "function"){ lvLast = performance.now(); lvRender(); }
  };

  // what the scorer should check for the screen that's open
  function stepTask(t){
    if (t.s2 === "sit"){
      const s = SITS[ST.sit.step - 1], a = s.alt ? s.alt[ST.sit.team] : s;
      return { label: `${s.title} · Self-introduction`, prompt: `${s.line} ${a.hint}`, keywords: "name introduce myself",
               points: [pGreet, pName, a.point, pClose], minSec: 8, maxSec: 40, custom: true };
    }
    const p = PEOPLE.find(x => x.key === ST.someone.who) || PEOPLE[0];
    return { label: `Introduce ${p.noun}`, prompt: `Introduce ${p.noun} to someone new. Say their name, how you know them and one thing about them.`,
             keywords: "this is my name friend family", points: SOMEONE_POINTS, minSec: 15, maxSec: 60, custom: true };
  }
  const _score = scoreSpeech;
  scoreSpeech = function(transcript, timing, audioUrl, source){
    const t = STASKS[sCurrent];
    if (!t || !t.s2) return _score.apply(this, arguments);
    if (t.s2 === "spot") return;
    showOnPhone("sOut");
    const k = sCurrent, step = ST.sit.step;
    Promise.resolve(scoreSpoken(stepTask(t), transcript, timing, audioUrl, source)).then(() => afterScore(k, step, audioUrl));
  };

  function addNote(html){
    const out = $("sOut"), sum = out.querySelector(".rr > .rr-summary");
    if (sum){ sum.insertAdjacentHTML("afterend", `<div class="callout next s2-note">${html}</div>`); return; }
    const at = out.querySelector(":scope > .checks");
    const n = `<div class="callout next s2-note">${html}</div>`;
    at ? at.insertAdjacentHTML("beforebegin", n) : out.insertAdjacentHTML("afterbegin", n);
  }
  function afterScore(k, step, audioUrl){
    if (k !== sCurrent) return;
    if (k === "s2sit" && step >= 1){
      const first = !ST.sit.done.has(step);
      ST.sit.done.add(step);
      const all = ST.sit.done.size >= SITS.length;
      addNote(all && first ? `<b>Great work!</b> You introduced yourself in five different situations!`
                           : `<b>Good attempt!</b> Listen to your introduction below. Did you say who you are and something that fits this place?`);
      lvRender();
      setTimeout(() => { renderSTabs(); }, 60);
    }
    if (k === "s2someone"){
      ST.someone.recorded = true; ST.prog.rec = true; ST.someone.audio = audioUrl || ST.someone.audio;
      addNote(`<b>Good attempt!</b> Listen to your introduction. Did you say the person's name and something about them?`);
      drawSomeone(); lvRender();
    }
  }

  /* feedback pop-up: "Next" moves through the situations inside Stop 1, and to the reflection in Stop 2 */
  $("fbNext").addEventListener("click", e => {
    const t = STASKS[sCurrent]; if (!t || !t.s2) return;
    if (t.s2 === "sit" && ST.sit.step >= 1){
      e.stopImmediatePropagation(); e.preventDefault(); $("fbClose").click();
      const n = nextOpenStep();
      if (n > SITS.length) setTimeout(() => window.openTask("s2someone"), 60);   // all five done: straight on to the next stop (no "done" page)
      else goStep(n);
    } else if (t.s2 === "someone" && !ST.someone.saved){
      e.stopImmediatePropagation(); e.preventDefault(); $("fbClose").click();
      setTimeout(() => { const r = document.querySelector(".s2-reflect"); if (r) r.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 200);
    }
  }, true);
  $("fbRetry").addEventListener("click", () => {
    const t = STASKS[sCurrent]; if (!t || !t.s2) return;
    if (t.s2 === "spot"){ spotReset(); return; }
    setTimeout(() => {
      const say_ = document.querySelector(".s2-say"); if (say_){ say_.textContent = "Try again! Use the hint if you need help."; say_.classList.add("show"); }
      const hb = document.querySelector(".s2-hintbtn"); if (hb){ hb.classList.add("glow"); }
    }, 80);
  });
  new MutationObserver(() => {
    if (!$("fbModal").classList.contains("show")) return;
    const t = STASKS[sCurrent]; if (!t || !t.s2) return;
    if (t.s2 === "sit" && ST.sit.step >= 1){
      const n = nextOpenStep();
      $("fbNext").textContent = n > SITS.length ? "Next: Introduce someone →" : `Next: ${SITS[n - 1].title} →`;
    } else if (t.s2 === "someone" && !ST.someone.saved) $("fbNext").textContent = "Next: reflect →";
  }).observe($("fbModal"), { attributes: true, attributeFilter: ["class"] });

  // never record the characters' voices: stop speech as soon as the mic starts
  $("recBtn").addEventListener("click", hush, true);
  // Space records only where there is a recorder
  addEventListener("keydown", e => {
    if (e.code !== "Space" || !view() || view().hidden || !view().classList.contains("s2-norec")) return;
    if (e.target.closest && e.target.closest("input, textarea, select, button, summary, [contenteditable]")) return;
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);
  // leaving the task stops any voice
  $("backBtn").addEventListener("click", hush, true);

  /* =========================================================
     DRAWING
     ========================================================= */
  const playBtn = (id, label = "Listen") => `<button class="s2-play" type="button" data-s2play="${id}" aria-label="${esc(label)}" title="${esc(label)}">${ICON.speaker}${label === "Listen" ? "" : `<span>${esc(label)}</span>`}</button>`;
  const hintBtn = (open, title = "Need help?") => `<button class="s2-hintbtn ${open ? "open" : ""}" type="button" aria-expanded="${!!open}" title="${title}">${ICON.bulb}<span>Hint</span></button>`;
  // hint = { open, title, body } → the Hint button sits next to Listen, the tip opens under the line, all inside the bubble
  const bubble = (w, text, id, cls = "", hint = null) => `
    <div class="s2-talk ${cls}">
      <div class="s2-bubble" aria-label="${esc(w.name || "")}">
        <i class="s2-typing" aria-hidden="true"><i></i><i></i><i></i></i><div class="s2-line">${text}</div>
        ${id || hint ? `<div class="s2-tools">${id ? playBtn(id) : ""}${hint ? hintBtn(hint.open, hint.title) : ""}</div>` : ""}
        ${hint ? `<div class="s2-hint ${hint.open ? "open" : ""}">${hint.body}</div>` : ""}</div>
    </div>`;
  const place = (icon, name, note) => `<div class="s2-place"><span class="s2-pico">${ICON[icon] || ""}</span><span><b>${esc(name)}</b>${note ? `<small>${esc(note)}</small>` : ""}</span></div>`;
  const PLAY = {};   // id -> () => Promise
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-s2play]"); if (!b || !PLAY[b.dataset.s2play]) return;
    if (recState.on) return;
    b.classList.add("on"); PLAY[b.dataset.s2play]().then(() => b.classList.remove("on"));
  });
  const autoplay = id => setTimeout(() => { if (!recState.on && !view().hidden && PLAY[id]) { const b = document.querySelector(`[data-s2play="${id}"]`); b && b.classList.add("on"); PLAY[id]().then(() => b && b.classList.remove("on")); } }, 650);

  /* ---------- Stop 1 · Five situations ---------- */
  function nextOpenStep(){
    for (let i = ST.sit.step + 1; i <= SITS.length; i++) if (!ST.sit.done.has(i)) return i;
    for (let i = 1; i <= SITS.length; i++) if (!ST.sit.done.has(i) && i !== ST.sit.step) return i;
    return SITS.length + 1;   // all done → completion
  }
  function goStep(i){ hush(); if (ST.sit.step === 0 && i > 0) ST.sit.seen = true; ST.sit.step = i; ST.sit.hint = false; resetSpeakOut(); drawSit(); lvRender(); }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-s2step]"); if (!b || b.disabled || recState.on) return;
    goStep(+b.dataset.s2step);
  });

  function drawSit(){
    queueMicrotask(() => lvRender());   // keep the progress arc in step with the screen
    const s = ST.sit, box = $("sPromptBox");
    if (s.step === 0){
      setNoRec(true);
      const ex = EXAMPLE;
      // which line is being said at time t (the caption stays up until the next line starts)
      const cueAt = t => { let k = -1; ex.cues.forEach(([st], i) => { if (t >= st - 0.15) k = i; }); return k; };
      // part tabs: right-aligned before she speaks; the part she is saying slides to the middle and glows,
      // the parts already said move off to the left one by one
      const slideSteps = k => {
        const wrap = document.querySelector(".s2-ex-steps"), track = wrap && wrap.querySelector(".s2-ex-track"); if (!track) return;
        const W = wrap.clientWidth, items = track.children;
        const x = k < 0 ? W - track.scrollWidth : W / 2 - (items[k].offsetLeft + items[k].offsetWidth / 2);
        track.style.transform = `translateX(${Math.round(x)}px)`;
      };
      addEventListener("resize", () => { const c = document.querySelector(".s2-cap"); slideSteps(c && c.dataset.k ? +c.dataset.k : -1); });
      let raf = 0, auto = false, gapT = 0;
      const gapDone = new Set(), GAP = 700;   // a short stop after each line (ms), with no play / pause button
      const sync = () => {
        const v = document.querySelector("video.s2-vid"); if (!v) return;
        const k = cueAt(v.currentTime), cap = document.querySelector(".s2-cap");
        // stop in the middle of the silence after a line, so the last word is never cut off
        if (!v.paused && k >= 0 && k < ex.cues.length - 1 && v.currentTime >= (ex.cues[k][1] + ex.cues[k+1][0]) / 2 && !gapDone.has(k)){
          gapDone.add(k); auto = true; v.pause();
          const tok = sayToken;
          gapT = setTimeout(() => { if (!auto) return; auto = false; if (tok === sayToken && document.body.contains(v) && !view().hidden) v.play().catch(() => {}); }, GAP);
        }
        document.querySelectorAll(".s2-ex-line").forEach((l, j) => { l.classList.toggle("on", j === k); if (j <= k) l.classList.add("seen"); });
        if (cap && cap.dataset.k !== String(k)){
          cap.dataset.k = k; slideSteps(k);
          cap.innerHTML = k < 0 ? "" : `<span class="s2-cap-txt" style="--i:${k}">${esc(ex.lines[k][0])}</span>`;
        }
        if (!v.paused && !v.ended) raf = requestAnimationFrame(sync);
      };
      PLAY.ex = async () => {
        const v = document.querySelector("video.s2-vid"); if (!v) return;
        hush();
        v.currentTime = 0;
        try { await v.play(); } catch(e){ return; }   // the browser blocked sound before a tap: the learner presses play
        await new Promise(res => { v.addEventListener("ended", res, { once: true }); v.addEventListener("pause", () => !v.ended && res(), { once: true }); });
      };
      box.innerHTML = `
        <div class="q-card s2-card">
          <div class="s2-ex s2-ex-vid">
            <div class="s2-ex-steps"><ol class="s2-ex-track" aria-label="Parts of the introduction">${ex.lines.map(([l, part], i) => `<li class="s2-ex-line" style="--i:${i}"><span class="s2-part p${i}">${esc(part)}</span></li>`).join("")}</ol></div>
            <div class="s2-vidbox">
              <video class="s2-vid" src="${ex.video}" playsinline preload="auto" disablepictureinpicture></video>
              <button class="s2-vbtn" type="button" aria-label="Play">${ICON_PLAY}${ICON_PAUSE}</button>
              <div class="s2-cap" aria-live="polite"></div>
            </div>
          </div>
          <div class="s2-next ${ST.sit.seen ? "" : "s2-wait"}">
            <p class="s2-ask">Now it's your turn: how will you introduce yourself in new places?</p>
            <button class="primary s2-go" type="button" data-s2step="1">Start ${ICON.arrow}</button>
          </div>
        </div>`;
      const v = box.querySelector("video.s2-vid");
      requestAnimationFrame(() => slideSteps(-1));
      ["play", "seeked", "timeupdate"].forEach(ev => v.addEventListener(ev, () => { cancelAnimationFrame(raf); sync(); }));
      // "Now it's your turn" + Start appear once the video has been watched to the end
      v.addEventListener("ended", () => { box.querySelector(".s2-next.s2-wait")?.classList.replace("s2-wait", "s2-show"); if (!ST.sit.seen){ ST.sit.seen = true; lvRender(); } });
      v.addEventListener("seeked", () => { const k = cueAt(v.currentTime); [...gapDone].forEach(g => { if (g >= k) gapDone.delete(g); }); });
      // no player controls: tap the video to pause / play. The round button shows only when paused (and flashes on a tap).
      const vb = box.querySelector(".s2-vidbox"), btn = box.querySelector(".s2-vbtn");
      const state = () => { const p = (v.paused && !auto) || v.ended; vb.classList.toggle("paused", p); btn.setAttribute("aria-label", p ? "Play" : "Pause"); };
      ["play", "pause", "ended"].forEach(ev => v.addEventListener(ev, state));
      vb.addEventListener("click", () => {
        if (recState.on) return;
        if (auto){ clearTimeout(gapT); auto = false; state(); }                     // tapped during the short stop: stay paused
        else if (v.paused || v.ended){ hush(); if (v.ended){ v.currentTime = 0; gapDone.clear(); } v.play().catch(() => {}); } else v.pause();
        vb.classList.remove("flash"); void vb.offsetWidth; vb.classList.add("flash");
      });
      state();
      // play straight away; if the browser needs a tap first, the play button is waiting
      setTimeout(() => { if (!view().hidden && document.body.contains(v)) v.play().catch(state); }, 350);
      return;
    }
    if (s.step > SITS.length){
      setNoRec(true);
      box.innerHTML = `
        <div class="q-card s2-card s2-done-card">
          <p class="s2-big">Great work! You introduced yourself in five different situations!</p>
          <div class="s2-row"><button class="ghost" type="button" data-s2step="1">Practise again</button><button class="primary" type="button" data-open="s2someone">Next: Introduce someone ${ICON.arrow}</button></div>
        </div>`;
      return;
    }
    setNoRec(false);
    const x = SITS[s.step - 1], a = x.alt ? x.alt[s.team] : x, t = STASKS.s2sit;
    t.sample = a.sample || x.sample; t.sampleSecs = x.sampleSecs;
    const id = "sit" + s.step;
    PLAY[id] = () => say(x.line, x.who);
    const who = Object.assign({}, x.who, { role: a.place || x.place, icon: a.icon || x.icon });
    box.innerHTML = `
      <div class="q-card s2-card">
        ${x.alt ? `<div class="card-top"><div class="s2-seg" role="group" aria-label="Choose the place">${Object.entries(x.alt).map(([k, v]) => `<button type="button" data-s2team="${k}" aria-pressed="${k === s.team}">${esc(v.label)}</button>`).join("")}</div></div>` : ""}
        ${bubble(who, esc(x.line), id, "", { open: s.hint, body: `<b>${esc(a.hint)}</b><div class="s2-starters">${a.starters.map(w => `<span>${esc(w)}</span>`).join("")}</div>` })}
        <div class="s2-ask-row">
          <p class="s2-ask">Reply in your own words.</p>
        </div>
        <div class="s2-say" role="status"></div>
      </div>`;
    autoplay(id);
  }
  document.addEventListener("click", e => {
    const tb = e.target.closest("[data-s2team]");
    if (tb && !recState.on){ ST.sit.team = tb.dataset.s2team; resetSpeakOut(); drawSit(); return; }
    const hb = e.target.closest(".s2-hintbtn");
    if (hb){
      const card = hb.closest(".s2-card"), h = card && card.querySelector(".s2-hint");
      const open = !hb.classList.contains("open"); hb.classList.toggle("open", open); hb.classList.remove("glow"); hb.setAttribute("aria-expanded", open);
      if (h) h.classList.toggle("open", open);
      if (STASKS[sCurrent].s2 === "sit") ST.sit.hint = open;
      if (STASKS[sCurrent].s2 === "spot"){ ST.spot.hint = open; if (open) (ST.spot.hints ||= [])[ST.spot.i] = true; }
    }
  });

  /* ---------- Stop 2 · Introduce someone ---------- */
  function drawSomeone(){
    queueMicrotask(() => lvRender());   // keep the progress arc in step with the screen
    const s = ST.someone, box = $("sPromptBox"), t = STASKS.s2someone;
    const narr = "You have introduced yourself in different situations. Now, let's introduce someone you know!";
    PLAY.narr2 = () => say(narr, NARR);
    if (!s.who){
      setNoRec(true);
      box.innerHTML = `
        <div class="q-card s2-card">
          <div class="card-top">${playBtn("narr2", "Listen")}</div>
          <p class="s2-big">Who will you introduce to someone new?</p>
          <div class="s2-pick">${PEOPLE.map(p => `<button type="button" class="s2-pcard" data-s2who="${p.key}"><span class="s2-pico">${ICON[p.icon]}</span><b>${esc(p.label)}</b></button>`).join("")}</div>
        </div>`;
      autoplay("narr2");
      return;
    }
    const p = PEOPLE.find(x => x.key === s.who);
    t.sample = p.eg.toLowerCase().replace(/[.,]/g, "") + " nice to meet you"; t.sampleSecs = 14;
    if (s.saved){
      setNoRec(true);
      box.innerHTML = `
        <div class="q-card s2-card s2-done-card">
          <p class="s2-big">Well done! You can now introduce yourself and someone you know!</p>
          ${s.audio ? `<audio class="s2-audio" controls src="${s.audio}"></audio>` : ""}
          <div class="s2-row"><button class="ghost" type="button" data-s2again>Introduce someone else</button><button class="primary" type="button" data-s2home>Back to the roadmap ${ICON.arrow}</button></div>
        </div>`;
      return;
    }
    setNoRec(!!s.recorded);
    if (s.recorded){
      box.innerHTML = `
        <div class="q-card s2-card">
          <div class="card-top"><span class="s2-links"><button class="s2-link" type="button" data-s2redo>Record again</button><button class="s2-link" type="button" data-s2save>Skip</button></span></div>
          ${s.audio ? `<audio class="s2-audio" controls src="${s.audio}"></audio>` : ""}
          <div class="s2-ez" role="group" aria-label="How did it feel?">
            <button type="button" data-s2ref="easy" aria-pressed="${s.reflect === "easy"}">What was easy?</button>
            <button type="button" data-s2ref="hard" aria-pressed="${s.reflect === "hard"}">What was difficult?</button>
          </div>
          <div class="s2-refbox ${s.reflect ? "open" : ""}">
            <textarea id="s2Note" rows="2" maxlength="300" placeholder="${s.reflect === "hard" ? "e.g. I forgot to say how I know her." : "e.g. Saying her name was easy."}">${esc(s.note)}</textarea>
            <button class="primary" type="button" data-s2save>Save</button>
          </div>
        </div>`;
      return;
    }
    box.innerHTML = `
      <div class="q-card s2-card">
        <div class="card-top"><button class="s2-link" type="button" data-s2who="">Change</button></div>
        <div class="s2-ask-row">
          <p class="s2-big">Introduce ${esc(p.noun)} to someone new.</p>
          <button class="s2-hintbtn" type="button" aria-expanded="false" title="Need help?">${ICON.bulb}<span>Hint</span></button>
        </div>
        <div class="s2-hint"><b>Say their name, how you know them, and one thing about them.</b>
          <div class="s2-starters"><span>This is my …</span><span>He / She is …</span><span>They enjoy …</span></div></div>
        <div class="s2-say" role="status"></div>
      </div>`;
  }
  document.addEventListener("click", e => {
    const w = e.target.closest("[data-s2who]");
    if (w && !recState.on){ hush(); ST.someone.who = w.dataset.s2who || null; ST.someone.recorded = false; ST.someone.reflect = null; ST.someone.note = ""; resetSpeakOut(); drawSomeone(); return; }
    const r = e.target.closest("[data-s2ref]");
    if (r){
      ST.someone.reflect = r.dataset.s2ref;
      document.querySelectorAll("[data-s2ref]").forEach(b => b.setAttribute("aria-pressed", b === r));
      const box = document.querySelector(".s2-refbox"); box.classList.add("open");
      const ta = $("s2Note"); ta.placeholder = r.dataset.s2ref === "hard" ? "e.g. I forgot to say how I know her." : "e.g. Saying her name was easy."; ta.focus();
      return;
    }
    if (e.target.closest("[data-s2save]")){
      const ta = $("s2Note"); ST.someone.note = ta ? ta.value.trim() : "";
      ST.someone.saved = true; ST.prog.saved = true;
      if (!RESULTS["s:s2someone"]) RESULTS["s:s2someone"] = "1/1";
      drawSomeone(); renderSTabs(); lvRender();
      const n = document.createElement("div"); n.className = "s2-toast"; n.textContent = "Great! Thinking about your speaking helps you improve.";
      document.body.appendChild(n); setTimeout(() => n.classList.add("show"), 20); setTimeout(() => { n.classList.remove("show"); setTimeout(() => n.remove(), 400); }, 3200);
      setTimeout(segmentDone, 1400);   // the last stop of Segment 1: back to "Choose your segment"
      return;
    }
    if (e.target.closest("[data-s2redo]")){ ST.someone.recorded = false; resetSpeakOut(); drawSomeone(); return; }
    if (e.target.closest("[data-s2again]")){ ST.someone = { who: null, recorded: false, audio: null, reflect: null, note: "", saved: false }; resetSpeakOut(); drawSomeone(); }
  });
  document.addEventListener("input", e => { if (e.target.id === "s2Note") ST.someone.note = e.target.value; });

  /* Segment 1 is done (Introduce someone saved): back to "Choose your segment", where Segment 1 turns green
     with confetti and Segment 2 is shown next (grey, not open yet). */
  function segmentDone(){
    try { localStorage.setItem("cs-seg1-done", "1"); sessionStorage.setItem("cs-seg1-celebrate", "1"); } catch (e) {}
    hush();
    const go = () => { location.href = "../index.html"; };
    if (window.scBlack) window.scBlack("Segment 1 · Complete", "Well done!", () => setTimeout(go, 900));
    else go();
  }
  // Spot the mistake: closing its results goes back to the roadmap (no "Great!" page)
  // Spot the mistake: however its results close (×, Esc, outside), go straight on to the next stop with the black screen
  let leaving = false;
  $("fbNext").addEventListener("click", () => { leaving = true; setTimeout(() => { leaving = false; }, 2500); }, true);
  new MutationObserver(() => {
    if ($("fbModal").classList.contains("show") || leaving) return;
    const t = STASKS[sCurrent];
    if (t && t.s2 === "spot" && ST.spot.finished) setTimeout(() => { if (!leaving && sCurrent === "s2spot" && ST.spot.finished) window.openTask("s2sit"); }, 80);
  }).observe($("fbModal"), { attributes: true, attributeFilter: ["class"] });

  /* ---------- Stop 3 · Spot the mistake ---------- */
  const said = q => q.parts.map(x => typeof x === "string" ? x : (x.bad || "")).join("").replace(/\s+/g, " ").trim();
  function partsHTML(q, solved){
    return q.parts.map(x => {
      if (typeof x === "string") return esc(x);
      if (x.gap) return solved ? `<ins class="s2-fix">${esc(x.gap)}</ins>` : `<span class="s2-gap" aria-label="something is missing"></span> `;
      return solved ? `<del>${esc(x.bad)}</del> <ins class="s2-fix">${esc(x.fix)}</ins>` : esc(x.bad);
    }).join("");
  }

  /* ---------- Stop 1 · Spot the mistake: results (same layout as every result: results.js) ---------- */
  function spotReset(){ ST.spot = { i: 0, pick: null, solved: [], tries: [], hint: false, finished: false }; resetSpeakOut(); drawSpot(); lvRender(); }
  function spotResults(){
    const s = ST.spot, R = window.RR, N = SPOT.length;
    const tries = SPOT.map((_, i) => s.tries[i] || 1), hints = SPOT.map((_, i) => !!(s.hints && s.hints[i]));
    const firstOk = tries.map(n => n === 1);
    const textIdx = SPOT.map((q, i) => q.type === "pick" ? -1 : i).filter(i => i >= 0), pickIdx = SPOT.map((q, i) => q.type === "pick" ? i : -1).filter(i => i >= 0);
    const fix = textIdx.filter(i => firstOk[i]).length, pol = pickIdx.filter(i => firstOk[i]).length;
    const total = fix + pol, wrong = tries.reduce((a, n) => a + n - 1, 0), nHints = hints.filter(Boolean).length;
    const subs = [
      { n: "Spotting mistakes", s: fix, m: textIdx.length, p: `${fix} of ${textIdx.length} introductions fixed first time` },
      { n: "Polite manners", s: pol, m: pickIdx.length, p: pol === pickIdx.length ? "Picked the polite introduction first time" : "Polite picture not picked first" },
      { n: "Without hints", s: N - nHints, m: N, p: nHints ? `${R.plural(nHints, "hint")} used (not scored)` : "No hints needed (not scored)", info: true },
    ];
    const verdict = [`${total} of ${N} right first time`, wrong ? R.plural(wrong, "wrong try") : "no wrong tries", nHints ? R.plural(nHints, "hint") : "no hints", s.secs ? R.mmss(s.secs) : ""].filter(Boolean).join(" · ");
    const how = "Each round gives <b>1 point</b> when your first choice is right: <b>Spotting mistakes</b> is the three introductions to fix, <b>Polite manners</b> is the picture round. Wrong tries and hints don't take points away; they show what to practise. <b>Without hints</b> is for information only.";
    const missed = SPOT.map((q, i) => i).filter(i => !firstOk[i]);
    const next = missed.length
      ? R.nextBox(`Practise ${missed.map(i => `<b>${esc(SPOT[i].skill)}</b>`).join(", ")}: you needed more than one try there.`,
          missed.map(i => SPOT[i].tip).concat(["Play again and aim to get every round on the first try.", "Then go to <i>Five situations</i> and use it in your own introductions."]))
      : R.nextBox("<b>Great work.</b> You spotted every mistake on the first try.", ["Go to <i>Five situations</i> and use what you spotted in your own introductions."]);
    const resultPill = i => (firstOk[i] ? `<span class="rr-pill p-tip">Right first time</span>` : `<span class="rr-pill p-err">${tries[i]} tries</span>`) + (hints[i] ? ` <span class="rr-pill p-min">Hint used</span>` : "");
    const fixCell = q => q.type === "pick" ? `<span class="rr-w">${esc(q.options.find(o => o.ok).alt)}</span>`
      : q.parts.filter(x => typeof x !== "string").map(x => x.gap ? `<span class="rr-q">missing:</span> <span class="rr-w">${esc(x.gap.trim())}</span>` : R.pair(x.bad, x.fix)).join("") + `<div class="rr-tip">${esc(q.fixed)}</div>`;
    const tab1 = `<table>
        <thead><tr><th>Round</th><th>What was wrong → the fix</th><th>Result</th></tr></thead>
        <tbody>${SPOT.map((q, i) => `<tr><td><b>${i + 1}. ${esc(q.name)}</b><div class="rr-tip">${esc(q.skill)}</div></td><td>${fixCell(q)}</td><td>${resultPill(i)}</td></tr>`).join("")}</tbody></table>`;
    const wrongRows = SPOT.map((q, i) => ((s.wrongs && s.wrongs[i]) || []).map(k => { const o = q.options[k] || {};
        return `<tr><td><b>${i + 1}. ${esc(q.name)}</b></td><td><span class="rr-q">“${esc(o.t || o.alt || "")}”</span><div class="rr-tip">${esc(o.why || q.wrong || "")}</div></td><td class="rr-num">1</td></tr>`; }).join("")).join("");
    const tab2 = `<table>
        <thead><tr><th>Round</th><th>You picked · why it isn't right</th><th class="rt">Times</th></tr></thead>
        <tbody>${R.sec("Wrong choices", "The round's point is lost if the first choice is wrong", "p-err")}${wrongRows || R.emptyRow("None: every first choice was right.")}</tbody>
        <tfoot><tr><td colspan="2">${R.plural(wrong, "wrong try")} across ${N} rounds</td><td class="rr-num">${wrong}</td></tr></tfoot></table>`;
    return `<div class="rr rr-quiz">
      ${R.summary({ total, max: N, verdict, subs, how })}
      ${next}
      ${R.tabsCard([{ id: "p1", label: "Your answers", html: tab1 }, { id: "p2", label: "Mistakes", n: wrong, html: tab2 }])}
      ${R.admin(SPOT.map((q, i) => [`Round ${i + 1} (${q.name}): tries / hint`, `${tries[i]} / ${hints[i] ? "yes" : "no"}`]).concat([["Time on this stop", s.secs ? R.mmss(s.secs) : "—"], ["Score rule", "1 point per round right on the first try"]]))}
    </div>`;
  }
  function drawSpot(){
    queueMicrotask(() => lvRender());   // keep the progress arc in step with the screen
    setNoRec(true);
    const s = ST.spot, box = $("sPromptBox");
    const intro = "These introductions need a little fixing! Listen carefully and find what is wrong.";
    if (s.finished){ ST.spot = { i: 0, pick: null, solved: [], tries: [], hint: false, finished: false }; return drawSpot(); }   // opened again: play from round 1
    if (false){
      box.innerHTML = `
        <div class="q-card s2-card s2-done-card">
          <p class="s2-big">Great! You fixed every introduction and found the polite one!</p>
          <div class="s2-row"><button class="ghost" type="button" data-s2spotagain>Play again</button><button class="ghost" type="button" data-s2results>See your results</button><button class="primary" type="button" data-open="s2sit">Next: Five situations ${ICON.arrow}</button></div>
        </div>`;
      PLAY.done = () => say("Great work! You can now make introductions clearer and more suitable for different situations.", NARR);
      autoplay("done");
      return;
    }
    const q = SPOT[s.i], solved = s.solved[s.i], id = "spot" + s.i;
    if (q.type === "pick"){ drawPick(q, s, solved, id); return; }
    const who = Object.assign({ name: q.name, role: q.place, icon: q.icon }, q.who);
    PLAY[id] = async () => { const first = SPOT.findIndex(r => !r.type); if (s.i === first && !solved && !s.tries[first] && !s.introDone){ s.introDone = true; if (!(await say(intro, NARR))) return; } return say(solved ? q.fixed : said(q), who); };
    box.innerHTML = `
      <div class="q-card s2-card">
        <p class="s2-sit">${esc(q.situation)}</p>
        ${bubble(who, partsHTML(q, solved), id, "", solved ? null : { open: s.hint, title: "Hint", body: `<b>${esc(q.hint)}</b>` })}
        ${solved ? `
          <div class="s2-opts locked" role="radiogroup">${q.options.map((o, i) => `<button type="button" role="radio" class="s2-opt ${o.ok ? "right" : ""}" aria-checked="${!!o.ok}" disabled><span class="s2-l">${"ABC"[i]}</span>${esc(o.t)}</button>`).join("")}</div>
          <div class="s2-row s2-between"><span class="s2-okline"><span class="s2-ok">${ICON.check}</span>Great! You found the mistake.</span>
            <button class="primary" type="button" data-s2spotnext>${s.i < SPOT.length - 1 ? "Next" : "Finish"} ${ICON.arrow}</button></div>` : `
          <div class="s2-ask-row">
            <p class="s2-ask">What's wrong?</p>
          </div>
          <div class="s2-opts" role="radiogroup">${q.options.map((o, i) => `<button type="button" role="radio" class="s2-opt" data-s2opt="${i}" aria-checked="false"><span class="s2-l">${"ABC"[i]}</span>${esc(o.t)}</button>`).join("")}</div>
          <div class="s2-say" role="status"></div>`}
      </div>`;
    autoplay(id);
  }
  // picture round: question read aloud (VO) and shown on screen (OST), three pictures to choose from
  function drawPick(q, s, solved, id){
    PLAY[id] = () => say(q.question, NARR);
    const pick = q.options.findIndex(o => o.ok);
    const who = Object.assign({}, NARR, { role: q.place, icon: q.icon });
    // same layout as the other rounds: situation line, speech bubble (Listen + Hint inside), question, choices
    box().innerHTML = `
      <div class="q-card s2-card s2-pickcard">
        ${bubble(who, esc(q.question), id, "", solved ? null : { open: s.hint, title: "Hint", body: `<b>${esc(q.hint)}</b>` })}
        ${solved ? "" : `<div class="s2-ask-row"><p class="s2-ask">${esc(q.ask)}</p></div>`}
        <div class="s2-pics ${solved ? "locked" : ""}" role="radiogroup" aria-label="Pictures">${q.options.map((o, i) => `
          <div class="s2-picwrap">
            <button type="button" role="radio" class="s2-pic ${solved && i === pick ? "right" : ""}" data-s2opt="${i}" aria-checked="${solved && i === pick}" ${solved ? "disabled" : ""} aria-label="Picture ${"ABC"[i]}: ${esc(o.alt)}">
              <img src="${o.img}" alt="" width="1671" height="941" decoding="async" fetchpriority="high">
              <span class="s2-l">${"ABC"[i]}</span>${solved && i === pick ? `<span class="s2-pok">${ICON.check}</span>` : ""}
            </button>
            <button type="button" class="s2-zoom" data-s2zoom="${i}" aria-label="See picture ${"ABC"[i]} bigger" title="See it bigger">${ICON_ZOOM}</button>
          </div>`).join("")}</div>
        ${solved ? `
          <div class="s2-row s2-between"><span class="s2-okline"><span class="s2-ok">${ICON.check}</span>${esc(q.right)}</span>
            <button class="primary" type="button" data-s2spotnext>${s.i < SPOT.length - 1 ? "Next" : "Finish"} ${ICON.arrow}</button></div>`
          : `<div class="s2-say" role="status"></div>`}
      </div>`;
    if (!solved) autoplay(id);
  }
  const ICON_ZOOM = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>`;
  // full-size view of a picture (original resolution), closes on tap or Esc
  document.addEventListener("click", e => {
    const z = e.target.closest("[data-s2zoom]");
    if (z){
      const q = SPOT[ST.spot.i], o = q && q.options[+z.dataset.s2zoom]; if (!o || !o.img) return;
      const lb = document.createElement("div"); lb.className = "s2-lightbox"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Picture " + "ABC"[+z.dataset.s2zoom]);
      lb.innerHTML = `<figure><img src="${o.img}" alt="${esc(o.alt)}"><span class="s2-l">${"ABC"[+z.dataset.s2zoom]}</span></figure><button type="button" class="s2-lbclose" aria-label="Close"><svg class="x-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
      document.body.appendChild(lb); requestAnimationFrame(() => lb.classList.add("show"));
      const close = () => { lb.classList.remove("show"); setTimeout(() => lb.remove(), 250); window.removeEventListener("keydown", esc_, true); };
      // Esc closes only the picture (not the task)
      const esc_ = ev => { if (ev.key === "Escape"){ ev.preventDefault(); ev.stopImmediatePropagation(); close(); } };
      lb.addEventListener("click", close); window.addEventListener("keydown", esc_, true);
      return;
    }
  });
  const box = () => $("sPromptBox");
  document.addEventListener("click", e => {
    const s = ST.spot;
    const o = e.target.closest("[data-s2opt]");
    if (o){
      s.pick = +o.dataset.s2opt;
      document.querySelectorAll("[data-s2opt]").forEach(b => { b.setAttribute("aria-checked", b === o); b.classList.remove("wrong"); });
      const q = SPOT[s.i], opt = q.options[s.pick]; if (!opt) return;
      s.tries[s.i] = (s.tries[s.i] || 0) + 1;
      if (opt.ok){
        // flash the right answer green, then show the fixed sentence
        o.classList.add("right"); o.closest(".s2-opts, .s2-pics").classList.add("locked");
        const m = document.querySelector(".s2-say"); if (m){ m.classList.remove("warn"); m.classList.add("show", "ok"); m.innerHTML = q.right ? `<b>${esc(q.right)}</b>` : "<b>Correct!</b>"; }
        if (q.right) say(q.right, NARR);
        const at = s.i; s.solved[at] = true; s.pick = null; s.hint = false; hush(); lvRender();
        setTimeout(() => { if (ST.spot.i === at && !ST.spot.finished) drawSpot(); }, q.right ? 1400 : 750);
        return;
      }
      ((s.wrongs ||= [])[s.i] ||= []).push(s.pick);
      const b = document.querySelector(`[data-s2opt="${s.pick}"]`);
      if (b){ b.classList.remove("wrong"); void b.offsetWidth; b.classList.add("wrong"); }
      const m = document.querySelector(".s2-say");
      if (m){ m.innerHTML = `<b>Not quite.</b> ${esc(opt.why || q.wrong || "Look at the situation again. What needs to change?")}`; m.classList.add("show", "warn"); }
      const hb = document.querySelector(".s2-hintbtn"); if (hb && !hb.classList.contains("open")) hb.classList.add("glow");
      return;
    }
    if (e.target.closest("[data-s2spotnext]")){
      hush();
      if (s.i < SPOT.length - 1){ s.i++; s.pick = null; s.hint = false; drawSpot(); }
      else {
        s.finished = true;
        const first = SPOT.filter((_, i) => s.tries[i] === 1).length;
        RESULTS["s:s2spot"] = `${first}/${SPOT.length}`;
        s.secs = (typeof lvUsed !== "undefined" && lvUsed[sCurrent]) || 0;
        renderSTabs();
        $("sOut").innerHTML = spotResults();   // the results pop-up opens; closing it goes back to the roadmap
      }
      return;
    }
    if (e.target.closest("[data-s2spotagain]")){ spotReset(); return; }
    if (e.target.closest("[data-s2results]")){ $("fbOpen").click(); return; }
    if (e.target.closest("[data-s2home]")){ hush(); window.goHome(); }
  });

  /* ---------- page title: "Segment N" (the task name already shows in the notch above) ---------- */
  const segTitle = () => { const h = $("sTitle"); if (h) h.textContent = `Segment ${(typeof segCur === "number" ? segCur : 0) + 1}`; };
  const _rsp = renderSPrompt; renderSPrompt = function(){ _rsp.apply(this, arguments); segTitle(); };
  const _rco = renderCutout; renderCutout = function(){ _rco.apply(this, arguments); segTitle(); };

  /* ---------- dev map (?dev=1): jump straight to any screen of this segment ---------- */
  window.__seg2 = {
    stops: [
      { k: "s2sit", parts: [["0", "Ananya's example"], ...SITS.map((x, i) => [String(i + 1), `${i + 1}. ${x.title}`]), ["done", "All done"]] },
      { k: "s2someone", parts: [["choose", "Choose someone"], ...PEOPLE.map(p => [p.key, `Introduce: ${p.label}`]), ["reflect", "Reflect (easy / difficult)"], ["done", "All done"]] },
      { k: "s2spot", parts: [...SPOT.map((q, i) => [String(i), `Round ${i + 1}: ${q.name}`]), ["done", "All done"]] },
    ],
    set(k, part){
      hush(); resetSpeakOut();
      if (k === "s2sit"){
        const st = part === "done" ? SITS.length + 1 : +part;
        if (st > 0) ST.sit.seen = true;
        ST.sit.step = st; ST.sit.hint = false;
      } else if (k === "s2someone"){
        const o = ST.someone;
        if (part === "choose") Object.assign(o, { who: null, recorded: false, saved: false, reflect: null, note: "" });
        else if (part === "reflect") Object.assign(o, { who: o.who || "family", recorded: true, saved: false });
        else if (part === "done") Object.assign(o, { who: o.who || "family", recorded: true, saved: true });
        else Object.assign(o, { who: part, recorded: false, saved: false, reflect: null, note: "" });
      } else if (k === "s2spot"){
        const o = ST.spot;
        if (part === "done") o.finished = true;
        else { const i = +part; Object.assign(o, { i, finished: false, pick: null, hint: false }); o.solved[i] = false; }
      }
    },
  };
})();
