/* Segment 5 · Reading Signs — four stages from the production script ("Segment 5"), built on the Segment 6 app.
   Every spoken / shown line comes from js/lines.js (window.S5_LINES) and plays assets/vo/<ID>.mp4
   (the device voice is only a fallback). Sound effects: assets/sfx/<name>.wav. Pictures: assets/img/.
   Ungraded practice. Only which stages are finished is kept (sent to the platform); answers are never stored. */
'use strict';

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const announce = m => { const l = $('#live'); l.textContent = ''; requestAnimationFrame(() => { l.textContent = m; }); };
const LOCK_STAGES = false;   // all stages open for now; set to true to play them one by one
const REVIEW = /[?&]review\b/.test(location.search);
const LINES = window.S5_LINES || {};
const L = id => LINES[id] !== undefined ? LINES[id] : id;               // text for a line ID (or the text itself)
const plain = html => String(html).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/[‘’]/g, "'");
const IMG = 'assets/img/';
const NOTO = n => `<img class="noto" src="assets/icons/${n}.svg" alt="">`;   // Noto Emoji icons (Apache 2.0)
const FB_ICON = { good: 'tick', fix: 'bulb', reveal: 'bulb', info: 'speaker' };   // simple status icons (no character faces);

/* ---------------- sound effects ---------------- */
const Sfx = {
  on: true, pool: {},
  play(n) {
    if (!this.on || (window.S5Sound && S5Sound.muted)) return;
    try {
      const list = this.pool[n] || (this.pool[n] = [0, 1].map(() => { const a = new Audio(`assets/sfx/${n}.wav`); a.preload = 'auto'; a.volume = .55; return a; }));
      const a = list.find(x => x.paused) || list[0]; a.currentTime = 0; a.play().catch(() => {});
    } catch (e) { /* no audio */ }
  }
};

