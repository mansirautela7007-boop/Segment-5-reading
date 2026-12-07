/* =========================================================
   results.js — every Segment 1 result uses one layout:
   "Read aloud results – redesign mockup v2"
     1  summary card: score ring, band, one-line verdict, sub-score cards with bars,
        "Your score = …" and "How is this worked out?"
     2  "Your next step" box (what to do first, as numbered steps)
     3  tabs: your answer · mistakes · habits
     4  scoring details (teachers / admins only: open the page with ?teacher=1)
   The styles are the read-aloud ones in readaloud.css (.rr …); tabs and
   "How is this worked out?" are handled in readaloud.js.

   Used by: Five situations and Introduce someone (spoken answers, below)
            Spot the mistake (seg2.js, via window.RR)
   ========================================================= */
(function(){
  "use strict";
  const TEACHER = /[?&](teacher|dev)=1\b/.test(location.search);
  const plural = (n, w) => `${n} ${n === 1 ? w : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s"}`;
  const ringColor = r => r >= .7 ? "var(--rr-blue)" : r >= .4 ? "var(--rr-amber)" : "var(--rr-red)";
  const bandOf = r => r >= .875 ? "Excellent" : r >= .625 ? "Good" : r >= .375 ? "Developing" : "Beginning";
  const mmss = s => { s = Math.round(s || 0); return s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`; };

  /* ---------- building blocks ---------- */
  // subs: [{n:name, s:score|null, m:max, p:one line}]
  function summary({ total, max, band, verdict, subs, how, extra }){
    const ratio = max ? total / max : 0, pct = Math.round(ratio * 100);
    const sumLine = subs.filter(c => !c.info).map(c => `${esc(c.n)} ${c.s === null ? "—" : c.s}`).join(" + ");
    return `<section class="rr-card rr-summary">
        <div class="rr-ring" style="background:conic-gradient(${ringColor(ratio)} 0 ${pct}%,#eceef2 ${pct}% 100%)"><div>${total}<small>/${max}</small></div></div>
        <div>
          <div class="rr-band">${esc(band || bandOf(ratio))}</div>
          <div class="rr-verdict">${esc(verdict)}</div>
          <div class="rr-subs" style="grid-template-columns:repeat(${Math.min(subs.length, 4)},minmax(0,1fr))">${subs.map(c => `<div class="rsub ${c.info ? "info" : ""}"><b>${esc(c.n)}</b><div class="rr-val">${c.s === null ? "—" : c.s} <span>/ ${c.m}</span></div>
            <div class="rr-bar">${Array.from({ length: c.m }, (_, k) => `<i class="${c.s !== null && k < c.s ? "on" : ""}"></i>`).join("")}</div><p>${esc(c.p)}</p></div>`).join("")}</div>
          <div class="rr-how">Your score = ${sumLine} = <b>${total} / ${max}</b> · <a role="button" tabindex="0" data-rrhow>How is this worked out?</a></div>
          <div class="rr-howbox">${how}</div>
          ${extra || ""}
        </div>
      </section>`;
  }
  const nextBox = (lead, steps) => `<div class="rr-next"><h3>Your next step</h3><p>${lead}</p>${steps.length ? `<ol>${steps.map(s => `<li>${s}</li>`).join("")}</ol>` : ""}</div>`;
  // tabs: [{id, label, n (count or null), grey (bool), html}]
  function tabsCard(tabs){
    return `<section class="rr-card rr-tabs">
        <div class="rr-tabbar" role="tablist">${tabs.map((t, i) => `<button type="button" role="tab" class="rr-tab ${i ? "" : "on"}" data-rrtab="${t.id}" aria-selected="${!i}">${esc(t.label)}${t.n === null || t.n === undefined ? "" : `<span class="rr-n ${t.grey ? "g" : ""}">${t.n}</span>`}</button>`).join("")}</div>
        ${tabs.map((t, i) => `<div class="rr-panel ${i ? "" : "on"}" data-rrp="${t.id}">${t.html}</div>`).join("")}
      </section>`;
  }
  const admin = (rows, extra) => TEACHER ? `<details class="rr-admin">
        <summary>Scoring details <span class="rr-tag">Teacher / admin only · hidden from learners</span></summary>
        <div class="rr-kv">${rows.map(([k, v]) => `<span>${esc(k)}</span><b>${esc(String(v))}</b>`).join("")}</div>
        ${extra || ""}
      </details>` : "";
  const sec = (label, pill, cls) => `<tr class="rr-sec"><td colspan="3">${esc(label)} <span class="rr-pill ${cls}">${esc(pill)}</span></td></tr>`;
  const emptyRow = msg => `<tr><td colspan="2" class="rr-empty">${esc(msg)}</td><td class="rr-num">0</td></tr>`;
  const pair = (said, fix) => fix ? `<span class="rr-pair"><del>${esc(said)}</del> → <ins>${esc(fix)}</ins></span>` : `<span class="rr-q">“${esc(said)}”</span>`;
  window.RR = { summary, nextBox, tabsCard, admin, sec, emptyRow, pair, plural, mmss, bandOf, TEACHER };

  /* =========================================================
     Spoken answers (Five situations · Introduce someone)
     Same scoring as before: Content, Fluency, Language accuracy, Vocabulary (0–4 each).
     ========================================================= */
  const STEPS = {
    Content: miss => [
      `Before you speak, count the points on your fingers${miss.length ? `: <b>${miss.map(esc).join("</b>, <b>")}</b>` : ""}.`,
      "Say each point in its own short sentence.",
      "Record again and check that every point in <i>Your answer</i> has a tick.",
    ],
    Fluency: () => [
      "Say your answer once in your head before you record.",
      "Speak at the speed you'd use with a friend, with a short pause at the end of each idea.",
      "If you lose a word, pause quietly instead of saying “umm”.",
    ],
    "Language accuracy": errs => [
      "Open <i>Mistakes</i> and read each correction.",
      errs[0] && errs[0].fix && errs[0].fix.length ? `Say the corrected words aloud 2–3 times: <i>${esc(errs[0].fix[0])}</i>.` : "Say the corrected sentences aloud 2–3 times.",
      "Record again and listen for your verbs (am / is / are) and word endings.",
    ],
    Vocabulary: () => [
      "Swap one word you repeated for a new one, e.g. <i>like → enjoy, love</i>.",
      "Add one describing word (<i>friendly, helpful, new</i>).",
      "Record again using your new words.",
    ],
  };

  window.scoreSpoken = async function(t, transcript, timing, audioUrl, source){
    const out = $("sOut");
    out.innerHTML = `<div class="empty"><span class="spinner"></span> Checking your answer…</div>`;
    const clean = transcript.replace(/\s+/g, " ").trim();
    const fillers = (clean.match(FILLERS) || []).length; FILLERS.lastIndex = 0;
    const forGrammar = clean.replace(FILLERS, "").replace(/\s+/g, " ").trim(); FILLERS.lastIndex = 0;
    const ctx = buildCtx(forGrammar, { label: t.label, prompt: t.prompt, points: t.points, keywords: t.keywords, min: 0, max: 9999, custom: t.custom });
    if (ctx.sents.length <= 1) ctx.sents = [{ text: forGrammar, start: 0, end: forGrammar.length }];

    const g = await grammarCheck(forGrammar);
    const errors = g.issues.filter(i => (i.type === "grammar" || i.type === "word choice") && !/SENT_START|UPPERCASE|COMMA|PUNCT|CAPITAL|WHITESPACE|RUN_ON|MISSING_.*_PUNCT/i.test(i.rule));
    ctx.errors = errors;
    const nWords = words(forGrammar);
    const secs = timing.speakSecs ? Math.round(timing.speakSecs) : null;

    // ---- scores (unchanged rules) ----
    const content = SCORERS.checklist(ctx);
    let fluency = { score: null, reason: "Not measured: no recording time." }, wpm = null;
    const habits = [];   // [what, detail, affects, counts?]
    if (timing.speakSecs){
      wpm = Math.round(nWords / (timing.speakSecs / 60));
      let s = 4;
      if (wpm < 80){ s -= 2; habits.push(["Slow speaking", `${wpm} words a minute. Aim for the speed you'd use with a friend (about 100–190).`, "Fluency", true]); }
      else if (wpm < 100){ s -= 1; habits.push(["A little slow", `${wpm} words a minute. Aim for about 100–190.`, "Fluency", true]); }
      else if (wpm > 190){ s -= 1; habits.push(["Very fast", `${wpm} words a minute. Slow down a little so every word is clear.`, "Fluency", true]); }
      if (timing.longPauses >= 3){ s -= 1; habits.push(["Long pauses", `You stopped for 2 seconds or more, ${timing.longPauses} times.`, "Fluency", true]); }
      else if (timing.longPauses > 0) habits.push(["Long pauses", `You stopped for 2 seconds or more, ${timing.longPauses} time${timing.longPauses > 1 ? "s" : ""}.`, "Not counted", false]);
      if (timing.measured && timing.pauseRatio > 0.4){ s -= 1; habits.push(["Lots of silence", `You were silent for ${Math.round(timing.pauseRatio * 100)}% of the time.`, "Fluency", true]); }
      if (t.minSec && timing.speakSecs < t.minSec){ s -= 1; habits.push(["Short answer", `${secs} s. Aim for ${t.minSec}–${t.maxSec} s: add one more detail.`, "Fluency", true]); }
      else if (t.maxSec && timing.speakSecs > t.maxSec) habits.push(["Long answer", `${secs} s. Aim for ${t.minSec}–${t.maxSec} s: keep to the points.`, "Not counted", false]);
      const perMin = fillers / (timing.speakSecs / 60);
      if (perMin > 6){ s -= 1; habits.push(["Fillers", `You said “umm” or “uh” ${fillers} times. A short silent pause sounds more confident.`, "Fluency", true]); }
      else if (fillers) habits.push(["Fillers", `You said “umm” or “uh” ${fillers} time${fillers > 1 ? "s" : ""}. That's fine; fewer sounds more confident.`, "Not counted", false]);
      const fl = habits.filter(h => h[3]).map(h => h[0].toLowerCase());
      fluency = { score: clamp(s), reason: fl.length ? cap(fl.join(", ")) + "." : `Smooth and steady, ${wpm} words a minute.` };
    } else if (fillers) habits.push(["Fillers", `You said “umm” or “uh” ${fillers} time${fillers > 1 ? "s" : ""}.`, "Not counted", false]);
    if (ctx.repeated.length) habits.push(["Repeated words", `${ctx.repeated.slice(0, 4).map(esc).join(", ")}. Try a different word now and then.`, "Vocabulary", false]);
    const accuracy = SCORERS.accuracy({ ...ctx, n: nWords, errors });
    const vocab = SCORERS.vocab(ctx);
    const done = ctx.checklist.filter(c => c.status === "done"), miss = ctx.checklist.filter(c => c.status !== "done");
    const crit = [
      { n: "Content", s: content.score, m: 4, p: miss.length ? `${done.length} of ${ctx.checklist.length} points covered` : `All ${ctx.checklist.length} points covered` },
      { n: "Fluency", s: fluency.score, m: 4, p: wpm !== null ? `${wpm} words a minute` + (habits.some(h => h[2] === "Fluency") ? ", see habits" : "") : "Not measured" },
      { n: "Language accuracy", s: accuracy.score, m: 4, p: errors.length ? `${plural(errors.length, "grammar mistake")} in ${nWords} words` : "No grammar mistakes found" },
      { n: "Vocabulary", s: vocab.score, m: 4, p: `${Math.round(ctx.ttr * 100)}% different words` },
    ];
    const measured = crit.filter(c => c.s !== null);
    const total = measured.reduce((a, c) => a + c.s, 0), max = measured.length * 4;

    // ---- verdict line ----
    const vparts = [];
    vparts.push(`${done.length} of ${ctx.checklist.length} points`);
    vparts.push(errors.length ? plural(errors.length, "grammar mistake") : "no grammar mistakes");
    if (wpm !== null) vparts.push(wpm < 80 ? "spoke slowly" : wpm < 100 ? "a little slow" : wpm > 190 ? "spoke very fast" : "steady pace");
    if (secs !== null) vparts.push(mmss(secs));
    const how = `<b>Content (up to 4)</b> goes up with each point you cover. <b>Fluency (up to 4)</b> starts at 4 and goes down for a pace that is too slow or too fast, long stops, lots of silence, a very short answer or many fillers. <b>Language accuracy (up to 4)</b> goes down with more grammar mistakes for every 100 words. <b>Vocabulary (up to 4)</b> goes up as you use more different words.${max < 16 ? ` Parts shown as — weren't measured this time, so the score is out of ${max}.` : ""} Pronunciation and accent are never scored.`;
    const offTask = ctx.offTask ? `<div class="callout warn" style="margin-top:12px"><b>This answer may be off-topic.</b> It uses very few of the question's key words.</div>` : "";

    // ---- next step: the weakest part first ----
    const weakest = [...measured].sort((a, b) => a.s / a.m - b.s / b.m)[0];
    let next;
    if (!weakest || weakest.s === weakest.m) next = nextBox("<b>Great work.</b> Every part is at the top. Next time, add one more detail or example to make it even richer.", []);
    else {
      const leadBits = {
        Content: `Cover every point first. You missed ${miss.length ? `<b>${miss.map(m => esc(m.point)).join("</b>, <b>")}</b>` : "a point"}.`,
        Fluency: `Make it smoother: ${esc(fluency.reason.replace(/\.$/, "").toLowerCase())}.`,
        "Language accuracy": `Fix the grammar: ${plural(errors.length, "mistake")} in ${nWords} words.`,
        Vocabulary: "Use a wider range of words.",
      };
      const pat = findPattern(errors);
      next = nextBox(leadBits[weakest.n] + (pat ? ` ${esc(pat)}` : ""), STEPS[weakest.n](weakest.n === "Content" ? miss.map(m => m.point) : errors));
    }

    // ---- tab 1: your answer ----
    const said = forGrammar ? highlight(forGrammar, errors.map((e, i) => ({ ...e, n: i + 1 }))) : `<span class="rr-empty">Nothing was heard.</span>`;
    const pts = `<div class="rr-points">${ctx.checklist.map(c => `<span class="${c.status === "done" ? "ok" : "miss"}">${c.status === "done" ? "✓" : "○"} ${esc(c.point)}</span>`).join("")}</div>`;
    const tab1 = `<div class="rr-label">Points to cover</div>${pts}
      <div class="rr-label">What you said</div><div class="rr-passage rr-said">${said}</div>
      <div class="rr-legend"><span><mark class="serious">word</mark> grammar or word choice</span><span>Tap a marked word to see the fix</span><span>Spoken answers aren't marked for punctuation or spelling</span></div>
      ${audioUrl ? `<div class="rr-audio"><audio controls src="${audioUrl}"></audio><span>Your recording</span></div>` : ""}`;

    // ---- tab 2: mistakes ----
    const byType = {}; errors.forEach(e => (byType[e.ruleName || e.type] ||= []).push(e));
    const errRows = Object.entries(byType).sort((a, b) => b[1].length - a[1].length).map(([type, xs]) =>
      `<tr><td><b>${esc(cap(type))}</b>${xs[0].why ? `<div class="rr-tip">${esc(xs[0].why)}</div>` : ""}</td><td>${xs.map(x => pair(x.span, x.fix && x.fix[0])).join("")}</td><td class="rr-num">${xs.length}</td></tr>`).join("");
    const missRows = miss.map(m => `<tr><td><b>Missed: ${esc(m.point)}</b></td><td><span class="rr-tip">Say this in your answer.</span></td><td class="rr-num">1</td></tr>`).join("");
    const tips = ctx.ieTips.map(x => x.msg);
    const tab2 = `<table>
        <thead><tr><th>Mistake</th><th>You said → better</th><th class="rt">Times</th></tr></thead>
        <tbody>
          ${sec("Grammar and word choice", "Language accuracy", "p-err")}
          ${errRows || emptyRow("None in this answer.")}
          ${sec("Points not covered", "Content", "p-min")}
          ${missRows || emptyRow("None: you covered every point.")}
          ${sec("Tips", "Not counted", "p-tip")}
          ${tips.length ? `<tr><td colspan="2">${tips.map(x => `<div class="rr-tip" style="margin:2px 0">${esc(x)}</div>`).join("")}</td><td class="rr-num">${tips.length}</td></tr>` : emptyRow("None this time.")}
        </tbody>
        <tfoot><tr><td colspan="2">${plural(errors.length, "grammar mistake")} + ${plural(miss.length, "missed point")}</td><td class="rr-num">${errors.length + miss.length}</td></tr></tfoot>
      </table>`;

    // ---- tab 3: speaking habits ----
    const tab3 = habits.length ? `<table>
        <thead><tr><th>What we noticed</th><th>Detail</th><th>Affects</th></tr></thead>
        <tbody>${habits.map(([a, b, c]) => `<tr><td><b>${esc(a)}</b></td><td>${b}</td><td><span class="rr-pill p-note">${esc(c)}</span></td></tr>`).join("")}</tbody></table>`
      : `<p class="rr-empty">Nothing to note: smooth, steady speaking.</p>`;

    const h = `<div class="rr rr-spoken">
      ${summary({ total, max, verdict: vparts.join(" · "), subs: crit, how, extra: offTask })}
      ${next}
      ${tabsCard([
        { id: "p1", label: "Your answer", html: tab1 },
        { id: "p2", label: "Mistakes", n: errors.length + miss.length, html: tab2 },
        { id: "p3", label: "Speaking habits", n: habits.length, grey: true, html: tab3 },
      ])}
      ${admin([
        ["Words spoken", nWords],
        ["Speaking time / target", `${secs ?? "—"} s / ${t.minSec || "—"}–${t.maxSec || "—"} s`],
        ["Words per minute", `${wpm ?? "—"} (100–190 natural)`],
        ["Long hesitations (≥2 s)", timing.measured ? timing.longPauses : "—"],
        ["Silent time", timing.measured ? Math.round(timing.pauseRatio * 100) + "%" : "—"],
        ["Fillers", fillers],
        ["Grammar issues per 100 words", (errors.length * 100 / Math.max(nWords, 1)).toFixed(1)],
        ["Word variety", Math.round(ctx.ttr * 100) + "%"],
        ["Points covered", `${done.length}/${ctx.checklist.length}`],
        ["Scores (C / F / LA / V)", crit.map(c => c.s ?? "—").join(" / ")],
        ["Transcript", source === "mic" ? "speech recognition" : "typed"],
        ["Grammar check", g.source === "lt" ? "LanguageTool" : "basic offline checks"],
      ], `<p class="rr-muted"><b>What the speech engine heard:</b> ${esc(transcript)}</p>`)}
    </div>`;
    out.innerHTML = h;
  };
})();
