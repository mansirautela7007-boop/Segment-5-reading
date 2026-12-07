/* palette.js — the frame colour, carried into every screen and transition.
   Load just before </head>. Black by default; the small colour dot in the
   bottom-left corner (theme-dot.js) changes it (localStorage "dash-theme"). */
(function(){
  var P = { sky:["#11577E","#1A6F9E"], navy:["#0E1A40","#1B2A5E"], brand:["#000000","#1D1F25"], classic:["#2b2b2e","#3a3b40"], purple:["#8A4FB0","#9E66C4"], green:["#136C3E","#1C8250"] };
  function apply(t){
    if (!P[t]) t = "brand";
    var c = P[t], st = document.getElementById("dash-palette");
    if (!st){ st = document.createElement("style"); st.id = "dash-palette"; document.head.appendChild(st); }
    st.textContent = ":root{--frame:" + c[0] + " !important;--navy:" + c[0] + " !important;--navy-2:" + c[1] + " !important;--pal:" + c[0] + "}" +
      "body{background-color:" + c[0] + "}";
    document.documentElement.dataset.pal = t;
    return t;
  }
  var t; try { t = localStorage.getItem("dash-theme"); } catch(e){}
  window.PALETTE = P;
  window.applyPalette = apply;
  apply(t || "brand");
})();