/* ---------------- voice: recorded clips by line ID, device speech as fallback ---------------- */
const Voice = {
  on: true, last: [], lastAny: [], audio: new Audio(), token: 0,
  pick() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices();
    return vs.find(v => /en[-_]IN/i.test(v.lang)) || vs.find(v => /en[-_]GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  },
  /* ids: a line ID, a list of IDs, or plain text */
  play(ids, keep = true) {
    ids = [].concat(ids).filter(Boolean);
    if (keep) this.last = ids;
    this.lastAny = ids;
    this.stop();
    if (!this.on || !ids.length) return;
    if (window.S5Sound) S5Sound.apply();
    // a stage is opening behind the dark title screen: speak only once that screen has gone
    if (typeof Motion !== 'undefined' && Motion.busy) { this.pending = [ids, keep]; return; }
    const tok = ++this.token;
    const step = i => {
      if (tok !== this.token) return;
      if (i >= ids.length) { Cap.hide(); const f = this.after; this.after = null; if (f) f(); return; }
      const id = ids[i];
      Cap.show(id);
      if (LINES[id] === undefined) { this.tts(plain(id), () => step(i + 1)); return; }
      const a = this.audio;
      a.onended = () => { Karaoke.stop(); step(i + 1); };
      a.onerror = () => { if (tok === this.token) this.tts(plain(LINES[id]), () => step(i + 1), id); };
      a.src = `assets/vo/${id}.mp4`;
      try { if (window.NarrLevel && NarrLevel.ctx && NarrLevel.ctx.state !== 'running') NarrLevel.ctx.resume(); } catch (e) { /* none */ }
      a.play().then(() => { if (tok === this.token) Karaoke.start(id, a); })
        .catch(() => { if (tok === this.token) this.tts(plain(LINES[id]), () => step(i + 1), id); });
    };
    step(0);
  },
  tts(text, done, id) {
    if (!('speechSynthesis' in window)) { done && done(); return; }
    try {
      speechSynthesis.cancel();
      this.ttsAt = Date.now(); this.ttsMax = 4000 + text.length * 110;   // a generous length for the line (see voiceBusy)
      const u = new SpeechSynthesisUtterance(text); u.volume = window.S5Sound && S5Sound.muted ? 0 : 1;
      const v = this.pick(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-IN';
      if (id) { Karaoke.prepare(id); u.onboundary = e => Karaoke.at(id, e.charIndex / Math.max(1, text.length)); }
      u.rate = .92; u.onend = () => { Karaoke.stop(); done && done(); };
      speechSynthesis.speak(u);
    } catch (e) { done && done(); }
  },
  replay() { if (this.last.length) this.play(this.last); },
  again() { const t = this.lastAny.length ? this.lastAny : this.last; if (t.length) this.play(t, false); },
  stop() { this.pending = null; this.token++; this.after = null; Karaoke.stop(); Cap.hide(); try { this.audio.pause(); } catch (e) { /* none */ } try { speechSynthesis.cancel(); } catch (e) { /* none */ } }
};


/* ---------------- read-along: the word being spoken lights up in blue ----------------
   Any element with data-vo="<line ID>" follows its clip. Words are timed from where they sit in the
   spoken line (the clips have no word timings), which keeps the highlight close to the voice. */
const Karaoke = {
  raf: 0, cur: null,
  words(el) {
    if (!el.dataset.kar) {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest('.sico, .steps b, svg') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
      const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
      nodes.forEach(n => {
        const frag = document.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'kw8'; w.textContent = part; frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      });
      el.dataset.kar = '1';
    }
    return $$('.kw8', el);
  },
  prepare(id) {
    const spoken = plain(L(id)).toLowerCase();
    const els = $$(`[data-vo="${id}"]`).filter(e => e.offsetParent !== null);
    this.cur = els.map(el => {
      let from = 0;
      const ws = this.words(el).map(w => {
        const key = w.textContent.toLowerCase().replace(/[^a-z0-9':]/g, '');
        let pos = key ? spoken.indexOf(key, from) : -1;
        if (pos < 0) pos = from; else from = pos + key.length;
        return { w, f: pos / Math.max(1, spoken.length) };
      });
      return ws;
    });
    return this.cur;
  },
  at(id, frac) {
    if (!this.cur) return;
    this.cur.forEach(ws => {
      let on = null;
      ws.forEach(x => { if (x.f <= frac + 0.005) on = x; });
      ws.forEach(x => x.w.classList.toggle('speaking', x === on));
    });
  },
  start(id, audio) {
    cancelAnimationFrame(this.raf);
    if (!this.prepare(id).length) return;
    const lead = 0.12, tail = 0.15;
    const tick = () => {
      const d = audio.duration;
      if (audio.paused || !isFinite(d) || d <= 0) { if (!audio.ended) this.raf = requestAnimationFrame(tick); return; }
      this.at(id, Math.max(0, (audio.currentTime - lead) / Math.max(0.1, d - lead - tail)));
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  },
  stop() { cancelAnimationFrame(this.raf); $$('.kw8.speaking').forEach(w => w.classList.remove('speaking')); this.cur = null; }
};
const LV = id => `<span class="vo" data-vo="${id}">${L(id)}</span>`;   // text that follows its voice clip
/* captions: while the narrator is on screen, what she says shows at the bottom of the screen
   (not while the feedback sheet is up: it already shows the words) */
/* When the narrator speaks (not feedback): she comes up at the bottom left, the screen goes a little blurry,
   the part she is talking about stays sharp and highlighted, and her words show as a caption at the bottom. */
const FOCUS = {};   // lines that are about something other than the panel that shows their words
// a sign's name and meaning: the card or the matching spot of that sign; a glossary word: its paragraph or its glossary line
['exit', 'entry', 'noentry', 'wetfloor', 'reception', 'silence', 'noparking', 'firstaid', 'fireexit', 'queue']
  .forEach(k => { FOCUS['sign.' + k] = () => $(`#stBody .flip[data-k="${k}"], #stBody .sg-target[data-k="${k}"]`); });
['sign', 'symbol', 'signal', 'traffic', 'giveway', 'uturn', 'zebra', 'reception', 'handwritten']
  .forEach(k => { FOCUS['g.' + k] = () => { if ($(`#stBody .tw.open[data-g="${k}"]`)) return []; const g = $(`#stBody [data-gl="${k}"]`); return g ? g.closest('li') : null; }; });
const Focus = {
  els: [],
  on(id) {
    this.off();
    let t = FOCUS[id] ? FOCUS[id]() : null;
    t = [].concat(t || []).filter(e => e && e.offsetParent !== null);
    if (!t.length) {   // the words on screen that she is reading out
      const v = $$(`#stageView [data-vo="${id}"]`).find(e => e.offsetParent !== null && !e.closest('#cap, #fb'));
      const c = v && v.closest('.instr, .lay .box, .notice-pop, .popcard, .scene-wrap');
      if (c) t = [c];
    }
    t = [...new Set(t.map(e => e.closest('.lay.place, .kw-scene') || e))];   // a picture scene keeps its cards inside: lift the whole scene
    t.forEach(e => e.classList.add('nar-focus')); this.els = t;
    document.body.classList.add('nar-talk');
  },
  off() { this.els.forEach(e => e.classList.remove('nar-focus')); this.els = []; document.body.classList.remove('nar-talk'); }
};
const Presenter = {
  el: null,
  show() {
    if (!this.el) {
      const el = document.createElement('div'); el.className = 'presenter'; el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el); this.el = el;
      if (window.VNarr) this.n = new VNarr(el, { src: 'assets/vid/narrator-v3.webm', idle: 0, mouth: NARR_MOUTH });   // the narrator video used inside the stages
    }
    // a little wave each time she comes up after a while away
    if (!this.el.classList.contains('on') && this.n && (!this.offAt || performance.now() - this.offAt > 3000)) this.n.gesture('wave', 900);
    this.el.classList.add('on');
  },
  hide() { if (this.el && this.el.classList.contains('on')) { this.el.classList.remove('on'); this.offAt = performance.now(); } }
};
const Cap = {
  show(id) {
    const el = $('#cap'); if (!el) return;
    clearTimeout(this.t);
    if ($('#stageView').hidden || !$('#modal').hidden) { this.hideNow(); return; }
    if (!$('#fb').hidden) {   // feedback: she says it too; the sheet already shows the words, so no caption and no blur
      el.classList.remove('on'); Focus.off();
      return;   // feedback: only her voice (no narrator on screen)
    }
    document.body.classList.remove('fb-nar');
    el.classList.remove('on');   // no caption bar: the opening scene shows her words under the picture
    if ($('#stBody .scene-wrap.nar-on .narr-host')) { Focus.off(); return; }   // the opening scene has its own narrator
    Focus.on(id);   // inside the stages: only her voice and the highlight (no narrator on screen)
  },
  // she stays on screen between lines that follow one another (e.g. the four steps): hide only after a short pause
  hide() { clearTimeout(this.t); this.t = setTimeout(() => this.hideNow(), 1600); },
  hideNow() { clearTimeout(this.t); const el = $('#cap'); if (el) el.classList.remove('on'); Presenter.hide(); Focus.off(); document.body.classList.remove('fb-nar'); }
};

/* ---------------- progress (stage done flags only) ---------------- */
const Store = {
  // Progress lives in memory and is saved to the platform with SAA.saveState (no browser storage).
  data: {},
  get() { return this.data; },
  set(d) { this.data = d; try { window.SAA && SAA.saveState(d); } catch (e) { /* not in the player */ } },
  done(i) { const d = this.get(); d.done = Array.from(new Set([...(d.done || []), i])); this.set(d); },
  isDone(i) { return (this.get().done || []).includes(i); },
  reset() { this.set({}); }
};

/* ---------------- timer ---------------- */
const Clock = {
  // One half-ring over the time: it fills left to right as the stage's time is used up.
  t: 0, left: 0, total: 0, cb: null,
  start(sec, onEnd) { this.stop(); this.total = this.left = sec; this.cb = onEnd; $('#clock').hidden = false; $('#clock').classList.remove('paused'); this.render(); this.run(); },
  run() { $('#clock').classList.remove('paused'); this.t = setInterval(() => { this.left--; this.render(); if (this.left > 0 && this.left <= 5) Sfx.play('tick'); if (this.left <= 0) { this.stop(); const cb = this.cb; this.cb = null; if (cb) cb(); } }, 1000); },
  stop() { clearInterval(this.t); this.t = 0; },
  pause() { this.stop(); $('#clock').classList.add('paused'); },
  resume() { if (!this.t && this.left > 0 && this.cb) this.run(); },
  hide() { this.stop(); this.cb = null; $('#clock').hidden = true; },
  render() {
    const l = Math.max(0, this.left), used = 1 - l / (this.total || 1);
    $('#clockTxt').textContent = `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`;
    const fill = $('#clock .lv-fill'); fill.style.strokeDasharray = '1 1'; fill.style.strokeDashoffset = String(1 - used); fill.style.opacity = used > 0.001 ? '1' : '0';
    $('#clock').classList.toggle('warn', l > 0 && l <= 30);
    $('#clock').classList.toggle('over', l <= 0);
  }
};


/* ---------------- Pause ⇄ Replay ----------------
   While a question is open the header shows Pause. Once it is answered (or the stage is finished)
   the same button turns into Replay: it starts that question (or the whole stage) again. */
const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></svg>';
const ICON_REPLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>';
const Replay = {
  fn: null, mode: 'pause',
  set(fn) { this.fn = fn; this.show('pause'); },          // a new question starts
  ready(fn) { if (fn) this.fn = fn; if (this.fn) this.show('replay'); Hint.off(); },   // it is answered
  show(m) {
    this.mode = m; const b = $('#pauseBtn'); if (!b) return;
    b.innerHTML = m === 'replay' ? ICON_REPLAY : ICON_PAUSE;
    b.title = m === 'replay' ? 'Try this again' : 'Pause';
    b.setAttribute('aria-label', b.title);
    b.classList.toggle('is-replay', m === 'replay');
  },
  run() { const fn = this.fn; if (!fn) return; FB.hide(); Modal.close(); Voice.stop(); Sfx.play('whoosh'); this.show('pause'); fn(); }
};


/* ---------------- Swiftee hint button ----------------
   Each question sets its own hint: Swiftee plays an animation that fits the task (reading a list, writing,
   thinking...), and tapping it shows a gentle clue in the notification and points at the key part. */
const Hint = {
  cfg: null,
  // Questions: no hint before the first try. The button stays hidden until unlock() (the 1st wrong try),
  // and then shows the same text as the 2nd-wrong hint. now = true: show at once (screens with nothing to answer).
  set(anim, text, act, now = false) {
    this.cfg = { anim, text, act };
    const b = $('#hintBtn'); b.classList.remove('used'); b.hidden = true;
    if (now) this.unlock();
  },
  unlock() {
    const c = this.cfg, b = $('#hintBtn'); if (!c || !b || !b.hidden) return;
    b.hidden = false; Swiftee.mount($('#fb .hint-sw') || $('#hintBtn .hint-sw'), c.anim); FB.align();
  },
  off() { this.cfg = null; const b = $('#hintBtn'); if (b) b.hidden = true; },
  show() {
    const c = this.cfg; if (!c) return;
    Sfx.play('pop'); $('#hintBtn').classList.add('used');
    FB.show('info', c.text, { sfx: false });
    if (c.act) c.act();
  }
};

/* ---------------- Swiftee break: after every 2 answered questions ----------------
   A short, friendly pause: Swiftee does something fun, the timer waits, and the learner taps on. */
const Break = {
  n: 0, k: 0,
  moments: [
    ['playful', 'Two down!', 'Swiftee is doing a little dance for you.'],
    ['proud', "You're on a roll!", 'Swiftee is proud of you.'],
    ['celebrating', 'Great going!', 'Take a breath, then keep going.'],
    ['love', 'Careful reading!', 'Swiftee loves how closely you look.'],
    ['happy', 'Nice work!', 'Ready for the next one?'],
    ['waving', 'Swiftee says hi!', 'Two more done. Keep going.']
  ],
  count() { return false; },   // no Swiftee break pop-ups between questions
  show(next) {
    const [anim, title, sub] = this.moments[this.k++ % this.moments.length];
    Clock.pause(); Voice.stop(); Sfx.play('celebrate');
    const el = document.createElement('div');
    el.className = 'break'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
    el.innerHTML = `<div class="break-card"><div class="break-sw"></div><h3>${title}</h3><p>${sub}</p><button class="btn primary" type="button">Keep going</button></div>`;
    document.body.appendChild(el);
    Swiftee.mount($('.break-sw', el), anim);
    Voice.play(`${title} ${sub}`, false);
    const go = () => { if (!el.isConnected) return; el.remove(); Voice.stop(); Clock.resume(); next(); };
    $('button', el).onclick = () => { Sfx.play('tap'); go(); };
    setTimeout(go, 2600);
    setTimeout(() => $('button', el).focus(), 50);
  }
};

/* ---------------- feedback bar ----------------
   kind: good | fix | reveal | info. ids: line ID(s) from lines.js. */
const FB = {
  show(kind, ids, opts = {}) {
    ids = [].concat(ids);
    // A small tip never replaces an answer that is waiting for its Next / Continue button.
    if (kind === 'info' && !opts.next && !$('#fb').hidden && !$('#fbNext').hidden) return;
    const fb = $('#fb');
    Cap.hide(); fb.hidden = false; fb.className = `fb ${kind}`; document.body.classList.add('notif-on');
    try { Fit.later(); } catch (e) { /* none */ }   // the panel floats over the stage; nothing is squeezed
    // sit in the free space of the header: between Back + dots (left) and Hint / Pause / Listen / timer (right)
    try {
      const vis = e => e && !e.hidden && e.offsetParent !== null;
      const leftEl = vis($('#stDots')) && $('#stDots').children.length ? $('#stDots') : $('#backBtn');
      const rightEl = [$('#hintBtn'), $('#pauseBtn')].find(vis);
      if (false && vis(leftEl) && rightEl) {   // the panel now sits at the bottom: width comes from the CSS
        // centred on the screen; as wide as the free space allows on both sides of the centre
        const mid = innerWidth / 2;
        const half = Math.min(mid - (leftEl.getBoundingClientRect().right + 14), (rightEl.getBoundingClientRect().left - 14) - mid);
        fb.style.left = '50%'; fb.style.width = `${Math.max(280, Math.min(760, half * 2))}px`;
      } else { fb.style.left = ''; fb.style.width = ''; }
    } catch (e) { /* default centring */ }
    const BADGE = {
      good: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
      fix: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/></svg>' };
    BADGE.reveal = BADGE.fix;
    const TITLE = {};   // no titles: the colour and the icon already say right / not quite
    $('#fbIco').innerHTML = `<i class="fb-badge3">${BADGE[kind] || BADGE.info}</i>`;
    const sw = document.createElement('span');
    if (kind === 'fix' && ids[0] !== 'fb.fix') ids = ['fb.fix'].concat(ids);   // the title is spoken too, so the voice matches the words
    const lead = (id, i) => {   // "That's right!" / "Here it is." at the start of the line: shown as the title
      const t = L(id), m = i === 0 && /^(good|reveal)$/.test(kind) ? t.match(/^(Here it is\.|[^<.!?]{2,28}!)(\s+|$)/) : null;
      return m ? `<span class="vo" data-vo="${id}"><b class="fb-title">${m[1]}</b>${m[2]}${t.slice(m[0].length)}</span>` : LV(id);
    };
    const html = ids.map((id, i) => id === 'fb.fix' ? `<b class="fb-title">${LV(id)}</b>` : LINES[id] !== undefined ? lead(id, i) : L(id)).join(' ');
    $('#fbMsg').innerHTML = `${TITLE[kind] ? `<b class="fb-title">${TITLE[kind]}</b>` : ''}<span class="fb-text">${html}</span>`;
    const btn = $('#fbNext');
    const breakNow = opts.next && !/^Finish/.test(opts.label || '') && Break.count();
    if (opts.next) {   // no Next button: move on by itself once the message has been heard
      btn.hidden = true; Replay.ready();
      const tok = (FB.tok = (FB.tok || 0) + 1);
      whenQuiet(() => { if (FB.tok !== tok) return; FB.hide(); if (breakNow) Break.show(opts.next); else opts.next(); }, kind === 'good' ? 700 : 1400);
    }
    else { btn.hidden = true; btn.onclick = null; }
    if (opts.sfx !== false) Sfx.play(kind === 'good' ? 'correct' : kind === 'fix' ? 'wrong' : kind === 'reveal' ? 'reveal' : 'pop');
    if (opts.speak !== false) Voice.play(ids, false);
    announce(plain(html));
    fb.classList.remove('pop'); void fb.offsetWidth; fb.classList.add('pop');
    FB.align(); requestAnimationFrame(() => FB.align());
  },
  // the message starts where the stage's content starts (left edge of the instruction panel / containers)
  align() {
    const fb = $('#fb'); if (!fb || fb.hidden) return;
    const ref = [$('#instr'), $('#stBody > *')].find(e => e && !e.hidden && e.offsetParent !== null); if (!ref) { FB.lift(); return; }
    const r = ref.getBoundingClientRect(), f = fb.getBoundingClientRect();
    const sw = $('#fb .fb-sw'), hb = $('#hintBtn'), swOn = sw && hb && !hb.hidden;
    let pl = Math.max(24, r.left - f.left);
    if (swOn) { const w = sw.getBoundingClientRect().width; pl = Math.max(pl, w + 30); sw.style.setProperty('left', `${Math.max(8, pl - w - 14)}px`, 'important'); }
    fb.style.setProperty('padding-left', `${pl}px`, 'important');
    fb.style.setProperty('padding-right', `${Math.max(24, f.right - r.right)}px`, 'important');
    FB.lift();
  },
  lift() {
    const fb = $('#fb'); if (!fb || fb.hidden) return;
    document.body.style.setProperty('--fbLift', `${Math.max(0, Math.round(innerHeight - fb.getBoundingClientRect().top))}px`);
  },
  hide() { $('#fb').hidden = true; document.body.classList.remove('notif-on'); try { Fit.later(); } catch (e) { /* none */ } }
};

/* ---------------- modal ---------------- */
const Modal = {
  open({ title, text, img = '', pauseIcon = false, swiftee = '', buttons }) {
    $('#modalTitle').textContent = title; $('#modalText').innerHTML = text;
    $('#modalText').hidden = !text;
    $('#modalArt').innerHTML = img ? `<img src="${IMG}${img}" alt="">` : pauseIcon ? '<span class="mi pause"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></svg></span>' : '';
    if (swiftee) { $('#modalArt').innerHTML = '<span class="modal-sw"></span>'; Swiftee.mount($('#modalArt .modal-sw'), swiftee); }   // Swiftee cheers instead of a picture
    const box = $('#modalBtns'); box.innerHTML = '';
    buttons.forEach(b => { const el = document.createElement('button'); el.type = 'button'; el.className = `btn ${b.kind || 'primary'}`; el.textContent = b.label; el.onclick = () => { Modal.close(); Sfx.play('tap'); b.go(); }; box.appendChild(el); });
    $('#modal').hidden = false; setTimeout(() => box.lastChild && box.lastChild.focus(), 50);
  },
  close() { $('#modal').hidden = true; }
};

// time up: a gentle note, nothing is lost — the learner keeps their answers and finishes the stage
function timeUp(id) {
  FB.hide(); Sfx.play('timeup'); Voice.play(id, false);
  const t = L(id), cut = t.indexOf('. ');
  Modal.open({ title: t.slice(0, cut), text: esc(t.slice(cut + 2)), img: '../icons/hourglass.svg', buttons: [{ label: 'Keep going', go: () => {} }] });
}

function dots(n, at) {
  $('#stDots').innerHTML = n ? Array.from({ length: n }, (_, i) => `<i class="${i < at ? 'ok' : i === at ? 'cur' : ''}"></i>`).join('') : '';
  $('#stDots').hidden = !n;
}
const narrate = ids => Voice.play(ids);
const readBtn = () => '';   // one speaker button only: the one in the stage header plays the current line
document.addEventListener('click', e => { const b = e.target.closest('.read-btn'); if (b) { e.stopPropagation(); Voice.play(b.dataset.vo.split(','), false); } });

/* A tap-one-option question with the shared hint rule:
   Hint ladder (3 choices): 1st wrong: that option's line + hint() (a glow); 2nd wrong: the answer with the reason, and move on.
   A wrong option is greyed out, so it can't be tapped again. */
function choice(host, { q, options, right, reveal, hint, onDone, nextLabel = 'Continue', big = false, speak = true, keep = false }) {
  const wrap = document.createElement('div');
  wrap.className = 'choice' + (big ? ' big' : '');
  wrap.innerHTML = `<div class="opts"></div>`;
  if (q) Instr.set(LV(q));
  const box = $('.opts', wrap);
  let tries = 0, over = false;
  (keep ? options : shuffle(options)).forEach(o => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'opt' + (o.img ? ' has-pic' : ''); b.innerHTML = (o.h || esc(o.t)) + (o.img ? `<img class="opt-pic" src="${IMG}${o.img}" alt="">` : ''); b.dataset.ok = o.ok ? '1' : '';
    b.onclick = () => {
      if (over || b.disabled) return;
      if (o.ok) {
        over = true; b.classList.add('right'); $$('.opt', box).forEach(x => { x.disabled = true; });
        FB.show('good', right, { next: onDone, label: nextLabel });
      } else {
        tries++; b.classList.add('wrong'); b.disabled = true; wobble(b); setTimeout(() => b.classList.add('out'), 650);
        Hint.unlock();
        if (tries >= 2) {
          over = true; $$('.opt', box).forEach(x => { x.disabled = true; });
          const r = $('.opt[data-ok="1"]', box); if (r) r.classList.add('reveal');
          FB.show('reveal', reveal, { next: onDone, label: nextLabel });
        } else { FB.show('fix', o.w); if (hint) hint(); }
      }
    };
    box.appendChild(b);
  });
  host.appendChild(wrap);
  sweep(wrap);
  if (q && speak) Voice.play(q);
  return wrap;
}
function attention(el) { if (el) sweep(el); }
/* a blue highlight passes over each answer option in turn, so the learner sees where to tap */
function sweep(root) {
  if (!root) return;
  $$('.opt', root).forEach((o, i) => { o.classList.remove('sweep'); void o.offsetWidth; o.style.setProperty('--d', `${0.45 + i * 0.4}s`); o.classList.add('sweep'); });
}
function wobble(el) { el.classList.remove('wob'); void el.offsetWidth; el.classList.add('wob'); }
function pulse(el) { if (!el) return; el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); }
const pulseKw = root => $$('.kw', root).forEach(pulse);

/* tap-a-word bubbles (the glossary words in the passage) */
const GLOSS = { sign: 'Sign', symbol: 'Symbol', signal: 'Signal', traffic: 'Traffic', giveway: 'Give Way', uturn: 'U-turn', zebra: 'Zebra Crossing', reception: 'Reception', handwritten: 'Handwritten' };
const tw = k => `<button type="button" class="tw" data-g="${k}">${GLOSS[k]}</button>`;
/* The meaning shows in a pop-up just above the word, pointing at it. It sits on top of the page (not inside the passage,
   which scrolls and would crop it), follows the word while the passage scrolls, flips under the word if there is no room
   above, and closes when the word scrolls out of sight, another word is tapped, or the screen changes. */
const GlossPop = {
  el: null, word: null, raf: 0,
  close() { cancelAnimationFrame(this.raf); if (this.el) this.el.remove(); if (this.word) this.word.classList.remove('open'); this.el = this.word = null; },
  open(t) {
    this.close();
    const id = 'g.' + t.dataset.g, txt = L(id), cut = txt.indexOf('. ');
    const b = this.el = document.createElement('div');
    b.className = 'gloss-pop'; b.setAttribute('role', 'note');
    b.innerHTML = `<b>${esc(GLOSS[t.dataset.g])}</b><span>${esc(txt.slice(cut + 2))}</span><i class="gp-tail"></i>`;
    document.body.appendChild(b); this.word = t; t.classList.add('open');
    const place = () => {
      if (this.el !== b) return;
      if (!t.isConnected || $('#stageView').hidden) { this.close(); return; }
      const r = t.getClientRects()[0] || t.getBoundingClientRect(), box = t.closest('.passage'), br = box ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight };
      b.style.visibility = r.bottom < br.top + 4 || r.top > br.bottom - 4 ? 'hidden' : '';   // the word has scrolled out of sight
      const w = b.offsetWidth, h = b.offsetHeight, gap = 12, cx = r.left + r.width / 2;
      const left = Math.max(8, Math.min(innerWidth - w - 8, cx - w / 2));
      const below = r.top - h - gap < 8;
      b.classList.toggle('below', below);
      b.style.left = `${left}px`; b.style.top = `${below ? r.bottom + gap : r.top - h - gap}px`;
      b.style.setProperty('--tail', `${Math.max(16, Math.min(w - 16, cx - left))}px`);
      this.raf = requestAnimationFrame(place);
    };
    place();
    Sfx.play('bubble'); Voice.play(id, false);
  }
};
document.addEventListener('click', e => {
  const t = e.target.closest('.tw');
  if (e.target.closest('.gloss-pop')) return;
  if (!t) { GlossPop.close(); return; }
  e.stopPropagation();
  if (GlossPop.word === t) { GlossPop.close(); return; }
  GlossPop.open(t);
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') GlossPop.close(); });

/* a picture of the place, with the board on top of it */
const scene = (img, inner, cls = '') => `<div class="board-scene ${cls}" style="background-image:url('${IMG}${img}')">${inner}</div>`;

/* no drag ghosts of text or pictures */
document.addEventListener('dragstart', e => e.preventDefault());

/* ---------------- content standards (team, Dec 2026) ----------------
   1 · everything sits in containers · 2 · the instruction panel is its own container at the top, never merged
   3 · containers resize to the content · 4 · left = what the learner looks at, right = where they answer
   5 · 120 px side margins; content shrinks inside them · 6 · no Next button: a correct answer moves on by itself */
const Instr = {
  set(html) { const el = $('#instr'); if (!el) return; $('#instrText').innerHTML = html; el.hidden = false; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); Fit.later(); },
  clear() { const el = $('#instr'); if (el) { el.hidden = true; $('#instrText').innerHTML = ''; } }
};
// left (visual) and right (answer) containers under the instruction panel
const lay = (left, right, cls = '') => `<div class="lay ${cls}"><section class="box lay-l" id="layL">${left}</section><section class="box lay-r" id="layR">${right}</section></div>`;
// once the voice is quiet (or after `wait` ms if it never starts), run fn
// is the voice still going? A clip that has stopped moving for 4 s, or a speech voice running far past the length of
// its line (Chrome's speech can hang and never say it ended), counts as finished, so a screen never waits for ever
const VoiceWatch = { src: '', t: -1, at: 0 };
function voiceBusy() {
  try {
    if (Voice.pending) return typeof Motion !== 'undefined' && !!Motion.busy;   // held until the stage title screen has gone
    const a = Voice.audio, now = Date.now();
    if (!a.paused && !a.ended) {
      if (a.src !== VoiceWatch.src || a.currentTime !== VoiceWatch.t) { VoiceWatch.src = a.src; VoiceWatch.t = a.currentTime; VoiceWatch.at = now; }
      return now - VoiceWatch.at < 4000;
    }
    if (window.speechSynthesis && speechSynthesis.speaking) return now - (Voice.ttsAt || 0) < (Voice.ttsMax || 0);
    return false;
  } catch (e) { return false; }
}
/* lip-sync for the narrator: while the voice plays, the mouth flips between closed, half open and open */
/* the course narrator, small, bottom-left, shown whenever she speaks (lip-sync, blinks, nods: js/narrator.js) */
const NarChip = { el: null, attach() {}, detach() {} };
function whenQuiet(fn, after = 900) {
  let quiet = 0, t0 = Date.now();
  const busy = voiceBusy;
  const tick = () => {
    if (!document.body.contains($('#stBody'))) return;
    quiet = busy() ? 0 : quiet + 1;
    if ((quiet >= 3 && Date.now() - t0 > 600) || Date.now() - t0 > 20000) setTimeout(fn, after); else setTimeout(tick, 200);
  };
  setTimeout(tick, 250);
}
/* ---------------- the signs (drawn as inline SVG) ---------------- */
const W = '#fff';
const plate = (bg, inner) => `<rect x="2" y="2" width="60" height="60" rx="11" fill="${bg}"/>${inner}`;
const runner = (dx = 0, c = W) => `<g transform="translate(${dx} 0)" stroke="${c}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="35" cy="14" r="4.4" fill="${c}" stroke="none"/><path d="M32 21l-5 12 8 6-2 11M27 33l-8 9M30 25l8 4 5-4M30 25l-8 2-4 6"/></g>`;
const walker = (x, y, s = 1, c = W) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${c}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="0" cy="-20" r="4.2" fill="${c}" stroke="none"/><path d="M0-13v13l-6 12M0 0l6 12M0-10l-7 7M0-10l7 6"/></g>`;
const SIGN_ART = {
  // Exit: green sign with a light doorway and a runner heading out through it
  exit: `<rect x="2" y="2" width="60" height="60" rx="11" fill="#14874b"/><path d="M21 8h33v48H21z" fill="#f2fbf5"/><circle cx="38.4" cy="16.6" r="5.2" fill="#14874b"/><g stroke="#14874b" stroke-width="5.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M36.4 22.2 31.6 36.2M31.6 36.2l-5.8 6.6-4.2-.4M31.6 36.2l6.4 7.2-1.6 8.2M35.2 25.4l5.6 5.4 8.4-1.2M35.2 25.4l-7.2 1.6-4.2 6.2"/></g>`,
  entry: plate('#1f5fbf', `<rect x="34" y="12" width="18" height="40" rx="2" fill="none" stroke="${W}" stroke-width="4"/><path d="M10 32h22M24 23.5l8.5 8.5-8.5 8.5" fill="none" stroke="${W}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  noentry: `<circle cx="32" cy="32" r="29" fill="#d92d2d"/><rect x="13" y="26.5" width="38" height="11" rx="2.5" fill="${W}"/>`,
  wetfloor: `<path d="M32 4.5 61 57H3z" fill="#f6c515" stroke="#1b1b1b" stroke-width="3.4" stroke-linejoin="round"/><g stroke="#1b1b1b" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="28" cy="23" r="3.6" fill="#1b1b1b" stroke="none"/><path d="M29 28l4 10 8 3M33 38l-9 7M30 31l-8-1M30 31l7-5"/><path d="M14 51c4-3 8 3 12 0s8 3 12 0 8 3 12 0"/></g>`,
  reception: plate('#0f6e6e', `<path d="M15 41a17 17 0 0 1 34 0z" fill="${W}"/><rect x="11" y="43" width="42" height="5" rx="2" fill="${W}"/><circle cx="32" cy="21.5" r="3" fill="${W}"/>`),
  // Silence: red ring (like No Parking) with a head in profile and a finger to the lips
  silence: `<circle cx="32" cy="32" r="27" fill="${W}" stroke="#d92d2d" stroke-width="6.5"/><g transform="translate(2.6 2.4) scale(.9)"><path d="M18 54v-2c.4-5-4.4-8.4-4.4-17.4C13.6 23 21 14.4 30.6 14.4c8 0 12.6 5 13 11.4l.4 2.8 4.6 4.6c.6.7.4 1.6-.5 1.8l-2.5.5.6 1.5-.9.9.9 1.1-.9 1.4.1 1.5c-.3 1.7-1.7 2.6-3.4 2.4l-4.1-.6V54z" fill="#1e2a44"/><rect x="45.2" y="33.8" width="5" height="12.6" rx="2.5" fill="#1e2a44" stroke="${W}" stroke-width="1.4"/><path d="M37.6 44.2c0-1.6 1.3-2.8 2.9-2.8h7.6c1.8 0 3.2 1.4 3.2 3.2v3.6c0 2.6-2.1 4.4-4.6 4.4h-6.4c-1.5 0-2.7-1.2-2.7-2.7z" fill="#1e2a44"/></g>`,
  noparking: `<circle cx="32" cy="32" r="27" fill="${W}" stroke="#d92d2d" stroke-width="6.5"/><text x="32" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="32" fill="#1f5fbf">P</text><path d="M14 14l36 36" stroke="#d92d2d" stroke-width="6.5"/>`,
  firstaid: plate('#14874b', `<rect x="25" y="12" width="14" height="40" rx="2.5" fill="${W}"/><rect x="12" y="25" width="40" height="14" rx="2.5" fill="${W}"/>`),
  fireexit: plate('#d62f2f', `${runner(2)}<path d="M15 52c-5 0-7-4-6-8 1-3 3-4 3-8 3 2 4 4 4 6 1-2 2-3 2-5 3 3 4 6 3 9-1 4-3 6-6 6z" fill="${W}"/>`),
  // Queue Here: four people standing in a line behind a floor line
  queue: `<rect x="2" y="2" width="60" height="60" rx="11" fill="#1f5fbf"/><circle cx="17.5" cy="10.0" r="5" fill="${W}" stroke="#1f5fbf" stroke-width="2"/><rect x="11.9" y="16.2" width="11.2" height="25" rx="5.6" fill="${W}" stroke="#1f5fbf" stroke-width="2"/><path d="M17.5 29.0v12.2" stroke="#1f5fbf" stroke-width="1.8"/><circle cx="26.1" cy="12.6" r="5" fill="${W}" stroke="#1f5fbf" stroke-width="2"/><rect x="20.5" y="18.8" width="11.2" height="25" rx="5.6" fill="${W}" stroke="#1f5fbf" stroke-width="2"/><path d="M26.1 31.6v12.2" stroke="#1f5fbf" stroke-width="1.8"/><circle cx="34.7" cy="15.2" r="5" fill="${W}" stroke="#1f5fbf" stroke-width="2"/><rect x="29.1" y="21.4" width="11.2" height="25" rx="5.6" fill="${W}" stroke="#1f5fbf" stroke-width="2"/><path d="M34.7 34.2v12.2" stroke="#1f5fbf" stroke-width="1.8"/><circle cx="43.3" cy="17.8" r="5" fill="${W}" stroke="#1f5fbf" stroke-width="2"/><rect x="37.699999999999996" y="24.0" width="11.2" height="25" rx="5.6" fill="${W}" stroke="#1f5fbf" stroke-width="2"/><path d="M43.3 36.8v12.2" stroke="#1f5fbf" stroke-width="1.8"/><path d="M10 53.5h44" stroke="${W}" stroke-width="3.2" stroke-linecap="round"/>`,
  uturn: plate('#1f5fbf', `<path d="M41 50V27a9 9 0 0 0-18 0v11" fill="none" stroke="${W}" stroke-width="6.5" stroke-linecap="round"/><path d="M13.5 35h19L23 49z" fill="${W}"/>`),
  zebra: plate('#1f5fbf', `${[0, 1, 2, 3, 4].map(i => `<rect x="${9 + i * 10}" y="45" width="6" height="11" rx="1" fill="${W}"/>`).join('')}${walker(32, 37, .95)}`)
};
// Every sign is a ChatGPT picture (sticker style, same as signs.webp), saved as assets/img/sign-<key>.webp.
// SIGN_ART above is only a fallback if a key has no picture.
const SIGN_IMG = Object.fromEntries(['exit', 'entry', 'noentry', 'wetfloor', 'reception', 'silence', 'noparking', 'firstaid', 'fireexit', 'queue', 'uturn', 'zebra'].map(k => [k, `sign-${k}.webp`]));
const signSVG = (k, label = '') => SIGN_IMG[k]
  ? `<img class="sign sign-img" src="${IMG}${SIGN_IMG[k]}" alt="${esc(label)}"${label ? '' : ' aria-hidden="true"'} draggable="false">`
  : `<svg class="sign" viewBox="0 0 64 64" role="img" aria-label="${esc(label)}">${SIGN_ART[k] || ''}</svg>`;

/* ---------------- content ---------------- */
// Stage 1 · the story: seven pictures; characters speak in bubbles on the picture, the narrator under it
const SCENES = [
  { img: 's1.jpg', alt: 'Ananya leaves the registration room for a short break.', lines: ['s1.narr'] },
  { img: 's2.jpg', alt: 'Ananya asks a staff member in the corridor where the canteen is.', lines: ['s2.ananya', 's2.staff'] },
  { img: 's3.jpg', alt: 'Ananya walks along the corridor, reading the signs.', lines: ['s3.narr'] },
  { img: 's4.jpg', alt: 'Ananya looks for the staff room sign.', lines: ['s4.narr'] },
  { img: 's5.jpg', alt: 'Ananya stops at the door under the Store Room board.', lines: ['s5.ananya'] },
  { img: 's6.jpg', alt: 'Ananya opens the door and finds a room with stacked chairs.', lines: ['s6.ananya', 's6.narr'] },
  { img: 's7.webp', alt: 'Two doors side by side with name boards that look alike: Staff Room and Store Room.', lines: [], hold: 3000 }
];
// where each speech bubble sits on its picture: left / top / width (% of the picture), tail position along the bubble (%)
const BUBBLE = {
  's2.ananya': { l: 2, t: 3, w: 25, tail: 78 }, 's2.staff': { l: 61, t: 3, w: 35, tail: 10 },
  's5.ananya': { l: 24, t: 4, w: 31, tail: 92 }, 's6.ananya': { l: 49, t: 5, w: 28, tail: 8 }
};
const WHO = { ananya: 'Ananya', staff: 'Staff member' };
// Stage 2 · Your turn
const XP = [
  { key: 'room', label: 'Wrong Room', img: 'r1.jpg' },
  { key: 'address', label: 'Wrong Address', img: 'r2.jpg' },
  { key: 'bus', label: 'Wrong Bus', img: 'r3.jpg' },
  { key: 'never', label: 'Never Happened to Me', img: 'r4.jpg' }
];
// Stage 3 · the reading card: the passage is five paragraphs of line IDs (one clip per sentence)
const PASSAGE = [[1, 2, 3, 4], [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5], [1, 2, 3, 4]].map((ss, p) => ss.map(s => `r.p${p + 1}.${s}`));
const GLOSS_WORDS = ['sign', 'symbol', 'signal', 'traffic', 'giveway', 'uturn', 'zebra', 'reception', 'handwritten'];
// Stage 4 · the ten signs
const SIGNS = [
  ['exit', 'Exit'], ['entry', 'Entry'], ['noentry', 'No Entry'], ['wetfloor', 'Wet Floor'], ['reception', 'Reception'],
  ['silence', 'Silence'], ['noparking', 'No Parking'], ['firstaid', 'First Aid'], ['fireexit', 'Fire Exit'], ['queue', 'Queue Here']
];
const meaning = k => { const t = L('sign.' + k); return t.slice(t.indexOf('. ') + 2); };

// the passage, sentence by sentence; each sentence follows its clip (the word being read lights up)
const passageHTML = (glow = -1, after = '') => `<article class="reading">
    <div class="read-top"><h3>${LV('r.title')}</h3><button type="button" class="listen-btn" data-listen>${ICON_SPEAKER}<span>Listen</span></button></div>
    <div class="passage">${PASSAGE.map((ss, p) => `<p data-p="${p}" class="${p === glow ? 'paraglow' : ''}">${ss.map(LV).join(' ')}</p>`).join('')}${after}</div>
  </article>`;
const ICON_SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const ICON_MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const ICON_STOP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>';
// Listen: the whole passage is read, sentence after sentence (tap again to stop)
document.addEventListener('click', e => {
  const b = e.target.closest('[data-listen]'); if (!b) return;
  e.stopPropagation();
  if (b.classList.contains('on')) { Voice.stop(); b.classList.remove('on'); $('span', b).textContent = 'Listen'; return; }
  Sfx.play('tap'); Voice.play(['r.title', ...PASSAGE.flat()], false);
  b.classList.add('on'); $('span', b).textContent = 'Stop';
  const t = setInterval(() => { if (!b.isConnected || !voiceBusy()) { setTimeout(() => { if (b.isConnected && !voiceBusy()) { b.classList.remove('on'); $('span', b).textContent = 'Listen'; clearInterval(t); } }, 700); } }, 600);
});
// the paragraph that holds an answer glows (the hint for a reading question)
function glowPara(p) {
  const el = $(`.passage p[data-p="${p}"]`, $('#stBody')); if (!el) return;
  $$('.passage p.paraglow').forEach(x => x.classList.remove('paraglow'));
  el.classList.add('paraglow'); pulse(el); el.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
// after the voice has finished (and while the stage is still open and not paused), run fn
function afterVoice(live, fn, gap = 350) {
  let quiet = 0;
  const tick = () => {
    if (!live()) return;
    if (!$('#modal').hidden || voiceBusy()) quiet = 0; else quiet++;
    if (quiet * 150 >= gap) fn(); else setTimeout(tick, 150);
  };
  setTimeout(tick, 400);
}
// a picture screen (the story's end, the bridges): the picture, her words under it and what comes next; on by itself after
function pictureScreen(S, { img, alt, line, next, contain = false, live, then, mine = '' }) {
  const capHTML = `${mine}<p class="scene-cap">${LV(line)}</p>`;
  S.body.innerHTML = contain
    ? `<div class="scene-wrap s5 still"><div class="photo contain"><img class="bg" src="${IMG}${img}" alt="${esc(alt)}"></div>${capHTML}</div>`
    : `<div class="scene-wrap s5 still full"><div class="photo"><img class="bg" src="${IMG}${img}" alt="${esc(alt)}">${capHTML}</div></div>`;
  const wrap = S.body.firstElementChild;   // this screen only: a restart or a jump replaces it
  Instr.clear(); Voice.play(line);
  afterVoice(() => live() && wrap.isConnected, then, 1200);
}
// a short, quiet line at the top of the answer area: how to answer (tap, type, drag)
const actHint = html => `<p class="act-hint">${html}</p>`;
const qn = (n, of, html) => `<span class="qn">${n} of ${of}</span> ${html}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------- stages ---------------- */
// the part of the stage now on screen (the numbers of JUMP_PARTS): the previous / next buttons step from it
const at = k => { App.part = k; if (window.S5Nav) S5Nav.sync(); };

const STAGES = [
  {
    name: 'Meet the Scenario', kind: 'Watch', color: '#E8B37F', chips: ['Story', 'Signs'], stats: [['7', 'scenes'], ['8 min', 'time limit']], time: '8 min', icon: '../icons/st6-door.webp',
    blurb: 'Ananya is looking for the canteen. Watch what happens when she reads a sign too quickly.',
    run(S) {
      Clock.start(480, () => timeUp('tu.stage'));
      const live = tok => () => App.cur === 0 && App.S === S && film.tok === tok;   // this run of the stage, this playing of the film
      if (S.part === 2) return end();
      film();

      /* the story: one picture after another, the lines in order */
      async function film() { at(1);
        const tok = film.tok = (film.tok || 0) + 1, ok = live(tok);
        Replay.set(film); Hint.off(); Instr.clear(); FB.hide(); Voice.stop();
        S.body.innerHTML = `<div class="scene-wrap s5 story"><div class="photo">
            ${SCENES.map((sc, i) => `<img class="bg${i ? '' : ' on'}" src="${IMG}${sc.img}" alt="${i ? '' : esc(sc.alt)}" data-i="${i}">`).join('')}
            <div class="says" aria-live="polite"></div>
            <p class="scene-cap story-cap" aria-live="polite"></p></div></div>`;
        const imgs = $$('.photo .bg', S.body), says = $('.says', S.body), cap = $('.story-cap', S.body);
        for (let i = 0; i < SCENES.length; i++) {
          const sc = SCENES[i];
          dots(SCENES.length, i);
          imgs.forEach((im, k) => { im.classList.toggle('on', k === i); im.alt = k === i ? sc.alt : ''; });
          says.innerHTML = ''; cap.innerHTML = '';
          if (i) Sfx.play('whoosh');
          await sleep(i ? 700 : 400); if (!ok()) return;
          for (const id of sc.lines) {
            const who = id.split('.')[1];
            if (WHO[who]) {   // a character: a speech bubble on the picture (the earlier one stays, quieter)
              $$('.say-bub', says).forEach(b => b.classList.add('past'));
              const p = BUBBLE[id];
              says.insertAdjacentHTML('beforeend', `<div class="say-bub" style="left:${p.l}%;top:${p.t}%;width:${p.w}%;--tail:${p.tail}%"><b>${WHO[who]}</b>${LV(id)}</div>`);
              Sfx.play('bubble');
            } else cap.innerHTML = LV(id);   // the narrator: her words under the picture
            Voice.play(id);
            await new Promise(r => afterVoice(ok, r, 450)); if (!ok()) return;
          }
          if (sc.hold) { await sleep(sc.hold); if (!ok()) return; }
        }
        end();
      }
      /* the end of the story */
      function end() { at(2);
        film.tok = (film.tok || 0) + 1;
        Replay.ready(film); Hint.off(); dots(SCENES.length, SCENES.length); Sfx.play('complete');
        pictureScreen(S, { img: 's6.jpg', alt: 'Ananya at the door of the wrong room.', line: 'story.end', next: 'Your Turn', live: () => App.cur === 0 && App.S === S, then: () => S.done() });
      }
    }
  },
  {
    name: 'Your Turn', kind: 'Reflect', color: '#F4A483', chips: ['Speaking', 'Writing'], stats: [['2', 'questions'], ['8 min', 'time limit']], time: '8 min', icon: '../icons/st6-memo.webp',
    blurb: 'Have you ever gone to the wrong place by mistake? Think about what caused it.',
    run(S) {
      Clock.start(480, () => timeUp('tu.stage'));
      const live = () => App.cur === 1 && App.S === S;
      let pick = null, note = '', audio = '';
      const rec = { mr: null, stream: null, chunks: [], t: 0 };   // the voice recorder (set up first: a jump can open Question 2 straight away)
      if (S.part === 3) return bridge();
      if (S.part === 2) { pick = XP[0]; return q2(); }
      q1();

      /* Question 1: pick the picture closest to what happened to you (no wrong answer) */
      function q1() { at(1);
        Replay.set(q1); dots(2, 0);
        Instr.set(qn(1, 2, LV('t1.q')));
        S.body.innerHTML = lay(
          `<figure class="pic-card"><img src="${IMG}s6.jpg" alt="Ananya opens the wrong door and finds a room with stacked chairs."><figcaption>Ananya reached the wrong room.</figcaption></figure>`,
          `${actHint('Tap to select an option.')}<div class="choice pics"><div class="opts">${XP.map(x => `<button type="button" class="opt pic" data-k="${x.key}"><img src="${IMG}${x.img}" alt=""><b>${esc(x.label)}</b></button>`).join('')}</div></div>`, 'w55');
        Hint.set('thinking', 't1.hint', () => sweep($('#layR')), true);
        Voice.play('t1.q');
        attention($('#layR'));
        $$('.opt.pic', S.body).forEach(b => b.onclick = () => {
          if (pick) return;
          pick = XP.find(x => x.key === b.dataset.k);
          b.classList.add('right'); $$('.opt.pic', S.body).forEach(x => { x.disabled = true; });
          FB.show('good', 't1.fb', { next: q2 });
        });
      }
      /* Question 2: what happened, and what caused the confusion (typed or recorded; not marked)
         One wide picture with the answer bar on it: type in the bar, or tap the big mic and talk. While recording,
         the words appear in the bar (Chrome's speech-to-text), a timer runs and the mic turns into a moving wave. */
      function q2(again = false) { at(2);   // again: back from a recording (the question is not read out again)
        Replay.set(q2); dots(2, 1);
        Instr.set(qn(2, 2, LV('t2.q')));
        const x = pick || XP[0];
        S.body.innerHTML = `<div class="q2-scene">
          <figure class="q2-pic"><img src="${IMG}${x.img}" alt="${esc(x.label)}">
            <div class="ans-bar" id="ansBar">
              <input id="note" type="text" maxlength="400" autocomplete="off" placeholder="Type, or tap the mic to talk…" aria-label="What happened" value="${esc(note)}">
              <span class="ans-time" id="micTime" aria-live="off">00:00</span>
              <button type="button" class="ans-mic" id="micBtn" aria-pressed="false" aria-label="${audio ? 'Record again' : 'Record your answer'}" title="${audio ? 'Record again' : 'Record your answer'}">
                <span class="mic-ico">${ICON_MIC}</span><span class="mic-wave" aria-hidden="true">${'<i></i>'.repeat(9)}</span></button>
            </div>
          </figure>
          <div class="row-btns"><p class="q2-chose">You chose: <b>${esc(x.label)}</b></p><small class="opt-note">Optional</small>${audio ? `<audio controls src="${audio}"></audio>` : ''}<button type="button" class="btn ghost" id="skipBtn">Skip</button><button type="button" class="btn primary" id="doneBtn"${note.trim() || audio ? '' : ' disabled'}>Done</button></div>
        </div>`;
        Hint.set('writing', 't2.hint', () => { const t = $('#note'); if (t) { t.focus(); pulse($('#ansBar')); } }, true);
        if (!again) Voice.play('t2.q');
        const ta = $('#note'); ta.oninput = () => { note = ta.value; $('#doneBtn').disabled = !note.trim() && !audio; };   // Done waits for an answer (typed or recorded)
        ta.onkeydown = e => { if (e.key === 'Enter' && note.trim()) $('#doneBtn').click(); };
        $('#micBtn').onclick = () => record();
        $('#skipBtn').onclick = () => { Sfx.play('tap'); bridge(); };
        $('#doneBtn').onclick = () => { if (!note.trim() && !audio) return; Sfx.play('tap'); $('#doneBtn').disabled = true; FB.show('good', 't2.fb', { next: bridge }); };
      }
      // a simple voice recorder (kept only on this screen; nothing is saved) with live speech-to-text where the browser has it
      // tap the mic: it turns into a moving sound wave, a timer runs and the words appear in the bar; tap again to stop
      async function record() {
        if (rec.mr && rec.mr.state === 'recording') { rec.mr.stop(); return; }
        Voice.stop();
        try {
          rec.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          rec.chunks = []; rec.mr = new MediaRecorder(rec.stream);
          const ta = $('#note'), bar = $('#ansBar'), btn = $('#micBtn'), tm = $('#micTime'), t0 = Date.now();
          const before = note.trim(); let heard = '', interim = '';
          const show = () => { const t = [before, heard, interim].filter(Boolean).join(' '); ta.value = t; ta.scrollLeft = ta.scrollWidth; };
          // speech-to-text (Chrome, Edge): the words show while the learner talks; the recording is kept as well
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          rec.sr = null;
          if (SR) {
            try {
              const sr = new SR(); sr.lang = 'en-IN'; sr.continuous = true; sr.interimResults = true;
              sr.onresult = e => { interim = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) heard = (heard + ' ' + r[0].transcript).trim(); else interim += r[0].transcript; } show(); };
              sr.onerror = () => {};
              sr.onend = () => { if (rec.mr && rec.mr.state === 'recording') try { sr.start(); } catch (e) { /* already on */ } };   // Chrome stops after a pause: keep listening
              sr.start(); rec.sr = sr;
            } catch (e) { rec.sr = null; }
          }
          rec.mr.ondataavailable = e => e.data.size && rec.chunks.push(e.data);
          rec.mr.onstop = () => {
            clearInterval(rec.t); rec.stream.getTracks().forEach(t => t.stop()); Sfx.play('drop');
            if (rec.sr) { const sr = rec.sr; rec.sr = null; sr.onend = null; try { sr.stop(); } catch (e) { /* none */ } }
            note = [before, heard, interim].filter(Boolean).join(' ').slice(0, 400);
            audio = URL.createObjectURL(new Blob(rec.chunks, { type: rec.mr.mimeType || 'audio/webm' }));
            if (live()) q2(true);
          };
          rec.mr.start(); Sfx.play('pickup');
          bar.classList.add('on'); ta.readOnly = true; ta.placeholder = rec.sr ? 'Listening…' : 'Recording…';
          btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-label', 'Stop recording'); btn.title = 'Stop recording';
          const tick = () => {
            if (!bar.isConnected) { clearInterval(rec.t); if (rec.mr.state === 'recording') rec.mr.stop(); return; }   // left the screen: stop
            const sec = Math.floor((Date.now() - t0) / 1000);
            tm.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
          };
          tick(); rec.t = setInterval(tick, 250);
        } catch (e) { FB.show('info', 'The microphone is not available here. You can type your answer instead.', { sfx: false }); }
      }
      /* on to the reading card */
      function bridge() { at(3);
        Replay.ready(() => S.restart()); Hint.off(); dots(2, 2); Instr.clear();
        const said = note.trim();
        const mine = said ? `<p class="you-said"><small>You wrote</small><span>“${esc(said)}”</span></p>`
          : audio ? `<p class="you-said"><small>Your answer</small><audio controls src="${audio}"></audio></p>` : '';
        pictureScreen(S, { img: 's7.webp', alt: 'Two doors side by side with name boards that look alike: Staff Room and Store Room.', line: 't.bridge', next: 'Reading Card', live, then: () => S.done(), mine });
      }
    }
  },
  {
    name: 'Reading Card', kind: 'Read', color: '#6FC3A0', chips: ['Reading', 'Glossary'], stats: [['3', 'questions'], ['12 min', 'time limit']], time: '12 min', icon: '../icons/st6-scan.webp',
    blurb: 'Read “What Signs Tell Us”, then answer three questions about it.',
    run(S) {
      Clock.start(720, () => timeUp('tu.stage'));
      const live = () => App.cur === 2 && App.S === S;
      // the three questions (the paragraph each one is about, and Swiftee's mood on its Hint)
      const Q = [
        { id: 'r.q1', para: 1, mood: 'reading', opts: [['A symbol', true], ['A long paragraph'], ['A story']] },
        { id: 'r.q2', para: 2, mood: 'curious', two: [['reception', 'Reception', true], ['exit', 'Exit', true], ['uturn', 'U-turn'], ['zebra', 'Zebra Crossing']] },
        { id: 'r.q3', para: 3, mood: 'thinking', img: 's7.webp', opts: [['They may look alike.', true], ['They always have long sentences.'], ['They are always written clearly.']] }
      ];
      if (S.part >= 2 && S.part <= 4) return q(S.part - 2);
      if (S.part === 5) return bridge();
      card();

      /* the passage, with its glossary words */
      function card() { at(1);
        Replay.set(card); dots(0);
        Instr.set(LV('r.card'));
        // one wide card: the passage, then the glossary, then the button, all in one scroll (the button is reached by reading down to it)
        const glossary = `<section class="gloss-in"><h3 class="side-h">Glossary</h3><ul class="gloss">${GLOSS_WORDS.map(k => { const t = L('g.' + k), cut = t.indexOf('. '); return `<li><button type="button" class="gl" data-gl="${k}">${ICON_SPEAKER}</button><span><b>${esc(GLOSS[k])}</b> ${esc(t.slice(cut + 2))}</span></li>`; }).join('')}</ul></section>
          <div class="read-done"><button type="button" class="btn primary" id="readDone">I've finished reading</button></div>`;
        S.body.innerHTML = `<div class="lay read-lay read-full"><section class="box lay-l" id="layL">${passageHTML(-1, glossary)}</section></div>`;
        Hint.set('reading', 'r.card.hint', () => $$('.passage .tw', S.body).forEach(pulse), true);
        Voice.play('r.card');
        $$('[data-gl]', S.body).forEach(b => b.onclick = () => { Sfx.play('bubble'); Voice.play('g.' + b.dataset.gl, false); });
        $('#readDone').onclick = () => { Sfx.play('tap'); q(0); };
      }
      /* the three questions: the passage stays on the left */
      function q(n) { at(2 + n);
        const x = Q[n], next = () => (n < Q.length - 1 ? q(n + 1) : bridge());
        Replay.set(() => q(n)); dots(3, n);
        Instr.set(qn(n + 1, 3, LV(x.id)));
        S.body.innerHTML = lay(`${x.img ? `<img class="q-pic" src="${IMG}${x.img}" alt="Two doors side by side with name boards that look alike: Staff Room and Store Room.">` : ''}${passageHTML()}`, '', 'w60 read-lay');
        $('#layL').classList.add('passage-box');
        const task = $('#layR');
        Hint.set(x.mood, x.id + '.wrong', () => glowPara(x.para));
        if (x.opts) {
          choice(task, {
            q: null, keep: true,
            options: x.opts.map(([t, ok]) => ({ t, ok: !!ok, w: x.id + '.wrong' })),
            right: x.id + '.right', reveal: x.id + '.reveal',
            hint: () => glowPara(x.para),
            onDone: next
          });
        } else twoPick(task, x, next);
        task.insertAdjacentHTML('afterbegin', actHint(x.opts ? 'Tap to select an option.' : 'Tap to select two options.'));
        Voice.play(x.id);
        attention(task);
      }
      // "select two": tap two signs, then Check; the same hint rule as every question
      function twoPick(host, x, next) {
        let sel = [], tries = 0, over = false;
        host.innerHTML = `<div class="sign-pick">${x.two.map(([k, name], i) => `<button type="button" class="opt scard" data-i="${i}" aria-pressed="false">${signSVG(k, name)}<b>${esc(name)}</b></button>`).join('')}</div>
          <div class="row-btns"><span class="sel-n" id="selN">0 of 2 selected</span><button type="button" class="btn primary" id="checkBtn" disabled>Check</button></div>`;
        const cards = $$('.scard', host), btn = $('#checkBtn', host);
        const sync = () => { cards.forEach((c, i) => { c.classList.toggle('on', sel.includes(i)); c.setAttribute('aria-pressed', String(sel.includes(i))); }); $('#selN', host).textContent = `${sel.length} of 2 selected`; btn.disabled = sel.length !== 2; };
        cards.forEach((c, i) => c.onclick = () => {
          if (over || c.disabled) return;
          Sfx.play('tap');
          sel = sel.includes(i) ? sel.filter(v => v !== i) : sel.concat(i).slice(-2);
          sync();
        });
        btn.onclick = () => {
          if (over) return;
          const ok = sel.every(i => x.two[i][2]);
          if (ok) { over = true; cards.forEach((c, i) => { c.disabled = true; c.classList.toggle('right', !!x.two[i][2]); }); btn.closest('.row-btns').remove(); FB.show('good', x.id + '.right', { next }); return; }
          tries++; Hint.unlock();
          sel.filter(i => !x.two[i][2]).forEach(i => { cards[i].classList.add('wrong'); wobble(cards[i]); });
          if (tries >= 2) {
            over = true; cards.forEach((c, i) => { c.disabled = true; c.classList.remove('on', 'wrong'); if (x.two[i][2]) c.classList.add('reveal'); });
            btn.closest('.row-btns').remove();
            FB.show('reveal', x.id + '.reveal', { next });
          } else {
            FB.show('fix', x.id + '.wrong'); glowPara(x.para);
            setTimeout(() => { sel = sel.filter(i => x.two[i][2]); cards.forEach(c => c.classList.remove('wrong')); sync(); }, 900);
          }
        };
      }
      /* on to the sign gallery */
      function bridge() { at(5);
        Replay.ready(() => S.restart()); Hint.off(); dots(3, 3); Instr.clear();
        pictureScreen(S, { img: 'signs.webp', alt: 'Common signs: Stop, Give Way, U-turn, Exit, No Entry, Wet Floor, Reception and Silence.', line: 'r.bridge', next: 'Sign Gallery', contain: true, live, then: () => S.done() });
      }
    }
  },
  {
    name: 'Sign Gallery', kind: 'Explore', color: '#7FA9E8', chips: ['Signs', 'Matching'], stats: [['10', 'signs'], ['12 min', 'time limit']], time: '12 min', icon: '../icons/st6-plan.webp',
    blurb: 'Learn ten everyday signs, then match each sign with its name.',
    run(S) {
      Clock.start(720, () => timeUp('tu.stage'));
      const live = () => App.cur === 3 && App.S === S;
      if (S.part === 2) return match();
      if (S.part === 3) return bridge();
      gallery();

      /* tap each sign: it turns over to show its name and meaning */
      function gallery() { at(1);
        const seen = new Set();
        Replay.set(gallery); dots(0);
        Instr.set(LV('sg.intro'));
        S.body.innerHTML = `<div class="lay one"><section class="box signs-box">${actHint('Tap a sign to turn it over.')}<div class="flip-grid">${SIGNS.map(([k, name]) => `
            <button type="button" class="flip" data-k="${k}" aria-pressed="false" aria-label="${esc(name)} sign. Tap to see what it means.">
              <span class="face front">${signSVG(k, name)}</span>
              <span class="face back"><span class="back-sign" aria-hidden="true">${signSVG(k)}</span><b>${esc(name)}</b><small>${esc(meaning(k))}</small></span>
            </button>`).join('')}</div><p class="seen-n" id="seenN">0 of ${SIGNS.length} seen</p></section></div>`;
        Hint.set('learning', 'sg.intro.hint', () => $$('.flip:not(.seen)', S.body).slice(0, 3).forEach(pulse), true);
        Voice.play('sg.intro');
        $$('.flip', S.body).forEach(b => b.onclick = () => {
          const on = !b.classList.contains('turned');
          b.classList.toggle('turned', on); b.setAttribute('aria-pressed', String(on));
          Sfx.play('pop');
          if (!on) return;
          b.classList.add('seen'); seen.add(b.dataset.k);
          $('#seenN').textContent = `${seen.size} of ${SIGNS.length} seen`;
          Voice.play('sign.' + b.dataset.k, false);
          if (seen.size === SIGNS.length) { const grid = $('.flip-grid', S.body); afterVoice(() => live() && grid.isConnected, match, 900); }
        });
      }
      /* match each name with its sign: drag a name onto a sign, or tap a name and then the sign */
      function match() { at(2);
        const done = new Set(), wrongs = {};
        let held = null;
        Replay.set(match); dots(0); Hint.off();
        Instr.set(LV('sg.match'));
        S.body.innerHTML = `<div class="lay one match-lay"><section class="box signs-box">${actHint(LV('sg.match.help'))}
            <div class="sg-targets">${SIGNS.map(([k]) => `<div class="sg-target" data-k="${k}">${signSVG(k, 'Sign')}<span class="slot"></span></div>`).join('')}</div>
            <div class="bank"><span class="bank-tab">Answer Bank</span><div class="tiles">${shuffle(SIGNS).map(([k, name]) => `<button type="button" class="tile" data-k="${k}">${esc(name)}</button>`).join('')}</div></div>
            <p class="seen-n" id="matchN">Matched 0 of ${SIGNS.length}</p></section></div>`;
        Voice.play(['sg.match', 'sg.match.help']);
        const place = (k, how) => {
          const t = $(`.sg-target[data-k="${k}"]`, S.body), tile = $(`.tile[data-k="${k}"]`, S.body);
          done.add(k); t.classList.add('ok'); t.classList.remove('hintglow');
          $('.slot', t).textContent = SIGNS.find(s => s[0] === k)[1];
          if (tile) tile.remove();
          pulse(t);
          $('#matchN').textContent = `Matched ${done.size} of ${SIGNS.length}`;
          if (done.size === SIGNS.length) { $('.bank', S.body).remove(); Hint.off(); FB.show(how === 'reveal' ? 'reveal' : 'good', how === 'reveal' ? ['sign.' + k, 'sg.done'] : 'sg.done', { next: bridge }); return true; }
          return false;
        };
        const tryIt = (k, target) => {
          held = null; $$('.tile.sel', S.body).forEach(x => x.classList.remove('sel'));
          if (!target || target.classList.contains('ok')) return;
          if (target.dataset.k === k) { if (!place(k, 'good')) { FB.show('good', 'sg.right'); hideSoon(); } return; }
          wobble(target); wrongs[k] = (wrongs[k] || 0) + 1;
          if (wrongs[k] >= 2) {   // second wrong try with this name: here is its sign
            if (!place(k, 'reveal')) { FB.show('reveal', 'sign.' + k); hideSoon(2600); }
            return;
          }
          Hint.set('thinking', 'sg.hint', () => { const t = $(`.sg-target[data-k="${k}"]`, S.body); if (t) { t.classList.add('hintglow'); pulse(t); Voice.play('sign.' + k, false); } });
          Hint.unlock();
          FB.show('fix', 'sg.wrong'); hideSoon(2600);
        };
        let hideT = 0;
        const hideSoon = (ms = 1500) => { clearTimeout(hideT); hideT = setTimeout(() => { if (live() && !$('#fb').hidden && done.size < SIGNS.length) FB.hide(); }, ms); };
        $$('.tile', S.body).forEach(tile => dragify(tile, {
          tap: () => { const on = held !== tile.dataset.k; $$('.tile.sel', S.body).forEach(x => x.classList.remove('sel')); held = on ? tile.dataset.k : null; tile.classList.toggle('sel', on); Sfx.play('tap'); },
          drop: (x, y) => { const el = document.elementFromPoint(x, y); const t = el && el.closest('.sg-target'); if (t) tryIt(tile.dataset.k, t); else Sfx.play('drop'); }
        }));
        $$('.sg-target', S.body).forEach(t => t.onclick = () => { if (held) tryIt(held, t); });
      }
      /* on to the grammar: the directions Ananya was given */
      function bridge() { at(3);
        Replay.ready(() => S.restart()); Hint.off(); Instr.clear(); dots(0);
        pictureScreen(S, { img: 'map-clear.webp', alt: 'A map: the Canteen is next to the Library and opposite the Staff Room.', line: 'sg.bridge', next: 'Words for Places', contain: true, live, then: () => S.done() });
      }
    }
  }
];

