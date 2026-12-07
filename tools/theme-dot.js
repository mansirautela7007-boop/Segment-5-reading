/* theme-dot.js — one small colour dot in the bottom-left corner.
   Hover or tap it: the six colours open; pick one to change the frame.
   (Replaces the numbered theme bar: 1 Sky, 2 Navy … ) */
(function(){
  if (window.__themeDot) return; window.__themeDot = 1;
  var NAMES = { brand: "Black", navy: "Navy", sky: "Sky", purple: "Purple", green: "Green", classic: "Classic" };
  var ORDER = ["brand", "navy", "sky", "purple", "green", "classic"];
  function cur(){ return document.documentElement.dataset.pal || "brand"; }
  function set(t){
    try { localStorage.setItem("dash-theme", t); localStorage.setItem("speak-theme", t); } catch(e){}
    if (window.applyPalette) window.applyPalette(t);
    var h = document.documentElement;
    if (h.dataset.theme){ h.dataset.theme = t; h.classList.toggle("lm", t !== "classic"); }   // the segment page's own accents follow
    sync(); window.dispatchEvent(new Event("resize"));
  }
  var root, dot;
  function sync(){
    if (!root) return;
    var P = window.PALETTE || {}, c = cur();
    dot.style.background = (P[c] || ["#000"])[0];
    dot.setAttribute("aria-label", "Colour: " + (NAMES[c] || c) + ". Change colour");
    root.querySelectorAll("[data-pal]").forEach(function(b){ b.setAttribute("aria-pressed", String(b.dataset.pal === c)); });
  }
  function add(){
    var P = window.PALETTE; if (!P || document.getElementById("tdot")) return;
    root = document.createElement("div"); root.id = "tdot"; root.className = "tdot";
    root.innerHTML = '<button type="button" class="tdot-btn" aria-expanded="false"></button><div class="tdot-list" role="group" aria-label="Colours">' +
      ORDER.map(function(k){ return '<button type="button" data-pal="' + k + '" title="' + NAMES[k] + '" aria-label="' + NAMES[k] + '" style="--sw:' + P[k][0] + '"></button>'; }).join("") + "</div>";
    document.body.appendChild(root);
    dot = root.querySelector(".tdot-btn");
    dot.addEventListener("click", function(){ var o = !root.classList.contains("open"); root.classList.toggle("open", o); dot.setAttribute("aria-expanded", o); });
    root.addEventListener("click", function(e){ var b = e.target.closest("[data-pal]"); if (b){ set(b.dataset.pal); root.classList.remove("open"); dot.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("pointerdown", function(e){ if (!root.contains(e.target)) root.classList.remove("open"); });
    var st = document.createElement("style");
    st.textContent = ".tdot{position:fixed;left:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:6px;padding:5px;border-radius:999px;transition:background .2s,box-shadow .2s}" +
      ".tdot-btn{width:18px;height:18px;border-radius:50%;border:0;padding:0;cursor:pointer;box-shadow:0 0 0 2px #fff,0 0 0 3px rgba(13,15,20,.18);flex:none}" +
      ".tdot-list{display:flex;gap:6px;max-width:0;overflow:hidden;opacity:0;transition:max-width .25s ease,opacity .2s ease}" +
      ".tdot-list button{width:18px;height:18px;border-radius:50%;border:0;padding:0;cursor:pointer;background:var(--sw);box-shadow:0 0 0 2px #fff;flex:none}" +
      ".tdot-list button[aria-pressed=true]{box-shadow:0 0 0 2px #fff,0 0 0 4px #0d0f14}" +
      ".tdot:hover,.tdot.open,.tdot:focus-within{background:#fff;box-shadow:0 8px 22px -10px rgba(13,15,20,.45)}" +
      ".tdot:hover .tdot-list,.tdot.open .tdot-list,.tdot:focus-within .tdot-list{max-width:200px;opacity:1;padding:2px 2px 2px 4px}" +
      "@media (hover:none){.tdot:hover:not(.open) .tdot-list{max-width:0;opacity:0}.tdot:hover:not(.open){background:none;box-shadow:none}}";
    document.head.appendChild(st);
    sync();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
})();
