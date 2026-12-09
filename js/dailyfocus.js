/**
 * Daily Focus ("The Big One") - Ivy Lee Primary Daily Mission
 * Prominent, elegant focus banner that anchors your new tab to your #1 priority.
 * Strict compliance with Rules: Crisp SVGs only (zero emojis), little rounded corners.
 */

(function () {
  'use strict';

  const FOCUS_ICONS = {
    target: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>`,
    check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    edit: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
    trash: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
    flame: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>`
  };

  class DailyFocusManager {
    constructor() {
      this.container = null;
      this.text = '';
      this.completed = false;
      this.date = '';
      this.streak = 0;
      this.isEditing = false;
    }

    async init() {
      this.container = document.getElementById('daily-focus-container');
      if (!this.container) return;

      const todayStr = new Date().toISOString().slice(0, 10);
      const data = await window.StorageService.get([
        'dailyFocus_text',
        'dailyFocus_completed',
        'dailyFocus_date',
        'dailyFocus_streak'
      ]);

      this.streak = data.dailyFocus_streak || 0;

      if (data.dailyFocus_date === todayStr) {
        this.text = data.dailyFocus_text || '';
        this.completed = !!data.dailyFocus_completed;
        this.date = todayStr;
      } else {
        // New day: roll over text if not completed, or start fresh
        if (data.dailyFocus_completed) {
          this.text = '';
          this.completed = false;
        } else {
          this.text = data.dailyFocus_text || '';
          this.completed = false;
        }
        this.date = todayStr;
        await this.save();
      }

      this.render();
    }

    async save() {
      await window.StorageService.set({
        dailyFocus_text: this.text,
        dailyFocus_completed: this.completed,
        dailyFocus_date: this.date,
        dailyFocus_streak: this.streak
      });
    }

    render() {
      if (!this.container) return;

      if (!this.text || this.isEditing) {
        // Input prompt state
        this.container.innerHTML = `
          <div class="daily-focus-prompt-wrap">
            <span class="daily-focus-icon">${FOCUS_ICONS.target}</span>
            <input type="text" id="daily-focus-input" class="daily-focus-input" placeholder="What is your primary focus for today? (Press Enter)" value="${this.escapeHtml(this.text)}" maxlength="120" spellcheck="false" autocomplete="off" />
          </div>
        `;

        const input = document.getElementById('daily-focus-input');
        if (input) {
          if (this.isEditing) {
            input.focus();
            input.select();
          }
          input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              const val = input.value.trim();
              if (val) {
                this.text = val;
                this.completed = false;
                this.isEditing = false;
                this.save();
                this.render();
              }
            } else if (e.key === 'Escape' && this.isEditing) {
              this.isEditing = false;
              this.render();
            }
          });
        }
      } else {
        // Active goal state
        let streakBadge = '';
        if (this.streak > 0) {
          streakBadge = `
            <span class="daily-focus-streak-pill" title="${this.streak} day focus streak">
              ${FOCUS_ICONS.flame}
              <span>${this.streak}d streak</span>
            </span>
          `;
        }

        this.container.innerHTML = `
          <div class="daily-focus-card ${this.completed ? 'is-completed' : ''}">
            <label class="daily-focus-checkbox-label">
              <input type="checkbox" id="daily-focus-checkbox" ${this.completed ? 'checked' : ''} />
              <span class="custom-checkbox">
                ${FOCUS_ICONS.check}
              </span>
            </label>
            <div class="daily-focus-content">
              <span class="daily-focus-label">Today's Focus</span>
              <span class="daily-focus-text">${this.escapeHtml(this.text)}</span>
            </div>
            ${streakBadge}
            <div class="daily-focus-actions">
              <button id="daily-focus-edit-btn" class="daily-focus-btn" title="Edit focus">${FOCUS_ICONS.edit}</button>
              <button id="daily-focus-clear-btn" class="daily-focus-btn" title="Clear focus">${FOCUS_ICONS.trash}</button>
            </div>
          </div>
        `;

        const checkbox = document.getElementById('daily-focus-checkbox');
        if (checkbox) {
          checkbox.addEventListener('change', () => {
            this.toggleComplete();
          });
        }

        const editBtn = document.getElementById('daily-focus-edit-btn');
        if (editBtn) {
          editBtn.onclick = () => {
            this.isEditing = true;
            this.render();
          };
        }

        const clearBtn = document.getElementById('daily-focus-clear-btn');
        if (clearBtn) {
          clearBtn.onclick = () => {
            this.text = '';
            this.completed = false;
            this.save();
            this.render();
          };
        }
      }
    }

    toggleComplete() {
      this.completed = !this.completed;
      if (this.completed) {
        this.streak += 1;
        this.playCelebrationSound();
      } else {
        this.streak = Math.max(0, this.streak - 1);
      }
      this.save();
      this.render();
    }

    playCelebrationSound() {
      try {
        if (!this.audioCtx) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (!AudioContext) return;
          this.audioCtx = new AudioContext();
        }
        if (this.audioCtx.state === 'suspended') {
          this.audioCtx.resume();
        }
        const ctx = this.audioCtx;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
        osc.frequency.setValueAtTime(1046.50, now + 0.3); // C6

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

        osc.start(now);
        osc.stop(now + 0.6);
      } catch (e) {}
    }

    escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }
  }

  window.DailyFocusManager = new DailyFocusManager();
})();
