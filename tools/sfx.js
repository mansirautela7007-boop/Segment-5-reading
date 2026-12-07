/* sfx.js — short sound effects (files in tools/sfx/, made by tools/sfx/make-sfx.py).
   Global name: GameSFX (the module page already has its own `SFX` for Segment 1).
   GameSFX.play("correct" | "wrong" | "tap" | "select" | "flip" | "match" | "lift" | "drop" |
            "complete" | "whoosh" | "rec-start" | "rec-stop")
   Sounds load on the first tap (browsers allow audio only after one), play through
   Web Audio so they start at once, and stay quiet under the voice-overs. */
(function(){
  if (window.GameSFX) return;
  var me = document.currentScript && document.currentScript.src;
  var BASE = me ? me.replace(/[^/]*$/, "") + "sfx/" : "../../sfx/";
  var NAMES = ["tap", "select", "correct", "wrong", "flip", "match", "lift", "drop", "complete", "whoosh", "rec-start", "rec-stop"];
  var VOL = { tap: .35, select: .4, correct: .55, wrong: .45, flip: .4, match: .55, lift: .35, drop: .35, complete: .6, whoosh: .45, "rec-start": .5, "rec-stop": .5 };
  var ctx = null, gain = null, buf = {}, loading = false, last = {}, plain = location.protocol === "file:";
  var reduced = false; try { reduced = localStorage.getItem("sfx-off") === "1"; } catch(e){}
  function load(){
    if (loading) return; loading = true;
    if (plain) return;   // opened as a file: <audio> elements are used instead (see play)
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 1; gain.connect(ctx.destination);
    NAMES.forEach(function(n){
      fetch(BASE + n + ".m4a").then(function(r){ return r.ok ? r.arrayBuffer() : Promise.reject(); })
        .then(function(a){ return new Promise(function(ok, no){ ctx.decodeAudioData(a, ok, no); }); })
        .then(function(b){ buf[n] = b; }).catch(function(){});
    });
  }
  ["pointerdown", "keydown", "touchstart"].forEach(function(ev){ addEventListener(ev, load, { capture: true, passive: true }); });
  window.GameSFX = {
    play: function(name){
      if (reduced) return;
      if (plain){ try { var a = new Audio(BASE + name + ".m4a"); a.volume = VOL[name] || .5; a.play().catch(function(){}); } catch(e){} return; }
      if (!ctx || !buf[name]) return;
      var now = ctx.currentTime;
      if (last[name] && now - last[name] < .05) return;   // the same sound twice in a row: once
      last[name] = now;
      if (ctx.state === "suspended") ctx.resume();
      var s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf[name]; g.gain.value = VOL[name] || .5;
      s.connect(g); g.connect(gain); s.start();
    },
    mute: function(on){ reduced = !!on; try { localStorage.setItem("sfx-off", on ? "1" : "0"); } catch(e){} },
  };
})();
