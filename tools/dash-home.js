/* Always-on "Dashboard" button: takes you back to the Tools dashboard from any screen. */
(function(){
  if (window.__dashHome) return; window.__dashHome = 1;
  var p = location.pathname, i = p.lastIndexOf("/tools/");
  var href = i >= 0 ? p.slice(0, i) + "/index.html" : "../../index.html";
  function add(){
    if (document.getElementById("dash-home")) return;
    var b = document.createElement("a");
    b.id = "dash-home"; b.href = href; b.title = "Back to the dashboard"; b.setAttribute("aria-label", "Back to the dashboard");
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg><span>Dashboard</span>';
    var st = document.createElement("style");
    st.textContent = "#dash-home{position:fixed;left:12px;top:9px;z-index:2147483000;display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 13px 0 10px;border-radius:999px;"
      + "background:#fff;color:#0d0f14;font:700 13px/1 system-ui,-apple-system,'Segoe UI',sans-serif;text-decoration:none;box-shadow:0 0 0 1px rgba(13,15,20,.12),0 8px 22px -8px rgba(13,15,20,.45);transition:transform .2s,box-shadow .2s,top .25s,left .25s,width .2s;will-change:transform}"
      + "#dash-home svg{width:15px;height:15px}#dash-home:hover{transform:translateY(-2px);box-shadow:0 0 0 1.5px #0d0f14,0 12px 26px -8px rgba(13,15,20,.5)}"
      + "@media print{#dash-home{display:none}}"
      // round icon buttons (close crosses, listen, play, zoom, back): the icon sits exactly in the middle
      + ".fb-close,.dev-x,.s2-lbclose,.s2-zoom{display:grid !important;place-items:center;padding:0 !important;line-height:0 !important}"
      + ".icon-btn,.entry-back{place-items:center;justify-content:center;align-items:center}"   // never change whether these show (display)
      + ".fb-close>svg,.dev-x>svg,.s2-lbclose>svg,.s2-zoom>svg,.icon-btn>svg,.entry-back>svg,.s2-play>svg,.recbtn svg,.p-go .pl>svg,.s2-hintbtn>svg{display:block;flex:none;margin:0}"
      + ".x-ico{width:46%;height:46%;max-width:22px;max-height:22px}"
      + ".s2-play{justify-content:center;line-height:1}"
      + ".p-go .pl{display:grid !important;place-items:center}";
    document.head.appendChild(st);
    document.body.appendChild(b);
    // Line up with the screen's back button: same height (centre to centre), just to its right.
    // A back button is a visible round/small button near the top-left corner. With none, sit in the corner.
    function vis(c){
      var cs = getComputedStyle(c);
      if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) return false;
      for (var e = c; e && e !== document.body; e = e.parentElement){ if (e.hidden || +getComputedStyle(e).opacity === 0) return false; }
      return true;
    }
    function nudge(){
      var bh = b.offsetHeight || 32, best = null, els = document.querySelectorAll("a,button,[role=button]");
      for (var j = 0; j < els.length; j++){
        var c = els[j]; if (c === b || b.contains(c)) continue;
        var r = c.getBoundingClientRect();
        if (!r.width || !r.height || r.width > 72 || r.height > 72 || r.left > 140 || r.top > 120 || r.bottom < 4) continue;
        var lbl = ((c.getAttribute("aria-label") || "") + " " + (c.title || "") + " " + c.className).toLowerCase();
        var isBack = /back|home|exit|close/.test(lbl) || c.querySelector("svg,i");
        if (!isBack || !vis(c)) continue;
        // skip a button that something else covers (e.g. a pop-up open on top of the page)
        var top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (top && top !== c && !c.contains(top) && top !== b && !b.contains(top)) continue;
        if (!best || r.left < best.left - 1 || (Math.abs(r.left - best.left) <= 1 && r.top < best.top)) best = r;
      }
      var x = 12, y = 9;
      if (best){ x = Math.round(best.right) + 10; y = Math.round(best.top + best.height / 2 - bh / 2); }
      if (b.style.left !== x + "px") b.style.left = x + "px";
      if (b.style.top !== y + "px") b.style.top = y + "px";
    }
    // Re-check only when something changes (batched to one per frame), plus a slow safety check:
    // measuring every button 4x a second made scrolling and animations stutter on phones.
    var queued = false, last = 0;
    function soon(){
      if (queued) return; queued = true;
      var wait = Math.max(0, 300 - (Date.now() - last));   // at most ~3 checks a second, even on busy screens
      setTimeout(function(){ requestAnimationFrame(function(){ queued = false; last = Date.now(); if (!document.hidden) nudge(); }); }, wait);
    }
    nudge(); setInterval(soon, 1000); addEventListener("resize", soon, { passive: true });
    if (window.MutationObserver) new MutationObserver(soon).observe(document.body, { attributes: true, attributeFilter: ["class", "hidden", "style"], subtree: true, childList: true });
    document.addEventListener("click", function(){ setTimeout(soon, 30); setTimeout(soon, 700); }, true);
  }
  if (document.body) add(); else document.addEventListener("DOMContentLoaded", add);
  // keep it on top even if a screen rebuilds the page
  setInterval(function(){ if (document.body && !document.getElementById("dash-home")) add(); }, 1500);
})();
