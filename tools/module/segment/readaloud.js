/* =========================================================
   readaloud.js — read-aloud feedback upgrades from the
   "Audio & Textual capture" sheet (Asset Templates · Communications Pod),
   Audio input v1 feedback + v2 passage.

   Sheet item → where it lives
    1  type of mistake + changes meaning ......... script.js classifySub (already there)
    2  don't punish accents (tips, not errors) ... script.js classifySub (already there)
    3  repeated mistakes in one line ............. script.js patternOf (+ number / short-form patterns)
    4  message matches the score, top mistake first  → summary() below
    5  practice and test modes .................... → mode switch below (+ readaloud.css)
    6  friendly, calm colours (no red) ............ → readaloud.css (#sOut.ra)
    7  pauses at punctuation vs mid-phrase ........ script.js scoreReadAloud (phrasing)
    8  speed from first to last word .............. script.js analyseLevels (already there)
    9  self-corrections / repeats / getting stuck . script.js scoreReadAloud (+ sounded-out words)
   10  how clearly words are spoken ............... script.js (speech-engine confidence → "Not very clear" tips)
   11  accuracy /4, pace /3, phrasing /3, total /10, speed for info (already there)
   12  questions after the reading ................ → quiz below
   13  teacher can listen, change marks, save ..... → teacher check below (in Scoring details, ?teacher=1)
   Results layout: "Read aloud results – redesign mockup v2"
   v2  "A Visit to the Library" passage ........... script.js STASKS.library (+ Dr., 4:30, 20 rules)
   ========================================================= */
