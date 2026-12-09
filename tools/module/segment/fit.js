/* =========================================================
   fit.js — every screen fits the window: no scrolling anywhere.
   1. The app is exactly the height of the window under the top bar.
   2. If a screen's content is taller than its space (small phones,
      long passages), it is scaled down to fit (never below 62%).
   3. The feedback pop-up flows into pages side by side; ‹ › buttons
      (or ← → keys, or a swipe) move between pages instead of scrolling.
   ========================================================= */
(function(){
  "use strict";
  const $ = id => document.getElementById(id);
  const root = document.documentElement;

  /* 1 · height of the top bar */
  const setBar = () => { const tb = document.querySelector(".toolbar"); if (tb) root.style.setProperty("--tb", Math.round(tb.getBoundingClientRect().height) + "px"); };

  /* 2 · shrink-to-fit */
  const MIN = 0.62;
  function fit(box, inner){
    if (!box || !inner || !box.offsetParent) return false;
    const avail = box.clientHeight; if (!avail) return false;
    const before = inner.style.zoom || "";
    // measure from scratch at full size every time, so the screen grows back when the window gets bigger again
    inner.style.zoom = "";
    const natural = inner.scrollHeight;
    let z = natural > avail + 1 ? Math.max(MIN, avail / natural) : 1;
    if (z < 1){
      inner.style.zoom = z.toFixed(3);
      // text can re-wrap at a new zoom: nudge down until nothing spills out of the box
      for (let n = 0; n < 3 && box.scrollHeight > box.clientHeight + 1 && z > MIN; n++){
        z = Math.max(MIN, z * box.clientHeight / box.scrollHeight - 0.004);
        inner.style.zoom = z.toFixed(3);
      }
    }
    return (inner.style.zoom || "") !== before;
  }
  // "View feedback" sits level with the timer, just to its left
  function placeFb(){
    const b = $("fbOpen"), tm = $("lvTimer"); if (!b || !tm) return;
    const r = tm.getBoundingClientRect();
    if (!r.width || getComputedStyle(b).display === "none"){ b.classList.remove("fit-placed"); return; }
    b.classList.add("fit-placed");
    // a moving parent (page transitions) can shift a fixed element, so place it, measure, and correct
    const wantTop = r.top + r.height / 2 - b.offsetHeight / 2, wantRight = r.left - 12;
    b.style.left = "auto";
    b.style.top = Math.round(wantTop) + "px"; b.style.right = Math.round(innerWidth - wantRight) + "px";
    const got = b.getBoundingClientRect();
    b.style.top = Math.round(wantTop + (wantTop - got.top)) + "px";
    b.style.right = Math.round(innerWidth - wantRight - (wantRight - got.right)) + "px";
  }
  function fitAll(){
    setBar(); placeFb();
    // a screen marked data-nofit sizes itself (Segment 5): leave it alone
    const pb = $("sPromptBox"), pi = pb && pb.firstElementChild;
    if (pi && pi.hasAttribute("data-nofit")) { /* the screen fits itself (Segment 5: seg5.js fitStage) */ } else if (pb) fit(pb, pi);
    const home = $("homeView"), wrap = home && home.querySelector(".home-wrap");
    if (wrap && !home.hidden){
      const changed = fit(home, wrap);
      // redraw the roadmap line for the new size (it was drawn for the old one and would look stretched)
      const svg = $("rmLine"), nav = $("roadmap"), stale = svg && nav && svg.getAttribute("viewBox") !== "0 0 " + nav.offsetWidth + " " + nav.offsetHeight;
      if (changed || stale || root.classList.contains("fit-resizing")) try { if (typeof placeMap === "function") placeMap(true); } catch (e) {}
    }
    root.classList.remove("fit-resizing");
    pager.layout();
  }
  let t = 0; const later = (ms = 60) => { clearTimeout(t); t = setTimeout(fitAll, ms); };

  /* 3 · feedback pages */
  const pager = {
    page: 0, pages: 1,
    el(){ return $("sOut"); },
    bar(){
      let b = document.querySelector(".fit-pager");
      if (!b){
        const body = this.el() && this.el().parentElement; if (!body) return null;
        b = document.createElement("div"); b.className = "fit-pager";
        b.innerHTML = `<button type="button" class="fit-prev" aria-label="Previous page">‹</button><span class="fit-dots" role="tablist" aria-label="Feedback pages"></span><button type="button" class="fit-next" aria-label="Next page">›</button>`;
        body.after(b);
        b.querySelector(".fit-prev").onclick = () => this.go(this.page - 1);
        b.querySelector(".fit-next").onclick = () => this.go(this.page + 1);
        b.querySelector(".fit-dots").onclick = e => { const d = e.target.closest("[data-p]"); if (d) this.go(+d.dataset.p); };
      }
      return b;
    },
    layout(keep){
      return;   // paging switched off: the feedback pop-up scrolls a little instead
      const out = this.el(), modal = $("fbModal"); if (!out || !modal || !modal.classList.contains("show")) return;
      const body = out.parentElement, W = body.clientWidth - parseFloat(getComputedStyle(body).paddingLeft) - parseFloat(getComputedStyle(body).paddingRight);
      if (W <= 0) return;
      // the read-aloud results page reads top to bottom, one column per page; other feedback uses two on wide screens
      const cols = out.querySelector(".rr") ? 1 : W >= 860 ? 2 : 1, gap = 32;
      if (!out.classList.contains("fit-cols")) out.classList.add("fit-cols");
      out.style.setProperty("--colw", ((W - gap * (cols - 1)) / cols) + "px");
      out.style.setProperty("--gap", gap + "px");
      out.style.width = W + "px";
      const step = W + gap;
      this.step = step;
      this.pages = Math.max(1, Math.round((out.scrollWidth + gap) / step));
      if (!keep) this.page = Math.min(this.page, this.pages - 1);
      const b = this.bar(); if (!b) return;
      b.hidden = this.pages < 2;
      b.querySelector(".fit-dots").innerHTML = Array.from({ length: this.pages }, (_, i) => `<button type="button" data-p="${i}" aria-label="Page ${i + 1}" aria-selected="${i === this.page}"></button>`).join("");
      this.go(this.page, true);
    },
    go(p, instant){
      const out = this.el(); if (!out) return;
      this.page = Math.max(0, Math.min(this.pages - 1, p));
      out.style.transition = instant ? "none" : "";
      out.style.transform = `translateX(${-this.page * (this.step || 0)}px)`;
      const b = document.querySelector(".fit-pager"); if (!b) return;
      b.querySelector(".fit-prev").disabled = this.page === 0;
      b.querySelector(".fit-next").disabled = this.page >= this.pages - 1;
      b.querySelectorAll("[data-p]").forEach((d, i) => d.setAttribute("aria-selected", i === this.page));
    },
  };
  // new feedback → back to page 1
  const out = $("sOut");
  if (out) new MutationObserver(m => { if (m.some(x => x.target === out && x.type === "childList")) pager.page = 0; later(80); setTimeout(() => pager.layout(true), 900); setTimeout(() => pager.layout(true), 3400); })
    .observe(out, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "class"] });
  const fbm = $("fbModal");
  if (fbm) new MutationObserver(() => later(60)).observe(fbm, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("keydown", e => {
    if (!fbm || !fbm.classList.contains("show") || e.target.closest("input, textarea, select")) return;
    if (e.key === "ArrowRight"){ pager.go(pager.page + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft"){ pager.go(pager.page - 1); e.preventDefault(); }
  });
  let sx = null;
  document.addEventListener("touchstart", e => { if (e.target.closest("#sOut")) sx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) pager.go(pager.page + (dx < 0 ? 1 : -1)); }, { passive: true });

  /* when to re-fit */
  // while the window is being resized the roadmap line is hidden, then redrawn once the size settles
  addEventListener("resize", () => { root.classList.add("fit-resizing"); later(120); });
  addEventListener("load", () => later(0));
  ["sPromptBox", "homeView", "speakView"].forEach(id => {
    const el = $(id); if (!el) return;
    new MutationObserver(() => later(40)).observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "hidden", "open", "aria-expanded"] });
  });
  document.addEventListener("load", e => { if (e.target.tagName === "IMG" || e.target.tagName === "VIDEO") later(30); }, true);
  document.addEventListener("loadedmetadata", () => later(30), true);
  later(0); setTimeout(fitAll, 600);
  document.addEventListener("animationend", () => later(30), true);
  document.addEventListener("transitionend", e => { if (e.target.classList && (e.target.classList.contains("app") || e.target.classList.contains("pane"))) later(30); }, true);
  window.fitAll = fitAll;
})();
