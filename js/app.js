/**
 * Custom Modal Alerts & Confirms (Rule 5: No browser alert/confirm)
 */
window.showCustomAlert = (title, message) => {
  const modal = document.getElementById('custom-dialog-modal');
  const backdrop = document.getElementById('modal-backdrop');
  if (!modal) return;
  const titleEl = document.getElementById('custom-dialog-title');
  const msgEl = document.getElementById('custom-dialog-message');
  const iconEl = document.getElementById('custom-dialog-icon');
  const cancelBtn = document.getElementById('custom-dialog-cancel');
  const confirmBtn = document.getElementById('custom-dialog-confirm');

  if (titleEl) titleEl.textContent = title || 'Notice';
  if (msgEl) msgEl.textContent = message || '';

  if (iconEl) {
    iconEl.className = 'custom-dialog-badge badge-info';
    iconEl.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  }

  if (cancelBtn) cancelBtn.style.display = 'none';
  if (confirmBtn) {
    confirmBtn.className = 'btn-dialog-primary';
    confirmBtn.textContent = 'OK';
    confirmBtn.onclick = () => {
      modal.classList.remove('open');
      backdrop?.classList.remove('active');
    };
  }
  const closeBtn = document.getElementById('custom-dialog-close');
  if (closeBtn) {
    closeBtn.onclick = () => {
      modal.classList.remove('open');
      backdrop?.classList.remove('active');
    };
  }
  backdrop?.classList.add('active');
  modal.classList.add('open');
};

window.showCustomConfirm = (title, message, onConfirm, isDanger = false) => {
  const modal = document.getElementById('custom-dialog-modal');
  const backdrop = document.getElementById('modal-backdrop');
  if (!modal) return;
  const titleEl = document.getElementById('custom-dialog-title');
  const msgEl = document.getElementById('custom-dialog-message');
  const iconEl = document.getElementById('custom-dialog-icon');
  const cancelBtn = document.getElementById('custom-dialog-cancel');
  const confirmBtn = document.getElementById('custom-dialog-confirm');

  if (titleEl) titleEl.textContent = title || 'Confirm';
  if (msgEl) msgEl.textContent = message || '';

  const destructive = isDanger || /reset|delete|remove|clear/i.test(title || '');
  if (iconEl) {
    if (destructive) {
      iconEl.className = 'custom-dialog-badge badge-danger';
      iconEl.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    } else {
      iconEl.className = 'custom-dialog-badge badge-info';
      iconEl.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }
  }

  if (cancelBtn) {
    cancelBtn.style.display = 'inline-flex';
    cancelBtn.onclick = () => {
      modal.classList.remove('open');
      backdrop?.classList.remove('active');
    };
  }
  if (confirmBtn) {
    confirmBtn.className = destructive ? 'btn-dialog-danger' : 'btn-dialog-primary';
    confirmBtn.textContent = destructive
      ? ((title || '').toLowerCase().includes('reset') ? 'Reset Everything' : ((title || '').toLowerCase().includes('delete') ? 'Delete' : 'Confirm'))
      : 'Confirm';
    confirmBtn.onclick = () => {
      modal.classList.remove('open');
      backdrop?.classList.remove('active');
      if (typeof onConfirm === 'function') onConfirm();
    };
  }
  const closeBtn = document.getElementById('custom-dialog-close');
  if (closeBtn) {
    closeBtn.onclick = () => {
      modal.classList.remove('open');
      backdrop?.classList.remove('active');
    };
  }
  backdrop?.classList.add('active');
  modal.classList.add('open');
};