(function(){
  "use strict";

  /* ---------- 12 · questions after the reading ---------- */
  const QUIZ = {
    library: [
      { q: "Where did Dr. Mehta go?", o: ["To the library near the station", "To the old school", "To the bus stop"], a: 0 },
      { q: "What did she want to remember?", o: ["The librarian's name", "The name of a new photography book", "Her bus number"], a: 1 },
      { q: "How did she feel when she went home?", o: ["Worried about the rain", "Tired of waiting", "Happy with her book"], a: 2 },
    ],
    read1: [
      { q: "When did Ananya reach the institute gate?", o: ["At 8:45 on Monday morning", "At 9:45 on Monday morning", "At 8:45 on Friday"], a: 0 },
      { q: "Who helped her find the room?", o: ["A teacher", "A senior with a clipboard", "Her friend"], a: 1 },
      { q: "How did she feel at the end?", o: ["Still nervous", "Not nervous any more", "Angry"], a: 1 },
    ],
    read2: [
      { q: "By when must first-year students finish registration?", o: ["Monday", "Friday", "The end of the month"], a: 1 },
      { q: "How many passport-size photographs should they bring?", o: ["One", "Two", "Three"], a: 1 },
      { q: "Where is the student help desk?", o: ["In the library", "Near the main gate", "Next to the classrooms"], a: 1 },
    ],
  };
  Object.entries(QUIZ).forEach(([k, q]) => { if (STASKS[k]) STASKS[k].quiz = q; });

  /* ---------- 5 · practice and test modes ---------- */
  const store = {
    get(k, d){ try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  let mode = store.get("ra-mode", "practice");
  const applyMode = () => {
    document.documentElement.classList.toggle("ra-test", mode === "test");
    document.querySelectorAll("[data-ramode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.ramode === mode));
  };
  const modeHTML = () => `<div class="ra-mode" role="group" aria-label="Mode" title="Practice: the passage highlights as you read. Test: no help while reading.">
      <button type="button" data-ramode="practice" aria-pressed="${mode === "practice"}">Practice</button>
      <button type="button" data-ramode="test" aria-pressed="${mode === "test"}">Test</button></div>`;
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ramode]"); if (!b || recState.on) return;
    mode = b.dataset.ramode; store.set("ra-mode", mode); applyMode();
  });
  const _prompt = renderSPrompt;
  renderSPrompt = function(){
    _prompt.apply(this, arguments);
    const t = STASKS[sCurrent], top = $("sPromptBox").querySelector(".passage-card .card-top");
    if (t && t.kind === "read" && top && !top.querySelector(".ra-mode")) top.insertAdjacentHTML("beforeend", modeHTML());
    applyMode();
  };
  applyMode();

  /* ---------- feedback additions ---------- */
  const _score = scoreSpeech;
  scoreSpeech = function(){ $("sOut").classList.remove("ra"); return _score.apply(this, arguments); };

  const said = x => x.said && x.expected ? `you said “${x.said}” for “${x.expected}”` : x.expected ? `“${x.expected}” was not read` : x.said ? `you said “${x.said}”` : "";
  // 4 · the most important mistake first, and a message that matches the score
  function summary(R, ratio){
    const trailing = R.errs.filter(x => x.type === "Stopped before the end");
    const line = R.issues.find(x => x.type === "Skipped a line");
    const byPlace = (a, b) => (a.wi ?? 1e9) - (b.wi ?? 1e9);
    const meaning = R.errs.filter(x => x.meaning && x.type !== "Stopped before the end").sort(byPlace)[0];
    const other = R.errs.filter(x => x.type !== "Stopped before the end").sort(byPlace)[0];
    let top = "";
    if (trailing.length) top = `You stopped before the end: ${trailing.length} word${trailing.length > 1 ? "s were" : " was"} not read. Read right to the last word.`;
    else if (line) top = "You skipped a whole line. Keep your finger or the cursor under the line you are reading.";
    else if (meaning || other) { const x = meaning || other; top = `${x.type}: ${said(x)}. ${x.why}`; }
    else if (R.minors.length) { const x = R.minors[0]; top = `${x.type}: ${said(x)}. ${x.why}`; }
    else if (R.phrasing.mid && R.phrasing.mid.length) top = `You paused in the middle of a phrase (“${R.phrasing.mid[0]}”). Pause at commas and full stops instead.`;
    else if (R.pace.score !== null && R.pace.score < 3) top = R.pace.reason;
    const [cls, head, lead] = ratio >= .9 ? ["great", "Excellent reading!", top ? "One small thing to check:" : "You read clearly, accurately and at a good pace."]
      : ratio >= .7 ? ["good", "Good reading.", "Fix this first:"]
      : ratio >= .4 ? ["grow", "You're getting there.", "Start with this:"]
      : ["grow", "Good try. Reading aloud gets easier with practice.", "Start with this:"];
    return `<div class="callout ra-sum ${cls}"><b>${esc(head)}</b> ${esc(lead)}${top ? ` ${esc(top)}` : ""}</div>`;
  }

  // 12 · questions after the reading
  function quizHTML(t){
    if (!t.quiz) return "";
    return `<div class="section ra-quiz" data-k="${sCurrent}"><h3>Check your understanding</h3>
      <p class="sub">These don't change your reading score.</p>
      ${t.quiz.map((q, i) => `<div class="ra-q" data-q="${i}"><div class="ra-qt"><span>${i + 1}</span>${esc(q.q)}</div>
        <div class="ra-opts">${q.o.map((o, j) => `<button type="button" class="ra-opt" data-qo="${j}">${esc(o)}</button>`).join("")}</div></div>`).join("")}
      <div class="ra-qscore" role="status"></div></div>`;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest(".ra-opt"); if (!b) return;
    const box = b.closest(".ra-quiz"), qEl = b.closest(".ra-q"), t = STASKS[box.dataset.k]; if (!t || qEl.classList.contains("done")) return;
    const q = t.quiz[+qEl.dataset.q], pick = +b.dataset.qo;
    qEl.classList.add("done");
    qEl.querySelectorAll(".ra-opt").forEach((o, j) => { o.disabled = true; o.classList.toggle("right", j === q.a); o.classList.toggle("wrong", j === pick && j !== q.a); });
    const done = box.querySelectorAll(".ra-q.done"), right = [...done].filter(d => d.querySelector(".ra-opt.right:not(.wrong)") && !d.querySelector(".ra-opt.wrong")).length;
    if (done.length === t.quiz.length) box.querySelector(".ra-qscore").innerHTML = `<b>${right} of ${t.quiz.length} correct.</b> ${right === t.quiz.length ? "You understood the passage well." : "Read the passage again and look for the answers you missed."}`;
  });

  // 13 · teacher check: listen, change any mark, save (kept on this computer, can be downloaded)
  const REV_KEY = "ra-reviews";
  let lastRun = null;
  function teacherHTML(R, auto){
    const sel = (name, max, v) => `<label><span>${name}</span><select data-ramark="${name.toLowerCase()}">
      <option value="">—</option>${Array.from({ length: max + 1 }, (_, i) => `<option ${v === i ? "selected" : ""}>${i}</option>`).join("")}</select><small>/${max}</small></label>`;
    const n = store.get(REV_KEY, []).length;
    return `<details class="section ra-teacher"><summary>Teacher check</summary>
      <p class="sub">Listen to the recording, change any mark that is wrong, and save. Saved checks help improve the scoring rules.</p>
      <div class="ra-marks">${sel("Accuracy", 4, auto.acc)}${sel("Pace", 3, auto.pace)}${sel("Phrasing", 3, auto.phr)}<div class="ra-tot">Total <b data-ratot>${auto.total}</b>/10</div></div>
      <textarea data-ranote rows="2" placeholder="Notes, e.g. “4:30 was read correctly, the speech engine misheard it.”"></textarea>
      <div class="ra-trow"><button type="button" class="primary" data-rasave>Save check</button>
        <button type="button" class="ghost" data-raexport ${n ? "" : "disabled"}>Download saved checks (${n})</button><span class="ra-saved" role="status"></span></div></details>`;
  }
  const markTotal = box => [...box.querySelectorAll("[data-ramark]")].reduce((a, s) => a + (+s.value || 0), 0);
  document.addEventListener("change", e => { const s = e.target.closest("[data-ramark]"); if (s){ const box = s.closest(".ra-teacher"); box.querySelector("[data-ratot]").textContent = markTotal(box); } });
  document.addEventListener("click", e => {
    if (e.target.closest("[data-rasave]") && lastRun){
      const box = e.target.closest(".ra-teacher"), m = {};
      box.querySelectorAll("[data-ramark]").forEach(s => m[s.dataset.ramark] = s.value === "" ? null : +s.value);
      const list = store.get(REV_KEY, []);
      list.push({ when: new Date().toISOString(), task: lastRun.task, mode, source: lastRun.source, transcript: lastRun.transcript,
        auto: lastRun.auto, teacher: { ...m, total: markTotal(box) }, note: box.querySelector("[data-ranote]").value.trim(), errors: lastRun.errors });
      store.set(REV_KEY, list);
      box.querySelector(".ra-saved").textContent = `Saved. Teacher total ${markTotal(box)}/10 (tool gave ${lastRun.auto.total}/10).`;
      const ex = box.querySelector("[data-raexport]"); ex.disabled = false; ex.textContent = `Download saved checks (${list.length})`;
    }
    if (e.target.closest("[data-raexport]")){
      const blob = new Blob([JSON.stringify(store.get(REV_KEY, []), null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "read-aloud-teacher-checks.json"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
  });

  /* =========================================================
     Results page in the "Read aloud results – redesign mockup v2" format:
     1 summary (ring, band, one-line verdict, three sub-scores, how it's worked out)
     2 your next step   3 tabs: Your reading · Mistakes · Reading habits (· Questions)
     4 scoring details (teacher / admin only: open with ?teacher=1)
     ========================================================= */
  const TEACHER = /[?&](teacher|dev)=1\b/.test(location.search);
  const TYPE_TIP = {
    "Skipped a word": "Point at each word as you read",
    "Dropped a word ending": "Finish every -s and -ed",
    "Added a word ending": "Read the ending that is written",
    "Guessed from the first letter": "Look at the whole word before you say it",
    "Added a word": "Words you said that aren't in the text",
    "Number read wrongly": "Say times like 4:30 as “four thirty”",
    "Short form read wrongly": "Say “Dr.” as “Doctor”",
    "Changed the tense": "Watch past-tense verbs",
    "Similar-sounding word": "Listen to the difference between the two words",
    "Similar-looking word": "Check the order of the letters",
    "Changed the word order": "Read the words in the order they are written",
  };
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const dur = s => { s = Math.round(s); return s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`; };
  const pairHTML = x => x.said && x.expected ? `<span class="rr-pair"><del>${esc(x.said)}</del> → <ins>${esc(x.expected)}</ins></span>` : x.expected ? `<span class="rr-w">${esc(x.expected)}</span>` : `<span class="rr-q">“${esc(x.said || "")}”</span>`;
  function rowsByType(list){
    const by = new Map(); list.forEach(x => { if (!by.has(x.type)) by.set(x.type, []); by.get(x.type).push(x); });
    return [...by.entries()].sort((a, b) => b[1].length - a[1].length).map(([type, xs]) => {
      const onlyWords = xs.every(x => !x.said), onlyAdded = xs.every(x => x.said && !x.expected);
      const cell = onlyWords ? `<span class="rr-w">${xs.map(x => esc(x.expected || "")).join(", ")}</span>`
        : onlyAdded ? `<span class="rr-q">${xs.map(x => `“${esc(x.said)}”`).join(", ")}</span>`
        : xs.map(pairHTML).join("");
      const tip = TYPE_TIP[type] || "";
      return `<tr><td><b>${esc(type)}</b>${tip ? `<div class="rr-tip">${esc(tip)}</div>` : ""}</td><td>${cell}</td><td class="rr-num">${xs.length}</td></tr>`;
    }).join("");
  }
  function phrasingShort(P){
    if (P.score === null) return "Needs a microphone recording";
    const r = P.reason || "";
    if (/word-by-word/.test(r)) return "Paused after most words";
    if (/middle of a phrase|broke up phrases/.test(r)) return "Paused inside phrases";
    if (/ran on|read through/.test(r)) return "Ran through full stops";
    return "Paused at commas and full stops";
  }
  function nextStep(R, crit, t){
    const errs = R.errs, counts = {};
    errs.forEach(x => { const k = x.type === "Stopped before the end" ? "Skipped a word" : x.type; counts[k] = (counts[k] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 2);
    const NAME = { "Skipped a word": "skipped words", "Swapped for a similar word": "words read as a different word", "Changed the word": "words read as a different word",
      "Guessed from the first letter": "guesses from the first letter", "Dropped a word ending": "dropped endings", "Added a word": "added words", "Added a word ending": "added endings",
      "Changed the tense": "changed tenses", "Number read wrongly": "numbers read wrongly", "Short form read wrongly": "short forms read wrongly",
      "Similar-sounding word": "similar-sounding words", "Similar-looking word": "similar-looking words", "Changed the word order": "words in a different order" };
    const most = top.length ? ` Most of your mistakes were ${top.map(([k, n]) => `<b>${esc(NAME[k] || k.toLowerCase())} (${n})</b>`).join(" and ")}.` : "";
    const stopped = errs.some(x => x.type === "Stopped before the end");
    const weak = crit.filter(c => c.s !== null).sort((a, b) => a.s / a.m - b.s / b.m)[0];
    const allTop = crit.every(c => c.s === null || c.s === c.m);
    // long words in the passage, and endings that were dropped, as examples
    const long = [...new Set(t.text.split(/\s+/).map(w => w.replace(/[^A-Za-z-]/g, "")).filter(w => w.length >= 9))].slice(0, 3);
    const ends = errs.filter(x => x.type === "Dropped a word ending" && x.expected && x.said).slice(0, 2).map(x => `${esc(x.said)}<b>${esc(x.expected.slice(x.said.length))}</b>`);
    let lead, steps;
    if (allTop){ lead = "Great reading! Every part of your score is full."; steps = ["Try the next passage.", "Read this one again with more expression: let your voice rise at questions."]; }
    else if (weak.n === "Accuracy"){
      lead = (stopped ? "Read right to the last word, and get every word right first; speed will follow." : "Get every word right first; speed will follow.") + most;
      steps = [`Read the passage silently once.${long.length ? ` Say the long words to yourself: <i>${long.map(esc).join(", ")}</i>.` : ""}`,
        `Read it aloud slowly, pointing at each word, and finish every ending${ends.length ? ` (<i>${ends.join(", ")}</i>)` : ""}.`,
        "When you can read it with no skips, read it again in short phrases, at the speed you'd tell a friend a story."];
    } else if (weak.n === "Pace"){
      lead = (R.wpm > 180 ? "Slow down a little so every word is clear." : "Your words are mostly right; now let the reading flow.") + most;
      steps = ["Read the passage aloud 2–3 times.", R.wpm > 180 ? "Pause briefly at each comma and full stop." : "Aim for the speed you'd use to tell a friend a story.", "Record yourself again and compare the time."];
    } else {
      lead = "Read in phrases, not word by word." + most;
      steps = ["Mark the commas and full stops before you start.", "Read words that belong together in one breath, in groups of 3–4 words.", "Pause briefly at commas and a little longer at full stops."];
    }
    return `<div class="rr-next"><h3>Your next step</h3><p>${lead}</p><ol>${steps.map(s => `<li>${s}</li>`).join("")}</ol></div>`;
  }
  function passageHTML(R){
    const byWord = {}; R.issues.forEach(x => { if (!x.ins && x.wi >= 0) (byWord[x.wi] ||= []).push(x); });
    const insCls = c => c === "err" ? "a" : "r";
    const insTip = i => i.cls === "err" ? "Added" : i.type || "Repeated";
    const ins = list => (list || []).map(i => `<span class="rr-${insCls(i.cls)}" tabindex="0" data-tip="${esc(insTip(i))}">+${esc(i.w)}</span> `).join("");
    let h = "";
    R.words.forEach((w, i) => {
      h += ins(R.inserts[i]);
      const its = (byWord[i] || []).filter(x => x.cls !== "none" && x.cls !== "ok" && x.cls !== "note");
      const x = its[0];
      if (!x){ h += esc(w.w) + " "; return; }
      const cls = x.type === "Stopped before the end" || x.type === "Skipped a word" ? "s" : x.cls === "tip" ? "t" : x.cls === "minor" ? "m" : "e";
      const tip = x.type === "Stopped before the end" ? "Not read: stopped before the end" : x.type === "Skipped a word" ? "Skipped"
        : x.cls === "tip" ? `Sounded like: ${x.said}` : x.said ? `You said: ${x.said}` : x.type;
      h += `<span class="rr-${cls}" tabindex="0" data-tip="${esc(tip)}">${esc(w.w)}</span> `;
    });
    h += ins(R.inserts[R.words.length]);
    return h;
  }

  renderReadFeedback = function(R, t, transcript, timing, audioUrl, source){
    const out = $("sOut"); out.classList.add("ra");
    const crit = [
      { n: "Accuracy", s: R.accScore, m: 4, p: `${Math.round(R.accPct)}% of words correct` },
      { n: "Pace", s: R.pace.score, m: 3, p: R.wcpm !== null ? `${R.wcpm} correct words a minute` : "Needs the reading time" },
      { n: "Phrasing", s: R.phrasing.score, m: 3, p: phrasingShort(R.phrasing) },
    ];
    const measuredMax = crit.reduce((a, c) => a + (c.s === null ? 0 : c.m), 0), total = crit.reduce((a, c) => a + (c.s || 0), 0);
    const ratio = measuredMax ? total / measuredMax : 0;
    const band = ratio >= .9 ? "Excellent" : ratio >= .7 ? "Good" : ratio >= .4 ? "Developing" : "Beginning";
    const ringC = ratio >= .7 ? "var(--rr-blue)" : ratio >= .4 ? "var(--rr-amber)" : "var(--rr-red)";
    const nMist = R.errs.length + R.minors.length;
    const how = R.wcpm === null ? "" : R.wpm > 180 ? "read fast" : R.wcpm < 90 ? "read slowly" : "read at a good pace";
    const wbw = /word-by-word/.test(R.phrasing.reason || "") ? ", word by word" : "";
    const verdict = [`${plural(nMist, "mistake")} in ${R.refCount} words`, how ? how + wbw : "", timing.speakSecs ? dur(timing.speakSecs) : ""].filter(Boolean).join(" · ");
    const sumLine = crit.map(c => `${c.n} ${c.s === null ? "—" : c.s}`).join(" + ");

    const tips = R.issues.filter(x => x.cls === "tip");
    const errsMain = R.errs;
    const habits = [];
    const P = R.phrasing;
    if (/word-by-word/.test(P.reason || "")) habits.push(["Word-by-word reading", "You paused after most words. Try reading in groups of 3–4 words.", "Phrasing"]);
    if (P.mid && P.mid.length) habits.push(["Pauses inside phrases", `${plural(P.mid.length, "time")}, e.g. “${P.mid[0]}”. Pause at commas and full stops instead.`, "Phrasing"]);
    if (P.missed && P.missed.length) habits.push(["Ran through full stops", `No pause after ${P.missed.slice(0, 3).map(w => `“${w}”`).join(", ")}. Stop briefly at each full stop.`, "Phrasing"]);
    if (R.wcpm !== null && R.pace.score !== null && R.pace.score < 3) habits.push([R.wpm > 180 ? "Fast reading" : "Slow reading", R.pace.reason, "Pace"]);
    const group = (type, label, line) => { const xs = R.issues.filter(x => x.type === type); if (xs.length) habits.push([label, line(xs), "Not counted"]); };
    group("Repeated a word", "Repeated words", xs => `${xs.map(x => `“${esc(x.said)}”`).join(", ")}: going back to re-read is fine, it isn't counted.`);
    group("Went back and re-read", "Lost your place", xs => `You went back and read “${esc(xs[0].said)}” again. Keep a finger under the line.`);
    group("Filler", "Fillers", xs => `${xs.map(x => `“${esc(x.said)}”`).join(", ")}: noted, not counted.`);
    group("Long hesitation", "Long pauses", xs => esc(xs[0].why.replace(/ Noted, not counted\./, "")));
    group("Sounded out the word", "Sounding out", xs => `${xs.map(x => `“${esc(x.said)}”`).join(", ")}: practise saying it smoothly.`);
    group("Corrected yourself", "Self-corrections", xs => `${plural(xs.length, "time")}: fixing a mistake straight away is a good habit.`);
    group("Name said differently", "Names", xs => `${xs.map(x => `“${esc(x.expected)}”`).join(", ")} said your own way: that's fine.`);
    group("Read the title", "Read the title", () => "Reading the title first is fine.");
    group("Said the instruction", "Said the instruction", () => "Saying the instruction before you start is fine.");

    const quiz = t.quiz ? quizHTML(t).replace('<h3>Check your understanding</h3>', "") : "";
    const tabs = [["p1", "Your reading", ""], ["p2", "Mistakes", `<span class="rr-n">${nMist}</span>`], ["p3", "Reading habits", `<span class="rr-n g">${habits.length}</span>`]].concat(t.quiz ? [["p4", "Questions", `<span class="rr-n g">${t.quiz.length}</span>`]] : []);

    // no separate score hero here: the summary card is the one place the score shows
    let h = `<div class="rr">
      <section class="rr-card rr-summary">
        <div class="rr-ring" style="background:conic-gradient(${ringC} 0 ${Math.round(ratio * 100)}%,#eceef2 ${Math.round(ratio * 100)}% 100%)"><div>${total}<small>/${measuredMax}</small></div></div>
        <div>
          <div class="rr-band">${band}</div>
          <div class="rr-verdict">${esc(verdict)}</div>
          <div class="rr-subs">${crit.map(c => `<div class="rsub"><b>${c.n}</b><div class="rr-val">${c.s === null ? "—" : c.s} <span>/ ${c.m}</span></div>
            <div class="rr-bar">${Array.from({ length: c.m }, (_, k) => `<i class="${c.s !== null && k < c.s ? "on" : ""}"></i>`).join("")}</div><p>${esc(c.p)}</p></div>`).join("")}</div>
          <div class="rr-how">Your score = ${sumLine} = <b>${total} / ${measuredMax}</b> · <a role="button" tabindex="0" data-rrhow>How is this worked out?</a></div>
          <div class="rr-howbox"><b>Accuracy (up to 4)</b> goes up as more words are read correctly; a minor error counts as half a mistake. <b>Pace (up to 3)</b> goes up as you read more correct words a minute, up to a natural speaking speed. <b>Phrasing (up to 3)</b> goes up when you pause at commas and full stops, not between every word.${measuredMax < 10 ? " Parts shown as — weren't measured this time, so the score is out of " + measuredMax + "." : ""}</div>
        </div>
      </section>
      ${nextStep(R, crit, t)}
      <section class="rr-card rr-tabs">
        <div class="rr-tabbar" role="tablist">${tabs.map(([id, l, n], i) => `<button type="button" role="tab" class="rr-tab ${i ? "" : "on"}" data-rrtab="${id}" aria-selected="${!i}">${l}${n}</button>`).join("")}</div>
        <div class="rr-panel on" data-rrp="p1">
          <div class="rr-passage">${passageHTML(R)}</div>
          <div class="rr-legend"><span><span class="rr-e">word</span> mistake</span><span><span class="rr-m">word</span> minor</span><span><span class="rr-s">word</span> skipped</span><span><span class="rr-a">+word</span> added</span><span><span class="rr-t">word</span> pronunciation tip</span><span><span class="rr-r">+word</span> repeated</span><span>Hover or tap a word to see what you said</span></div>
          ${audioUrl ? `<div class="rr-audio"><audio controls src="${audioUrl}"></audio><span>Your recording</span></div>` : ""}
        </div>
        <div class="rr-panel" data-rrp="p2"><table>
          <thead><tr><th>Mistake</th><th>You said → the text says</th><th class="rt">Times</th></tr></thead>
          <tbody>
            <tr class="rr-sec"><td colspan="3">Errors <span class="rr-pill p-err">Count as 1 each</span></td></tr>
            ${errsMain.length ? rowsByType(errsMain) : `<tr><td colspan="2" class="rr-empty">None in this reading.</td><td class="rr-num">0</td></tr>`}
            <tr class="rr-sec"><td colspan="3">Minor errors <span class="rr-pill p-min">Count as ½ each</span></td></tr>
            ${R.minors.length ? rowsByType(R.minors) : `<tr><td colspan="2" class="rr-empty">None in this reading. Minor errors show here, e.g. “a” for “the”, a word that means the same, or saying a punctuation mark.</td><td class="rr-num">0</td></tr>`}
            <tr class="rr-sec"><td colspan="3">Pronunciation tips <span class="rr-pill p-tip">Not counted</span></td></tr>
            ${tips.length ? `<tr><td><b>Sounded like another word</b><div class="rr-tip">Listeners still understood you, so these don't count</div></td><td>${tips.map(x => x.expected ? pairHTML(x) : `<span class="rr-q">“${esc(x.said)}”</span>`).join("")}</td><td class="rr-num">${tips.length}</td></tr>` : `<tr><td colspan="2" class="rr-empty">None in this reading.</td><td class="rr-num">0</td></tr>`}
          </tbody>
          <tfoot><tr><td colspan="2">For your accuracy score: ${plural(R.errs.length, "error")} + ${R.minors.length} minor (×½) = ${+(R.errs.length + R.minors.length * R.minorW).toFixed(1)} mistakes in ${R.refCount} words → ${Math.round(R.accPct)}% correct</td><td class="rr-num">${+(R.errs.length + R.minors.length * R.minorW).toFixed(1)}</td></tr></tfoot>
        </table></div>
        <div class="rr-panel" data-rrp="p3">${habits.length ? `<table>
          <thead><tr><th>What we noticed</th><th>Detail</th><th>Affects</th></tr></thead>
          <tbody>${habits.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${b}</td><td><span class="rr-pill p-note">${esc(c)}</span></td></tr>`).join("")}</tbody></table>` : `<p class="rr-empty">Nothing to note: smooth, steady reading.</p>`}</div>
        ${t.quiz ? `<div class="rr-panel" data-rrp="p4">${quiz}</div>` : ""}
      </section>
      ${TEACHER ? `<details class="rr-admin">
        <summary>Scoring details <span class="rr-tag">Teacher / admin only · hidden from learners</span></summary>
        <div class="rr-kv">
          <span>Words in passage / words heard</span><b>${R.refCount} / ${R.hypCount}</b>
          <span>Read correctly</span><b>${R.correct}</b>
          <span>Errors / minor errors (weight)</span><b>${R.errs.length} / ${R.minors.length} (×${R.minorW})</b>
          <span>Accuracy bands</span><b>97% = 4 · 93% = 3 · 85% = 2 · 70% = 1</b>
          <span>Correct words / words per minute</span><b>${R.wcpm ?? "—"} / ${R.wpm ?? "—"}</b>
          <span>Pace band 3</span><b>≥110 correct and ≤180 total words/min</b>
          <span>Pauses (0.4–2 s) / long hesitations (≥2 s)</span><b>${timing.measured ? timing.pauses.filter(p => p.dur < 2).length + " / " + timing.longPauses : "—"}</b>
          <span>Mode / transcript</span><b>${mode === "test" ? "Test" : "Practice"} · ${source === "mic" ? "speech recognition" : "typed"}</b>
        </div>
        <p class="rr-muted"><b>What the speech engine heard:</b> ${esc(transcript)}</p>
        ${teacherHTML(R, { acc: R.accScore, pace: R.pace.score, phr: R.phrasing.score, total })}
      </details>` : ""}
    </div>`;
    out.innerHTML = h;
    lastRun = { task: sCurrent, source, transcript, auto: { acc: R.accScore, pace: R.pace.score, phr: R.phrasing.score, total, wcpm: R.wcpm },
      errors: R.errs.concat(R.minors).map(x => ({ type: x.type, said: x.said || "", expected: x.expected || "" })) };
  };
  document.addEventListener("click", e => {
    const tb = e.target.closest("[data-rrtab]");
    if (tb){
      const card = tb.closest(".rr-tabs");
      card.querySelectorAll("[data-rrtab]").forEach(b => { b.classList.toggle("on", b === tb); b.setAttribute("aria-selected", b === tb); });
      card.querySelectorAll("[data-rrp]").forEach(p => p.classList.toggle("on", p.dataset.rrp === tb.dataset.rrtab));
      return;
    }
    const hw = e.target.closest("[data-rrhow]"); if (hw) hw.closest(".rr-summary").querySelector(".rr-howbox").classList.toggle("on");
  });
})();
