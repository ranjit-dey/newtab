/**
 * Command Palette - Spotlight & Raycast Style Action Hub (Cmd + K / Ctrl + K)
 * Keyboard-first navigation and power-user execution for the new tab dashboard.
 * Strict compliance with Rules: Crisp SVGs only (zero emojis), little rounded corners.
 */

(function () {
  'use strict';

  // Crisp SVG Icons (Rule 1: No emojis)
  const PALETTE_ICONS = {
    timer: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    sound: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`,
    notes: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
    tasks: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="8 12 11 15 16 9"></polyline></svg>`,
    localFriend: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
    zen: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle><path d="M12 3v18"></path><path d="M12 12a9 9 0 0 1 9-9"></path></svg>`,
    settings: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
    bookmark: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`,
    search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    arrowRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`
  };

  class CommandPalette {
    constructor() {
      this.modal = null;
      this.input = null;
      this.resultsContainer = null;
      this.isOpen = false;
      this.selectedIndex = 0;
      this.filteredItems = [];

      this.staticActions = [
        // Pomodoro Timer
        { id: 'timer_25', title: 'Start 25m Focus Block', subtitle: 'Pomodoro timer deep work session', icon: PALETTE_ICONS.timer, category: 'Focus Timer', action: () => { (window.MainApp || window.AuraApp)?.switchWidgetPane('timer'); window.FocusTimer?.setCustomSeconds(25 * 60); window.FocusTimer?.start(); } },
        { id: 'timer_50', title: 'Start 50m Deep Work Block', subtitle: 'Extended uninterrupted focus', icon: PALETTE_ICONS.timer, category: 'Focus Timer', action: () => { (window.MainApp || window.AuraApp)?.switchWidgetPane('timer'); window.FocusTimer?.setCustomSeconds(50 * 60); window.FocusTimer?.start(); } },
        { id: 'timer_short_break', title: 'Start 5m Short Break', subtitle: 'Relax and hydrate', icon: PALETTE_ICONS.timer, category: 'Focus Timer', action: () => { (window.MainApp || window.AuraApp)?.switchWidgetPane('timer'); window.FocusTimer?.switchMode('short'); window.FocusTimer?.start(); } },
        { id: 'timer_reset', title: 'Reset Timer', subtitle: 'Stop active countdown', icon: PALETTE_ICONS.timer, category: 'Focus Timer', action: () => { window.FocusTimer?.reset(); } },
        { id: 'timer_open', title: 'Open Focus Timer', subtitle: 'Customize durations & slider', icon: PALETTE_ICONS.timer, category: 'Focus Timer', action: () => { (window.MainApp || window.AuraApp)?.switchWidgetPane('timer'); } },

        // Soundscapes
        { id: 'sound_rain', title: 'Play Gentle Rain', subtitle: 'Ambient soundscape for focus', icon: PALETTE_ICONS.sound, category: 'Soundscapes', action: () => { window.SoundscapeEngine?.playRain(); (window.MainApp || window.AuraApp)?.switchWidgetPane('sounds'); } },
        { id: 'sound_waves', title: 'Play Ocean Waves', subtitle: 'Calming shore rhythms', icon: PALETTE_ICONS.sound, category: 'Soundscapes', action: () => { window.SoundscapeEngine?.playWaves(); (window.MainApp || window.AuraApp)?.switchWidgetPane('sounds'); } },
        { id: 'sound_fire', title: 'Play Campfire Crackle', subtitle: 'Cozy hearth soundscape', icon: PALETTE_ICONS.sound, category: 'Soundscapes', action: () => { window.SoundscapeEngine?.playCampfire(); (window.MainApp || window.AuraApp)?.switchWidgetPane('sounds'); } },
        { id: 'sound_noise', title: 'Play Focus Noise', subtitle: 'Blocks out background chatter', icon: PALETTE_ICONS.sound, category: 'Soundscapes', action: () => { window.SoundscapeEngine?.playBrownNoise(); (window.MainApp || window.AuraApp)?.switchWidgetPane('sounds'); } },
        { id: 'sound_stop', title: 'Stop All Ambient Sounds', subtitle: 'Mute background audio', icon: PALETTE_ICONS.sound, category: 'Soundscapes', action: () => { window.SoundscapeEngine?.stop(); } },

        // Scratchpad & Notes
        { id: 'notes_open', title: 'Open Scratchpad Notes', subtitle: 'Multi-note workspace (Hotkey: N)', icon: PALETTE_ICONS.notes, category: 'Notes', action: () => { (window.MainApp || window.AuraApp)?.switchWidgetPane('notes'); } },
        { id: 'notes_new', title: 'Create New Note', subtitle: 'Add a fresh untitled note page', icon: PALETTE_ICONS.notes, category: 'Notes', action: () => { (window.MainApp || window.AuraApp)?.switchWidgetPane('notes'); window.QuickNotes?.createNote(); } },

        // Tasks / Todos
        { id: 'todos_open', title: 'Open Tasks & Habits', subtitle: 'Review active checklist (Hotkey: T)', icon: PALETTE_ICONS.tasks, category: 'Tasks', action: () => { (window.MainApp || window.AuraApp)?.switchWidgetPane('todos'); } },

        // Pulse Mesh
        { id: 'local_open', title: 'Open Pulse Network Hub', subtitle: 'Same-WiFi peer presence & direct chat', icon: PALETTE_ICONS.localFriend, category: 'Pulse', action: () => { window.LocalFriendEngine?.openDrawer('peers'); } },
        { id: 'local_chat', title: 'Pulse: Open Room Chat', subtitle: 'Group chat with all local peers', icon: PALETTE_ICONS.localFriend, category: 'Pulse', action: () => { window.LocalFriendEngine?.switchToRoomChat(); window.LocalFriendEngine?.openDrawer('chat'); } },

        // Notifications & Wellness
        { id: 'notifications_open', title: 'Open Notification Center', subtitle: 'View recent alerts and pings', icon: PALETTE_ICONS.zen, category: 'Notifications & Wellness', action: () => { window.Notify?.openPopover(); } },
        { id: 'notifications_dnd', title: 'Toggle Do Not Disturb', subtitle: 'Mute or unmute live toast popups', icon: PALETTE_ICONS.zen, category: 'Notifications & Wellness', action: () => { window.Notify?.toggleDnd(); } },
        { id: 'eye_care_break', title: 'Trigger 20-20-20 Eye Break Reminder', subtitle: 'Rest your eyes for 20 seconds', icon: PALETTE_ICONS.zen, category: 'Notifications & Wellness', action: () => { window.ZenManager?.triggerEyeCareAlert(); } },

        // Settings & Customization
        { id: 'settings_open', title: 'Open Preferences & Control Center', subtitle: 'Wallpapers, clock typography, and backups', icon: PALETTE_ICONS.settings, category: 'System', action: () => { window.SettingsManager?.openTab('general'); } },
        { id: 'settings_wallpapers', title: 'Change Wallpaper', subtitle: 'Browse curated 4K wallpapers', icon: PALETTE_ICONS.settings, category: 'System', action: () => { window.SettingsManager?.openTab('appearance'); } },
        { id: 'settings_clock', title: 'Change Clock Typography Style', subtitle: 'Minimal, Capsule, Monospace, Serif, Bento', icon: PALETTE_ICONS.settings, category: 'System', action: () => { window.SettingsManager?.openTab('clock'); } },
        { id: 'settings_backup', title: 'Export Backup JSON', subtitle: 'Save all shortcuts & settings to disk', icon: PALETTE_ICONS.settings, category: 'System', action: () => { window.SettingsManager?.exportBackup(); } }
      ];
    }

    init() {
      this.modal = document.getElementById('command-palette-modal');
      this.input = document.getElementById('palette-input');
      this.resultsContainer = document.getElementById('palette-results');

      if (!this.modal || !this.input || !this.resultsContainer) return;

      this.bindEvents();
    }

    bindEvents() {
      // Global shortcut: Cmd + K or Ctrl + K
      document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          this.toggle();
        } else if (e.key === 'Escape' && this.isOpen) {
          e.preventDefault();
          this.close();
        }
      });

      // Close on backdrop click
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) {
          this.close();
        }
      });

      const closeBtn = document.getElementById('palette-close-btn');
      if (closeBtn) closeBtn.onclick = () => this.close();

      // Input typing & keyboard navigation
      this.input.addEventListener('input', () => {
        this.filterResults(this.input.value.trim());
      });

      this.input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.navigate(1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.navigate(-1);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.executeActive();
        }
      });
    }

    open() {
      this.isOpen = true;
      this.selectedIndex = 0;
      this.modal.classList.add('open');
      document.getElementById('modal-backdrop')?.classList.add('active');

      if (this.input) {
        this.input.value = '';
        setTimeout(() => this.input.focus(), 40);
      }

      this.filterResults('');
    }

    close() {
      this.isOpen = false;
      this.modal.classList.remove('open');
      document.getElementById('modal-backdrop')?.classList.remove('active');
    }

    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }

    getAllItems() {
      const items = [...this.staticActions];

      // Dynamically add bookmarks / shortcuts from ShortcutManager
      if (window.ShortcutManager && Array.isArray(window.ShortcutManager.shortcuts)) {
        window.ShortcutManager.shortcuts.forEach(sc => {
          items.push({
            id: 'sc_' + sc.id,
            title: `Open ${sc.title}`,
            subtitle: sc.url,
            icon: PALETTE_ICONS.bookmark,
            category: 'Bookmarks & Shortcuts',
            action: () => {
              let url = sc.url;
              if (!url.startsWith('http://') && !url.startsWith('https://')) {
                url = 'https://' + url;
              }
              window.open(url, '_blank');
            }
          });
        });
      }

      return items;
    }

    filterResults(query) {
      const allItems = this.getAllItems();
      const q = query.toLowerCase();

      if (!q) {
        this.filteredItems = allItems;
      } else {
        this.filteredItems = allItems.filter(item => {
          return item.title.toLowerCase().includes(q) ||
                 (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
                 item.category.toLowerCase().includes(q);
        });

        // Add dynamic Web Search option if user typed something
        if (this.filteredItems.length === 0 || q.length > 1) {
          this.filteredItems.push({
            id: 'web_search_dynamic',
            title: `Search web for "${query}"`,
            subtitle: 'Query via your default search engine',
            icon: PALETTE_ICONS.search,
            category: 'Web Search',
            action: () => {
              const engineKey = window.SettingsManager?.settings?.searchEngine || 'google';
              const engine = window.SEARCH_ENGINES[engineKey] || window.SEARCH_ENGINES.google;
              window.location.href = `${engine.url}${encodeURIComponent(query)}`;
            }
          });
        }
      }

      this.selectedIndex = 0;
      this.renderResults();
    }

    navigate(direction) {
      if (this.filteredItems.length === 0) return;
      this.selectedIndex = (this.selectedIndex + direction + this.filteredItems.length) % this.filteredItems.length;
      this.updateSelectionHighlight();
    }

    updateSelectionHighlight() {
      const itemEls = this.resultsContainer.querySelectorAll('.palette-item');
      itemEls.forEach((el, index) => {
        const isSelected = index === this.selectedIndex;
        el.classList.toggle('selected', isSelected);
        if (isSelected) {
          el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      });
    }

    executeActive() {
      const active = this.filteredItems[this.selectedIndex];
      if (active && typeof active.action === 'function') {
        this.close();
        active.action();
      }
    }

    renderResults() {
      if (!this.resultsContainer) return;

      if (this.filteredItems.length === 0) {
        this.resultsContainer.innerHTML = `
          <div class="palette-empty-state">
            <p>No matching commands found. Type a web search query or press Esc to close.</p>
          </div>
        `;
        return;
      }

      // Group items by category
      let currentCategory = '';
      let html = '';

      this.filteredItems.forEach((item, index) => {
        if (item.category !== currentCategory) {
          currentCategory = item.category;
          html += `<div class="palette-category-header">${this.escapeHtml(currentCategory)}</div>`;
        }

        const isSelected = index === this.selectedIndex;
        html += `
          <div class="palette-item ${isSelected ? 'selected' : ''}" data-index="${index}">
            <div class="palette-item-left">
              <span class="palette-item-icon">${item.icon}</span>
              <div class="palette-item-text">
                <span class="palette-item-title">${this.escapeHtml(item.title)}</span>
                ${item.subtitle ? `<span class="palette-item-sub">${this.escapeHtml(item.subtitle)}</span>` : ''}
              </div>
            </div>
            <span class="palette-item-badge">${PALETTE_ICONS.arrowRight}</span>
          </div>
        `;
      });

      this.resultsContainer.innerHTML = html;

      // Click handling
      this.resultsContainer.querySelectorAll('.palette-item').forEach(el => {
        el.addEventListener('click', () => {
          const idx = parseInt(el.dataset.index, 10);
          this.selectedIndex = idx;
          this.executeActive();
        });
      });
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

  window.CommandPalette = new CommandPalette();
})();