window.showCustomPrompt = (title, message, defaultValue, onConfirm) => {
  const modal = document.getElementById('custom-dialog-modal');
  const backdrop = document.getElementById('modal-backdrop');
  if (!modal) return;
  const titleEl = document.getElementById('custom-dialog-title');
  const msgEl = document.getElementById('custom-dialog-message');
  const iconEl = document.getElementById('custom-dialog-icon');
  const cancelBtn = document.getElementById('custom-dialog-cancel');
  const confirmBtn = document.getElementById('custom-dialog-confirm');
  const closeBtn = document.getElementById('custom-dialog-close');

  if (titleEl) titleEl.textContent = title || 'Edit';

  if (iconEl) {
    iconEl.className = 'custom-dialog-badge badge-info';
    iconEl.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
  }

  const safeVal = (defaultValue || '').replace(/"/g, '&quot;');
  if (msgEl) {
    msgEl.innerHTML = `
      <p style="margin-bottom: 12px; color: var(--text-secondary);">${message || ''}</p>
      <input type="text" id="custom-dialog-input" class="settings-text-input" value="${safeVal}" style="width: 100%; border-radius: var(--radius-md);" />
    `;
  }

  const closeDialog = () => {
    modal.classList.remove('open');
    backdrop?.classList.remove('active');
  };

  if (closeBtn) closeBtn.onclick = closeDialog;

  if (cancelBtn) {
    cancelBtn.style.display = 'inline-flex';
    cancelBtn.className = 'btn-dialog-secondary';
    cancelBtn.onclick = closeDialog;
  }

  if (confirmBtn) {
    confirmBtn.className = 'btn-dialog-primary';
    confirmBtn.textContent = 'Save';
    confirmBtn.onclick = () => {
      const input = document.getElementById('custom-dialog-input');
      const val = input ? input.value : defaultValue;
      closeDialog();
      if (typeof onConfirm === 'function') onConfirm(val);
    };
  }

  backdrop?.classList.add('active');
  modal.classList.add('open');

  setTimeout(() => {
    const input = document.getElementById('custom-dialog-input');
    if (input) {
      input.focus();
      input.select();
      input.onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          confirmBtn?.click();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeDialog();
        }
      };
    }
  }, 50);
};

/**
 * Main Application Coordinator
 */
class MainApp {
  constructor() {
    this.greetingEl = document.getElementById('greeting-text');
    this.nameSpanEl = document.getElementById('user-name-display');
    this.searchInput = document.getElementById('search-input');
    this.searchForm = document.getElementById('search-form');
    this.voiceSearchBtn = document.getElementById('voice-search-btn');

    // Modals & Panels
    this.settingsDrawer = document.getElementById('settings-drawer');
    this.addShortcutModal = document.getElementById('add-shortcut-modal');
    this.cityModal = document.getElementById('city-modal');
    this.modalBackdrop = document.getElementById('modal-backdrop');

    this.activeWidgetPane = 'pulse';
    this.searchEngineDropdown = null;

    // Export instance to global scope
    window.MainApp = this;
  }

  async safeInit(name, fn) {
    try {
      await fn();
    } catch (err) {
      console.error(`[NewTab] Module "${name}" failed to initialize:`, err);
    }
  }

  async init() {
    // Global daily-life error resilience
    window.addEventListener('error', (event) => {
      console.warn('[NewTab] Caught runtime error:', event.message || event.error);
    });
    window.addEventListener('unhandledrejection', (event) => {
      console.warn('[NewTab] Caught unhandled promise rejection:', event.reason);
      event.preventDefault();
    });

    // 1. Storage & Settings + Unified Notification Center
    await this.safeInit('SettingsManager', () => window.SettingsManager?.init());
    await this.safeInit('Notify', () => window.Notify?.init());

    // 2. Animated 5-style Clock
    await this.safeInit('ClockWidget', () => window.ClockWidget?.init());

    // 3. Productivity modules (isolated so one failure never blocks others)
    await this.safeInit('WeatherWidget', () => window.WeatherWidget?.init());
    await this.safeInit('QuoteManager', () => window.QuoteManager?.init());
    await this.safeInit('ShortcutManager', () => window.ShortcutManager?.init());
    await this.safeInit('TodoManager', () => window.TodoManager?.init());
    await this.safeInit('FocusTimer', () => window.FocusTimer?.init());
    await this.safeInit('QuickNotes', () => window.QuickNotes?.init());
    await this.safeInit('DailyFocusManager', () => window.DailyFocusManager?.init());
    await this.safeInit('OmniController', () => window.OmniController?.init());
    await this.safeInit('ZenManager', () => window.ZenManager?.init());
    await this.safeInit('LocalFriendEngine', () => window.LocalFriendEngine?.init());
    await this.safeInit('CommandPalette', () => window.CommandPalette?.init());

    this.initGreeting();
    this.initSearchEngineDropdown();
    this.initSearch();
    this.initSoundscapesUI();
    this.initCityPicker();
    this.initAddShortcutModal();
    this.initWidgetDeck();
    this.initDrawerTriggers();
    this.initKeyboardShortcuts();

    // Fade in page smoothly
    document.body.classList.add('app-loaded');
  }

