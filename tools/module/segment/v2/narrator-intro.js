/* v2/narrator-intro.js — NarratorIntro for the Segment 6 design (DESIGN.md §4): no "Skip intro" link,
   the scene sits inside the stage panel (its position is set from outside), onGrow() for the zoom sound.
   ---------------------------------------------------------
   narrator-intro.js — NarratorIntro
   A narrator presents a scene: she stands at the bottom left, the scene card and its heading sit on the right.
   When her line ends, she slides out, the card grows into the whole stage and the camera moves in on the
   scene's focus point; then the story takes over from that same frame (the scene element is never reloaded).

   States: 'intro' → 'transition' → 'story'

   const ctl = NarratorIntro(rootEl, {
     title,            // accessible name of the screen
     narratorImage,    // transparent PNG of the narrator
     sceneImage,       // used only when no sceneEl is given
     sceneEl,          // optional: an existing element to show in the card (it is moved, not copied)
     instruction,      // the heading, also what the narrator says
     introAudio,       // URL of the narration, or a function returning a Promise that resolves when it has been said
     focusPoint,       // { x: 0..1, y: 0..1 } where the camera moves in to
     zoom,             // how far it moves in (1 = not at all)
     onIntroComplete,  // called when the camera move has finished: start the story here
     onStateChange,    // (state) => {}
     isAlive,          // () => bool: false once the screen has been left (everything then stops by itself)
     startState,       // 'intro' (default) or 'story' to open straight on the story frame
   });
   ctl.pause() · ctl.resume() · ctl.skip() · ctl.replay() · ctl.cancel() · ctl.state

   ?debug=1 in the address slows every animation (and the pause after the line) down 3x and logs each state. */
