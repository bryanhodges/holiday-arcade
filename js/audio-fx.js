/* ==========================================================================
   Audio & Particle Celebration Engine (Zero External Dependencies / Offline-First)
   ========================================================================== */
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          this.ctx = new AC();
        } catch (_) {
          this.ctx = null;
        }
      }
    }

    setMuted(flag) {
      this.muted = !!flag;
    }

    tone(freq, duration = 0.12, type = 'sine', gainVal = 0.12, delay = 0, slideTo = null) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo) {
          osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {}
    }

    tap() {
      this.tone(520, 0.06, 'triangle', 0.09, 0, 620);
    }

    flip() {
      this.tone(360, 0.08, 'sine', 0.09, 0, 580);
    }

    drop() {
      this.tone(240, 0.09, 'triangle', 0.14, 0, 150);
      this.tone(420, 0.05, 'sine', 0.08, 0.06);
    }

    correct(combo = 1) {
      const semitoneBoost = Math.min(combo - 1, 8);
      const base = 523.25 * Math.pow(1.05946, semitoneBoost);
      this.tone(base, 0.13, 'triangle', 0.13, 0);
      this.tone(base * 1.25, 0.18, 'triangle', 0.13, 0.07);
    }

    wrong() {
      this.tone(240, 0.14, 'triangle', 0.11, 0, 195);
      this.tone(190, 0.18, 'triangle', 0.1, 0.09, 165);
    }

    war() {
      [261.6, 329.6, 392.0].forEach((f, idx) => {
        this.tone(f, 0.28, 'sawtooth', 0.06, idx * 0.06);
      });
    }

    win(style = null) {
      let chosen = style;
      try {
        if (!chosen && window.ArcadeStore) {
          const p = window.ArcadeStore.getActiveProfile();
          chosen = p && p.equipped && p.equipped.fanfare;
        }
      } catch (_) {}
      if (chosen === 'royal') {
        const notes = [392.0, 523.25, 659.25, 783.99, 659.25, 1046.5];
        notes.forEach((n, i) => this.tone(n, 0.24, 'sawtooth', 0.08, i * 0.08));
        return;
      }
      if (chosen === 'starlaser') {
        const notes = [587.33, 783.99, 987.77, 1174.66, 1567.98];
        notes.forEach((n, i) => this.tone(n, 0.19, 'sine', 0.13, i * 0.06, n * 1.08));
        return;
      }
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => {
        this.tone(n, 0.22, 'triangle', 0.13, i * 0.075);
      });
    }

    coin() {
      this.tone(987.77, 0.09, 'sine', 0.11, 0);
      this.tone(1318.5, 0.18, 'sine', 0.12, 0.07);
    }

    doorOpen() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        this.tone(n, 0.16, 'sine', 0.11, i * 0.055);
      });
    }

    splash() {
      this.tone(310, 0.16, 'sine', 0.1, 0, 140);
    }

    boom() {
      this.tone(150, 0.25, 'sawtooth', 0.12, 0, 65);
      this.tone(220, 0.18, 'triangle', 0.1, 0.04, 90);
    }

    goal() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        this.tone(n, 0.2, 'triangle', 0.14, i * 0.06);
      });
    }

    seasonFlip() {
      const notes = [440, 554.37, 659.25, 880, 1108.7, 1318.5];
      notes.forEach((n, i) => {
        this.tone(n, 0.18, 'sine', 0.1, i * 0.055);
      });
    }

    speak(text) {
      if (this.muted || !('speechSynthesis' in window)) return false;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(String(text));
        utter.rate = 0.94;
        utter.pitch = 1.05;
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const preferred = voices.find(v => /Samantha|Ava|Nicky|Daniel|Google US English/i.test(v.name))
          || voices.find(v => /^en/i.test(v.lang));
        if (preferred) utter.voice = preferred;
        window.speechSynthesis.speak(utter);
        return true;
      } catch (_) {
        return false;
      }
    }

    stopSpeak() {
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    }
  }

  class ParticleSystem {
    constructor() {
      this.ambientCanvas = null;
      this.fxCanvas = null;
      this.aCtx = null;
      this.fCtx = null;
      this.season = 'christmas';
      this.ambientItems = [];
      this.burstItems = [];
      this.enabled = true;
      this.rafId = null;
    }

    mount() {
      this.ambientCanvas = document.getElementById('ambient-canvas');
      this.fxCanvas = document.getElementById('fx-canvas');
      if (!this.ambientCanvas || !this.fxCanvas) return;
      this.aCtx = this.ambientCanvas.getContext('2d');
      this.fCtx = this.fxCanvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.seedAmbient();
      if (!this.rafId) {
        const loop = () => {
          this.tick();
          this.rafId = requestAnimationFrame(loop);
        };
        this.rafId = requestAnimationFrame(loop);
      }
    }

    resize() {
      if (!this.ambientCanvas || !this.fxCanvas) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.ambientCanvas.width = w;
      this.ambientCanvas.height = h;
      this.fxCanvas.width = w;
      this.fxCanvas.height = h;
    }

    setSeason(season) {
      if (this.season !== season) {
        this.season = season;
        this.seedAmbient();
      }
    }

    seedAmbient() {
      const w = window.innerWidth || 1024;
      const h = window.innerHeight || 768;
      const count = Math.min(48, Math.max(24, Math.floor(w / 26)));
      this.ambientItems = [];
      for (let i = 0; i < count; i++) {
        this.ambientItems.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.6 + Math.random() * 3.2,
          vy: this.season === 'christmas' ? 0.4 + Math.random() * 0.9 : -(0.25 + Math.random() * 0.65),
          vx: (Math.random() - 0.5) * 0.45,
          phase: Math.random() * Math.PI * 2,
          hue: Math.random() > 0.45 ? 44 : 190
        });
      }
    }

    celebrate(intensity = 55) {
      const w = window.innerWidth || 1024;
      const h = window.innerHeight || 768;
      const cx = w * (0.35 + Math.random() * 0.3);
      const cy = h * 0.36;
      const colors = this.season === 'christmas'
        ? ['#ff4757', '#ffd32a', '#2ed573', '#ffffff', '#ffa502']
        : ['#ffd32a', '#18dcff', '#ff6b4a', '#ffffff', '#ffaf40'];
      for (let i = 0; i < intensity; i++) {
        const angle = (Math.PI * 2 * i) / intensity + (Math.random() - 0.5) * 0.3;
        const speed = 2.5 + Math.random() * 6.8;
        this.burstItems.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          size: 5 + Math.random() * 6,
          color: colors[i % colors.length],
          alpha: 1,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.25
        });
      }
    }

    tick() {
      if (!this.aCtx || !this.fCtx) return;
      const w = this.ambientCanvas.width;
      const h = this.ambientCanvas.height;

      this.aCtx.clearRect(0, 0, w, h);
      if (this.enabled) {
        for (const p of this.ambientItems) {
          p.phase += 0.02;
          p.x += p.vx + Math.sin(p.phase) * 0.28;
          p.y += p.vy;
          if (p.y > h + 10) { p.y = -8; p.x = Math.random() * w; }
          if (p.y < -10) { p.y = h + 8; p.x = Math.random() * w; }
          if (p.x > w + 10) p.x = -8;
          if (p.x < -10) p.x = w + 8;

          this.aCtx.beginPath();
          if (this.season === 'christmas') {
            this.aCtx.fillStyle = 'rgba(255, 252, 244, 0.65)';
            this.aCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            this.aCtx.fill();
          } else {
            const alpha = 0.35 + 0.4 * Math.abs(Math.sin(p.phase));
            this.aCtx.fillStyle = p.hue === 44
              ? `hsla(45, 98%, 66%, ${alpha})`
              : `hsla(190, 92%, 66%, ${alpha})`;
            this.aCtx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
            this.aCtx.fill();
          }
        }
      }

      this.fCtx.clearRect(0, 0, w, h);
      for (let i = this.burstItems.length - 1; i >= 0; i--) {
        const b = this.burstItems[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.16;
        b.vx *= 0.985;
        b.rot += b.vrot;
        b.alpha -= 0.015;
        if (b.alpha <= 0) {
          this.burstItems.splice(i, 1);
          continue;
        }
        this.fCtx.save();
        this.fCtx.globalAlpha = Math.max(0, b.alpha);
        this.fCtx.translate(b.x, b.y);
        this.fCtx.rotate(b.rot);
        this.fCtx.fillStyle = b.color;
        this.fCtx.fillRect(-b.size / 2, -b.size / 2, b.size, b.size * 0.68);
        this.fCtx.restore();
      }
    }
  }

  window.ArcadeSFX = new SoundEngine();
  window.ArcadeFX = new ParticleSystem();
})();
