/* ==========================================================================
   HAPPY NEW YEAR 2027 — STARLIGHT NOSTALGIA EDITION (FOR AN EX)
   1. Serene Moonlit Night Lake, Shooting Stars, Golden Sky Lanterns & Soft
      Silver-Gold Fireworks (HTML Canvas)
   2. Calm Bittersweet Midnight Nocturne (100% Offline Web Audio API)
   3. 3-Scene Mature & Sincere Story + Interactive Wishes & Sky Lantern Release
   ========================================================================== */

(() => {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const isAutoMode = params.get('auto') === '1';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== 1. CALM MIDNIGHT NOCTURNE AUDIO (Am / C Major) ==================== */
  const NOTE_MAP = {
    'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3,
    'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8,
    'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11
  };
  function noteFreq(name) {
    const m = /^([A-G][#b]?)(-?\d)$/.exec(name);
    if (!m) return 440;
    const midi = (parseInt(m[2], 10) + 1) * 12 + NOTE_MAP[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Calm, reflective midnight piano nocturne (72 BPM, Am7 -> Fmaj7 -> Cmaj7 -> G6)
  const NOCTURNE = {
    bpm: 72,
    totalBeats: 32,
    chords: [
      { beat: 0,  bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['E4', 'A4', 'C5', 'E5'] }, // Am7
      { beat: 4,  bass: 'F2', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F4', 'A4', 'C5', 'E5'] }, // Fmaj7
      { beat: 8,  bass: 'C2', pad: ['C3', 'G3', 'B3', 'E4'], arp: ['E4', 'G4', 'B4', 'E5'] }, // Cmaj7
      { beat: 12, bass: 'G2', pad: ['G3', 'B3', 'D4', 'E4'], arp: ['D4', 'G4', 'B4', 'D5'] }, // G6
      { beat: 16, bass: 'D2', pad: ['D3', 'A3', 'C4', 'F4'], arp: ['F4', 'A4', 'C5', 'E5'] }, // Dm9
      { beat: 20, bass: 'A2', pad: ['A3', 'C4', 'E4', 'B4'], arp: ['E4', 'A4', 'B4', 'E5'] }, // Am9
      { beat: 24, bass: 'F2', pad: ['F3', 'A3', 'C4', 'G4'], arp: ['F4', 'A4', 'C5', 'G5'] }, // Fadd9
      { beat: 28, bass: 'G2', pad: ['G3', 'B3', 'D4', 'A4'], arp: ['D4', 'G4', 'B4', 'D5'] }  // Gadd9
    ],
    melody: [
      [0, 'E5', 1.5], [1.5, 'D5', 0.5], [2, 'C5', 2],
      [4, 'A4', 1.5], [5.5, 'C5', 0.5], [6, 'E5', 2],
      [8, 'G5', 1.5], [9.5, 'E5', 0.5], [10, 'D5', 1.5], [11.5, 'C5', 0.5],
      [12, 'B4', 1.5], [13.5, 'A4', 0.5], [14, 'G4', 2],
      [16, 'A4', 1.5], [17.5, 'C5', 0.5], [18, 'D5', 1.5], [19.5, 'E5', 0.5],
      [20, 'E5', 1.5], [21.5, 'D5', 0.5], [22, 'C5', 2],
      [24, 'A4', 1], [25, 'C5', 1], [26, 'E5', 1.5], [27.5, 'D5', 0.5],
      [28, 'D5', 1.5], [29.5, 'C5', 0.5], [30, 'B4', 2]
    ]
  };

  class NocturneAudioEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.reverbSend = null;
      this.isPlaying = false;
      this.timer = null;
      this.step = 0;
      this.nextTime = 0;
    }

    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.0001;
        this.master.connect(this.ctx.destination);

        const len = Math.floor(this.ctx.sampleRate * 2.8);
        const ir = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const data = ir.getChannelData(ch);
          for (let i = 0; i < len; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.4);
          }
        }
        const conv = this.ctx.createConvolver();
        conv.buffer = ir;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2200;
        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.45;
        this.reverbSend.connect(conv);
        conv.connect(lp);
        lp.connect(this.master);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    start() {
      if (!this.ensure()) return false;
      this.isPlaying = true;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(0.58, now, 0.45);
      this.nextTime = now + 0.06;
      if (!this.timer) {
        this.timer = window.setInterval(() => this.tick(), 75);
      }
      return true;
    }

    stop() {
      this.isPlaying = false;
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0.0001, now, 0.25);
      }
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      }
      return this.start();
    }

    tick() {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
      const spb = 60 / NOCTURNE.bpm;
      const stepDur = spb * 0.5;
      const totalSteps = NOCTURNE.totalBeats * 2;
      while (this.nextTime < this.ctx.currentTime + 0.24) {
        const beat = (this.step % totalSteps) * 0.5;
        this.schedule(beat, this.nextTime, spb);
        this.nextTime += stepDur;
        this.step = (this.step + 1) % totalSteps;
      }
    }

    schedule(beat, time, spb) {
      for (let i = 0; i < NOCTURNE.chords.length; i++) {
        const c = NOCTURNE.chords[i];
        if (Math.abs(c.beat - beat) < 0.001) {
          this.playWarmRhodes(c.pad, time, 4 * spb);
          this.playSoftNote(noteFreq(c.bass), time, 3.8 * spb, 0.14);
        }
      }
      let chord = NOCTURNE.chords[0];
      for (let i = 0; i < NOCTURNE.chords.length; i++) {
        if (NOCTURNE.chords[i].beat <= beat + 0.001) chord = NOCTURNE.chords[i];
      }
      const arpNote = chord.arp[Math.round(beat * 2) % chord.arp.length];
      this.playChime(noteFreq(arpNote), time, spb * 1.5, 0.036);

      for (let i = 0; i < NOCTURNE.melody.length; i++) {
        const [mb, n, db] = NOCTURNE.melody[i];
        if (Math.abs(mb - beat) < 0.001) {
          this.playSoftNote(noteFreq(n), time, db * spb * 1.2, 0.13);
        }
      }
    }

    playWarmRhodes(notes, time, dur) {
      notes.forEach((n, idx) => {
        const osc = this.ctx.createOscillator();
        const flt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(noteFreq(n), time);
        osc.detune.setValueAtTime((idx - 1.5) * 5, time);
        flt.type = 'lowpass';
        flt.frequency.value = 680;
        const atk = time + Math.min(0.55, dur * 0.28);
        const rel = Math.max(atk + 0.05, time + dur - 0.5);
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(0.044, atk);
        g.gain.linearRampToValueAtTime(0.034, rel);
        g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.22);
        osc.connect(flt);
        flt.connect(g);
        g.connect(this.master);
        g.connect(this.reverbSend);
        osc.start(time);
        osc.stop(time + dur + 0.26);
      });
    }

    playSoftNote(freq, time, dur, vol) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.3);
      osc.connect(g);
      g.connect(this.master);
      g.connect(this.reverbSend);
      osc.start(time);
      osc.stop(time + dur + 0.35);
    }

    playChime(freq, time, dur, vol) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(g);
      g.connect(this.master);
      g.connect(this.reverbSend);
      osc.start(time);
      osc.stop(time + dur + 0.05);
    }

    playLanternBell() {
      if (!this.ensure()) return;
      const now = this.ctx.currentTime;
      ['E5', 'G5', 'B5', 'E6'].forEach((n, i) => {
        this.playChime(noteFreq(n), now + i * 0.075, 1.1, 0.06);
      });
    }
  }

  const audio = new NocturneAudioEngine();

  /* ==================== 2. MOONLIT LAKE + SKY LANTERNS + FIREWORKS CANVAS ==================== */
  const canvas = document.getElementById('scene-canvas');
  const ctx = canvas.getContext('2d');
  let W = window.innerWidth;
  let H = window.innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);

  const stars = [];
  const shootingStars = [];
  const bokehRings = [];
  const lanterns = [];
  const rockets = [];
  const sparks = [];

  function initWorld() {
    stars.length = 0;
    for (let i = 0; i < 110; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.72,
        r: 0.45 + Math.random() * 1.35,
        phase: Math.random() * Math.PI * 2,
        speed: 1 + Math.random() * 2
      });
    }

    bokehRings.length = 0;
    const rc = W < 600 ? 8 : 13;
    for (let i = 0; i < rc; i++) {
      bokehRings.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.8,
        r: 24 + Math.random() * 64,
        vx: (Math.random() - 0.5) * 9,
        vy: -(4 + Math.random() * 9),
        alpha: 0.05 + Math.random() * 0.09
      });
    }

    lanterns.length = 0;
    const lc = W < 600 ? 10 : 16;
    for (let i = 0; i < lc; i++) {
      lanterns.push(makeLantern(Math.random() * W, Math.random() * H * 0.75, 0.45 + Math.random() * 0.65));
    }
  }

  function makeLantern(x, y, depth) {
    return {
      x, y, depth,
      vy: -(9 + depth * 14),
      phase: Math.random() * Math.PI * 2,
      amp: 8 + Math.random() * 14
    };
  }

  function releaseSkyLantern(count = 3) {
    const waterY = H * 0.78;
    for (let i = 0; i < count; i++) {
      const lx = W * (0.2 + Math.random() * 0.6);
      const ly = waterY + 12 + i * 24;
      lanterns.push(makeLantern(lx, ly, 0.95 + Math.random() * 0.35));
    }
    if (lanterns.length > 34) {
      lanterns.splice(0, lanterns.length - 34);
    }
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    initWorld();
  }

  function launchGentleFirework(tx, ty) {
    const x = tx ?? W * (0.14 + Math.random() * 0.72);
    const y = ty ?? H * (0.12 + Math.random() * 0.34);
    const palettes = [
      ['#ffffff', '#bfdbfe', '#fde68a'],
      ['#93c5fd', '#e0f2fe', '#ffffff'],
      ['#fde68a', '#fbbf24', '#ffffff']
    ];
    rockets.push({
      x: x + (Math.random() - 0.5) * 40,
      y: H * 0.82,
      tx: x,
      ty: y,
      speed: 420 + Math.random() * 130,
      palette: palettes[Math.floor(Math.random() * palettes.length)],
      trail: []
    });
  }

  function explodeGentleFirework(x, y, palette) {
    const colors = palette || ['#ffffff', '#93c5fd', '#fde68a'];
    const count = prefersReduced ? 16 : (W < 600 ? 36 : 52);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = 42 + Math.random() * 118;
      sparks.push({
        x, y,
        px: x, py: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.58 + Math.random() * 0.38,
        size: 1.4 + Math.random() * 1.4
      });
    }
  }

  function spawnMeteor() {
    if (prefersReduced) return;
    const sx = W * (0.2 + Math.random() * 0.75);
    const sy = H * (0.06 + Math.random() * 0.25);
    const a = Math.PI * 0.74;
    const spd = 540 + Math.random() * 240;
    shootingStars.push({ x: sx, y: sy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, len: 68, life: 1 });
  }

  let elapsed = 0;
  let lastNow = performance.now();
  let fwTimer = 1.0;
  let meteorTimer = 3.2;

  function drawScene(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    elapsed += dt;

    const waterY = H * 0.78;

    // 1) Calm Midnight Blue Sky
    const sky = ctx.createLinearGradient(0, 0, 0, waterY);
    sky.addColorStop(0, '#070b18');
    sky.addColorStop(0.55, '#101a34');
    sky.addColorStop(1, '#1c2947');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, waterY);

    // Subtle moonlit mist near horizon
    const mist = ctx.createRadialGradient(W * 0.5, waterY, 10, W * 0.5, waterY, Math.max(W, H) * 0.52);
    mist.addColorStop(0, 'rgba(147, 197, 253, 0.16)');
    mist.addColorStop(0.5, 'rgba(253, 230, 138, 0.06)');
    mist.addColorStop(1, 'rgba(7, 11, 24, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, W, waterY);

    // 2) Twinkling stars
    for (const s of stars) {
      const a = 0.24 + 0.72 * Math.abs(Math.sin(elapsed * s.speed + s.phase));
      ctx.fillStyle = `rgba(226, 238, 255, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent moon in top-right sky
    const mx = W * 0.82;
    const my = H * 0.15;
    const mHalo = ctx.createRadialGradient(mx, my, 4, mx, my, 52);
    mHalo.addColorStop(0, 'rgba(253, 230, 138, 0.28)');
    mHalo.addColorStop(1, 'rgba(253, 230, 138, 0)');
    ctx.fillStyle = mHalo;
    ctx.beginPath();
    ctx.arc(mx, my, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(mx, my, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c1428';
    ctx.beginPath();
    ctx.arc(mx + 5, my - 3, 12, 0, Math.PI * 2);
    ctx.fill();

    // 3) Shooting stars
    meteorTimer -= dt;
    if (meteorTimer <= 0) {
      spawnMeteor();
      meteorTimer = 4.2 + Math.random() * 4.5;
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const m = shootingStars[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt * 1.25;
      if (m.life <= 0) { shootingStars.splice(i, 1); continue; }
      const n = Math.hypot(m.vx, m.vy) || 1;
      const tx = m.x - (m.vx / n) * m.len;
      const ty = m.y - (m.vy / n) * m.len;
      const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
      g.addColorStop(0, `rgba(255,255,255,${m.life})`);
      g.addColorStop(1, 'rgba(147,197,253,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    // 4) Distant serene hills & calm lake water below
    ctx.fillStyle = '#0b1224';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.quadraticCurveTo(W * 0.25, waterY - 26, W * 0.52, waterY - 8);
    ctx.quadraticCurveTo(W * 0.78, waterY - 28, W, waterY - 10);
    ctx.lineTo(W, waterY);
    ctx.closePath();
    ctx.fill();

    const water = ctx.createLinearGradient(0, waterY, 0, H);
    water.addColorStop(0, '#131e38');
    water.addColorStop(1, '#060a14');
    ctx.fillStyle = water;
    ctx.fillRect(0, waterY, W, H - waterY);

    // Moon reflection ripples on water
    for (let i = 0; i < 6; i++) {
      const ry = waterY + 10 + i * 14;
      const rw = 28 - i * 2 + Math.sin(elapsed * 2 + i) * 5;
      ctx.fillStyle = `rgba(253, 230, 138, ${(0.22 - i * 0.028).toFixed(2)})`;
      ctx.fillRect(mx - rw / 2, ry, rw, 2);
    }

    // 5) Translucent silver bokeh rings
    for (const b of bokehRings) {
      if (!prefersReduced) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y < -b.r * 1.5) { b.y = waterY + b.r; b.x = Math.random() * W; }
      }
      ctx.strokeStyle = `rgba(219, 234, 254, ${b.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 6) Floating Golden Sky Lanterns + Water Reflections
    for (const l of lanterns) {
      if (!prefersReduced) {
        l.y += l.vy * dt;
        if (l.y < -30) {
          l.y = waterY + 16;
          l.x = Math.random() * W;
        }
      }
      const lx = l.x + Math.sin(elapsed * 1.1 + l.phase) * l.amp;
      const lw = 11 * l.depth;
      const lh = 15 * l.depth;

      const halo = ctx.createRadialGradient(lx, l.y, 1, lx, l.y, lw * 2.5);
      halo.addColorStop(0, 'rgba(251, 191, 36, 0.36)');
      halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, l.y, lw * 2.5, 0, Math.PI * 2);
      ctx.fill();

      const body = ctx.createLinearGradient(lx, l.y - lh / 2, lx, l.y + lh / 2);
      body.addColorStop(0, '#d97706');
      body.addColorStop(0.55, '#fbbf24');
      body.addColorStop(1, '#fef9c3');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect(lx - lw / 2, l.y - lh / 2, lw, lh, 3.5 * l.depth);
      ctx.fill();

      if (l.y < waterY) {
        const refY = waterY + (waterY - l.y) * 0.22;
        if (refY < H - 4) {
          ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
          ctx.fillRect(lx - lw * 0.65, refY, lw * 1.3, 2);
        }
      }
    }

    // 7) Gentle Silver-Blue & Champagne Fireworks
    if (!prefersReduced) {
      fwTimer -= dt;
      if (fwTimer <= 0) {
        launchGentleFirework();
        fwTimer = (activeScene === 3 ? 1.1 : 1.75) + Math.random() * 1.0;
      }
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();
      const dx = r.tx - r.x;
      const dy = r.ty - r.y;
      const dist = Math.hypot(dx, dy);
      const step = r.speed * dt;
      if (dist <= step + 6) {
        explodeGentleFirework(r.tx, r.ty, r.palette);
        rockets.splice(i, 1);
        continue;
      }
      r.x += (dx / dist) * step;
      r.y += (dy / dist) * step;

      ctx.strokeStyle = 'rgba(219, 234, 254, 0.7)';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      r.trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.px = p.x;
      p.py = p.y;
      p.vx *= Math.pow(0.946, dt * 60);
      p.vy *= Math.pow(0.946, dt * 60);
      p.vy += 60 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * Math.max(0.45, p.life);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.restore();

    requestAnimationFrame(drawScene);
  }

  /* ==================== 3. 3-SCENE MATURE & SINCERE STORY ==================== */
  const scene1 = document.getElementById('scene-1');
  const scene2 = document.getElementById('scene-2');
  const scene3 = document.getElementById('scene-3');
  const introTypedEl = document.getElementById('intro-typed');
  const letterContentEl = document.getElementById('letter-content');
  const letterScrollEl = document.getElementById('letter-scroll');
  const openLetterBtn = document.getElementById('open-letter-btn');
  const toFinaleBtn = document.getElementById('to-finale-btn');
  const audioBtn = document.getElementById('audio-btn');
  const iconVolOff = document.getElementById('icon-vol-off');
  const iconVolOn = document.getElementById('icon-vol-on');
  const replayBtn = document.getElementById('replay-btn');

  let activeScene = 1;
  let activeTimers = [];

  function clearTimers() {
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers = [];
  }

  function later(fn, ms) {
    const id = window.setTimeout(fn, ms);
    activeTimers.push(id);
    return id;
  }

  function showScene(num) {
    activeScene = num;
    [scene1, scene2, scene3].forEach((el, idx) => {
      const on = idx + 1 === num;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-hidden', String(!on));
    });
  }

  function syncAudioIcon(playing) {
    audioBtn.classList.toggle('is-playing', playing);
    audioBtn.setAttribute('aria-pressed', String(playing));
    iconVolOff.classList.toggle('hidden', playing);
    iconVolOn.classList.toggle('hidden', !playing);
  }

  function runScene1() {
    clearTimers();
    showScene(1);
    introTypedEl.innerHTML = '';

    const segments = [
      { text: 'Untuk seseorang yang pernah jadi ', italic: false },
      { text: 'bagian berharga', italic: true },
      { text: ' dari ceritaku 🌙✨', italic: false }
    ];

    let segIdx = 0;
    let charIdx = 0;
    let currentSpan = null;

    function typeNext() {
      if (segIdx >= segments.length) {
        if (isAutoMode) later(() => runScene2(), 1700);
        return;
      }
      const seg = segments[segIdx];
      if (charIdx === 0) {
        currentSpan = document.createElement(seg.italic ? 'em' : 'span');
        introTypedEl.appendChild(currentSpan);
      }
      currentSpan.textContent += seg.text[charIdx];
      charIdx++;
      if (charIdx >= seg.text.length) {
        segIdx++;
        charIdx = 0;
      }
      later(typeNext, 54);
    }

    later(typeNext, 600);
    later(() => launchGentleFirework(W * 0.25, H * 0.24), 950);
  }

  const EX_LETTER =
    'Hai, selamat menyambut tahun baru 2027 🌙✨\n\n' +
    'Mungkin jalan kita sekarang sudah berbeda, dan cara kita saling menyapa pun tidak lagi sama seperti dulu. Tapi aku tetap bersyukur karena kita pernah saling mengenal dan berbagi banyak cerita yang berarti.\n\n' +
    'Terima kasih untuk semua kenangan baik, pelajaran, dan waktu yang pernah ada. Maaf juga kalau dulu masih ada salah atau hal yang belum sempat terucap dengan baik.\n\n' +
    'Di tahun 2027 ini, aku cuma mau mendoakan yang terbaik untukmu—semoga kamu selalu sehat, bahagia, dikelilingi orang-orang baik, dan semua hal yang sedang kamu perjuangkan bisa terwujud satu per satu 🤍✨';

  function runScene2() {
    clearTimers();
    showScene(2);
    letterContentEl.textContent = '';
    letterScrollEl.scrollTop = 0;
    toFinaleBtn.classList.add('hidden');

    launchGentleFirework(W * 0.5, H * 0.18);

    const chars = Array.from(EX_LETTER);
    let idx = 0;

    function typeChar() {
      if (idx >= chars.length) {
        toFinaleBtn.classList.remove('hidden');
        later(() => runScene3(), isAutoMode ? 1900 : 3000);
        return;
      }
      const ch = chars[idx];
      letterContentEl.textContent += ch;
      letterScrollEl.scrollTop = letterScrollEl.scrollHeight;
      idx++;
      const delay = ch === '\n' ? 240 : (ch === ',' || ch === '.' ? 130 : 30);
      later(typeChar, delay);
    }

    later(typeChar, 520);
  }

  function runScene3() {
    clearTimers();
    showScene(3);
    releaseSkyLantern(4);
    later(() => launchGentleFirework(W * 0.22, H * 0.24), 280);
    later(() => launchGentleFirework(W * 0.78, H * 0.22), 680);
  }

  openLetterBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!audio.isPlaying) {
      syncAudioIcon(audio.start());
    }
    runScene2();
  });

  toFinaleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    runScene3();
  });

  audioBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    syncAudioIcon(audio.toggle());
  });

  replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeWishes();
    runScene1();
  });

  /* ==================== 4. WISHES MODAL & SKY LANTERN RELEASE ==================== */
  const wishesModal = document.getElementById('wishes-modal');
  const wishesBackdrop = document.getElementById('wishes-backdrop');
  const wishesCloseBtn = document.getElementById('wishes-close-btn');
  const wishesDoneBtn = document.getElementById('wishes-done-btn');
  const openWishesBtn = document.getElementById('open-wishes-btn');
  const releaseLanternBtn = document.getElementById('release-lantern-btn');
  const modalLanternBtn = document.getElementById('modal-lantern-btn');

  function openWishes() {
    wishesModal.classList.remove('hidden');
  }

  function closeWishes() {
    wishesModal.classList.add('hidden');
  }

  openWishesBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openWishes();
  });
  wishesBackdrop.addEventListener('click', closeWishes);
  wishesCloseBtn.addEventListener('click', closeWishes);
  wishesDoneBtn.addEventListener('click', closeWishes);

  releaseLanternBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    releaseSkyLantern(5);
    audio.playLanternBell();
    launchGentleFirework(W * (0.25 + Math.random() * 0.5), H * 0.22);
  });

  modalLanternBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeWishes();
    releaseSkyLantern(6);
    audio.playLanternBell();
    launchGentleFirework(W * 0.5, H * 0.2);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !wishesModal.classList.contains('hidden')) {
      closeWishes();
    }
  });

  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, .greeting-card, .wishes-sheet')) return;
    explodeGentleFirework(e.clientX, e.clientY);
  });

  /* ==================== 5. BOOT ==================== */
  window.addEventListener('resize', resize);
  resize();
  runScene1();
  requestAnimationFrame(drawScene);
})();