(function(){
  const DEBUG = /[?&]debug=1\b/.test(location.search);
  const SLOW = DEBUG ? 3 : 1;
  const reduced = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function NarratorIntro(root, props){
    const o = Object.assign({
      title: "", narratorImage: "", sceneImage: "", sceneEl: null, instruction: "", introAudio: null,
      focusPoint: { x: .5, y: .5 }, zoom: 1, onIntroComplete(){}, onStateChange(){}, onGrow(){}, isAlive: () => true, startState: "intro",
    }, props || {});

    let state = null, paused = false, dead = false, audio = null, raf = 0, placeholder = null;
    const anims = new Set(), held = new Set();   // every animation made here · the ones a pause stopped
    const words = String(o.instruction).split(/\s+/).filter(Boolean);

    root.innerHTML = `
      <section class="ni" aria-label="${esc(o.title)}">
        <figure class="ni-narrator" aria-hidden="true"><img src="${esc(o.narratorImage)}" alt=""></figure>
        <div class="ni-content">
          <div class="ni-card"></div>
          <h2 class="ni-heading">${words.map(w => `<span class="ni-w">${esc(w)}</span>`).join(" ")}</h2>
        </div>
      </section>`;
    const el = root.querySelector(".ni"), nar = el.querySelector(".ni-narrator"), content = el.querySelector(".ni-content"),
          card = el.querySelector(".ni-card"), heading = el.querySelector(".ni-heading");
    if (o.sceneEl) card.appendChild(o.sceneEl);
    else card.innerHTML = `<img class="ni-scene" src="${esc(o.sceneImage)}" alt="">`;
    const camera = card.querySelector("[data-ni-camera]") || card.querySelector("img");
    const wEls = [...heading.querySelectorAll(".ni-w")];
    const fx = (o.focusPoint && o.focusPoint.x != null ? o.focusPoint.x : .5) * 100, fy = (o.focusPoint && o.focusPoint.y != null ? o.focusPoint.y : .5) * 100;

    const alive = () => !dead && el.isConnected && o.isAlive();
    function setState(s){ state = s; el.dataset.state = s; if (DEBUG) console.debug("[NarratorIntro]", s); try { o.onStateChange(s); } catch(e){} }
    // every animation goes through here: slowed in debug mode, paused with the screen, cancelled on leave
    function animate(node, frames, opt){
      const a = node.animate(frames, Object.assign({ fill: "both" }, opt, { duration: opt.duration * SLOW, delay: (opt.delay || 0) * SLOW }));
      anims.add(a); if (paused){ a.pause(); held.add(a); }   // kept until the story starts or the screen is left, so held end states can be cleared
      return a;
    }
    const finished = a => a.finished.then(() => true, () => false);
    // a wait that stands still while paused, and ends at once if the screen is left
    function sleep(ms){
      return new Promise(res => {
        let left = ms, last = performance.now();
        const t = setInterval(() => {
          const now = performance.now(); if (!paused) left -= now - last; last = now;
          if (!alive()){ clearInterval(t); if (!dead) cancel(); res(); return; }
          if (left <= 0){ clearInterval(t); res(); }
        }, 30);
      });
    }

    /* ---------- the heading lights up word by word as it is said ----------
       there is no word timing for the recording, so each word gets a share of the line's length by its letters */
    const weights = words.map(w => w.length + 1), total = weights.reduce((a, b) => a + b, 0) || 1;
    let kElapsed = 0, kLast = 0, kEst = 1;
    function paint(f){
      const target = f * total; let acc = 0;
      wEls.forEach((w, i) => { const s = acc; acc += weights[i]; w.classList.toggle("said", acc <= target); w.classList.toggle("now", s <= target && target < acc); });
    }
    function startKaraoke(est){
      kEst = est; kElapsed = 0; kLast = performance.now(); cancelAnimationFrame(raf);
      const step = () => {
        if (!alive()){ if (!dead) cancel(); return; }
        const now = performance.now(); if (!paused) kElapsed += now - kLast; kLast = now;
        const live = audio && !audio.__clock && isFinite(audio.duration) && audio.duration > 0;
        paint(live ? audio.currentTime / audio.duration : kElapsed / kEst);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    function stopKaraoke(){ cancelAnimationFrame(raf); raf = 0; wEls.forEach(w => { w.classList.add("said"); w.classList.remove("now"); }); }

    /* ---------- the narration: resolves when it ends (muted audio still runs to its end) ---------- */
    function speak(){
      const est = (900 + words.length * 380) * 1;
      return new Promise(res => {
        let over = false; const end = () => { if (!over){ over = true; res(); } };
        // no audio element (a speaking function, or nothing): follow a clock of the line's length
        if (typeof o.introAudio === "function" || !o.introAudio){
          startKaraoke(est);
          if (typeof o.introAudio === "function") Promise.resolve(o.introAudio()).then(end, end); else sleep(est).then(end);
          return;
        }
        audio = new Audio(o.introAudio); audio.preload = "auto";
        // the browser would not play it (autoplay blocked, file missing): wait for its length instead, so the screen still moves on
        const byClock = () => {
          if (over || !audio || audio.__clock) return; audio.__clock = true;
          const ms = isFinite(audio.duration) && audio.duration > 0 ? audio.duration * 1000 : est;
          kElapsed = 0; kEst = ms; sleep(ms).then(end);
        };
        audio.addEventListener("ended", end, { once: true });
        audio.addEventListener("error", byClock, { once: true });
        startKaraoke(est);
        const p = audio.play(); if (p && p.catch) p.catch(byClock);
        if (paused){ audio.pause(); audio.__resume = true; }
      });
    }
    function stopAudio(){ if (audio){ try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch(e){} audio = null; } }

    /* ---------- the camera on the scene ---------- */
    function commitCamera(){ if (!camera) return; camera.style.transformOrigin = `${fx}% ${fy}%`; camera.style.transform = `scale(${o.zoom})`; }

    /* ---------- the states ---------- */
    async function intro(){
      setState("intro");
      const ease = "cubic-bezier(.2,.8,.2,1)";
      if (reduced()){
        [nar, card, heading].forEach(n => animate(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "backwards" }));
      } else {
        animate(nar, [{ opacity: 0, transform: "translateX(-40px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: ease, fill: "backwards" });
        animate(card, [{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: 100, easing: ease, fill: "backwards" });
        animate(heading, [{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: 250, easing: ease, fill: "backwards" });
      }
      await sleep(300); if (!alive() || state !== "intro") return;
      await speak(); if (!alive() || state !== "intro") return;
      stopKaraoke();
      await sleep(400 * SLOW); if (!alive() || state !== "intro") return;
      transition();
    }

    async function transition(){
      setState("transition");
      if (reduced()){
        // no slides, no zoom: the intro fades out and the story frame fades in
        await Promise.all([finished(animate(nar, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" })),
                           finished(animate(content, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }))]);
        if (!alive() || state !== "transition") return;
        toStory();
        animate(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "backwards" });
        return;
      }
      animate(nar, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-60px)" }], { duration: 500, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
      animate(heading, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(12px)" }], { duration: 400, easing: "ease-in", fill: "forwards" });
      // the card grows from where it is to the whole stage: measure first and last, then animate between them
      const first = card.getBoundingClientRect();
      placeholder = document.createElement("div"); placeholder.className = "ni-ph";
      placeholder.style.width = first.width + "px"; placeholder.style.height = first.height + "px";
      card.before(placeholder);                       // keeps the heading where it is while it fades
      el.classList.add("ni-grow");
      const last = card.getBoundingClientRect();
      const er = el.getBoundingClientRect();   // the card is placed inside the scene, not on the screen
      const rect = r => ({ top: (r.top - er.top) + "px", left: (r.left - er.left) + "px", width: r.width + "px", height: r.height + "px" });
      try { o.onGrow(); } catch(e){}
      const grow = animate(card, [
        Object.assign(rect(first), { borderWidth: "9px", borderRadius: "30px" }),
        Object.assign(rect(last), { borderWidth: "0px", borderRadius: "0px" }),
      ], { duration: 800, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" });
      if (!(await finished(grow)) || !alive() || state !== "transition") return;
      // the camera moves in on the focus point
      if (camera && o.zoom !== 1){
        camera.style.transformOrigin = `${fx}% ${fy}%`;
        const z = animate(camera, [{ transform: "scale(1)" }, { transform: `scale(${o.zoom})` }], { duration: 1200, easing: "ease-in-out", fill: "forwards" });
        if (!(await finished(z)) || !alive() || state !== "transition") return;
      }
      toStory();
    }

    // the story frame: the card fills the stage, the camera rests on the focus point, the story begins
    function toStory(){
      if (state === "story") return;
      stopKaraoke(); stopAudio();
      commitCamera();                                 // the camera keeps its place once the animations are gone
      anims.forEach(a => a.cancel()); anims.clear(); held.clear();
      if (placeholder){ placeholder.remove(); placeholder = null; }
      el.classList.remove("ni-grow");
      setState("story");
      try { o.onIntroComplete(); } catch(e){ console.error(e); }
    }

    function pause(){
      if (paused || dead) return; paused = true; el.classList.add("ni-paused");
      anims.forEach(a => { if (a.playState === "running"){ a.pause(); held.add(a); } });   // finished ones stay as they are
      if (audio && !audio.paused){ audio.pause(); audio.__resume = true; }
    }
    function resume(){
      if (!paused || dead) return; paused = false; el.classList.remove("ni-paused");
      held.forEach(a => { if (a.playState === "paused") a.play(); }); held.clear();
      if (audio && audio.__resume){ audio.__resume = false; audio.play().catch(() => {}); }
    }
    function skip(){ if (dead || state === "story") return; if (paused) resume(); toStory(); }
    function replay(){ if (state === "intro" && audio && !audio.__clock){ audio.currentTime = 0; if (!paused) audio.play().catch(() => {}); } }
    // leave cleanly: every animation and the voice stop, nothing the intro added is left behind
    function cancel(){
      if (dead) return; dead = true;
      cancelAnimationFrame(raf); stopAudio();
      anims.forEach(a => a.cancel()); anims.clear(); held.clear();
      if (state !== "story"){
        if (placeholder){ placeholder.remove(); placeholder = null; }
        el.classList.remove("ni-grow", "ni-paused");
        if (camera){ camera.style.removeProperty("transform"); camera.style.removeProperty("transform-origin"); }
      }
      if (DEBUG) console.debug("[NarratorIntro] cancelled in", state);
    }

    if (o.startState === "story"){ state = "story"; el.dataset.state = "story"; }
    else intro();

    return { pause, resume, skip, replay, cancel, get state(){ return state; }, el };
  }

  window.NarratorIntro = NarratorIntro;
})();