/* ---------------- the opening of every stage ----------------
   The narrator stands on the left and speaks; the stage's picture sits on the right with her words under it.
   When she finishes, she steps away and the picture zooms to full width; then the questions come. */
const INTROS = [
  { img: 's1.jpg', alt: 'Ananya leaves the registration room for a short break.', line: 'intro.story' },
  { img: 's6.jpg', alt: 'Ananya at the door of the wrong room.', line: 'intro.turn' },
  { img: 'signs.webp', alt: 'Common signs: Stop, Give Way, U-turn, Exit, No Entry, Wet Floor, Reception and Silence.', line: 'intro.read', contain: true },
  { img: 's3.jpg', alt: 'Signs in the college corridor.', line: 'intro.signs' }
];
/* narrator-v3.webm, one digit per frame (24 fps): 1 = her mouth is closed in that frame (measured from the video) */
const NARR_MOUTH = '111111111111111111111111100000000000001110000001000000000000000000011000000001111111110000001111000000000000000000000000000000000000000000000000000110000000000011111111111000011100000000000000';
function introScene(S, I, i, then) {
  S.body.innerHTML = `<div class="scene-wrap nar-on intro"><div class="scene-frame">
      <div class="nar-card${I.swiftee ? ' sw-card' : ''}" aria-hidden="true">${I.swiftee ? '<span class="intro-sw"></span>' : '<div class="narr-host"></div>'}</div>
      <div class="photo${I.contain ? ' contain' : ''}"><img class="bg" src="${IMG}${I.img}" alt="${esc(I.alt)}"></div>
      <p class="intro-say">${LV(I.line)}</p>
    </div></div>`;
  Instr.clear(); Hint.off(); dots(0);
  const live = () => App.cur === i && $('#stBody .scene-wrap.intro');
  // she stands on the bottom edge of the screen, big: her card runs from the top of the picture down to the bottom of the stage
  const pin = () => {
    const w = $('#stBody .scene-wrap.intro'), f = w && $('.scene-frame', w), c = w && $('.nar-card', w), sv = $('#stageView');
    if (!c || !w.classList.contains('nar-on')) return;
    // fixed to the screen, so it never makes the stage look too tall (no shrinking)
    const fr = f.getBoundingClientRect(), svr = sv.getBoundingClientRect();
    if (I.swiftee) return;   // Swiftee (6.1) is placed by CSS: bottom-left of the frame
    if (matchMedia('(max-width: 700px)').matches) {   // phones: she stands under her words, centred (CSS places her card)
      ['position', 'left', 'width', 'top', 'bottom', 'height'].forEach(p => c.style.removeProperty(p));
      const host = $('.narr-host', c);
      if (host) Object.entries({ position: 'absolute', width: '206px', height: '180px', left: '50%', right: 'auto', bottom: '0px', top: 'auto', translate: '-50% 0', 'aspect-ratio': 'auto' })
        .forEach(([p, v]) => host.style.setProperty(p, v, 'important'));
      return;
    }
    Object.assign(c.style, { position: 'fixed', left: `${fr.left - fr.width * .15}px`, width: `${fr.width * .44}px`, top: `${fr.top - fr.height * .02}px`, bottom: `${innerHeight - svr.bottom}px`, height: 'auto' });
    // the wide narrator video (her hands reach out to the side): size it so her body stays on screen at the left
    // and her furthest hand stops just before the picture — never over it
    const host = $('.narr-host', c), ph = $('.photo', w);
    if (host && ph && host.querySelector('video')) {
      const cr = c.getBoundingClientRect(), k = (cr.width / (c.offsetWidth || 1)) || 1, pr = ph.getBoundingClientRect();
      const AR = 772 / 672, right = pr.left - 14;              // screen px
      let W = Math.min((right - Math.max(12, svr.left + 8)) / .74, AR * cr.height * .86);
      W = Math.max(200, W);
      Object.entries({ position: 'absolute', width: `${W / k}px`, height: `${W / AR / k}px`, left: `${(right - W - cr.left) / k}px`, right: 'auto', bottom: '0px', top: 'auto', translate: 'none', 'aspect-ratio': 'auto' })
        .forEach(([p, v]) => host.style.setProperty(p, v, 'important'));
    }
  };
  requestAnimationFrame(pin); setTimeout(pin, 300); addEventListener('resize', pin);
  const swEl = I.swiftee && $('#stBody .intro-sw');
  if (swEl && typeof Swiftee !== 'undefined') { Swiftee.mount(swEl, 'flapping'); setTimeout(() => { if (live() && !swEl.closest('.grow')) Swiftee.mount(swEl, 'waving', 'talking'); }, 1100); }   // she flies in from the left, waves, then talks
  const nr = !I.swiftee && window.VNarr ? new VNarr($('#stBody .narr-host'), { src: 'assets/vid/narrator-v3.webm', idle: 0, mouth: NARR_MOUTH }) : null;
  Voice.play(I.line);
  if (nr) { const at = (ms, g, len) => setTimeout(() => { if (live() && $('#stBody .scene-wrap.nar-on')) nr.gesture(g, len); }, ms); at(150, 'wave', 1000); at(1900, 'point', 1700); at(4300, 'palm', 1300); }
  // her words under the picture: one sentence at a time, the next one when she starts saying it
  const say = $('#stBody .intro-say');
  let sents = null;
  const sub = setInterval(() => {
    if (!live()) { clearInterval(sub); return; }
    const ws = $$('.kw8', say); if (!ws.length) return;
    if (!sents) { let k = 0; sents = ws.map(w => { const s = k; if (/[.?!]['’”]?$/.test(w.textContent)) k++; return s; }); say.classList.add('one-line'); }
    const on = ws.findIndex(w => w.classList.contains('speaking'));
    const cur = on < 0 ? (say.dataset.s ? +say.dataset.s : 0) : sents[on];
    say.dataset.s = cur;
    ws.forEach((w, i) => w.classList.toggle('off', sents[i] !== cur));
  }, 80);
  let gone = false;
  const grow = fast => {
    if (gone || !live()) return; gone = true;
    if (swEl && typeof Swiftee !== 'undefined') Swiftee.mount(swEl, 'happy');
    const w = $('#stBody .scene-wrap.intro'); w.classList.add('grow'); w.classList.remove('nar-on');   // the picture zooms to full width
    setTimeout(() => { if (live()) { Sfx.play('zoom'); then(); } }, fast ? 700 : 1900);
  };
  whenQuiet(() => grow(), 300);
}

/* ---------------- drag (pointer events, works with touch) ---------------- */
function dragify(el, { tap, drop }) {
  let sx = 0, sy = 0, moved = false, on = false, k = 1;   // k: the zoom the card is drawn at (Fit / big screens), so it stays under the finger
  el.addEventListener('pointerdown', e => {
    if (el.classList.contains('placed') || e.button > 0) return;
    on = true; moved = false; sx = e.clientX; sy = e.clientY; el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (!on) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) > 6) { moved = true; el.classList.add('dragging'); Sfx.play('pickup'); }
    if (moved) { el.style.transform = `translate(${dx / k}px, ${dy / k}px) rotate(${Math.max(-6, Math.min(6, dx / 40))}deg)`; $$('.bin, .sg-target:not(.ok)').forEach(b => { const r = b.getBoundingClientRect(); b.classList.toggle('over', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom); }); }
  });
  const end = e => {
    if (!on) return; on = false;
    $$('.bin, .sg-target').forEach(b => b.classList.remove('over'));
    el.classList.remove('dragging'); el.style.transform = '';
    if (!moved) { tap(); return; }
    el.style.pointerEvents = 'none';
    drop(e.clientX, e.clientY);
    el.style.pointerEvents = '';
  };
  el.addEventListener('pointerup', end);
  const reset = () => { if (!on) return; on = false; $$('.bin, .sg-target').forEach(b => b.classList.remove('over')); el.classList.remove('dragging'); el.style.transform = ''; };
  el.addEventListener('pointercancel', reset);
  el.addEventListener('lostpointercapture', () => setTimeout(reset, 0));   // never left floating
}

/* ---------------- roadmap line (same as the Speech and Text tools) ----------------
   Pick a stage: the line travels to it (a glowing head leads the way) and the dot lights up when it arrives. */
const Roadmap = {
  len: null, full: '', raf: 0,
  draw(instant) {
    const svg = $('#rmLine'), nav = $('#roadmap'); if (!svg || !nav.offsetParent) return;
    if (instant) this.len = null;
    const R = nav.getBoundingClientRect(), T = $('#rmTitle').getBoundingClientRect();
    const zz = parseFloat(getComputedStyle(nav.closest('.home-wrap') || nav).zoom) || 1;   // big screens: the home is zoomed, the drawing is in unzoomed units
    const dots = $$('.rm-dot', nav).map(d => { const r = d.getBoundingClientRect(); return { x: Math.round((r.left + r.width / 2 - R.left) / zz), y: Math.round((r.top + r.height / 2 - R.top) / zz), r: d.offsetWidth / 2 }; });
    if (!dots.length) return;
    const steps = $$('.rm-step', nav);
    let sel = steps.findIndex(li => li.classList.contains('sel')); if (sel < 0) sel = 0;
    const pad = parseFloat(getComputedStyle($('#rmTitle')).paddingLeft) || 0;
    const lx = dots[0].x, x0 = 3, r = 22, g = 5;
    const y0 = Math.round(T.top - R.top + 20), y1 = Math.round(T.bottom - R.top + 24), sx = Math.round(T.left - R.left + pad - 8);
    const bracket = true   // no curve from the title: the line starts at the first stage
      ? `M${lx} ${dots[0].y}`
      : nav.classList.contains('mid')
      ? `M${lx} ${Math.round(T.bottom - R.top + 12)} V${dots[0].y - dots[0].r - g}`   // the line in the middle, from under 'Your 6 stages'
      : `M${sx} ${y0} H${x0 + r} Q${x0} ${y0} ${x0} ${y0 + r} V${y1 - r} Q${x0} ${y1} ${x0 + r} ${y1} H${lx - r} Q${lx} ${y1} ${lx} ${y1 + r} V${dots[0].y - dots[0].r - g}`;
    let full = bracket;
    for (let i = 1; i < dots.length; i++) full += ` V${dots[i].y}`;
    const last = dots[dots.length - 1];
    svg.setAttribute('viewBox', `0 0 ${R.width / zz} ${R.height / zz}`);
    if (!svg.querySelector('.blue')) svg.innerHTML = '<defs><linearGradient id="rmFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dce2"/><stop offset="1" stop-color="#d9dce2" stop-opacity="0"/></linearGradient></defs><path class="grey"/><path class="tail" stroke="url(#rmFade)"/><path class="blue"/><circle class="head" r="6"/>';
    const blue = svg.querySelector('.blue'), head = svg.querySelector('.head');
    svg.querySelector('.grey').setAttribute('d', full);
    svg.querySelector('.tail').setAttribute('d', `M${lx} ${last.y} V${last.y + 70}`);
    blue.setAttribute('d', full);
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    probe.setAttribute('d', bracket + dots.slice(1, sel + 1).map(d => ` V${d.y}`).join('') + (sel === 0 ? ` V${dots[0].y}` : '')); svg.appendChild(probe);
    const total = blue.getTotalLength(), target = probe.getTotalLength(); probe.remove();
    blue.style.strokeDasharray = `${total} ${total}`;
    // Swiftee rides the line instead of a dot: flapping while it travels, blinking when it lands
    let bird = $('.rm-swiftee', nav);
    if (!bird) { bird = document.createElement('div'); bird.className = 'rm-swiftee'; bird.setAttribute('aria-hidden', 'true'); nav.appendChild(bird); }
    const set = len => { blue.style.strokeDashoffset = total - len; const p = blue.getPointAtLength(len); head.setAttribute('cx', p.x); head.setAttribute('cy', p.y); bird.style.transform = `translate(${p.x}px, ${p.y}px)`; };
    const arrive = () => { steps.forEach((li, i) => li.classList.toggle('lit', i === sel)); head.classList.remove('on'); Swiftee.mount(bird, 'blinking'); };
    cancelAnimationFrame(this.raf);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.len === null || this.full !== full || reduced || Math.abs(target - this.len) < 1) { this.len = target; this.full = full; set(target); arrive(); return; }
    const from = this.len, dist = Math.abs(target - from), dur = Math.min(950, Math.max(420, dist * 2.6)), t0 = performance.now();
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    steps.forEach(li => li.classList.remove('lit'));
    head.classList.add('on'); Swiftee.mount(bird, 'flapping');
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur), cur = from + (target - from) * ease(k);
      this.len = cur; set(cur);
      if (k < 1) this.raf = requestAnimationFrame(tick); else arrive();
    };
    this.raf = requestAnimationFrame(tick);
  }
};


