/* swiftee.js — Swiftee, the bird mascot (Segment 6 design guide, §5)

   Sprite sheets from swiftee-assets/ (do not trim or re-pack them), described by swiftee-data.js,
   which make-swiftee-data.py writes from atlas/swiftee.manifest.json (frame counts, grids, states).

   Every frame is one cell of a uniform grid, pivot at the exact cell centre, so any frame of any
   animation can replace any other without the bird moving. Frame i of a page sits at
   col = i % cols, row = floor(i / cols); the sheet is drawn with background-size cols×100% rows×100%.

   const bird = Swiftee.mount(el, "blinking", { size: 96 });
   bird.play("celebrating")                 // its start once → its loop, until the next play()
   bird.play("happy", { hold: 2000 })       // start → loop for 2 s → stop → back to the idle loop
   bird.play("flapping")                    // a standalone clip loops as it is
   bird.idle = "blinking"                   // what it settles back to
   bird.destroy()

   States with a start/loop/stop triad play all three: start once, loop, stop once before switching.
   20 fps (manifest). "pingpong" animations play forward then back. Reduced motion: a still frame. */
(function(){
  "use strict";
  const D = window.SWIFTEE_DATA;
  if (!D){ console.warn("swiftee-data.js is missing"); return; }
  const BASE = window.SWIFTEE_BASE || "../../../swiftee-assets/";
  const STEP = 1000 / (D.fps || 20);
  const reduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const loaded = {};   // image url -> Promise (each sheet is decoded once and shared by every Swiftee)
  const load = url => loaded[url] || (loaded[url] = new Promise(res => { const im = new Image(); im.decoding = "async"; im.onload = () => res(true); im.onerror = () => res(false); im.src = url; }));

  // the sequence of clips that plays a state: [start (once)], loop, [stop (once)]
  function clipsOf(name){
    const st = D.states[name];
    if (st) return { start: st.start, loop: st.loop, stop: st.stop };
    if (D.sheets[name]) return { start: null, loop: name, stop: null };
    return null;
  }

  function Swiftee(el, opts){
    const o = Object.assign({ size: 96, idle: "blinking", mood: null, label: "" }, opts || {});
    const dpr = window.devicePixelRatio || 1;
    const scale = o.size * dpr > 256 ? "2x" : "1x";
    const node = document.createElement("span");
    node.className = "swf";
    node.setAttribute("aria-hidden", "true");
    node.style.cssText = `display:inline-block;width:${o.size}px;height:${o.size}px;background-repeat:no-repeat;flex:none;vertical-align:middle`;
    el.appendChild(node);

    let queue = [], clip = null, frame = 0, dir = 1, timer = 0, dead = false, current = null, holdT = 0;
    const api = { idle: o.idle, el: node, get state(){ return current; } };

    function sheetOf(name){ const s = D.sheets[name]; return s && (s[scale] || s["1x"]); }
    function draw(name, i){
      const sh = sheetOf(name); if (!sh) return;
      const pg = sh.pages.find(p => i >= p.first && i < p.first + p.frames) || sh.pages[0];
      const k = i - pg.first, col = k % pg.cols, row = Math.floor(k / pg.cols);
      const url = BASE + pg.image;
      const apply = () => {
        if (dead) return;
        node.style.backgroundImage = `url("${url}")`;
        node.style.backgroundSize = `${pg.cols * 100}% ${pg.rows * 100}%`;
        node.style.backgroundPosition = `${pg.cols > 1 ? col / (pg.cols - 1) * 100 : 0}% ${pg.rows > 1 ? row / (pg.rows - 1) * 100 : 0}%`;
      };
      if (loaded[url] && loaded[url].done) apply();
      else load(url).then(ok => { loaded[url].done = ok; apply(); });
    }
    // one clip: { name, loop: bool } — a pingpong clip runs forward then back
    function startClip(c){
      clip = c; frame = 0; dir = 1;
      const s = D.sheets[c.name]; if (!s){ next(); return; }
      draw(c.name, 0);
      // fetch the following clip's sheet now, so switching never shows an empty frame
      if (queue[0]) { const n = sheetOf(queue[0].name); if (n) n.pages.forEach(p => load(BASE + p.image).then(ok => { loaded[BASE + p.image].done = ok; })); }
    }
    function next(){ const c = queue.shift(); if (c) startClip(c); else clip = null; }
    function tick(){
      if (dead || !clip) return;
      if (reduced()) return;   // a still: the first frame of what is showing
      const s = D.sheets[clip.name], n = s.frames;
      if (s.pingpong){
        frame += dir;
        if (frame >= n - 1 || frame <= 0){
          if (frame >= n - 1) { frame = n - 1; dir = -1; }
          else { frame = 0; dir = 1; if (!clip.loop && queue.length) return next(); }
        }
      } else {
        frame++;
        if (frame >= n){
          if (clip.loop && !queue.length){ frame = 0; }
          else return next();
        }
      }
      draw(clip.name, frame);
    }
    timer = setInterval(tick, STEP);

    // switch to a state: the current one's stop plays first, then the new one's start, then its loop
    api.play = function(name, { hold = 0 } = {}){
      const c = clipsOf(name); if (!c || dead) return api;
      clearTimeout(holdT);
      const was = current ? clipsOf(current) : null;
      queue = [];
      if (was && was.stop && current !== name && clip) queue.push({ name: was.stop, loop: false });
      if (c.start && current !== name) queue.push({ name: c.start, loop: false });
      queue.push({ name: c.loop, loop: true });
      current = name;
      // a loop can hand over at once; a start or stop clip already playing finishes first
      if (!clip || clip.loop) next();
      if (hold) holdT = setTimeout(() => api.play(api.idle), hold);
      return api;
    };
    api.destroy = function(){ dead = true; clearInterval(timer); clearTimeout(holdT); node.remove(); };
    api.play(o.mood || o.idle);
    return api;
  }

  Swiftee.mount = (el, mood, opts) => Swiftee(el, Object.assign({}, opts, { mood }));
  // a still pose, already cell-aligned (for small static places)
  Swiftee.still = name => BASE + D.stills.replace("{name}", name);
  // fetch sheets ahead of time (e.g. the celebration before a stage ends)
  Swiftee.preload = (...names) => names.forEach(n => { const s = D.sheets[n]; if (s) s["1x"].pages.forEach(p => load(BASE + p.image)); });
  window.Swiftee = Swiftee;
})();
