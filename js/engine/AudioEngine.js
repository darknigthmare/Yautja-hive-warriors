/* Web Audio API Sound Synthesizer Engine 6.0 - Transcendent Lore Audio */

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.bgOsc = null;
    this.thermalOsc = null;
    this.thermalGain = null;
    this.lastHitmarkerTime = 0;
    this.lastFootstepTime = 0;
    this.reverbConvolver = null;
    this._isMuted = false;
    this.volume = 0.5;
    this.masterGain = null;
    this.bgGain = null;
    try {
      const saved = localStorage.getItem('yautja_audio_volume');
      if (saved !== null && Number.isFinite(Number(saved))) this.volume = Math.max(0, Math.min(1, Number(saved)));
    } catch { /* Sound remains available when browser storage is disabled. */ }
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
    this.masterCompressor = this.ctx.createDynamicsCompressor?.() ?? null;
    if (this.masterCompressor) {
      for (const [key, value] of Object.entries({ threshold: -12, knee: 18, ratio: 8, attack: .003, release: .15 })) this.masterCompressor[key]?.setValueAtTime(value, this.ctx.currentTime);
      this.masterGain.connect(this.masterCompressor); this.masterCompressor.connect(this.ctx.destination);
    } else this.masterGain.connect(this.ctx.destination);
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  get isMuted() { return this._isMuted; }

  set isMuted(value) {
    this._isMuted = Boolean(value);
    this.updateMasterGain();
  }

  setVolume(value) {
    if (!Number.isFinite(Number(value))) return this.volume;
    this.volume = Math.max(0, Math.min(1, Number(value)));
    this.updateMasterGain();
    try { localStorage.setItem('yautja_audio_volume', String(this.volume)); } catch { /* Optional persistence. */ }
    return this.volume;
  }

  updateMasterGain() {
    if (!this.masterGain || !this.ctx) return;
    this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.02);
  }

  playDropshipFlyby() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Twin jet turbine engine roar
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(480, now + 1.5);
    osc.frequency.linearRampToValueAtTime(120, now + 3.0);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 3.0);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 3.0);
  }

  playLaserScalpel() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(3600, now);
    osc.frequency.linearRampToValueAtTime(1800, now + 0.5);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.5);
  }

  playWarhorn() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(95, now);
    osc1.frequency.linearRampToValueAtTime(115, now + 1.2);
    osc1.frequency.linearRampToValueAtTime(80, now + 2.5);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(142, now);
    osc2.frequency.linearRampToValueAtTime(172, now + 1.2);
    osc2.frequency.linearRampToValueAtTime(120, now + 2.5);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 2.5);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.5);
    osc2.stop(now + 2.5);
  }

  playShieldBlock() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.12);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  playDiscWhistle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2200, now);
    osc.frequency.linearRampToValueAtTime(3200, now + 0.2);
    osc.frequency.linearRampToValueAtTime(1800, now + 0.4);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.4);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.4);
  }

  playVoiceMimicry() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.8, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.2;
    }
    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1200;
    whiteNoise.connect(noiseFilter);
    noiseFilter.connect(this.masterGain);
    whiteNoise.start(now);

    const formants = [450, 700, 350, 220];
    formants.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.18);
      osc.frequency.linearRampToValueAtTime(f * 0.85, now + idx * 0.18 + 0.15);

      gain.gain.setValueAtTime(0.3, now + idx * 0.18);
      gain.gain.linearRampToValueAtTime(0.01, now + idx * 0.18 + 0.15);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + idx * 0.18);
      osc.stop(now + idx * 0.18 + 0.15);
    });
  }

  playFlechetteDart() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  playMedicompCauterize() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(2500 + Math.random() * 800, now + i * 0.1);
      osc.frequency.linearRampToValueAtTime(800, now + i * 0.1 + 0.25);

      gain.gain.setValueAtTime(0.25, now + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.01, now + i * 0.1 + 0.25);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.25);
    }
  }

  playClanMarkSizzle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(3200, now);
    osc.frequency.linearRampToValueAtTime(1200, now + 0.6);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.6);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  startThermalHum() {
    if (!this.ctx || this.thermalOsc) return;
    this.thermalOsc = this.ctx.createOscillator();
    this.thermalGain = this.ctx.createGain();

    this.thermalOsc.type = 'sawtooth';
    this.thermalOsc.frequency.setValueAtTime(110, this.ctx.currentTime);

    this.thermalGain.gain.setValueAtTime(0.04, this.ctx.currentTime);

    this.thermalOsc.connect(this.thermalGain);
    this.thermalGain.connect(this.masterGain);

    this.thermalOsc.start();
  }

  stopThermalHum() {
    if (this.thermalOsc) {
      this.thermalOsc.stop();
      this.thermalOsc.disconnect();
      this.thermalGain.disconnect();
      this.thermalOsc = null;
      this.thermalGain = null;
    }
  }

  playVisionSwitch(modeIndex = 0) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const freqs = [600, 1200, 1800, 900];
    const freq = freqs[modeIndex % freqs.length];

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.08);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.12);
  }

  playPredatorLaughCountdown() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const tones = [380, 360, 340, 320, 300, 280, 260, 240, 220, 200, 180, 160];
    tones.forEach((freq, idx) => {
      const t = now + idx * 0.15;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.8, t + 0.1);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.12);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  playSpineRip() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450 - i * 50, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.09);

      gain.gain.setValueAtTime(0.6, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.1);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.1);
    }
  }

  playPounceImpact() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.5);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.5);
  }

  playYautjaClick() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 4; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(3200 + Math.random() * 800, now + i * 0.04);
      osc.frequency.exponentialRampToValueAtTime(800, now + i * 0.04 + 0.02);

      gain.gain.setValueAtTime(0.3, now + i * 0.04);
      gain.gain.linearRampToValueAtTime(0.01, now + i * 0.04 + 0.02);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.02);
    }
  }

  playYautjaRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(50, now + 1.1);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 1.1);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.1);

    this.playYautjaClick();
  }

  playPulseRifleBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(750, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.06);

      gain.gain.setValueAtTime(0.35, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  playSlash() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.15);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  playPlasmaShot() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.25);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  playXenoHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.linearRampToValueAtTime(1200, now + 0.4);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.4);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.4);
  }

  playAcidSizzle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(3000, now);
    osc.frequency.linearRampToValueAtTime(1500, now + 0.3);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  playSkullSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.2);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.2);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  playWeaponSwap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1500, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  playMusouBlast() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 1.2);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 1.2);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.2);
  }

  playAnnouncerTone() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(880, now + 0.15);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.4);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.4);
  }

  startBackgroundMusic() {
    if (!this.ctx || this.bgOsc) return;
    this.bgOsc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    this.bgOsc.type = 'triangle';
    this.bgOsc.frequency.setValueAtTime(55, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);

    this.bgOsc.connect(gain);
    gain.connect(this.masterGain);
    this.bgGain = gain;

    this.bgOsc.start();
  }

  stopBackgroundMusic() {
    if (this.bgOsc) {
      this.bgOsc.stop();
      this.bgOsc.disconnect();
      this.bgGain?.disconnect();
      this.bgOsc = null;
      this.bgGain = null;
    }
  }

  playGauntletEMP() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High electrical crackle + booming electromagnetic pulse wave
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(3200, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.6);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.6);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.6);

    // Secondary sub-bass discharge rumble
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(110, now);
    subOsc.frequency.exponentialRampToValueAtTime(25, now + 0.8);
    subGain.gain.setValueAtTime(0.8, now);
    subGain.gain.linearRampToValueAtTime(0.01, now + 0.8);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + 0.8);
  }

  playMotionTrackerPing(distance = 15) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Authentic USCM M314 sonar ping: higher pitch & sharper blip as targets close in
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const normalizedDist = Math.max(0.1, Math.min(1.0, distance / 25.0));
    const freq = 1200 + (1.0 - normalizedDist) * 900; // 1200Hz to 2100Hz

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.8, now + 0.08);

    const volume = 0.25 + (1.0 - normalizedDist) * 0.25;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  playQueenTailWhip() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.4);

    gain.gain.setValueAtTime(0.85, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.4);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playQueenAcidSpit() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(850, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.35);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playSmartDiscHum() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.linearRampToValueAtTime(2800, now + 0.25);
    osc.frequency.linearRampToValueAtTime(1200, now + 0.5);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playM40GrenadeBlast() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.7);

    gain.gain.setValueAtTime(0.9, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.7);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  playNetgunLaunch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // High pneumatic hiss + metallic spread snap
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(650, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.25);

    gain.gain.setValueAtTime(0.75, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playNetWireTighten() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Slicing high-pitched tension scrape
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2600, now);
    osc.frequency.linearRampToValueAtTime(3800, now + 0.2);
    osc.frequency.linearRampToValueAtTime(1400, now + 0.4);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.4);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playOmniPlasmaStorm() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Massive electrical crackle cascade
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(1800, now);
    osc1.frequency.exponentialRampToValueAtTime(120, now + 1.5);
    gain1.gain.setValueAtTime(0.8, now);
    gain1.gain.linearRampToValueAtTime(0.01, now + 1.5);
    osc1.connect(gain1);
    gain1.connect(this.masterGain);
    osc1.start(now);
    osc1.stop(now + 1.5);

    // Deep sub-bass thunder detonator
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(85, now);
    sub.frequency.exponentialRampToValueAtTime(20, now + 1.8);
    subGain.gain.setValueAtTime(0.95, now);
    subGain.gain.linearRampToValueAtTime(0.01, now + 1.8);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 1.8);
  }

  playCombiStickThrow() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High velocity aerodynamic metallic spear whistling whoosh
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.35);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playCombiStickImpale() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 1. Visceral flesh crunch
    const impactOsc = this.ctx.createOscillator();
    const impactGain = this.ctx.createGain();
    impactOsc.type = 'sawtooth';
    impactOsc.frequency.setValueAtTime(360, now);
    impactOsc.frequency.exponentialRampToValueAtTime(45, now + 0.25);
    impactGain.gain.setValueAtTime(0.9, now);
    impactGain.gain.linearRampToValueAtTime(0.01, now + 0.25);
    impactOsc.connect(impactGain);
    impactGain.connect(this.masterGain);
    impactOsc.start(now);
    impactOsc.stop(now + 0.25);

    // 2. Resonant vibrating steel blade ring
    const ringOsc = this.ctx.createOscillator();
    const ringGain = this.ctx.createGain();
    ringOsc.type = 'sine';
    ringOsc.frequency.setValueAtTime(1450, now);
    ringOsc.frequency.exponentialRampToValueAtTime(820, now + 0.65);
    ringGain.gain.setValueAtTime(0.65, now);
    ringGain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);
    ringOsc.connect(ringGain);
    ringGain.connect(this.masterGain);
    ringOsc.start(now);
    ringOsc.stop(now + 0.65);
  }

  playTargetLockPing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Iconic 1987 Bio-Mask Tri-Laser Lock 3-chirp staccato chime
    const freqs = [2400, 2850, 3400];
    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.055;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.08, t + 0.04);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.04);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.04);
    });
  }

  playPredalienRegurgitate() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Guttural visceral retch & embryonic discharge
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(180, now);
    osc1.frequency.linearRampToValueAtTime(65, now + 0.6);
    gain1.gain.setValueAtTime(0.85, now);
    gain1.gain.linearRampToValueAtTime(0.01, now + 0.6);
    osc1.connect(gain1);
    gain1.connect(this.masterGain);
    osc1.start(now);
    osc1.stop(now + 0.6);

    // Wet bubbling sound
    const bubble = this.ctx.createOscillator();
    const bubbleGain = this.ctx.createGain();
    bubble.type = 'sine';
    bubble.frequency.setValueAtTime(320, now);
    bubble.frequency.exponentialRampToValueAtTime(110, now + 0.5);
    bubbleGain.gain.setValueAtTime(0.6, now);
    bubbleGain.gain.linearRampToValueAtTime(0.01, now + 0.5);
    bubble.connect(bubbleGain);
    bubbleGain.connect(this.masterGain);
    bubble.start(now);
    bubble.stop(now + 0.5);
  }

  playSyntheticShortCircuit() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Electrical stutter and servo glitch
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(750, now);
    osc.frequency.setValueAtTime(1400, now + 0.08);
    osc.frequency.setValueAtTime(320, now + 0.16);
    osc.frequency.setValueAtTime(950, now + 0.24);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playShurikenOpen() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Razor-sharp mechanical blade snap-open
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(3200, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.12);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playShurikenSlice() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High velocity aerodynamic razor-blade ring
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.exponentialRampToValueAtTime(750, now + 0.28);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.28);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playPowerGloveSlam() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 1. Hydraulic release punch
    const hyd = this.ctx.createOscillator();
    const hydGain = this.ctx.createGain();
    hyd.type = 'square';
    hyd.frequency.setValueAtTime(880, now);
    hyd.frequency.exponentialRampToValueAtTime(120, now + 0.3);
    hydGain.gain.setValueAtTime(0.8, now);
    hydGain.gain.linearRampToValueAtTime(0.01, now + 0.3);
    hyd.connect(hydGain);
    hydGain.connect(this.masterGain);
    hyd.start(now);
    hyd.stop(now + 0.3);

    // 2. Earth-shattering tectonic sub-bass detonation
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(70, now);
    sub.frequency.exponentialRampToValueAtTime(18, now + 1.2);
    subGain.gain.setValueAtTime(1.0, now);
    subGain.gain.linearRampToValueAtTime(0.01, now + 1.2);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 1.2);
  }

  playNapalmBarrage() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Roaring chemical blast
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 1.5);
    gain.gain.setValueAtTime(0.85, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 1.5);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.5);
  }

  playSpineWhipCrack() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 1. Supersonic whip tip crack
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(4500, now);
    osc1.frequency.exponentialRampToValueAtTime(800, now + 0.08);

    gain1.gain.setValueAtTime(0.85, now);
    gain1.gain.linearRampToValueAtTime(0.01, now + 0.08);

    osc1.connect(gain1);
    gain1.connect(this.masterGain);
    osc1.start(now);
    osc1.stop(now + 0.08);

    // 2. Segmented bone vertebrae swish
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(1100, now + 0.02);
    osc2.frequency.exponentialRampToValueAtTime(220, now + 0.25);

    gain2.gain.setValueAtTime(0.55, now + 0.02);
    gain2.gain.linearRampToValueAtTime(0.01, now + 0.25);

    osc2.connect(gain2);
    gain2.connect(this.masterGain);
    osc2.start(now + 0.02);
    osc2.stop(now + 0.25);
  }

  playBoilerDetonation() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pressurized acid pustule bursting
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.8);

    gain.gain.setValueAtTime(0.9, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.8);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.8);

    // High frequency sizzle
    const sizzle = this.ctx.createOscillator();
    const sizzleGain = this.ctx.createGain();
    sizzle.type = 'square';
    sizzle.frequency.setValueAtTime(2200, now);
    sizzle.frequency.linearRampToValueAtTime(600, now + 0.7);

    sizzleGain.gain.setValueAtTime(0.5, now);
    sizzleGain.gain.linearRampToValueAtTime(0.01, now + 0.7);

    sizzle.connect(sizzleGain);
    sizzleGain.connect(this.masterGain);
    sizzle.start(now);
    sizzle.stop(now + 0.7);
  }

  playEmbryoHeartbeat() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Double biological thud (Lub-Dub)
    [0, 0.18].forEach(offset => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(65, t);
      osc.frequency.exponentialRampToValueAtTime(25, t + 0.14);

      gain.gain.setValueAtTime(0.95, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.14);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.14);
    });
  }

  playCryoVentHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High pressure freezing cryo gas discharge
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(3200, now);
    osc.frequency.exponentialRampToValueAtTime(450, now + 1.2);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 1.2);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  playEngineerFluteHorn() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 1. Eerie primordial flute resonance (Prometheus 2012)
    const flute = this.ctx.createOscillator();
    const fluteGain = this.ctx.createGain();
    flute.type = 'sine';
    flute.frequency.setValueAtTime(587.33, now); // D5
    flute.frequency.linearRampToValueAtTime(523.25, now + 0.8); // C5
    flute.frequency.linearRampToValueAtTime(440.00, now + 1.6); // A4
    fluteGain.gain.setValueAtTime(0.5, now);
    fluteGain.gain.linearRampToValueAtTime(0.01, now + 2.2);
    flute.connect(fluteGain);
    fluteGain.connect(this.masterGain);
    flute.start(now);
    flute.stop(now + 2.2);

    // 2. Monolithic cosmic horn drone
    const drone = this.ctx.createOscillator();
    const droneGain = this.ctx.createGain();
    drone.type = 'sawtooth';
    drone.frequency.setValueAtTime(85, now);
    drone.frequency.exponentialRampToValueAtTime(42, now + 2.2);
    droneGain.gain.setValueAtTime(0.7, now);
    droneGain.gain.linearRampToValueAtTime(0.01, now + 2.2);
    drone.connect(droneGain);
    droneGain.connect(this.masterGain);
    drone.start(now);
    drone.stop(now + 2.2);
  }

  playAPCTurretBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Twin 20mm autocannon bursts (4 heavy impacts)
    for (let i = 0; i < 4; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const shotTime = now + i * 0.08;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, shotTime);
      osc.frequency.exponentialRampToValueAtTime(55, shotTime + 0.06);

      gain.gain.setValueAtTime(0.6, shotTime);
      gain.gain.linearRampToValueAtTime(0.01, shotTime + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(shotTime);
      osc.stop(shotTime + 0.06);
    }
  }

  playPlasmaScytheSwing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.35);

    gain.gain.setValueAtTime(0.75, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playFlechetteVolleyLaunch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 3 rapid pneumatic spring twangs & whistling darts (Prey 2022 Feral Predator)
    for (let i = 0; i < 3; i++) {
      const launchTime = now + i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800 + i * 200, launchTime);
      osc.frequency.exponentialRampToValueAtTime(180, launchTime + 0.12);

      gain.gain.setValueAtTime(0.6, launchTime);
      gain.gain.linearRampToValueAtTime(0.01, launchTime + 0.12);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(launchTime);
      osc.stop(launchTime + 0.12);
    }
  }

  playFlechetteImpale() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy bone piercing thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.15);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playSentryGunBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // UA 571-C iconic rapid 10mm caseless burst (Aliens 1986 canon)
    for (let i = 0; i < 5; i++) {
      const shotTime = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(450, shotTime);
      osc.frequency.exponentialRampToValueAtTime(60, shotTime + 0.04);

      gain.gain.setValueAtTime(0.45, shotTime);
      gain.gain.linearRampToValueAtTime(0.01, shotTime + 0.04);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(shotTime);
      osc.stop(shotTime + 0.04);
    }
  }

  playSentryGunEmpty() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Metallic dry-fire solenoid click
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.03);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.03);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  playFalconDroneLaunch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Biomechanical bird launch: turbine spool & metallic eagle chime (Predators 2010)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.linearRampToValueAtTime(1400, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.8);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.8);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  playFalconDiveScreech() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High velocity aerodynamic dive screech & twin micro-plasma discharge
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.4);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.4);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playBoneScytheCleave() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Colossal bone scythe cleave (Alpha Predator Kaail)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.45);

    gain.gain.setValueAtTime(0.85, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.45);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  playOffspringShriek() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // The Offspring uncanny mutant cry (Alien: Romulus 2024)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.linearRampToValueAtTime(1900, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.7);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.7);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  playRomulusSmartAimPing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // F44AA Pulse Rifle Weyland-Yutani Auto-Aim lock chime
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1760, now + 0.05);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playCompoundBowFire() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Yautja high-tension compound bowstring snap & supersonic plasma whistle
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.22);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.22);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playArrowPinImpact() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.15);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playHoloDecoyDeploy() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Optical hologram projection hum & frequency resonance
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(800, now + 0.3);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playHoloDecoyDetonate() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(650, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);

    gain.gain.setValueAtTime(0.75, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playPraetomorphHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // David's Praetomorph aggressive metallic predatory screech (Alien: Covenant)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(750, now);
    osc.frequency.linearRampToValueAtTime(1400, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.6);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.6);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  playAcidGlobuleHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Alien: Romulus Zero-G Acid Globule popping & sizzling
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.35);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(5, now);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  playVisorAcidBurn() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Molecular caustic sizzle eating through the Bio-Mask alloy
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'square';
    osc1.frequency.setValueAtTime(2800, now);
    osc1.frequency.linearRampToValueAtTime(1900, now + 0.8);

    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(450, now);
    osc2.frequency.linearRampToValueAtTime(900, now + 0.8);

    gain.gain.setValueAtTime(0.55, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.8);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.8);
    osc2.stop(now + 0.8);
  }

  playNeomorphShriek() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Alien: Covenant Neomorph blood-curdling albino throat screech
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.linearRampToValueAtTime(2600, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.55);

    gain.gain.setValueAtTime(0.75, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.55);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.55);
  }

  playNeomorphScreech() {
    this.playNeomorphShriek();
  }

  playBillyLaugh() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Authentic 1987 Billy's sardonic recorded mimicry laugh played before detonation
    const notes = [440, 392, 440, 349, 392, 330, 293];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.18;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.linearRampToValueAtTime(freq * 0.85, t + 0.15);

      gain.gain.setValueAtTime(0.5, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.15);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  playPlasmaGlaiveSpin() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Dual-Bladed Plasma Glaive / Naginata High-Frequency Cyclone Whirl
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(420, now);
    osc1.frequency.linearRampToValueAtTime(780, now + 0.3);
    osc1.frequency.linearRampToValueAtTime(510, now + 0.6);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(840, now);
    osc2.frequency.linearRampToValueAtTime(1560, now + 0.3);
    osc2.frequency.linearRampToValueAtTime(1020, now + 0.6);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.65);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.65);
    osc2.stop(now + 0.65);
  }

  playPlasmaGlaiveStrike() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(960, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.25);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  playBerserkerRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Primal Yautja Ogyr Berserker War Cry stimulated by Royal Jelly
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(75, now);
    osc1.frequency.linearRampToValueAtTime(160, now + 0.5);
    osc1.frequency.linearRampToValueAtTime(60, now + 1.4);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(110, now);
    osc2.frequency.linearRampToValueAtTime(240, now + 0.5);
    osc2.frequency.linearRampToValueAtTime(90, now + 1.4);

    gain.gain.setValueAtTime(0.9, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 1.4);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.4);
    osc2.stop(now + 1.4);
  }

  playBerserkerHeartbeat() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Deep organic twin-pulse heartbeat thump
    [0, 0.14].forEach(offset => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(58, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.12);

      gain.gain.setValueAtTime(0.7, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.12);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  playTrophyClaim() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Ceremonial Yautja Honor Trophy Claim gong
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 1.8);

    gain.gain.setValueAtTime(0.75, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 1.8);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.8);
  }

  playSmartDiscRicochet() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High-pitched metallic gyroscope zing & sonic redirection (Predator 2 1990)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.linearRampToValueAtTime(3200, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.3);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  playCloakFlicker() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Electrical camouflage short-circuit buzzing crackle (Predator 1987)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(450, now + 0.1);
    osc.frequency.setValueAtTime(80, now + 0.18);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  playRedSwarmHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Mutated Red Xenomorph guttural feral screech (Aliens: Genocide 1991)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(1100, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.6);

    gain.gain.setValueAtTime(0.75, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.6);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  playLauncherWhoosh() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Musou Aerial Launcher sharp rising blade whoosh (C2 / C5)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(1450, now + 0.25);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.28);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.28);
  }

  playC6CataclysmBoom() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // C6 Ultimate Ground Slam Earthquake Cataclysm Shockwave
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(120, now);
    osc1.frequency.exponentialRampToValueAtTime(20, now + 0.7);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(80, now);
    osc2.frequency.exponentialRampToValueAtTime(15, now + 0.9);

    gain.gain.setValueAtTime(0.95, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.9);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.9);
    osc2.stop(now + 0.9);
  }

  playMusouKOCallout() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Dynasty Warriors iconic triumphant brass fanfare chord (50/100/250/500/1000 KOs)
    const freqs = [330, 440, 554, 659];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.08;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * 1.05, t + 0.4);

      gain.gain.setValueAtTime(0.6, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.45);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  playOfficerDefeatedGong() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Musou Gate Captain / Hive Officer Defeated ceremonial gong
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 1.6);

    gain.gain.setValueAtTime(0.85, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 1.6);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.6);
  }

  playMoraleShiftPing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Tactical Battlefield Morale swing ping
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.linearRampToValueAtTime(880, now + 0.2);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  playDropPodImpact() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Seismic kinetic detonation of orbital insertion capsule
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.85);

    gain.gain.setValueAtTime(0.95, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.85);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.85);

    // Hydraulic decompression hiss of explosive blowout hatch
    const hissOsc = this.ctx.createOscillator();
    const hissGain = this.ctx.createGain();
    hissOsc.type = 'square';
    hissOsc.frequency.setValueAtTime(800, now + 0.15);
    hissOsc.frequency.exponentialRampToValueAtTime(120, now + 0.65);

    hissGain.gain.setValueAtTime(0.5, now + 0.15);
    hissGain.gain.linearRampToValueAtTime(0.01, now + 0.65);

    hissOsc.connect(hissGain);
    hissGain.connect(this.masterGain);
    hissOsc.start(now + 0.15);
    hissOsc.stop(now + 0.65);
  }

  playFlamethrowerBurn() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pressurized burning roar of M240 Incinerator napalm stream
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.linearRampToValueAtTime(180, now + 0.18);
    osc.frequency.linearRampToValueAtTime(70, now + 0.35);

    gain.gain.setValueAtTime(0.45, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playHoundSnarl() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Guttural predatory snarl of Yautja hunting hound
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(85, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.12);
    osc.frequency.linearRampToValueAtTime(60, now + 0.28);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.28);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playFootstepSurface(surface = 'metal') {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastFootstepTime < 0.28) return;
    this.lastFootstepTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (surface === 'water') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180 + Math.random() * 60, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
    } else if (surface === 'earth') {
      // Soft forest/jungle soil & foliage thud
      osc.type = 'sine';
      osc.frequency.setValueAtTime(88 + Math.random() * 24, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.10);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.10);
    } else if (surface === 'sand') {
      // Dry granular desert crunch
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140 + Math.random() * 45, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    } else if (surface === 'stone') {
      // Heavy pyramid / obsidian temple slab strike
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(155 + Math.random() * 35, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.085);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.085);
    } else if (surface === 'resin') {
      // Organic damped Xenomorph hive bio-resin step
      osc.type = 'sine';
      osc.frequency.setValueAtTime(105 + Math.random() * 30, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
    } else if (surface === 'grid') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320 + Math.random() * 80, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120 + Math.random() * 30, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.09);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
    }

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.12);
  }

  // Lucas QA Audit #4: Tactical Hunter Shadow Dash Whoosh

  playHunterShadowDash() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.26);
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.26);
    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.26);
  }

  getOut() {
    return this.masterGain || (this.ctx ? this.ctx.destination : null);
  }

  playAcidMortarWhistle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High-pitched ballistic mortar whistle
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1350, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.65);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.65);
  }

  playThunderClap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sharp lightning crack noise burst
    const crackOsc = this.ctx.createOscillator();
    const crackGain = this.ctx.createGain();
    crackOsc.type = 'sawtooth';
    crackOsc.frequency.setValueAtTime(800, now);
    crackOsc.frequency.exponentialRampToValueAtTime(80, now + 0.15);

    crackGain.gain.setValueAtTime(0.8, now);
    crackGain.gain.linearRampToValueAtTime(0.01, now + 0.15);

    crackOsc.connect(crackGain);
    crackGain.connect(this.getOut());
    crackOsc.start(now);
    crackOsc.stop(now + 0.15);

    // Deep subterranean resonant thunder rumble
    const boomOsc = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(55, now + 0.05);
    boomOsc.frequency.exponentialRampToValueAtTime(22, now + 1.8);

    boomGain.gain.setValueAtTime(0.85, now + 0.05);
    boomGain.gain.linearRampToValueAtTime(0.01, now + 1.8);

    boomOsc.connect(boomGain);
    boomGain.connect(this.getOut());
    boomOsc.start(now + 0.05);
    boomOsc.stop(now + 1.8);
  }

  playPyramidStoneShift() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Massive subterranean megalith stone friction grinding (AvP 2004)
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(52, now);
    osc1.frequency.linearRampToValueAtTime(65, now + 1.2);
    osc1.frequency.linearRampToValueAtTime(45, now + 2.5);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(58, now);
    osc2.frequency.linearRampToValueAtTime(72, now + 1.2);
    osc2.frequency.linearRampToValueAtTime(48, now + 2.5);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 2.5);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.getOut());

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.5);
    osc2.stop(now + 2.5);
  }

  playQueenTailSkewer() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High velocity aerodynamic whip snap + flesh impalement thump
    const whipOsc = this.ctx.createOscillator();
    const whipGain = this.ctx.createGain();
    whipOsc.type = 'triangle';
    whipOsc.frequency.setValueAtTime(950, now);
    whipOsc.frequency.exponentialRampToValueAtTime(140, now + 0.22);

    whipGain.gain.setValueAtTime(0.85, now);
    whipGain.gain.linearRampToValueAtTime(0.01, now + 0.22);

    whipOsc.connect(whipGain);
    whipGain.connect(this.getOut());
    whipOsc.start(now);
    whipOsc.stop(now + 0.22);

    const thumpOsc = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();
    thumpOsc.type = 'sawtooth';
    thumpOsc.frequency.setValueAtTime(180, now + 0.05);
    thumpOsc.frequency.exponentialRampToValueAtTime(35, now + 0.35);

    thumpGain.gain.setValueAtTime(0.9, now + 0.05);
    thumpGain.gain.linearRampToValueAtTime(0.01, now + 0.35);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(this.getOut());
    thumpOsc.start(now + 0.05);
    thumpOsc.stop(now + 0.35);
  }

  playFeralShieldDeploy() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Metallic expansion slide + energy lock snap (Prey 2022)
    const slideOsc = this.ctx.createOscillator();
    const slideGain = this.ctx.createGain();
    slideOsc.type = 'sawtooth';
    slideOsc.frequency.setValueAtTime(320, now);
    slideOsc.frequency.exponentialRampToValueAtTime(1200, now + 0.12);

    slideGain.gain.setValueAtTime(0.55, now);
    slideGain.gain.linearRampToValueAtTime(0.01, now + 0.15);

    slideOsc.connect(slideGain);
    slideGain.connect(this.getOut());
    slideOsc.start(now);
    slideOsc.stop(now + 0.15);

    const lockOsc = this.ctx.createOscillator();
    const lockGain = this.ctx.createGain();
    lockOsc.type = 'triangle';
    lockOsc.frequency.setValueAtTime(1600, now + 0.1);
    lockOsc.frequency.exponentialRampToValueAtTime(400, now + 0.28);

    lockGain.gain.setValueAtTime(0.7, now + 0.1);
    lockGain.gain.linearRampToValueAtTime(0.01, now + 0.28);

    lockOsc.connect(lockGain);
    lockGain.connect(this.getOut());
    lockOsc.start(now + 0.1);
    lockOsc.stop(now + 0.28);
  }

  playSmartDiscRotor() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High frequency spinning gyroscopic mono-blade Doppler rotor hum (Predator 2 1990)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.linearRampToValueAtTime(1650, now + 0.1);
    osc.frequency.linearRampToValueAtTime(1300, now + 0.22);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.22);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playSyntheticMilkySpurt() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pressurized hydraulic coolant burst (Bishop Aliens 1986)
    const spurtOsc = this.ctx.createOscillator();
    const spurtGain = this.ctx.createGain();
    spurtOsc.type = 'sawtooth';
    spurtOsc.frequency.setValueAtTime(450, now);
    spurtOsc.frequency.exponentialRampToValueAtTime(95, now + 0.2);

    spurtGain.gain.setValueAtTime(0.45, now);
    spurtGain.gain.linearRampToValueAtTime(0.01, now + 0.2);

    spurtOsc.connect(spurtGain);
    spurtGain.connect(this.getOut());
    spurtOsc.start(now);
    spurtOsc.stop(now + 0.2);
  }

  playFacehuggerLatch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Wet organic choke screech & muscular tail tightening
    const screechOsc = this.ctx.createOscillator();
    const screechGain = this.ctx.createGain();
    screechOsc.type = 'sawtooth';
    screechOsc.frequency.setValueAtTime(1250, now);
    screechOsc.frequency.linearRampToValueAtTime(750, now + 0.25);

    screechGain.gain.setValueAtTime(0.65, now);
    screechGain.gain.linearRampToValueAtTime(0.01, now + 0.3);

    screechOsc.connect(screechGain);
    screechGain.connect(this.getOut());
    screechOsc.start(now);
    screechOsc.stop(now + 0.3);

    const chokeOsc = this.ctx.createOscillator();
    const chokeGain = this.ctx.createGain();
    chokeOsc.type = 'triangle';
    chokeOsc.frequency.setValueAtTime(120, now + 0.1);
    chokeOsc.frequency.exponentialRampToValueAtTime(45, now + 0.45);

    chokeGain.gain.setValueAtTime(0.6, now + 0.1);
    chokeGain.gain.linearRampToValueAtTime(0.01, now + 0.45);

    chokeOsc.connect(chokeGain);
    chokeGain.connect(this.getOut());
    chokeOsc.start(now + 0.1);
    chokeOsc.stop(now + 0.45);
  }

  playEggPetalPeel() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Organic leathery membrane peeling slurp + escaping spore hiss
    const peelOsc = this.ctx.createOscillator();
    const peelGain = this.ctx.createGain();
    peelOsc.type = 'sawtooth';
    peelOsc.frequency.setValueAtTime(320, now);
    peelOsc.frequency.linearRampToValueAtTime(140, now + 0.35);

    peelGain.gain.setValueAtTime(0.5, now);
    peelGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    peelOsc.connect(peelGain);
    peelGain.connect(this.getOut());
    peelOsc.start(now);
    peelOsc.stop(now + 0.35);

    // Spore gas release
    const hissOsc = this.ctx.createOscillator();
    const hissGain = this.ctx.createGain();
    hissOsc.type = 'square';
    hissOsc.frequency.setValueAtTime(3400, now + 0.1);
    hissOsc.frequency.linearRampToValueAtTime(1800, now + 0.5);

    hissGain.gain.setValueAtTime(0.3, now + 0.1);
    hissGain.gain.linearRampToValueAtTime(0.01, now + 0.5);

    hissOsc.connect(hissGain);
    hissGain.connect(this.getOut());
    hissOsc.start(now + 0.1);
    hissOsc.stop(now + 0.5);
  }

  playCryoShatter() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High crystalline glass impact crack followed by deep fracturing resonant rumble
    const crackOsc = this.ctx.createOscillator();
    const crackGain = this.ctx.createGain();
    crackOsc.type = 'sawtooth';
    crackOsc.frequency.setValueAtTime(4500, now);
    crackOsc.frequency.exponentialRampToValueAtTime(800, now + 0.12);

    crackGain.gain.setValueAtTime(0.9, now);
    crackGain.gain.linearRampToValueAtTime(0.01, now + 0.15);

    crackOsc.connect(crackGain);
    crackGain.connect(this.getOut());
    crackOsc.start(now);
    crackOsc.stop(now + 0.15);

    const shatterOsc = this.ctx.createOscillator();
    const shatterGain = this.ctx.createGain();
    shatterOsc.type = 'triangle';
    shatterOsc.frequency.setValueAtTime(180, now + 0.05);
    shatterOsc.frequency.exponentialRampToValueAtTime(40, now + 0.4);

    shatterGain.gain.setValueAtTime(0.7, now + 0.05);
    shatterGain.gain.linearRampToValueAtTime(0.01, now + 0.4);

    shatterOsc.connect(shatterGain);
    shatterGain.connect(this.getOut());
    shatterOsc.start(now + 0.05);
    shatterOsc.stop(now + 0.4);
  }

  playPlasmaChargeUp() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Rising capacitor charge whine from 400Hz to 2800Hz
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(2900, now + 0.65);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0.5, now + 0.55);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.65);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.65);
  }

  playSmartgunBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy mechanical servo whirr + double caseless 10mm explosive thump
    const servoOsc = this.ctx.createOscillator();
    const servoGain = this.ctx.createGain();
    servoOsc.type = 'sawtooth';
    servoOsc.frequency.setValueAtTime(750, now);
    servoOsc.frequency.linearRampToValueAtTime(1200, now + 0.08);

    servoGain.gain.setValueAtTime(0.25, now);
    servoGain.gain.linearRampToValueAtTime(0.01, now + 0.08);

    servoOsc.connect(servoGain);
    servoGain.connect(this.getOut());
    servoOsc.start(now);
    servoOsc.stop(now + 0.08);

    const shotOsc = this.ctx.createOscillator();
    const shotGain = this.ctx.createGain();
    shotOsc.type = 'triangle';
    shotOsc.frequency.setValueAtTime(280, now + 0.02);
    shotOsc.frequency.exponentialRampToValueAtTime(60, now + 0.16);

    shotGain.gain.setValueAtTime(0.85, now + 0.02);
    shotGain.gain.linearRampToValueAtTime(0.01, now + 0.16);

    shotOsc.connect(shotGain);
    shotGain.connect(this.getOut());
    shotOsc.start(now + 0.02);
    shotOsc.stop(now + 0.16);
  }

  playChestbursterScurry() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High infant shriek + skittering claws
    const shriekOsc = this.ctx.createOscillator();
    const shriekGain = this.ctx.createGain();
    shriekOsc.type = 'sawtooth';
    shriekOsc.frequency.setValueAtTime(1800, now);
    shriekOsc.frequency.linearRampToValueAtTime(2800, now + 0.15);
    shriekOsc.frequency.exponentialRampToValueAtTime(600, now + 0.3);

    shriekGain.gain.setValueAtTime(0.6, now);
    shriekGain.gain.linearRampToValueAtTime(0.01, now + 0.3);

    shriekOsc.connect(shriekGain);
    shriekGain.connect(this.getOut());
    shriekOsc.start(now);
    shriekOsc.stop(now + 0.3);
  }

  playSpitterAcidMortar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Rising wet phlegm lob sound + descending ballistic whistle
    const lobOsc = this.ctx.createOscillator();
    const lobGain = this.ctx.createGain();
    lobOsc.type = 'triangle';
    lobOsc.frequency.setValueAtTime(160, now);
    lobOsc.frequency.linearRampToValueAtTime(450, now + 0.18);

    lobGain.gain.setValueAtTime(0.7, now);
    lobGain.gain.linearRampToValueAtTime(0.01, now + 0.2);

    lobOsc.connect(lobGain);
    lobGain.connect(this.getOut());
    lobOsc.start(now);
    lobOsc.stop(now + 0.2);

    const whistleOsc = this.ctx.createOscillator();
    const whistleGain = this.ctx.createGain();
    whistleOsc.type = 'sine';
    whistleOsc.frequency.setValueAtTime(950, now + 0.1);
    whistleOsc.frequency.exponentialRampToValueAtTime(350, now + 0.45);

    whistleGain.gain.setValueAtTime(0.4, now + 0.1);
    whistleGain.gain.linearRampToValueAtTime(0.01, now + 0.45);

    whistleOsc.connect(whistleGain);
    whistleGain.connect(this.getOut());
    whistleOsc.start(now + 0.1);
    whistleOsc.stop(now + 0.45);
  }

  /* Chantier 7: Web Audio Synthesizers for v39.0 Expansion */

  // 1. Iaijutsu Ultrasonic Steel Slice (Predators Hanzo / Yautja Dah'dt'de ceremonial katana)

  playIaijutsuSlice() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High unsheathing scrape
    const scrapeOsc = this.ctx.createOscillator();
    const scrapeGain = this.ctx.createGain();
    scrapeOsc.type = 'sawtooth';
    scrapeOsc.frequency.setValueAtTime(3200, now);
    scrapeOsc.frequency.exponentialRampToValueAtTime(1400, now + 0.08);
    scrapeGain.gain.setValueAtTime(0.5, now);
    scrapeGain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
    scrapeOsc.connect(scrapeGain);
    scrapeGain.connect(this.getOut());
    scrapeOsc.start(now);
    scrapeOsc.stop(now + 0.09);

    // Resonant singing steel blade tone
    const singOsc = this.ctx.createOscillator();
    const singGain = this.ctx.createGain();
    singOsc.type = 'sine';
    singOsc.frequency.setValueAtTime(880, now + 0.02);
    singOsc.frequency.exponentialRampToValueAtTime(440, now + 0.55);
    singGain.gain.setValueAtTime(0.65, now + 0.02);
    singGain.gain.exponentialRampToValueAtTime(0.005, now + 0.55);
    singOsc.connect(singGain);
    singGain.connect(this.getOut());
    singOsc.start(now + 0.02);
    singOsc.stop(now + 0.55);
  }

  // 2. High-Pressure Geothermal Steam Geyser Vent

  playSteamVentHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const bufSize = Math.floor(this.ctx.sampleRate * 0.45);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.25));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(3.0, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.75, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
  }

  // 3. USCM Radio Chirp & Phosphorus Flare Pop

  playRadioDistressBeacon() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Squelch pop
    const popOsc = this.ctx.createOscillator();
    const popGain = this.ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(1400, now);
    popOsc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
    popGain.gain.setValueAtTime(0.7, now);
    popGain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
    popOsc.connect(popGain);
    popGain.connect(this.getOut());
    popOsc.start(now);
    popOsc.stop(now + 0.06);

    // High radio beacon two-tone chirp
    [0.08, 0.16].forEach((delay, idx) => {
      const chirp = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      chirp.type = 'square';
      chirp.frequency.setValueAtTime(idx === 0 ? 1760 : 2349, now + delay);
      cGain.gain.setValueAtTime(0.25, now + delay);
      cGain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.06);
      chirp.connect(cGain);
      cGain.connect(this.getOut());
      chirp.start(now + delay);
      chirp.stop(now + delay + 0.06);
    });
  }

  // 4. Yautja Anti-Gravity Field Pulsing Hum

  playAntiGravHum() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.linearRampToValueAtTime(160, now + 0.25);
    osc.frequency.linearRampToValueAtTime(80, now + 0.6);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);
    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.65);
  }

  // 5. Molecular Acid Sizzling into Metallic Decking

  playAcidFloorHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const bufSize = Math.floor(this.ctx.sampleRate * 0.35);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i % 8 === 0 ? 1.0 : 0.3);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3200, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
  }

  // 6. Boss Phase Shift / Enrage Cavernous Roar

  playBossPhaseRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.8);

    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.95);
    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.95);
  }

  // 7. Perfect Parry Shield Clang & Kinetic Deflection (Prey 2022 / Concrete Jungle Canon)

  playParryClang() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High metal impact snap
    const snapOsc = this.ctx.createOscillator();
    const snapGain = this.ctx.createGain();
    snapOsc.type = 'square';
    snapOsc.frequency.setValueAtTime(2800, now);
    snapOsc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
    snapGain.gain.setValueAtTime(0.8, now);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
    snapOsc.connect(snapGain);
    snapGain.connect(this.getOut());
    snapOsc.start(now);
    snapOsc.stop(now + 0.06);

    // Resonant ringing brass/bone shield chime
    const ringOsc = this.ctx.createOscillator();
    const ringGain = this.ctx.createGain();
    ringOsc.type = 'triangle';
    ringOsc.frequency.setValueAtTime(1320, now);
    ringOsc.frequency.exponentialRampToValueAtTime(660, now + 0.65);
    ringGain.gain.setValueAtTime(0.7, now);
    ringGain.gain.exponentialRampToValueAtTime(0.005, now + 0.65);
    ringOsc.connect(ringGain);
    ringGain.connect(this.getOut());
    ringOsc.start(now);
    ringOsc.stop(now + 0.65);
  }

  // 8. High-Voltage Industrial Electrical Arc & Transformer Shockwave

  playElectricalArc() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Modulated plasma buzz
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(420, now + 0.15);
    osc.frequency.linearRampToValueAtTime(80, now + 0.4);

    gain.gain.setValueAtTime(0.75, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.45);

    // High crackle noise burst
    const bufSize = Math.floor(this.ctx.sampleRate * 0.3);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.2 ? 1.0 : 0.15);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.6, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.getOut());
    noise.start(now);
  }

  // 9. USCM M290 Supply Cache Pneumatic Decompression

  playSupplyCacheOpen() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pneumatic gas hiss
    const bufSize = Math.floor(this.ctx.sampleRate * 0.5);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.25));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);

    // Heavy hydraulic latch click
    const click = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    click.type = 'sine';
    click.frequency.setValueAtTime(320, now + 0.15);
    click.frequency.exponentialRampToValueAtTime(70, now + 0.28);
    cGain.gain.setValueAtTime(0.7, now + 0.15);
    cGain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
    click.connect(cGain);
    cGain.connect(this.getOut());
    click.start(now + 0.15);
    click.stop(now + 0.28);
  }

  // 10. Heavy Hydraulic Blast Door Steel Grinding

  playHydraulicDoorGrind() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.4);
    osc.frequency.linearRampToValueAtTime(65, now + 0.8);

    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.85);
  }

  // 11. Seegson Working Joe Synthesizer Chime

  playWorkingJoeVoice() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [440, 554, 659].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);
      gain.gain.setValueAtTime(0.25, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.18);
      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.18);
    });
  }

  // 12. Muffled Visceral Stealth Assassination (Predator 1987 / Prey 2022)

  playStealthAssassination() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Suppressed blade impale
    const bladeOsc = this.ctx.createOscillator();
    const bladeGain = this.ctx.createGain();
    bladeOsc.type = 'triangle';
    bladeOsc.frequency.setValueAtTime(320, now);
    bladeOsc.frequency.exponentialRampToValueAtTime(60, now + 0.18);
    bladeGain.gain.setValueAtTime(0.85, now);
    bladeGain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
    bladeOsc.connect(bladeGain);
    bladeGain.connect(this.getOut());
    bladeOsc.start(now);
    bladeOsc.stop(now + 0.22);

    // Visceral crunch / tear
    const bufSize = Math.floor(this.ctx.sampleRate * 0.25);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.7, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.getOut());
    noise.start(now);
  }

  // 13. Chestburster Embryo Incubation Warning EKG Beep

  playChestbursterIncubationBeep(tempo = 1.0) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.setValueAtTime(1320, now + 0.04);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.12);
  }

  // 14. Industrial Cargo Crane Cable Snap & Impact Crash

  playCargoCraneCableSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Cable snap whiplash
    const snapOsc = this.ctx.createOscillator();
    const snapGain = this.ctx.createGain();
    snapOsc.type = 'sawtooth';
    snapOsc.frequency.setValueAtTime(1800, now);
    snapOsc.frequency.exponentialRampToValueAtTime(180, now + 0.12);
    snapGain.gain.setValueAtTime(0.9, now);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
    snapOsc.connect(snapGain);
    snapGain.connect(this.getOut());
    snapOsc.start(now);
    snapOsc.stop(now + 0.14);

    // Heavy 5-ton container ground smash
    const smashOsc = this.ctx.createOscillator();
    const smashGain = this.ctx.createGain();
    smashOsc.type = 'square';
    smashOsc.frequency.setValueAtTime(90, now + 0.08);
    smashOsc.frequency.exponentialRampToValueAtTime(25, now + 0.85);
    smashGain.gain.setValueAtTime(0.95, now + 0.08);
    smashGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);
    smashOsc.connect(smashGain);
    smashGain.connect(this.getOut());
    smashOsc.start(now + 0.08);
    smashOsc.stop(now + 0.9);
  }

  // 15. Space Jockey Derelict Biomechanical Cosmic Drone

  playDerelictHum() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(55, now);
    osc1.frequency.linearRampToValueAtTime(65, now + 1.2);
    osc1.frequency.linearRampToValueAtTime(50, now + 2.4);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(110.5, now);
    osc2.frequency.linearRampToValueAtTime(112, now + 2.4);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 2.5);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.getOut());

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.5);
    osc2.stop(now + 2.5);
  }

  // 16. Caustic Acid Trench Boiling & Effervescent Fume Bubble

  playAcidTrenchBubble() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    for (let b = 0; b < 3; b++) {
      const bOsc = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      bOsc.type = 'sine';
      bOsc.frequency.setValueAtTime(260 + Math.random() * 200, now + b * 0.08);
      bOsc.frequency.exponentialRampToValueAtTime(600 + Math.random() * 300, now + b * 0.08 + 0.06);
      bGain.gain.setValueAtTime(0.35, now + b * 0.08);
      bGain.gain.exponentialRampToValueAtTime(0.01, now + b * 0.08 + 0.07);
      bOsc.connect(bGain);
      bGain.connect(this.getOut());
      bOsc.start(now + b * 0.08);
      bOsc.stop(now + b * 0.08 + 0.07);
    }
  }

  // === v42.0 PROCEDURAL AUDIO SYNTHESIZERS ===

  // 17. Emergency Atmospheric Decompression Airlock Vacuum Roar (Alien 1979 / Aliens 1986)

  playDecompressionWhoosh() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Buffer-based white noise wind generator with sweeping low-pass filter
    const bufferSize = this.ctx.sampleRate * 2.0;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 1.8);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.9, now);
    gain.gain.linearRampToValueAtTime(0.7, now + 1.0);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 2.0);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 2.0);

    // Deep sub-bass vortex rumble
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(80, now);
    sub.frequency.exponentialRampToValueAtTime(25, now + 1.8);

    subGain.gain.setValueAtTime(0.65, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 1.8);

    sub.connect(subGain);
    subGain.connect(this.getOut());
    sub.start(now);
    sub.stop(now + 1.8);
  }

  // 18. Trax-Net Micro-Beacon Tracking Chirp (AVP 2 / Concrete Jungle)

  playTraxNetBeep() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.linearRampToValueAtTime(3200, now + 0.05);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.getOut());

    osc.start(now);
    osc.stop(now + 0.08);
  }

  // 19. Catwalk Structural Concrete & Steel Shear Pillar Collapse (Aliens 1986 / AvP 2004)

  playPillarCollapse() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Screeching metallic shear
    const screech = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    screech.type = 'sawtooth';
    screech.frequency.setValueAtTime(850, now);
    screech.frequency.exponentialRampToValueAtTime(110, now + 0.6);

    sGain.gain.setValueAtTime(0.75, now);
    sGain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);
    screech.connect(sGain);
    sGain.connect(this.getOut());
    screech.start(now);
    screech.stop(now + 0.65);

    // Deep seismic impact crash
    const crash = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    crash.type = 'triangle';
    crash.frequency.setValueAtTime(140, now + 0.1);
    crash.frequency.exponentialRampToValueAtTime(28, now + 1.2);

    cGain.gain.setValueAtTime(0.9, now + 0.1);
    cGain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);
    crash.connect(cGain);
    cGain.connect(this.getOut());
    crash.start(now + 0.1);
    crash.stop(now + 1.2);
  }

  // 20. Plasma Glaive High-Speed Rotary Energy Whirl (Aliens: Fireteam Elite / Xenogenesis)

  playPlasmaGlaiveWhirl() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(180, now);
    osc1.frequency.linearRampToValueAtTime(360, now + 0.15);
    osc1.frequency.linearRampToValueAtTime(180, now + 0.3);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(360, now);
    osc2.frequency.linearRampToValueAtTime(720, now + 0.15);
    osc2.frequency.linearRampToValueAtTime(360, now + 0.3);

    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.getOut());

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.35);
    osc2.stop(now + 0.35);
  }

  // 21. High-Pressure Steam Conduit Rupture & Scalding Spray Hiss (Alien 3 / Aliens 1986)

  playSteamJetHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.Q.setValueAtTime(3.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 0.8);
  }

  /* =========================================================================
     v43.0 APEX SYNTHESIZERS (Aliens 1986 / Predator 2 / Prey / AvP Canon)
     ========================================================================= */

  // 22. Queen Ovipositor Peristaltic Contraction & Egg-Laying Squelch (Aliens 1986)

  playOvipositorPump() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(65, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.6);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.linearRampToValueAtTime(550, now + 0.2);
    filter.frequency.linearRampToValueAtTime(180, now + 0.6);

    gain.gain.setValueAtTime(0.75, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    osc.start(now);
    osc.stop(now + 0.65);
  }

  // 23. Queen Ovipositor Rupture & Visceral Acidic Detonation (Aliens 1986)

  playOvipositorRupture() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy biological explosion noise
    const bufferSize = this.ctx.sampleRate * 1.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(120, now + 1.1);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.95, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    // Tearing screech
    const screech = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    screech.type = 'sawtooth';
    screech.frequency.setValueAtTime(800, now);
    screech.frequency.linearRampToValueAtTime(280, now + 0.5);
    sGain.gain.setValueAtTime(0.5, now);
    sGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    screech.connect(sGain);
    sGain.connect(this.getOut());
    screech.start(now);
    screech.stop(now + 0.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 1.2);
  }

  // 24. Atmospheric Condenser Ion Storm Surge & Lightning Rod Strike (Alien 3 / Fiorina 161)

  playIonStormCharge() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Rising high-voltage ionization frequency sweep
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(3600, now + 0.8);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.8, now + 0.8);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 1.2);

    // Crackling thunderclap discharge
    setTimeout(() => {
      if (!this.ctx || this.isMuted) return;
      const cNow = this.ctx.currentTime;
      const tOsc = this.ctx.createOscillator();
      const tGain = this.ctx.createGain();
      tOsc.type = 'sawtooth';
      tOsc.frequency.setValueAtTime(80, cNow);
      tOsc.frequency.exponentialRampToValueAtTime(25, cNow + 0.9);
      tGain.gain.setValueAtTime(1.0, cNow);
      tGain.gain.exponentialRampToValueAtTime(0.01, cNow + 0.9);
      tOsc.connect(tGain);
      tGain.connect(this.getOut());
      tOsc.start(cNow);
      tOsc.stop(cNow + 0.9);
    }, 750);
  }

  // 25. Smart-Disc Telemetric Remote Hover Whine (Predator 2 / AVP 2010)

  playSmartDiscHoverHum() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.linearRampToValueAtTime(1600, now + 0.2);
    osc.frequency.linearRampToValueAtTime(1150, now + 0.4);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.45);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.45);
  }

  // 26. Liquid Nitrogen Flash Freeze Deluge & Crystalline Crackle (Alien: Resurrection 1997)

  playLiquidNitrogenBlast() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.9;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2400, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

    // High crystalline tinkle
    const chime = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(4200, now);
    chime.frequency.exponentialRampToValueAtTime(1800, now + 0.4);
    cGain.gain.setValueAtTime(0.45, now);
    cGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    chime.connect(cGain);
    cGain.connect(this.getOut());
    chime.start(now);
    chime.stop(now + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 0.9);
  }

  // 27. Bio-Resin Webbing Stretch & Adhesive Tear (Aliens 1986)

  playWebbingSquish() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.25);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.28);
  }

  /* =========================================================================
     v44.0 APEX SYNTHESIZERS (Marvel Comics Alien 2021-2024 / Aliens 1986)
     ========================================================================= */

  // 28. Marvel Alpha Xenomorph Subsonic Command Roar (Marvel Alien: Bloodlines)

  playAlphaCommandRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(95, now);
    osc1.frequency.linearRampToValueAtTime(160, now + 0.3);
    osc1.frequency.exponentialRampToValueAtTime(40, now + 1.2);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(45, now);
    osc2.frequency.linearRampToValueAtTime(80, now + 0.3);
    osc2.frequency.exponentialRampToValueAtTime(28, now + 1.2);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);
    filter.frequency.linearRampToValueAtTime(850, now + 0.3);
    filter.frequency.exponentialRampToValueAtTime(150, now + 1.2);

    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.25);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.25);
    osc2.stop(now + 1.25);
  }

  // 29. Mosquito / Midge Micro-Xenomorph Swarm Buzz (Marvel Alien: Icarus)

  playMicroSwarmBuzz() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.linearRampToValueAtTime(3200, now + 0.15);
    osc.frequency.linearRampToValueAtTime(1900, now + 0.35);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.4);
  }

  // 30. Sub-Zero Cryo-Xenomorph Frost Breath Exhalation (Marvel Alien: Thaw)

  playCryoFrostBreath() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.75;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.Q.setValueAtTime(4.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.75);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 0.75);
  }

  // 31. Steel Team Cybernetic Xenomorph Targeting Chirp & Static (Marvel Alien: Steel Team)

  playCyberXenoStatic() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(950, now);
    osc.frequency.setValueAtTime(1600, now + 0.06);
    osc.frequency.setValueAtTime(780, now + 0.12);
    osc.frequency.setValueAtTime(2200, now + 0.18);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // 32. P-5000 Caterpillar Power Loader Dual Hydraulic Clamp Crush (Aliens 1986)

  playPowerLoaderClamp() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy hydraulic hiss
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.5);

    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.55);

    // Steel clamp impact clang
    setTimeout(() => {
      if (!this.ctx || this.isMuted) return;
      const cNow = this.ctx.currentTime;
      const cOsc = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      cOsc.type = 'triangle';
      cOsc.frequency.setValueAtTime(420, cNow);
      cOsc.frequency.exponentialRampToValueAtTime(80, cNow + 0.35);
      cGain.gain.setValueAtTime(0.9, cNow);
      cGain.gain.exponentialRampToValueAtTime(0.01, cNow + 0.35);
      cOsc.connect(cGain);
      cGain.connect(this.getOut());
      cOsc.start(cNow);
      cOsc.stop(cNow + 0.35);
    }, 180);
  }

  // 33. Yautja Incinerator Plasma Flamer Stream (Dark Horse / Marvel Predator)

  playPlasmaFlamerStream() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.45;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(850, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 0.45);
  }

  // 34. Predalien Praetorian Belly Vomit Regurgitation (AVP: Requiem 2007)

  playPredalienBellyVomit() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Visceral guttural throat heave
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.85);

    oscGain.gain.setValueAtTime(0.7, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    osc.connect(oscGain);
    oscGain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.85);

    // Pressurized acidic bile spray
    const bufferSize = this.ctx.sampleRate * 0.75;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, now);
    filter.Q.setValueAtTime(2.5, now);

    const sprayGain = this.ctx.createGain();
    sprayGain.gain.setValueAtTime(0.01, now);
    sprayGain.gain.linearRampToValueAtTime(0.65, now + 0.15);
    sprayGain.gain.exponentialRampToValueAtTime(0.01, now + 0.75);

    noise.connect(filter);
    filter.connect(sprayGain);
    sprayGain.connect(this.getOut());

    noise.start(now + 0.1);
    noise.stop(now + 0.85);
  }

  // 35. USCM M577 APC 20mm Boyars Rapid Auto-Cannon (Aliens 1986)

  playAPCAutocannon() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy mechanical breach punch
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.12);

    oscGain.gain.setValueAtTime(0.85, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    osc.connect(oscGain);
    oscGain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.12);

    // High-explosive muzzle blast
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(350, now);

    const blastGain = this.ctx.createGain();
    blastGain.gain.setValueAtTime(0.7, now);
    blastGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    noise.connect(filter);
    filter.connect(blastGain);
    blastGain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 0.1);

    // High metallic chamber ping
    const pingOsc = this.ctx.createOscillator();
    const pingGain = this.ctx.createGain();
    pingOsc.type = 'triangle';
    pingOsc.frequency.setValueAtTime(1400, now + 0.02);
    pingOsc.frequency.exponentialRampToValueAtTime(800, now + 0.16);

    pingGain.gain.setValueAtTime(0.3, now + 0.02);
    pingGain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);

    pingOsc.connect(pingGain);
    pingGain.connect(this.getOut());
    pingOsc.start(now + 0.02);
    pingOsc.stop(now + 0.16);
  }

  // 36. Colony Reactor Meltdown Klaxon Alarm (Aliens 1986 Hadley's Hope)

  playReactorAlarm() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';

    // Two-tone rising and falling industrial emergency klaxon
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.linearRampToValueAtTime(780, now + 0.28);
    osc.frequency.setValueAtTime(780, now + 0.38);
    osc.frequency.linearRampToValueAtTime(360, now + 0.65);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0.55, now + 0.05);
    gain.gain.setValueAtTime(0.55, now + 0.45);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.65);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    osc.start(now);
    osc.stop(now + 0.65);
  }

  // 37. Royal Winged Facehugger Shriek & Wing Swoop (Alien 3 / Isolation Lore)

  playRoyalFacehuggerShriek() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Piercing chitinous cry
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';

    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.linearRampToValueAtTime(3200, now + 0.18);
    osc.frequency.linearRampToValueAtTime(1400, now + 0.55);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.55);

    // Leathery wing membrane flutter
    const flutterOsc = this.ctx.createOscillator();
    const flutterGain = this.ctx.createGain();
    flutterOsc.type = 'sine';
    flutterOsc.frequency.setValueAtTime(28, now);

    flutterGain.gain.setValueAtTime(0.4, now);
    flutterGain.gain.linearRampToValueAtTime(0.01, now + 0.5);

    flutterOsc.connect(flutterGain);
    flutterGain.connect(this.getOut());
    flutterOsc.start(now);
    flutterOsc.stop(now + 0.5);
  }

  // 38. Yautja Plasma Pistol 3-Round Ionized Burst (AVP: Requiem 2007 Wolf)

  playPlasmaPistolBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1600, t);
      osc.frequency.exponentialRampToValueAtTime(260, t + 0.075);

      gain.gain.setValueAtTime(0.48, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.075);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, t);
      filter.Q.setValueAtTime(2.0, t);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOut());

      osc.start(t);
      osc.stop(t + 0.08);
    }
  }

  // 39. High-Voltage Electric Floor Grid Arc Hum & 15kV Discharge

  playElectricFloorHum() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 50Hz AC Substation Hum
    const humOsc = this.ctx.createOscillator();
    const humGain = this.ctx.createGain();
    humOsc.type = 'triangle';
    humOsc.frequency.setValueAtTime(60, now);

    humGain.gain.setValueAtTime(0.65, now);
    humGain.gain.linearRampToValueAtTime(0.01, now + 0.8);

    humOsc.connect(humGain);
    humGain.connect(this.getOut());
    humOsc.start(now);
    humOsc.stop(now + 0.8);

    // 15 kV High-voltage crackling snaps
    const bufferSize = this.ctx.sampleRate * 0.7;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() > 0.82 ? (Math.random() * 2 - 1) : 0;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2800, now);

    const sparkGain = this.ctx.createGain();
    sparkGain.gain.setValueAtTime(0.5, now);
    sparkGain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

    noise.connect(filter);
    filter.connect(sparkGain);
    sparkGain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 0.7);
  }

  // 40. Yautja Ki'cte Gauntlet Grapple (Concrete Jungle / Prey 2022)

  playGauntletGrapple() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Armored gauntlet choke lock
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.22);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.22);

    // Chitin crush crack
    const pingOsc = this.ctx.createOscillator();
    const pingGain = this.ctx.createGain();
    pingOsc.type = 'sawtooth';
    pingOsc.frequency.setValueAtTime(680, now + 0.04);
    pingOsc.frequency.exponentialRampToValueAtTime(120, now + 0.18);

    pingGain.gain.setValueAtTime(0.55, now + 0.04);
    pingGain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    pingOsc.connect(pingGain);
    pingGain.connect(this.getOut());
    pingOsc.start(now + 0.04);
    pingOsc.stop(now + 0.18);
  }

  // 41. Yautja Seismic Slam & Floor Shockwave Impact

  playHeavySlamImpact() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-bass crater detonation
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(90, now);
    subOsc.frequency.exponentialRampToValueAtTime(22, now + 0.5);

    subGain.gain.setValueAtTime(0.95, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    subOsc.connect(subGain);
    subGain.connect(this.getOut());
    subOsc.start(now);
    subOsc.stop(now + 0.5);

    // Concrete shattering debris noise
    const bufferSize = this.ctx.sampleRate * 0.35;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);

    const shatterGain = this.ctx.createGain();
    shatterGain.gain.setValueAtTime(0.7, now);
    shatterGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    noise.connect(filter);
    filter.connect(shatterGain);
    shatterGain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 0.35);
  }

  // 42. USCM M56 Smartgun 1200 RPM Sustained Fire (Aliens 1986 Vasquez/Drake)

  playSmartgunSustainedFire() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High cyclic mechanical piston strike (10x28mm caseless)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.05);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.05);

    // Muzzle blast noise burst
    const bufferSize = this.ctx.sampleRate * 0.045;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.8, now);

    const blastGain = this.ctx.createGain();
    blastGain.gain.setValueAtTime(0.65, now);
    blastGain.gain.exponentialRampToValueAtTime(0.01, now + 0.045);

    noise.connect(filter);
    filter.connect(blastGain);
    blastGain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.045);
  }

  // 43. Derelict Ship Blue Laser Mist Disruption (Alien 1979 Kane's Descent)

  playLaserMistDisruption() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.linearRampToValueAtTime(3600, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.45);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.setValueAtTime(6.0, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.45);
  }

  // 44. Weyland-Yutani Combat Synthetic Milky White Blood Spurt (Alien 1979 / Isolation)

  playSyntheticMilkSpurt() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pressurized hydraulic glycol hiss
    const bufferSize = this.ctx.sampleRate * 0.45;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(850, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.45);

    // Synthetic servo short-circuit sizzle
    const sizzleOsc = this.ctx.createOscillator();
    const sizzleGain = this.ctx.createGain();
    sizzleOsc.type = 'sawtooth';
    sizzleOsc.frequency.setValueAtTime(480, now + 0.05);
    sizzleOsc.frequency.linearRampToValueAtTime(120, now + 0.35);

    sizzleGain.gain.setValueAtTime(0.35, now + 0.05);
    sizzleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    sizzleOsc.connect(sizzleGain);
    sizzleGain.connect(this.getOut());
    sizzleOsc.start(now + 0.05);
    sizzleOsc.stop(now + 0.35);
  }

  // 45. Yautja Cyber-Hunt Bionic Exosuit Deploy & Forcefield Hum (Concrete Jungle / The Predator)

  playCyberExosuitDeploy() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High torque hydraulic servo spin up
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(90, now);
    osc.frequency.linearRampToValueAtTime(540, now + 0.4);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.65);

    // Resonant electromagnetic forcefield pulse
    const shieldOsc = this.ctx.createOscillator();
    const shieldGain = this.ctx.createGain();
    shieldOsc.type = 'sine';
    shieldOsc.frequency.setValueAtTime(180, now + 0.15);
    shieldOsc.frequency.linearRampToValueAtTime(80, now + 0.7);

    shieldGain.gain.setValueAtTime(0.5, now + 0.15);
    shieldGain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

    shieldOsc.connect(shieldGain);
    shieldGain.connect(this.getOut());
    shieldOsc.start(now + 0.15);
    shieldOsc.stop(now + 0.7);
  }

  // 46. Yautja Neurotoxin Gas Canister Spray (Predator 2 / Hunting Grounds)

  playNeurotoxinHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.65;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(3.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.55, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.65);
  }

  // 47. Colonial JP-4 Fuel Line Rupture Spray (Aliens 1986 Hadley's Hope)

  playFuelLeakSpray() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(550, now);
    filter.Q.setValueAtTime(1.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.5);
  }

  // 48. Chameleon Stalker Optical Cloak & Silent Hiss (Aliens: Rogue)

  playStalkerChameleonHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(950, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.35);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(600, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.35);
  }

  // 49. Exosuit Jet Leap Ground Slam Shockwave

  playGroundSlamImpact() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Detonating sub-bass floor slam
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(110, now);
    subOsc.frequency.exponentialRampToValueAtTime(18, now + 0.6);

    subGain.gain.setValueAtTime(1.0, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    subOsc.connect(subGain);
    subGain.connect(this.getOut());
    subOsc.start(now);
    subOsc.stop(now + 0.6);

    // Compressed air shockwave blast
    const bufferSize = this.ctx.sampleRate * 0.4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.4);
  }

  // 50. Giant Trilobite Cephalopod Tentacle Constriction & Visceral Squeeze (Prometheus 2012)

  playTrilobiteTentacleConstrict() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Muscular deep flesh contraction (65Hz -> 145Hz -> 38Hz)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(65, now);
    osc.frequency.linearRampToValueAtTime(145, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.65);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.Q.setValueAtTime(4.0, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.65);

    // Wet suction release
    const bufferSize = this.ctx.sampleRate * 0.35;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const nFilter = this.ctx.createBiquadFilter();
    nFilter.type = 'lowpass';
    nFilter.frequency.setValueAtTime(650, now + 0.1);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.45, now + 0.1);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(this.getOut());
    noise.start(now + 0.1);
    noise.stop(now + 0.45);
  }

  // 51. The Deacon Titan Pointed Head Snap & Decoupled Pharyngeal Jaw (Prometheus 2012)

  playDeaconJawHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pointed skull jaw snap
    const snapOsc = this.ctx.createOscillator();
    const snapGain = this.ctx.createGain();
    snapOsc.type = 'triangle';
    snapOsc.frequency.setValueAtTime(880, now);
    snapOsc.frequency.exponentialRampToValueAtTime(110, now + 0.12);

    snapGain.gain.setValueAtTime(0.85, now);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    snapOsc.connect(snapGain);
    snapGain.connect(this.getOut());
    snapOsc.start(now);
    snapOsc.stop(now + 0.12);

    // High frequency ancient primordial hiss
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2600, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(950, now + 0.55);

    gain.gain.setValueAtTime(0.5, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.setValueAtTime(5.0, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    osc.start(now + 0.05);
    osc.stop(now + 0.55);
  }

  // 52. Ancient Yautja Plasma Scythe Resonant Cleave (AvP Extinction 2003)

  playPlasmaScytheCleave() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Resonant ion plasma blade hum
    const humOsc = this.ctx.createOscillator();
    const humGain = this.ctx.createGain();
    humOsc.type = 'sawtooth';
    humOsc.frequency.setValueAtTime(140, now);
    humOsc.frequency.linearRampToValueAtTime(520, now + 0.18);
    humOsc.frequency.exponentialRampToValueAtTime(95, now + 0.45);

    humGain.gain.setValueAtTime(0.8, now);
    humGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    const humFilter = this.ctx.createBiquadFilter();
    humFilter.type = 'bandpass';
    humFilter.frequency.setValueAtTime(480, now);
    humFilter.Q.setValueAtTime(3.5, now);

    humOsc.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(this.getOut());
    humOsc.start(now);
    humOsc.stop(now + 0.45);

    // High energy arc sweep crackle
    const sweepOsc = this.ctx.createOscillator();
    const sweepGain = this.ctx.createGain();
    sweepOsc.type = 'sine';
    sweepOsc.frequency.setValueAtTime(1800, now);
    sweepOsc.frequency.exponentialRampToValueAtTime(350, now + 0.35);

    sweepGain.gain.setValueAtTime(0.55, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    sweepOsc.connect(sweepGain);
    sweepGain.connect(this.getOut());
    sweepOsc.start(now);
    sweepOsc.stop(now + 0.35);
  }

  // 53. USCM M41A Underbarrel 30mm HEDP Grenade Launch & Detonation (Aliens 1986 Hicks)

  playM41AGrenadeLaunch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Distinct heavy pneumatic "thunk" (140Hz -> 32Hz)
    const thunkOsc = this.ctx.createOscillator();
    const thunkGain = this.ctx.createGain();
    thunkOsc.type = 'sine';
    thunkOsc.frequency.setValueAtTime(145, now);
    thunkOsc.frequency.exponentialRampToValueAtTime(32, now + 0.18);

    thunkGain.gain.setValueAtTime(0.9, now);
    thunkGain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    thunkOsc.connect(thunkGain);
    thunkGain.connect(this.getOut());
    thunkOsc.start(now);
    thunkOsc.stop(now + 0.18);

    // Whistling aerodynamic arc
    const whistleOsc = this.ctx.createOscillator();
    const whistleGain = this.ctx.createGain();
    whistleOsc.type = 'triangle';
    whistleOsc.frequency.setValueAtTime(920, now + 0.05);
    whistleOsc.frequency.exponentialRampToValueAtTime(380, now + 0.35);

    whistleGain.gain.setValueAtTime(0.35, now + 0.05);
    whistleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    whistleOsc.connect(whistleGain);
    whistleGain.connect(this.getOut());
    whistleOsc.start(now + 0.05);
    whistleOsc.stop(now + 0.35);
  }

  // 54. Atmospheric Condenser Cryo-Vent Flush Valve (Alien 3 / Fiorina 161)

  playCryoVentFlush() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.65;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.65);
    filter.Q.setValueAtTime(2.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.85, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.65);
  }

  // 55. Manta Swarmer Flying Xenomorph Supersonic Dive Screech (Kenner / Marvel 2023)

  playMantaDiveScreech() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(3200, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.45);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(800, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.45);
  }

  // 56. Engineer Black Mutagen Ceramic Urn Shatter & Sizzle (Prometheus 2012)

  playEngineerUrnDetonation() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Ceramic impact crack
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1250, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.12);

    // Chemical black goo bubbling & sizzling hiss
    const bufferSize = this.ctx.sampleRate * 0.55;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, now);
    filter.Q.setValueAtTime(4.0, now);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.6, now + 0.05);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.getOut());
    noise.start(now + 0.05);
    noise.stop(now + 0.55);
  }

  // 57. The Deacon Primordial Spine Extraction Gong (Prometheus / Lore)

  playDeaconSpineRip() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-harmonic resonant gong (78Hz fundamental)
    const fundamental = this.ctx.createOscillator();
    const fGain = this.ctx.createGain();
    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(78, now);
    fundamental.frequency.exponentialRampToValueAtTime(26, now + 1.2);

    fGain.gain.setValueAtTime(0.95, now);
    fGain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    fundamental.connect(fGain);
    fGain.connect(this.getOut());
    fundamental.start(now);
    fundamental.stop(now + 1.2);

    // Visceral bone cracking layer
    const crackOsc = this.ctx.createOscillator();
    const crackGain = this.ctx.createGain();
    crackOsc.type = 'sawtooth';
    crackOsc.frequency.setValueAtTime(540, now);
    crackOsc.frequency.exponentialRampToValueAtTime(90, now + 0.25);

    crackGain.gain.setValueAtTime(0.7, now);
    crackGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    crackOsc.connect(crackGain);
    crackGain.connect(this.getOut());
    crackOsc.start(now);
    crackOsc.stop(now + 0.25);
  }

  /* === v48.0 10-CHANTIER EXPANSION: 8 NEW PROCEDURAL SYNTHESIZERS (METHODS 58-65) === */

  // 58. Yautja Scout Ship Stratospheric Thermal Beam Strike (AVP 2004 / Concrete Jungle)

  playScoutShipOrbitalBeam() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Descending stratospheric ion lock-on whine (920Hz -> 62Hz)
    const lockOsc = this.ctx.createOscillator();
    const lockGain = this.ctx.createGain();
    lockOsc.type = 'sawtooth';
    lockOsc.frequency.setValueAtTime(920, now);
    lockOsc.frequency.exponentialRampToValueAtTime(62, now + 0.85);

    lockGain.gain.setValueAtTime(0.75, now);
    lockGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

    lockOsc.connect(lockGain);
    lockGain.connect(this.getOut());
    lockOsc.start(now);
    lockOsc.stop(now + 0.9);

    // Sustained deep sub-bass thermal plasma roar
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(54, now + 0.15);
    subOsc.frequency.linearRampToValueAtTime(38, now + 1.4);

    subGain.gain.setValueAtTime(0.9, now + 0.15);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 1.4);

    subOsc.connect(subGain);
    subGain.connect(this.getOut());
    subOsc.start(now + 0.15);
    subOsc.stop(now + 1.4);
  }

  // 59. USCM M77 Gauss / Railgun Hypersonic Mach 7 Discharge (Aliens: Colonial Marines / Dark Horse)

  playM77GaussRailgunFire() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Magnetic capacitor discharge snap (3100Hz -> 120Hz)
    const railOsc = this.ctx.createOscillator();
    const railGain = this.ctx.createGain();
    railOsc.type = 'square';
    railOsc.frequency.setValueAtTime(3100, now);
    railOsc.frequency.exponentialRampToValueAtTime(120, now + 0.28);

    railGain.gain.setValueAtTime(0.85, now);
    railGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    railOsc.connect(railGain);
    railGain.connect(this.getOut());
    railOsc.start(now);
    railOsc.stop(now + 0.3);

    // Hypersonic air-splitting boom
    const boomOsc = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    boomOsc.type = 'sawtooth';
    boomOsc.frequency.setValueAtTime(220, now + 0.02);
    boomOsc.frequency.exponentialRampToValueAtTime(28, now + 0.45);

    boomGain.gain.setValueAtTime(0.9, now + 0.02);
    boomGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    boomOsc.connect(boomGain);
    boomGain.connect(this.getOut());
    boomOsc.start(now + 0.02);
    boomOsc.stop(now + 0.45);
  }

  // 60. Fiorina 161 Molten Lead Foundry Pour & Steam Sizzle (Alien 3 1992)

  playMoltenLeadPour() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy liquid metal torrent rumble (92Hz)
    const pourOsc = this.ctx.createOscillator();
    const pourGain = this.ctx.createGain();
    pourOsc.type = 'triangle';
    pourOsc.frequency.setValueAtTime(92, now);
    pourOsc.frequency.linearRampToValueAtTime(64, now + 1.1);

    pourGain.gain.setValueAtTime(0.8, now);
    pourGain.gain.exponentialRampToValueAtTime(0.01, now + 1.1);

    pourOsc.connect(pourGain);
    pourGain.connect(this.getOut());
    pourOsc.start(now);
    pourOsc.stop(now + 1.1);

    // Incandescent 1200C steam hiss
    const bufferSize = this.ctx.sampleRate * 0.8;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1950, now);
    filter.Q.setValueAtTime(2.5, now);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.65, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.8);
  }

  // 61. Reprogrammed Weyland-Yutani Combat Synthetic "Bishop Protocol" Telemetry Beep (Aliens 1986)

  playAndroidAllyVoiceBeep() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const freqs = [1240, 1620, 2080];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.07);

      gain.gain.setValueAtTime(0.45, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.07 + 0.06);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.06);
    });
  }

  // 62. The King Alien / Rogue Titan Abyssal Dominance Roar (Aliens: Rogue / Kenner Canon)

  playRogueKingRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Abyssal guttural sub-bass roar (58Hz -> 34Hz)
    const bassOsc = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(58, now);
    bassOsc.frequency.linearRampToValueAtTime(84, now + 0.35);
    bassOsc.frequency.exponentialRampToValueAtTime(34, now + 1.1);

    bassGain.gain.setValueAtTime(0.9, now);
    bassGain.gain.exponentialRampToValueAtTime(0.01, now + 1.1);

    bassOsc.connect(bassGain);
    bassGain.connect(this.getOut());
    bassOsc.start(now);
    bassOsc.stop(now + 1.1);

    // Metallic royal screech harmonic
    const screechOsc = this.ctx.createOscillator();
    const screechGain = this.ctx.createGain();
    screechOsc.type = 'square';
    screechOsc.frequency.setValueAtTime(480, now + 0.1);
    screechOsc.frequency.linearRampToValueAtTime(920, now + 0.45);
    screechOsc.frequency.exponentialRampToValueAtTime(190, now + 0.95);

    screechGain.gain.setValueAtTime(0.55, now + 0.1);
    screechGain.gain.exponentialRampToValueAtTime(0.01, now + 0.95);

    screechOsc.connect(screechGain);
    screechGain.connect(this.getOut());
    screechOsc.start(now + 0.1);
    screechOsc.stop(now + 0.95);
  }

  // 63. Yautja Legendary Bio-Mask Pneumatic Lock & Optical Calibration Click

  playBioMaskSwitchClick() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pneumatic seal lock click
    const clickOsc = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(420, now);
    clickOsc.frequency.exponentialRampToValueAtTime(1480, now + 0.14);

    clickGain.gain.setValueAtTime(0.65, now);
    clickGain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);

    clickOsc.connect(clickGain);
    clickGain.connect(this.getOut());
    clickOsc.start(now);
    clickOsc.stop(now + 0.16);
  }

  // 64. LV-426 Pyroclastic Volcanic Ash Storm Thunder & Static Discharge

  playVolcanicAshThunder() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const rumble = this.ctx.createOscillator();
    const rGain = this.ctx.createGain();
    rumble.type = 'sawtooth';
    rumble.frequency.setValueAtTime(72, now);
    rumble.frequency.exponentialRampToValueAtTime(24, now + 1.2);

    rGain.gain.setValueAtTime(0.75, now);
    rGain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    rumble.connect(rGain);
    rGain.connect(this.getOut());
    rumble.start(now);
    rumble.stop(now + 1.2);
  }

  // 65. Cinematic Bullet-Time Trophy Execution Time-Dilation Whoosh

  playExecutionBulletTimeWhoosh() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const whoosh = this.ctx.createOscillator();
    const wGain = this.ctx.createGain();
    whoosh.type = 'sine';
    whoosh.frequency.setValueAtTime(340, now);
    whoosh.frequency.exponentialRampToValueAtTime(38, now + 0.75);

    wGain.gain.setValueAtTime(0.85, now);
    wGain.gain.exponentialRampToValueAtTime(0.01, now + 0.75);

    whoosh.connect(wGain);
    wGain.connect(this.getOut());
    whoosh.start(now);
    whoosh.stop(now + 0.75);
  }

  /* ============================================================================
   * v49.0 — 8 NEW PROCEDURAL SYNTHESIZERS (METHODS 66 TO 73) + QA #3 SFX FIXES
   * ============================================================================ */

  // QA #3 Fix: Diegetic Yautja Bio-Mask Hitmarker Chime + Low-Health Medical Alert

  playDiegeticHitmarker(isCritical = false) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastHitmarkerTime < 0.045) return; // Anti-spam throttle
    this.lastHitmarkerTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isCritical ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isCritical ? 1850 : 1280, now);
    osc.frequency.exponentialRampToValueAtTime(isCritical ? 620 : 480, now + 0.055);

    gain.gain.setValueAtTime(isCritical ? 0.35 : 0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.055);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playCriticalLowHealthBeep() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    [0, 0.14].forEach((offset, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 0 ? 960 : 720, now + offset);

      gain.gain.setValueAtTime(0.18, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.01, now + offset + 0.09);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now + offset);
      osc.stop(now + offset + 0.09);
    });
  }

  // 66. Yautja Heavy Gravity Maul Earthshaker Slam (Predator: Concrete Jungle / AVP)

  playMaulGravitySlam() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const sub = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(165, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + 0.65);

    sGain.gain.setValueAtTime(0.9, now);
    sGain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    sub.connect(sGain);
    sGain.connect(this.getOut());
    sub.start(now);
    sub.stop(now + 0.65);

    const metallic = this.ctx.createOscillator();
    const mGain = this.ctx.createGain();
    metallic.type = 'square';
    metallic.frequency.setValueAtTime(520, now);
    metallic.frequency.exponentialRampToValueAtTime(95, now + 0.32);

    mGain.gain.setValueAtTime(0.45, now);
    mGain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);

    metallic.connect(mGain);
    mGain.connect(this.getOut());
    metallic.start(now);
    metallic.stop(now + 0.32);
  }

  // 67. Xenomorph Raven Obsidian Carapace Shriek & Wing Buffet (Aliens: Colonial Marines / Fireteam Elite)

  playRavenXenoShriek() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const shriek = this.ctx.createOscillator();
    const shGain = this.ctx.createGain();
    shriek.type = 'sawtooth';
    shriek.frequency.setValueAtTime(680, now);
    shriek.frequency.linearRampToValueAtTime(1520, now + 0.22);
    shriek.frequency.exponentialRampToValueAtTime(290, now + 0.72);

    shGain.gain.setValueAtTime(0.65, now);
    shGain.gain.exponentialRampToValueAtTime(0.01, now + 0.72);

    shriek.connect(shGain);
    shGain.connect(this.getOut());
    shriek.start(now);
    shriek.stop(now + 0.72);
  }

  // 68. USCM M579 "Aguilar" Guided SAM Missile Launch Whoosh (Aliens / Fireteam Elite)

  playUSCMMissileLaunch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const rocket = this.ctx.createOscillator();
    const rGain = this.ctx.createGain();
    rocket.type = 'sawtooth';
    rocket.frequency.setValueAtTime(280, now);
    rocket.frequency.exponentialRampToValueAtTime(880, now + 0.25);
    rocket.frequency.exponentialRampToValueAtTime(190, now + 0.6);

    rGain.gain.setValueAtTime(0.55, now);
    rGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    rocket.connect(rGain);
    rGain.connect(this.getOut());
    rocket.start(now);
    rocket.stop(now + 0.6);
  }

  // 69. USM Auriga Flooded Basin 50,000V Hydro-Electric Shock Discharge (Alien: Resurrection 1997)

  playAurigaHydroElectroShock() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 4; i++) {
      const arc = this.ctx.createOscillator();
      const aGain = this.ctx.createGain();
      arc.type = 'square';
      arc.frequency.setValueAtTime(140 + i * 210, now + i * 0.08);
      arc.frequency.exponentialRampToValueAtTime(65, now + i * 0.08 + 0.25);

      aGain.gain.setValueAtTime(0.45, now + i * 0.08);
      aGain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.25);

      arc.connect(aGain);
      aGain.connect(this.getOut());
      arc.start(now + i * 0.08);
      arc.stop(now + i * 0.08 + 0.25);
    }
  }

  // 70. Tracker Predator Biomechanical Sonic Trap Resonance & Implosion (Predators 2010)

  playSonicTrapImplosion() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const pulse = this.ctx.createOscillator();
    const pGain = this.ctx.createGain();
    pulse.type = 'sine';
    pulse.frequency.setValueAtTime(520, now);
    pulse.frequency.exponentialRampToValueAtTime(28, now + 0.68);

    pGain.gain.setValueAtTime(0.85, now);
    pGain.gain.exponentialRampToValueAtTime(0.01, now + 0.68);

    pulse.connect(pGain);
    pGain.connect(this.getOut());
    pulse.start(now);
    pulse.stop(now + 0.68);
  }

  // 71. Ancient Predalien Elder Sarcophagus Awakening Roar (AVP 2: Primal Hunt 2002)

  playAncientPredalienAwaken() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const growl = this.ctx.createOscillator();
    const gGain = this.ctx.createGain();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(115, now);
    growl.frequency.linearRampToValueAtTime(240, now + 0.35);
    growl.frequency.exponentialRampToValueAtTime(36, now + 1.15);

    gGain.gain.setValueAtTime(0.82, now);
    gGain.gain.exponentialRampToValueAtTime(0.01, now + 1.15);

    growl.connect(gGain);
    gGain.connect(this.getOut());
    growl.start(now);
    growl.stop(now + 1.15);
  }

  // 72. Seegson High-Voltage Industrial Bolt Gun Capacitor & Tungsten Spike (Alien: Isolation 2014)

  playSeegsonBoltGunFire() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Capacitor whine + heavy pneumatic tungsten punch
    const cap = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    cap.type = 'triangle';
    cap.frequency.setValueAtTime(420, now);
    cap.frequency.exponentialRampToValueAtTime(1950, now + 0.14);
    cap.frequency.exponentialRampToValueAtTime(85, now + 0.38);

    cGain.gain.setValueAtTime(0.75, now);
    cGain.gain.exponentialRampToValueAtTime(0.01, now + 0.38);

    cap.connect(cGain);
    cGain.connect(this.getOut());
    cap.start(now);
    cap.stop(now + 0.38);
  }

  // 73. Shrine of the Ancients Sacrificial Altar Choir & Brass Gong (AVP: Extinction)

  playAncientShrineBlessing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    [110, 164.8, 220, 329.6].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 1.4);

      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1.4);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now);
      osc.stop(now + 1.4);
    });
  }

  /* === V50.0 PROCEDURAL SOUND SYNTHESIZERS (Chantier 8 - Methods 74 to 81) === */

  // 74. Yautja Stealth Dropship Swoop & Tactical Plasma Carpet-Bombing (AVP 2004 / Predators 2010)

  playYautjaDropshipSwoop() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy anti-gravity turbine whoosh
    const turbine = this.ctx.createOscillator();
    const tGain = this.ctx.createGain();
    turbine.type = 'sawtooth';
    turbine.frequency.setValueAtTime(65, now);
    turbine.frequency.exponentialRampToValueAtTime(380, now + 0.6);
    turbine.frequency.exponentialRampToValueAtTime(45, now + 2.2);

    tGain.gain.setValueAtTime(0.01, now);
    tGain.gain.linearRampToValueAtTime(0.7, now + 0.6);
    tGain.gain.exponentialRampToValueAtTime(0.01, now + 2.2);

    turbine.connect(tGain);
    tGain.connect(this.getOut());
    turbine.start(now);
    turbine.stop(now + 2.2);

    // Carpet cluster bomblets falling & detonating
    for (let i = 0; i < 6; i++) {
      const bTime = now + 0.4 + i * 0.18;
      const bOsc = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      bOsc.type = 'triangle';
      bOsc.frequency.setValueAtTime(480, bTime);
      bOsc.frequency.exponentialRampToValueAtTime(35, bTime + 0.35);

      bGain.gain.setValueAtTime(0.55, bTime);
      bGain.gain.exponentialRampToValueAtTime(0.01, bTime + 0.35);

      bOsc.connect(bGain);
      bGain.connect(this.getOut());
      bOsc.start(bTime);
      bOsc.stop(bTime + 0.35);
    }
  }

  // 75. Weyland-Yutani 155mm Coastal Defense Rail-Cannon Seismic Boom (Fireteam Elite)

  playWY155mmRailCannonFire() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High-voltage capacitor charging pitch
    const coil = this.ctx.createOscillator();
    const coilGain = this.ctx.createGain();
    coil.type = 'sine';
    coil.frequency.setValueAtTime(220, now);
    coil.frequency.exponentialRampToValueAtTime(2400, now + 0.3);
    coilGain.gain.setValueAtTime(0.4, now);
    coilGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    coil.connect(coilGain);
    coilGain.connect(this.getOut());
    coil.start(now);
    coil.stop(now + 0.3);

    // Massive 155mm concussive artillery detonation
    const blastTime = now + 0.28;
    const boom = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    boom.type = 'sawtooth';
    boom.frequency.setValueAtTime(140, blastTime);
    boom.frequency.exponentialRampToValueAtTime(22, blastTime + 1.6);

    boomGain.gain.setValueAtTime(0.95, blastTime);
    boomGain.gain.exponentialRampToValueAtTime(0.01, blastTime + 1.6);

    boom.connect(boomGain);
    boomGain.connect(this.getOut());
    boom.start(blastTime);
    boom.stop(blastTime + 1.6);
  }

  // 76. Royal Facehugger Struggle & Wristblade Decapitation Counter (Alien 3 / AVP)

  playRoyalFacehuggerDecapitation() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Visceral biological hiss
    const hiss = this.ctx.createOscillator();
    const hGain = this.ctx.createGain();
    hiss.type = 'sawtooth';
    hiss.frequency.setValueAtTime(1200, now);
    hiss.frequency.linearRampToValueAtTime(350, now + 0.45);
    hGain.gain.setValueAtTime(0.65, now);
    hGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
    hiss.connect(hGain);
    hGain.connect(this.getOut());
    hiss.start(now);
    hiss.stop(now + 0.45);

    // Razor blade metal severing & chitin crunch
    const blade = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    blade.type = 'triangle';
    blade.frequency.setValueAtTime(880, now + 0.12);
    blade.frequency.exponentialRampToValueAtTime(120, now + 0.38);
    bGain.gain.setValueAtTime(0.8, now + 0.12);
    bGain.gain.exponentialRampToValueAtTime(0.01, now + 0.38);
    blade.connect(bGain);
    bGain.connect(this.getOut());
    blade.start(now + 0.12);
    blade.stop(now + 0.38);
  }

  // 77. Weyland-Yutani Cryo-Stasis Pod Shatter & Liquid Nitrogen Flush (Alien: Resurrection)

  playCryoStasisPodShatter() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pressurized glass explosion
    const glass = this.ctx.createOscillator();
    const gGain = this.ctx.createGain();
    glass.type = 'sawtooth';
    glass.frequency.setValueAtTime(1800, now);
    glass.frequency.exponentialRampToValueAtTime(140, now + 0.28);
    gGain.gain.setValueAtTime(0.7, now);
    gGain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
    glass.connect(gGain);
    gGain.connect(this.getOut());
    glass.start(now);
    glass.stop(now + 0.28);

    // Liquid nitrogen cryo-flush hiss
    const flush = this.ctx.createOscillator();
    const fGain = this.ctx.createGain();
    flush.type = 'sine';
    flush.frequency.setValueAtTime(820, now + 0.1);
    flush.frequency.linearRampToValueAtTime(260, now + 0.9);
    fGain.gain.setValueAtTime(0.45, now + 0.1);
    fGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);
    flush.connect(fGain);
    fGain.connect(this.getOut());
    flush.start(now + 0.1);
    flush.stop(now + 0.9);
  }

  // 78. Gestating Alpha Hive Matriarch Ovipositor Dynamic Egg Laying Squish (Aliens 1986)

  playMatriarchEggLayingSquish() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const squish = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    squish.type = 'triangle';
    squish.frequency.setValueAtTime(95, now);
    squish.frequency.exponentialRampToValueAtTime(240, now + 0.18);
    squish.frequency.exponentialRampToValueAtTime(60, now + 0.42);

    sGain.gain.setValueAtTime(0.65, now);
    sGain.gain.exponentialRampToValueAtTime(0.01, now + 0.42);

    squish.connect(sGain);
    sGain.connect(this.getOut());
    squish.start(now);
    squish.stop(now + 0.42);
  }

  // 79. Dual Plasma Casters Concentrated Overcharge Beam (AVP-R Wolf Predator)

  playDualPlasmaOverchargeBeam() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Twin harmonic plasma oscillators phase-locked
    [320, 640].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 1.65, now + 1.2);
      osc.frequency.exponentialRampToValueAtTime(80, now + 2.5);

      gain.gain.setValueAtTime(0.55, now);
      gain.gain.linearRampToValueAtTime(0.85, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 2.5);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now);
      osc.stop(now + 2.5);
    });
  }

  // 80. Dynamic Chitin Carapace Surgical Dismemberment Fracture (Predator 1987 / Concrete Jungle)

  playChitinDismembermentSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const snap = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(950, now);
    snap.frequency.exponentialRampToValueAtTime(75, now + 0.22);
    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    snap.connect(gain);
    gain.connect(this.getOut());
    snap.start(now);
    snap.stop(now + 0.22);
  }

  // 81. Sacred Blood Ritual Chant & Mothership Orbit Extraction Fanfare (AVP 2004 / 1987)

  playClanBloodRitualChant() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Guttural Yautja throat drone & ancient bronze bell chords
    [55, 110, 164.8, 246.9, 329.6].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 1.03, now + 3.2);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 3.2);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now);
      osc.stop(now + 3.2);
    });
  }

  // 82. USCM M577 APC 20mm Boyars Heavy Autocannon Cyclic Percussion (Aliens 1986)

  playM577APCTurretFire() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Dual 20mm rotary explosive chamber punch
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.12);

    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.12);

    // Muzzle blast noise crack
    const bufSize = Math.floor(this.ctx.sampleRate * 0.08);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.25));

    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const nFilter = this.ctx.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.frequency.setValueAtTime(1100, now);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.7, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.08);
  }

  // 83. Engineer Gravitational Resonance Staff Distortion & Singularity Blast (Prometheus / Fire & Stone)

  playEngineerGravityStaffBlast() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-bass gravimetric vacuum distortion (220Hz -> 28Hz)
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.95);

    gain.gain.setValueAtTime(0.95, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.95);

    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(360, now);
    f.frequency.exponentialRampToValueAtTime(60, now + 0.95);

    osc.connect(f);
    f.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.95);

    // High harmonic sonic shock
    const shock = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    shock.type = 'sawtooth';
    shock.frequency.setValueAtTime(840, now);
    shock.frequency.linearRampToValueAtTime(180, now + 0.35);
    sGain.gain.setValueAtTime(0.4, now);
    sGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    shock.connect(sGain);
    sGain.connect(this.getOut());
    shock.start(now);
    shock.stop(now + 0.35);
  }

  // 84. Primordial Mala'kak Engineer Titan Awakening Roar (Prometheus 2012)

  playEngineerAwakeningRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    [92, 138].forEach((baseFreq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.linearRampToValueAtTime(baseFreq * 1.4, now + 0.4);
      osc.frequency.exponentialRampToValueAtTime(45, now + 1.8);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.75 : 0.5, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 1.8);

      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(420, now);
      f.Q.setValueAtTime(3.0, now);

      osc.connect(f);
      f.connect(gain);
      gain.connect(this.getOut());
      osc.start(now);
      osc.stop(now + 1.8);
    });
  }

  // 85. Yautja Vocal Mimicry Decoy & Distorted Radio Playback (Predator 1987 "Anytime...")

  playYautjaMimicryPlayback() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 1. Radio static preamble
    const bufSize = Math.floor(this.ctx.sampleRate * 0.15);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.35;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const nFilter = this.ctx.createBiquadFilter();
    nFilter.type = 'bandpass';
    nFilter.frequency.setValueAtTime(2400, now);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.35, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.15);

    // 2. Synthetic pitch-shifted vocal formants ("Over here... Anytime...")
    [480, 620, 390].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const startT = now + 0.08 + idx * 0.28;
      osc.frequency.setValueAtTime(freq, startT);
      osc.frequency.linearRampToValueAtTime(freq * 0.85, startT + 0.24);

      gain.gain.setValueAtTime(0.01, startT);
      gain.gain.linearRampToValueAtTime(0.45, startT + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.01, startT + 0.24);

      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(freq * 1.5, startT);
      f.Q.setValueAtTime(5.0, startT);

      osc.connect(f);
      f.connect(gain);
      gain.connect(this.getOut());
      osc.start(startT);
      osc.stop(startT + 0.24);
    });
  }

  // 86. Yautja Clan Weapon Forge Sacred Anvil Clang (Predator: Concrete Jungle)

  playClanForgeHammerClang() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Quad metallic ring harmonics (Dlex titanium hammer strike)
    [520, 1040, 2080, 4160].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.98, now + 1.2);

      const amp = 0.55 / (idx + 1);
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 1.2);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now);
      osc.stop(now + 1.2);
    });
  }

  // 87. Serrated Gyroscopic Smart-Disc High-Speed Razor Hum (Predator 2 / AVP 2004)

  playSerratedSmartDiscBuzz() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.linearRampToValueAtTime(2200, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.85);

    // LFO for gyroscopic spinning blades
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(32, now);
    lfoGain.gain.setValueAtTime(250, now);
    lfo.connect(osc.frequency);
    lfo.start(now);
    lfo.stop(now + 0.85);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.85);
  }

  // 88. Pressurized Boiling Acid Geyser Vent Sizzle & Steam Burst (Alien 3 / AVP Extinction)

  playAcidTrenchSteamHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufSize = Math.floor(this.ctx.sampleRate * 0.65);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.5;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.setValueAtTime(1600, now);
    f.frequency.linearRampToValueAtTime(3400, now + 0.3);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0.65, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    noise.connect(f);
    f.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.65);
  }

  // 89. Engineer Biomechanical Obsidian Carapace Shatter (Prometheus)

  playEngineerBioArmorShatter() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High crystalline crack
    const snap = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(2600, now);
    snap.frequency.exponentialRampToValueAtTime(140, now + 0.3);
    sGain.gain.setValueAtTime(0.85, now);
    sGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    snap.connect(sGain);
    sGain.connect(this.getOut());
    snap.start(now);
    snap.stop(now + 0.3);

    // Sub-bass heavy armor fracture
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(120, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.55);
    subGain.gain.setValueAtTime(0.9, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

    sub.connect(subGain);
    subGain.connect(this.getOut());
    sub.start(now);
    sub.stop(now + 0.55);
  }

  // 90. Bio-Mask Multispectral Vision Mode Electronic Switch (Predator 1987 / AVP 2010)

  playBioMaskVisionCycle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.16);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);

    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(900, now);
    f.Q.setValueAtTime(4.0, now);

    osc.connect(f);
    f.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.16);

    // Subtle calibration hum
    const hum = this.ctx.createOscillator();
    const hGain = this.ctx.createGain();
    hum.type = 'sine';
    hum.frequency.setValueAtTime(180, now + 0.05);
    hum.frequency.linearRampToValueAtTime(320, now + 0.22);
    hGain.gain.setValueAtTime(0.01, now + 0.05);
    hGain.gain.linearRampToValueAtTime(0.3, now + 0.12);
    hGain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    hum.connect(hGain);
    hGain.connect(this.getOut());
    hum.start(now + 0.05);
    hum.stop(now + 0.22);
  }

  // 91. Rogue King Xenomorph Prime Earthquake Roar (Aliens: Rogue / Charon Project Lore)

  playRogueKingEarthquakeRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-bass tectonic rumble (42Hz)
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(58, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 2.2);

    subGain.gain.setValueAtTime(0.95, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 2.2);

    sub.connect(subGain);
    subGain.connect(this.getOut());
    sub.start(now);
    sub.stop(now + 2.2);

    // Guttural primordial roar (dual detuned saw)
    [84, 126].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 1.5, now + 0.6);
      osc.frequency.exponentialRampToValueAtTime(36, now + 2.0);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.8 : 0.55, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 2.0);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(340, now);
      filter.Q.setValueAtTime(2.5, now);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOut());
      osc.start(now);
      osc.stop(now + 2.0);
    });
  }

  // 92. Rogue King Battering Ram Carapace Impact (Aliens: Rogue)

  playRogueKingBatteringRam() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.35);

    gain.gain.setValueAtTime(0.95, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.35);

    // Debris burst noise
    const bufSize = Math.floor(this.ctx.sampleRate * 0.25);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.3));

    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const nFilter = this.ctx.createBiquadFilter();
    nFilter.type = 'lowpass';
    nFilter.frequency.setValueAtTime(650, now);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.85, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.25);
  }

  // 93. Mothership Planetary Orbital Barrage Thunder (Predator: Dark Ages / AVP 2004)

  playPlanetaryOrbitalBarrage() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    [110, 220, 440].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      osc.frequency.exponentialRampToValueAtTime(30, now + 2.5);

      gain.gain.setValueAtTime(0.7 / (idx + 1), now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 2.5);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now + idx * 0.1);
      osc.stop(now + 2.5);
    });
  }

  // 94. Yautja Orbital Drop Pod Hypersonic Atmospheric Entry & Impact (Predators 2010)

  playDropPodAtmosphericEntry() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Hypersonic descent whine
    const whine = this.ctx.createOscillator();
    const wGain = this.ctx.createGain();
    whine.type = 'sawtooth';
    whine.frequency.setValueAtTime(2800, now);
    whine.frequency.exponentialRampToValueAtTime(140, now + 0.85);

    wGain.gain.setValueAtTime(0.05, now);
    wGain.gain.linearRampToValueAtTime(0.75, now + 0.7);
    wGain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    whine.connect(wGain);
    wGain.connect(this.getOut());
    whine.start(now);
    whine.stop(now + 0.85);

    // Ground impact detonation
    const impact = this.ctx.createOscillator();
    const iGain = this.ctx.createGain();
    impact.type = 'sine';
    impact.frequency.setValueAtTime(180, now + 0.78);
    impact.frequency.exponentialRampToValueAtTime(25, now + 1.6);
    iGain.gain.setValueAtTime(0.95, now + 0.78);
    iGain.gain.exponentialRampToValueAtTime(0.01, now + 1.6);

    impact.connect(iGain);
    iGain.connect(this.getOut());
    impact.start(now + 0.78);
    impact.stop(now + 1.6);
  }

  // 95. Heavy Dual Plasma Burner Thermal Sizzle & Carapace Melting

  playHeavyPlasmaBurnSizzle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(750, now);
    osc.frequency.linearRampToValueAtTime(1100, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.45);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.45);
  }

  // 96. Combi-Stick Pole Vault Leap & Kinetic Spring Pop (Predator 2 / Hunting Grounds)

  playPredatorCombistickVault() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Metallic spring tension pop
    const pop = this.ctx.createOscillator();
    const pGain = this.ctx.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(240, now);
    pop.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    pop.frequency.exponentialRampToValueAtTime(120, now + 0.28);

    pGain.gain.setValueAtTime(0.75, now);
    pGain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    pop.connect(pGain);
    pGain.connect(this.getOut());
    pop.start(now);
    pop.stop(now + 0.28);
  }

  // 97. Alien Queen & Rogue King Pheromone Frenzy Screech (Aliens: Rogue)

  playAlienQueenPheromoneFrenzy() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2600, now);
    osc.frequency.linearRampToValueAtTime(3400, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.9);

    // Vibrato modulation
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(18, now);
    lfoGain.gain.setValueAtTime(250, now);
    lfo.connect(osc.frequency);
    lfo.start(now);
    lfo.stop(now + 0.9);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.9);
  }

  /* === CHANTIER 9 & KARIM QA (v53.0): 8 Nouveaux Synthétiseurs Procéduraux (Méthodes 98 à 105) === */

  // 98. Yautja Wrist Computer Keypad Cuneiform Glyph Input Beep (1987 Canon)

  playWristNukeKeypadBeep() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1850 + Math.random() * 250, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.08);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.08);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // 99. Predator Sardonic Billy Mimicry Laugh Echo (Predator 1987 Canon 1:1)

  playPredatorManicLaugh() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Series of 5 rapid descending, staccato FM laughing bursts
    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.16;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();

      osc.type = 'sawtooth';
      const baseFreq = 480 - i * 45;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.linearRampToValueAtTime(baseFreq - 60, t + 0.13);

      // Tremolo / flutter modulation
      lfo.frequency.setValueAtTime(32, t);
      lfoGain.gain.setValueAtTime(40, t);
      lfo.connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + 0.13);

      gain.gain.setValueAtTime(0.55, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.13);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(t);
      osc.stop(t + 0.13);
    }
  }

  // 100. Predator Chest-Thumping Martial Challenge Roar (Predators 2010 / Hunting Grounds)

  playPredatorChestThumpRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Double heavy pectoral thumping impact (62Hz & 54Hz)
    [0, 0.22].forEach((offset, idx) => {
      const t = now + offset;
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(idx === 0 ? 68 : 52, t);
      sub.frequency.exponentialRampToValueAtTime(34, t + 0.18);

      subGain.gain.setValueAtTime(0.85, t);
      subGain.gain.exponentialRampToValueAtTime(0.01, t + 0.18);

      sub.connect(subGain);
      subGain.connect(this.getOut());
      sub.start(t);
      sub.stop(t + 0.18);
    });

    // Bone-chilling guttural challenge roar beginning at t + 0.44
    const roarStart = now + 0.44;
    const roarOsc = this.ctx.createOscillator();
    const roarGain = this.ctx.createGain();
    const roarLfo = this.ctx.createOscillator();
    const roarLfoGain = this.ctx.createGain();

    roarOsc.type = 'sawtooth';
    roarOsc.frequency.setValueAtTime(145, roarStart);
    roarOsc.frequency.linearRampToValueAtTime(220, roarStart + 0.35);
    roarOsc.frequency.exponentialRampToValueAtTime(75, roarStart + 1.25);

    roarLfo.frequency.setValueAtTime(24, roarStart);
    roarLfoGain.gain.setValueAtTime(65, roarStart);
    roarLfo.connect(roarOsc.frequency);
    roarLfo.start(roarStart);
    roarLfo.stop(roarStart + 1.25);

    roarGain.gain.setValueAtTime(0.75, roarStart);
    roarGain.gain.exponentialRampToValueAtTime(0.01, roarStart + 1.25);

    roarOsc.connect(roarGain);
    roarGain.connect(this.getOut());
    roarOsc.start(roarStart);
    roarOsc.stop(roarStart + 1.25);
  }

  // 101. Combi-Stick 360° Cyclone Whirlblade Wind Slicing Swoosh

  playCombistickCycloneWhirl() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Dual layered supersonic aerodynamic whoosh
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.38);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.38);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.38);

    // Resonant metallic edge ring
    const ring = this.ctx.createOscillator();
    const ringGain = this.ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(1420, now);
    ring.frequency.exponentialRampToValueAtTime(940, now + 0.35);

    ringGain.gain.setValueAtTime(0.45, now);
    ringGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    ring.connect(ringGain);
    ringGain.connect(this.getOut());
    ring.start(now);
    ring.stop(now + 0.35);
  }

  // 102. Yautja Optical Cloak Electromagnetic Flicker & Acid Distortion

  playOpticalCloakFlickerEMP() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const buzz = this.ctx.createOscillator();
    const buzzGain = this.ctx.createGain();
    buzz.type = 'sawtooth';
    buzz.frequency.setValueAtTime(4200, now);
    buzz.frequency.linearRampToValueAtTime(320, now + 0.22);

    buzzGain.gain.setValueAtTime(0.5, now);
    buzzGain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    buzz.connect(buzzGain);
    buzzGain.connect(this.getOut());
    buzz.start(now);
    buzz.stop(now + 0.22);
  }

  // 103. Flying Xenomorph Bat-Morph Wing Flap & Hypersonic Dive-Bomb Scream

  playXenoWingFlapDive() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Low membrane wing flap
    const flap = this.ctx.createOscillator();
    const flapGain = this.ctx.createGain();
    flap.type = 'sine';
    flap.frequency.setValueAtTime(95, now);
    flap.frequency.linearRampToValueAtTime(180, now + 0.12);
    flap.frequency.exponentialRampToValueAtTime(60, now + 0.32);

    flapGain.gain.setValueAtTime(0.7, now);
    flapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);

    flap.connect(flapGain);
    flapGain.connect(this.getOut());
    flap.start(now);
    flap.stop(now + 0.32);

    // High frequency diving whistle
    const whistle = this.ctx.createOscillator();
    const whistleGain = this.ctx.createGain();
    whistle.type = 'sawtooth';
    whistle.frequency.setValueAtTime(1600, now);
    whistle.frequency.exponentialRampToValueAtTime(620, now + 0.45);

    whistleGain.gain.setValueAtTime(0.4, now);
    whistleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    whistle.connect(whistleGain);
    whistleGain.connect(this.getOut());
    whistle.start(now);
    whistle.stop(now + 0.45);
  }

  // 104. Weyland-Yutani Stasis Specimen Tank Shatter & Cryo-Vapor Explosive Decompression

  playCryoVatShatter() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Glass fracture snap
    const glass = this.ctx.createOscillator();
    const glassGain = this.ctx.createGain();
    glass.type = 'square';
    glass.frequency.setValueAtTime(3400, now);
    glass.frequency.exponentialRampToValueAtTime(750, now + 0.09);

    glassGain.gain.setValueAtTime(0.85, now);
    glassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);

    glass.connect(glassGain);
    glassGain.connect(this.getOut());
    glass.start(now);
    glass.stop(now + 0.09);

    // Liquid nitrogen cryo decompression roar
    const roar = this.ctx.createOscillator();
    const roarGain = this.ctx.createGain();
    roar.type = 'triangle';
    roar.frequency.setValueAtTime(650, now);
    roar.frequency.linearRampToValueAtTime(220, now + 0.45);

    roarGain.gain.setValueAtTime(0.65, now);
    roarGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    roar.connect(roarGain);
    roarGain.connect(this.getOut());
    roar.start(now);
    roar.stop(now + 0.45);
  }

  // 105. Plasma Glaive High-Voltage Electrocution Arc (400V Carbonization)

  playPlasmaGlaiveElectrocution() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const arc = this.ctx.createOscillator();
    const arcGain = this.ctx.createGain();
    arc.type = 'sawtooth';
    arc.frequency.setValueAtTime(840, now);
    arc.frequency.linearRampToValueAtTime(1420, now + 0.15);
    arc.frequency.linearRampToValueAtTime(420, now + 0.35);

    arcGain.gain.setValueAtTime(0.6, now);
    arcGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    arc.connect(arcGain);
    arcGain.connect(this.getOut());
    arc.start(now);
    arc.stop(now + 0.35);
  }

  /* === CHANTIER 9 & KARIM QA (v54.0): 8 Nouveaux Synthétiseurs Procéduraux (Méthodes 106 à 113) === */

  // 106. Acid Blood Branding Sizzle & Mask Cauterization (AVP 2004 Blooded Warrior Ritual)

  playAcidBrandingSizzle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High frequency white noise hiss with bandpass sizzle
    const bufferSize = this.ctx.sampleRate * 0.9;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3200, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.85);
    filter.Q.setValueAtTime(4.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.88);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
  }

  // 107. Yautja Biometric Double Heartbeat & Chest Resonance (ECG Holoscan)

  playYautjaBiometricHeartbeat() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Systolic & diastolic dual sub-bass thud
    [0, 0.16].forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 54 : 42, t);
      osc.frequency.exponentialRampToValueAtTime(26, t + 0.14);

      gain.gain.setValueAtTime(0.75, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.14);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(t);
      osc.stop(t + 0.14);
    });
  }

  // 108. Burner Heavy Concentrated Plasma Cannon Blast (Aliens: Genocide 1991 Canon)

  playBurnerHeavyPlasmaBlast() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Supersonic electrical discharge burst
    const snap = this.ctx.createOscillator();
    const snapGain = this.ctx.createGain();
    snap.type = 'square';
    snap.frequency.setValueAtTime(2400, now);
    snap.frequency.exponentialRampToValueAtTime(380, now + 0.08);

    snapGain.gain.setValueAtTime(0.85, now);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    snap.connect(snapGain);
    snapGain.connect(this.getOut());
    snap.start(now);
    snap.stop(now + 0.08);

    // Deep resonant thermal plasma detonation
    const boom = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    boom.type = 'sawtooth';
    boom.frequency.setValueAtTime(160, now);
    boom.frequency.exponentialRampToValueAtTime(32, now + 0.55);

    boomGain.gain.setValueAtTime(0.9, now);
    boomGain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

    boom.connect(boomGain);
    boomGain.connect(this.getOut());
    boom.start(now);
    boom.stop(now + 0.55);
  }

  // 109. Yautja Trophy Vertebrae & Skull Chain Rattle (Authentic Bone Chime)

  playTrophyChainRattle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 4 quick micro-clicks of hollow bone impact
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1800 + i * 220 + Math.random() * 100, t);
      osc.frequency.exponentialRampToValueAtTime(800, t + 0.035);

      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.035);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(t);
      osc.stop(t + 0.035);
    }
  }

  // 110. Crusher Titan Frontal Armor Chitin Ricochet (Heavy Ballistic Deflection)

  playCrusherArmorRicochet() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const ping = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    ping.type = 'sawtooth';
    ping.frequency.setValueAtTime(3400, now);
    ping.frequency.exponentialRampToValueAtTime(1100, now + 0.06);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

    ping.connect(gain);
    gain.connect(this.getOut());
    ping.start(now);
    ping.stop(now + 0.06);

    // Deep metallic ringing resonance
    const ring = this.ctx.createOscillator();
    const ringGain = this.ctx.createGain();
    ring.type = 'sine';
    ring.frequency.setValueAtTime(560, now);
    ring.frequency.exponentialRampToValueAtTime(220, now + 0.45);

    ringGain.gain.setValueAtTime(0.55, now);
    ringGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    ring.connect(ringGain);
    ringGain.connect(this.getOut());
    ring.start(now);
    ring.stop(now + 0.45);
  }

  // 111. Smart-Disc Multi-Target Lock Telemetry Sweep (Concrete Jungle / P2)

  playSmartDiscTargetLockSweep() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Triple rising electronic chirp (1200 -> 1600 -> 2100Hz)
    [0, 0.06, 0.12].forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200 + idx * 450, t);
      osc.frequency.linearRampToValueAtTime(1400 + idx * 450, t + 0.045);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.045);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(t);
      osc.stop(t + 0.045);
    });
  }

  // 112. Spitter Alien Parabolic Acid Mortar Whistle & Impact (Aliens: Colonial Marines)

  playSpitterAcidMortarWhistle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High descending whistle of incoming mortar
    const whistle = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    whistle.type = 'sawtooth';
    whistle.frequency.setValueAtTime(2800, now);
    whistle.frequency.exponentialRampToValueAtTime(450, now + 0.75);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.75);

    whistle.connect(gain);
    gain.connect(this.getOut());
    whistle.start(now);
    whistle.stop(now + 0.75);
  }

  // 113. Facehugger Ovimorph Egg Hatch & Skittering Chirp (Alien 1979 Canon)

  playFacehuggerEggHatchChirp() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const chirp = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    chirp.type = 'sawtooth';
    chirp.frequency.setValueAtTime(950, now);
    chirp.frequency.linearRampToValueAtTime(2600, now + 0.09);
    chirp.frequency.exponentialRampToValueAtTime(800, now + 0.22);

    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    chirp.connect(gain);
    gain.connect(this.getOut());
    chirp.start(now);
    chirp.stop(now + 0.22);
  }

  // 114. Water Cloak Short-Circuit Spark & Fizz (Predator 1987 / Prey 2022 Lore)

  playWaterCloakShortCircuit() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Electrical crackle & water hiss
    const bufferSize = this.ctx.sampleRate * 0.45;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.12));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3200, now);
    filter.frequency.linearRampToValueAtTime(1400, now + 0.4);
    filter.Q.value = 4.0;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    // Rapid discharge zap
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(45, now + 0.3);
    oscGain.gain.setValueAtTime(0.5, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    osc.connect(oscGain);
    oscGain.connect(this.getOut());

    noise.start(now);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  // 115. Netgun Mechanical Constriction & Razor Wire Slice (Predator 2 1990 Canon)

  playNetgunConstrictionSlice() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Metallic ratchet winch clicks
    for (let i = 0; i < 4; i++) {
      const clickTime = now + i * 0.07;
      const osc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(2200 + i * 400, clickTime);
      clickGain.gain.setValueAtTime(0.4, clickTime);
      clickGain.gain.exponentialRampToValueAtTime(0.001, clickTime + 0.04);
      osc.connect(clickGain);
      clickGain.connect(this.getOut());
      osc.start(clickTime);
      osc.stop(clickTime + 0.04);
    }

    // High tension wire slice
    const sliceOsc = this.ctx.createOscillator();
    const sliceGain = this.ctx.createGain();
    sliceOsc.type = 'sawtooth';
    sliceOsc.frequency.setValueAtTime(1800, now + 0.28);
    sliceOsc.frequency.linearRampToValueAtTime(650, now + 0.6);
    sliceGain.gain.setValueAtTime(0.01, now);
    sliceGain.gain.setValueAtTime(0.65, now + 0.28);
    sliceGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    sliceOsc.connect(sliceGain);
    sliceGain.connect(this.getOut());
    sliceOsc.start(now + 0.28);
    sliceOsc.stop(now + 0.6);
  }

  // 116. Weyland-Yutani Synthetic White Milk Fluid Leak & Relay Failure (Alien 1979 / Aliens 1986 Lore)

  playSyntheticWhiteFluidLeak() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pneumatic pressure hiss
    const bufferSize = this.ctx.sampleRate * 0.35;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.15));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + 0.35);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    // Stuttering cybernetic servo buzz
    const buzz = this.ctx.createOscillator();
    const buzzGain = this.ctx.createGain();
    buzz.type = 'square';
    buzz.frequency.setValueAtTime(95, now);
    buzzGain.gain.setValueAtTime(0.3, now);
    buzzGain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    buzz.connect(buzzGain);
    buzzGain.connect(this.getOut());

    noise.start(now);
    buzz.start(now);
    buzz.stop(now + 0.28);
  }

  // 117. Sniper Plasma Tri-Laser Harmonic Resonance Hum (AVP: Requiem / Predators 2010 Canon)

  playSniperPlasmaTriLaserHum() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const freqs = [880, 1760, 2640];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 1.05, now + 0.4);

      gain.gain.setValueAtTime(0.18 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now);
      osc.stop(now + 0.4);
    });
  }

  // 118. Bad Blood Berserker Predator Roar & War Snarl (Predators 2010 Mr. Black Canon)

  playBadBloodBerserkerRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-bass guttural chest rumble
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(62, now);
    sub.frequency.linearRampToValueAtTime(44, now + 0.65);
    subGain.gain.setValueAtTime(0.75, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    // Ferocious dual formant growl
    const growl = this.ctx.createOscillator();
    const growlGain = this.ctx.createGain();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(260, now);
    growl.frequency.linearRampToValueAtTime(140, now + 0.6);
    growlGain.gain.setValueAtTime(0.6, now);
    growlGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    sub.connect(subGain);
    subGain.connect(this.getOut());

    growl.connect(growlGain);
    growlGain.connect(this.getOut());

    sub.start(now);
    sub.stop(now + 0.65);
    growl.start(now);
    growl.stop(now + 0.6);
  }

  // 119. Alien Queen Bio-Pheromone Hiss Echo (Aliens 1986 Canon)

  playAlienQueenPheromoneHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.7;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.25));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.7);
    filter.Q.value = 2.5;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
  }

  // 120. USCM M41A Pulse Rifle Empty Chamber Strike (Aliens 1986 Canon)

  playPulseRifleEmptyClick() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    [0, 0.06].forEach(offset => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1400, now + offset);
      osc.frequency.exponentialRampToValueAtTime(300, now + offset + 0.03);
      gain.gain.setValueAtTime(0.5, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.01, now + offset + 0.03);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now + offset);
      osc.stop(now + offset + 0.03);
    });
  }

  // 121. Ceramic Thermal Armor Caustic Acid Deflection (Dark Horse Comics Canon)

  playCeramicArmorDeflection() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.18);
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.18);
  }

  // 122. Crashed Scout Ship Orbital Telemetry Sonar Ping (AVP: Requiem 2007)

  playScoutShipOrbitalPing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.65);
    gain.gain.setValueAtTime(0.75, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    // High crystalline shimmer overtone
    const shimmer = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(3520, now);
    shimmer.frequency.exponentialRampToValueAtTime(1760, now + 0.4);
    sGain.gain.setValueAtTime(0.25, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(this.getOut());
    shimmer.connect(sGain);
    sGain.connect(this.getOut());

    osc.start(now);
    osc.stop(now + 0.65);
    shimmer.start(now);
    shimmer.stop(now + 0.4);
  }

  // 123. Base Charon Genetic Lab Mutagen Pheromone Dispersal (Aliens: Rogue 1993)

  playCharonPheromoneHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.75);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.28));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(2.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 0.75);
  }

  // 124. Fixed UA 571-C Automated Sentry Tripod 250-Round Drum Reload (Aliens 1986)

  playFixedSentryReload() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // First heavy latch click
    const osc1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(280, now);
    osc1.frequency.exponentialRampToValueAtTime(80, now + 0.08);
    g1.gain.setValueAtTime(0.7, now);
    g1.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    osc1.connect(g1);
    g1.connect(this.getOut());
    osc1.start(now);
    osc1.stop(now + 0.08);

    // Second mechanical battery lock click
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(540, now + 0.12);
    osc2.frequency.exponentialRampToValueAtTime(140, now + 0.22);
    g2.gain.setValueAtTime(0.0, now);
    g2.gain.setValueAtTime(0.65, now + 0.12);
    g2.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
    osc2.connect(g2);
    g2.connect(this.getOut());
    osc2.start(now + 0.12);
    osc2.stop(now + 0.22);
  }

  // 125. Fixed UA 571-C Automated Sentry 10mm High-Rate Burst Fire (Aliens 1986)

  playFixedSentryBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(55, t + 0.045);
      gain.gain.setValueAtTime(0.55, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.045);
      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(t);
      osc.stop(t + 0.045);
    }
  }

  // 126. Ruptured Ammonia Coolant Pipe Sub-Zero Frost Hiss (Alien: Isolation)

  playAmmoniaPipeHissFrost() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.6);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i % 6 === 0 ? 0.9 : 0.25) * Math.exp(-i / (bufferSize * 0.4));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2600, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    noise.start(now);
    noise.stop(now + 0.6);
  }

  // 127. Collapsible Floor Grate Structural Shear & Acid Plunge (Aliens 1986 / Alien 3)

  playFloorGrateCollapse() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.35);
    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.35);
  }

  // 128. Jungle Bough Canopy Leap & Air Whoosh (Predator 1987 / Prey 2022)

  playBoughJumpWhoosh() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.28);
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.28);
  }

  // 129. Crucified Classic Predator Cord Slicing & Guttural Honor Release (Predators 2010)

  playCrucifiedPredatorRelease() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sharp dlex cutting ping
    const bladeOsc = this.ctx.createOscillator();
    const bladeGain = this.ctx.createGain();
    bladeOsc.type = 'sine';
    bladeOsc.frequency.setValueAtTime(1450, now);
    bladeOsc.frequency.exponentialRampToValueAtTime(620, now + 0.12);
    bladeGain.gain.setValueAtTime(0.7, now);
    bladeGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
    bladeOsc.connect(bladeGain);
    bladeGain.connect(this.getOut());
    bladeOsc.start(now);
    bladeOsc.stop(now + 0.12);

    // Deep guttural Yautja honor vocalization
    const roarOsc = this.ctx.createOscillator();
    const roarGain = this.ctx.createGain();
    roarOsc.type = 'sawtooth';
    roarOsc.frequency.setValueAtTime(115, now + 0.08);
    roarOsc.frequency.exponentialRampToValueAtTime(58, now + 0.45);
    roarGain.gain.setValueAtTime(0.0, now);
    roarGain.gain.setValueAtTime(0.65, now + 0.08);
    roarGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
    roarOsc.connect(roarGain);
    roarGain.connect(this.getOut());
    roarOsc.start(now + 0.08);
    roarOsc.stop(now + 0.45);
  }

  // 130. Thermal Mud Camouflage Viscous Squelch (Predator 1987 Dutch Lore)

  playMudCoatSquelch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    const bufSize = Math.floor(this.ctx.sampleRate * 0.25);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.3));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const nFilter = this.ctx.createBiquadFilter();
    nFilter.type = 'lowpass';
    nFilter.frequency.setValueAtTime(600, now);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.6, now);
    nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.getOut());
    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(this.getOut());

    osc.start(now);
    osc.stop(now + 0.25);
    noise.start(now);
    noise.stop(now + 0.25);
  }

  // 131. Ruptured Cedar Water Tower Crash & Torrential Deluge (Predator 2 1990)

  playWaterTowerDeluge() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Timber cracking snap
    const snap = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    snap.type = 'sawtooth';
    snap.frequency.setValueAtTime(320, now);
    snap.frequency.exponentialRampToValueAtTime(80, now + 0.08);
    sGain.gain.setValueAtTime(0.8, now);
    sGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    snap.connect(sGain);
    sGain.connect(this.getOut());
    snap.start(now);
    snap.stop(now + 0.08);

    // Cascading water rush noise
    const bufSize = Math.floor(this.ctx.sampleRate * 0.85);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.45));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(350, now + 0.85);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.75, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.85);
  }

  // 132. Pyramid Obsidian Scythe Wall Trap Sweep (AVP 2004)

  playPyramidScytheTrap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.22);
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // 133. Renaissance Station Zero-G Acid Decompression & Gravity Surge (Alien: Romulus 2024)

  playZeroGGravityToggle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const sub = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(65, now);
    sub.frequency.exponentialRampToValueAtTime(140, now + 0.45);
    sGain.gain.setValueAtTime(0.75, now);
    sGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    sub.connect(sGain);
    sGain.connect(this.getOut());
    sub.start(now);
    sub.stop(now + 0.45);
  }

  // 134. Royal Jelly Resin Node Harvesting Shimmer (Aliens: Earth War Canon)

  playRoyalJellyHarvest() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Organic suction tear
    const osc1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(190, now);
    osc1.frequency.exponentialRampToValueAtTime(75, now + 0.15);
    g1.gain.setValueAtTime(0.65, now);
    g1.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    osc1.connect(g1);
    g1.connect(this.getOut());
    osc1.start(now);
    osc1.stop(now + 0.15);

    // Bioluminescent crystal chime
    const osc2 = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2100, now + 0.08);
    osc2.frequency.exponentialRampToValueAtTime(3200, now + 0.35);
    g2.gain.setValueAtTime(0.0, now);
    g2.gain.setValueAtTime(0.55, now + 0.08);
    g2.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
    osc2.connect(g2);
    g2.connect(this.getOut());
    osc2.start(now + 0.08);
    osc2.stop(now + 0.35);
  }

  // 135. Downed Huey VHF Military Radio Transceiver Static (Predator 1987)

  playHueyRadioStatic() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufSize = Math.floor(this.ctx.sampleRate * 0.45);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i % 4 === 0 ? 0.9 : 0.2) * Math.exp(-i / (bufSize * 0.5));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, now);
    filter.Q.setValueAtTime(3.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.45);
  }

  // 136. Downed Gunnison Power Utility Transformer High-Voltage Arc (AVP: Requiem 2007)

  playGunnisonPowerArc() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 60Hz base hum + harsh 240Hz/480Hz harmonics
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(60, now);
    osc.frequency.setValueAtTime(120, now + 0.08);
    osc.frequency.setValueAtTime(60, now + 0.2);

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.7, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    // High frequency electric crackle burst
    const bufSize = Math.floor(this.ctx.sampleRate * 0.65);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const spike = Math.random() > 0.94 ? 1.0 : 0.05;
      data[i] = (Math.random() * 2 - 1) * spike;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.setValueAtTime(2400, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.85, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    osc.connect(oscGain);
    oscGain.connect(this.getOut());
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.getOut());

    osc.start(now);
    osc.stop(now + 0.65);
    noise.start(now);
    noise.stop(now + 0.65);
  }

  // 137. Charon Base Neural Inhibitor Ultrasonic Resonance (Aliens: Rogue 1993)

  playNeuralInhibitorHum() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Dual detuned sine wave harmonic sweep
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(280, now);
    osc1.frequency.exponentialRampToValueAtTime(560, now + 0.4);
    osc1.frequency.exponentialRampToValueAtTime(440, now + 1.2);

    osc2.frequency.setValueAtTime(284, now);
    osc2.frequency.exponentialRampToValueAtTime(568, now + 0.4);
    osc2.frequency.exponentialRampToValueAtTime(444, now + 1.2);

    // High frequency carrier tone (binaural dampener effect)
    const ultra = this.ctx.createOscillator();
    ultra.type = 'triangle';
    ultra.frequency.setValueAtTime(3200, now);

    const mainGain = this.ctx.createGain();
    mainGain.gain.setValueAtTime(0.01, now);
    mainGain.gain.linearRampToValueAtTime(0.55, now + 0.15);
    mainGain.gain.exponentialRampToValueAtTime(0.01, now + 1.25);

    const ultraGain = this.ctx.createGain();
    ultraGain.gain.setValueAtTime(0.12, now);
    ultraGain.gain.exponentialRampToValueAtTime(0.01, now + 1.1);

    osc1.connect(mainGain);
    osc2.connect(mainGain);
    ultra.connect(ultraGain);
    mainGain.connect(this.getOut());
    ultraGain.connect(this.getOut());

    osc1.start(now);
    osc2.start(now);
    ultra.start(now);
    osc1.stop(now + 1.25);
    osc2.stop(now + 1.25);
    ultra.stop(now + 1.25);
  }

  // 138. Super Predator Suspended Boulder Deadfall Crash (Predators 2010)

  playBoulderDeadfallCrash() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Vine rope snapping twang
    const snapOsc = this.ctx.createOscillator();
    snapOsc.type = 'triangle';
    snapOsc.frequency.setValueAtTime(740, now);
    snapOsc.frequency.exponentialRampToValueAtTime(160, now + 0.08);

    const snapGain = this.ctx.createGain();
    snapGain.gain.setValueAtTime(0.8, now);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    snapOsc.connect(snapGain);
    snapGain.connect(this.getOut());
    snapOsc.start(now);
    snapOsc.stop(now + 0.08);

    // Deep seismic sub-bass earth impact at +0.25s
    const impactTime = now + 0.22;
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(110, impactTime);
    subOsc.frequency.exponentialRampToValueAtTime(34, impactTime + 0.55);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.95, impactTime);
    subGain.gain.exponentialRampToValueAtTime(0.01, impactTime + 0.7);

    subOsc.connect(subGain);
    subGain.connect(this.getOut());
    subOsc.start(impactTime);
    subOsc.stop(impactTime + 0.7);

    // Stone shatter debris crunch
    const bufSize = Math.floor(this.ctx.sampleRate * 0.5);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, impactTime);
    filter.Q.setValueAtTime(2.0, impactTime);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.7, impactTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, impactTime + 0.5);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.getOut());
    noise.start(impactTime);
    noise.stop(impactTime + 0.5);
  }

  // 139. Dutch's Heavy Counterweight Log Trap Swing & Impact (Predator 1987)

  playDutchLogTrapSwing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Wood pin release click
    const clickOsc = this.ctx.createOscillator();
    clickOsc.type = 'square';
    clickOsc.frequency.setValueAtTime(950, now);
    clickOsc.frequency.exponentialRampToValueAtTime(200, now + 0.05);

    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.6, now);
    clickGain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

    clickOsc.connect(clickGain);
    clickGain.connect(this.getOut());
    clickOsc.start(now);
    clickOsc.stop(now + 0.05);

    // Massive timber whoosh
    const whooshBufSize = Math.floor(this.ctx.sampleRate * 0.4);
    const whooshBuf = this.ctx.createBuffer(1, whooshBufSize, this.ctx.sampleRate);
    const whooshData = whooshBuf.getChannelData(0);
    for (let i = 0; i < whooshBufSize; i++) {
      whooshData[i] = (Math.random() * 2 - 1) * Math.sin((i / whooshBufSize) * Math.PI);
    }
    const whooshNoise = this.ctx.createBufferSource();
    whooshNoise.buffer = whooshBuf;

    const whooshFilter = this.ctx.createBiquadFilter();
    whooshFilter.type = 'bandpass';
    whooshFilter.frequency.setValueAtTime(180, now + 0.05);
    whooshFilter.frequency.linearRampToValueAtTime(360, now + 0.25);
    whooshFilter.frequency.linearRampToValueAtTime(140, now + 0.45);

    const whooshGain = this.ctx.createGain();
    whooshGain.gain.setValueAtTime(0.85, now + 0.05);
    whooshGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    whooshNoise.connect(whooshFilter);
    whooshFilter.connect(whooshGain);
    whooshGain.connect(this.getOut());
    whooshNoise.start(now + 0.05);
    whooshNoise.stop(now + 0.45);

    // Bone-splintering trunk impact at +0.28s
    const impactTime = now + 0.28;
    const thudOsc = this.ctx.createOscillator();
    thudOsc.type = 'sawtooth';
    thudOsc.frequency.setValueAtTime(90, impactTime);
    thudOsc.frequency.exponentialRampToValueAtTime(38, impactTime + 0.35);

    const thudGain = this.ctx.createGain();
    thudGain.gain.setValueAtTime(0.9, impactTime);
    thudGain.gain.exponentialRampToValueAtTime(0.01, impactTime + 0.35);

    thudOsc.connect(thudGain);
    thudGain.connect(this.getOut());
    thudOsc.start(impactTime);
    thudOsc.stop(impactTime + 0.35);
  }

  // 140. Gunnison Cemetery Crypt Reliquary Opening (AVP: Requiem 2007)

  playCryptReliquaryOpen() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Granite friction grind
    const grindBufSize = Math.floor(this.ctx.sampleRate * 0.6);
    const grindBuf = this.ctx.createBuffer(1, grindBufSize, this.ctx.sampleRate);
    const grindData = grindBuf.getChannelData(0);
    for (let i = 0; i < grindBufSize; i++) {
      grindData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (grindBufSize * 0.7));
    }
    const grindNoise = this.ctx.createBufferSource();
    grindNoise.buffer = grindBuf;

    const grindFilter = this.ctx.createBiquadFilter();
    grindFilter.type = 'bandpass';
    grindFilter.frequency.setValueAtTime(320, now);
    grindFilter.frequency.linearRampToValueAtTime(540, now + 0.4);
    grindFilter.Q.setValueAtTime(4.0, now);

    const grindGain = this.ctx.createGain();
    grindGain.gain.setValueAtTime(0.65, now);
    grindGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    // Rusty iron latch chime
    const latchOsc = this.ctx.createOscillator();
    latchOsc.type = 'sine';
    latchOsc.frequency.setValueAtTime(1150, now);
    latchOsc.frequency.exponentialRampToValueAtTime(420, now + 0.18);

    const latchGain = this.ctx.createGain();
    latchGain.gain.setValueAtTime(0.5, now);
    latchGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    grindNoise.connect(grindFilter);
    grindFilter.connect(grindGain);
    grindGain.connect(this.getOut());
    latchOsc.connect(latchGain);
    latchGain.connect(this.getOut());

    grindNoise.start(now);
    grindNoise.stop(now + 0.6);
    latchOsc.start(now);
    latchOsc.stop(now + 0.2);
  }

  // 141. Los Angeles Rooftop HVAC Freon Coolant Rupture (Predator 2 1990)

  playHVACFreonBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Piercing metal puncture ping
    const pingOsc = this.ctx.createOscillator();
    pingOsc.type = 'triangle';
    pingOsc.frequency.setValueAtTime(1400, now);
    pingOsc.frequency.exponentialRampToValueAtTime(550, now + 0.08);

    const pingGain = this.ctx.createGain();
    pingGain.gain.setValueAtTime(0.7, now);
    pingGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    pingOsc.connect(pingGain);
    pingGain.connect(this.getOut());
    pingOsc.start(now);
    pingOsc.stop(now + 0.08);

    // High velocity escaping freon gas jet
    const gasBufSize = Math.floor(this.ctx.sampleRate * 0.8);
    const gasBuf = this.ctx.createBuffer(1, gasBufSize, this.ctx.sampleRate);
    const gasData = gasBuf.getChannelData(0);
    for (let i = 0; i < gasBufSize; i++) {
      gasData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (gasBufSize * 0.8));
    }
    const gasNoise = this.ctx.createBufferSource();
    gasNoise.buffer = gasBuf;

    const gasFilter = this.ctx.createBiquadFilter();
    gasFilter.type = 'highpass';
    gasFilter.frequency.setValueAtTime(1900, now);

    const gasGain = this.ctx.createGain();
    gasGain.gain.setValueAtTime(0.85, now + 0.02);
    gasGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    gasNoise.connect(gasFilter);
    gasFilter.connect(gasGain);
    gasGain.connect(this.getOut());
    gasNoise.start(now + 0.02);
    gasNoise.stop(now + 0.8);
  }

  // 142. Super Predator High Canopy Hunting Perch Wind Buffeting (Predators 2010)

  playHuntingPerchWindGust() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const windBufSize = Math.floor(this.ctx.sampleRate * 0.95);
    const windBuf = this.ctx.createBuffer(1, windBufSize, this.ctx.sampleRate);
    const windData = windBuf.getChannelData(0);
    for (let i = 0; i < windBufSize; i++) {
      windData[i] = (Math.random() * 2 - 1) * Math.sin((i / windBufSize) * Math.PI);
    }
    const windNoise = this.ctx.createBufferSource();
    windNoise.buffer = windBuf;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(320, now);
    windFilter.frequency.linearRampToValueAtTime(480, now + 0.45);
    windFilter.frequency.linearRampToValueAtTime(260, now + 0.95);
    windFilter.Q.setValueAtTime(2.5, now);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.45, now);
    windGain.gain.exponentialRampToValueAtTime(0.01, now + 0.95);

    windNoise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.getOut());
    windNoise.start(now);
    windNoise.stop(now + 0.95);
  }

  // 143. Billy Sole's Courage Machete Draw & Jungle Chant (Predator 1987)

  playBillySoleChant() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Resonant guttural warrior chant tone
    const chantOsc = this.ctx.createOscillator();
    chantOsc.type = 'sawtooth';
    chantOsc.frequency.setValueAtTime(145, now);
    chantOsc.frequency.linearRampToValueAtTime(165, now + 0.35);
    chantOsc.frequency.exponentialRampToValueAtTime(110, now + 0.9);

    const chantFilter = this.ctx.createBiquadFilter();
    chantFilter.type = 'bandpass';
    chantFilter.frequency.setValueAtTime(380, now);
    chantFilter.Q.setValueAtTime(4.5, now);

    const chantGain = this.ctx.createGain();
    chantGain.gain.setValueAtTime(0.01, now);
    chantGain.gain.linearRampToValueAtTime(0.65, now + 0.15);
    chantGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

    chantOsc.connect(chantFilter);
    chantFilter.connect(chantGain);
    chantGain.connect(this.getOut());
    chantOsc.start(now);
    chantOsc.stop(now + 0.9);

    // Machete steel blade ring
    const bladeOsc = this.ctx.createOscillator();
    bladeOsc.type = 'sine';
    bladeOsc.frequency.setValueAtTime(2450, now);
    bladeOsc.frequency.exponentialRampToValueAtTime(1200, now + 0.55);

    const bladeGain = this.ctx.createGain();
    bladeGain.gain.setValueAtTime(0.55, now);
    bladeGain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

    bladeOsc.connect(bladeGain);
    bladeGain.connect(this.getOut());
    bladeOsc.start(now);
    bladeOsc.stop(now + 0.55);
  }

  // 144. Captain Jim Hopper's Skinned Berets Satchel & Dog Tags (Predator 1987)

  playHopperSatchelOpen() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Nylon satchel zipper slide
    const zipBufSize = Math.floor(this.ctx.sampleRate * 0.35);
    const zipBuf = this.ctx.createBuffer(1, zipBufSize, this.ctx.sampleRate);
    const zipData = zipBuf.getChannelData(0);
    for (let i = 0; i < zipBufSize; i++) {
      zipData[i] = (Math.random() * 2 - 1) * (i % 6 === 0 ? 0.9 : 0.15);
    }
    const zipNoise = this.ctx.createBufferSource();
    zipNoise.buffer = zipBuf;

    const zipFilter = this.ctx.createBiquadFilter();
    zipFilter.type = 'bandpass';
    zipFilter.frequency.setValueAtTime(2200, now);
    zipFilter.Q.setValueAtTime(3.0, now);

    const zipGain = this.ctx.createGain();
    zipGain.gain.setValueAtTime(0.65, now);
    zipGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    zipNoise.connect(zipFilter);
    zipFilter.connect(zipGain);
    zipGain.connect(this.getOut());
    zipNoise.start(now);
    zipNoise.stop(now + 0.35);

    // Metallic dog tags clink at +0.12s
    [3100, 4200].forEach((freq, idx) => {
      const tagOsc = this.ctx.createOscillator();
      tagOsc.type = 'triangle';
      tagOsc.frequency.setValueAtTime(freq, now + 0.12 + idx * 0.06);

      const tagGain = this.ctx.createGain();
      tagGain.gain.setValueAtTime(0.4, now + 0.12 + idx * 0.06);
      tagGain.gain.exponentialRampToValueAtTime(0.01, now + 0.28 + idx * 0.06);

      tagOsc.connect(tagGain);
      tagGain.connect(this.getOut());
      tagOsc.start(now + 0.12 + idx * 0.06);
      tagOsc.stop(now + 0.28 + idx * 0.06);
    });
  }

  // 145. Blain's M134 Minigun "Old Painless" 6000 RPM Deforestation Roar (Predator 1987)

  playOldPainlessRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Electric motor spool-up whine
    const spoolOsc = this.ctx.createOscillator();
    spoolOsc.type = 'sawtooth';
    spoolOsc.frequency.setValueAtTime(110, now);
    spoolOsc.frequency.exponentialRampToValueAtTime(650, now + 0.18);

    const spoolGain = this.ctx.createGain();
    spoolGain.gain.setValueAtTime(0.5, now);
    spoolGain.gain.linearRampToValueAtTime(0.8, now + 0.18);
    spoolGain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    spoolOsc.connect(spoolGain);
    spoolGain.connect(this.getOut());
    spoolOsc.start(now);
    spoolOsc.stop(now + 0.85);

    // Brutal high-velocity 6000 RPM rotary vulcan roar (rapid stutter noise pulses)
    const bufSize = Math.floor(this.ctx.sampleRate * 0.75);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    const pulseRate = Math.floor(this.ctx.sampleRate / 80); // 80 Hz cyclic rate
    for (let i = 0; i < bufSize; i++) {
      const inPulse = (i % pulseRate) < (pulseRate * 0.35);
      data[i] = (Math.random() * 2 - 1) * (inPulse ? 0.95 : 0.08);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(1400, now + 0.15);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.01, now);
    noiseGain.gain.linearRampToValueAtTime(0.95, now + 0.18);
    noiseGain.gain.setValueAtTime(0.9, now + 0.65);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.getOut());
    noise.start(now + 0.15);
    noise.stop(now + 0.85);
  }

  // 146. Rebel Fuel Depot & Gasoline Barrels Chain Explosion (Predator 1987)

  playRebelFuelDepotExplosion() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-bass concussive blast
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(95, now);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.65);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(1.0, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.75);

    subOsc.connect(subGain);
    subGain.connect(this.getOut());
    subOsc.start(now);
    subOsc.stop(now + 0.75);

    // Explosive fireball rumble
    const bufSize = Math.floor(this.ctx.sampleRate * 0.85);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.45));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);
    filter.frequency.linearRampToValueAtTime(180, now + 0.7);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.9, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.85);
  }

  // 147. Sharpened Punji Bamboo Stake Impalement & Flesh Puncture (Predator 1987)

  playPunjiStakeImpale() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Bamboo splinter snap
    const snapOsc = this.ctx.createOscillator();
    snapOsc.type = 'triangle';
    snapOsc.frequency.setValueAtTime(820, now);
    snapOsc.frequency.exponentialRampToValueAtTime(180, now + 0.06);

    const snapGain = this.ctx.createGain();
    snapGain.gain.setValueAtTime(0.75, now);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

    snapOsc.connect(snapGain);
    snapGain.connect(this.getOut());
    snapOsc.start(now);
    snapOsc.stop(now + 0.06);

    // Heavy puncturing thud
    const thudOsc = this.ctx.createOscillator();
    thudOsc.type = 'sawtooth';
    thudOsc.frequency.setValueAtTime(130, now + 0.04);
    thudOsc.frequency.exponentialRampToValueAtTime(45, now + 0.25);

    const thudGain = this.ctx.createGain();
    thudGain.gain.setValueAtTime(0.85, now + 0.04);
    thudGain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    thudOsc.connect(thudGain);
    thudGain.connect(this.getOut());
    thudOsc.start(now + 0.04);
    thudOsc.stop(now + 0.28);
  }

  // 148. Val Verde Mountain River Cascading Waterfall Rush (Predator 1987)

  playWaterfallCascadingRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufSize = Math.floor(this.ctx.sampleRate * 0.95);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (0.6 + Math.sin(i * 0.002) * 0.3);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(540, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.5, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.95);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.95);
  }

  // 149. Major Alan Dutch Schaefer's Canyon Challenge Roar ("KILL ME! I'M HERE!") (Predator 1987)

  playDutchChallengeRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Dual vocal formant oscillators
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(115, now);
    osc1.frequency.linearRampToValueAtTime(165, now + 0.35);
    osc1.frequency.exponentialRampToValueAtTime(85, now + 1.35);

    osc2.frequency.setValueAtTime(118, now);
    osc2.frequency.linearRampToValueAtTime(168, now + 0.35);
    osc2.frequency.exponentialRampToValueAtTime(88, now + 1.35);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(450, now);
    filter.frequency.linearRampToValueAtTime(620, now + 0.35);
    filter.frequency.linearRampToValueAtTime(320, now + 1.35);
    filter.Q.setValueAtTime(3.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.85, now + 0.2);
    gain.gain.setValueAtTime(0.8, now + 0.85);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.4);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.4);
    osc2.stop(now + 1.4);
  }

  // 150. Mac's Perimeter Magnesium Illumination Flare Pop & Sizzle (Predator 1987)

  playMagnesiumFlarePop() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Percussion cap launch pop
    const popOsc = this.ctx.createOscillator();
    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(850, now);
    popOsc.frequency.exponentialRampToValueAtTime(110, now + 0.05);

    const popGain = this.ctx.createGain();
    popGain.gain.setValueAtTime(0.85, now);
    popGain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

    popOsc.connect(popGain);
    popGain.connect(this.getOut());
    popOsc.start(now);
    popOsc.stop(now + 0.05);

    // Sizzling 3000°C magnesium burn hiss
    const bufSize = Math.floor(this.ctx.sampleRate * 0.95);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (0.7 + Math.random() * 0.3);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.setValueAtTime(2600, now + 0.04);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.75, now + 0.04);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.95);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.getOut());
    noise.start(now + 0.04);
    noise.stop(now + 0.95);
  }

  // 151. Dutch's Primitive Workbench Explosive Tip Jungle Arrow Crafting (Predator 1987)

  playExplosiveArrowCraft() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Wood notch whittling friction
    const bufSize = Math.floor(this.ctx.sampleRate * 0.28);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i % 4 === 0 ? 0.8 : 0.1);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(4.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.28);

    // Detonator cap metallic tap at +0.18s
    const tapOsc = this.ctx.createOscillator();
    tapOsc.type = 'sine';
    tapOsc.frequency.setValueAtTime(2700, now + 0.18);
    tapOsc.frequency.exponentialRampToValueAtTime(950, now + 0.28);

    const tapGain = this.ctx.createGain();
    tapGain.gain.setValueAtTime(0.45, now + 0.18);
    tapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);

    tapOsc.connect(tapGain);
    tapGain.connect(this.getOut());
    tapOsc.start(now + 0.18);
    tapOsc.stop(now + 0.32);
  }

  // 152. River Water Wading & Mud Rapids Splashing (Predator 1987)

  playRiverWaterWadeSquelch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufSize = Math.floor(this.ctx.sampleRate * 0.4);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.linearRampToValueAtTime(780, now + 0.2);
    filter.frequency.linearRampToValueAtTime(280, now + 0.4);
    filter.Q.setValueAtTime(2.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.4);
  }

  // 153. Jungle Hunter Fluorescent Green Blood Drip & Chemical Sizzle (Predator 1987)

  playYautjaGreenBloodDrip() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Phosphorescent chemical bubble sizzle
    const bufSize = Math.floor(this.ctx.sampleRate * 0.5);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const bubble = Math.random() > 0.92 ? 0.9 : 0.05;
      data[i] = (Math.random() * 2 - 1) * bubble;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(3200, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.65, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    noise.start(now);
    noise.stop(now + 0.5);

    // Viscous liquid droplet drop tone
    const dripOsc = this.ctx.createOscillator();
    dripOsc.type = 'sine';
    dripOsc.frequency.setValueAtTime(1450, now);
    dripOsc.frequency.exponentialRampToValueAtTime(420, now + 0.15);

    const dripGain = this.ctx.createGain();
    dripGain.gain.setValueAtTime(0.4, now);
    dripGain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    dripOsc.connect(dripGain);
    dripGain.connect(this.getOut());
    dripOsc.start(now);
    dripOsc.stop(now + 0.18);
  }

  // 154. Ancient Banyan Canopy Bough Creaking under Yautja Stalking (Predator 1987)

  playCanopyBoughCreak() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.linearRampToValueAtTime(125, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.65);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(260, now);
    filter.Q.setValueAtTime(4.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.65);
  }

  // 155. Eastern Columbia Spire Lightning Rod Strike & Thunder Detonation (Predator 2 1990)

  playEasternColumbiaLightningStrike() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-bass thunder detonation rumble
    const thunderOsc = this.ctx.createOscillator();
    thunderOsc.type = 'sawtooth';
    thunderOsc.frequency.setValueAtTime(52, now);
    thunderOsc.frequency.exponentialRampToValueAtTime(28, now + 1.2);

    const thunderFilter = this.ctx.createBiquadFilter();
    thunderFilter.type = 'lowpass';
    thunderFilter.frequency.setValueAtTime(140, now);
    thunderFilter.frequency.linearRampToValueAtTime(80, now + 1.2);

    const thunderGain = this.ctx.createGain();
    thunderGain.gain.setValueAtTime(1.0, now);
    thunderGain.gain.exponentialRampToValueAtTime(0.01, now + 1.4);

    thunderOsc.connect(thunderFilter);
    thunderFilter.connect(thunderGain);
    thunderGain.connect(this.getOut());
    thunderOsc.start(now);
    thunderOsc.stop(now + 1.4);

    // High voltage arc crackle burst
    const bufSize = Math.floor(this.ctx.sampleRate * 0.45);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i % 6 === 0 ? 0.95 : 0.08);
    }
    const arcNoise = this.ctx.createBufferSource();
    arcNoise.buffer = buf;
    const arcFilter = this.ctx.createBiquadFilter();
    arcFilter.type = 'highpass';
    arcFilter.frequency.setValueAtTime(3400, now);

    const arcGain = this.ctx.createGain();
    arcGain.gain.setValueAtTime(0.85, now);
    arcGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    arcNoise.connect(arcFilter);
    arcFilter.connect(arcGain);
    arcGain.connect(this.getOut());
    arcNoise.start(now);
    arcNoise.stop(now + 0.45);
  }

  // 156. OWLF Slaughterhouse Liquid Nitrogen Cryo Spray & Frost Burst (Predator 2 1990)

  playSlaughterhouseCryoBlast() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High pressure cryogenic gas hiss
    const bufSize = Math.floor(this.ctx.sampleRate * 0.95);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (0.8 + Math.random() * 0.2);
    }
    const cryoNoise = this.ctx.createBufferSource();
    cryoNoise.buffer = buf;
    const cryoFilter = this.ctx.createBiquadFilter();
    cryoFilter.type = 'bandpass';
    cryoFilter.frequency.setValueAtTime(2200, now);
    cryoFilter.frequency.linearRampToValueAtTime(1400, now + 0.95);
    cryoFilter.Q.setValueAtTime(3.0, now);

    const cryoGain = this.ctx.createGain();
    cryoGain.gain.setValueAtTime(0.85, now);
    cryoGain.gain.exponentialRampToValueAtTime(0.01, now + 0.95);

    cryoNoise.connect(cryoFilter);
    cryoFilter.connect(cryoGain);
    cryoGain.connect(this.getOut());
    cryoNoise.start(now);
    cryoNoise.stop(now + 0.95);

    // Frost snap crackle
    const snapOsc = this.ctx.createOscillator();
    snapOsc.type = 'sine';
    snapOsc.frequency.setValueAtTime(3800, now + 0.1);
    snapOsc.frequency.exponentialRampToValueAtTime(900, now + 0.25);

    const snapGain = this.ctx.createGain();
    snapGain.gain.setValueAtTime(0.5, now + 0.1);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    snapOsc.connect(snapGain);
    snapGain.connect(this.getOut());
    snapOsc.start(now + 0.1);
    snapOsc.stop(now + 0.28);
  }

  // 157. King Willie's Jamaican Voodoo Drums & Whispering Chant Resonance (Predator 2 1990)

  playKingWillieChant() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Resonant tribal voodoo sub-drum pulse
    const drumOsc = this.ctx.createOscillator();
    drumOsc.type = 'sine';
    drumOsc.frequency.setValueAtTime(68, now);
    drumOsc.frequency.exponentialRampToValueAtTime(38, now + 0.45);

    const drumGain = this.ctx.createGain();
    drumGain.gain.setValueAtTime(0.9, now);
    drumGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    drumOsc.connect(drumGain);
    drumGain.connect(this.getOut());
    drumOsc.start(now);
    drumOsc.stop(now + 0.5);

    // Second echo drum pulse
    const drum2 = this.ctx.createOscillator();
    drum2.type = 'triangle';
    drum2.frequency.setValueAtTime(82, now + 0.25);
    drum2.frequency.exponentialRampToValueAtTime(44, now + 0.65);

    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.65, now + 0.25);
    gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

    drum2.connect(gain2);
    gain2.connect(this.getOut());
    drum2.start(now + 0.25);
    drum2.stop(now + 0.7);

    // Bone fetish clicks
    const bufSize = Math.floor(this.ctx.sampleRate * 0.15);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i % 8 === 0 ? 0.7 : 0.05);
    }
    const click = this.ctx.createBufferSource();
    click.buffer = buf;
    const clickFilter = this.ctx.createBiquadFilter();
    clickFilter.type = 'highpass';
    clickFilter.frequency.setValueAtTime(4500, now + 0.1);

    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.4, now + 0.1);
    clickGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    click.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(this.getOut());
    click.start(now + 0.1);
    click.stop(now + 0.25);
  }

  // 158. Lost Tribe Mother Ship Ceremonial Elder Gong & Flintlock Snap (Predator 2 1990)

  playLostTribeElderChime() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Resonant bronze bell / ceremonial clan gong
    const gongOsc1 = this.ctx.createOscillator();
    const gongOsc2 = this.ctx.createOscillator();
    gongOsc1.type = 'sine';
    gongOsc2.type = 'sine';
    gongOsc1.frequency.setValueAtTime(245, now);
    gongOsc2.frequency.setValueAtTime(392, now); // Perfect fifth harmonic

    const gongGain = this.ctx.createGain();
    gongGain.gain.setValueAtTime(0.8, now);
    gongGain.gain.exponentialRampToValueAtTime(0.01, now + 1.8);

    gongOsc1.connect(gongGain);
    gongOsc2.connect(gongGain);
    gongGain.connect(this.getOut());

    gongOsc1.start(now);
    gongOsc2.start(now);
    gongOsc1.stop(now + 1.8);
    gongOsc2.stop(now + 1.8);

    // Raphael Adolini 1715 Flintlock cocking click
    const lockOsc = this.ctx.createOscillator();
    lockOsc.type = 'triangle';
    lockOsc.frequency.setValueAtTime(1600, now + 0.45);
    lockOsc.frequency.exponentialRampToValueAtTime(420, now + 0.55);

    const lockGain = this.ctx.createGain();
    lockGain.gain.setValueAtTime(0.5, now + 0.45);
    lockGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    lockOsc.connect(lockGain);
    lockGain.connect(this.getOut());
    lockOsc.start(now + 0.45);
    lockOsc.stop(now + 0.6);
  }

  // 159. City Hunter Penthouse Medi-Kit Cauterization Sizzle & Agony Growl (Predator 2 1990)

  playCityHunterCauterization() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Chemical blue powder sizzle & burn
    const bufSize = Math.floor(this.ctx.sampleRate * 0.7);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (0.5 + Math.random() * 0.5);
    }
    const sizzle = this.ctx.createBufferSource();
    sizzle.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.Q.setValueAtTime(3.5, now);

    const sizzleGain = this.ctx.createGain();
    sizzleGain.gain.setValueAtTime(0.7, now);
    sizzleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

    sizzle.connect(filter);
    filter.connect(sizzleGain);
    sizzleGain.connect(this.getOut());
    sizzle.start(now);
    sizzle.stop(now + 0.7);

    // Low guttural pain roar
    const roarOsc = this.ctx.createOscillator();
    roarOsc.type = 'sawtooth';
    roarOsc.frequency.setValueAtTime(90, now + 0.1);
    roarOsc.frequency.linearRampToValueAtTime(140, now + 0.35);
    roarOsc.frequency.exponentialRampToValueAtTime(65, now + 0.85);

    const roarGain = this.ctx.createGain();
    roarGain.gain.setValueAtTime(0.01, now + 0.1);
    roarGain.gain.linearRampToValueAtTime(0.65, now + 0.25);
    roarGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

    roarOsc.connect(roarGain);
    roarGain.connect(this.getOut());
    roarOsc.start(now + 0.1);
    roarOsc.stop(now + 0.9);
  }

  // 160. L.A. Heat Wave Neon Transformer Overload & Arc Flash (Predator 2 1990)

  playNeonTransformerOverload() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 60Hz transformer electrical buzz
    const buzzOsc = this.ctx.createOscillator();
    buzzOsc.type = 'sawtooth';
    buzzOsc.frequency.setValueAtTime(60, now);

    const buzzGain = this.ctx.createGain();
    buzzGain.gain.setValueAtTime(0.7, now);
    buzzGain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);

    buzzOsc.connect(buzzGain);
    buzzGain.connect(this.getOut());
    buzzOsc.start(now);
    buzzOsc.stop(now + 0.65);

    // Neon glass shatter pop
    const popOsc = this.ctx.createOscillator();
    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(3200, now);
    popOsc.frequency.exponentialRampToValueAtTime(800, now + 0.08);

    const popGain = this.ctx.createGain();
    popGain.gain.setValueAtTime(0.8, now);
    popGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    popOsc.connect(popGain);
    popGain.connect(this.getOut());
    popOsc.start(now);
    popOsc.stop(now + 0.1);
  }

  // 161. Subway Metro Car #666 Strobe Light Train Massacre & Pneumatic Brakes (Predator 2 1990)

  playSubwayStrobeMassacre() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Compressed pneumatic air-brake hiss
    const bufSize = Math.floor(this.ctx.sampleRate * 0.7);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (0.8 + Math.random() * 0.2);
    }
    const hissNoise = this.ctx.createBufferSource();
    hissNoise.buffer = buf;
    const hissFilter = this.ctx.createBiquadFilter();
    hissFilter.type = 'highpass';
    hissFilter.frequency.setValueAtTime(2800, now);

    const hissGain = this.ctx.createGain();
    hissGain.gain.setValueAtTime(0.7, now);
    hissGain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

    hissNoise.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissGain.connect(this.getOut());
    hissNoise.start(now);
    hissNoise.stop(now + 0.7);

    // Rapid strobe relay clicks
    for (let i = 0; i < 4; i++) {
      const clickOsc = this.ctx.createOscillator();
      clickOsc.type = 'square';
      clickOsc.frequency.setValueAtTime(2200 - i * 150, now + 0.12 * i);
      const clickGain = this.ctx.createGain();
      clickGain.gain.setValueAtTime(0.4, now + 0.12 * i);
      clickGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12 * i + 0.04);
      clickOsc.connect(clickGain);
      clickGain.connect(this.getOut());
      clickOsc.start(now + 0.12 * i);
      clickOsc.stop(now + 0.12 * i + 0.04);
    }

    // Heavy Desert Eagle gunshot crack echo
    const gunOsc = this.ctx.createOscillator();
    gunOsc.type = 'triangle';
    gunOsc.frequency.setValueAtTime(950, now + 0.1);
    gunOsc.frequency.exponentialRampToValueAtTime(90, now + 0.35);
    const gunGain = this.ctx.createGain();
    gunGain.gain.setValueAtTime(0.85, now + 0.1);
    gunGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
    gunOsc.connect(gunGain);
    gunGain.connect(this.getOut());
    gunOsc.start(now + 0.1);
    gunOsc.stop(now + 0.45);
  }

  // 162. OWLF Surveillance Van Ultraviolet Radar Sweep & CRT Whine (Predator 2 1990)

  playOWLFSurveillanceScan() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 15.7kHz CRT television flyback harmonic whine
    const crtOsc = this.ctx.createOscillator();
    crtOsc.type = 'sine';
    crtOsc.frequency.setValueAtTime(12500, now);
    const crtGain = this.ctx.createGain();
    crtGain.gain.setValueAtTime(0.2, now);
    crtGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
    crtOsc.connect(crtGain);
    crtGain.connect(this.getOut());
    crtOsc.start(now);
    crtOsc.stop(now + 0.8);

    // UV microwave radar sweep chirp
    const sweepOsc = this.ctx.createOscillator();
    sweepOsc.type = 'sawtooth';
    sweepOsc.frequency.setValueAtTime(800, now);
    sweepOsc.frequency.exponentialRampToValueAtTime(3600, now + 0.4);
    sweepOsc.frequency.exponentialRampToValueAtTime(1400, now + 0.8);

    const sweepFilter = this.ctx.createBiquadFilter();
    sweepFilter.type = 'bandpass';
    sweepFilter.frequency.setValueAtTime(2400, now);
    sweepFilter.Q.setValueAtTime(4.0, now);

    const sweepGain = this.ctx.createGain();
    sweepGain.gain.setValueAtTime(0.01, now);
    sweepGain.gain.linearRampToValueAtTime(0.65, now + 0.15);
    sweepGain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    sweepOsc.connect(sweepFilter);
    sweepFilter.connect(sweepGain);
    sweepGain.connect(this.getOut());
    sweepOsc.start(now);
    sweepOsc.stop(now + 0.85);
  }

  // 163. El Scorpio Colombian Cartel Mac-10 1200 RPM Submachine Burst (Predator 2 1990)

  playCartelMac10Burst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Rapid 6-shot automatic burst
    for (let b = 0; b < 6; b++) {
      const shotTime = now + b * 0.055;
      const shotOsc = this.ctx.createOscillator();
      shotOsc.type = 'sawtooth';
      shotOsc.frequency.setValueAtTime(1600, shotTime);
      shotOsc.frequency.exponentialRampToValueAtTime(220, shotTime + 0.045);

      const shotGain = this.ctx.createGain();
      shotGain.gain.setValueAtTime(0.65, shotTime);
      shotGain.gain.exponentialRampToValueAtTime(0.01, shotTime + 0.05);

      shotOsc.connect(shotGain);
      shotGain.connect(this.getOut());
      shotOsc.start(shotTime);
      shotOsc.stop(shotTime + 0.05);
    }
  }

  // 164. Roofer's Boiling Black Tar Kettle Tip & Sticky Splatter (Predator 2 1990)

  playBoilingTarSpill() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy iron cauldron metallic clank
    const clankOsc = this.ctx.createOscillator();
    clankOsc.type = 'triangle';
    clankOsc.frequency.setValueAtTime(480, now);
    clankOsc.frequency.exponentialRampToValueAtTime(110, now + 0.15);

    const clankGain = this.ctx.createGain();
    clankGain.gain.setValueAtTime(0.8, now);
    clankGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    clankOsc.connect(clankGain);
    clankGain.connect(this.getOut());
    clankOsc.start(now);
    clankOsc.stop(now + 0.2);

    // Thick boiling pitch viscous bubbling splash
    const bufSize = Math.floor(this.ctx.sampleRate * 0.8);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (i % 5 === 0 ? 0.9 : 0.08);
    }
    const tarNoise = this.ctx.createBufferSource();
    tarNoise.buffer = buf;
    const tarFilter = this.ctx.createBiquadFilter();
    tarFilter.type = 'lowpass';
    tarFilter.frequency.setValueAtTime(650, now);

    const tarGain = this.ctx.createGain();
    tarGain.gain.setValueAtTime(0.75, now + 0.05);
    tarGain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    tarNoise.connect(tarFilter);
    tarFilter.connect(tarGain);
    tarGain.connect(this.getOut());
    tarNoise.start(now + 0.05);
    tarNoise.stop(now + 0.85);
  }

  // 165. Tenement Fire Escape Galvanized Steel Grating Clank (Predator 2 1990)

  playFireEscapeGrateClank() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Metallic bar resonance
    const barOsc1 = this.ctx.createOscillator();
    const barOsc2 = this.ctx.createOscillator();
    barOsc1.type = 'triangle';
    barOsc2.type = 'sine';
    barOsc1.frequency.setValueAtTime(740, now);
    barOsc2.frequency.setValueAtTime(1180, now);

    const barGain = this.ctx.createGain();
    barGain.gain.setValueAtTime(0.6, now);
    barGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    barOsc1.connect(barGain);
    barOsc2.connect(barGain);
    barGain.connect(this.getOut());
    barOsc1.start(now);
    barOsc2.start(now);
    barOsc1.stop(now + 0.35);
    barOsc2.stop(now + 0.35);
  }

  // 166. City Hunter Combi-Stick Pole-Vault High-Altitude Catapult Launch (Predator 2 1990)

  playCombiVaultWhoosh() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Telescoping shaft pneumatic spring release
    const popOsc = this.ctx.createOscillator();
    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(320, now);
    popOsc.frequency.exponentialRampToValueAtTime(1250, now + 0.08);

    const popGain = this.ctx.createGain();
    popGain.gain.setValueAtTime(0.85, now);
    popGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    popOsc.connect(popGain);
    popGain.connect(this.getOut());
    popOsc.start(now);
    popOsc.stop(now + 0.1);

    // Powerful wind buffeting whoosh
    const bufSize = Math.floor(this.ctx.sampleRate * 0.9);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const windNoise = this.ctx.createBufferSource();
    windNoise.buffer = buf;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(420, now);
    windFilter.frequency.linearRampToValueAtTime(950, now + 0.4);
    windFilter.frequency.linearRampToValueAtTime(260, now + 0.9);
    windFilter.Q.setValueAtTime(2.5, now);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.01, now);
    windGain.gain.linearRampToValueAtTime(0.9, now + 0.25);
    windGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

    windNoise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.getOut());
    windNoise.start(now);
    windNoise.stop(now + 0.9);
  }

  /* === PREDATORS (2010) GAME PRESERVE PLANET SYNTHESIZERS (Methods 167 - 174) === */

  // Method 167: Tracker Predator Acoustic Hunting Whistle (Two-tone high-frequency hound summon)

  playTrackerHoundWhistle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // First piercing tone (2150 Hz)
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(2150, now);
    osc1.frequency.linearRampToValueAtTime(2450, now + 0.22);

    const gain1 = this.ctx.createGain();
    gain1.gain.setValueAtTime(0.01, now);
    gain1.gain.linearRampToValueAtTime(0.75, now + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc1.connect(gain1);
    gain1.connect(this.getOut());
    osc1.start(now);
    osc1.stop(now + 0.25);

    // Second sharper overtone (2780 Hz) with vibrato
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(2780, now + 0.18);
    osc2.frequency.linearRampToValueAtTime(3120, now + 0.45);

    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.01, now + 0.18);
    gain2.gain.linearRampToValueAtTime(0.85, now + 0.26);
    gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.52);

    osc2.connect(gain2);
    gain2.connect(this.getOut());
    osc2.start(now + 0.18);
    osc2.stop(now + 0.52);
  }

  // Method 168: Hell-Hound Guttural Snarl & Pack Roar

  playHellhoundSnarlRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-bass guttural growl
    const growlOsc = this.ctx.createOscillator();
    growlOsc.type = 'sawtooth';
    growlOsc.frequency.setValueAtTime(74, now);
    growlOsc.frequency.linearRampToValueAtTime(118, now + 0.35);
    growlOsc.frequency.exponentialRampToValueAtTime(52, now + 0.85);

    // LFO growl flutter (32Hz tremor)
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(32, now);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(28, now);
    lfo.connect(lfoGain);
    lfoGain.connect(growlOsc.frequency);
    lfo.start(now);
    lfo.stop(now + 0.85);

    const growlFilter = this.ctx.createBiquadFilter();
    growlFilter.type = 'lowpass';
    growlFilter.frequency.setValueAtTime(450, now);
    growlFilter.frequency.linearRampToValueAtTime(820, now + 0.3);
    growlFilter.frequency.linearRampToValueAtTime(280, now + 0.85);

    const growlGain = this.ctx.createGain();
    growlGain.gain.setValueAtTime(0.01, now);
    growlGain.gain.linearRampToValueAtTime(0.85, now + 0.15);
    growlGain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

    growlOsc.connect(growlFilter);
    growlFilter.connect(growlGain);
    growlGain.connect(this.getOut());
    growlOsc.start(now);
    growlOsc.stop(now + 0.85);

    // Chitinous snap / jaws clacking
    const snapOsc = this.ctx.createOscillator();
    snapOsc.type = 'square';
    snapOsc.frequency.setValueAtTime(880, now + 0.12);
    snapOsc.frequency.exponentialRampToValueAtTime(140, now + 0.22);

    const snapGain = this.ctx.createGain();
    snapGain.gain.setValueAtTime(0.65, now + 0.12);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);

    snapOsc.connect(snapGain);
    snapGain.connect(this.getOut());
    snapOsc.start(now + 0.12);
    snapOsc.stop(now + 0.24);
  }

  // Method 169: Ronald Noland Smoke Grenade Canister Pop & Optical Dispersion Hiss

  playNolandSmokeGrenadePop() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Canister detonation pop
    const popOsc = this.ctx.createOscillator();
    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(420, now);
    popOsc.frequency.exponentialRampToValueAtTime(75, now + 0.12);

    const popGain = this.ctx.createGain();
    popGain.gain.setValueAtTime(0.9, now);
    popGain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

    popOsc.connect(popGain);
    popGain.connect(this.getOut());
    popOsc.start(now);
    popOsc.stop(now + 0.14);

    // Dense smoke dispersion hiss (1.4s)
    const bufSize = Math.floor(this.ctx.sampleRate * 1.4);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.45));
    }
    const smokeSrc = this.ctx.createBufferSource();
    smokeSrc.buffer = buf;

    const smokeFilter = this.ctx.createBiquadFilter();
    smokeFilter.type = 'bandpass';
    smokeFilter.frequency.setValueAtTime(1850, now);
    smokeFilter.frequency.linearRampToValueAtTime(980, now + 1.2);
    smokeFilter.Q.setValueAtTime(1.8, now);

    const smokeGain = this.ctx.createGain();
    smokeGain.gain.setValueAtTime(0.01, now);
    smokeGain.gain.linearRampToValueAtTime(0.75, now + 0.08);
    smokeGain.gain.exponentialRampToValueAtTime(0.01, now + 1.4);

    smokeSrc.connect(smokeFilter);
    smokeFilter.connect(smokeGain);
    smokeGain.connect(this.getOut());
    smokeSrc.start(now);
    smokeSrc.stop(now + 1.4);
  }

  // Method 170: Hanzo's Hattori Hanzo Katana Unsheathing Ring & Blade Resonance

  playHanzoKatanaRing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High-carbon Japanese steel ring (2820 Hz fundamental)
    const steelOsc = this.ctx.createOscillator();
    steelOsc.type = 'sine';
    steelOsc.frequency.setValueAtTime(2820, now);
    steelOsc.frequency.linearRampToValueAtTime(2760, now + 2.4);

    const steelGain = this.ctx.createGain();
    steelGain.gain.setValueAtTime(0.01, now);
    steelGain.gain.linearRampToValueAtTime(0.9, now + 0.04);
    steelGain.gain.exponentialRampToValueAtTime(0.005, now + 2.4);

    steelOsc.connect(steelGain);
    steelGain.connect(this.getOut());
    steelOsc.start(now);
    steelOsc.stop(now + 2.4);

    // Ethereal crystalline overtone (5640 Hz)
    const overtoneOsc = this.ctx.createOscillator();
    overtoneOsc.type = 'triangle';
    overtoneOsc.frequency.setValueAtTime(5640, now);
    overtoneOsc.frequency.linearRampToValueAtTime(5520, now + 1.8);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.01, now);
    overtoneGain.gain.linearRampToValueAtTime(0.45, now + 0.03);
    overtoneGain.gain.exponentialRampToValueAtTime(0.005, now + 1.8);

    overtoneOsc.connect(overtoneGain);
    overtoneGain.connect(this.getOut());
    overtoneOsc.start(now);
    overtoneOsc.stop(now + 1.8);

    // Sheath friction draw
    const frictionNoise = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.25), this.ctx.sampleRate);
    const d = frictionNoise.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
    }
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = frictionNoise;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.setValueAtTime(3600, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.5, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.getOut());
    noiseSrc.start(now);
    noiseSrc.stop(now + 0.25);
  }

  // Method 171: Dr. Edwin's Neurotoxin Alien Flora Sap Harvest & Sizzle

  playAlienFloraNeurotoxinHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Viscous sap bubbling and paralysis chemical sizzle
    const sizzleBuf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.8), this.ctx.sampleRate);
    const sData = sizzleBuf.getChannelData(0);
    for (let i = 0; i < sData.length; i++) {
      sData[i] = (Math.random() * 2 - 1) * (1 - i / sData.length);
    }
    const sizzleSrc = this.ctx.createBufferSource();
    sizzleSrc.buffer = sizzleBuf;

    const sizzleFilter = this.ctx.createBiquadFilter();
    sizzleFilter.type = 'bandpass';
    sizzleFilter.frequency.setValueAtTime(2600, now);
    sizzleFilter.frequency.linearRampToValueAtTime(1400, now + 0.7);
    sizzleFilter.Q.setValueAtTime(3.2, now);

    const sizzleGain = this.ctx.createGain();
    sizzleGain.gain.setValueAtTime(0.01, now);
    sizzleGain.gain.linearRampToValueAtTime(0.7, now + 0.08);
    sizzleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    sizzleSrc.connect(sizzleFilter);
    sizzleFilter.connect(sizzleGain);
    sizzleGain.connect(this.getOut());
    sizzleSrc.start(now);
    sizzleSrc.stop(now + 0.8);

    // Liquid bubble pop
    const bubbleOsc = this.ctx.createOscillator();
    bubbleOsc.type = 'sine';
    bubbleOsc.frequency.setValueAtTime(380, now + 0.1);
    bubbleOsc.frequency.exponentialRampToValueAtTime(940, now + 0.25);

    const bubbleGain = this.ctx.createGain();
    bubbleGain.gain.setValueAtTime(0.6, now + 0.1);
    bubbleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    bubbleOsc.connect(bubbleGain);
    bubbleGain.connect(this.getOut());
    bubbleOsc.start(now + 0.1);
    bubbleOsc.stop(now + 0.28);
  }

  // Method 172: Nikolai's Dual Monoblock Claymore Suicide Blast Detonation

  playNikolaiDualClaymoreDetonation() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High-explosive initial crack (3600Hz)
    const crackOsc = this.ctx.createOscillator();
    crackOsc.type = 'square';
    crackOsc.frequency.setValueAtTime(3600, now);
    crackOsc.frequency.exponentialRampToValueAtTime(180, now + 0.09);

    const crackGain = this.ctx.createGain();
    crackGain.gain.setValueAtTime(0.95, now);
    crackGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    crackOsc.connect(crackGain);
    crackGain.connect(this.getOut());
    crackOsc.start(now);
    crackOsc.stop(now + 0.1);

    // Earth-shattering concussion boom (46Hz sub-bass)
    const boomOsc = this.ctx.createOscillator();
    boomOsc.type = 'sawtooth';
    boomOsc.frequency.setValueAtTime(85, now);
    boomOsc.frequency.exponentialRampToValueAtTime(38, now + 1.1);

    const boomFilter = this.ctx.createBiquadFilter();
    boomFilter.type = 'lowpass';
    boomFilter.frequency.setValueAtTime(140, now);

    const boomGain = this.ctx.createGain();
    boomGain.gain.setValueAtTime(1.0, now);
    boomGain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    boomOsc.connect(boomFilter);
    boomFilter.connect(boomGain);
    boomGain.connect(this.getOut());
    boomOsc.start(now);
    boomOsc.stop(now + 1.2);

    // Ball-bearing shrapnel ricochet wash
    const shrapnelBuf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.9), this.ctx.sampleRate);
    const shData = shrapnelBuf.getChannelData(0);
    for (let i = 0; i < shData.length; i++) {
      shData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (shData.length * 0.3));
    }
    const shrapnelSrc = this.ctx.createBufferSource();
    shrapnelSrc.buffer = shrapnelBuf;

    const shrapnelFilter = this.ctx.createBiquadFilter();
    shrapnelFilter.type = 'highpass';
    shrapnelFilter.frequency.setValueAtTime(2800, now);

    const shrapnelGain = this.ctx.createGain();
    shrapnelGain.gain.setValueAtTime(0.7, now + 0.05);
    shrapnelGain.gain.exponentialRampToValueAtTime(0.01, now + 0.9);

    shrapnelSrc.connect(shrapnelFilter);
    shrapnelFilter.connect(shrapnelGain);
    shrapnelGain.connect(this.getOut());
    shrapnelSrc.start(now + 0.05);
    shrapnelSrc.stop(now + 0.9);
  }

  // Method 173: Super Predator Ship Remote Detonation Beeps & Propulsion Torch

  playSuperPredatorShipRemoteBeep() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Three electronic gauntlet beeps (descending alien telemetry)
    const freqs = [1920, 1540, 1120];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + idx * 0.12);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.6, now + idx * 0.12);
      g.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.12 + 0.08);

      osc.connect(g);
      g.connect(this.getOut());
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.08);
    });

    // Sub-orbital propulsion roar & plasma torch
    const torchTime = now + 0.4;
    const bufSize = Math.floor(this.ctx.sampleRate * 1.2);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
    }
    const roarSrc = this.ctx.createBufferSource();
    roarSrc.buffer = buf;

    const roarFilter = this.ctx.createBiquadFilter();
    roarFilter.type = 'lowpass';
    roarFilter.frequency.setValueAtTime(650, torchTime);
    roarFilter.frequency.linearRampToValueAtTime(1400, torchTime + 0.6);
    roarFilter.frequency.exponentialRampToValueAtTime(320, torchTime + 1.2);

    const roarGain = this.ctx.createGain();
    roarGain.gain.setValueAtTime(0.01, torchTime);
    roarGain.gain.linearRampToValueAtTime(0.9, torchTime + 0.3);
    roarGain.gain.exponentialRampToValueAtTime(0.01, torchTime + 1.2);

    roarSrc.connect(roarFilter);
    roarFilter.connect(roarGain);
    roarGain.connect(this.getOut());
    roarSrc.start(torchTime);
    roarSrc.stop(torchTime + 1.2);
  }

  // Method 174: Royce's Parachute Free-Fall Gale & Rip-Cord Deployment

  playRoyceParachuteFreefallGale() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Atmospheric free-fall gale wind rushing
    const windBuf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 1.5), this.ctx.sampleRate);
    const wData = windBuf.getChannelData(0);
    for (let i = 0; i < wData.length; i++) {
      wData[i] = (Math.random() * 2 - 1);
    }
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = windBuf;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(380, now);
    windFilter.frequency.linearRampToValueAtTime(1150, now + 0.6);
    windFilter.frequency.exponentialRampToValueAtTime(280, now + 1.5);
    windFilter.Q.setValueAtTime(1.5, now);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.1, now);
    windGain.gain.linearRampToValueAtTime(0.85, now + 0.5);
    windGain.gain.exponentialRampToValueAtTime(0.01, now + 1.5);

    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.getOut());
    windSrc.start(now);
    windSrc.stop(now + 1.5);

    // Rip-cord fabric snap (at t + 0.65s)
    const snapOsc = this.ctx.createOscillator();
    snapOsc.type = 'triangle';
    snapOsc.frequency.setValueAtTime(620, now + 0.65);
    snapOsc.frequency.exponentialRampToValueAtTime(95, now + 0.8);

    const snapGain = this.ctx.createGain();
    snapGain.gain.setValueAtTime(0.9, now + 0.65);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.82);

    snapOsc.connect(snapGain);
    snapGain.connect(this.getOut());
    snapOsc.start(now + 0.65);
    snapOsc.stop(now + 0.82);
  }

  // Method 175: Falconer Predator Recon Drone High-Speed Turbine Launch & Avian Screech

  playFalconerDroneLaunch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High-pitched aerodynamic turbine spool-up (1200Hz -> 4200Hz)
    const turbineOsc = this.ctx.createOscillator();
    turbineOsc.type = 'sawtooth';
    turbineOsc.frequency.setValueAtTime(1200, now);
    turbineOsc.frequency.exponentialRampToValueAtTime(4200, now + 0.35);

    const turbineFilter = this.ctx.createBiquadFilter();
    turbineFilter.type = 'bandpass';
    turbineFilter.frequency.setValueAtTime(1800, now);
    turbineFilter.frequency.linearRampToValueAtTime(3600, now + 0.35);
    turbineFilter.Q.setValueAtTime(4.0, now);

    const turbineGain = this.ctx.createGain();
    turbineGain.gain.setValueAtTime(0.01, now);
    turbineGain.gain.linearRampToValueAtTime(0.75, now + 0.15);
    turbineGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    turbineOsc.connect(turbineFilter);
    turbineFilter.connect(turbineGain);
    turbineGain.connect(this.getOut());
    turbineOsc.start(now);
    turbineOsc.stop(now + 0.45);

    // Mechanical avian screech overtone
    const screechOsc = this.ctx.createOscillator();
    screechOsc.type = 'triangle';
    screechOsc.frequency.setValueAtTime(3400, now + 0.12);
    screechOsc.frequency.linearRampToValueAtTime(2600, now + 0.38);

    const screechGain = this.ctx.createGain();
    screechGain.gain.setValueAtTime(0.01, now + 0.12);
    screechGain.gain.linearRampToValueAtTime(0.65, now + 0.2);
    screechGain.gain.exponentialRampToValueAtTime(0.01, now + 0.42);

    screechOsc.connect(screechGain);
    screechGain.connect(this.getOut());
    screechOsc.start(now + 0.12);
    screechOsc.stop(now + 0.42);
  }

  // Method 176: Cuchillo's Booby-Trapped Radio Decoy (Ghostly voice static & electronic whine)

  playCuchilloAcousticDecoy() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Distorted radio carrier whine
    const carrierOsc = this.ctx.createOscillator();
    carrierOsc.type = 'sine';
    carrierOsc.frequency.setValueAtTime(840, now);
    carrierOsc.frequency.linearRampToValueAtTime(720, now + 0.6);

    const carrierGain = this.ctx.createGain();
    carrierGain.gain.setValueAtTime(0.01, now);
    carrierGain.gain.linearRampToValueAtTime(0.4, now + 0.1);
    carrierGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    carrierOsc.connect(carrierGain);
    carrierGain.connect(this.getOut());
    carrierOsc.start(now);
    carrierOsc.stop(now + 0.6);

    // Formant speech-like murmur noise
    const bufSize = Math.floor(this.ctx.sampleRate * 0.7);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI * 4);
    }
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = buf;

    const formantFilter = this.ctx.createBiquadFilter();
    formantFilter.type = 'bandpass';
    formantFilter.frequency.setValueAtTime(450, now);
    formantFilter.frequency.linearRampToValueAtTime(880, now + 0.35);
    formantFilter.Q.setValueAtTime(6.0, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.01, now);
    noiseGain.gain.linearRampToValueAtTime(0.55, now + 0.15);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

    noiseSrc.connect(formantFilter);
    formantFilter.connect(noiseGain);
    noiseGain.connect(this.getOut());
    noiseSrc.start(now);
    noiseSrc.stop(now + 0.7);
  }

  // Method 177: Mombassa's Spring-Loaded Punji Stake Rack Snap & Piercing Strike

  playPunjiSpringSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy tension spring release whip
    const springOsc = this.ctx.createOscillator();
    springOsc.type = 'sawtooth';
    springOsc.frequency.setValueAtTime(620, now);
    springOsc.frequency.exponentialRampToValueAtTime(95, now + 0.12);

    const springGain = this.ctx.createGain();
    springGain.gain.setValueAtTime(0.9, now);
    springGain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

    springOsc.connect(springGain);
    springGain.connect(this.getOut());
    springOsc.start(now);
    springOsc.stop(now + 0.14);

    // Violent splintering bamboo impact crack
    const bufSize = Math.floor(this.ctx.sampleRate * 0.3);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.2));
    }
    const snapSrc = this.ctx.createBufferSource();
    snapSrc.buffer = buf;

    const snapFilter = this.ctx.createBiquadFilter();
    snapFilter.type = 'highpass';
    snapFilter.frequency.setValueAtTime(1900, now);

    const snapGain = this.ctx.createGain();
    snapGain.gain.setValueAtTime(0.85, now + 0.02);
    snapGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    snapSrc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(this.getOut());
    snapSrc.start(now + 0.02);
    snapSrc.stop(now + 0.3);
  }

  // Method 178: Royce's Primal Bone Gong Strike & Resonant Sub-Bass Boom

  playBoneGongStrike() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Primal bone mallet impact transient
    const malletOsc = this.ctx.createOscillator();
    malletOsc.type = 'triangle';
    malletOsc.frequency.setValueAtTime(260, now);
    malletOsc.frequency.exponentialRampToValueAtTime(58, now + 0.18);

    const malletGain = this.ctx.createGain();
    malletGain.gain.setValueAtTime(0.95, now);
    malletGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    malletOsc.connect(malletGain);
    malletGain.connect(this.getOut());
    malletOsc.start(now);
    malletOsc.stop(now + 0.2);

    // Cavernous 58Hz sub-bass gong resonance with 2.8s decay
    const gongOsc = this.ctx.createOscillator();
    gongOsc.type = 'sine';
    gongOsc.frequency.setValueAtTime(58, now);
    gongOsc.frequency.linearRampToValueAtTime(54, now + 2.8);

    const gongGain = this.ctx.createGain();
    gongGain.gain.setValueAtTime(0.01, now);
    gongGain.gain.linearRampToValueAtTime(0.95, now + 0.05);
    gongGain.gain.exponentialRampToValueAtTime(0.005, now + 2.8);

    gongOsc.connect(gongGain);
    gongGain.connect(this.getOut());
    gongOsc.start(now);
    gongOsc.stop(now + 2.8);

    // Hollow acoustic overtone (174Hz)
    const overtoneOsc = this.ctx.createOscillator();
    overtoneOsc.type = 'sine';
    overtoneOsc.frequency.setValueAtTime(174, now);
    overtoneOsc.frequency.linearRampToValueAtTime(162, now + 1.8);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.01, now);
    overtoneGain.gain.linearRampToValueAtTime(0.5, now + 0.04);
    overtoneGain.gain.exponentialRampToValueAtTime(0.005, now + 1.8);

    overtoneOsc.connect(overtoneGain);
    overtoneGain.connect(this.getOut());
    overtoneOsc.start(now);
    overtoneOsc.stop(now + 1.8);
  }

  // Method 179: Isabelle's Blaser R93 Precision Bolt-Action Chambering & Ejection

  playSniperRifleBoltCycle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Bolt lift & back slide (t = 0.0s)
    const slideOsc = this.ctx.createOscillator();
    slideOsc.type = 'square';
    slideOsc.frequency.setValueAtTime(1420, now);
    slideOsc.frequency.exponentialRampToValueAtTime(450, now + 0.08);

    const slideGain = this.ctx.createGain();
    slideGain.gain.setValueAtTime(0.7, now);
    slideGain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);

    slideOsc.connect(slideGain);
    slideGain.connect(this.getOut());
    slideOsc.start(now);
    slideOsc.stop(now + 0.09);

    // Brass cartridge ejection ping (t = 0.12s)
    const pingOsc = this.ctx.createOscillator();
    pingOsc.type = 'sine';
    pingOsc.frequency.setValueAtTime(3200, now + 0.12);
    pingOsc.frequency.linearRampToValueAtTime(3120, now + 0.35);

    const pingGain = this.ctx.createGain();
    pingGain.gain.setValueAtTime(0.01, now + 0.12);
    pingGain.gain.linearRampToValueAtTime(0.8, now + 0.14);
    pingGain.gain.exponentialRampToValueAtTime(0.008, now + 0.35);

    pingOsc.connect(pingGain);
    pingGain.connect(this.getOut());
    pingOsc.start(now + 0.12);
    pingOsc.stop(now + 0.35);

    // Forward chambering slam & lock (t = 0.22s)
    const lockOsc = this.ctx.createOscillator();
    lockOsc.type = 'triangle';
    lockOsc.frequency.setValueAtTime(780, now + 0.22);
    lockOsc.frequency.exponentialRampToValueAtTime(180, now + 0.3);

    const lockGain = this.ctx.createGain();
    lockGain.gain.setValueAtTime(0.85, now + 0.22);
    lockGain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);

    lockOsc.connect(lockGain);
    lockGain.connect(this.getOut());
    lockOsc.start(now + 0.22);
    lockOsc.stop(now + 0.32);
  }

  // Method 180: Stargazer Laboratory Emergency Containment Breach Klaxon (The Predator 2018)

  playStargazerAlarmKlaxon() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Dual-tone high-frequency klaxon (880Hz / 660Hz alternated pulse)
    for (let p = 0; p < 3; p++) {
      const pTime = now + p * 0.32;
      const oscA = this.ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscA.frequency.setValueAtTime(880, pTime);
      oscA.frequency.linearRampToValueAtTime(840, pTime + 0.14);

      const gainA = this.ctx.createGain();
      gainA.gain.setValueAtTime(0.01, pTime);
      gainA.gain.linearRampToValueAtTime(0.45, pTime + 0.02);
      gainA.gain.exponentialRampToValueAtTime(0.01, pTime + 0.15);

      oscA.connect(gainA);
      gainA.connect(this.getOut());
      oscA.start(pTime);
      oscA.stop(pTime + 0.15);

      const oscB = this.ctx.createOscillator();
      oscB.type = 'sawtooth';
      oscB.frequency.setValueAtTime(660, pTime + 0.15);
      oscB.frequency.linearRampToValueAtTime(620, pTime + 0.28);

      const gainB = this.ctx.createGain();
      gainB.gain.setValueAtTime(0.01, pTime + 0.15);
      gainB.gain.linearRampToValueAtTime(0.4, pTime + 0.17);
      gainB.gain.exponentialRampToValueAtTime(0.01, pTime + 0.29);

      oscB.connect(gainB);
      gainB.connect(this.getOut());
      oscB.start(pTime + 0.15);
      oscB.stop(pTime + 0.29);
    }
  }

  // Method 181: "Predator Killer" Nanotech Exosuit Rapid Weave & Pressurization (The Predator 2018)

  playPredatorKillerNanoSuitDeploy() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High-frequency carbon nanotube lattice crystallization (2800Hz -> 5400Hz sweep)
    const nanoOsc = this.ctx.createOscillator();
    nanoOsc.type = 'sine';
    nanoOsc.frequency.setValueAtTime(2800, now);
    nanoOsc.frequency.exponentialRampToValueAtTime(5400, now + 0.45);

    const nanoGain = this.ctx.createGain();
    nanoGain.gain.setValueAtTime(0.01, now);
    nanoGain.gain.linearRampToValueAtTime(0.65, now + 0.15);
    nanoGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    nanoOsc.connect(nanoGain);
    nanoGain.connect(this.getOut());
    nanoOsc.start(now);
    nanoOsc.stop(now + 0.5);

    // Hydraulic suit clamp lock & pneumatic hiss
    const bufSize = Math.floor(this.ctx.sampleRate * 0.4);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.25));
    }
    const hissSrc = this.ctx.createBufferSource();
    hissSrc.buffer = buf;

    const hissFilter = this.ctx.createBiquadFilter();
    hissFilter.type = 'highpass';
    hissFilter.frequency.setValueAtTime(2400, now + 0.18);

    const hissGain = this.ctx.createGain();
    hissGain.gain.setValueAtTime(0.7, now + 0.18);
    hissGain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    hissSrc.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissGain.connect(this.getOut());
    hissSrc.start(now + 0.18);
    hissSrc.stop(now + 0.45);

    // Deep servo locking clank
    const clampOsc = this.ctx.createOscillator();
    clampOsc.type = 'triangle';
    clampOsc.frequency.setValueAtTime(240, now + 0.32);
    clampOsc.frequency.exponentialRampToValueAtTime(65, now + 0.48);

    const clampGain = this.ctx.createGain();
    clampGain.gain.setValueAtTime(0.8, now + 0.32);
    clampGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    clampOsc.connect(clampGain);
    clampGain.connect(this.getOut());
    clampOsc.start(now + 0.32);
    clampOsc.stop(now + 0.5);
  }

  // Method 182: Ultimate Upgrade Predator 3.3m Titan Guttural Roar (The Predator 2018)

  playUltimatePredatorRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Massive 45Hz sub-bass guttural foundation
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sawtooth';
    subOsc.frequency.setValueAtTime(45, now);
    subOsc.frequency.linearRampToValueAtTime(78, now + 0.45);
    subOsc.frequency.exponentialRampToValueAtTime(36, now + 1.8);

    const subFilter = this.ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(140, now);
    subFilter.frequency.linearRampToValueAtTime(220, now + 0.5);
    subFilter.frequency.exponentialRampToValueAtTime(80, now + 1.8);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.01, now);
    subGain.gain.linearRampToValueAtTime(0.95, now + 0.2);
    subGain.gain.exponentialRampToValueAtTime(0.005, now + 1.8);

    subOsc.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(this.getOut());
    subOsc.start(now);
    subOsc.stop(now + 1.8);

    // Primal vocal tract formant screech (380Hz -> 620Hz)
    const roarOsc = this.ctx.createOscillator();
    roarOsc.type = 'triangle';
    roarOsc.frequency.setValueAtTime(320, now + 0.1);
    roarOsc.frequency.linearRampToValueAtTime(540, now + 0.6);
    roarOsc.frequency.exponentialRampToValueAtTime(160, now + 1.6);

    const roarGain = this.ctx.createGain();
    roarGain.gain.setValueAtTime(0.01, now + 0.1);
    roarGain.gain.linearRampToValueAtTime(0.85, now + 0.35);
    roarGain.gain.exponentialRampToValueAtTime(0.01, now + 1.6);

    roarOsc.connect(roarGain);
    roarGain.connect(this.getOut());
    roarOsc.start(now + 0.1);
    roarOsc.stop(now + 1.6);
  }

  // Method 183: Fugitive Ark Starship Forcefield Deflection Hum & Ionic Surge (The Predator 2018)

  playArkShipPlasmaShieldDeflection() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High electrostatic ionic hum (1400Hz modulated)
    const humOsc = this.ctx.createOscillator();
    humOsc.type = 'sawtooth';
    humOsc.frequency.setValueAtTime(1400, now);
    humOsc.frequency.linearRampToValueAtTime(950, now + 0.35);

    const humFilter = this.ctx.createBiquadFilter();
    humFilter.type = 'bandpass';
    humFilter.frequency.setValueAtTime(1200, now);
    humFilter.Q.setValueAtTime(5.0, now);

    const humGain = this.ctx.createGain();
    humGain.gain.setValueAtTime(0.01, now);
    humGain.gain.linearRampToValueAtTime(0.7, now + 0.05);
    humGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    humOsc.connect(humFilter);
    humFilter.connect(humGain);
    humGain.connect(this.getOut());
    humOsc.start(now);
    humOsc.stop(now + 0.4);

    // Plasma discharge crackle
    const bufSize = Math.floor(this.ctx.sampleRate * 0.25);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin(i * 0.2);
    }
    const crackleSrc = this.ctx.createBufferSource();
    crackleSrc.buffer = buf;

    const crackleGain = this.ctx.createGain();
    crackleGain.gain.setValueAtTime(0.65, now + 0.02);
    crackleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    crackleSrc.connect(crackleGain);
    crackleGain.connect(this.getOut());
    crackleSrc.start(now + 0.02);
    crackleSrc.stop(now + 0.25);
  }

  // Method 184: Al Dillon's Dual Heckler & Koch MP5 Last Stand Firestorm (Predator 1987)

  playDillonDualMP5Firestorm() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Cyclic twin bursts (6 rounds rapid alternation, 800 RPM)
    for (let r = 0; r < 6; r++) {
      const rTime = now + r * 0.055;
      const shotOsc = this.ctx.createOscillator();
      shotOsc.type = 'triangle';
      shotOsc.frequency.setValueAtTime(540, rTime);
      shotOsc.frequency.exponentialRampToValueAtTime(95, rTime + 0.04);

      const shotGain = this.ctx.createGain();
      shotGain.gain.setValueAtTime(0.85, rTime);
      shotGain.gain.exponentialRampToValueAtTime(0.01, rTime + 0.045);

      shotOsc.connect(shotGain);
      shotGain.connect(this.getOut());
      shotOsc.start(rTime);
      shotOsc.stop(rTime + 0.045);

      // Brass casing clink ping
      if (r % 2 === 0) {
        const pingOsc = this.ctx.createOscillator();
        pingOsc.type = 'sine';
        pingOsc.frequency.setValueAtTime(3600 + r * 150, rTime + 0.08);
        const pingGain = this.ctx.createGain();
        pingGain.gain.setValueAtTime(0.01, rTime + 0.08);
        pingGain.gain.linearRampToValueAtTime(0.35, rTime + 0.09);
        pingGain.gain.exponentialRampToValueAtTime(0.005, rTime + 0.22);
        pingOsc.connect(pingGain);
        pingGain.connect(this.getOut());
        pingOsc.start(rTime + 0.08);
        pingOsc.stop(rTime + 0.22);
      }
    }
  }

  // Method 185: Stargazer Sub-Zero Liquid Nitrogen Cryo-Tank Breach & Flash Freeze (The Predator 2018)

  playCryoNitrogenHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Violent pressurized vapor expansion
    const bufSize = Math.floor(this.ctx.sampleRate * 0.8);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.4));
    }
    const hissSrc = this.ctx.createBufferSource();
    hissSrc.buffer = buf;

    const hissFilter = this.ctx.createBiquadFilter();
    hissFilter.type = 'bandpass';
    hissFilter.frequency.setValueAtTime(3200, now);
    hissFilter.frequency.exponentialRampToValueAtTime(1400, now + 0.7);
    hissFilter.Q.setValueAtTime(3.0, now);

    const hissGain = this.ctx.createGain();
    hissGain.gain.setValueAtTime(0.9, now);
    hissGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    hissSrc.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissGain.connect(this.getOut());
    hissSrc.start(now);
    hissSrc.stop(now + 0.8);

    // Rapid ice crystallization crackle
    for (let c = 0; c < 4; c++) {
      const cTime = now + 0.1 + c * 0.12;
      const crackOsc = this.ctx.createOscillator();
      crackOsc.type = 'triangle';
      crackOsc.frequency.setValueAtTime(4200 + c * 400, cTime);
      crackOsc.frequency.exponentialRampToValueAtTime(2100, cTime + 0.08);

      const crackGain = this.ctx.createGain();
      crackGain.gain.setValueAtTime(0.5, cTime);
      crackGain.gain.exponentialRampToValueAtTime(0.01, cTime + 0.08);

      crackOsc.connect(crackGain);
      crackGain.connect(this.getOut());
      crackOsc.start(cTime);
      crackOsc.stop(cTime + 0.08);
    }
  }

  // Method 186: Nebraska Williams' Steel Harpoon Tow Cable Whip & Winch Snap (The Predator 2018)

  playHarpoonWinchCableSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy tension steel cable release whip (820Hz -> 110Hz snap)
    const whipOsc = this.ctx.createOscillator();
    whipOsc.type = 'sawtooth';
    whipOsc.frequency.setValueAtTime(820, now);
    whipOsc.frequency.exponentialRampToValueAtTime(110, now + 0.15);

    const whipGain = this.ctx.createGain();
    whipGain.gain.setValueAtTime(0.95, now);
    whipGain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    whipOsc.connect(whipGain);
    whipGain.connect(this.getOut());
    whipOsc.start(now);
    whipOsc.stop(now + 0.18);

    // Hydraulic winch motor spool whine
    const winchOsc = this.ctx.createOscillator();
    winchOsc.type = 'square';
    winchOsc.frequency.setValueAtTime(320, now + 0.05);
    winchOsc.frequency.linearRampToValueAtTime(740, now + 0.45);

    const winchGain = this.ctx.createGain();
    winchGain.gain.setValueAtTime(0.01, now + 0.05);
    winchGain.gain.linearRampToValueAtTime(0.6, now + 0.15);
    winchGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    winchOsc.connect(winchGain);
    winchGain.connect(this.getOut());
    winchOsc.start(now + 0.05);
    winchOsc.stop(now + 0.5);
  }

  // Method 187: "Lobo" Friendly Head-Scarre Predator Hound Canine Bark & Pant (The Predator 2018)

  playFriendlyHoundBark() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Resonant guttural canine bark with alien harmonic formant
    for (let b = 0; b < 2; b++) {
      const bTime = now + b * 0.22;
      const barkOsc = this.ctx.createOscillator();
      barkOsc.type = 'triangle';
      barkOsc.frequency.setValueAtTime(360, bTime);
      barkOsc.frequency.linearRampToValueAtTime(520, bTime + 0.04);
      barkOsc.frequency.exponentialRampToValueAtTime(140, bTime + 0.16);

      const barkGain = this.ctx.createGain();
      barkGain.gain.setValueAtTime(0.01, bTime);
      barkGain.gain.linearRampToValueAtTime(0.8, bTime + 0.03);
      barkGain.gain.exponentialRampToValueAtTime(0.01, bTime + 0.18);

      barkOsc.connect(barkGain);
      barkGain.connect(this.getOut());
      barkOsc.start(bTime);
      barkOsc.stop(bTime + 0.18);
    }
  }

  // Method 188: Rory McKenna's Decoded Holographic Star Map & Yautja Translation Chimes (The Predator 2018)

  playTranslatorStarMapChime() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Rising crystalline four-note arpeggio chord (E5, G#5, B5, E6)
    const freqs = [659.25, 830.61, 987.77, 1318.51];
    freqs.forEach((freq, idx) => {
      const noteTime = now + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, noteTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.02, noteTime + 0.35);

      gain.gain.setValueAtTime(0.01, noteTime);
      gain.gain.linearRampToValueAtTime(0.5, noteTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.45);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(noteTime);
      osc.stop(noteTime + 0.45);
    });
  }

  // Method 189: Dr. Casey Bracket's Biogenetic Decontamination Airlock High-Pressure Mist (The Predator 2018)

  playDecontaminationSprayHiss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = Math.floor(this.ctx.sampleRate * 1.2);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(800, now + 1.2);
    filter.Q.value = 3.5;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.65, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    whiteNoise.start(now);
    whiteNoise.stop(now + 1.2);
  }

  // Method 190: Nebraska Williams' Crashed Ark Turbine Leap & Thermonuclear Plasma Detonation (The Predator 2018)

  playShipTurbinePlasmaDetonation() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-bass intake implosion leading to massive pulse shockwave
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(35, now);
    subOsc.frequency.linearRampToValueAtTime(75, now + 0.25);
    subOsc.frequency.exponentialRampToValueAtTime(25, now + 1.5);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.01, now);
    subGain.gain.linearRampToValueAtTime(0.95, now + 0.25);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

    subOsc.connect(subGain);
    subGain.connect(this.getOut());
    subOsc.start(now);
    subOsc.stop(now + 1.6);

    // High frequency ionic plasma crackle
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(320, now + 0.2);
    osc2.frequency.exponentialRampToValueAtTime(60, now + 0.9);

    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.01, now + 0.2);
    gain2.gain.linearRampToValueAtTime(0.7, now + 0.28);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    osc2.connect(gain2);
    gain2.connect(this.getOut());
    osc2.start(now + 0.2);
    osc2.stop(now + 0.9);
  }

  // Method 191: Stargazer Perimeter Energy Forcefield Boundary Repulsion Crackle (The Predator 2018)

  playForcefieldDeflectionCrackle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(380, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.25);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.75, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Method 192: Feral Bone Mask Tri-Laser Reticle Lock & Flechette Redirection (Prey 2022)

  playBoneMaskLaserLockRedirect() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // 3 rapid rising harmonic chirps
    [1760, 2200, 2640].forEach((freq, idx) => {
      const cTime = now + idx * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, cTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.3, cTime + 0.04);

      gain.gain.setValueAtTime(0.01, cTime);
      gain.gain.linearRampToValueAtTime(0.6, cTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, cTime + 0.04);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(cTime);
      osc.stop(cTime + 0.04);
    });

    // Metallic ricochet and bone crunch
    const impactTime = now + 0.18;
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(3200, impactTime);
    osc2.frequency.exponentialRampToValueAtTime(420, impactTime + 0.15);

    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.01, impactTime);
    gain2.gain.linearRampToValueAtTime(0.85, impactTime + 0.02);
    gain2.gain.exponentialRampToValueAtTime(0.001, impactTime + 0.22);

    osc2.connect(gain2);
    gain2.connect(this.getOut());
    osc2.start(impactTime);
    osc2.stop(impactTime + 0.22);
  }

  // Method 193: Naru's Orange Flower (Sariska) Herbal Ingestion & Body Temp Drop (Prey 2022)

  playOrangeFlowerHerbalDrink() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Gulp and chilled breath bandpass noise
    const bufferSize = Math.floor(this.ctx.sampleRate * 1.0);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(350, now + 1.0);
    filter.Q.value = 4.0;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.7, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    whiteNoise.start(now);
    whiteNoise.stop(now + 1.0);
  }

  // Method 194: Raphael Adolini 1715 Flintlock Pistol Black Powder Shot (Predator 2 / Prey 2022)

  playFlintlockPistolShot() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Flint strike click
    const clickOsc = this.ctx.createOscillator();
    clickOsc.type = 'sawtooth';
    clickOsc.frequency.setValueAtTime(1400, now);
    clickOsc.frequency.exponentialRampToValueAtTime(200, now + 0.03);

    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.01, now);
    clickGain.gain.linearRampToValueAtTime(0.9, now + 0.005);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    clickOsc.connect(clickGain);
    clickGain.connect(this.getOut());
    clickOsc.start(now);
    clickOsc.stop(now + 0.03);

    // Deep black powder boom (sub-bass + mid crack)
    const blastTime = now + 0.025;
    const blastOsc = this.ctx.createOscillator();
    blastOsc.type = 'triangle';
    blastOsc.frequency.setValueAtTime(95, blastTime);
    blastOsc.frequency.exponentialRampToValueAtTime(28, blastTime + 0.65);

    const blastGain = this.ctx.createGain();
    blastGain.gain.setValueAtTime(0.01, blastTime);
    blastGain.gain.linearRampToValueAtTime(0.95, blastTime + 0.02);
    blastGain.gain.exponentialRampToValueAtTime(0.001, blastTime + 0.7);

    blastOsc.connect(blastGain);
    blastGain.connect(this.getOut());
    blastOsc.start(blastTime);
    blastOsc.stop(blastTime + 0.7);
  }

  // Method 195: Feral Predator 3.1m Primal Archaic Guttural Roar (Prey 2022)

  playFeralPredatorPrimalRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    [48, 110, 260].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = idx === 0 ? 'sine' : (idx === 1 ? 'sawtooth' : 'triangle');
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 1.5, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.6, now + 0.85);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.65 / (idx + 1), now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(now);
      osc.stop(now + 0.85);
    });
  }

  // Method 196: Feral Predator Pneumatic Crossbow 3-Dart Rapid Burst (Prey 2022)

  playCrossbowHomingDarts() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 3; i++) {
      const dTime = now + i * 0.09;
      const twangOsc = this.ctx.createOscillator();
      twangOsc.type = 'triangle';
      twangOsc.frequency.setValueAtTime(620, dTime);
      twangOsc.frequency.exponentialRampToValueAtTime(120, dTime + 0.12);

      const twangGain = this.ctx.createGain();
      twangGain.gain.setValueAtTime(0.01, dTime);
      twangGain.gain.linearRampToValueAtTime(0.75, dTime + 0.015);
      twangGain.gain.exponentialRampToValueAtTime(0.001, dTime + 0.12);

      twangOsc.connect(twangGain);
      twangGain.connect(this.getOut());
      twangOsc.start(dTime);
      twangOsc.stop(dTime + 0.12);
    }
  }

  // Method 197: Naru's Rawhide-Tethered Tomahawk Whistle & Cleave (Prey 2022)

  playTomahawkRopeWhistle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const whooshOsc = this.ctx.createOscillator();
    whooshOsc.type = 'sine';
    whooshOsc.frequency.setValueAtTime(340, now);
    whooshOsc.frequency.linearRampToValueAtTime(780, now + 0.12);
    whooshOsc.frequency.exponentialRampToValueAtTime(160, now + 0.32);

    const whooshGain = this.ctx.createGain();
    whooshGain.gain.setValueAtTime(0.01, now);
    whooshGain.gain.linearRampToValueAtTime(0.8, now + 0.08);
    whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    whooshOsc.connect(whooshGain);
    whooshGain.connect(this.getOut());
    whooshOsc.start(now);
    whooshOsc.stop(now + 0.35);
  }

  // Method 198: Sarii (Naru's Carolina Dog) Loyal Alert Bark & Pant (Prey 2022)

  playSariiLoyalBark() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let b = 0; b < 2; b++) {
      const bTime = now + b * 0.18;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, bTime);
      osc.frequency.linearRampToValueAtTime(780, bTime + 0.03);
      osc.frequency.exponentialRampToValueAtTime(240, bTime + 0.14);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, bTime);
      gain.gain.linearRampToValueAtTime(0.75, bTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, bTime + 0.15);

      osc.connect(gain);
      gain.connect(this.getOut());
      osc.start(bTime);
      osc.stop(bTime + 0.15);
    }
  }

  // Method 199: Quicksand Mud Sinkhole Viscous Splash & Suction Squelch (Prey 2022)

  playMudSplashWade() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(75, now + 0.1);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.35);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.85, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.38);
  }

  // Method 200: French Voyageurs Black Powder Keg Fuse Hiss & Wooden Barrel Detonation (Prey 2022)

  playBlackPowderKegIgnition() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sizzling gunpowder fuse hiss
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.25);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const fuseNoise = this.ctx.createBufferSource();
    fuseNoise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2800, now);

    const fuseGain = this.ctx.createGain();
    fuseGain.gain.setValueAtTime(0.01, now);
    fuseGain.gain.linearRampToValueAtTime(0.5, now + 0.05);
    fuseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    fuseNoise.connect(filter);
    filter.connect(fuseGain);
    fuseGain.connect(this.getOut());
    fuseNoise.start(now);
    fuseNoise.stop(now + 0.25);

    // Heavy wooden keg explosion
    const boomTime = now + 0.22;
    const boomOsc = this.ctx.createOscillator();
    boomOsc.type = 'triangle';
    boomOsc.frequency.setValueAtTime(80, boomTime);
    boomOsc.frequency.exponentialRampToValueAtTime(22, boomTime + 0.85);

    const boomGain = this.ctx.createGain();
    boomGain.gain.setValueAtTime(0.01, boomTime);
    boomGain.gain.linearRampToValueAtTime(0.95, boomTime + 0.02);
    boomGain.gain.exponentialRampToValueAtTime(0.001, boomTime + 0.85);

    boomOsc.connect(boomGain);
    boomGain.connect(this.getOut());
    boomOsc.start(boomTime);
    boomOsc.stop(boomTime + 0.85);
  }

  // Method 201: Feral Bone Fan Shield Kinetic Ricochet & Perfect Parry Clang (Prey 2022)

  playFeralShieldParrySparks() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.linearRampToValueAtTime(2400, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.28);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.9, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(this.getOut());
    osc.start(now);
    osc.stop(now + 0.28);
  }

  // Method 202: Comanche Sacred Medicine Totem Flute & Powwow Bass Drum (Prey 2022)

  playComancheTotemChant() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Resonant cedar wood flute with vibrato
    const fluteOsc = this.ctx.createOscillator();
    fluteOsc.type = 'triangle';
    fluteOsc.frequency.setValueAtTime(329.63, now); // E4
    fluteOsc.frequency.linearRampToValueAtTime(392.00, now + 0.25); // G4
    fluteOsc.frequency.exponentialRampToValueAtTime(293.66, now + 0.85); // D4

    const fluteGain = this.ctx.createGain();
    fluteGain.gain.setValueAtTime(0.01, now);
    fluteGain.gain.linearRampToValueAtTime(0.65, now + 0.15);
    fluteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    fluteOsc.connect(fluteGain);
    fluteGain.connect(this.getOut());
    fluteOsc.start(now);
    fluteOsc.stop(now + 0.9);

    // Deep leather powwow drum thump
    const drumOsc = this.ctx.createOscillator();
    drumOsc.type = 'sine';
    drumOsc.frequency.setValueAtTime(58, now);
    drumOsc.frequency.exponentialRampToValueAtTime(26, now + 0.65);

    const drumGain = this.ctx.createGain();
    drumGain.gain.setValueAtTime(0.01, now);
    drumGain.gain.linearRampToValueAtTime(0.9, now + 0.02);
    drumGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    drumOsc.connect(drumGain);
    drumGain.connect(this.getOut());
    drumOsc.start(now);
    drumOsc.stop(now + 0.7);
  }

  // Method 203: Concealed Brush Pitfall Stake Trap Collapse & Impalement Crunch (Prey 2022)

  playPitfallCollapseSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sharp twig/brush branch snapping
    const snapOsc = this.ctx.createOscillator();
    snapOsc.type = 'sawtooth';
    snapOsc.frequency.setValueAtTime(1600, now);
    snapOsc.frequency.exponentialRampToValueAtTime(320, now + 0.04);

    const snapGain = this.ctx.createGain();
    snapGain.gain.setValueAtTime(0.01, now);
    snapGain.gain.linearRampToValueAtTime(0.85, now + 0.005);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    snapOsc.connect(snapGain);
    snapGain.connect(this.getOut());
    snapOsc.start(now);
    snapOsc.stop(now + 0.06);

    // Deep wooden stake impale crunch
    const stakeTime = now + 0.05;
    const stakeOsc = this.ctx.createOscillator();
    stakeOsc.type = 'triangle';
    stakeOsc.frequency.setValueAtTime(180, stakeTime);
    stakeOsc.frequency.exponentialRampToValueAtTime(38, stakeTime + 0.35);

    const stakeGain = this.ctx.createGain();
    stakeGain.gain.setValueAtTime(0.01, stakeTime);
    stakeGain.gain.linearRampToValueAtTime(0.9, stakeTime + 0.02);
    stakeGain.gain.exponentialRampToValueAtTime(0.001, stakeTime + 0.38);

    stakeOsc.connect(stakeGain);
    stakeGain.connect(this.getOut());
    stakeOsc.start(stakeTime);
    stakeOsc.stop(stakeTime + 0.38);
  }

  // Method 204: French Voyageurs Rolling Flintlock Musket Volley (Prey 2022)

  playFrenchMusketVolley() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let m = 0; m < 3; m++) {
      const mTime = now + m * 0.06;
      const mOsc = this.ctx.createOscillator();
      mOsc.type = 'triangle';
      mOsc.frequency.setValueAtTime(120, mTime);
      mOsc.frequency.exponentialRampToValueAtTime(35, mTime + 0.5);

      const mGain = this.ctx.createGain();
      mGain.gain.setValueAtTime(0.01, mTime);
      mGain.gain.linearRampToValueAtTime(0.85, mTime + 0.015);
      mGain.gain.exponentialRampToValueAtTime(0.001, mTime + 0.5);

      mOsc.connect(mGain);
      mGain.connect(this.getOut());
      mOsc.start(mTime);
      mOsc.stop(mTime + 0.5);
    }
  }

  // Method 205: Mountain River Rapids Water Rush & Surge (Prey 2022)

  playWaterRapidsSplash() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.8);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const riverNoise = this.ctx.createBufferSource();
    riverNoise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.linearRampToValueAtTime(1400, now + 0.4);
    filter.frequency.exponentialRampToValueAtTime(500, now + 0.8);

    const riverGain = this.ctx.createGain();
    riverGain.gain.setValueAtTime(0.01, now);
    riverGain.gain.linearRampToValueAtTime(0.65, now + 0.1);
    riverGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    riverNoise.connect(filter);
    filter.connect(riverGain);
    riverGain.connect(this.getOut());
    riverNoise.start(now);
    riverNoise.stop(now + 0.8);
  }

  // Method 206: Comanche Buffalo Skull Cairn Sacred Wind & Bone Chimes (Prey 2022)

  playBuffaloCairnWindChime() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Wind howling through hollow horn
    const windOsc = this.ctx.createOscillator();
    windOsc.type = 'sine';
    windOsc.frequency.setValueAtTime(220, now);
    windOsc.frequency.linearRampToValueAtTime(310, now + 0.35);
    windOsc.frequency.exponentialRampToValueAtTime(160, now + 0.9);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.01, now);
    windGain.gain.linearRampToValueAtTime(0.45, now + 0.2);
    windGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

    windOsc.connect(windGain);
    windGain.connect(this.getOut());
    windOsc.start(now);
    windOsc.stop(now + 0.95);

    // Bone chimes
    [1760, 2349, 3135].forEach((freq, idx) => {
      const cTime = now + 0.1 + idx * 0.12;
      const cOsc = this.ctx.createOscillator();
      cOsc.type = 'triangle';
      cOsc.frequency.setValueAtTime(freq, cTime);

      const cGain = this.ctx.createGain();
      cGain.gain.setValueAtTime(0.01, cTime);
      cGain.gain.linearRampToValueAtTime(0.35, cTime + 0.01);
      cGain.gain.exponentialRampToValueAtTime(0.001, cTime + 0.4);

      cOsc.connect(cGain);
      cGain.connect(this.getOut());
      cOsc.start(cTime);
      cOsc.stop(cTime + 0.4);
    });
  }

  // Method 207: French Trappers' Campfire Cauldron Topple & Scalding Oil Sizzle (Prey 2022)

  playCampfireCauldronScald() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Cast-iron clang
    const ironOsc = this.ctx.createOscillator();
    ironOsc.type = 'square';
    ironOsc.frequency.setValueAtTime(280, now);
    ironOsc.frequency.exponentialRampToValueAtTime(80, now + 0.3);

    const ironGain = this.ctx.createGain();
    ironGain.gain.setValueAtTime(0.01, now);
    ironGain.gain.linearRampToValueAtTime(0.7, now + 0.005);
    ironGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    ironOsc.connect(ironGain);
    ironGain.connect(this.getOut());
    ironOsc.start(now);
    ironOsc.stop(now + 0.35);

    // Scalding sizzle noise
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.75);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const sizzle = this.ctx.createBufferSource();
    sizzle.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2200, now + 0.05);

    const sizzleGain = this.ctx.createGain();
    sizzleGain.gain.setValueAtTime(0.01, now + 0.05);
    sizzleGain.gain.linearRampToValueAtTime(0.85, now + 0.12);
    sizzleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    sizzle.connect(filter);
    filter.connect(sizzleGain);
    sizzleGain.connect(this.getOut());
    sizzle.start(now + 0.05);
    sizzle.stop(now + 0.8);
  }

  // Method 208: Feral Severed Arm-Gauntlet Razor Obsidian Blades Ejection (Prey 2022)

  playFeralSeveredGauntletSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Kinetic latch release
    const latchOsc = this.ctx.createOscillator();
    latchOsc.type = 'sawtooth';
    latchOsc.frequency.setValueAtTime(1400, now);
    latchOsc.frequency.exponentialRampToValueAtTime(240, now + 0.035);

    const latchGain = this.ctx.createGain();
    latchGain.gain.setValueAtTime(0.01, now);
    latchGain.gain.linearRampToValueAtTime(0.9, now + 0.005);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    latchOsc.connect(latchGain);
    latchGain.connect(this.getOut());
    latchOsc.start(now);
    latchOsc.stop(now + 0.05);

    // Razor blade scrape ping
    const razorTime = now + 0.03;
    const razorOsc = this.ctx.createOscillator();
    razorOsc.type = 'sine';
    razorOsc.frequency.setValueAtTime(2600, razorTime);
    razorOsc.frequency.linearRampToValueAtTime(3200, razorTime + 0.08);
    razorOsc.frequency.exponentialRampToValueAtTime(1200, razorTime + 0.28);

    const razorGain = this.ctx.createGain();
    razorGain.gain.setValueAtTime(0.01, razorTime);
    razorGain.gain.linearRampToValueAtTime(0.65, razorTime + 0.01);
    razorGain.gain.exponentialRampToValueAtTime(0.001, razorTime + 0.3);

    razorOsc.connect(razorGain);
    razorGain.connect(this.getOut());
    razorOsc.start(razorTime);
    razorOsc.stop(razorTime + 0.3);
  }

  // Method 209: Ursa's Viking Oak Shield Iron Boss Impact & Parry Clang (Killer of Killers 2025)

  playVikingShieldBlock() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Heavy oak wood thud
    const woodOsc = this.ctx.createOscillator();
    woodOsc.type = 'triangle';
    woodOsc.frequency.setValueAtTime(110, now);
    woodOsc.frequency.exponentialRampToValueAtTime(35, now + 0.22);

    const woodGain = this.ctx.createGain();
    woodGain.gain.setValueAtTime(0.01, now);
    woodGain.gain.linearRampToValueAtTime(0.9, now + 0.005);
    woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    woodOsc.connect(woodGain);
    woodGain.connect(this.getOut());
    woodOsc.start(now);
    woodOsc.stop(now + 0.25);

    // Iron boss resonant chime
    const bossOsc = this.ctx.createOscillator();
    bossOsc.type = 'sine';
    bossOsc.frequency.setValueAtTime(1240, now);
    bossOsc.frequency.exponentialRampToValueAtTime(620, now + 0.45);

    const bossGain = this.ctx.createGain();
    bossGain.gain.setValueAtTime(0.01, now);
    bossGain.gain.linearRampToValueAtTime(0.7, now + 0.005);
    bossGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    bossOsc.connect(bossGain);
    bossGain.connect(this.getOut());
    bossOsc.start(now);
    bossOsc.stop(now + 0.45);
  }

  // Method 210: Ursa's Gjallarhorn Deep War Horn Blast (Killer of Killers 2025)

  playVikingWarHorn() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const hornOsc = this.ctx.createOscillator();
    hornOsc.type = 'sawtooth';
    hornOsc.frequency.setValueAtTime(110, now); // A2
    hornOsc.frequency.linearRampToValueAtTime(164.81, now + 0.4); // E3
    hornOsc.frequency.exponentialRampToValueAtTime(110, now + 1.2);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);
    filter.frequency.linearRampToValueAtTime(900, now + 0.4);
    filter.frequency.exponentialRampToValueAtTime(320, now + 1.2);

    const hornGain = this.ctx.createGain();
    hornGain.gain.setValueAtTime(0.01, now);
    hornGain.gain.linearRampToValueAtTime(0.85, now + 0.2);
    hornGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    hornOsc.connect(filter);
    filter.connect(hornGain);
    hornGain.connect(this.getOut());
    hornOsc.start(now);
    hornOsc.stop(now + 1.25);
  }

  // Method 211: Kenji's Ancestral Masamune Katana Iaijutsu Draw & Flash Slice (Killer of Killers 2025)

  playKatanaIaijutsuDraw() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // High frequency metallic sheath hiss
    const hissOsc = this.ctx.createOscillator();
    hissOsc.type = 'sine';
    hissOsc.frequency.setValueAtTime(3400, now);
    hissOsc.frequency.exponentialRampToValueAtTime(4800, now + 0.08);

    const hissGain = this.ctx.createGain();
    hissGain.gain.setValueAtTime(0.01, now);
    hissGain.gain.linearRampToValueAtTime(0.7, now + 0.02);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    hissOsc.connect(hissGain);
    hissGain.connect(this.getOut());
    hissOsc.start(now);
    hissOsc.stop(now + 0.12);

    // Aerodynamic slicing whoosh
    const whooshOsc = this.ctx.createOscillator();
    whooshOsc.type = 'triangle';
    whooshOsc.frequency.setValueAtTime(420, now + 0.04);
    whooshOsc.frequency.exponentialRampToValueAtTime(90, now + 0.32);

    const whooshGain = this.ctx.createGain();
    whooshGain.gain.setValueAtTime(0.01, now + 0.04);
    whooshGain.gain.linearRampToValueAtTime(0.8, now + 0.08);
    whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    whooshOsc.connect(whooshGain);
    whooshGain.connect(this.getOut());
    whooshOsc.start(now + 0.04);
    whooshOsc.stop(now + 0.35);
  }

  // Method 212: Kenji's Ninja Smoke Bomb Puff & Bronze Temple Wind Chimes (Killer of Killers 2025)

  playNinjaSmokeBomb() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.45);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const puff = this.ctx.createBufferSource();
    puff.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(120, now + 0.4);

    const puffGain = this.ctx.createGain();
    puffGain.gain.setValueAtTime(0.01, now);
    puffGain.gain.linearRampToValueAtTime(0.85, now + 0.02);
    puffGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    puff.connect(filter);
    filter.connect(puffGain);
    puffGain.connect(this.getOut());
    puff.start(now);
    puff.stop(now + 0.45);

    // Chime bell shimmer
    const chimeOsc = this.ctx.createOscillator();
    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(2800, now + 0.1);
    chimeOsc.frequency.exponentialRampToValueAtTime(1400, now + 0.6);

    const chimeGain = this.ctx.createGain();
    chimeGain.gain.setValueAtTime(0.01, now + 0.1);
    chimeGain.gain.linearRampToValueAtTime(0.4, now + 0.12);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    chimeOsc.connect(chimeGain);
    chimeGain.connect(this.getOut());
    chimeOsc.start(now + 0.1);
    chimeOsc.stop(now + 0.6);
  }

  // Method 213: Torres' USAAF Browning .50 Cal M2 Heavy Machine Gun Strafe Burst (Killer of Killers 2025)

  playBrowning50CalBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let b = 0; b < 6; b++) {
      const bTime = now + b * 0.075;
      const bOsc = this.ctx.createOscillator();
      bOsc.type = 'square';
      bOsc.frequency.setValueAtTime(140, bTime);
      bOsc.frequency.exponentialRampToValueAtTime(32, bTime + 0.09);

      const bGain = this.ctx.createGain();
      bGain.gain.setValueAtTime(0.01, bTime);
      bGain.gain.linearRampToValueAtTime(0.95, bTime + 0.005);
      bGain.gain.exponentialRampToValueAtTime(0.001, bTime + 0.12);

      bOsc.connect(bGain);
      bGain.connect(this.getOut());
      bOsc.start(bTime);
      bOsc.stop(bTime + 0.12);
    }
  }

  // Method 214: Torres' Crashed P-40 Fighter Allison V-12 Engine Sputter (Killer of Killers 2025)

  playPlaneEngineSputter() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let c = 0; c < 4; c++) {
      const cTime = now + c * 0.14;
      const cOsc = this.ctx.createOscillator();
      cOsc.type = 'sawtooth';
      cOsc.frequency.setValueAtTime(85 + c * 15, cTime);
      cOsc.frequency.exponentialRampToValueAtTime(24, cTime + 0.12);

      const cGain = this.ctx.createGain();
      cGain.gain.setValueAtTime(0.01, cTime);
      cGain.gain.linearRampToValueAtTime(0.7, cTime + 0.01);
      cGain.gain.exponentialRampToValueAtTime(0.001, cTime + 0.14);

      cOsc.connect(cGain);
      cGain.connect(this.getOut());
      cOsc.start(cTime);
      cOsc.stop(cTime + 0.14);
    }
  }

  // Method 215: Cosmic Yautja Cryo-Stasis Pod Decompression Vent & Resonant Awakening (Killer of Killers 2025)

  playStasisPodDecompression() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Pneumatic pressure hiss
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.85);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const hiss = this.ctx.createBufferSource();
    hiss.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(450, now + 0.8);

    const hissGain = this.ctx.createGain();
    hissGain.gain.setValueAtTime(0.01, now);
    hissGain.gain.linearRampToValueAtTime(0.85, now + 0.05);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    hiss.connect(filter);
    filter.connect(hissGain);
    hissGain.connect(this.getOut());
    hiss.start(now);
    hiss.stop(now + 0.85);

    // Harmonic power-up surge
    const surgeOsc = this.ctx.createOscillator();
    surgeOsc.type = 'triangle';
    surgeOsc.frequency.setValueAtTime(220, now + 0.2);
    surgeOsc.frequency.linearRampToValueAtTime(880, now + 0.7);

    const surgeGain = this.ctx.createGain();
    surgeGain.gain.setValueAtTime(0.01, now + 0.2);
    surgeGain.gain.linearRampToValueAtTime(0.7, now + 0.4);
    surgeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    surgeOsc.connect(surgeGain);
    surgeGain.connect(this.getOut());
    surgeOsc.start(now + 0.2);
    surgeOsc.stop(now + 0.9);
  }

  // Method 216: Apex Gladiator Grandmaster Predator Arena Battle Roar (Killer of Killers 2025)

  playApexGladiatorRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    // Sub-bass dread thump
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(62, now);
    subOsc.frequency.exponentialRampToValueAtTime(22, now + 0.8);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.01, now);
    subGain.gain.linearRampToValueAtTime(1.0, now + 0.03);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    subOsc.connect(subGain);
    subGain.connect(this.getOut());
    subOsc.start(now);
    subOsc.stop(now + 0.85);

    // Primal dual-vocal roar
    const roarOsc1 = this.ctx.createOscillator();
    roarOsc1.type = 'sawtooth';
    roarOsc1.frequency.setValueAtTime(180, now);
    roarOsc1.frequency.linearRampToValueAtTime(320, now + 0.35);
    roarOsc1.frequency.exponentialRampToValueAtTime(95, now + 1.1);

    const roarOsc2 = this.ctx.createOscillator();
    roarOsc2.type = 'triangle';
    roarOsc2.frequency.setValueAtTime(140, now);
    roarOsc2.frequency.linearRampToValueAtTime(260, now + 0.35);
    roarOsc2.frequency.exponentialRampToValueAtTime(75, now + 1.1);

    const roarGain = this.ctx.createGain();
    roarGain.gain.setValueAtTime(0.01, now);
    roarGain.gain.linearRampToValueAtTime(0.9, now + 0.1);
    roarGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

    roarOsc1.connect(roarGain);
    roarOsc2.connect(roarGain);
    roarGain.connect(this.getOut());
    roarOsc1.start(now);
    roarOsc2.start(now);
    roarOsc1.stop(now + 1.15);
    roarOsc2.stop(now + 1.15);
  }

  /* =========================================================================
   * Complete Procedural Web Audio Synthesizers for All Gameplay Triggers
   * 100% original synthesis (HW-CAN-08) — zero recorded film audio.
   * ========================================================================= */
  _emitWhiteNoiseBurst(duration = 0.35, filterType = 'bandpass', freqStart = 1200, freqEnd = 320, peakGain = 0.4, q = 1.4) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const sampleCount = Math.max(64, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) channel[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, now);
    filter.frequency.setValueAtTime(Math.max(20, freqStart), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peakGain, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOut());
    src.start(now);
    src.stop(now + duration);
  }

  playGuanThweiRiposte() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(180, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.32);
    subGain.gain.setValueAtTime(0.65, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    sub.connect(subGain); subGain.connect(this.getOut());
    sub.start(now); sub.stop(now + 0.34);

    const shear = this.ctx.createOscillator();
    const shearGain = this.ctx.createGain();
    shear.type = 'sawtooth';
    shear.frequency.setValueAtTime(3400, now);
    shear.frequency.exponentialRampToValueAtTime(950, now + 0.22);
    shearGain.gain.setValueAtTime(0.35, now);
    shearGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    shear.connect(shearGain); shearGain.connect(this.getOut());
    shear.start(now); shear.stop(now + 0.24);
  }

  playSmartDiscRicochet() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2900, now);
    osc.frequency.exponentialRampToValueAtTime(1450, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(3600, now + 0.2);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.22);
  }

  playBearTrapSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const thud = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(160, now);
    thud.frequency.exponentialRampToValueAtTime(38, now + 0.18);
    thudGain.gain.setValueAtTime(0.6, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    thud.connect(thudGain); thudGain.connect(this.getOut());
    thud.start(now); thud.stop(now + 0.2);
    this._emitWhiteNoiseBurst(0.14, 'highpass', 2400, 680, 0.45, 2.2);
  }

  playCheyenneFlyby() {
    this.playDropshipFlyby();
  }

  playDistressBeaconPing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    for (const [offset, freq] of [[0, 1650], [0.12, 2200]]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.22, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(now + offset); osc.stop(now + offset + 0.15);
    }
  }

  playEngineerGravitationalVortex() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(96, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 1.1);
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 1.15);
  }

  playExplosion() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const boom = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(115, now);
    boom.frequency.exponentialRampToValueAtTime(24, now + 0.55);
    gain.gain.setValueAtTime(0.75, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    boom.connect(gain); gain.connect(this.getOut());
    boom.start(now); boom.stop(now + 0.58);
    this._emitWhiteNoiseBurst(0.48, 'lowpass', 1400, 140, 0.55, 0.9);
  }

  playFeralBoltLaserLock() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [1280, 1560, 1940].forEach((freq, idx) => {
      const t = now + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(t); osc.stop(t + 0.08);
    });
  }

  playFlamethrowerRoar() {
    this._emitWhiteNoiseBurst(0.55, 'bandpass', 720, 260, 0.48, 0.8);
  }

  playPlasmaBurnerFlame() {
    if (!this.ctx || this.isMuted) return;
    this._emitWhiteNoiseBurst(0.45, 'bandpass', 1450, 420, 0.42, 1.6);
  }

  playHealthPickup() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [520, 780, 1040].forEach((freq, idx) => {
      const t = now + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(t); osc.stop(t + 0.15);
    });
  }

  playMedicTreatment() {
    this.playMedicompCauterize();
  }

  playSupplyPickup() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.setValueAtTime(980, now + 0.05);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.14);
  }

  playHeavyHydraulicGate() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(72, now);
    osc.frequency.linearRampToValueAtTime(48, now + 0.65);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.7);
    this._emitWhiteNoiseBurst(0.32, 'bandpass', 1800, 500, 0.25, 1.8);
  }

  playSentrySpinUp() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(1380, now + 0.35);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.38);
  }

  playWarhornBlast() {
    this.playWarhorn();
  }

  playWristbladeClash() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    for (const freq of [2150, 3280]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.26);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(now); osc.stop(now + 0.28);
    }
  }

  playWristComputerBeep() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [1820, 2440].forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(t); osc.stop(t + 0.055);
    });
  }

  playM41aGrenadeLaunch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const thump = this.ctx.createOscillator();
    const tGain = this.ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(210, now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.16);
    tGain.gain.setValueAtTime(0.55, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    thump.connect(tGain); tGain.connect(this.getOut());
    thump.start(now); thump.stop(now + 0.19);
    this._emitWhiteNoiseBurst(0.14, 'bandpass', 780, 0.24);
  }

  playCryoBladeFrost() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    for (const freq of [1960, 2940]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.16);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(now); osc.stop(now + 0.19);
    }
    this._emitWhiteNoiseBurst(0.16, 'highpass', 3600, 0.14);
  }

  playThermalEdgeSizzle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.18);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.2);
    this._emitWhiteNoiseBurst(0.18, 'bandpass', 2600, 0.18);
  }

  playIonicRuneArc() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.setValueAtTime(740, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.16);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.18);
  }

  playCitadelFocusChime() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    for (const [freq, delay] of [[310, 0], [465, 0.06]]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + delay + 0.28);
      gain.gain.setValueAtTime(0.18, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.3);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(now + delay); osc.stop(now + delay + 0.32);
    }
  }

  playWeaponSwapFinisherChime() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Metallic resonance + harmonic power-surge signalling an armed Weapon-Swap Finisher
    for (const [freq, delay] of [[520, 0], [780, 0.04], [1170, 0.08]]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + delay + 0.14);
      gain.gain.setValueAtTime(0.18, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.16);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(now + delay); osc.stop(now + delay + 0.17);
    }
  }

  playLeaderboardGradeFanfare(grade = 'B') {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const notes = grade === 'S'
      ? [[440, 0], [554, 0.09], [659, 0.18], [880, 0.28]]
      : grade === 'A'
        ? [[392, 0], [494, 0.1], [587, 0.2]]
        : [[330, 0], [392, 0.12]];
    for (const [freq, delay] of notes) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.22, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.34);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(now + delay); osc.stop(now + delay + 0.36);
    }
  }

  playBossPhaseSurge(phase = 2) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const baseFreq = phase >= 3 ? 68 : 88;
    // Deep war-horn rumble + rising harmonic surge signalling boss phase escalation
    const horn = this.ctx.createOscillator();
    const hGain = this.ctx.createGain();
    horn.type = 'sawtooth';
    horn.frequency.setValueAtTime(baseFreq, now);
    horn.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, now + 0.55);
    hGain.gain.setValueAtTime(0.32, now);
    hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    horn.connect(hGain); hGain.connect(this.getOut());
    horn.start(now); horn.stop(now + 0.62);

    const pulse = this.ctx.createOscillator();
    const pGain = this.ctx.createGain();
    pulse.type = 'triangle';
    pulse.frequency.setValueAtTime(baseFreq * 3, now + 0.08);
    pulse.frequency.exponentialRampToValueAtTime(baseFreq * 2, now + 0.45);
    pGain.gain.setValueAtTime(0.2, now + 0.08);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    pulse.connect(pGain); pGain.connect(this.getOut());
    pulse.start(now + 0.08); pulse.stop(now + 0.5);
  }

  playComboTierMilestone(tier = 15) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const step = tier >= 100 ? 1.5 : tier >= 50 ? 1.3 : tier >= 30 ? 1.15 : 1.0;
    for (const [freq, delay] of [[523 * step, 0], [659 * step, 0.055], [784 * step, 0.11]]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.18, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(now + delay); osc.stop(now + delay + 0.24);
    }
  }

  playRelicResonanceChime() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Ceremonial harmonic chime when equipping a Boss Trophy Relic
    for (const [freq, delay] of [[392, 0], [587.3, 0.07], [784, 0.14]]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, now + delay + 0.34);
      gain.gain.setValueAtTime(0.19, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.36);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(now + delay); osc.stop(now + delay + 0.38);
    }
  }

  playChallengeStartHorn() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Deep resonant Clan Challenge war-horn signalling constrained hunt engagement
    const horn = this.ctx.createOscillator();
    const hGain = this.ctx.createGain();
    horn.type = 'sawtooth';
    horn.frequency.setValueAtTime(92, now);
    horn.frequency.exponentialRampToValueAtTime(138, now + 0.42);
    horn.frequency.exponentialRampToValueAtTime(84, now + 0.72);
    hGain.gain.setValueAtTime(0.28, now);
    hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    horn.connect(hGain); hGain.connect(this.getOut());
    horn.start(now); horn.stop(now + 0.78);

    const overtone = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(276, now + 0.08);
    overtone.frequency.exponentialRampToValueAtTime(220, now + 0.62);
    oGain.gain.setValueAtTime(0.16, now + 0.08);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    overtone.connect(oGain); oGain.connect(this.getOut());
    overtone.start(now + 0.08); overtone.stop(now + 0.68);
  }

  playCyberJuggernautSlam() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Heavy Borgia cyber-exoskeleton ground impact + cyan plasma surge
    const sub = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.42);
    sGain.gain.setValueAtTime(0.36, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    sub.connect(sGain); sGain.connect(this.getOut());
    sub.start(now); sub.stop(now + 0.48);

    const arc = this.ctx.createOscillator();
    const aGain = this.ctx.createGain();
    arc.type = 'square';
    arc.frequency.setValueAtTime(980, now + 0.04);
    arc.frequency.exponentialRampToValueAtTime(280, now + 0.3);
    aGain.gain.setValueAtTime(0.18, now + 0.04);
    aGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    arc.connect(aGain); aGain.connect(this.getOut());
    arc.start(now + 0.04); arc.stop(now + 0.36);
  }

  playKineticShockPulse() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Crisp kinetic shockwave pulse for kinetic_shock_edge weapon rune
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.22);
  }

  playPredatorKingRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Sovereign warlord harmonic roar + vibranium resonance ring
    const roar = this.ctx.createOscillator();
    const rGain = this.ctx.createGain();
    roar.type = 'sawtooth';
    roar.frequency.setValueAtTime(140, now);
    roar.frequency.exponentialRampToValueAtTime(52, now + 0.65);
    rGain.gain.setValueAtTime(0.36, now);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    roar.connect(rGain); rGain.connect(this.getOut());
    roar.start(now); roar.stop(now + 0.72);

    const ring = this.ctx.createOscillator();
    const ringGain = this.ctx.createGain();
    ring.type = 'sine';
    ring.frequency.setValueAtTime(660, now + 0.05);
    ring.frequency.exponentialRampToValueAtTime(440, now + 0.58);
    ringGain.gain.setValueAtTime(0.2, now + 0.05);
    ringGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    ring.connect(ringGain); ringGain.connect(this.getOut());
    ring.start(now + 0.05); ring.stop(now + 0.62);
  }

  playSuperPredatorOverload() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Crimson thermal overload roar + metallic sub-drop for Super Predator (The Last Hunt)
    const sub = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.56);
    sGain.gain.setValueAtTime(0.35, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    sub.connect(sGain); sGain.connect(this.getOut());
    sub.start(now); sub.stop(now + 0.62);

    const whine = this.ctx.createOscillator();
    const wGain = this.ctx.createGain();
    whine.type = 'triangle';
    whine.frequency.setValueAtTime(440, now + 0.04);
    whine.frequency.exponentialRampToValueAtTime(1240, now + 0.34);
    wGain.gain.setValueAtTime(0.18, now + 0.04);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    whine.connect(wGain); wGain.connect(this.getOut());
    whine.start(now + 0.04); whine.stop(now + 0.4);
  }

  playRazorClawsSlash() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Metallic scythe screech + bio-shriek sweep for Razor Claws (AvP Capcom 1994)
    const slash = this.ctx.createOscillator();
    const sGain = this.ctx.createGain();
    slash.type = 'sawtooth';
    slash.frequency.setValueAtTime(980, now);
    slash.frequency.exponentialRampToValueAtTime(190, now + 0.34);
    sGain.gain.setValueAtTime(0.28, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    slash.connect(sGain); sGain.connect(this.getOut());
    slash.start(now); slash.stop(now + 0.38);

    const shriek = this.ctx.createOscillator();
    const hGain = this.ctx.createGain();
    shriek.type = 'square';
    shriek.frequency.setValueAtTime(1420, now + 0.03);
    shriek.frequency.exponentialRampToValueAtTime(520, now + 0.28);
    hGain.gain.setValueAtTime(0.14, now + 0.03);
    hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    shriek.connect(hGain); hGain.connect(this.getOut());
    shriek.start(now + 0.03); shriek.stop(now + 0.32);
  }

  playChrysalisShellImpact() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Heavy seismic armored-shell crash + chitin crunch for Chrysalis (AvP Capcom 1994)
    const impact = this.ctx.createOscillator();
    const iGain = this.ctx.createGain();
    impact.type = 'triangle';
    impact.frequency.setValueAtTime(145, now);
    impact.frequency.exponentialRampToValueAtTime(34, now + 0.52);
    iGain.gain.setValueAtTime(0.38, now);
    iGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    impact.connect(iGain); iGain.connect(this.getOut());
    impact.start(now); impact.stop(now + 0.58);

    const crunch = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    crunch.type = 'sawtooth';
    crunch.frequency.setValueAtTime(320, now + 0.02);
    crunch.frequency.exponentialRampToValueAtTime(95, now + 0.30);
    cGain.gain.setValueAtTime(0.20, now + 0.02);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    crunch.connect(cGain); cGain.connect(this.getOut());
    crunch.start(now + 0.02); crunch.stop(now + 0.34);
  }

  playBorgiaHybridOverload() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.50);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.56);

    const pulse = this.ctx.createOscillator();
    const pGain = this.ctx.createGain();
    pulse.type = 'square';
    pulse.frequency.setValueAtTime(880, now + 0.04);
    pulse.frequency.exponentialRampToValueAtTime(1760, now + 0.28);
    pGain.gain.setValueAtTime(0.14, now + 0.04);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    pulse.connect(pGain); pGain.connect(this.getOut());
    pulse.start(now + 0.04); pulse.stop(now + 0.34);
  }

  playArachnoidScreech() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1320, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.32);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.37);
  }

  playVydrachRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.58);
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.64);
  }

  /* v92.0 — Yautja_Base @ 32018b8 SFX cues (non-PHG projectile/weapon matrix) */
  playBroadswordCleave() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(78, now + 0.28);
    gain.gain.setValueAtTime(0.34, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.32);
    this._emitWhiteNoiseBurst?.(0.22, 'bandpass', 1800, 480, 0.28, 1.4);
  }

  playNanovibronicDiscThrow() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(1940, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.42);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.48);

    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    mod.type = 'triangle';
    mod.frequency.setValueAtTime(48, now);
    modGain.gain.setValueAtTime(0.14, now);
    modGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    mod.connect(modGain); modGain.connect(this.getOut());
    mod.start(now); mod.stop(now + 0.44);
  }

  playTargetingLaserLock() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [1380, 1740, 2260].forEach((freq, idx) => {
      const t = now + idx * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(t); osc.stop(t + 0.07);
    });
  }

  /* v93.0 — Complete Yautja_Base @ 32018b8 Arsenal Procedural SFX */
  playHeavyImpactHammer() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(148, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.34);
    gain.gain.setValueAtTime(0.48, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.4);
  }

  playShockGauntletPulse() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.24);
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.28);
  }

  playSpeargunFire() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.14);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.18);
  }

  playPlasmaPistolShot() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.18);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.22);
  }

  playEnergyFlechetteBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [0, 0.055, 0.11].forEach(offset => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1640, t);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.06);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(t); osc.stop(t + 0.08);
    });
  }

  playDualBlazerBeam() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [440, 660].forEach(freq => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + 0.36);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain); gain.connect(this.getOut());
      osc.start(now); osc.stop(now + 0.42);
    });
  }

  playBurnerRifleBlast() {
    if (!this.ctx || this.isMuted) return;
    this._emitWhiteNoiseBurst?.(0.38, 'bandpass', 1200, 320, 0.42, 1.1);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.32);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.36);
  }

  playEngineerRifleShot() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(56, now + 0.42);
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc.connect(gain); gain.connect(this.getOut());
    osc.start(now); osc.stop(now + 0.48);
  }
}