/* ---------------- fit: every stage screen fits the window (nothing cut at the bottom) ----------------
   If a screen's content is taller than the space (small window, long text), it is scaled down a little
   (never below 70%) until nothing is clipped. Runs after every screen change and on resize. */
/* Big screens: everything grows with the screen (1280×720 is the design size), up to 1.6×. Sets --uz for the CSS. */
const UZ = {
  get() { const z = Math.min(innerWidth / 1280, innerHeight / 720); return z < 1.08 ? 1 : Math.min(1.6, Math.round(z * 100) / 100); },
  set() { const z = this.get(); document.documentElement.style.setProperty('--uz', z); document.body.classList.toggle('uz', z > 1); }
};
UZ.set(); addEventListener('resize', () => { UZ.set(); try { FB.align(); } catch (e) { /* not ready */ } });
/* One gap everywhere (20px, growing on big screens): from the stage title row (its buttons and title, not the taller
   timer arc) to the instruction panel, from the panel to the content, and from the title row to the content when there
   is no panel. The title row's own height changes with the screen, so its bottom margin is measured, not fixed. */
const Space = {
  GAP: 20,
  fix() {
    const head = $('.stage-head'); if (!head || $('#stageView').hidden) return;
    const uz = UZ.get(), g = this.GAP * uz;
    const vis = Math.max(...['#backBtn', '#stName', '#pauseBtn', '#speakBtn'].map(sel => { const e = $(sel); return e && e.getClientRects().length ? e.getBoundingClientRect().bottom : 0; }));
    if (!vis) return;
    head.style.setProperty('margin-bottom', `${((vis + g - head.getBoundingClientRect().bottom) / uz).toFixed(2)}px`, 'important');
  }
};
const Fit = {
  raf: 0,
  clipped(root) {
    const host = $('#stBody');
    if (host.scrollHeight > host.clientHeight + 2) return true;
    if (root.scrollHeight > root.clientHeight + 2) return true;   // the screen itself runs past the bottom
    // content centred in the stage can also spill out at the top (over the title) — scrollHeight does not see that
    const hr = host.getBoundingClientRect();
    for (const k of host.children) for (const el of [k, ...k.children]) {
      const r = el.getBoundingClientRect();
      if (r.height && (r.top < hr.top - 2 || r.bottom > hr.bottom + 2)) return true;
    }
    for (const el of root.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || el.tagName === 'TEXTAREA' || el.classList.contains('sr-only') || el.closest('.photo, .nar-card, .kw-scene, .passage, .gloss')) continue;   // a picture crops its own contents on purpose; the passage and glossary scroll
      if ((cs.overflowY !== 'visible' || cs.overflowX === 'hidden') && el.scrollHeight > el.clientHeight + 2) return true;
    }
    return false;
  },
  run() {
    const host = $('#stBody'); if (!host || $('#stageView').hidden) return;
    if (matchMedia('(max-width: 700px)').matches) { [...host.children].forEach(k => { k.style.zoom = ''; }); return; }
    Space.fix();
    host.style.setProperty('--bodyH', `${host.clientHeight}px`);
    const kids = [...host.children]; if (!kids.length) return;
    // big screens (full screen on a monitor): start larger, then shrink only if something gets cut
    // (the Segment 5 picture screens size themselves to the screen already, so they start at their own size)
    let z = kids.some(k => k.matches('.scene-wrap.s5')) ? 1 : UZ.get();
    kids.forEach(k => { k.style.zoom = z === 1 ? '' : z; });
    while (this.clipped(host) && z > 0.62) { z = Math.round((z - 0.04) * 100) / 100; kids.forEach(k => { k.style.zoom = z; }); }
  },
  later() { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => requestAnimationFrame(() => this.run())); }
};
new MutationObserver(() => Fit.later()).observe(document.getElementById('stBody'), { childList: true, subtree: true });
addEventListener('resize', () => Fit.later());
document.fonts && document.fonts.ready.then(() => Fit.later());

