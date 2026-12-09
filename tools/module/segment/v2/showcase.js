/* =========================================================
   v2/showcase.js — the duplicate's roadmap (DESIGN.md §6): "Your 4 stages", Swiftee on the selected
   stage's dot (flapping along the line to a new stage, blinking when it lands).
   ---------------------------------------------------------
   showcase.js — Segment 5 showcase.
   The module entry (../index.html) opens this page after its black
   "Segment 5 · Reading Signs" screen. Here the same black screen
   lifts away (no "Speak" splash), and the segment's roadmap shows its
   four stops, one after the other, on the green-dot line:
   Meet the scenario → Your turn → Reading card → Sign gallery.
   ========================================================= */
(function(){
  "use strict";
  const STAGE_KEYS = ["s5story", "s5turn", "s5read", "s5signs"].filter(k => STASKS[k]);
  SEGMENTS.length = 0;
  SEGMENTS.push({ name: "Reading Signs", style: "line", tasks: STAGE_KEYS });
  segCur = 0; segSel = null;
  segOf = function(){ return 0; };
  renderSegTabs = function(){ $("mapSegs").innerHTML = "Reading Signs"; };
  // small label "Segment 5", big title "Reading Signs", roadmap heading "Your 4 stops"
  const _renderSegment = renderSegment;
  renderSegment = function(){
    _renderSegment.apply(this, arguments);
    $("mapCrumb").textContent = "Segment 5";
    const rt = $("rmTitle"); if (rt && rt.textContent !== `Your ${STAGE_KEYS.length} stages`) rt.textContent = `Your ${STAGE_KEYS.length} stages`;
  };
  window.SEG_NO = 5;
  // (the first stage is drawn when it is opened, so its video and voices start then, as in the original)

  // (no "Choose your segment" screen: the game opens on this roadmap, so there is no back button here)

  // a small subtitle under each stage on the roadmap
  const SUB = {
    s5story: "Watch Ananya look for the canteen",
    s5turn: "Have you ever gone to the wrong place?",
    s5read: "Read about signs, then answer 3 questions",
    s5signs: "Learn 10 signs, then match them",
  };
  const _buildLine = buildLine;
  buildLine = function(){
    _buildLine.apply(this, arguments);
    document.querySelectorAll("#rmSteps [data-pick]").forEach(b => {
      const t = SUB[b.dataset.pick], txt = b.querySelector(".rm-txt");
      if (t && txt && !txt.querySelector(".rm-sub")) txt.insertAdjacentHTML("beforeend", `<span class="rm-sub">${esc(t)}</span>`);
    });
  };

  // the next stage to do is the one shown
  const next = () => STAGE_KEYS.find(k => !RESULTS["s:" + k]) || STAGE_KEYS[0];
  segSel = next();
  renderSegment(true); renderCutout();


  /* ---------- screen changes: the black Segment screen (instead of the blue striped one) ----------
     Start task / Next task: black grows from where you tapped, the stage's name shows, then it lifts away.
     Back: the same, with the segment's name. */
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let busy = false, tapX = innerWidth / 2, tapY = innerHeight / 2, nextFlag = false;
    document.addEventListener("pointerdown", e => { tapX = e.clientX; tapY = e.clientY; }, true);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    async function blackScreen(kicker, title, swap){
      busy = true;
      try { window.GameSFX && window.GameSFX.play("whoosh"); } catch (e) {}
      const el = document.createElement("div");
      el.className = "sc-cover"; el.setAttribute("aria-hidden", "true");
      el.innerHTML = `<div class="sc-in"><p class="sc-k">${esc(kicker)}</p><p class="sc-t">${esc(title)}</p></div>`;
      document.body.appendChild(el);
      const far = Math.ceil(Math.hypot(Math.max(tapX, innerWidth - tapX), Math.max(tapY, innerHeight - tapY))) + 24;
      const inner = el.firstElementChild;
      inner.style.opacity = 0;
      await el.animate([{ clipPath: `circle(24px at ${tapX}px ${tapY}px)` }, { clipPath: `circle(${far}px at ${tapX}px ${tapY}px)` }],
        { duration: 550, easing: "cubic-bezier(.7,0,.84,0)", fill: "forwards" }).finished.catch(() => {});
      inner.animate([{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
      try { swap(); } catch (e) { console.error(e); }
      await wait(1300);
      inner.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-28px)" }], { duration: 300, easing: "ease-in", fill: "forwards" });
      await el.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }], { duration: 650, delay: 60, easing: "cubic-bezier(.7,0,.25,1)", fill: "forwards" }).finished.catch(() => {});
      el.remove(); busy = false;
    }
    window.scBlack = blackScreen;   // used by seg5.js when Segment 5 is complete
    const _open = window.openTask;
    window.openTask = function(k){
      if (!window.__noCover && window.__s5canOpen && !window.__s5canOpen(k)) return;   // a locked stop: no black screen, nothing opens
      const inTask = !$("speakView").hidden;
      if (window.__noCover || busy || (typeof recState !== "undefined" && recState.on) || !STASKS[k] || (inTask && k === sCurrent)) return _open(k);
      const keys = SEGMENTS[0].tasks, i = keys.indexOf(k), m = taskMeta(STASKS[k]);
      const label = `${nextFlag ? "Up next · " : ""}Stage ${i + 1} of ${keys.length} · ${m.kind}`;
      nextFlag = false;
      blackScreen(label, taskName(STASKS[k]), () => _open(k));
    };
    $("fbNext").addEventListener("click", () => { nextFlag = true; }, true);
    const _home = window.goHome;
    window.goHome = function(){
      if (window.__noCover || busy || (typeof recState !== "undefined" && recState.on) || $("speakView").hidden) return _home();
      blackScreen("Segment 5 · Your roadmap", SEGMENTS[0].name, () => _home());
    };
    $("backBtn").onclick = () => window.goHome();
  }

  // the black screen from the module entry lifts away
  let info = null;
  try { info = JSON.parse(sessionStorage.getItem("kw-launch") || "null"); sessionStorage.removeItem("kw-launch"); } catch (e) {}
  const cover = document.createElement("div");
  cover.className = "sc-cover";
  cover.innerHTML = `<div class="sc-in"><p class="sc-k">${esc(info ? info.kicker : "Segment 5")}</p><p class="sc-t">${esc(info ? info.title : "Reading Signs")}</p><div class="sc-dots">${((info && info.dots) || ["", "", "", ""]).map(c => `<i class="${esc(c)}"></i>`).join("")}</div></div>`;
  document.body.appendChild(cover);
  document.documentElement.classList.remove("sc-pre"); document.documentElement.classList.add("sc-covered");
  requestAnimationFrame(() => setTimeout(() => {
    // the page comes in as the cover lifts (motion.js would otherwise replay it a moment later)
    const app = document.querySelector("main.app"); if (app) app.classList.add("enter");
    const sp = document.getElementById("splash"); if (sp) sp.classList.add("gone");
    cover.classList.add("lift");
    const done = () => { cover.remove(); document.documentElement.classList.remove("sc-covered"); };
    cover.addEventListener("animationend", e => { if (e.target === cover) done(); });
    setTimeout(done, 1600);
  }, 350));

  /* ---------- Swiftee on the roadmap (DESIGN.md §6) ----------
     He stands on the selected stage's dot (his feet, the sheet's baseline, on top of it). Picking another
     stage: he flies along the line to it (flapping), then lands and blinks. */
  (function(){
    if (!window.Swiftee || !window.SWIFTEE_DATA) return;
    const SIZE = 66, host = document.createElement("div");
    host.className = "rm-swiftee"; host.setAttribute("aria-hidden", "true"); host.style.display = "none";
    document.body.appendChild(host);
    const bird = window.Swiftee.mount(host, "blinking", { size: SIZE });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let at = null, flying = null;
    const spot = () => {
      const d = document.querySelector("#rmSteps .rm-step.sel .rm-dot"); if (!d) return null;
      const r = d.getBoundingClientRect(); if (!r.width) return null;
      return { x: Math.round(r.left + r.width / 2 - SIZE / 2), y: Math.round(r.top + 5 - SIZE * window.SWIFTEE_DATA.baseline) };
    };
    function place(fly){
      const p = spot(), on = $("speakView").hidden && !!p;
      host.style.display = on ? "" : "none";
      if (!on){ at = null; return; }
      const moved = at && (Math.abs(at.y - p.y) > 2 || Math.abs(at.x - p.x) > 2);
      if (fly && moved && !still){
        if (flying) flying.cancel();
        bird.play("flapping");
        const d = Math.hypot(p.x - at.x, p.y - at.y);
        flying = host.animate([
          { transform: `translate(${at.x}px,${at.y}px)` },
          { transform: `translate(${Math.round((at.x + p.x) / 2 - 22)}px,${Math.round((at.y + p.y) / 2 - 30)}px)`, offset: .5 },
          { transform: `translate(${p.x}px,${p.y}px)` },
        ], { duration: Math.min(1000, 420 + d * 1.5), easing: "ease-in-out", fill: "forwards" });
        const f = flying;
        f.finished.then(() => {
          const q = spot() || p;   // the list may have shifted while he flew: land on the dot where it is now
          host.style.transform = `translate(${q.x}px,${q.y}px)`; at = q; f.cancel();
          if (flying === f){ flying = null; bird.play("blinking"); }
        }, () => {});
      } else if (!flying) host.style.transform = `translate(${p.x}px,${p.y}px)`;
      at = p;
    }
    const _rs = renderSegment;
    renderSegment = function(){ const r = _rs.apply(this, arguments); requestAnimationFrame(() => place(true)); setTimeout(() => place(false), 1300); return r; };
    const _sv = showView;
    showView = function(){ const r = _sv.apply(this, arguments); requestAnimationFrame(() => place(false)); setTimeout(() => place(false), 700); return r; };
    addEventListener("resize", () => requestAnimationFrame(() => place(false)));
    // the roadmap slides in when the page opens: settle once it has
    [300, 900, 1600, 2400].forEach(ms => setTimeout(() => place(false), ms));
  })();

  /* ---------- the stage card (right of the roadmap) fits without a scrollbar ----------
     Measure the card's natural height; if it is taller than the space, scale it down (not below 60%). */
  (function(){
    const box = $("overview"); if (!box) return;
    let busyFit = false;
    function fitCard(){
      const inner = box.firstElementChild; if (!inner || busyFit || !box.offsetParent) return;
      busyFit = true;
      inner.style.zoom = ""; inner.style.minHeight = "0";
      const need = inner.scrollHeight, needW = inner.scrollWidth, availH = box.clientHeight, availW = box.clientWidth;
      inner.style.minHeight = "";
      let z = 1;
      if (availH && need > availH) z = Math.min(z, availH / need);
      if (availW && needW > availW) z = Math.min(z, availW / needW);
      z = Math.max(0.6, z);
      if (z < 0.999) inner.style.zoom = z.toFixed(3);
      box.scrollTop = 0; box.scrollLeft = 0;
      requestAnimationFrame(() => { busyFit = false; });
    }
    let t = 0; const later = ms => { clearTimeout(t); t = setTimeout(fitCard, ms); };
    new ResizeObserver(() => later(30)).observe(box);
    new MutationObserver(() => later(30)).observe(box, { childList: true, subtree: true, characterData: true });
    addEventListener("load", () => later(0));
    document.fonts && document.fonts.ready.then(() => later(0));
    later(0); setTimeout(fitCard, 700);
  })();
})();
