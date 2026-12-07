/* =========================================================
   dev-map.js — testing shortcut: a "Dev" button in the bottom-left
   corner (above the colour dot) opens a map of the whole game, so you
   can jump to any screen without playing through. Shortcut: G.
   Works on "Choose your segment" (tools/module/index.html) and on the
   segment page (tools/module/segment/index.html).
   From the chooser, a jump opens the segment page with ?go=stop:part.
   ========================================================= */
(function(){
  "use strict";
  if (window.__devMap) return; window.__devMap = 1;

  // every screen of Segment 5 (ids are the ones seg5.js's __seg5.set() understands)
  const MAP = [
    { k: "s5story", n: "Meet the scenario", parts: [["0", "Scene 1 · After registration"], ["1", "Scene 2 · Asking the way"], ["2", "Scene 3 · Signs in the corridor"], ["3", "Scene 4 · Staff Room / Store Room"], ["4", "Scene 5 · Stops at the Store Room"], ["5", "Scene 6 · The wrong room"], ["6", "Scene 7 · The two signs"], ["end", "End of the story"]] },
    { k: "s5turn", n: "Your turn", parts: [["ask", "Have you ever gone to the wrong place?"], ["reflect", "Reflect: what happened?"], ["bridge", "Up next: the reading card"]] },
    { k: "s5read", n: "Reading card", parts: [["intro", "Introduction"], ["card", "Reading card + glossary"], ["q0", "Question 1 · road signs"], ["q1", "Question 2 · signs inside buildings"], ["q2", "Question 3 · why signs get confused"], ["bridge", "Reading done · up next: signs"]] },
    { k: "s5signs", n: "Sign gallery", parts: [["gallery", "Sign gallery (flip cards)"], ["match", "Matching game"], ["matchdone", "Matching game · all matched"], ["bridge", "Up next: grammar (prepositions)"]] },
  ];
  const inSeg = /\/segment\//.test(location.pathname);
  const URL_SEG = inSeg ? "index.html" : "segment/index.html";
  const URL_HOME = inSeg ? "../index.html" : "index.html";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  /* ---------- jumping ---------- */
  const live = () => inSeg && window.__seg5 && typeof window.openTask === "function";
  function jump(k, part){
    if (!live()){ location.href = `${URL_SEG}?go=${encodeURIComponent(k + (part ? ":" + part : ""))}`; return; }
    if (typeof recState !== "undefined" && recState.on) return;
    const fb = document.getElementById("fbModal"); if (fb && fb.classList.contains("show")) document.getElementById("fbClose").click();
    window.__noCover = true;   // no black screen for dev jumps
    try {
      if (part !== undefined) window.__seg5.set(k, part);
      const inTask = !document.getElementById("speakView").hidden;
      if (inTask && k === sCurrent) renderSPrompt(); else window.openTask(k);
    } finally { setTimeout(() => { window.__noCover = false; }, 50); }
  }
  function roadmap(){
    if (!live()){ location.href = URL_SEG; return; }
    window.__noCover = true;
    try { if (!document.getElementById("speakView").hidden) window.goHome(); } finally { setTimeout(() => { window.__noCover = false; }, 50); }
  }
  function chooser(done){
    try {
      if (done){ localStorage.setItem("cs-seg5-done", "1"); sessionStorage.setItem("cs-seg5-celebrate", "1"); }
      else localStorage.removeItem("cs-seg5-done");
    } catch (e) {}
    location.href = URL_HOME;
  }

  /* ---------- button + panel ---------- */
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "devm-btn"; btn.title = "Jump to any part of the game  ·  shortcut: G";
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg><span>Dev</span>';
  const panel = document.createElement("aside");
  panel.className = "devm-panel"; panel.setAttribute("aria-label", "Game map");

  function here(){
    if (!inSeg) return "chooser";
    const sv = document.getElementById("speakView");
    if (!sv || sv.hidden) return "roadmap";
    return typeof sCurrent === "string" ? sCurrent : "";
  }
  function render(){
    const h = here();
    panel.innerHTML = `
      <div class="devm-head"><div><small>Dev · jump anywhere</small><b>Game map</b></div>
        <button type="button" class="devm-x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="devm-body">
        <button type="button" class="devm-row devm-top ${h === "chooser" ? "here" : ""}" data-devm="chooser"><span class="devm-n">⌂</span><span><b>Choose your segment</b><small>Start screen</small></span>${ARROW}</button>
        <button type="button" class="devm-row devm-top ${h === "roadmap" ? "here" : ""}" data-devm="roadmap"><span class="devm-n">5</span><span><b>Segment 5 · Reading Signs</b><small>Roadmap: your 4 stops</small></span>${ARROW}</button>
        <ol>${MAP.map((st, i) => `
          <li><button type="button" class="devm-row devm-st ${h === st.k ? "here" : ""}" data-devm="${st.k}"><span class="devm-n sm">${i + 1}</span><span><b>${esc(st.n)}</b><small>Stop ${i + 1} · from the start</small></span>${ARROW}</button>
            <ul>${st.parts.map(([id, label]) => `<li><button type="button" class="devm-row devm-pt" data-devm="${st.k}|${id}">${esc(label)}</button></li>`).join("")}</ul></li>`).join("")}</ol>
        <button type="button" class="devm-row devm-top" data-devm="done"><span class="devm-n ok">✓</span><span><b>Segment complete</b><small>Back to the start screen, Segment 5 done</small></span>${ARROW}</button>
        <button type="button" class="devm-row devm-reset" data-devm="reset">Reset progress (Segment 5 not done)</button>
      </div>`;
  }
  const isOpen = () => panel.classList.contains("show");
  const open = () => { render(); panel.classList.add("show"); btn.classList.add("on"); btn.setAttribute("aria-expanded", "true"); };
  const close = () => { panel.classList.remove("show"); btn.classList.remove("on"); btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", () => isOpen() ? close() : open());
  panel.addEventListener("click", e => {
    if (e.target.closest(".devm-x")) return close();
    const b = e.target.closest("[data-devm]"); if (!b) return;
    const v = b.dataset.devm; close();
    if (v === "chooser") return chooser(false);
    if (v === "done") return chooser(true);
    if (v === "reset"){ try { localStorage.removeItem("cs-seg5-done"); } catch (e) {} return location.reload(); }
    if (v === "roadmap") return roadmap();
    const [k, part] = v.split("|");
    jump(k, part === undefined ? MAP.find(s => s.k === k).parts[0][0] : part);
  });
  document.addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (e.key === "Escape" && isOpen()){ close(); e.stopImmediatePropagation(); }
    else if ((e.key === "g" || e.key === "G") && !e.metaKey && !e.ctrlKey && !e.altKey) btn.click();
  }, true);
  document.addEventListener("pointerdown", e => { if (isOpen() && !panel.contains(e.target) && !btn.contains(e.target)) close(); });

  /* ---------- ?go=stop:part (a jump from the chooser) ---------- */
  if (inSeg){
    const go = (location.search.match(/[?&]go=([^&]+)/) || [])[1];
    if (go){
      const [k, part] = decodeURIComponent(go).split(":");
      const run = () => { if (live() && typeof STASKS !== "undefined" && STASKS[k]) jump(k, part); };   // STASKS is a const, not on window
      if (document.readyState === "complete") setTimeout(run, 400); else addEventListener("load", () => setTimeout(run, 400));
      history.replaceState(null, "", location.pathname);   // a reload starts normally
    }
  }

  /* ---------- styles ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .devm-btn{position:fixed;left:16px;bottom:52px;z-index:61;display:inline-flex;align-items:center;gap:7px;height:32px;border:0;border-radius:999px;padding:0 12px 0 10px;
    font:700 12.5px/1 Inter,system-ui,-apple-system,sans-serif;color:#3a2600;background:#ffb547;box-shadow:0 0 0 2px #fff,0 8px 20px -8px rgba(0,0,0,.5);cursor:pointer;transition:transform .2s}
  .devm-btn:hover{transform:translateY(-1px)}
  .devm-btn svg{width:15px;height:15px}
  .devm-btn.on{background:#0d0f14;color:#fff}
  .devm-panel{position:fixed;left:12px;bottom:94px;top:12px;z-index:62;width:min(360px,calc(100vw - 24px));display:flex;flex-direction:column;background:#fff;color:#0d0f14;
    border-radius:20px;box-shadow:0 30px 70px -20px rgba(0,0,0,.5),0 0 0 1px rgba(13,15,20,.08);font-family:Inter,system-ui,-apple-system,sans-serif;
    opacity:0;transform:translateY(12px) scale(.98);transform-origin:bottom left;pointer-events:none;transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.2,1)}
  .devm-panel.show{opacity:1;transform:none;pointer-events:auto}
  .devm-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 10px;border-bottom:1px solid #e7e9ee}
  .devm-head small{display:block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#b7791f}
  .devm-head b{font-size:18px}
  .devm-x{width:30px;height:30px;border:0;border-radius:50%;background:#eef0f4;display:grid;place-items:center;cursor:pointer;color:#0d0f14}
  .devm-x svg{width:15px;height:15px}
  .devm-body{overflow:auto;padding:8px 8px 14px;overscroll-behavior:contain}
  .devm-body ol,.devm-body ul{list-style:none;margin:0;padding:0}
  .devm-body ol{padding-left:12px}
  .devm-body ul{padding:0 0 6px 38px;display:grid;gap:1px}
  .devm-row{width:100%;display:flex;align-items:center;gap:10px;border:0;background:none;text-align:left;font:inherit;color:#0d0f14;border-radius:11px;padding:7px 10px;cursor:pointer}
  .devm-row:hover{background:#eef0f4}
  .devm-row > span:nth-child(2){flex:1;min-width:0}
  .devm-row b{display:block;font-size:14px}
  .devm-row small{display:block;font-size:12px;color:#6a7080}
  .devm-row svg{width:15px;height:15px;color:#9aa0ab;flex:none}
  .devm-row.here{box-shadow:inset 0 0 0 2px #0d0f14}
  .devm-pt{font-size:13px;padding:5px 10px;color:#5a6070}
  .devm-pt:hover{color:#0d0f14}
  .devm-reset{justify-content:center;font-size:12.5px;color:#9aa0ab;margin-top:6px}
  .devm-n{width:26px;height:26px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:#0d0f14;color:#fff}
  .devm-n.sm{width:22px;height:22px;font-size:11px;background:#eef0f4;color:#0d0f14}
  .devm-n.ok{background:#22a35a}
  @media (max-width:600px){.devm-btn span{display:none}.devm-btn{padding:0 9px}}`;
  document.head.appendChild(css);

  const add = () => document.body.append(btn, panel);
  if (document.body) add(); else document.addEventListener("DOMContentLoaded", add);
})();