/* ---------------- app shell ---------------- */
const App = {
  cur: -1,
  // one by one: a stage opens when the one before it is done (?review opens all of them, for checking)
  // LOCK_STAGES = true: a stage opens only when the one before it is done (?review always opens all)
  unlocked(i) { return !LOCK_STAGES || REVIEW || i === 0 || Store.isDone(i - 1); },
  sel: null,
  renderPath() {
    const done = STAGES.filter((_, i) => Store.isDone(i)).length;
    $('#topProg em').textContent = `${done} of ${STAGES.length} done`;
    $('#segBars').innerHTML = STAGES.map((_, i) => `<i class="${Store.isDone(i) ? 'on' : ''}"></i>`).join('');
    const nextI = STAGES.findIndex((_, i) => !Store.isDone(i));
    if (this.sel === null) this.sel = nextI < 0 ? 0 : nextI;
    $('#rmSteps').innerHTML = STAGES.map((s, i) => {
      const st = Store.isDone(i) ? 'done' : this.unlocked(i) ? 'open' : 'locked';
      return `<li class="rm-step ${st}" style="--i:${i}"><button type="button" data-pick="${i}">
        <span class="rm-num">${i + 1}</span><span class="rm-dot"></span>
        <span class="rm-txt"><b>${s.name}</b><small>${s.kind} · ${s.time}${i === nextI ? ' · <span class="rm-here">Up next</span>' : st === 'locked' ? ' · Locked' : ''}</small></span>
      </button></li>`;
    }).join('');
    Roadmap.len = null;
    $$('.jump-select').forEach(sel => Jump.fill(sel));   // locked stages can't be jumped to
    this.pick(this.sel, true);
  },
  pick(i, instant) {
    this.sel = i;
    $$('#rmSteps .rm-step').forEach((li, k) => { li.classList.toggle('sel', k === i); li.firstElementChild.setAttribute('aria-pressed', String(k === i)); });
    this.overview(i);
    requestAnimationFrame(() => Roadmap.draw(instant));
  },
  overview(i) {
    const s = STAGES[i], done = Store.isDone(i), open = this.unlocked(i);
    const nextI = STAGES.findIndex((_, k) => !Store.isDone(k));
    const pill = done ? '<span class="ov-pill done">Done</span>' : !open ? '<span class="ov-pill">Locked</span>' : i === nextI ? '<span class="ov-pill next">Up next</span>' : '<span class="ov-pill">New</span>';
    const box = $('#overview');
    box.style.setProperty('--c', s.color);
    box.innerHTML = `<div class="ov-in">
      <div class="ov-main">
        <h3 class="ov-title">${s.name}</h3>
        <div class="ov-body"><p class="ov-short">${s.blurb}</p>
          <div class="ov-chips">${s.chips.map(c => `<span>${c}</span>`).join('')}</div></div>
        <div class="ov-act"><div class="ov-stats">${s.stats.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
        <div class="ov-foot">${open ? `<button class="ov-go" type="button" id="ovGo">${done ? 'Play again' : 'Start'}</button>` : `<p class="ov-lock">${NOTO('lock')}<span>Finish <b>${STAGES[i - 1].name}</b> first.</span></p>`}</div></div>
      </div>
      <div class="ov-art" aria-hidden="true"><i class="ov-ring r1"></i><i class="ov-ring r2"></i><span class="ov-ico"><img src="${IMG}${s.icon}" alt=""></span></div>
    </div>`;
    const go = $('#ovGo'); if (go) go.onclick = () => { Sfx.play('tap'); this.open(i); };
  },
  home() {
    Clock.hide(); Voice.stop(); Cap.hideNow(); FB.hide(); Modal.close(); Instr.clear();
    if (this.sel !== null && Store.isDone(this.sel)) this.sel = null;
    this.cur = -1; $('#stageView').hidden = true; document.body.classList.remove('in-stage'); $('#pathView').hidden = false;
    this.renderPath(); window.scrollTo(0, 0);
  },
  open(i, part = 0) {
    this.sel = i;
    this.cur = i; Voice.stop(); FB.hide(); Modal.close(); Voice.last = [];
    $$('.break').forEach(b => b.remove()); Clock.hide();
    $('#pathView').hidden = true; $('#stageView').hidden = false; document.body.classList.add('in-stage');
    const s = STAGES[i];
    $('#stName').textContent = s.name;
    $('#stIcon').src = IMG + s.icon;
    const body = $('#stBody'); body.innerHTML = ''; body.className = `stage-body s${i + 1}`;
    Replay.set(() => this.open(i)); Hint.off(); Instr.clear();
    this.S = { body, part, restart: () => this.open(i), done: () => this.finish(i) };
    this.part = part; if (window.S5Nav) S5Nav.sync();
    Jump.sync(i, part);
    if (!part && INTROS[i]) introScene(this.S, INTROS[i], i, () => s.run(this.S));
    else s.run(this.S);
    window.scrollTo(0, 0);
  },
  finish(i) {
    Clock.hide(); Store.done(i); FB.hide();
    // Tell the platform only when every stage is done (stages can be played in any order)
    const allDone = STAGES.every((_, k) => Store.isDone(k));
    if (allDone) { try { if (window.SAA && !App.completed) { App.completed = true; SAA.complete(); } } catch (e) { /* not in the player */ } }
    if (i === STAGES.length - 1) { Sfx.play('complete'); this.home(); return; }   // the end card already said what comes next
    Sfx.play('complete');
    Modal.open({
      title: 'Stage done!', text: `${STAGES[i].name} · Next: ${STAGES[i + 1].name}`, swiftee: 'celebrating',
      buttons: []
    });
    const nx = i + 1; setTimeout(() => { if (!$('#modal').hidden && App.cur === i) { Modal.close(); this.open(nx); } }, 2600);
  }
};

