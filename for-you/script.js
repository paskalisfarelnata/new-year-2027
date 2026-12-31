/* ==========================================================================
   HAPPY NEW YEAR 2027 — ROMANTIC "BUAT KAMU" ENGINE
   1. Procedural Twilight City Nightscape + Bokeh Rings + Pastel Fireworks
      + Floating Sakura Petals & Pink Hearts (HTML Canvas)
   2. Romantic Music-Box & Warm Felt Piano Ballad (100% Offline Web Audio)
   3. 3-Scene Story Flow (Opening Envelope -> Typewriter Letter -> Finale)
      + Interactive Polaroid Memories Gallery (with custom photo upload!)
   ========================================================================== */

(() => {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const isAutoMode = params.get('auto') === '1';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== 1. ROMANTIC MUSIC-BOX WEB AUDIO BALLAD ==================== */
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

  // Sentimental slow romantic ballad in G Major (76 BPM)
  const BALLAD = {
    bpm: 76,
    totalBeats: 32,
    chords: [
      { beat: 0,  bass: 'G2', pad: ['G3', 'B3', 'D4', 'F#4'], arp: ['G4', 'B4', 'D5', 'F#5'] }, // Gmaj7
      { beat: 4,  bass: 'F#2', pad: ['F#3', 'A3', 'D4', 'F#4'], arp: ['F#4', 'A4', 'D5', 'F#5'] }, // D/F#
      { beat: 8,  bass: 'E2', pad: ['E3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] }, // Em7
      { beat: 12, bass: 'C2', pad: ['C3', 'G3', 'B3', 'E4'], arp: ['E4', 'G4', 'B4', 'E5'] }, // Cmaj7
      { beat: 16, bass: 'A2', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['E4', 'A4', 'C5', 'E5'] }, // Am7
      { beat: 20, bass: 'D2', pad: ['D3', 'A3', 'C4', 'F#4'], arp: ['F#4', 'A4', 'C5', 'D5'] }, // D7
      { beat: 24, bass: 'C2', pad: ['C3', 'G3', 'B3', 'D4'], arp: ['E4', 'G4', 'B4', 'D5'] }, // Cmaj9
      { beat: 28, bass: 'D2', pad: ['D3', 'F#3', 'A3', 'D4'], arp: ['F#4', 'A4', 'D5', 'F#5'] }  // D
    ],
    melody: [
      [0, 'B4', 1.5], [1.5, 'D5', 0.5], [2, 'G5', 1.5], [3.5, 'F#5', 0.5],
      [4, 'F#5', 1.5], [5.5, 'E5', 0.5], [6, 'D5', 2],
      [8, 'B4', 1], [9, 'D5', 1], [10, 'E5', 1.5], [11.5, 'D5', 0.5],
      [12, 'B4', 1.5], [13.5, 'A4', 0.5], [14, 'G4', 2],
      [16, 'C5', 1.5], [17.5, 'B4', 0.5], [18, 'A4', 1], [19, 'E5', 1],
      [20, 'D5', 1.5], [21.5, 'C5', 0.5], [22, 'A4', 2],
      [24, 'B4', 1], [25, 'D5', 1], [26, 'G5', 1.5], [27.5, 'F#5', 0.5],
      [28, 'E5', 1], [29, 'D5', 1], [30, 'D5', 2]
    ]
  };

  class RomanticAudioEngine {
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

        // Soft dreamy stereo hall reverb
        const len = Math.floor(this.ctx.sampleRate * 2.6);
        const ir = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const data = ir.getChannelData(ch);
          for (let i = 0; i < len; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
          }
        }
        const conv = this.ctx.createConvolver();
        conv.buffer = ir;
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2600;
        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.42;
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
      this.master.gain.setTargetAtTime(0.6, now, 0.4);
      this.nextTime = now + 0.05;
      if (!this.timer) {
        this.timer = window.setInterval(() => this.tick(), 70);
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
      const spb = 60 / BALLAD.bpm;
      const stepDur = spb * 0.5; // 8th-note steps
      const totalSteps = BALLAD.totalBeats * 2;
      while (this.nextTime < this.ctx.currentTime + 0.24) {
        const beat = (this.step % totalSteps) * 0.5;
        this.schedule(beat, this.nextTime, spb);
        this.nextTime += stepDur;
        this.step = (this.step + 1) % totalSteps;
      }
    }

    schedule(beat, time, spb) {
      for (let i = 0; i < BALLAD.chords.length; i++) {
        const c = BALLAD.chords[i];
        if (Math.abs(c.beat - beat) < 0.001) {
          this.playWarmString(c.pad, time, 4 * spb);
          this.playPianoNote(noteFreq(c.bass), time, 3.8 * spb, 0.16);
        }
      }
      // Gentle music-box arpeggio on every 8th note
      let chord = BALLAD.chords[0];
      for (let i = 0; i < BALLAD.chords.length; i++) {
        if (BALLAD.chords[i].beat <= beat + 0.001) chord = BALLAD.chords[i];
      }
      const arpNote = chord.arp[Math.round(beat * 2) % chord.arp.length];
      this.playMusicBox(noteFreq(arpNote), time, spb * 1.4, 0.045);

      // Tender melody
      for (let i = 0; i < BALLAD.melody.length; i++) {
        const [mb, n, db] = BALLAD.melody[i];
        if (Math.abs(mb - beat) < 0.001) {
          this.playPianoNote(noteFreq(n), time, db * spb * 1.15, 0.14);
          this.playMusicBox(noteFreq(n) * 2, time, db * spb * 0.9, 0.032);
        }
      }
    }

    playWarmString(notes, time, dur) {
      notes.forEach((n, idx) => {
        const osc = this.ctx.createOscillator();
        const flt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(noteFreq(n), time);
        osc.detune.setValueAtTime((idx - 1.5) * 6, time);
        flt.type = 'lowpass';
        flt.frequency.value = 720;
        const atk = time + Math.min(0.6, dur * 0.3);
        const rel = Math.max(atk + 0.05, time + dur - 0.5);
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(0.042, atk);
        g.gain.linearRampToValueAtTime(0.034, rel);
        g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.2);
        osc.connect(flt);
        flt.connect(g);
        g.connect(this.master);
        g.connect(this.reverbSend);
        osc.start(time);
        osc.stop(time + dur + 0.25);
      });
    }

    playPianoNote(freq, time, dur, vol) {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, time);
      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.18, time);
      g2.gain.exponentialRampToValueAtTime(0.01, time + Math.min(0.5, dur));
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.25);
      osc.connect(g);
      osc2.connect(g2);
      g2.connect(g);
      g.connect(this.master);
      g.connect(this.reverbSend);
      osc.start(time);
      osc2.start(time);
      osc.stop(time + dur + 0.3);
      osc2.stop(time + dur + 0.3);
    }

    playMusicBox(freq, time, dur, vol) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol, time + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(g);
      g.connect(this.master);
      g.connect(this.reverbSend);
      osc.start(time);
      osc.stop(time + dur + 0.05);
    }
  }

  const audio = new RomanticAudioEngine();

  /* ==================== 2. TWILIGHT CITY + BOKEH + FIREWORKS CANVAS ==================== */
  const canvas = document.getElementById('scene-canvas');
  const ctx = canvas.getContext('2d');
  let W = window.innerWidth;
  let H = window.innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);

  const bokehRings = [];
  const stars = [];
  const buildings = [];
  const trafficLights = [];
  const rockets = [];
  const sparks = [];
  const floaters = []; // floating sakura petals & mini pink hearts

  function buildCityscape() {
    stars.length = 0;
    for (let i = 0; i < 85; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.56,
        r: 0.5 + Math.random() * 1.3,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.2
      });
    }

    // Large soft translucent circular bokeh rings drifting in background
    bokehRings.length = 0;
    const ringCount = W < 600 ? 9 : 14;
    for (let i = 0; i < ringCount; i++) {
      bokehRings.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 26 + Math.random() * 68,
        vx: (Math.random() - 0.5) * 10,
        vy: -(5 + Math.random() * 11),
        alpha: 0.06 + Math.random() * 0.11,
        filled: Math.random() < 0.35
      });
    }

    // Tall silhouetted skyscrapers framing a romantic avenue canyon
    buildings.length = 0;
    const sideCount = Math.max(4, Math.floor(W / 110));
    // Left tower canyon
    for (let i = 0; i < sideCount; i++) {
      const bw = W * (0.14 + Math.random() * 0.12);
      const bx = i * (W * 0.095) - bw * 0.25;
      const bh = H * (0.68 - i * 0.11 + Math.random() * 0.08);
      buildings.push(makeBuilding(bx, bw, bh));
    }
    // Right tower canyon
    for (let i = 0; i < sideCount; i++) {
      const bw = W * (0.14 + Math.random() * 0.12);
      const bx = W - (i * (W * 0.095)) - bw * 0.75;
      const bh = H * (0.68 - i * 0.11 + Math.random() * 0.08);
      buildings.push(makeBuilding(bx, bw, bh));
    }

    // Warm orange/red street traffic light streaks & bokeh at avenue bottom
    trafficLights.length = 0;
    for (let i = 0; i < 34; i++) {
      const depth = Math.random();
      trafficLights.push({
        x: W * (0.34 + (Math.random() - 0.5) * (0.32 + depth * 0.48)),
        y: H * (0.68 + depth * 0.3),
        r: 2.5 + depth * 7.5,
        color: Math.random() < 0.55 ? '#ff7b47' : (Math.random() < 0.65 ? '#ff3b5c' : '#ffd17a'),
        phase: Math.random() * Math.PI * 2
      });
    }

    // Floating hearts & petals
    floaters.length = 0;
    const fCount = W < 600 ? 18 : 28;
    for (let i = 0; i < fCount; i++) {
      floaters.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vy: -(12 + Math.random() * 20),
        sway: Math.random() * Math.PI * 2,
        amp: 12 + Math.random() * 18,
        size: 6 + Math.random() * 6,
        isHeart: Math.random() < 0.55,
        alpha: 0.32 + Math.random() * 0.45
      });
    }
  }

  function makeBuilding(x, w, h) {
    const wins = [];
    const cols = Math.max(2, Math.floor(w / 18));
    const rows = Math.max(4, Math.floor(h / 22));
    for (let r = 1; r < rows; r++) {
      for (let c = 1; c < cols; c++) {
        if (Math.random() < 0.24) {
          wins.push({
            rx: c / (cols + 0.5),
            ry: r / (rows + 0.5),
            warm: Math.random() < 0.72
          });
        }
      }
    }
    return { x, w, h, wins };
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildCityscape();
  }

  function launchRomanticFirework(tx, ty) {
    const x = tx ?? W * (0.14 + Math.random() * 0.72);
    const y = ty ?? H * (0.12 + Math.random() * 0.34);
    const palettes = [
      ['#ffffff', '#ff9ecd', '#ffe066'],
      ['#ff7eb6', '#d8a4ff', '#ffffff'],
      ['#ffe066', '#ffb4d6', '#ffffff']
    ];
    rockets.push({
      x: x + (Math.random() - 0.5) * 40,
      y: H + 10,
      tx: x,
      ty: y,
      speed: 440 + Math.random() * 140,
      palette: palettes[Math.floor(Math.random() * palettes.length)],
      trail: []
    });
  }

  function explodeRomanticFirework(x, y, palette) {
    const colors = palette || ['#ffffff', '#ff8ec4', '#ffe066'];
    const count = prefersReduced ? 16 : (W < 600 ? 38 : 54);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = 45 + Math.random() * 125;
      sparks.push({
        x, y,
        px: x, py: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.62 + Math.random() * 0.42,
        size: 1.5 + Math.random() * 1.4
      });
    }
  }

  let elapsed = 0;
  let lastNow = performance.now();
  let fwTimer = 0.7;

  function drawScene(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    elapsed += dt;

    // 1) Dusky Twilight Purple-Indigo Sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0f0d1f');
    sky.addColorStop(0.45, '#1d1834');
    sky.addColorStop(0.76, '#2b1e39');
    sky.addColorStop(1, '#1a1122');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Soft cloudy magenta-amber horizon glow down the city canyon
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.78, 12, W * 0.5, H * 0.78, Math.max(W, H) * 0.55);
    glow.addColorStop(0, 'rgba(255, 132, 92, 0.28)');
    glow.addColorStop(0.42, 'rgba(182, 96, 178, 0.16)');
    glow.addColorStop(1, 'rgba(15, 13, 31, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 2) Twinkling stars
    for (const s of stars) {
      const a = 0.25 + 0.65 * Math.abs(Math.sin(elapsed * s.speed + s.phase));
      ctx.fillStyle = `rgba(255, 245, 252, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3) Silhouetted Twilight Skyscrapers + Warm Windows
    for (const b of buildings) {
      const top = H - b.h;
      ctx.fillStyle = '#0d0b19';
      ctx.fillRect(b.x, top, b.w, b.h);
      ctx.strokeStyle = 'rgba(255, 195, 230, 0.08)';
      ctx.lineWidth = 1;
      ctx.strokeRect(b.x, top, b.w, b.h);

      for (const w of b.wins) {
        ctx.fillStyle = w.warm ? 'rgba(255, 210, 145, 0.34)' : 'rgba(215, 225, 255, 0.22)';
        ctx.fillRect(b.x + w.rx * b.w, top + w.ry * b.h, 4, 6);
      }
    }

    // 4) Warm Orange & Red Street Traffic Bokeh below
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const tl of trafficLights) {
      const pulse = 0.45 + 0.35 * Math.sin(elapsed * 2 + tl.phase);
      const rg = ctx.createRadialGradient(tl.x, tl.y, 0.5, tl.x, tl.y, tl.r * 2.4);
      rg.addColorStop(0, tl.color);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = pulse * 0.55;
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(tl.x, tl.y, tl.r * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5) Drifting Translucent White Circular Bokeh Rings
    for (const b of bokehRings) {
      if (!prefersReduced) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y < -b.r * 1.5) { b.y = H + b.r; b.x = Math.random() * W; }
        if (b.x < -b.r) b.x = W + b.r;
        if (b.x > W + b.r) b.x = -b.r;
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      if (b.filled) {
        ctx.fillStyle = `rgba(255, 240, 250, ${(b.alpha * 0.55).toFixed(3)})`;
        ctx.fill();
      } else {
        ctx.strokeStyle = `rgba(255, 240, 250, ${b.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }

    // 6) Romantic Pastel Fireworks
    if (!prefersReduced) {
      fwTimer -= dt;
      if (fwTimer <= 0) {
        launchRomanticFirework();
        fwTimer = (activeScene === 3 ? 0.85 : 1.45) + Math.random() * 0.9;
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
        explodeRomanticFirework(r.tx, r.ty, r.palette);
        rockets.splice(i, 1);
        continue;
      }
      r.x += (dx / dist) * step;
      r.y += (dy / dist) * step;

      ctx.strokeStyle = 'rgba(255, 224, 242, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      r.trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.px = p.x;
      p.py = p.y;
      p.vx *= Math.pow(0.945, dt * 60);
      p.vy *= Math.pow(0.945, dt * 60);
      p.vy += 64 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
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

    // 7) Floating Mini Pink Hearts & Sakura Petals
    for (const f of floaters) {
      if (!prefersReduced) {
        f.y += f.vy * dt;
        if (f.y < -20) {
          f.y = H + 20;
          f.x = Math.random() * W;
        }
      }
      const fx = f.x + Math.sin(elapsed * 1.4 + f.sway) * f.amp;
      ctx.save();
      ctx.globalAlpha = f.alpha;
      ctx.translate(fx, f.y);
      if (f.isHeart) {
        ctx.fillStyle = '#ff85b8';
        ctx.font = `${Math.round(f.size + 4)}px sans-serif`;
        ctx.fillText('♥', 0, 0);
      } else {
        ctx.rotate(Math.sin(elapsed + f.sway) * 0.7);
        ctx.fillStyle = '#ffd6ea';
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size * 0.65, f.size * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    requestAnimationFrame(drawScene);
  }

  /* ==================== 3. 3-SCENE ROMANTIC STORY CONTROLLER ==================== */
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

  // Scene 1 typewriter ("Buat kamu, my special person 🫶")
  function runScene1() {
    clearTimers();
    showScene(1);
    introTypedEl.innerHTML = '';

    const segments = [
      { text: 'Buat kamu, ', italic: false },
      { text: 'my special person', italic: true },
      { text: ' 🫶', italic: false }
    ];

    let segIdx = 0;
    let charIdx = 0;
    let currentSpan = null;

    function typeNext() {
      if (segIdx >= segments.length) {
        if (isAutoMode) {
          later(() => runScene2(), 1600);
        }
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
      later(typeNext, 62);
    }

    later(typeNext, 650);
    later(() => launchRomanticFirework(W * 0.25, H * 0.22), 900);
    later(() => launchRomanticFirework(W * 0.78, H * 0.26), 1700);
  }

  // Scene 2 long Indonesian romantic letter typewriter
  const LOVE_LETTER =
    'Aku berharap di tahun 2027, kita masih menjadi dua orang yang saling mencintai, saling menjaga, saling memahami, dan saling menguatkan satu sama lain 🫂💞\n\n' +
    'Terima kasih sudah bertahan sejauh ini, maaf kalau selama bersamaku masih banyak kurangnya. Semoga pergantian tahun ini bukan menjadi akhir dari cerita kita, melainkan awal dari perjalanan yang lebih indahhh 🌍💐\n\n' +
    'Aku mau kita tetap jadi kita, bukan cuma di tahun 2027, tapi sampai tahun-tahun berikutnya. Semoga semua doa baik kita satu per satu terwujud, dan langkah kita selalu dipermudah bersama ✨🤍';

  function runScene2() {
    clearTimers();
    showScene(2);
    letterContentEl.textContent = '';
    letterScrollEl.scrollTop = 0;
    toFinaleBtn.classList.add('hidden');

    launchRomanticFirework(W * 0.5, H * 0.18);

    const chars = Array.from(LOVE_LETTER);
    let idx = 0;

    function typeChar() {
      if (idx >= chars.length) {
        toFinaleBtn.classList.remove('hidden');
        // Auto-advance gracefully into the romantic finale after a warm pause
        later(() => runScene3(), isAutoMode ? 1800 : 2800);
        return;
      }
      const ch = chars[idx];
      letterContentEl.textContent += ch;
      letterScrollEl.scrollTop = letterScrollEl.scrollHeight;
      idx++;
      const delay = ch === '\n' ? 260 : (ch === ',' || ch === '.' ? 140 : 34);
      later(typeChar, delay);
    }

    later(typeChar, 550);
  }

  // Scene 3 Finale Card + Synchronized Fireworks Burst
  function runScene3() {
    clearTimers();
    showScene(3);
    later(() => launchRomanticFirework(W * 0.22, H * 0.24), 250);
    later(() => launchRomanticFirework(W * 0.78, H * 0.2), 600);
    later(() => launchRomanticFirework(W * 0.5, H * 0.16), 1100);
  }

  openLetterBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!audio.isPlaying) {
      const ok = audio.start();
      syncAudioIcon(ok);
    }
    runScene2();
  });

  toFinaleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    runScene3();
  });

  audioBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const playing = audio.toggle();
    syncAudioIcon(playing);
  });

  replayBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeMemories();
    runScene1();
  });

  // Tap sky anywhere for extra romantic pastel fireworks
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, label, input, .greeting-card, .memories-sheet')) return;
    explodeRomanticFirework(e.clientX, e.clientY);
  });

  /* ==================== 4. INTERACTIVE POLAROID MEMORIES GALLERY ==================== */
  const memoriesModal = document.getElementById('memories-modal');
  const memoriesBackdrop = document.getElementById('memories-backdrop');
  const memoriesCloseBtn = document.getElementById('memories-close-btn');
  const memoriesDoneBtn = document.getElementById('memories-done-btn');
  const openMemoriesBtn = document.getElementById('open-memories-btn');
  const memoriesGrid = document.getElementById('memories-grid');
  const memoryFileInput = document.getElementById('memory-file-input');
  const photoLightbox = document.getElementById('photo-lightbox');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  const memories = [
    {
      imgUrl: 'memories/memory-1.jpg',
      pos: '50% 42%',
      caption: 'Malam indah berdua 🌙✨',
      date: '2026',
      tilt: '-2deg'
    },
    {
      imgUrl: 'memories/memory-2.jpg',
      pos: '50% 50%',
      caption: 'Tawa & pose paling lucu 🫂💞',
      date: '2026',
      tilt: '1.8deg'
    },
    {
      imgUrl: 'memories/memory-3.jpg',
      pos: '50% 35%',
      caption: 'Momen bareng yang selalu diingat 🌷',
      date: '2026',
      tilt: '-1.5deg'
    },
    {
      imgUrl: 'memories/memory-4.jpg',
      pos: '50% 35%',
      caption: 'Menuju 2027 tetap bersamamu 💘',
      date: '01 Jan 2027',
      tilt: '2deg'
    }
  ];

  function openLightbox(m) {
    if (!m.imgUrl || !photoLightbox) return;
    lightboxImg.src = m.imgUrl;
    lightboxImg.alt = m.caption;
    lightboxCaption.textContent = `${m.caption} — ${m.date}`;
    photoLightbox.classList.remove('hidden');
  }

  function closeLightbox() {
    if (photoLightbox) photoLightbox.classList.add('hidden');
  }

  function renderMemories() {
    memoriesGrid.innerHTML = '';
    memories.forEach((m) => {
      const card = document.createElement('figure');
      card.className = 'polaroid-card';
      card.style.setProperty('--tilt', m.tilt);

      const photo = document.createElement('div');
      photo.className = 'polaroid-photo';

      if (m.imgUrl) {
        const img = document.createElement('img');
        img.src = m.imgUrl;
        img.alt = m.caption;
        img.loading = 'lazy';
        if (m.pos) img.style.setProperty('--pos', m.pos);
        photo.appendChild(img);
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          openLightbox(m);
        });
      } else {
        const art = document.createElement('div');
        art.className = 'polaroid-art';
        art.style.background = m.gradient;
        art.innerHTML = `<span>${m.emoji}</span><small>${m.tag}</small>`;
        photo.appendChild(art);
      }

      const cap = document.createElement('figcaption');
      cap.className = 'polaroid-caption';
      cap.textContent = m.caption;

      const dtEl = document.createElement('div');
      dtEl.className = 'polaroid-date';
      dtEl.textContent = m.date;

      card.append(photo, cap, dtEl);
      memoriesGrid.appendChild(card);
    });
  }

  function openMemories() {
    memoriesModal.classList.remove('hidden');
  }

  function closeMemories() {
    closeLightbox();
    memoriesModal.classList.add('hidden');
  }

  openMemoriesBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openMemories();
  });
  memoriesBackdrop.addEventListener('click', closeMemories);
  memoriesCloseBtn.addEventListener('click', closeMemories);
  memoriesDoneBtn.addEventListener('click', closeMemories);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (photoLightbox && !photoLightbox.classList.contains('hidden')) {
        closeLightbox();
      } else if (!memoriesModal.classList.contains('hidden')) {
        closeMemories();
      }
    }
  });

  memoryFileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file, i) => {
      const url = URL.createObjectURL(file);
      memories.unshift({
        imgUrl: url,
        caption: 'Kenangan Spesial Kita 💖',
        date: '2026 → 2027',
        tilt: i % 2 === 0 ? '-1.8deg' : '1.9deg'
      });
    });
    renderMemories();
    memoryFileInput.value = '';
  });

  /* ==================== 5. BOOT ==================== */
  window.addEventListener('resize', resize);
  resize();
  renderMemories();
  runScene1();
  requestAnimationFrame(drawScene);
})();
