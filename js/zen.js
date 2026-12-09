/**
 * Zen & Health Assistant - 20-20-20 Eye Care & Guided Box Breathing
 * Encourages sustainable flow, reduces screen fatigue, and grounds focus.
 * Strict compliance with Rules: Crisp SVGs only (zero emojis), little rounded corners.
 */

(function () {
  'use strict';

  const ZEN_ICONS = {
    eye: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
    wind: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"></path></svg>`,
    play: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`,
    pause: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`,
    close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
  };

  class ZenManager {
    constructor() {
      this.eyeCareEnabled = true;
      this.eyeTimer = null;
      this.breathingModal = null;
      this.breathingActive = false;
      this.breathingPhase = 'idle'; // inhale, hold1, exhale, hold2
      this.breathingTimer = null;
      this.breathingSeconds = 0;
      this.audioCtx = null;
    }

    async init() {
      const data = await window.StorageService.get('zen_eyeCareEnabled', { zen_eyeCareEnabled: true });
      this.eyeCareEnabled = data.zen_eyeCareEnabled;

      this.breathingModal = document.getElementById('breathing-modal');
      this.initBreathingModalEvents();

      if (this.eyeCareEnabled) {
        this.startEyeCareTimer();
      }
    }

    startEyeCareTimer() {
      if (this.eyeTimer) clearInterval(this.eyeTimer);

      // Check every 20 minutes (1,200,000 ms)
      this.eyeTimer = setInterval(() => {
        if (this.eyeCareEnabled && !document.hidden) {
          this.triggerEyeCareAlert();
        }
      }, 20 * 60 * 1000);
    }

    triggerEyeCareAlert() {
      this.playZenChime();

      if (window.Notify) {
        window.Notify.show({
          title: '20-20-20 Eye Break',
          message: 'Look at an object 20 feet away for 20 seconds to ease eye strain.',
          type: 'info',
          icon: ZEN_ICONS.eye,
          duration: 8000
        });
      } else if (window.LocalFriendEngine && window.LocalFriendEngine.showToast) {
        window.LocalFriendEngine.showToast({
          title: '20-20-20 Eye Break',
          message: 'Look at an object 20 feet away for 20 seconds to ease eye strain.',
          icon: ZEN_ICONS.eye
        });
      }
    }

    initBreathingModalEvents() {
      if (!this.breathingModal) return;

      const closeBtn = document.getElementById('breathing-close-btn');
      if (closeBtn) closeBtn.onclick = () => this.closeBreathingModal();

      const toggleBtn = document.getElementById('breathing-toggle-btn');
      if (toggleBtn) {
        toggleBtn.onclick = () => {
          if (this.breathingActive) this.pauseBreathing();
          else this.startBreathing();
        };
      }
    }

    openBreathingModal() {
      if (!this.breathingModal) return;

      // Close other drawers
      document.getElementById('notes-drawer')?.classList.remove('open');
      document.getElementById('todo-panel')?.classList.remove('open');
      document.getElementById('settings-drawer')?.classList.remove('open');

      this.breathingModal.classList.add('open');
      document.getElementById('modal-backdrop')?.classList.add('active');

      this.startBreathing();
    }

    closeBreathingModal() {
      this.pauseBreathing();
      if (this.breathingModal) this.breathingModal.classList.remove('open');
      document.getElementById('modal-backdrop')?.classList.remove('active');
    }

    startBreathing() {
      this.breathingActive = true;
      const toggleBtn = document.getElementById('breathing-toggle-btn');
      if (toggleBtn) {
        toggleBtn.innerHTML = `${ZEN_ICONS.pause} <span>Pause</span>`;
      }

      this.runBreathingCycle();
    }

    pauseBreathing() {
      this.breathingActive = false;
      if (this.breathingTimer) clearTimeout(this.breathingTimer);

      const orb = document.getElementById('breathing-orb');
      const text = document.getElementById('breathing-instruction');
      const toggleBtn = document.getElementById('breathing-toggle-btn');

      if (orb) orb.className = 'breathing-orb orb-idle';
      if (text) text.textContent = 'Paused. Press Start to resume.';
      if (toggleBtn) {
        toggleBtn.innerHTML = `${ZEN_ICONS.play} <span>Start</span>`;
      }
    }

    runBreathingCycle() {
      if (!this.breathingActive) return;

      const orb = document.getElementById('breathing-orb');
      const text = document.getElementById('breathing-instruction');
      const counter = document.getElementById('breathing-counter');

      // 4-Phase Box Breathing (4s Inhale, 4s Hold, 4s Exhale, 4s Hold)
      const phases = [
        { name: 'Inhale...', class: 'orb-inhale', duration: 4000, tone: 440 },
        { name: 'Hold...', class: 'orb-hold1', duration: 4000, tone: 554.37 },
        { name: 'Exhale...', class: 'orb-exhale', duration: 4000, tone: 329.63 },
        { name: 'Hold...', class: 'orb-hold2', duration: 4000, tone: 440 }
      ];

      let phaseIdx = 0;

      const nextPhase = () => {
        if (!this.breathingActive) return;

        const cur = phases[phaseIdx];
        if (orb) orb.className = `breathing-orb ${cur.class}`;
        if (text) text.textContent = cur.name;

        this.playSoftTone(cur.tone);

        // Countdown inside phase
        let secLeft = 4;
        if (counter) counter.textContent = secLeft;

        const countInterval = setInterval(() => {
          if (!this.breathingActive) {
            clearInterval(countInterval);
            return;
          }
          secLeft -= 1;
          if (counter && secLeft > 0) counter.textContent = secLeft;
          if (secLeft <= 0) clearInterval(countInterval);
        }, 1000);

        this.breathingTimer = setTimeout(() => {
          phaseIdx = (phaseIdx + 1) % phases.length;
          nextPhase();
        }, cur.duration);
      };

      nextPhase();
    }

    playZenChime() {
      try {
        if (!this.audioCtx) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (AudioContext) this.audioCtx = new AudioContext();
        }
        if (!this.audioCtx) return;
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(528, now); // 528Hz Solfeggio frequency

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.start(now);
        osc.stop(now + 1.2);
      } catch (e) {}
    }

    playSoftTone(freq) {
      try {
        if (!this.audioCtx) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (AudioContext) this.audioCtx = new AudioContext();
        }
        if (!this.audioCtx) return;
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        osc.start(now);
        osc.stop(now + 0.4);
      } catch (e) {}
    }
  }

  window.ZenManager = new ZenManager();
})();