/* ---------------- wire up ---------------- */
// the Hint button (Swiftee) lives in the bottom feedback bar, not in the header
{ const hb = $('#hintBtn'), fb = $('#fb'); if (hb && fb) { fb.appendChild(hb); const sw = $('.hint-sw', hb); if (sw) { sw.classList.add('fb-sw'); sw.title = 'Get a hint'; sw.setAttribute('role', 'button'); sw.tabIndex = 0; sw.onclick = () => Hint.show(); sw.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); Hint.show(); } }; fb.appendChild(sw); } } }   // no Hint button: tap Swiftee (left of the message) for the hint
$('#backBtn').onclick = () => App.home();   // (hidden: the top bar has Back)
$('#speakBtn').onclick = () => Voice.replay();
$('#hintBtn').onclick = () => Hint.show();
/* ---------------- Jump to: a native drop-down with every stage and its parts ---------------- */
const JUMP_PARTS = [
  ['Opening scene', 'The story', 'End of the story'],
  ['Opening scene', 'Question 1 · Your experience', 'Question 2 · What happened', 'On to the reading'],
  ['Opening scene', 'The reading passage', 'Question 1 · Road signs', 'Question 2 · Inside a building', 'Question 3 · Signs that look alike', 'On to the sign gallery'],
  ['Opening scene', 'Sign cards', 'Matching game', 'On to place words']
];
const Jump = {
  fill(sel) {
    sel.innerHTML = '<option value="" disabled selected>Jump to…</option>' + STAGES.map((st, i) =>
      `<optgroup label="${i + 1}. ${esc(st.name)}${App.unlocked(i) ? '' : ' (locked)'}" ${App.unlocked(i) ? '' : 'disabled'}>${JUMP_PARTS[i].map((p, k) => `<option value="${i}:${k}">${esc(p)}</option>`).join('')}</optgroup>`).join('');
  },
  sync() { /* the menu is an icon now: nothing to show */ },
  go(v) { if (!v) return; const [i, k] = v.split(':').map(Number); if (!App.unlocked(i)) return; Sfx.play('whoosh'); App.open(i, k); }
};
$$('.jump-select').forEach(sel => { Jump.fill(sel); sel.onchange = () => { const v = sel.value; sel.value = ''; Jump.go(v); }; });   // reset, so any part can be picked again


