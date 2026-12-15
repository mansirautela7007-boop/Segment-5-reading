/* version-toggle.js — a switch in the bottom-left corner (next to the Game map button) that moves
   between the two builds of Segment 5:
     off · tools/module/segment/index.html     the original
     on  · Segment-5---Reading-Signs/index.html the same four stages built on the Segment 6 app
                                                (its folder format, look and engine, DESIGN.md), with Swiftee
   The same file sits in both places (tools/version-toggle.js and Segment-5---Reading-Signs/js/).
   If a stage is open, the other build opens on the same stage. Shortcut: V. */
(function(){
  "use strict";
  if (window.__verToggle) return; window.__verToggle = 1;
  const isV2 = /\/Segment-5---Reading-Signs\//.test(location.pathname);
  const other = isV2 ? "../tools/module/segment/index.html" : "../../../Segment-5---Reading-Signs/index.html";
  const KEYS = ["s5story", "s5turn", "s5read", "s5signs"];   // the four stages, in order, by their key in the original

  function go(){
    let q = "";
    try {
      if (isV2){   // the Segment 6 app: App.cur is the open stage (-1 on the roadmap); the original opens it with ?go=
        if (typeof App === "object" && App.cur >= 0 && KEYS[App.cur]) q = "?go=" + KEYS[App.cur];
      } else {     // the original: sCurrent is the open stop; the Segment 6 app opens a stage with #stageN
        const sv = document.getElementById("speakView");
        if (sv && !sv.hidden && typeof sCurrent === "string" && KEYS.indexOf(sCurrent) >= 0) q = "#stage" + (KEYS.indexOf(sCurrent) + 1);
      }
    } catch (e) {}
    location.href = other + q;
  }

  const el = document.createElement("button");
  el.type = "button"; el.className = "vtg"; el.setAttribute("role", "switch"); el.setAttribute("aria-checked", String(isV2));
  el.title = (isV2 ? "Showing the Segment 6 design. Switch back to the original" : "Showing the original. Switch to the Segment 6 design") + "  ·  shortcut: V";
  el.innerHTML = `<span class="vtg-l ${isV2 ? "" : "on"}">Original</span><span class="vtg-sw"><i></i></span><span class="vtg-l ${isV2 ? "on" : ""}">Seg 6 design</span>`;
  el.addEventListener("click", () => { el.setAttribute("aria-checked", String(!isV2)); el.classList.add("go"); setTimeout(go, 180); });
  document.addEventListener("keydown", e => {
    if ((e.key === "v" || e.key === "V") && !e.metaKey && !e.ctrlKey && !e.altKey && !(e.target.closest && e.target.closest("input, textarea, select, [contenteditable]"))) el.click();
  });

  const css = document.createElement("style");
  css.textContent = `
  .vtg{position:fixed;left:84px;bottom:25px;z-index:61;display:flex;align-items:center;gap:8px;height:40px;padding:0 14px;border:0;border-radius:999px;cursor:pointer;
    background:#fff;color:#6a7080;font:600 12.5px/1 "Outfit",Inter,system-ui,sans-serif;box-shadow:0 0 0 1px rgba(14,26,64,.07),0 10px 24px -12px rgba(14,26,64,.5)}
  .vtg-l.on{color:#0E1A40;font-weight:800}
  .vtg-sw{position:relative;width:36px;height:20px;border-radius:999px;background:#d5d9e3;transition:background .18s}
  .vtg-sw i{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .18s cubic-bezier(.2,.8,.2,1)}
  .vtg[aria-checked="true"] .vtg-sw{background:#3557C5}
  .vtg[aria-checked="true"] .vtg-sw i{transform:translateX(16px)}
  .vtg:focus-visible{outline:2px solid #3557C5;outline-offset:2px}
  @media (max-width:600px){ .vtg .vtg-l:not(.on){display:none} }
  `;
  document.head.appendChild(css);
  const add = () => document.body.appendChild(el);
  if (document.body) add(); else document.addEventListener("DOMContentLoaded", add);
})();
