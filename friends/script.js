/* ==========================================================================
   HAPPY NEW YEAR 2027 — WARM FRIENDSHIP & UNIVERSAL EDITION ENGINE
   ========================================================================== */
(() => {
  'use strict';

  const isAutoMode = new URLSearchParams(window.location.search).get('auto') === '1';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== 1. WARM CHEERFUL NEW YEAR MELODY (C Major, 92 BPM) ==================== */
  const NOTE_MAP = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  function noteFreq(name) {
    const m = /^([A-G][#b]?)(-?\d)$/.exec(name);
    if (!m) return 440;
    return 440 * Math.pow(2, ((parseInt(m[2], 10) + 1) * 12 + NOTE_MAP[m[1]] - 69) / 12);
  }

  const SONG = {
    bpm: 92,
    totalBeats: 32,
    chords: [
      { beat: 0,  bass: 'C2', pad: ['C3', 'E3', 'G3', 'B3'], arp: ['C4', 'E4', 'G4', 'C5'] },
      { beat: 4,  bass: 'G2', pad: ['G3', 'B3', 'D4', 'G4'], arp: ['D4', 'G4', 'B4', 'D5'] },
      { beat: 8,  bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['E4', 'A4', 'C5', 'E5'] },
      { beat: 12, bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'F5'] },
      { beat: 16, bass: 'C2', pad: ['C3', 'E3', 'G3', 'D4'], arp: ['E4', 'G4', 'C5', 'E5'] },
      { beat: 20, bass: 'G2', pad: ['G3', 'B3', 'D4', 'A4'], arp: ['D4', 'G4', 'B4', 'D5'] },
      { beat: 24, bass: 'F2', pad: ['F3', 'A3', 'C4', 'G4'], arp: ['F4', 'A4', 'C5', 'G5'] },
      { beat: 28, bass: 'G2', pad: ['G3', 'B3', 'D4', 'F4'], arp: ['D4', 'G4', 'B4', 'D5'] }
    ],
    melody: [
      [0, 'E5', 1], [1, 'G5', 1], [2, 'A5', 1.5], [3.5, 'G5', 0.5],
      [4, 'G5', 1], [5, 'E5', 1], [6, 'D5', 2],
      [8, 'C5', 1], [9, 'E5', 1], [10, 'G5', 1.5], [11.5, 'E5', 0.5],
      [12, 'F5', 1.5], [13.5, 'E5', 0.5], [14, 'C5', 2],
      [16, 'E5', 1], [17, 'G5', 1], [18, 'C6', 1.5], [19.5, 'B5', 0.5],
      [20, 'A5', 1], [21, 'G5', 1], [22, 'E5', 2],
      [24, 'F5', 1], [25, 'G5', 1], [26, 'A5', 1.5], [27.5, 'G5', 0.5],
      [28, 'G5', 1.5], [29.5, 'F5', 0.5], [30, 'E5', 2]
    ]
  };

  class WarmAudioEngine {
    constructor() {
      this.ctx = null; this.master = null; this.reverb = null;
      this.isPlaying = false; this.timer = null; this.step = 0; this.nextTime = 0;
    }
    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.0001;
        this.master.connect(this.ctx.destination);
        const len = Math.floor(this.ctx.sampleRate * 2.0);
        const ir = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const d = ir.getChannelData(c);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.0);
        }
        const conv = this.ctx.createConvolver(); conv.buffer = ir;
        this.reverb = this.ctx.createGain(); this.reverb.gain.value = 0.35;
        this.reverb.connect(conv); conv.connect(this.master);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    start() {
      if (!this.ensure()) return false;
      this.isPlaying = true;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(0.55, now, 0.35);
      this.nextTime = now + 0.05;
      if (!this.timer) this.timer = window.setInterval(() => this.tick(), 65);
      return true;
    }
    stop() {
      this.isPlaying = false;
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0.0001, now, 0.2);
      }
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
    }
    toggle() { return this.isPlaying ? (this.stop(), false) : this.start(); }
    tick() {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
      const spb = 60 / SONG.bpm;
      const stepDur = spb * 0.5;
      const total = SONG.totalBeats * 2;
      while (this.nextTime < this.ctx.currentTime + 0.22) {
        const beat = (this.step % total) * 0.5;
        this.schedule(beat, this.nextTime, spb);
        this.nextTime += stepDur;
        this.step = (this.step + 1) % total;
      }
    }
    schedule(beat, time, spb) {
      for (const c of SONG.chords) {
        if (Math.abs(c.beat - beat) < 0.001) {
          c.pad.forEach((n) => this.playTone(noteFreq(n), time, 4 * spb, 0.036, 'triangle'));
          this.playTone(noteFreq(c.bass), time, 3.8 * spb, 0.14, 'sine');
        }
      }
      let ch = SONG.chords[0];
      for (const c of SONG.chords) if (c.beat <= beat + 0.001) ch = c;
      this.playTone(noteFreq(ch.arp[Math.round(beat * 2) % ch.arp.length]), time, spb * 1.1, 0.04, 'sine');
      for (const [mb, n, db] of SONG.melody) {
        if (Math.abs(mb - beat) < 0.001) this.playTone(noteFreq(n), time, db * spb * 1.1, 0.13, 'sine');
      }
    }
    playTone(freq, time, dur, vol, type) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.18);
      osc.connect(g); g.connect(this.master); g.connect(this.reverb);
      osc.start(time); osc.stop(time + dur + 0.22);
    }
    playChime() {
      if (!this.ensure()) return;
      const now = this.ctx.currentTime;
      ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => this.playTone(noteFreq(n), now + i * 0.06, 0.9, 0.08, 'sine'));
    }
  }
  const audio = new WarmAudioEngine();

  /* ==================== 2. FESTIVE WARM CANVAS (FIREWORKS + CONFETTI + BOKEH) ==================== */
  const canvas = document.getElementById('scene-canvas');
  const ctx = canvas.getContext('2d');
  let W = window.innerWidth, H = window.innerHeight, DPR = Math.min(window.devicePixelRatio || 1, 2);
  const stars = [], bokeh = [], rockets = [], sparks = [], confetti = [];

  function initBg() {
    stars.length = 0;
    for (let i = 0; i < 95; i++) stars.push({ x: Math.random() * W, y: Math.random() * H * 0.72, r: 0.5 + Math.random() * 1.4, p: Math.random() * 6.28, s: 1.2 + Math.random() * 2.2 });
    bokeh.length = 0;
    for (let i = 0; i < (W < 600 ? 10 : 16); i++) bokeh.push({ x: Math.random() * W, y: Math.random() * H, r: 22 + Math.random() * 58, vx: (Math.random() - 0.5) * 10, vy: -(5 + Math.random() * 11), a: 0.05 + Math.random() * 0.1 });
  }
  function resize() {
    W = window.innerWidth; H = window.innerHeight; DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    initBg();
  }
  function launchFw(tx, ty) {
    const x = tx ?? W * (0.14 + Math.random() * 0.72);
    const y = ty ?? H * (0.12 + Math.random() * 0.34);
    const pals = [['#fde047', '#fb923c', '#ffffff'], ['#34d399', '#fde047', '#ffffff'], ['#f472b6', '#fde047', '#fb923c']];
    rockets.push({ x: x + (Math.random() - 0.5) * 40, y: H + 10, tx: x, ty: y, speed: 460 + Math.random() * 150, pal: pals[Math.floor(Math.random() * pals.length)], trail: [] });
  }
  function explodeFw(x, y, pal) {
    const colors = pal || ['#fde047', '#fb923c', '#34d399', '#ffffff'];
    const n = prefersReduced ? 16 : (W < 600 ? 40 : 56);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
      const spd = 48 + Math.random() * 130;
      sparks.push({ x, y, px: x, py: y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color: colors[i % colors.length], life: 1, decay: 0.62 + Math.random() * 0.4, size: 1.5 + Math.random() * 1.4 });
    }
  }
  function spawnConfetti(count = 36) {
    if (prefersReduced) return;
    const cols = ['#fde047', '#fb923c', '#34d399', '#f472b6', '#ffffff'];
    for (let i = 0; i < count; i++) {
      confetti.push({ x: Math.random() * W, y: -10 - Math.random() * 80, vx: (Math.random() - 0.5) * 80, vy: 70 + Math.random() * 120, w: 6 + Math.random() * 5, h: 4 + Math.random() * 3, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, c: cols[i % cols.length], life: 1 });
    }
  }

  let elapsed = 0, lastNow = performance.now(), fwTimer = 0.7;
  function draw(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now; elapsed += dt;

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0f1126'); sky.addColorStop(0.55, '#1c1a38'); sky.addColorStop(1, '#2d1e35');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * 0.5, H * 0.85, 10, W * 0.5, H * 0.85, Math.max(W, H) * 0.6);
    glow.addColorStop(0, 'rgba(251, 146, 60, 0.24)'); glow.addColorStop(0.5, 'rgba(253, 224, 71, 0.1)'); glow.addColorStop(1, 'rgba(15,17,38,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

    for (const s of stars) {
      ctx.fillStyle = `rgba(255, 250, 232, ${(0.25 + 0.7 * Math.abs(Math.sin(elapsed * s.s + s.p))).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    for (const b of bokeh) {
      if (!prefersReduced) { b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < -b.r * 1.5) { b.y = H + b.r; b.x = Math.random() * W; } }
      ctx.strokeStyle = `rgba(254, 240, 138, ${b.a.toFixed(3)})`;
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
    }

    if (!prefersReduced) {
      fwTimer -= dt;
      if (fwTimer <= 0) { launchFw(); fwTimer = (activeScene === 3 ? 0.8 : 1.4) + Math.random() * 0.8; }
    }

    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y }); if (r.trail.length > 8) r.trail.shift();
      const dx = r.tx - r.x, dy = r.ty - r.y, d = Math.hypot(dx, dy), st = r.speed * dt;
      if (d <= st + 6) { explodeFw(r.tx, r.ty, r.pal); rockets.splice(i, 1); continue; }
      r.x += (dx / d) * st; r.y += (dy / d) * st;
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)'; ctx.lineWidth = 2;
      ctx.beginPath(); r.trail.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.lineTo(r.x, r.y); ctx.stroke();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]; p.px = p.x; p.py = p.y;
      p.vx *= Math.pow(0.945, dt * 60); p.vy *= Math.pow(0.945, dt * 60); p.vy += 65 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= p.decay * dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life); ctx.strokeStyle = p.color; ctx.lineWidth = p.size * Math.max(0.45, p.life);
      ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.restore();

    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.vy += 80 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; c.life -= 0.12 * dt;
      if (c.life <= 0 || c.y > H + 20) { confetti.splice(i, 1); continue; }
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.globalAlpha = Math.min(1, c.life * 1.4);
      ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
    }
    requestAnimationFrame(draw);
  }

  /* ==================== 3. SCENES & BLESSING CARDS ==================== */
  const s1 = document.getElementById('scene-1'), s2 = document.getElementById('scene-2'), s3 = document.getElementById('scene-3');
  const introTyped = document.getElementById('intro-typed'), letterEl = document.getElementById('letter-content'), letterScroll = document.getElementById('letter-scroll');
  const openBtn = document.getElementById('open-letter-btn'), toFinBtn = document.getElementById('to-finale-btn');
  const audioBtn = document.getElementById('audio-btn'), volOff = document.getElementById('icon-vol-off'), volOn = document.getElementById('icon-vol-on'), replayBtn = document.getElementById('replay-btn');

  let activeScene = 1, timers = [];
  const clearT = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  function showScene(n) {
    activeScene = n;
    [s1, s2, s3].forEach((el, i) => { const on = i + 1 === n; el.classList.toggle('is-active', on); el.setAttribute('aria-hidden', String(!on)); });
  }
  function syncAudio(p) {
    audioBtn.classList.toggle('is-playing', p); audioBtn.setAttribute('aria-pressed', String(p));
    volOff.classList.toggle('hidden', p); volOn.classList.toggle('hidden', !p);
  }

  function runScene1() {
    clearT(); showScene(1); introTyped.innerHTML = '';
    const segs = [{ t: 'Buat kamu & semua ', em: false }, { t: 'orang-orang hebat', em: true }, { t: ' di sekitar kita ✨🥂', em: false }];
    let si = 0, ci = 0, span = null;
    function step() {
      if (si >= segs.length) { if (isAutoMode) later(runScene2, 1600); return; }
      if (ci === 0) { span = document.createElement(segs[si].em ? 'em' : 'span'); introTyped.appendChild(span); }
      span.textContent += segs[si].t[ci++];
      if (ci >= segs[si].t.length) { si++; ci = 0; }
      later(step, 54);
    }
    later(step, 550);
    later(() => launchFw(W * 0.25, H * 0.22), 850);
  }

  const FRIENDS_LETTER =
    'Halo! Selamat menyambut Tahun Baru 2027 ✨🎉\n\n' +
    'Terima kasih sudah menemani, berbagi tawa, cerita, dan jadi bagian seru dari perjalanan di tahun 2026. Kehadiran kalian bikin hari-hari terasa jauh lebih ringan dan penuh warna!\n\n' +
    'Semoga di tahun 2027 ini semua hal baik datang menghampirimu—kesehatan yang selalu terjaga, rezeki yang lancar, mimpi yang satu per satu tercapai, dan lebih banyak momen bahagia untuk kita rayakan bersama.\n\n' +
    'Tetap semangat melangkah ke babak baru ya. Yuk bikin 2027 jadi tahun terbaik kita! 🥂🌟';

  function runScene2() {
    clearT(); showScene(2); letterEl.textContent = ''; letterScroll.scrollTop = 0; toFinBtn.classList.add('hidden');
    launchFw(W * 0.5, H * 0.18);
    const chars = Array.from(FRIENDS_LETTER); let i = 0;
    function step() {
      if (i >= chars.length) { toFinBtn.classList.remove('hidden'); later(runScene3, isAutoMode ? 1800 : 2800); return; }
      const ch = chars[i++]; letterEl.textContent += ch; letterScroll.scrollTop = letterScroll.scrollHeight;
      later(step, ch === '\n' ? 230 : (ch === ',' || ch === '.' ? 120 : 28));
    }
    later(step, 500);
  }

  function runScene3() {
    clearT(); showScene(3); spawnConfetti(48);
    later(() => launchFw(W * 0.22, H * 0.22), 200);
    later(() => launchFw(W * 0.78, H * 0.2), 550);
    later(() => launchFw(W * 0.5, H * 0.16), 950);
  }

  openBtn.addEventListener('click', (e) => { e.stopPropagation(); if (!audio.isPlaying) syncAudio(audio.start()); runScene2(); });
  toFinBtn.addEventListener('click', (e) => { e.stopPropagation(); runScene3(); });
  audioBtn.addEventListener('click', (e) => { e.stopPropagation(); syncAudio(audio.toggle()); });
  replayBtn.addEventListener('click', (e) => { e.stopPropagation(); closeGift(); runScene1(); });

  const BLESSINGS = [
    ['🌟', 'Semoga di 2027 setiap usaha dan kerja kerasmu berbuah hasil yang melampaui ekspektasi!'],
    ['🌈', 'Semoga harimu selalu dipenuhi tawa yang tulus, hati yang ringan, dan kabar baik yang datang bertubi-tubi.'],
    ['🚀', 'Tahun baru, energi baru! Semoga pintu-pintu kesempatan besar terbuka lebar untukmu di 2027.'],
    ['🌿', 'Semoga kamu selalu sehat, tenang, dan dikelilingi orang-orang yang suportif sepanjang tahun ini.'],
    ['🥂', 'Terima kasih sudah bertahan sejauh ini—semoga 2027 jadi babak paling seru dan penuh kenangan indah!'],
    ['✨', 'Satu per satu doa yang sempat tertunda, semoga segera terwujud dengan cara terbaik di tahun 2027.']
  ];
  let lastB = -1;
  const giftModal = document.getElementById('gift-modal'), giftBg = document.getElementById('gift-backdrop');
  const giftClose = document.getElementById('gift-close-btn'), giftDone = document.getElementById('gift-done-btn');
  const openCardBtn = document.getElementById('open-card-btn'), anotherWishBtn = document.getElementById('another-wish-btn');
  const burstFwBtn = document.getElementById('burst-fw-btn');
  const bEmoji = document.getElementById('blessing-emoji'), bText = document.getElementById('blessing-text');

  function showBlessing() {
    let idx = Math.floor(Math.random() * BLESSINGS.length);
    if (idx === lastB) idx = (idx + 1) % BLESSINGS.length;
    lastB = idx;
    bEmoji.textContent = BLESSINGS[idx][0];
    bText.textContent = BLESSINGS[idx][1];
    audio.playChime();
  }
  function closeGift() { giftModal.classList.add('hidden'); }
  openCardBtn.addEventListener('click', (e) => { e.stopPropagation(); showBlessing(); giftModal.classList.remove('hidden'); });
  anotherWishBtn.addEventListener('click', (e) => { e.stopPropagation(); showBlessing(); });
  giftBg.addEventListener('click', closeGift); giftClose.addEventListener('click', closeGift); giftDone.addEventListener('click', closeGift);
  burstFwBtn.addEventListener('click', (e) => {
    e.stopPropagation(); audio.playChime(); spawnConfetti(42);
    launchFw(W * 0.25, H * 0.22); launchFw(W * 0.5, H * 0.16); launchFw(W * 0.75, H * 0.22);
  });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('button, .greeting-card, .gift-sheet')) explodeFw(e.clientX, e.clientY); });

  window.addEventListener('resize', resize);
  resize(); runScene1(); requestAnimationFrame(draw);
})();