/* ---------------- screen animations ----------------
   1. Opening a stage (or going back to the roadmap): glass stripes sweep across, the stage name shows through
      them, and the stripes sweep away to show the new screen.
   2. Every new screen inside a stage: its cards, boards and options rise in one after another. */
const Motion = {
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  busy: false,
  // the black screen from the Speech and Text tools: black grows in a circle from where you tapped,
  // the stage's name shows, then the black lifts away upwards
  tapX: innerWidth / 2, tapY: innerHeight / 2,
  async stripes(label, title, swap) {
    if (this.reduce || this.busy) { swap(); return; }
    this.busy = true;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const x = this.tapX, y = this.tapY;
    const el = document.createElement('div');
    el.className = 'sc-cover'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="sc-in"><p class="sc-k">${esc(label)}</p><p class="sc-t">${esc(title)}</p></div>`;
    document.body.appendChild(el);
    const far = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 24;
    const inner = el.firstElementChild; inner.style.opacity = 0;
    Sfx.play('whoosh');
    await el.animate([{ clipPath: `circle(24px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }],
      { duration: 550, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'forwards' }).finished.catch(() => {});
    inner.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    try { swap(); } catch (e) { console.error(e); }
    await wait(1300);
    inner.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-28px)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
    await el.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 650, delay: 60, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' }).finished.catch(() => {});
    el.remove(); this.busy = false;
    if (Voice.pending) { const [ids, keep] = Voice.pending; Voice.pending = null; Voice.play(ids, keep); }   // the held voice starts now
  },
  // the parts of a screen that rise in, in reading order
  BLOCK: '.two-col > div, .center-card .popcard, .scene-wrap:not(.s5) > .photo, .qflow > .q-card, .swipe > *, .plan-wrap > *, .col-task > *, .choice .opts .opt, .steps li, .pw-grid .pw, #checks .choice > .task',
  rise(els) {
    if (this.reduce) return;
    els = [...new Set(els)].filter(e => e.isConnected && e.getClientRects().length).slice(0, 16);
    els.forEach((e, k) => e.animate([{ opacity: 0, scale: '.96', filter: 'blur(4px)' }, { opacity: 1, scale: '1', filter: 'blur(0)' }],
      { duration: 700, delay: 80 + k * 70, easing: 'cubic-bezier(.28,.11,.32,1)', fill: 'backwards' }));
  },
  watch(root, sel) {
    new MutationObserver(ms => {
      const els = [];
      ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.matches(sel)) els.push(n); els.push(...n.querySelectorAll(sel)); }));
      if (els.length) this.rise(els);
    }).observe(root, { childList: true, subtree: true });
  }
};
document.addEventListener('pointerdown', e => { Motion.tapX = e.clientX; Motion.tapY = e.clientY; }, true);
Motion.watch($('#stBody'), Motion.BLOCK);
// story scenes: the picture shows first; the pop-up comes in 1 second after the picture is on screen (after any stage transition)
new MutationObserver(() => {
  const pop = $('#stBody .scene-pop:not(.wait)'); if (!pop) return;
  pop.classList.add('wait');
  const go = () => { if (!pop.isConnected) return; if (Motion.busy) { setTimeout(go, 120); return; } setTimeout(() => pop.isConnected && pop.classList.add('show'), 1000); };
  go();
}).observe($('#stBody'), { childList: true, subtree: true });
// story scenes fill the screen: mark the page while one is showing
new MutationObserver(() => document.body.classList.toggle('scene-full', !!$('#stBody .scene-wrap') && !$('#stageView').hidden)).observe($('#stBody'), { childList: true });
new MutationObserver(() => document.body.classList.toggle('scene-full', !!$('#stBody .scene-wrap') && !$('#stageView').hidden)).observe($('#stageView'), { attributes: true, attributeFilter: ['hidden'] });
Motion.watch($('#overview'), '.ov-title, .ov-body, .ov-stats > div, .ov-foot, .ov-art');
// stage name stripes when a stage opens (not when the same stage restarts) and on the way back to the roadmap
App._open = App.open; App._home = App.home;
App.open = function (i, part = 0) {
  const fresh = this.cur !== i || $('#stageView').hidden;
  if (!fresh) return this._open(i, part);
  Motion.stripes(`Stage ${i + 1} of ${STAGES.length} · ${STAGES[i].kind}`, STAGES[i].name, () => this._open(i, part));
};
App.home = function () {
  if (this.cur < 0) return this._home();
  Clock.hide(); Voice.stop();
  Motion.stripes('Segment 5', 'Reading Signs', () => this._home());
};