  initGreeting() {
    this.updateGreeting();

    if (this.nameSpanEl) {
      this.nameSpanEl.addEventListener('click', () => {
        const currentName = window.SettingsManager?.settings?.userName || 'Friend';
        if (window.LocalFriendEngine && typeof window.LocalFriendEngine.openCustomPromptModal === 'function') {
          window.LocalFriendEngine.openCustomPromptModal(
            'Personal Greeting Name',
            'Enter your name to personalize your dashboard and local presence:',
            currentName,
            (newName) => {
              if (newName && newName.trim() !== '') {
                window.SettingsManager.settings.userName = newName.trim();
                window.SettingsManager.save();
                this.updateGreeting();
                const settingInput = document.getElementById('setting-name-input');
                if (settingInput) settingInput.value = newName.trim();
                if (window.LocalFriendEngine) {
                  window.LocalFriendEngine.myName = newName.trim();
                  window.LocalFriendEngine.saveConfig();
                  window.LocalFriendEngine.render();
                }
              }
            }
          );
        }
      });
    }
  }

  updateGreeting() {
    const hour = new Date().getHours();
    let salutation = 'Good day';
    if (hour >= 5 && hour < 12) salutation = 'Good morning';
    else if (hour >= 12 && hour < 17) salutation = 'Good afternoon';
    else if (hour >= 17 && hour < 22) salutation = 'Good evening';
    else salutation = 'Good night';

    const userName = window.SettingsManager?.settings?.userName || 'Friend';
    if (this.greetingEl) this.greetingEl.textContent = `${salutation}, `;
    if (this.nameSpanEl) this.nameSpanEl.textContent = userName;
  }

  initSearchEngineDropdown() {
    const container = document.getElementById('search-engine-custom-container');
    if (!container || !window.CustomDropdown) return;

    const engineItems = [
      { value: 'google', label: 'Google' },
      { value: 'duckduckgo', label: 'DuckDuckGo' },
      { value: 'bing', label: 'Bing' },
      { value: 'brave', label: 'Brave' },
      { value: 'perplexity', label: 'Perplexity' },
      { value: 'youtube', label: 'YouTube' },
      { value: 'github', label: 'GitHub' },
      { value: 'reddit', label: 'Reddit' }
    ];

    this.searchEngineDropdown = new window.CustomDropdown({
      container: container,
      items: engineItems,
      value: window.SettingsManager.settings.searchEngine || 'google',
      onChange: async (val) => {
        window.SettingsManager.settings.searchEngine = val;
        await window.SettingsManager.save();
        if (window.SettingsManager.dropdowns?.searchEngine) {
          window.SettingsManager.dropdowns.searchEngine.setValue(val);
        }
      }
    });
  }

  updateSearchEngine(val) {
    if (this.searchEngineDropdown) {
      this.searchEngineDropdown.setValue(val);
    }
  }

  initSearch() {
    if (this.searchForm) {
      this.searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = this.searchInput.value.trim();
        if (!query) return;

        // Check if query is directly a URL
        if (/^(https?:\/\/|www\.)[^\s/$.?#].[^\s]*$/i.test(query) || /^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,5}(:[0-9]{1,5})?(\/.*)?$/i.test(query)) {
          let target = query;
          if (!target.startsWith('http://') && !target.startsWith('https://')) {
            target = 'https://' + target;
          }
          window.location.href = target;
          return;
        }

        const engineKey = window.SettingsManager?.settings?.searchEngine || 'google';
        const engine = window.SEARCH_ENGINES[engineKey] || window.SEARCH_ENGINES.google;
        window.location.href = `${engine.url}${encodeURIComponent(query)}`;
      });
    }

    // Voice Search with proper microphone permission handling
    if (this.voiceSearchBtn) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        let recognition = null;
        let isListening = false;
        const originalPlaceholder = this.searchInput ? this.searchInput.placeholder : 'Search web or type math/unit/URL...';

        const stopListening = () => {
          isListening = false;
          this.voiceSearchBtn.classList.remove('listening');
          if (this.searchInput) this.searchInput.placeholder = originalPlaceholder;
          if (recognition) {
            try { recognition.stop(); } catch (e) {}
          }
        };

