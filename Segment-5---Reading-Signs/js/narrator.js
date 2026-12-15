/* Segment 6 · the course narrator, drawn from a sprite sheet (assets/img/narrator-sheet.webp).
   16 frames, 4 × 4, each 320 × 350, all lined up on the same body:
     0 idle · 1 blink half · 2 blink closed · 3 smile
     4 M/B/P (lips together) · 5 E/I · 6 A (wide open) · 7 O/U
     8 F/V · 9 EE (smile, teeth) · 10 uh · 11 L/TH
     12 wave · 13 point to the right · 14 open palm (explaining) · 15 nod
   - lip-sync: follows the loudness of the voice clip (Web Audio analyser); a soft talking pattern when the
     device voice speaks instead
   - blinks every 3-5 s, breathes (CSS), bobs a little on open mouth shapes
   - gestures: narr.gesture('wave' | 'point' | 'palm' | 'nod', ms) shows that frame for a moment */
(() => {
  'use strict';
  const SHEET = 'assets/img/narrator-sheet2.webp?v=3';   // new drawn narrator (12 drawings placed into the 16 slots below)
  const FW = 373, FH = 560, COLS = 4;
  const F = { idle: 0, blinkHalf: 1, blink: 2, smile: 3, M: 4, E: 5, A: 6, O: 7, F: 8, EE: 9, UH: 10, L: 11, wave: 12, point: 13, palm: 14, nod: 15 };
  const QUIET = [F.M, F.idle], SOFT = [F.UH, F.E, F.L], MID = [F.E, F.L, F.F, F.UH], LOUD = [F.A, F.EE, F.O, F.A];
  const OPEN = { [F.A]: 1, [F.O]: .7, [F.EE]: .6, [F.E]: .45, [F.UH]: .35, [F.L]: .35, [F.F]: .25 };

  /* one shared loudness meter on the game's voice element */
  const Level = {
    ctx: null, an: null, buf: null, ok: false,
    hook(audio) {
      if (this.ctx || !audio || !/^https?:$/.test(location.protocol)) return;   // from a file the meter would mute the voice
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      try {
        const ctx = new C();
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
        const src = ctx.createMediaElementSource(audio), an = ctx.createAnalyser();
        an.fftSize = 1024; src.connect(an);
        const g = ctx.createGain(); an.connect(g); g.connect(ctx.destination); this.gain = g;   // sound off: this volume goes to 0 (the meter still hears her)
        try { if (window.S5Sound) { g.gain.value = S5Sound.muted ? 0 : 1; audio.muted = false; } } catch (e) { /* none */ }
        this.ctx = ctx; this.an = an; this.buf = new Float32Array(an.fftSize); this.ok = true;
      } catch (e) { this.ok = false; }
    },
    rms() {
      if (!this.ok) return -1;
      this.an.getFloatTimeDomainData(this.buf);
      let e = 0; for (const n of this.buf) e += n * n;
      return Math.sqrt(e / this.buf.length);
    }
  };
  addEventListener('pointerdown', () => {
    if (typeof Voice !== 'undefined' && Voice.audio) Level.hook(Voice.audio);
    if (Level.ctx && Level.ctx.state !== 'running') Level.ctx.resume().catch(() => {});
  }, true);

  const sheet = new Image();
  const ready = new Promise(res => { sheet.onload = res; sheet.onerror = res; });
  sheet.src = SHEET;
  const pick = a => a[(Math.random() * a.length) | 0];

  class Narr {
    constructor(host) {
      this.el = document.createElement('div'); this.el.className = 'narr';
      this.el.innerHTML = '<div class="narr-breathe"><div class="narr-bob"></div></div>';
      host.appendChild(this.el);
      this.bob = this.el.querySelector('.narr-bob');
      this.view = document.createElement('canvas'); this.view.width = FW; this.view.height = FH; this.view.className = 'narr-canvas';
      this.bob.appendChild(this.view);
      this.cx = this.view.getContext('2d');
      this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.frame = -1; this.talk = F.M; this.vol = 0; this.bobY = 0; this.alive = true; this.last = performance.now();
      this.nextBlink = performance.now() + 2000 + Math.random() * 2000; this.blinkAt = null;
      this.gest = null;   // { f, until }
      ready.then(() => { if (this.alive) this.raf = requestAnimationFrame(t => this._tick(t)); });
    }
    gesture(name, ms = 1100) { if (F[name] !== undefined) this.gest = { f: F[name], until: performance.now() + ms }; }
    _draw(f) {
      if (f === this.frame) return; this.frame = f;
      this.cx.clearRect(0, 0, FW, FH);
      this.cx.drawImage(sheet, (f % COLS) * FW, Math.floor(f / COLS) * FH, FW, FH, 0, 0, FW, FH);
    }
    _tick(now) {
      if (!this.alive) return;
      if (!this.el.isConnected) { this.destroy(); return; }
      const dt = Math.min(80, now - this.last); this.last = now;
      const speaking = typeof voiceBusy === 'function' ? voiceBusy() : false;
      let f = F.idle;
      if (this.gest && now < this.gest.until) f = this.gest.f;
      else {
        this.gest = null;
        if (speaking) {
          // pick a mouth shape from the loudness; hold each for at least 70 ms so it reads as speech, not flicker
          if (!this.nextSwap || now > this.nextSwap) {
            const r = Level.rms();
            let tier;
            if (r >= 0 && typeof Voice !== 'undefined' && !Voice.audio.paused) {
              this.vol += (r - this.vol) * .6;
              tier = this.vol < .012 ? QUIET : this.vol < .03 ? SOFT : this.vol < .07 ? MID : LOUD;
            } else tier = Math.random() < .18 ? QUIET : Math.random() < .5 ? MID : pick([SOFT, LOUD]);
            let n = pick(tier); if (n === this.talk && tier.length > 1) n = pick(tier);
            this.talk = n; this.nextSwap = now + 70 + Math.random() * 60;
          }
          f = this.talk;
        }
        // blink (prefer a pause in the voice)
        if (this.blinkAt === null && now >= this.nextBlink && (!speaking || f === F.M || f === F.idle || now - this.nextBlink > 900)) this.blinkAt = now;
        if (this.blinkAt !== null) {
          const e = now - this.blinkAt;
          if (e < 60) f = F.blinkHalf; else if (e < 140) f = F.blink; else if (e < 200) f = F.blinkHalf;
          else { this.blinkAt = null; this.nextBlink = now + 3000 + Math.random() * 2500; }
        }
      }
      this._draw(f);
      const target = this.reduce || !speaking ? 0 : -2.4 * (OPEN[f] || 0);
      this.bobY += (target - this.bobY) * (1 - Math.exp(-dt / 90));
      this.bob.style.transform = `translateY(${this.bobY.toFixed(2)}px)`;
      this.el.classList.toggle('is-speaking', speaking);
      this.raf = requestAnimationFrame(t => this._tick(t));
    }
    destroy() { this.alive = false; cancelAnimationFrame(this.raf); }
  }
  Narr.FRAMES = F;
  window.Narr = Narr; window.NarrLevel = Level;

  /* The narrator from a green-screen video (background already removed: WebM with transparency).
     She talks (the clip plays, looping) while the voice plays, and rests on a closed-mouth frame in the pauses.
     Browsers that cannot show a transparent WebM (Safari) get the drawn narrator above instead. */
  const alphaOK = (() => {
    const ua = navigator.userAgent;
    const safari = /Safari\//.test(ua) && !/(Chrome|Chromium|Edg|OPR|Brave)\//.test(ua);
    return !safari && document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== '';
  })();
  class VNarr {
    constructor(host, { src, idle = 0, mouth = null } = {}) {
      if (!alphaOK) return new Narr(host);
      this.idle = idle;
      this.el = document.createElement('div'); this.el.className = 'narr narr-video';
      this.el.innerHTML = '<div class="narr-bob"></div>';
      host.appendChild(this.el);
      const v = this.v = document.createElement('video');
      Object.assign(v, { src, muted: true, loop: true, playsInline: true, preload: 'auto' });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.className = 'narr-canvas';
      v.addEventListener('loadeddata', () => { try { v.currentTime = idle; } catch (e) { /* none */ } }, { once: true });
      this.el.firstElementChild.appendChild(v);
      this.alive = true; this.was = false; this.mouth = mouth; this.vol = 0; this.quietAt = 0;
      this.raf = requestAnimationFrame(() => this._tick());
    }
    gesture() { /* the clips have no separate gestures */ }
    /* Lip-sync: the clip moves only while her voice is actually sounding. In the gaps between words and phrases
       it plays on to the next frame where her mouth is closed and holds there, so her mouth closes when the voice
       stops and opens again when it starts. (Needs the loudness meter; without it the clip simply plays.) */
    _closedAt(t) { const m = this.mouth; if (!m) return true; return m[Math.min(m.length - 1, Math.max(0, Math.floor(t * 24)))] === '1'; }
    _tick() {
      if (!this.alive) return;
      if (!this.el.isConnected) { this.destroy(); return; }
      const speaking = typeof voiceBusy === 'function' ? voiceBusy() : false;
      const now = performance.now(), v = this.v;
      if (speaking && !this.was) { this.vol = 0; this.quietAt = 0; v.playbackRate = 1; v.play().catch(() => {}); }
      if (!speaking && this.was) { v.pause(); try { v.currentTime = this.idle; } catch (e) { /* none */ } }
      if (speaking) {
        const r = Level.rms();
        if (r >= 0 && typeof Voice !== 'undefined' && Voice.audio && !Voice.audio.paused) {
          this.vol += (r - this.vol) * (r > this.vol ? .6 : .45);
          const voiced = this.vol > .03;
          if (voiced) {
            this.quietAt = 0;
            v.playbackRate = Math.max(.85, Math.min(1.2, .85 + this.vol * 6));   // a little faster on louder words
            if (v.paused) v.play().catch(() => {});
          } else {
            if (!this.quietAt) this.quietAt = now;
            // let it run on to a closed-mouth frame (at most 0.35 s), then hold
            if (!v.paused && now - this.quietAt > 90 && (this._closedAt(v.currentTime) || now - this.quietAt > 260)) v.pause();
          }
        }
      }
      this.was = speaking;
      this.el.classList.toggle('is-speaking', speaking);
      this.raf = requestAnimationFrame(() => this._tick());
    }
    destroy() { this.alive = false; cancelAnimationFrame(this.raf); try { this.v.pause(); this.v.removeAttribute('src'); this.v.load(); } catch (e) { /* none */ } }
  }

  /* The narrator drawn as 10 poses (assets/img/narrator-talk.webp, 5 × 2, each 561 × 701):
     0 rest · 1 talking (same pose, mouth open) · 2 one hand open · 3 both hands open · 4 wider, "oh"
     5 showing to the side · 6 one finger up · 7 fingertips together · 8 blink · 9 nod
     While the voice plays she talks (mouth open / closed, following the loudness) and now and then
     moves into an explaining pose and back. She blinks in the pauses and nods when she finishes. */
  const TSHEET = 'assets/img/narrator-talk.webp?v=1', TW = 561, TH = 701, TCOLS = 5;
  const T = { rest: 0, talk: 1, one: 2, both: 3, wide: 4, side: 5, finger: 6, tips: 7, blink: 8, nod: 9 };
  const GEST = [T.one, T.both, T.finger, T.tips, T.one, T.both, T.wide, T.side];
  const tsheet = new Image(); const tready = new Promise(res => { tsheet.onload = res; tsheet.onerror = res; }); tsheet.src = TSHEET;
  class TalkNarr {
    constructor(host) {
      this.el = document.createElement('div'); this.el.className = 'narr narr-talk';
      this.el.innerHTML = '<div class="narr-breathe"><div class="narr-bob"></div></div>';
      host.appendChild(this.el);
      const c = this.view = document.createElement('canvas'); c.width = TW; c.height = TH; c.className = 'narr-canvas';
      this.el.querySelector('.narr-bob').appendChild(c); this.cx = c.getContext('2d');
      this.frame = -1; this.prev = -1; this.fadeAt = 0; this.alive = true;
      this.pose = null; this.poseUntil = 0; this.nextPose = performance.now() + 900;
      this.mouth = false; this.nextFlap = 0; this.was = false; this.nodUntil = 0; this.gest = null; this.g = 0;
      this.nextBlink = performance.now() + 2500; this.blinkUntil = 0;
      tready.then(() => { if (this.alive) this.raf = requestAnimationFrame(t => this._tick(t)); });
    }
    gesture(name, ms = 1200) { const f = { wave: T.one, point: T.side, palm: T.both, nod: T.nod }[name]; if (f !== undefined) this.gest = { f, until: performance.now() + ms }; }
    _blit(f, a) { this.cx.globalAlpha = a; this.cx.drawImage(tsheet, (f % TCOLS) * TW, Math.floor(f / TCOLS) * TH, TW, TH, 0, 0, TW, TH); }
    _show(f, now) {
      if (f === this.frame) { if (now - this.fadeAt < 140) this._draw(now); return; }
      const big = (a, b) => !((a === T.rest || a === T.talk || a === T.blink) && (b === T.rest || b === T.talk || b === T.blink));
      this.prev = big(this.frame, f) ? this.frame : -1; this.frame = f; this.fadeAt = now; this._draw(now);
    }
    _draw(now) {   // a short cross-fade between different poses; mouth and blink changes are instant
      const k = this.prev < 0 ? 1 : Math.min(1, (now - this.fadeAt) / 140);
      this.cx.clearRect(0, 0, TW, TH);
      if (k < 1) this._blit(this.prev, 1 - k);
      this._blit(this.frame, k); this.cx.globalAlpha = 1;
    }
    _tick(now) {
      if (!this.alive) return;
      if (!this.el.isConnected) { this.destroy(); return; }
      const speaking = typeof voiceBusy === 'function' ? voiceBusy() : false;
      if (this.was && !speaking) this.nodUntil = now + 650;   // a small nod at the end of what she says
      this.was = speaking;
      let f = T.rest;
      if (this.gest && now < this.gest.until) f = this.gest.f;
      else if (speaking) {
        this.gest = null;
        if (this.pose !== null && now > this.poseUntil) { this.pose = null; this.nextPose = now + 1400 + Math.random() * 1600; }
        if (this.pose === null && now > this.nextPose) { this.pose = GEST[this.g++ % GEST.length]; this.poseUntil = now + 1100 + Math.random() * 700; }
        if (this.pose !== null) f = this.pose;
        else {
          if (now > this.nextFlap) {
            const r = Level.rms();
            this.mouth = r >= 0 && typeof Voice !== 'undefined' && !Voice.audio.paused ? r > .018 && !(this.mouth && Math.random() < .35) : !this.mouth;
            this.nextFlap = now + 90 + Math.random() * 80;
          }
          f = this.mouth ? T.talk : T.rest;
        }
      } else {
        this.pose = null;
        if (now < this.nodUntil) f = T.nod;
        else if (now > this.nextBlink) { this.blinkUntil = now + 150; this.nextBlink = now + 3000 + Math.random() * 2500; }
        if (now < this.blinkUntil) f = T.blink;
      }
      this._show(f, now);
      this.el.classList.toggle('is-speaking', speaking);
      this.raf = requestAnimationFrame(t => this._tick(t));
    }
    destroy() { this.alive = false; cancelAnimationFrame(this.raf); }
  }
  window.TalkNarr = TalkNarr;
  window.VNarr = VNarr;

})();