/* Pause: stops the timer and the voice until the learner resumes */
const pauseStage = () => {
  if (App.cur < 0 || !$('#modal').hidden) return;
  Clock.pause(); Voice.stop(); Sfx.play('tap');
  Modal.open({ title: 'Paused', text: 'Take a break. The timer is stopped.', pauseIcon: true,
    buttons: [{ label: 'Back to the roadmap', kind: 'ghost', go: () => App.home() }, { label: 'Resume', go: () => { Clock.resume(); Voice.replay(); } }] });
};
$('#pauseBtn').onclick = () => (Replay.mode === 'replay' ? Replay.run() : pauseStage());
document.addEventListener('keydown', e => { if ((e.key === 'p' || e.key === 'P') && !e.target.closest('input, textarea') && Replay.mode === 'pause') pauseStage(); });
document.addEventListener('click', e => {
  const go = e.target.closest('[data-open]'); if (go && !App.unlocked(+go.dataset.open)) return; if (go) { e.stopPropagation(); Sfx.play('tap'); App.open(+go.dataset.open); return; }
  const b = e.target.closest('[data-pick]'); if (!b) return;
  const i = +b.dataset.pick;
  if (!App.unlocked(i)) { const li = b.closest('.rm-step'); if (li) wobble(li); return; }   // locked: play the stages one by one
  if (i === App.sel && e.detail > 1 && App.unlocked(i)) { App.open(i); return; }
  if (i !== App.sel) { Sfx.play('tap'); App.pick(i); if (innerWidth < 900) $('#overview').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});
document.addEventListener('keydown', e => {
  if ($('#pathView').hidden || !$('#modal').hidden || e.target.closest('input, textarea')) return;
  const i = App.sel;
  if (['ArrowDown', 'ArrowRight'].includes(e.key) && i < STAGES.length - 1 && App.unlocked(i + 1)) { e.preventDefault(); App.pick(i + 1); }
  if (['ArrowUp', 'ArrowLeft'].includes(e.key) && i > 0) { e.preventDefault(); App.pick(i - 1); }
  if (e.key === 'Enter' && !e.target.closest('button') && App.unlocked(i)) { e.preventDefault(); App.open(i); }
});
addEventListener('resize', () => requestAnimationFrame(() => Roadmap.draw(true)));
document.addEventListener('keydown', e => { if (false && App.cur === 4 && App.S && App.S.keys && $('#modal').hidden && !$('.break') && !e.target.closest('input, textarea')) App.S.keys(e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden && $('#modalTitle').textContent === 'Start over?') Modal.close(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) Clock.pause(); else if ($('#modal').hidden) Clock.resume(); });
App.renderPath();
if (window.SAA) SAA.onContext(ctx => { if (ctx && ctx.state && Array.isArray(ctx.state.done)) { Store.data = { done: ctx.state.done.slice() }; App.sel = null; if (App.cur < 0) App.renderPath(); } });
const m = location.hash.match(/^#stage(\d)$/); if (m && STAGES[m[1] - 1] && App.unlocked(m[1] - 1)) App.open(m[1] - 1);

/* ---------------- full screen ---------------- */
{
  const root = document.documentElement;
  const on = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const can = !!(root.requestFullscreen || root.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const sync = () => {
    document.body.classList.toggle('is-fs', on());
    $$('.fs-btn').forEach(b => { b.title = b.ariaLabel = on() ? 'Exit full screen' : 'Full screen'; });
  };
  $$('.fs-btn').forEach(b => {
    if (!can) { b.hidden = true; return; }   // e.g. inside a frame that does not allow it
    b.onclick = () => {
      Sfx.play('tap');
      if (on()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    };
  });
  document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync); sync();
}

/* ---------------- sound on / off (bottom left, above the jump menu) ----------------
   Mutes the voice and the sound effects; everything still runs at the same pace (the words still light up in time).
   With the loudness meter on (the narrator's lip-sync), the voice is silenced after the meter, so her mouth still moves. */
const Sound = {
  muted: (() => { try { return localStorage.getItem('s5.muted') === '1'; } catch (e) { return false; } })(),
  apply() {
    const lv = window.NarrLevel, a = Voice.audio;
    if (lv && lv.ok && lv.gain) { lv.gain.gain.value = this.muted ? 0 : 1; a.muted = false; } else a.muted = this.muted;
    const b = $('#muteBtn');
    if (b) { b.classList.toggle('off', this.muted); b.setAttribute('aria-pressed', String(this.muted)); b.title = b.ariaLabel = this.muted ? 'Sound off · tap to turn it on' : 'Sound on · tap to turn it off'; }
  },
  toggle() {
    this.muted = !this.muted;
    try { localStorage.setItem('s5.muted', this.muted ? '1' : '0'); } catch (e) { /* private window */ }
    try { if (this.muted && window.speechSynthesis && speechSynthesis.speaking) speechSynthesis.cancel(); } catch (e) { /* none */ }
    this.apply(); Sfx.play('tap');
  }
};
window.S5Sound = Sound;
{ const b = $('#muteBtn'); if (b) b.onclick = () => Sound.toggle(); Sound.apply(); }

/* ---------------- previous / next part (bottom right, inside a stage) ----------------
   Steps through the parts of the stage (the same parts as the jump menu); past the last part it opens the next stage,
   before the first part the last part of the stage before. */
const SceneNav = {
  pos(d) {
    let i = App.cur, k = (App.part || 0) + d;
    if (i < 0) return null;
    if (k < 0) { i--; if (i < 0) return null; k = JUMP_PARTS[i].length - 1; }
    else if (k >= JUMP_PARTS[i].length) { i++; k = 0; if (i >= STAGES.length) return null; }
    return App.unlocked(i) ? [i, k] : null;
  },
  go(d) { const t = this.pos(d); if (!t) return; Sfx.play('tap'); GlossPop.close(); App.open(t[0], t[1]); },
  sync() {
    const pv = $('#prevPart'), nx = $('#nextPart'); if (!pv || !nx || typeof App === 'undefined') return;
    const a = this.pos(-1), b = this.pos(1), name = t => t ? `${STAGES[t[0]].name} · ${JUMP_PARTS[t[0]][t[1]]}` : '';
    pv.disabled = !a; nx.disabled = !b;
    pv.title = pv.ariaLabel = a ? `Back: ${name(a)}` : 'This is the first part';
    nx.title = nx.ariaLabel = b ? `Next: ${name(b)}` : 'This is the last part';
  }
};
window.S5Nav = SceneNav;
{ const pv = $('#prevPart'), nx = $('#nextPart'); if (pv) pv.onclick = () => SceneNav.go(-1); if (nx) nx.onclick = () => SceneNav.go(1); SceneNav.sync(); }