        this.voiceSearchBtn.addEventListener('click', async () => {
          if (isListening) {
            stopListening();
            return;
          }

          // Request microphone access
          if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
              const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
              stream.getTracks().forEach(track => track.stop());
            } catch (err) {
              console.warn('Microphone permission error:', err);
              window.showCustomAlert('Microphone Access', 'Microphone permission is required for voice search. Please enable microphone access in your browser settings.');
              return;
            }
          }

          try {
            recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = navigator.language || 'en-US';

            recognition.onstart = () => {
              isListening = true;
              this.voiceSearchBtn.classList.add('listening');
              if (this.searchInput) {
                this.searchInput.placeholder = 'Listening... Speak now';
                this.searchInput.focus();
              }
            };

            recognition.onresult = (event) => {
              const transcript = event.results[0][0].transcript;
              if (this.searchInput) {
                this.searchInput.value = transcript;
                this.searchForm.requestSubmit();
              }
              stopListening();
            };

            recognition.onerror = (e) => {
              console.warn('Speech recognition error:', e.error);
              stopListening();
              if (e.error === 'not-allowed') {
                window.showCustomAlert('Microphone Blocked', 'Microphone access was blocked. Please enable it in browser settings.');
              }
            };

            recognition.onend = () => {
              stopListening();
            };

            recognition.start();
          } catch (e) {
            console.warn('SpeechRecognition start failed:', e);
            stopListening();
          }
        });
      } else {
        this.voiceSearchBtn.style.display = 'none';
      }
    }
  }

  /**
   * Structured Widget Deck Navigation & Panes Switching
   */
  initWidgetDeck() {
    const tabBtns = document.querySelectorAll('.widget-tab-btn');
    const toggleCollapseBtn = document.getElementById('btn-toggle-widget-deck');
    const expandBtn = document.getElementById('btn-expand-widget-deck');
    const rightAside = document.querySelector('.dashboard-right');
    const viewport = document.getElementById('app-viewport');

    const updateCollapsedUI = (isCollapsed) => {
      rightAside?.classList.toggle('deck-collapsed', isCollapsed);
      viewport?.classList.toggle('deck-collapsed', isCollapsed);
      if (expandBtn) expandBtn.style.display = isCollapsed ? 'inline-flex' : 'none';
    };

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetWidget = btn.dataset.widget;
        this.switchWidgetPane(targetWidget);
      });
    });

    // Collapse toggle button in right header
    if (toggleCollapseBtn) {
      toggleCollapseBtn.addEventListener('click', () => {
        const isCollapsed = !rightAside?.classList.contains('deck-collapsed');
        updateCollapsedUI(isCollapsed);
        try { localStorage.setItem('aura_deck_collapsed', isCollapsed ? 'true' : 'false'); } catch (e) {}
      });
    }

    // Expand button in left header
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        updateCollapsedUI(false);
        try { localStorage.setItem('aura_deck_collapsed', 'false'); } catch (e) {}
      });
    }

    // Restore collapsed state
    try {
      const savedCollapsed = localStorage.getItem('aura_deck_collapsed') === 'true';
      if (savedCollapsed) {
        updateCollapsedUI(true);
      }
    } catch (e) {}

    // Restore active widget pane
    try {
      const savedTab = localStorage.getItem('aura_active_widget');
      if (savedTab && document.getElementById(`widget-pane-${savedTab}`)) {
        this.switchWidgetPane(savedTab, false);
      }
    } catch (e) {}
  }

  switchWidgetPane(paneName, saveToStorage = true) {
    const targetPane = document.getElementById(`widget-pane-${paneName}`);
    if (!targetPane) return;

    this.activeWidgetPane = paneName;

    // Expand deck if collapsed
    const rightAside = document.querySelector('.dashboard-right');
    const viewport = document.getElementById('app-viewport');
    const expandBtn = document.getElementById('btn-expand-widget-deck');
    if (rightAside?.classList.contains('deck-collapsed')) {
      rightAside.classList.remove('deck-collapsed');
      viewport?.classList.remove('deck-collapsed');
      if (expandBtn) expandBtn.style.display = 'none';
      try { localStorage.setItem('aura_deck_collapsed', 'false'); } catch (e) {}
    }

    // Update tab buttons
    document.querySelectorAll('.widget-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.widget === paneName);
    });

    // Update panes
    document.querySelectorAll('.widget-pane').forEach(pane => {
      pane.classList.toggle('active', pane.id === `widget-pane-${paneName}`);
    });

    // Trigger renders for active pane
    if (paneName === 'pulse' && window.LocalFriendEngine?.render) {
      window.LocalFriendEngine.render();
    } else if (paneName === 'notes' && window.QuickNotes) {
      if (typeof window.QuickNotes.render === 'function') {
        window.QuickNotes.render();
      } else {
        window.QuickNotes.renderTabs?.();
        window.QuickNotes.loadActiveNote?.();
      }
    } else if (paneName === 'todos' && window.TodoManager?.render) {
      window.TodoManager.render();
    }

    if (saveToStorage) {
      try { localStorage.setItem('aura_active_widget', paneName); } catch (e) {}
    }
  }

  initSoundscapesUI() {
    const soundBtns = document.querySelectorAll('.sound-chip');
    const playPauseBtn = document.getElementById('sound-play-toggle');
    const volSlider = document.getElementById('sound-volume-slider');

    soundBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const soundType = btn.dataset.sound;
        soundBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        switch (soundType) {
          case 'rain': window.SoundscapeEngine.playRain(); break;
          case 'waves': window.SoundscapeEngine.playWaves(); break;
          case 'campfire': window.SoundscapeEngine.playCampfire(); break;
          case 'noise': window.SoundscapeEngine.playBrownNoise(); break;
        }
        if (playPauseBtn) playPauseBtn.textContent = 'Pause Sound';
      });
    });

    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => {
        if (window.SoundscapeEngine.isPlaying) {
          window.SoundscapeEngine.stop();
          soundBtns.forEach(b => b.classList.remove('active'));
          playPauseBtn.textContent = 'Play';
        } else {
          window.SoundscapeEngine.playRain();
          soundBtns[0]?.classList.add('active');
          playPauseBtn.textContent = 'Pause Sound';
        }
      });
    }

    if (volSlider) {
      volSlider.addEventListener('input', (e) => {
        window.SoundscapeEngine.setVolume(parseFloat(e.target.value));
      });
    }
  }

  initDrawerTriggers() {
    // Backdrop click closes full-window modals
    if (this.modalBackdrop) {
      this.modalBackdrop.addEventListener('click', () => this.closeAllModals());
    }

    // Universal close trigger delegator for all modals and drawers
    document.addEventListener('click', (e) => {
      const closeTrigger = e.target.closest('.btn-close, [data-modal-close], #custom-dialog-close, #settings-close-btn, #add-shortcut-close, #city-modal-close, #add-shortcut-cancel, #image-lightbox-close');
      if (closeTrigger) {
        const modal = closeTrigger.closest('.modal-window, .preferences-window, .custom-dialog-window, [role="dialog"], [role="alertdialog"]');
        if (modal) {
          this.closeModal(modal);
        }
      }
    });

    // Command Palette Trigger
    document.getElementById('palette-trigger-btn')?.addEventListener('click', () => {
      window.CommandPalette?.open();
    });

    // Settings Modal
    document.getElementById('settings-toggle-btn')?.addEventListener('click', () => this.toggleModal(this.settingsDrawer));
    document.getElementById('settings-close-btn')?.addEventListener('click', () => this.closeModal(this.settingsDrawer));
  }

  toggleModal(modalEl, useBackdrop = true) {
    if (!modalEl) return;
    if (modalEl.classList.contains('open')) {
      this.closeModal(modalEl);
    } else {
      this.openModal(modalEl, useBackdrop);
    }
  }

  openModal(modalEl, useBackdrop = true) {
    if (!modalEl) return;
    modalEl.classList.add('open');
    if (useBackdrop && this.modalBackdrop) {
      this.modalBackdrop.classList.add('active');
    }
  }

  closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove('open');
    const openModals = document.querySelectorAll('.modal-window.open');
    if (openModals.length === 0 && this.modalBackdrop) {
      this.modalBackdrop.classList.remove('active');
    }
  }

  closeAllModals() {
    document.querySelectorAll('.modal-window.open').forEach(el => {
      el.classList.remove('open');
    });
    if (this.modalBackdrop) {
      this.modalBackdrop.classList.remove('active');
    }
  }

  initAddShortcutModal() {
    const modal = this.addShortcutModal;
    const form = document.getElementById('add-shortcut-form');
    const closeBtn = document.getElementById('add-shortcut-close');
    const cancelBtn = document.getElementById('add-shortcut-cancel');
    const titleInput = document.getElementById('shortcut-title-input');
    const urlInput = document.getElementById('shortcut-url-input');

    closeBtn?.addEventListener('click', () => this.closeModal(modal));
    cancelBtn?.addEventListener('click', () => this.closeModal(modal));

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = titleInput.value.trim();
      const url = urlInput.value.trim();
      if (url) {
        await window.ShortcutManager.addShortcut(title, url);
        titleInput.value = '';
        urlInput.value = '';
        this.closeModal(modal);
      }
    });
  }

  openAddShortcutModal() {
    this.openModal(this.addShortcutModal);
    setTimeout(() => {
      document.getElementById('shortcut-title-input')?.focus();
    }, 150);
  }

  initCityPicker() {
    const modal = this.cityModal;
    const searchInput = document.getElementById('city-search-input');
    const resultsContainer = document.getElementById('city-search-results');
    const closeBtn = document.getElementById('city-modal-close');
    const autoDetectBtn = document.getElementById('city-auto-detect-btn');
    let debounce;

    closeBtn?.addEventListener('click', () => this.closeModal(modal));

    autoDetectBtn?.addEventListener('click', async () => {
      await window.StorageService.remove('customLocation');
      window.WeatherWidget.detectLocation();
      this.closeModal(modal);
    });

    searchInput?.addEventListener('input', () => {
      clearTimeout(debounce);
      const query = searchInput.value.trim();
      if (query.length < 2) {
        if (resultsContainer) resultsContainer.innerHTML = '';
        return;
      }

      debounce = setTimeout(async () => {
        if (resultsContainer) resultsContainer.innerHTML = '<div class="city-loading">Searching...</div>';
        const results = await window.WeatherWidget.searchCity(query);
        if (!results || results.length === 0) {
          if (resultsContainer) resultsContainer.innerHTML = '<div class="city-no-results">No cities found</div>';
          return;
        }

        resultsContainer.innerHTML = '';
        results.forEach(city => {
          const item = document.createElement('div');
          item.className = 'city-result-item';
          const country = city.country ? `, ${city.country}` : '';
          const admin = city.admin1 ? ` (${city.admin1})` : '';
          item.textContent = `${city.name}${admin}${country}`;

          item.addEventListener('click', async () => {
            const loc = { lat: city.latitude, lon: city.longitude, name: city.name };
            await window.StorageService.set({ customLocation: loc });
            window.WeatherWidget.fetchWeather(loc.lat, loc.lon, loc.name);
            this.closeModal(modal);
          });

          resultsContainer.appendChild(item);
        });
      }, 350);
    });
  }

  openCityPicker() {
    this.openModal(this.cityModal);
    setTimeout(() => {
      document.getElementById('city-search-input')?.focus();
    }, 150);
  }

  initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isInput = activeTag === 'input' || activeTag === 'textarea';

      // Press 'T' to open Tasks in the right deck when not typing
      if ((e.key === 't' || e.key === 'T') && !isInput && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        this.switchWidgetPane('todos');
        setTimeout(() => document.getElementById('todo-input')?.focus(), 50);
      }

      // Press 'N' to open Notes in the right deck when not typing
      if ((e.key === 'n' || e.key === 'N') && !isInput && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        this.switchWidgetPane('notes');
        setTimeout(() => document.getElementById('notes-textarea')?.focus(), 50);
      }

      // Press '/' to focus search omnibar
      if (e.key === '/' && !isInput) {
        e.preventDefault();
        this.searchInput?.focus();
        this.searchInput?.select();
      }

      // Escape to close open modal / blur search
      if (e.key === 'Escape') {
        if (document.querySelectorAll('.modal-window.open').length > 0) {
          this.closeAllModals();
        } else if (isInput) {
          document.activeElement.blur();
        }
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.AuraApp = new MainApp();
  window.AuraApp.init();
});
