/* ==========================================================================
   NEON GALAXY — NEW YEAR 2027 CELEBRATION ENGINE (FINAL POLISH)
   Cinema-Grade Vanilla JS Engine:
   1. Theme Palettes & Adaptive Performance Config
   2. Web Audio API Synthesizer (Ambient Pad, Sparkling Arpeggio, Celebration SFX)
   3. Multi-Layer Canvas Engine:
      - Parallax Nebula, Twinkling Stars, Hyperspace Warp Intro Burst, Meteors
      - 6-Pattern Fireworks with Multi-Point Curved Trails, Core Glow, Flash Bloom,
        Ascending Ember Plumes, Secondary Glitter Crackles & Click Ripples
      - 3D Metallic Foil Confetti (Ribbons & Diamonds with Specular Glint)
      - Swap-Pop Pools + Tab Visibility Throttling for Locked 60fps
   4. Exact WIB Countdown (Jan 1, 2027 00:00 UTC+7) + Progress Bar
   5. Spring-Damped 3D Tilt Cards, Scroll Progress Beam, Modal, Wishes & Messages
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const isDemoMode = new URLSearchParams(window.location.search).get('demo') === '1';
  const isSmallScreen = () => window.innerWidth < 768;
  const allowCustomCursor = () => !isDemoMode && !prefersReducedMotion && !isTouchDevice && window.innerWidth > 900;

  /* ==================== 1. THEME PALETTES ==================== */
  const THEMES = {
    'cyber-blue': {
      nebulaA: 'rgba(0, 195, 255, 0.17)',
      nebulaB: 'rgba(138, 66, 255, 0.15)',
      nebulaC: 'rgba(255, 46, 151, 0.10)',
      hues: [190, 205, 275, 325, 45],
      confetti: ['#00d4ff', '#38f6ff', '#9b4dff', '#ff2e97', '#ffd166', '#ffffff'],
      cursorColor: '#38f6ff',
      footerColors: ['#00d4ff', '#9b4dff', '#ffd166', '#ffffff']
    },
    'purple-galaxy': {
      nebulaA: 'rgba(176, 82, 255, 0.20)',
      nebulaB: 'rgba(255, 56, 168, 0.15)',
      nebulaC: 'rgba(0, 224, 255, 0.11)',
      hues: [275, 310, 335, 192, 48],
      confetti: ['#b967ff', '#ff3cac', '#00e5ff', '#ff77e9', '#ffe066', '#ffffff'],
      cursorColor: '#ff3cac',
      footerColors: ['#b967ff', '#ff3cac', '#00e5ff', '#ffffff']
    },
    'golden-celebration': {
      nebulaA: 'rgba(255, 195, 65, 0.18)',
      nebulaB: 'rgba(255, 92, 138, 0.14)',
      nebulaC: 'rgba(148, 78, 255, 0.10)',
      hues: [42, 32, 52, 342, 285],
      confetti: ['#ffd166', '#ff9f1c', '#ff4d8d', '#fff0a6', '#ffffff', '#c77dff'],
      cursorColor: '#ffd166',
      footerColors: ['#ffd166', '#ff9f1c', '#ff4d8d', '#ffffff']
    }
  };

  let currentThemeKey = 'cyber-blue';
  let hasEntered = false;
  let celebrationBoostTimer = 0;
  let warpSpeed = 0;

  /* ==================== 2. MOTIVATIONAL 2027 MESSAGES ==================== */
  const NEW_YEAR_MESSAGES = [
    "Your next chapter deserves your best energy.",
    "Don't be afraid to start over. This time, you're not starting from zero.",
    "Make memories, chase dreams, and enjoy every little moment.",
    "May your courage be stronger than your fear.",
    "A new year means new opportunities. Make every second count.",
    "Small consistent steps in 2027 will build the future you once only imagined.",
    "Let go of what weighed you down—your brightest orbit starts right now.",
    "Believe in the quiet work you put in; this is the year it shines.",
    "Stay curious, stay kind, and stay fearless in the pursuit of what lights your soul.",
    "You are closer than you think. Keep moving forward with grace and fire.",
    "May 2027 surprise you with doors you didn't even know were waiting for you.",
    "Write a story this year that your future self will be proud to read."
  ];

  let lastMessageIdx = -1;

  /* ==================== 3. WEB AUDIO API NEW YEAR SOUNDTRACK ENGINE ==================== */
  // Note frequency helper (A4 = 440Hz)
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

  // Track 1: Iconic "Auld Lang Syne — 2027 Neon Galaxy Anthem" (F Major, 88 BPM, 16-bar Verse + Chorus)
  // Each melody item: [beatOffset, noteName, durationBeats]
  const TRACK_AULD_LANG_SYNE = {
    id: 'auld-lang-syne',
    title: 'Auld Lang Syne — 2027 Neon Anthem',
    bpm: 88,
    totalBeats: 64,
    // 16 bars × 4 beats (bar 0..15)
    chords: [
      { beat: 0,  bass: 'F2',  pad: ['F3', 'A3', 'C4', 'E4'],  arp: ['F4', 'A4', 'C5', 'F5'] }, // Fmaj7
      { beat: 4,  bass: 'C2',  pad: ['C3', 'G3', 'Bb3', 'E4'], arp: ['E4', 'G4', 'C5', 'E5'] }, // C7
      { beat: 8,  bass: 'D2',  pad: ['D3', 'A3', 'C4', 'F4'],  arp: ['D4', 'F4', 'A4', 'C5'] }, // Dm7
      { beat: 12, bass: 'Bb1', pad: ['Bb2', 'F3', 'A3', 'D4'], arp: ['D4', 'F4', 'A4', 'D5'] }, // Bbmaj7
      { beat: 16, bass: 'F2',  pad: ['F3', 'A3', 'C4', 'F4'],  arp: ['C4', 'F4', 'A4', 'C5'] }, // F
      { beat: 20, bass: 'G2',  pad: ['G3', 'Bb3', 'D4', 'F4'], arp: ['G4', 'Bb4', 'D5', 'F5'] }, // Gm7
      { beat: 22, bass: 'C2',  pad: ['C3', 'G3', 'Bb3', 'E4'], arp: ['G4', 'Bb4', 'C5', 'E5'] }, // C7
      { beat: 24, bass: 'D2',  pad: ['D3', 'F3', 'A3', 'C4'],  arp: ['F4', 'A4', 'D5', 'F5'] }, // Dm7
      { beat: 26, bass: 'Bb1', pad: ['Bb2', 'F3', 'A3', 'D4'], arp: ['D4', 'F4', 'Bb4', 'D5'] }, // Bbmaj7
      { beat: 28, bass: 'F2',  pad: ['F3', 'A3', 'C4', 'G4'],  arp: ['F4', 'A4', 'C5', 'G5'] }, // Fadd9
      // Chorus Lift (bars 8..15)
      { beat: 32, bass: 'F2',  pad: ['F3', 'A3', 'C4', 'E4'],  arp: ['F4', 'A4', 'C5', 'F5'] }, // Fmaj7
      { beat: 36, bass: 'C2',  pad: ['C3', 'G3', 'C4', 'E4'],  arp: ['G4', 'C5', 'E5', 'G5'] }, // C
      { beat: 40, bass: 'D2',  pad: ['D3', 'A3', 'C4', 'F4'],  arp: ['F4', 'A4', 'C5', 'F5'] }, // Dm7
      { beat: 44, bass: 'Bb1', pad: ['Bb2', 'F3', 'A3', 'D4'], arp: ['D4', 'F4', 'A4', 'D5'] }, // Bbmaj7
      { beat: 48, bass: 'F2',  pad: ['F3', 'A3', 'C4', 'F4'],  arp: ['A4', 'C5', 'F5', 'A5'] }, // F
      { beat: 52, bass: 'G2',  pad: ['G3', 'Bb3', 'D4', 'F4'], arp: ['G4', 'Bb4', 'D5', 'F5'] }, // Gm7
      { beat: 54, bass: 'C2',  pad: ['C3', 'G3', 'Bb3', 'E4'], arp: ['G4', 'C5', 'E5', 'G5'] }, // C7
      { beat: 56, bass: 'Bb1', pad: ['Bb2', 'F3', 'A3', 'D4'], arp: ['F4', 'A4', 'D5', 'F5'] }, // Bbmaj7
      { beat: 58, bass: 'C2',  pad: ['C3', 'G3', 'Bb3', 'E4'], arp: ['E4', 'G4', 'C5', 'E5'] }, // C7
      { beat: 60, bass: 'F2',  pad: ['F3', 'A3', 'C4', 'E4'],  arp: ['F4', 'A4', 'C5', 'F5'] }  // Fmaj7
    ],
    melody: [
      // Verse: "Should auld acquaintance be forgot..."
      [0, 'F4', 1.5], [1.5, 'F4', 0.5], [2, 'F4', 1], [3, 'A4', 1],
      [4, 'G4', 1.5], [5.5, 'F4', 0.5], [6, 'G4', 1], [7, 'A4', 1],
      [8, 'F4', 1.5], [9.5, 'F4', 0.5], [10, 'A4', 1], [11, 'C5', 1],
      [12, 'D5', 2.8], [15, 'D5', 1],
      [16, 'C5', 1.5], [17.5, 'A4', 0.5], [18, 'A4', 1], [19, 'F4', 1],
      [20, 'G4', 1.5], [21.5, 'F4', 0.5], [22, 'G4', 1], [23, 'A4', 0.5], [23.5, 'G4', 0.5],
      [24, 'F4', 1.5], [25.5, 'D4', 0.5], [26, 'D4', 1], [27, 'C4', 1],
      [28, 'F4', 2.8], [31, 'D5', 1],
      // Chorus: "For auld lang syne, my dear..."
      [32, 'C5', 1.5], [33.5, 'A4', 0.5], [34, 'A4', 1], [35, 'F4', 1],
      [36, 'G4', 1.5], [37.5, 'F4', 0.5], [38, 'G4', 1], [39, 'D5', 1],
      [40, 'C5', 1.5], [41.5, 'A4', 0.5], [42, 'A4', 1], [43, 'C5', 1],
      [44, 'D5', 2.8], [47, 'F5', 1],
      [48, 'C5', 1.5], [49.5, 'A4', 0.5], [50, 'A4', 1], [51, 'F4', 1],
      [52, 'G4', 1.5], [53.5, 'F4', 0.5], [54, 'G4', 1], [55, 'A4', 0.5], [55.5, 'G4', 0.5],
      [56, 'F4', 1.5], [57.5, 'D4', 0.5], [58, 'D4', 1], [59, 'C4', 1],
      [60, 'F4', 2.8], [63, 'C4', 1]
    ],
    kickPattern: [0, 2] // Warm cinematic heartbeat on beats 1 & 3
  };

  // Track 2: "Midnight Euphoria — 2027 Festival Synth" (D Major, 114 BPM, uplifting concert celebration)
  const TRACK_MIDNIGHT_EUPHORIA = {
    id: 'midnight-euphoria',
    title: 'Midnight Euphoria — 2027 Festival Synth',
    bpm: 114,
    totalBeats: 32,
    chords: [
      { beat: 0,  bass: 'D2',  pad: ['D3', 'F#3', 'A3', 'C#4'], arp: ['D4', 'F#4', 'A4', 'D5'] }, // Dmaj7
      { beat: 4,  bass: 'A1',  pad: ['A2', 'E3', 'A3', 'C#4'],  arp: ['E4', 'A4', 'C#5', 'E5'] }, // A
      { beat: 8,  bass: 'B1',  pad: ['B2', 'F#3', 'A3', 'D4'],  arp: ['D4', 'F#4', 'B4', 'D5'] }, // Bm7
      { beat: 12, bass: 'G1',  pad: ['G2', 'D3', 'F#3', 'B3'],  arp: ['D4', 'G4', 'B4', 'D5'] }, // Gmaj7
      { beat: 16, bass: 'D2',  pad: ['D3', 'F#3', 'A3', 'E4'],  arp: ['F#4', 'A4', 'D5', 'F#5'] }, // Dadd9
      { beat: 20, bass: 'A1',  pad: ['A2', 'E3', 'B3', 'C#4'],  arp: ['E4', 'A4', 'C#5', 'E5'] }, // Aadd9
      { beat: 24, bass: 'G1',  pad: ['G2', 'D3', 'A3', 'B3'],   arp: ['D4', 'G4', 'B4', 'F#5'] }, // Gmaj9
      { beat: 28, bass: 'A1',  pad: ['A2', 'E3', 'G3', 'C#4'],  arp: ['E4', 'A4', 'C#5', 'G5'] }  // A7
    ],
    melody: [
      [0, 'F#5', 1], [1, 'E5', 0.5], [1.5, 'D5', 1], [2.5, 'A4', 1.5],
      [4, 'E5', 1], [5, 'D5', 0.5], [5.5, 'C#5', 1], [6.5, 'A4', 1.5],
      [8, 'D5', 1], [9, 'E5', 0.5], [9.5, 'F#5', 1.5], [11, 'A5', 1],
      [12, 'G5', 1.5], [13.5, 'F#5', 1], [14.5, 'E5', 1.5],
      [16, 'A5', 1], [17, 'F#5', 0.5], [17.5, 'D5', 1], [18.5, 'F#5', 1.5],
      [20, 'E5', 1], [21, 'C#5', 0.5], [21.5, 'A4', 1], [22.5, 'E5', 1.5],
      [24, 'B4', 0.75], [24.75, 'D5', 0.75], [25.5, 'F#5', 1], [26.5, 'G5', 1.5],
      [28, 'A5', 1.5], [29.5, 'G5', 0.5], [30, 'F#5', 1], [31, 'E5', 1]
    ],
    kickPattern: [0, 1, 2, 3] // Euphoric four-on-the-floor concert pulse
  };

  const TRACKS = [TRACK_AULD_LANG_SYNE, TRACK_MIDNIGHT_EUPHORIA];

  class NeonAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.reverbSend = null;
      this.convolver = null;
      this.noiseBuffer = null;

      this.isPlaying = false;
      this.isMuted = true;
      this.trackIdx = 0;

      // Precision lookahead scheduler state (in quarter-note beats, 0.25 step resolution)
      this.schedulerTimer = null;
      this.nextStepTime = 0;
      this.currentStep = 0; // 1 step = 0.25 beat (16th note)
    }

    getCurrentTrack() {
      return TRACKS[this.trackIdx];
    }

    createReverbImpulse(ctx, seconds = 2.4, decay = 2.8) {
      const length = Math.floor(ctx.sampleRate * seconds);
      const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          data[i] = (Math.random() * 2 - 1) * env;
        }
      }
      return impulse;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();

        // Master compressor prevents any clipping during big firework salvos + music
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.value = -14;
        compressor.knee.value = 18;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.008;
        compressor.release.value = 0.22;
        compressor.connect(this.ctx.destination);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.62;
        this.masterGain.connect(compressor);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0;
        this.musicGain.connect(this.masterGain);

        // Lush arena hall reverb bus
        this.convolver = this.ctx.createConvolver();
        this.convolver.buffer = this.createReverbImpulse(this.ctx, 2.3, 2.9);

        const reverbFilter = this.ctx.createBiquadFilter();
        reverbFilter.type = 'lowpass';
        reverbFilter.frequency.value = 3400;

        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.34;
        this.reverbSend.connect(this.convolver);
        this.convolver.connect(reverbFilter);
        reverbFilter.connect(this.masterGain);

        // Pre-baked firework crackle noise buffer
        const len = Math.floor(this.ctx.sampleRate * 0.25);
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const ch = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    startMusic(resetPosition = false) {
      if (!this.ensureContext()) return false;
      this.isPlaying = true;
      this.isMuted = false;

      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(0.75, now, 0.25);

      if (resetPosition) {
        this.currentStep = 0;
      }
      this.nextStepTime = now + 0.06;

      if (!this.schedulerTimer) {
        this.schedulerTimer = window.setInterval(() => this.schedulerTick(), 65);
      }
      return true;
    }

    stopMusic() {
      this.isPlaying = false;
      this.isMuted = true;
      if (this.ctx && this.musicGain) {
        const now = this.ctx.currentTime;
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setTargetAtTime(0.0001, now, 0.22);
      }
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
    }

    toggleMusic() {
      if (this.isPlaying) {
        this.stopMusic();
        return false;
      }
      return this.startMusic(true);
    }

    nextTrack() {
      this.trackIdx = (this.trackIdx + 1) % TRACKS.length;
      if (this.isPlaying) {
        this.stopMusic();
        this.startMusic(true);
      } else {
        this.startMusic(true);
      }
      return this.getCurrentTrack();
    }

    schedulerTick() {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
      const track = this.getCurrentTrack();
      const secPerBeat = 60 / track.bpm;
      const secPerStep = secPerBeat * 0.25; // 16th-note resolution
      const totalSteps = track.totalBeats * 4;

      // Schedule notes 220ms ahead for rock-solid zero-jitter groove
      while (this.nextStepTime < this.ctx.currentTime + 0.22) {
        const beat = (this.currentStep % totalSteps) * 0.25;
        this.scheduleBeatEvents(track, beat, this.nextStepTime, secPerBeat);
        this.nextStepTime += secPerStep;
        this.currentStep = (this.currentStep + 1) % totalSteps;
      }
    }

    scheduleBeatEvents(track, beat, time, secPerBeat) {
      // 1. Chord Pad + Sub Bass changes
      for (let i = 0; i < track.chords.length; i++) {
        const ch = track.chords[i];
        if (Math.abs(ch.beat - beat) < 0.001) {
          const nextBeat = i + 1 < track.chords.length ? track.chords[i + 1].beat : track.totalBeats;
          const durSec = (nextBeat - ch.beat) * secPerBeat;
          this.playWarmPad(ch.pad, time, durSec);
          this.playWarmBass(ch.bass, time, durSec);
        }
      }

      // 2. Iconic Lead Melody
      for (let i = 0; i < track.melody.length; i++) {
        const [mBeat, note, durBeats] = track.melody[i];
        if (Math.abs(mBeat - beat) < 0.001) {
          this.playConcertLead(noteFreq(note), time, durBeats * secPerBeat);
        }
      }

      // 3. Sparkling Galaxy Arpeggio (on every 8th note)
      if (Math.abs((beat * 2) - Math.round(beat * 2)) < 0.001) {
        let activeChord = track.chords[0];
        for (let i = 0; i < track.chords.length; i++) {
          if (track.chords[i].beat <= beat + 0.001) activeChord = track.chords[i];
          else break;
        }
        const arpIdx = Math.round(beat * 2) % activeChord.arp.length;
        this.playSparklePluck(noteFreq(activeChord.arp[arpIdx]), time, secPerBeat * 0.85);
      }

      // 4. Soft Concert Heartbeat Kick & Shimmer Hi-Hat
      const beatInBar = beat % 4;
      for (let i = 0; i < track.kickPattern.length; i++) {
        if (Math.abs(beatInBar - track.kickPattern[i]) < 0.001) {
          // Slightly lift kick warmth during Chorus (beat >= 32 on Auld Lang Syne)
          const lift = (track.id === 'auld-lang-syne' && beat >= 32) ? 1.15 : 0.85;
          this.playSoftKick(time, lift);
        }
      }
      // Subtle off-beat shimmer chime on beat 1.5 & 3.5 during chorus/festival
      if ((track.id === 'midnight-euphoria' || beat >= 32) && (Math.abs(beatInBar - 0.5) < 0.001 || Math.abs(beatInBar - 2.5) < 0.001)) {
        this.playShimmerTick(time);
      }
    }

    playWarmPad(notes, time, durSec) {
      const ctx = this.ctx;
      notes.forEach((n, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(noteFreq(n), time);
        osc.detune.setValueAtTime((idx - 1.5) * 7, time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(480, time);
        filter.frequency.exponentialRampToValueAtTime(1050, time + Math.min(0.9, durSec * 0.45));
        filter.frequency.exponentialRampToValueAtTime(520, time + durSec);

        const peak = idx % 2 === 0 ? 0.068 : 0.036;
        const attackEnd = time + Math.min(0.32, durSec * 0.25);
        const releaseStart = Math.max(attackEnd + 0.05, time + durSec - 0.28);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(peak, attackEnd);
        gain.gain.linearRampToValueAtTime(peak * 0.85, releaseStart);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.14);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        gain.connect(this.reverbSend);

        osc.start(time);
        osc.stop(time + durSec + 0.16);
      });
    }

    playWarmBass(note, time, durSec) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(noteFreq(note), time);

      filter.type = 'lowpass';
      filter.frequency.value = 260;

      const bassAttack = time + 0.06;
      const bassRelease = Math.max(bassAttack + 0.04, time + durSec - 0.15);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.22, bassAttack);
      gain.gain.linearRampToValueAtTime(0.18, bassRelease);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.08);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start(time);
      osc.stop(time + durSec + 0.12);
    }

    playConcertLead(freq, time, durSec) {
      const ctx = this.ctx;

      // Warm main lead oscillator + glassy upper harmonic bell
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, time);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, time);

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.setValueAtTime(0.22, time);
      osc2Gain.gain.exponentialRampToValueAtTime(0.03, time + Math.min(0.45, durSec));

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, time);
      filter.frequency.exponentialRampToValueAtTime(1400, time + durSec);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.16, time + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.11, time + Math.max(0.08, durSec * 0.65));
      gain.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.18);

      osc1.connect(filter);
      osc2.connect(osc2Gain);
      osc2Gain.connect(filter);
      filter.connect(gain);

      gain.connect(this.musicGain);
      gain.connect(this.reverbSend);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + durSec + 0.22);
      osc2.stop(time + durSec + 0.22);
    }

    playSparklePluck(freq, time, durSec) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.042, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + durSec);

      osc.connect(gain);
      gain.connect(this.musicGain);
      gain.connect(this.reverbSend);

      osc.start(time);
      osc.stop(time + durSec + 0.04);
    }

    playSoftKick(time, lift = 1) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(112, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);

      gain.gain.setValueAtTime(0.18 * lift, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(time);
      osc.stop(time + 0.24);
    }

    playShimmerTick(time) {
      if (!this.noiseBuffer) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 6200;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.022, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      src.start(time);
      src.stop(time + 0.06);
    }

    playBellNote(freq, volume = 0.11, duration = 0.78) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      gain.connect(this.reverbSend);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    }

    playFireworkPop(intensity = 1) {
      if (this.isMuted || !this.ensureContext()) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(132 * intensity, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 0.28);

      gain.gain.setValueAtTime(0.11 * intensity, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.34);

      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1400 + Math.random() * 1300;
        const nGain = this.ctx.createGain();
        nGain.gain.value = 0.07 * intensity;

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.masterGain);
        noise.start(now);
      }
    }

    playCelebrationFanfare() {
      if (!this.ensureContext()) return;
      // Harmonized F-major 9th celebratory sparkle arpeggio (matches Auld Lang Syne!)
      const notes = ['F4', 'A4', 'C5', 'F5', 'G5', 'A5', 'C6'];
      notes.forEach((n, idx) => {
        window.setTimeout(() => {
          this.playBellNote(noteFreq(n), 0.12, 1.25);
        }, idx * 72);
      });
      const prevMuted = this.isMuted;
      this.isMuted = false;
      this.playFireworkPop(1.15);
      window.setTimeout(() => this.playFireworkPop(0.95), 260);
      window.setTimeout(() => this.playFireworkPop(1.1), 540);
      window.setTimeout(() => {
        if (prevMuted && !this.isPlaying) {
          this.isMuted = true;
        }
      }, 940);
    }

    playWishChime() {
      if (!this.ensureContext()) return;
      const notes = ['F5', 'A5', 'C6', 'F6'];
      notes.forEach((n, i) => {
        window.setTimeout(() => this.playBellNote(noteFreq(n), 0.085, 0.9), i * 65);
      });
    }
  }

  const audio = new NeonAudioEngine();

  /* ==================== 4. HIGH-PERFORMANCE CANVAS ENGINE ==================== */
  const galaxyCanvas = document.getElementById('galaxy-canvas');
  const gCtx = galaxyCanvas.getContext('2d');
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const footerCanvas = document.getElementById('footer-canvas');
  const fCtx = footerCanvas ? footerCanvas.getContext('2d') : null;

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let footerW = 300;
  let footerH = 220;

  let mouseNormX = 0;
  let mouseNormY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let scrollY = 0;

  const stars = [];
  const cosmicDust = [];
  const shootingStars = [];
  const rockets = [];
  const sparks = [];
  const flashes = [];
  const shockwaves = [];
  const confettiPieces = [];
  const cursorTrail = [];
  const footerParticles = [];

  // Fast swap-pop helper avoids O(n) splice inside hot 60fps loops
  function swapPop(arr, i) {
    const last = arr.length - 1;
    if (i !== last) arr[i] = arr[last];
    arr.pop();
  }

  function initStars() {
    stars.length = 0;
    const starCount = prefersReducedMotion ? 75 : (isSmallScreen() ? 130 : 230);
    for (let i = 0; i < starCount; i++) {
      const depth = 0.25 + Math.random() * 0.95;
      stars.push({
        x: Math.random() * vw,
        y: Math.random() * vh,
        r: (0.45 + Math.random() * 1.45) * depth,
        depth,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.5,
        tint: Math.random() < 0.24 ? '#8be9ff' : (Math.random() < 0.18 ? '#ffd166' : '#f4f7ff')
      });
    }

    cosmicDust.length = 0;
    const dustCount = prefersReducedMotion ? 12 : (isSmallScreen() ? 22 : 42);
    for (let i = 0; i < dustCount; i++) {
      cosmicDust.push({
        x: Math.random() * vw,
        y: Math.random() * vh,
        vx: (Math.random() - 0.5) * 14,
        vy: -(8 + Math.random() * 18),
        r: 1 + Math.random() * 2.1,
        alpha: 0.18 + Math.random() * 0.44
      });
    }
  }

  function initFooterParticles() {
    if (!footerCanvas || !fCtx) return;
    const rect = footerCanvas.parentElement.getBoundingClientRect();
    footerW = Math.max(300, Math.floor(rect.width));
    footerH = Math.max(220, Math.floor(rect.height));
    footerCanvas.width = Math.floor(footerW * dpr);
    footerCanvas.height = Math.floor(footerH * dpr);
    fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    footerParticles.length = 0;
    const count = prefersReducedMotion ? 20 : (isSmallScreen() ? 34 : 62);
    for (let i = 0; i < count; i++) {
      footerParticles.push({
        x: Math.random() * footerW,
        y: Math.random() * footerH,
        r: 0.8 + Math.random() * 2.1,
        vy: -(6 + Math.random() * 16),
        vx: (Math.random() - 0.5) * 10,
        phase: Math.random() * Math.PI * 2,
        colorIdx: Math.floor(Math.random() * 4)
      });
    }
  }

  function resizeCanvases() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [galaxyCanvas, fxCanvas].forEach((c) => {
      c.width = Math.floor(vw * dpr);
      c.height = Math.floor(vh * dpr);
    });
    gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    syncCursorSupport();
    initStars();
    initFooterParticles();
  }

  /* ---------- Cinema-Grade Fireworks & 6 Patterns ---------- */
  function pickThemeHue() {
    const hues = THEMES[currentThemeKey].hues;
    return hues[Math.floor(Math.random() * hues.length)] + (Math.random() - 0.5) * 18;
  }

  function pushSpark(x, y, vx, vy, hue, decay, gravity, size, options = {}) {
    const maxSparks = isSmallScreen() ? 520 : 980;
    if (sparks.length >= maxSparks) {
      swapPop(sparks, 0);
    }
    sparks.push({
      x,
      y,
      trail: [{ x, y }],
      vx,
      vy,
      hue,
      life: 1,
      decay,
      gravity,
      size,
      twinkle: options.twinkle ?? (Math.random() < 0.35),
      crackle: options.crackle ?? false,
      hotCore: options.hotCore ?? true,
      maxTrail: options.maxTrail ?? (isSmallScreen() ? 4 : 6)
    });
  }

  function createExplosion(x, y, options = {}) {
    const hue = options.hue ?? pickThemeHue();
    const scale = options.scale ?? (0.88 + Math.random() * 0.55);
    const patterns = ['chrysanthemum', 'ring', 'double', 'spiral', 'willow', 'strobe'];
    const pattern = options.pattern || patterns[Math.floor(Math.random() * patterns.length)];

    const mobileFactor = isSmallScreen() ? 0.65 : 1;
    const baseCount = Math.floor((prefersReducedMotion ? 16 : 56) * scale * mobileFactor);

    // Luminous sky flash bloom at burst epicenter
    flashes.push({
      x,
      y,
      r: (72 + Math.random() * 44) * scale,
      hue,
      alpha: 0.42
    });

    // Expanding neon shockwave ring
    shockwaves.push({
      x,
      y,
      r: 4,
      maxR: (74 + Math.random() * 58) * scale,
      hue,
      alpha: 0.78
    });

    if (audio.isPlaying || options.withSound) {
      audio.playFireworkPop(Math.min(1.25, scale));
    }

    if (pattern === 'ring') {
      const n = Math.max(24, Math.floor(baseCount * 0.85));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const spd = (155 + Math.random() * 18) * scale;
        pushSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, hue + (i % 2 ? 32 : 0), 0.76, 68, 2.2);
      }
    } else if (pattern === 'double') {
      const outer = Math.max(28, Math.floor(baseCount * 0.78));
      const inner = Math.max(16, Math.floor(baseCount * 0.45));
      const hue2 = pickThemeHue();
      for (let i = 0; i < outer; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (115 + Math.random() * 115) * scale;
        pushSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, hue, 0.7 + Math.random() * 0.34, 90, 2.1, { crackle: i % 5 === 0 });
      }
      for (let i = 0; i < inner; i++) {
        const a = (i / inner) * Math.PI * 2;
        const spd = (68 + Math.random() * 24) * scale;
        pushSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, hue2, 0.88, 62, 1.9);
      }
    } else if (pattern === 'spiral') {
      const arms = 5;
      const n = Math.max(30, baseCount);
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const a = t * Math.PI * 2 * arms;
        const spd = (55 + t * 175) * scale;
        pushSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, hue + t * 68, 0.68 + Math.random() * 0.3, 60, 2.0);
      }
    } else if (pattern === 'willow') {
      const n = Math.max(28, baseCount);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (48 + Math.random() * 145) * scale;
        pushSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, 44 + (Math.random() - 0.5) * 14, 0.45 + Math.random() * 0.24, 134, 1.95, { crackle: i % 4 === 0, maxTrail: 7 });
      }
    } else if (pattern === 'strobe') {
      const n = Math.max(26, baseCount);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (60 + Math.random() * 165) * scale;
        pushSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, hue + (Math.random() - 0.5) * 40, 0.6 + Math.random() * 0.32, 78, 2.2, { twinkle: true, crackle: i % 3 === 0 });
      }
    } else {
      for (let i = 0; i < baseCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (52 + Math.random() * 172) * scale;
        pushSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, hue + (Math.random() - 0.5) * 28, 0.64 + Math.random() * 0.42, 92, 1.7 + Math.random() * 1.4);
      }
    }
  }

  function launchRocket(targetX, targetY, options = {}) {
    const tx = targetX ?? vw * (0.12 + Math.random() * 0.76);
    const ty = targetY ?? vh * (0.12 + Math.random() * 0.36);
    const startX = tx + (Math.random() - 0.5) * 95;
    rockets.push({
      x: startX,
      y: vh + 12,
      tx,
      ty,
      hue: options.hue ?? pickThemeHue(),
      speed: 540 + Math.random() * 220,
      trail: [],
      emberTick: 0,
      scale: options.scale ?? (0.88 + Math.random() * 0.52)
    });
  }

  function spawnConfettiBurst(count = 75, fromTop = true) {
    if (prefersReducedMotion) return;
    const colors = THEMES[currentThemeKey].confetti;
    const cap = isSmallScreen() ? 140 : 260;
    for (let i = 0; i < count; i++) {
      if (confettiPieces.length >= cap) swapPop(confettiPieces, 0);
      confettiPieces.push({
        x: fromTop ? Math.random() * vw : vw * (0.2 + Math.random() * 0.6),
        y: fromTop ? -12 - Math.random() * 140 : vh * (0.22 + Math.random() * 0.32),
        vx: (Math.random() - 0.5) * (fromTop ? 95 : 275),
        vy: fromTop ? 75 + Math.random() * 135 : -(115 + Math.random() * 215),
        w: 6 + Math.random() * 6,
        h: 3.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        wobble: Math.random() * Math.PI * 2,
        diamond: Math.random() < 0.28,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.08 + Math.random() * 0.08
      });
    }
  }

  function spawnShootingStar() {
    if (prefersReducedMotion) return;
    const startX = Math.random() * vw * 0.85 + vw * 0.1;
    const startY = Math.random() * vh * 0.32;
    const angle = Math.PI * (0.68 + Math.random() * 0.16);
    const speed = 680 + Math.random() * 340;
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 82 + Math.random() * 78,
      life: 1
    });
  }

  /* ---------- Galaxy Background Render (with Hyperspace Warp Burst) ---------- */
  let elapsed = 0;
  let lastTime = performance.now();
  let autoFireworkTimer = 0.6;
  let shootingStarTimer = 2.6;
  let ambientConfettiTimer = 1.4;
  let isPageHidden = false;

  function renderGalaxy(dt) {
    const theme = THEMES[currentThemeKey];
    gCtx.clearRect(0, 0, vw, vh);

    // Smooth pointer parallax easing
    smoothMouseX += (mouseNormX - smoothMouseX) * Math.min(1, dt * 6);
    smoothMouseY += (mouseNormY - smoothMouseY) * Math.min(1, dt * 6);

    const pxOffset = smoothMouseX * 20;
    const pyOffset = smoothMouseY * 15;
    const scrollParallax = scrollY * 0.12;

    // Decay warp speed smoothly
    if (warpSpeed > 0.005) {
      warpSpeed *= Math.pow(0.92, dt * 60);
    } else {
      warpSpeed = 0;
    }

    // Animated nebula clouds
    const nebulas = [
      { x: vw * 0.22 + Math.sin(elapsed * 0.18) * 42 - pxOffset, y: vh * 0.24 - (scrollParallax * 0.38) % vh, r: Math.max(vw, vh) * 0.44, color: theme.nebulaA },
      { x: vw * 0.78 + Math.cos(elapsed * 0.15) * 48 + pxOffset, y: vh * 0.62 - (scrollParallax * 0.28) % vh, r: Math.max(vw, vh) * 0.48, color: theme.nebulaB },
      { x: vw * 0.5 + Math.sin(elapsed * 0.22) * 36, y: vh * 0.42 + pyOffset, r: Math.max(vw, vh) * 0.35, color: theme.nebulaC }
    ];

    for (let i = 0; i < nebulas.length; i++) {
      const n = nebulas[i];
      const grad = gCtx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.r);
      grad.addColorStop(0, n.color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      gCtx.fillStyle = grad;
      gCtx.beginPath();
      gCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      gCtx.fill();
    }

    // Twinkling parallax stars (+ radial warp streaks during intro exit!)
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const sx = (s.x - pxOffset * s.depth + vw * 2) % vw;
      const sy = (s.y - pyOffset * s.depth - scrollParallax * s.depth + vh * 4) % vh;
      const alpha = prefersReducedMotion
        ? 0.65
        : 0.24 + 0.76 * Math.abs(Math.sin(elapsed * s.speed + s.phase));

      gCtx.globalAlpha = alpha;
      if (warpSpeed > 0.02 && !prefersReducedMotion) {
        const dx = sx - cx;
        const dy = sy - cy;
        const streak = warpSpeed * 0.26 * s.depth;
        gCtx.strokeStyle = s.tint;
        gCtx.lineWidth = s.r * 1.1;
        gCtx.lineCap = 'round';
        gCtx.beginPath();
        gCtx.moveTo(sx, sy);
        gCtx.lineTo(sx + dx * streak, sy + dy * streak);
        gCtx.stroke();
      } else {
        gCtx.fillStyle = s.tint;
        gCtx.beginPath();
        gCtx.arc(sx, sy, s.r, 0, Math.PI * 2);
        gCtx.fill();
      }
    }
    gCtx.globalAlpha = 1;

    // Floating cosmic dust particles
    for (let i = 0; i < cosmicDust.length; i++) {
      const d = cosmicDust[i];
      if (!prefersReducedMotion) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y < -10) { d.y = vh + 10; d.x = Math.random() * vw; }
        if (d.x < -10) d.x = vw + 10;
        if (d.x > vw + 10) d.x = -10;
      }
      gCtx.fillStyle = `rgba(255, 255, 255, ${d.alpha})`;
      gCtx.beginPath();
      gCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      gCtx.fill();
    }

    // Shooting stars / meteors
    shootingStarTimer -= dt;
    if (shootingStarTimer <= 0) {
      spawnShootingStar();
      shootingStarTimer = 3.0 + Math.random() * 4.2;
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const m = shootingStars[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt * 1.15;
      if (m.life <= 0) {
        swapPop(shootingStars, i);
        continue;
      }
      const norm = Math.hypot(m.vx, m.vy) || 1;
      const tx = m.x - (m.vx / norm) * m.len;
      const ty = m.y - (m.vy / norm) * m.len;

      const grad = gCtx.createLinearGradient(m.x, m.y, tx, ty);
      grad.addColorStop(0, `rgba(255, 255, 255, ${m.life})`);
      grad.addColorStop(0.35, `rgba(120, 235, 255, ${m.life * 0.72})`);
      grad.addColorStop(1, 'rgba(120, 235, 255, 0)');

      gCtx.strokeStyle = grad;
      gCtx.lineWidth = 2.3;
      gCtx.lineCap = 'round';
      gCtx.beginPath();
      gCtx.moveTo(m.x, m.y);
      gCtx.lineTo(tx, ty);
      gCtx.stroke();
    }
  }

  /* ---------- Foreground Fireworks, Flashes, Trails & Metallic Confetti ---------- */
  function renderFX(dt) {
    fxCtx.clearRect(0, 0, vw, vh);

    if (!prefersReducedMotion) {
      if (celebrationBoostTimer > 0) {
        celebrationBoostTimer -= dt;
        autoFireworkTimer -= dt;
        if (autoFireworkTimer <= 0) {
          launchRocket(undefined, undefined, { scale: 1.05 + Math.random() * 0.42 });
          autoFireworkTimer = 0.24 + Math.random() * 0.2;
        }
      } else if (hasEntered) {
        autoFireworkTimer -= dt;
        if (autoFireworkTimer <= 0) {
          launchRocket();
          autoFireworkTimer = (isSmallScreen() ? 1.7 : 1.18) + Math.random() * 1.1;
        }

        ambientConfettiTimer -= dt;
        if (ambientConfettiTimer <= 0) {
          spawnConfettiBurst(isSmallScreen() ? 2 : 3, true);
          ambientConfettiTimer = 1.2 + Math.random() * 0.9;
        }
      } else {
        autoFireworkTimer -= dt;
        if (autoFireworkTimer <= 0) {
          launchRocket(undefined, vh * (0.14 + Math.random() * 0.26), { scale: 0.78 });
          autoFireworkTimer = 2.1 + Math.random() * 1.5;
        }
      }
    }

    fxCtx.save();
    fxCtx.globalCompositeOperation = 'lighter';

    // Sky flash blooms at firework epicenters
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.alpha -= dt * 1.9;
      f.r += dt * 140;
      if (f.alpha <= 0.01) {
        swapPop(flashes, i);
        continue;
      }
      const g = fxCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, `hsla(${f.hue}, 100%, 88%, ${f.alpha})`);
      g.addColorStop(0.4, `hsla(${f.hue}, 100%, 62%, ${f.alpha * 0.45})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      fxCtx.fillStyle = g;
      fxCtx.beginPath();
      fxCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // Rockets + rising ember plume
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();

      const dx = r.tx - r.x;
      const dy = r.ty - r.y;
      const dist = Math.hypot(dx, dy);
      const step = r.speed * dt;
      if (dist <= step + 6) {
        createExplosion(r.tx, r.ty, { hue: r.hue, scale: r.scale });
        swapPop(rockets, i);
        continue;
      }
      r.x += (dx / dist) * step;
      r.y += (dy / dist) * step;

      // Shed tiny ember sparks during ascent
      r.emberTick += dt;
      if (!prefersReducedMotion && r.emberTick > 0.045) {
        r.emberTick = 0;
        pushSpark(
          r.x,
          r.y,
          (Math.random() - 0.5) * 34,
          20 + Math.random() * 45,
          44,
          2.6,
          90,
          1.2,
          { hotCore: false, maxTrail: 2 }
        );
      }

      fxCtx.strokeStyle = `hsla(${r.hue}, 100%, 75%, 0.88)`;
      fxCtx.lineWidth = 2.4;
      fxCtx.lineCap = 'round';
      fxCtx.beginPath();
      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        if (t === 0) fxCtx.moveTo(pt.x, pt.y);
        else fxCtx.lineTo(pt.x, pt.y);
      }
      fxCtx.lineTo(r.x, r.y);
      fxCtx.stroke();

      fxCtx.fillStyle = '#ffffff';
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // Shockwave rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 8.2);
      sw.alpha -= dt * 1.65;
      if (sw.alpha <= 0.02) {
        swapPop(shockwaves, i);
        continue;
      }
      fxCtx.strokeStyle = `hsla(${sw.hue}, 100%, 74%, ${sw.alpha})`;
      fxCtx.lineWidth = 2;
      fxCtx.beginPath();
      fxCtx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      fxCtx.stroke();
    }

    // Sparks with multi-point curved motion trails + hot core tips + secondary crackle
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      const drag = Math.pow(0.946, dt * 60);
      p.vx *= drag;
      p.vy *= drag;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= p.decay * dt;

      if (p.life <= 0) {
        if (p.crackle && !prefersReducedMotion) {
          // Subtle secondary glitter micro-burst
          for (let c = 0; c < 4; c++) {
            const a = Math.random() * Math.PI * 2;
            const s = 26 + Math.random() * 44;
            pushSpark(p.x, p.y, Math.cos(a) * s, Math.sin(a) * s, 48, 2.4, 70, 1.3, { twinkle: true, hotCore: false, maxTrail: 2 });
          }
        }
        swapPop(sparks, i);
        continue;
      }

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > p.maxTrail) p.trail.shift();

      const flicker = p.twinkle ? (0.5 + 0.5 * Math.sin(elapsed * 28 + i)) : 1;
      const alpha = Math.max(0, p.life * flicker);

      if (p.trail.length >= 2) {
        fxCtx.strokeStyle = `hsla(${p.hue}, 100%, 66%, ${alpha * 0.88})`;
        fxCtx.lineWidth = p.size * Math.max(0.45, p.life);
        fxCtx.lineCap = 'round';
        fxCtx.lineJoin = 'round';
        fxCtx.beginPath();
        fxCtx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let t = 1; t < p.trail.length; t++) {
          fxCtx.lineTo(p.trail[t].x, p.trail[t].y);
        }
        fxCtx.stroke();
      }

      if (p.hotCore && p.life > 0.35) {
        fxCtx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 0.95)})`;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size * 0.52 * p.life, 0, Math.PI * 2);
        fxCtx.fill();
      }
    }

    // Cursor trail particles
    for (let i = cursorTrail.length - 1; i >= 0; i--) {
      const ct = cursorTrail[i];
      ct.x += ct.vx * dt;
      ct.y += ct.vy * dt;
      ct.life -= dt * 2.2;
      if (ct.life <= 0) {
        swapPop(cursorTrail, i);
        continue;
      }
      fxCtx.globalAlpha = ct.life;
      fxCtx.fillStyle = ct.color;
      fxCtx.beginPath();
      fxCtx.arc(ct.x, ct.y, ct.r * ct.life, 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.globalAlpha = 1;
    fxCtx.restore();

    // 3D Metallic Foil Confetti
    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const c = confettiPieces[i];
      c.wobble += dt * 5.4;
      c.vy += 122 * dt;
      c.vx *= Math.pow(0.985, dt * 60);
      c.x += (c.vx + Math.sin(c.wobble) * 30) * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      c.life -= c.decay * dt;

      if (c.life <= 0 || c.y > vh + 24) {
        swapPop(confettiPieces, i);
        continue;
      }

      const cosW = Math.cos(c.wobble);
      const glint = Math.abs(cosW) < 0.24;

      fxCtx.save();
      fxCtx.translate(c.x, c.y);
      fxCtx.rotate(c.rot);
      fxCtx.scale(1, Math.max(0.18, Math.abs(cosW)));
      fxCtx.globalAlpha = Math.min(1, c.life * 1.5);
      fxCtx.fillStyle = glint ? '#ffffff' : c.color;
      if (c.diamond) {
        fxCtx.beginPath();
        fxCtx.moveTo(0, -c.w * 0.55);
        fxCtx.lineTo(c.h * 0.65, 0);
        fxCtx.lineTo(0, c.w * 0.55);
        fxCtx.lineTo(-c.h * 0.65, 0);
        fxCtx.closePath();
        fxCtx.fill();
      } else {
        fxCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      }
      fxCtx.restore();
    }
  }

  /* ---------- Dedicated Footer Star Particles ---------- */
  function renderFooterParticles(dt) {
    if (!fCtx || footerParticles.length === 0) return;
    const colors = THEMES[currentThemeKey].footerColors;

    fCtx.clearRect(0, 0, footerW, footerH);
    for (let i = 0; i < footerParticles.length; i++) {
      const p = footerParticles[i];
      if (!prefersReducedMotion) {
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(elapsed + p.phase) * 6) * dt;
        if (p.y < -8) { p.y = footerH + 8; p.x = Math.random() * footerW; }
        if (p.x < -8) p.x = footerW + 8;
        if (p.x > footerW + 8) p.x = -8;
      }
      const alpha = 0.25 + 0.65 * Math.abs(Math.sin(elapsed * 2 + p.phase));
      fCtx.globalAlpha = alpha;
      fCtx.fillStyle = colors[p.colorIdx % colors.length];
      fCtx.beginPath();
      fCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fCtx.fill();
    }
    fCtx.globalAlpha = 1;
  }

  /* ==================== 5. SPRING-DAMPED 3D TILT ENGINE ==================== */
  const tiltStates = [];

  function initTiltCards() {
    const cards = Array.from(document.querySelectorAll('[data-tilt]'));
    cards.forEach((el) => {
      const state = { el, rx: 0, ry: 0, ty: 0, targetRx: 0, targetRy: 0, targetTy: 0 };
      tiltStates.push(state);

      el.addEventListener('pointermove', (e) => {
        if (!allowCustomCursor()) return;
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        el.style.setProperty('--mx', `${x}px`);
        el.style.setProperty('--my', `${y}px`);
        state.targetRx = ((y / rect.height) - 0.5) * -13;
        state.targetRy = ((x / rect.width) - 0.5) * 13;
        state.targetTy = -6;
      });

      el.addEventListener('pointerleave', () => {
        state.targetRx = 0;
        state.targetRy = 0;
        state.targetTy = 0;
      });
    });
  }

  function updateTiltCards(dt) {
    if (!allowCustomCursor()) return;
    const ease = Math.min(1, dt * 11);
    for (let i = 0; i < tiltStates.length; i++) {
      const s = tiltStates[i];
      const drx = s.targetRx - s.rx;
      const dry = s.targetRy - s.ry;
      const dty = s.targetTy - s.ty;
      if (Math.abs(drx) < 0.01 && Math.abs(dry) < 0.01 && Math.abs(dty) < 0.01) {
        if (s.targetRx === 0 && s.targetRy === 0 && s.targetTy === 0 && s.el.style.transform) {
          s.el.style.transform = '';
        }
        continue;
      }
      s.rx += drx * ease;
      s.ry += dry * ease;
      s.ty += dty * ease;
      s.el.style.transform = `perspective(920px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) translate3d(0, ${s.ty.toFixed(2)}px, 0)`;
    }
  }

  /* ---------- Main Unified RAF Loop ---------- */
  function animate(now) {
    requestAnimationFrame(animate);
    if (isPageHidden) {
      lastTime = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;

    renderGalaxy(dt);
    renderFX(dt);
    renderFooterParticles(dt);
    updateTiltCards(dt);
    updateCursorRing(dt);
  }

  document.addEventListener('visibilitychange', () => {
    isPageHidden = document.hidden;
    if (!isPageHidden) {
      lastTime = performance.now();
    }
  });

  /* ==================== 6. ORBITING SPARKS AROUND "2027" ==================== */
  function populateYearSparks() {
    const host = document.getElementById('year-sparks');
    if (!host) return;
    host.innerHTML = '';
    const count = isSmallScreen() ? 10 : 18;
    const colors = ['var(--neon-2)', 'var(--neon-1)', 'var(--neon-4)', 'var(--neon-gold)'];
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'orbit-spark';
      sp.style.setProperty('--x', `${8 + Math.random() * 84}%`);
      sp.style.setProperty('--y', `${10 + Math.random() * 80}%`);
      sp.style.setProperty('--sz', `${3 + Math.random() * 4.5}px`);
      sp.style.setProperty('--dur', `${2.6 + Math.random() * 3.2}s`);
      sp.style.setProperty('--delay', `${(Math.random() * 2.5).toFixed(2)}s`);
      sp.style.setProperty('--dx', `${(Math.random() - 0.5) * 32}px`);
      sp.style.setProperty('--dy', `${(Math.random() - 0.5) * 34}px`);
      sp.style.setProperty('--spark-color', colors[i % colors.length]);
      host.appendChild(sp);
    }
  }

  /* ==================== 7. LIVE COUNTDOWN (JAN 1, 2027 00:00 WIB) ==================== */
  const TARGET_TIMESTAMP_WIB = Date.parse('2027-01-01T00:00:00+07:00');
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');
  const countdownGrid = document.getElementById('countdown-grid');
  const countdownProgressTrack = document.getElementById('countdown-progress-track');
  const countdownSecBar = document.getElementById('countdown-sec-bar');
  const countdownComplete = document.getElementById('countdown-complete');
  const countdownCaption = document.getElementById('countdown-caption');

  let countdownDoneTriggered = false;
  const prevUnits = { d: '', h: '', m: '', s: '' };

  function setPodValue(el, val, key) {
    if (prevUnits[key] !== val) {
      el.textContent = val;
      if (prevUnits[key] !== '') {
        el.classList.remove('tick-pulse');
        void el.offsetWidth;
        el.classList.add('tick-pulse');
      }
      prevUnits[key] = val;
    }
  }

  function updateCountdown() {
    const diff = TARGET_TIMESTAMP_WIB - Date.now();
    if (diff <= 0) {
      countdownGrid.classList.add('hidden');
      if (countdownProgressTrack) countdownProgressTrack.classList.add('hidden');
      countdownComplete.classList.remove('hidden');
      countdownCaption.textContent = 'HAPPY NEW YEAR 2027 • WIB';
      if (!countdownDoneTriggered && hasEntered) {
        countdownDoneTriggered = true;
        triggerCelebration(false);
      }
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    setPodValue(cdDays, String(days).padStart(2, '0'), 'd');
    setPodValue(cdHours, String(hours).padStart(2, '0'), 'h');
    setPodValue(cdMinutes, String(minutes).padStart(2, '0'), 'm');
    setPodValue(cdSeconds, String(seconds).padStart(2, '0'), 's');

    if (countdownSecBar) {
      const progress = (60 - seconds) / 60;
      countdownSecBar.style.transform = `scaleX(${Math.max(0.03, progress).toFixed(3)})`;
    }
  }

  /* ==================== 8. INTRO TRANSITION (WITH HYPERSPACE WARP) ==================== */
  const introOverlay = document.getElementById('intro-overlay');
  const enterBtn = document.getElementById('enter-btn');
  const mainContent = document.getElementById('main-content');
  const hudNav = document.getElementById('hud-nav');
  const screenFlash = document.getElementById('screen-flash');

  function triggerScreenFlash() {
    if (prefersReducedMotion) return;
    screenFlash.classList.remove('is-flashing');
    void screenFlash.offsetWidth;
    screenFlash.classList.add('is-flashing');
  }

  function enterCelebration() {
    if (hasEntered) return;
    hasEntered = true;

    warpSpeed = 1.65;
    triggerScreenFlash();
    audio.playCelebrationFanfare();

    const spots = [
      [vw * 0.22, vh * 0.26],
      [vw * 0.5, vh * 0.2],
      [vw * 0.78, vh * 0.28],
      [vw * 0.36, vh * 0.42],
      [vw * 0.64, vh * 0.4]
    ];
    spots.forEach(([x, y], idx) => {
      window.setTimeout(() => {
        createExplosion(x, y, { scale: 1.15 + Math.random() * 0.3 });
      }, idx * 110);
    });
    spawnConfettiBurst(isSmallScreen() ? 55 : 95, false);

    introOverlay.classList.add('is-exiting');
    document.documentElement.classList.remove('intro-active');
    document.body.classList.remove('intro-active');
    mainContent.setAttribute('aria-hidden', 'false');

    window.setTimeout(() => {
      mainContent.classList.add('is-entered');
      hudNav.classList.add('is-visible');
      initFooterParticles();
      updateScrollProgress();
    }, 180);

    window.setTimeout(() => {
      introOverlay.classList.add('hidden');
    }, 960);
  }

  enterBtn.addEventListener('click', enterCelebration);

  /* ==================== 9. CELEBRATION BUTTON ==================== */
  const celebrateBtn = document.getElementById('celebrate-btn');
  const celebrationBanner = document.getElementById('celebration-banner');
  let bannerTimeout = null;

  function triggerCelebration(withFanfare = true) {
    triggerScreenFlash();
    celebrationBoostTimer = 6.5;

    if (withFanfare) {
      audio.playCelebrationFanfare();
    }

    const burstCount = isSmallScreen() ? 5 : 8;
    for (let i = 0; i < burstCount; i++) {
      window.setTimeout(() => {
        const bx = vw * (0.12 + Math.random() * 0.76);
        const by = vh * (0.12 + Math.random() * 0.42);
        createExplosion(bx, by, { scale: 1.12 + Math.random() * 0.45 });
      }, i * 125);
    }

    spawnConfettiBurst(isSmallScreen() ? 65 : 120, true);
    window.setTimeout(() => spawnConfettiBurst(isSmallScreen() ? 40 : 75, false), 300);

    celebrationBanner.setAttribute('aria-hidden', 'false');
    celebrationBanner.classList.add('is-visible');
    if (bannerTimeout) clearTimeout(bannerTimeout);
    bannerTimeout = window.setTimeout(() => {
      celebrationBanner.classList.remove('is-visible');
      celebrationBanner.setAttribute('aria-hidden', 'true');
    }, 4500);
  }

  celebrateBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    triggerCelebration(true);
  });

  /* ==================== 10. RANDOM NEW YEAR MESSAGE ==================== */
  const messageBtn = document.getElementById('message-btn');
  const messageAgainBtn = document.getElementById('message-again-btn');
  const messageCardContainer = document.getElementById('message-card-container');
  const randomMessageText = document.getElementById('random-message-text');
  const messageIndexEl = document.getElementById('message-index');

  function showRandomMessage(scrollToCard = true) {
    let idx = Math.floor(Math.random() * NEW_YEAR_MESSAGES.length);
    if (idx === lastMessageIdx) {
      idx = (idx + 1) % NEW_YEAR_MESSAGES.length;
    }
    lastMessageIdx = idx;

    const wasHidden = messageCardContainer.classList.contains('hidden');
    messageCardContainer.classList.remove('hidden');
    messageCardContainer.classList.add('is-revealed');

    randomMessageText.textContent = `"${NEW_YEAR_MESSAGES[idx]}"`;
    randomMessageText.classList.remove('is-switching');
    void randomMessageText.offsetWidth;
    randomMessageText.classList.add('is-switching');

    messageIndexEl.textContent = `#${String(idx + 1).padStart(2, '0')} / ${NEW_YEAR_MESSAGES.length}`;

    audio.playWishChime();
    createExplosion(vw * (0.25 + Math.random() * 0.5), vh * 0.24, { scale: 0.92, pattern: 'strobe' });

    if (scrollToCard && wasHidden) {
      messageCardContainer.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
    }
  }

  messageBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showRandomMessage(true);
  });

  messageAgainBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showRandomMessage(false);
  });

  /* ==================== 11. MAKE A WISH MODAL & NEON WISH CARDS ==================== */
  const WISH_STORAGE_KEY = 'neon_galaxy_2027_wishes_v1';
  const wishBtn = document.getElementById('wish-btn');
  const addAnotherWishBtn = document.getElementById('add-another-wish-btn');
  const wishModal = document.getElementById('wish-modal');
  const wishBackdrop = document.getElementById('wish-modal-backdrop');
  const wishCloseBtn = document.getElementById('wish-modal-close');
  const wishCancelBtn = document.getElementById('wish-cancel-btn');
  const wishForm = document.getElementById('wish-form');
  const wishAuthorInput = document.getElementById('wish-author');
  const wishTextInput = document.getElementById('wish-input');
  const wishCharCount = document.getElementById('wish-char-count');
  const userWishesContainer = document.getElementById('user-wishes-container');
  const userWishesGrid = document.getElementById('user-wishes-grid');

  let userWishes = [];

  function loadWishes() {
    try {
      const raw = localStorage.getItem(WISH_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) userWishes = parsed;
      }
    } catch (_) {
      userWishes = [];
    }
    renderWishes();
  }

  function saveWishes() {
    try {
      localStorage.setItem(WISH_STORAGE_KEY, JSON.stringify(userWishes));
    } catch (_) {}
  }

  function renderWishes() {
    userWishesGrid.innerHTML = '';
    if (userWishes.length === 0) {
      userWishesContainer.classList.add('hidden');
      return;
    }

    userWishesContainer.classList.remove('hidden');
    userWishesContainer.classList.add('is-revealed');

    userWishes.forEach((wish) => {
      const card = document.createElement('article');
      card.className = 'user-wish-card';

      const top = document.createElement('div');
      top.className = 'wish-card-top';

      const tag = document.createElement('span');
      tag.className = 'wish-star-label';
      tag.textContent = '✦ 2027 STARLIGHT WISH';

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'wish-delete-btn interactive';
      delBtn.setAttribute('aria-label', 'Remove wish');
      delBtn.textContent = '×';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userWishes = userWishes.filter((item) => item.id !== wish.id);
        saveWishes();
        renderWishes();
      });

      top.append(tag, delBtn);

      const body = document.createElement('p');
      body.className = 'wish-card-body';
      body.textContent = `"${wish.text}"`;

      const meta = document.createElement('div');
      meta.className = 'wish-card-meta';

      const authorSpan = document.createElement('span');
      authorSpan.textContent = `— ${wish.author || 'Stargazer'}`;

      const yearSpan = document.createElement('span');
      yearSpan.textContent = '2027';

      meta.append(authorSpan, yearSpan);
      card.append(top, body, meta);
      userWishesGrid.appendChild(card);
    });
  }

  function openWishModal() {
    wishModal.classList.remove('hidden');
    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');
    window.setTimeout(() => wishTextInput.focus(), 60);
  }

  function closeWishModal() {
    wishModal.classList.add('hidden');
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    document.body.classList.remove('cursor-text');
  }

  wishBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openWishModal();
  });

  addAnotherWishBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openWishModal();
  });

  wishBackdrop.addEventListener('click', closeWishModal);
  wishCloseBtn.addEventListener('click', closeWishModal);
  wishCancelBtn.addEventListener('click', closeWishModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !wishModal.classList.contains('hidden')) {
      closeWishModal();
    }
  });

  wishTextInput.addEventListener('input', () => {
    wishCharCount.textContent = `${wishTextInput.value.length} / 220`;
  });

  wishForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = wishTextInput.value.trim();
    if (!text) return;

    const author = wishAuthorInput.value.trim() || 'Stargazer';
    userWishes.unshift({
      id: Date.now(),
      text,
      author
    });

    saveWishes();
    renderWishes();

    wishTextInput.value = '';
    wishAuthorInput.value = '';
    wishCharCount.textContent = '0 / 220';
    closeWishModal();

    audio.playWishChime();
    createExplosion(vw * 0.5, vh * 0.28, { scale: 1.22, pattern: 'double' });
    spawnConfettiBurst(isSmallScreen() ? 28 : 48, false);

    userWishesContainer.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
  });

  /* ==================== 12. MUSIC CONTROL & TRACK SWITCHER ==================== */
  const musicBtn = document.getElementById('music-btn');
  const nextTrackBtn = document.getElementById('next-track-btn');
  const iconMuted = document.getElementById('icon-audio-muted');
  const iconPlaying = document.getElementById('icon-audio-playing');
  const musicLabel = document.getElementById('music-label');
  const musicToast = document.getElementById('music-toast');
  const musicToastText = document.getElementById('music-toast-text');
  let musicToastTimer = null;

  function showMusicToast(label) {
    if (!musicToast || !musicToastText) return;
    musicToastText.textContent = label;
    musicToast.setAttribute('aria-hidden', 'false');
    musicToast.classList.add('is-visible');
    if (musicToastTimer) clearTimeout(musicToastTimer);
    musicToastTimer = window.setTimeout(() => {
      musicToast.classList.remove('is-visible');
      musicToast.setAttribute('aria-hidden', 'true');
    }, 3400);
  }

  function syncMusicUI(playing) {
    const track = audio.getCurrentTrack();
    musicBtn.classList.toggle('is-playing', playing);
    musicBtn.setAttribute('aria-pressed', String(playing));
    musicBtn.setAttribute('aria-label', playing ? `Mute ${track.title}` : `Play ${track.title}`);
    iconMuted.classList.toggle('hidden', playing);
    iconPlaying.classList.toggle('hidden', !playing);
    musicLabel.textContent = playing ? 'Mute' : 'Play Music';
  }

  musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const playing = audio.toggleMusic();
    syncMusicUI(playing);
    if (playing) {
      showMusicToast(`Now Playing: ${audio.getCurrentTrack().title}`);
    } else {
      showMusicToast('Music Muted');
    }
  });

  if (nextTrackBtn) {
    nextTrackBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const track = audio.nextTrack();
      syncMusicUI(true);
      showMusicToast(`Now Playing: ${track.title}`);
    });
  }

  /* ==================== 13. THEME SWITCHER ==================== */
  const themePills = Array.from(document.querySelectorAll('.theme-pill'));

  function setTheme(themeKey) {
    if (!THEMES[themeKey]) return;
    currentThemeKey = themeKey;
    document.documentElement.setAttribute('data-theme', themeKey);

    themePills.forEach((pill) => {
      const active = pill.dataset.themeTarget === themeKey;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', String(active));
    });

    if (hasEntered) {
      createExplosion(vw * (0.3 + Math.random() * 0.4), vh * 0.24, { scale: 1.0, pattern: 'ring' });
    }
  }

  themePills.forEach((pill) => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      setTheme(pill.dataset.themeTarget);
    });
  });

  /* ==================== 14. CLICK / TAP ANYWHERE FIREWORKS ==================== */
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, input, textarea, .modal-dialog, .hud-inner')) {
      return;
    }
    createExplosion(e.clientX, e.clientY, {
      scale: 0.98 + Math.random() * 0.36,
      withSound: audio.isPlaying
    });
  });

  /* ==================== 15. CUSTOM NEON CURSOR (DESKTOP > 900PX ONLY) ==================== */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  let cursorX = -120, cursorY = -120;
  let ringX = -120, ringY = -120;
  let trailThrottle = 0;

  function syncCursorSupport() {
    const enabled = allowCustomCursor();
    document.body.classList.toggle('has-custom-cursor', enabled);
    if (!enabled) {
      document.body.classList.remove('cursor-hover', 'cursor-text', 'cursor-hidden');
      cursorTrail.length = 0;
    }
  }

  window.addEventListener('pointermove', (e) => {
    mouseNormX = (e.clientX / vw) - 0.5;
    mouseNormY = (e.clientY / vh) - 0.5;

    if (!allowCustomCursor()) return;

    cursorX = e.clientX;
    cursorY = e.clientY;
    document.body.classList.remove('cursor-hidden');
    cursorDot.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;

    const isTextField = Boolean(e.target.closest('input, textarea'));
    document.body.classList.toggle('cursor-text', isTextField);

    const interactiveTarget = !isTextField && Boolean(e.target.closest('button, a, .interactive'));
    document.body.classList.toggle('cursor-hover', interactiveTarget);

    trailThrottle++;
    if (!isTextField && trailThrottle % 2 === 0 && cursorTrail.length < 56) {
      cursorTrail.push({
        x: cursorX + (Math.random() - 0.5) * 4,
        y: cursorY + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 28,
        vy: (Math.random() - 0.5) * 28,
        r: 2 + Math.random() * 2.1,
        color: THEMES[currentThemeKey].cursorColor,
        life: 0.9
      });
    }
  });

  document.addEventListener('mouseleave', () => {
    document.body.classList.add('cursor-hidden');
  });

  function updateCursorRing(dt) {
    if (!allowCustomCursor()) return;
    const factor = 1 - Math.pow(0.001, dt);
    ringX += (cursorX - ringX) * Math.min(0.32, factor * 0.45);
    ringY += (cursorY - ringY) * Math.min(0.32, factor * 0.45);
    cursorRing.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
  }

  /* ==================== 16. SCROLL PROGRESS & REVEAL ==================== */
  const scrollProgressEl = document.getElementById('scroll-progress');

  function updateScrollProgress() {
    scrollY = window.scrollY || window.pageYOffset;
    if (!scrollProgressEl) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
    scrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  const scrollTargets = document.querySelectorAll('.scroll-reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    scrollTargets.forEach((el) => observer.observe(el));
  } else {
    scrollTargets.forEach((el) => el.classList.add('is-revealed'));
  }

  /* ==================== 17. CINEMA AUTO-SHOWCASE MODE (?demo=1) ==================== */
  function smoothScrollToY(targetY, durationMs = 1700) {
    const startY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const destY = Math.min(maxScroll, Math.max(0, targetY));
    const delta = destY - startY;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Silky quintic ease-in-out
      const ease = t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
      window.scrollTo(0, startY + delta * ease);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function startDemoShowcase() {
    if (!isDemoMode) return;
    document.body.classList.remove('has-custom-cursor');

    // 4.0s: Enter the celebration (Warp starfield + Opening fireworks + Hero reveal)
    window.setTimeout(() => {
      enterCelebration();
    }, 4000);

    // 8.5s: Trigger LET'S CELEBRATE! (Massive fireworks + Confetti + Banner)
    window.setTimeout(() => {
      triggerCelebration(false);
    }, 8500);

    // 13.5s: Switch to Purple Galaxy + Reveal 2027 Message & Showcase Wish Card + Smooth Scroll
    window.setTimeout(() => {
      setTheme('purple-galaxy');
      showRandomMessage(false);

      // Show a non-persistent showcase wish card in demo mode only
      userWishes = [
        { id: 1, author: 'Neon Dreamer', text: 'May 2027 bring endless courage, happiness, and unforgettable cosmic moments!' },
        { id: 2, author: 'Stargazer', text: 'Chase bold dreams, build extraordinary things, and make every single day shine.' }
      ];
      renderWishes();

      const deckEl = document.getElementById('interactive-deck');
      if (deckEl) {
        const y = deckEl.getBoundingClientRect().top + window.scrollY - 96;
        smoothScrollToY(y, 1600);
      }
      createExplosion(vw * 0.28, vh * 0.24, { scale: 1.1, pattern: 'spiral' });
      createExplosion(vw * 0.74, vh * 0.26, { scale: 1.1, pattern: 'double' });
    }, 13500);

    // 18.2s: Switch to Golden Celebration + Glide smoothly into 2027 Possibilities Cards
    window.setTimeout(() => {
      setTheme('golden-celebration');
      const possEl = document.getElementById('possibilities');
      if (possEl) {
        const y = possEl.getBoundingClientRect().top + window.scrollY - 72;
        smoothScrollToY(y, 1900);
      }
      createExplosion(vw * 0.22, vh * 0.22, { scale: 1.2, pattern: 'willow' });
      window.setTimeout(() => createExplosion(vw * 0.78, vh * 0.24, { scale: 1.2, pattern: 'willow' }), 380);
    }, 18200);

    // 23.4s: Grand Finale Scroll to Footer + Cyber Blue finale fireworks
    window.setTimeout(() => {
      setTheme('cyber-blue');
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      smoothScrollToY(maxScroll, 1800);
      createExplosion(vw * 0.25, vh * 0.3, { scale: 1.25, pattern: 'ring' });
      window.setTimeout(() => createExplosion(vw * 0.5, vh * 0.24, { scale: 1.35, pattern: 'double' }), 340);
      window.setTimeout(() => createExplosion(vw * 0.76, vh * 0.3, { scale: 1.25, pattern: 'strobe' }), 680);
      spawnConfettiBurst(80, true);
    }, 23400);
  }

  /* ==================== 18. BOOTSTRAP ==================== */
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeCanvases();
      populateYearSparks();
      updateScrollProgress();
    }, 80);
  });

  initTiltCards();
  resizeCanvases();
  populateYearSparks();
  if (!isDemoMode) {
    loadWishes();
  }
  updateCountdown();
  updateScrollProgress();
  window.setInterval(updateCountdown, 1000);
  requestAnimationFrame(animate);
  startDemoShowcase();
})();
