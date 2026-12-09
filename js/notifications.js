/**
 * Unified Notification & Toast Center
 * Provides Lumilist-inspired frosted glass toasts, notification history,
 * Do Not Disturb (DND) toggle, and safe OS notification bridging.
 * Strictly SVG icons (zero emojis).
 */
(function () {
  'use strict';

  const NOTIFY_ICONS = {
    bell: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
    bellOff: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13.73 21a2 2 0 0 1-3.46 0"></path><path d="M18.63 13A17.89 17.89 0 0 1 18 8"></path><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"></path><path d="M18 8a6 6 0 0 0-9.33-5"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`,
    check: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    info: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
    warning: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    close: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
  };

  class NotificationManager {
    constructor() {
      this.history = [];
      this.unreadCount = 0;
      this.dnd = false;
      this.isOpen = false;
      this.maxToasts = 4;
      this.maxHistory = 30;

      this.toastContainer = null;
      this.triggerBtn = null;
      this.badgeEl = null;
      this.popoverEl = null;
      this.listEl = null;
      this.dndBtn = null;
      this.clearBtn = null;
    }

    async init() {
      const saved = await window.StorageService.get(['notifications_dnd', 'notifications_history']);
      this.dnd = !!saved.notifications_dnd;
      if (Array.isArray(saved.notifications_history)) {
        this.history = saved.notifications_history.slice(0, this.maxHistory);
        this.unreadCount = this.history.filter(n => !n.read).length;
      }

      this.ensureContainers();
      this.bindEvents();
      this.updateBadge();
      this.updateDndUI();
      this.renderHistory();
    }

    ensureContainers() {
      this.toastContainer = document.getElementById('notification-toast-container');
      if (!this.toastContainer) {
        this.toastContainer = document.createElement('div');
        this.toastContainer.id = 'notification-toast-container';
        this.toastContainer.className = 'toast-container';
        document.body.appendChild(this.toastContainer);
      }

      this.triggerBtn = document.getElementById('notifications-toggle-btn');
      this.badgeEl = document.getElementById('notifications-unread-badge');
      this.popoverEl = document.getElementById('notifications-popover');
      this.listEl = document.getElementById('notifications-history-list');
      this.dndBtn = document.getElementById('notifications-dnd-btn');
      this.clearBtn = document.getElementById('notifications-clear-btn');
    }

    bindEvents() {
      if (this.triggerBtn) {
        this.triggerBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.togglePopover();
        });
      }

      if (this.dndBtn) {
        this.dndBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleDnd();
        });
      }

      if (this.clearBtn) {
        this.clearBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.clearHistory();
        });
      }

      document.addEventListener('click', (e) => {
        if (this.isOpen && this.popoverEl && !this.popoverEl.contains(e.target) && !this.triggerBtn?.contains(e.target)) {
          this.closePopover();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen) {
          this.closePopover();
        }
      });
    }

    togglePopover() {
      if (this.isOpen) this.closePopover();
      else this.openPopover();
    }

    openPopover() {
      if (!this.popoverEl) return;
      this.isOpen = true;
      this.popoverEl.classList.add('open');
      this.triggerBtn?.classList.add('active');
      this.markAllRead();
      this.renderHistory();
    }

    closePopover() {
      if (!this.popoverEl) return;
      this.isOpen = false;
      this.popoverEl.classList.remove('open');
      this.triggerBtn?.classList.remove('active');
    }

    async toggleDnd() {
      this.dnd = !this.dnd;
      this.updateDndUI();
      await window.StorageService.set({ notifications_dnd: this.dnd });
      this.show({
        title: this.dnd ? 'Do Not Disturb Enabled' : 'Notifications Active',
        message: this.dnd ? 'Incoming toast popups are muted. Alerts will still be logged here.' : 'You will receive live toast notifications.',
        type: 'info',
        bypassDnd: true,
        recordHistory: false,
        duration: 3200
      });
    }

    updateDndUI() {
      if (this.dndBtn) {
        this.dndBtn.classList.toggle('active', this.dnd);
        this.dndBtn.title = this.dnd ? 'Do Not Disturb is ON (Click to disable)' : 'Enable Do Not Disturb';
        this.dndBtn.innerHTML = `${this.dnd ? NOTIFY_ICONS.bellOff : NOTIFY_ICONS.bell}<span>${this.dnd ? 'Muted' : 'DND'}</span>`;
      }
      if (this.triggerBtn) {
        this.triggerBtn.classList.toggle('dnd-active', this.dnd);
      }
    }

    async markAllRead() {
      let changed = false;
      this.history.forEach(item => {
        if (!item.read) {
          item.read = true;
          changed = true;
        }
      });
      this.unreadCount = 0;
      this.updateBadge();
      if (changed) {
        await window.StorageService.set({ notifications_history: this.history });
      }
    }

    async clearHistory() {
      this.history = [];
      this.unreadCount = 0;
      this.updateBadge();
      this.renderHistory();
      await window.StorageService.set({ notifications_history: [] });
    }

    updateBadge() {
      if (!this.badgeEl) return;
      if (this.unreadCount > 0) {
        this.badgeEl.textContent = this.unreadCount > 9 ? '9+' : String(this.unreadCount);
        this.badgeEl.style.display = 'inline-flex';
      } else {
        this.badgeEl.style.display = 'none';
      }
    }

    /**
     * Show a toast notification and optionally log it to the Notification Center.
     * @param {Object} opts
     */
    show(opts = {}) {
      const {
        title = 'Notification',
        message = '',
        type = 'info', // 'info', 'success', 'warning', 'pulse'
        icon = null,
        senderName = null,
        senderColor = null,
        actionLabel = null,
        onAction = null,
        duration = 5500,
        recordHistory = true,
        bypassDnd = false,
        osNotify = false
      } = opts;

      if (recordHistory) {
        const entry = {
          id: 'notif_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          title,
          message,
          type,
          time: Date.now(),
          read: this.isOpen
        };
        this.history.unshift(entry);
        if (this.history.length > this.maxHistory) {
          this.history = this.history.slice(0, this.maxHistory);
        }
        if (!this.isOpen) {
          this.unreadCount += 1;
          this.updateBadge();
        }
        this.renderHistory();
        window.StorageService.set({ notifications_history: this.history });
      }

      if (osNotify && !this.dnd && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          new Notification(title, {
            body: message,
            icon: 'assets/icons/icon128.png'
          });
        } catch (e) {}
      }

      if (this.dnd && !bypassDnd) return;

      this.renderToast({
        title,
        message,
        type,
        icon,
        senderName,
        senderColor,
        actionLabel,
        onAction,
        duration
      });
    }

    renderToast({ title, message, type, icon, senderName, senderColor, actionLabel, onAction, duration }) {
      this.ensureContainers();
      if (!this.toastContainer) return;

      // Cap visible toasts
      while (this.toastContainer.children.length >= this.maxToasts) {
        this.toastContainer.removeChild(this.toastContainer.firstChild);
      }

      const toast = document.createElement('div');
      toast.className = `lf-toast glass-card toast-type-${type}`;

      const fallbackIcon = type === 'success'
        ? NOTIFY_ICONS.check
        : type === 'warning'
          ? NOTIFY_ICONS.warning
          : NOTIFY_ICONS.info;

      const avatarHtml = senderName
        ? `<div class="toast-avatar" style="background: ${senderColor || '#3b82f6'}">${this.escapeHtml(senderName.charAt(0).toUpperCase())}</div>`
        : `<div class="toast-icon-badge toast-badge-${type}">${icon || fallbackIcon}</div>`;

      toast.innerHTML = `
        <div class="toast-left">
          ${avatarHtml}
          <div class="toast-body">
            <div class="toast-title">${this.escapeHtml(title)}</div>
            ${message ? `<div class="toast-msg">${this.escapeHtml(message)}</div>` : ''}
          </div>
        </div>
        <div class="toast-actions">
          ${actionLabel ? `<button type="button" class="toast-action-btn">${this.escapeHtml(actionLabel)}</button>` : ''}
          <button type="button" class="toast-close-btn" title="Dismiss">${NOTIFY_ICONS.close}</button>
        </div>
        <div class="toast-progress-bar"><div class="toast-progress-fill" style="animation-duration: ${duration}ms;"></div></div>
      `;

      let timer = null;
      let dismissed = false;

      const dismiss = () => {
        if (dismissed) return;
        dismissed = true;
        clearTimeout(timer);
        toast.classList.remove('visible');
        setTimeout(() => toast.remove(), 260);
      };

      const closeBtn = toast.querySelector('.toast-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', dismiss);

      const actionBtn = toast.querySelector('.toast-action-btn');
      if (actionBtn && typeof onAction === 'function') {
        actionBtn.addEventListener('click', () => {
          dismiss();
          onAction();
        });
      }

      // Pause auto-dismiss on hover
      toast.addEventListener('mouseenter', () => {
        clearTimeout(timer);
        const fill = toast.querySelector('.toast-progress-fill');
        if (fill) fill.style.animationPlayState = 'paused';
      });

      toast.addEventListener('mouseleave', () => {
        const fill = toast.querySelector('.toast-progress-fill');
        if (fill) fill.style.animationPlayState = 'running';
        timer = setTimeout(dismiss, 2200);
      });

      this.toastContainer.appendChild(toast);
      requestAnimationFrame(() => toast.classList.add('visible'));
      timer = setTimeout(dismiss, duration);
    }

    renderHistory() {
      if (!this.listEl) return;

      if (this.history.length === 0) {
        this.listEl.innerHTML = `
          <div class="notifications-empty">
            <div class="notifications-empty-icon">${NOTIFY_ICONS.bell}</div>
            <p>You're all caught up</p>
            <span>Focus timers, Pulse pings, and alerts appear here.</span>
          </div>
        `;
        return;
      }

      this.listEl.innerHTML = '';
      this.history.forEach(item => {
        const row = document.createElement('div');
        row.className = `notification-history-item ${item.read ? 'is-read' : 'is-unread'}`;
        const timeStr = this.formatRelativeTime(item.time);
        row.innerHTML = `
          <div class="notif-item-dot dot-${item.type || 'info'}"></div>
          <div class="notif-item-content">
            <div class="notif-item-top">
              <span class="notif-item-title">${this.escapeHtml(item.title)}</span>
              <span class="notif-item-time">${timeStr}</span>
            </div>
            ${item.message ? `<p class="notif-item-msg">${this.escapeHtml(item.message)}</p>` : ''}
          </div>
        `;
        this.listEl.appendChild(row);
      });
    }

    formatRelativeTime(ts) {
      const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
      if (diffSec < 60) return 'Just now';
      const mins = Math.floor(diffSec / 60);
      if (mins < 60) return `${mins}m ago`;
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return `${hrs}h ago`;
      return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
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

  window.Notify = new NotificationManager();
})();
