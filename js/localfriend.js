/**
 * Pulse - Peer-to-Peer LAN & WiFi Collaboration Engine
 * Enables users on the same WiFi or across browser tabs to discover peers, ping,
 * and engage in real-time local chat without accounts or central databases.
 *
 * Architecture:
 * 1. Multi-Tab Mesh: Native BroadcastChannel for instant local tab sync.
 * 2. Cross-Device LAN Mesh: ntfy.sh WebSocket stream + HTTP POST broadcasting for same-WiFi devices.
 * 3. Web Audio Synthesis: Discrete acoustic micro-chimes for pings and incoming messages.
 * 4. Strict compliance with Rules: No emojis (SVGs only), subtle border-radii, custom dropdowns & modals.
 */

(function () {
  'use strict';

  // Available Avatar Color Gradients (Mac/Liquid Glass palette)
  const AVATAR_COLORS = [
    'linear-gradient(135deg, #3b82f6, #1d4ed8)',
    'linear-gradient(135deg, #10b981, #047857)',
    'linear-gradient(135deg, #8b5cf6, #6d28d9)',
    'linear-gradient(135deg, #f59e0b, #b45309)',
    'linear-gradient(135deg, #ec4899, #be185d)',
    'linear-gradient(135deg, #06b6d4, #0e7490)',
    'linear-gradient(135deg, #64748b, #334155)'
  ];

  // SVG Icons Map (Strictly SVG, Zero Emojis)
  const ICONS = {
    user: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
    coffee: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`,
    message: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`,
    highFive: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 11V6a2 2 0 0 0-4 0v5"></path><path d="M14 10V4a2 2 0 0 0-4 0v7"></path><path d="M10 10.5V6a2 2 0 0 0-4 0v8"></path><path d="M6 14v-1.5a2 2 0 1 0-4 0V16a8 8 0 0 0 8 8h2a8 8 0 0 0 8-8v-3a2 2 0 1 0-4 0"></path></svg>`,
    timer: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    send: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`,
    link: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>`,
    check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    close: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    wifi: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>`,
    refresh: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>`
  };

  class LocalFriendEngine {
    constructor() {
      this.initialized = false;
      this.channel = null;
      this.ws = null;
      this.audioCtx = null;

      // Identity & Settings
      this.myId = 'peer_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36);
      this.myName = 'Friend';
      this.myAvatarColor = AVATAR_COLORS[0];
      this.roomName = 'Local WiFi';
      this.myStatus = 'online'; // online, focus, break, away
      this.myStatusMsg = 'Ready to collaborate';
      this.enabled = true;
      this.isWsConnected = false;
      this.lastReplyTimes = {};

      // State Maps
      this.peers = new Map(); // peerId -> { id, name, avatarColor, status, statusMsg, timerState, lastSeen }
      this.messages = []; // [{ id, senderId, senderName, senderColor, text, time, isDirect }]
      this.activeTab = 'peers'; // 'peers' or 'chat'

      // Heartbeat interval
      this.heartbeatTimer = null;
      this.pruneTimer = null;

      // DOM Elements cache
      this.badgeEl = null;
      this.statusDotEl = null;
      this.toastContainer = null;
    }

    async init() {
      if (this.initialized) return;

      // Load persistent configurations
      await this.loadConfig();

      // Setup DOM references & Event listeners
      this.initDOMElements();

      // Initialize Multi-tab Mesh (BroadcastChannel)
      this.initBroadcastChannel();

      // Initialize Cross-device WebSocket Signaling for same WiFi/LAN
      this.initCrossDeviceSignaling();

      // Setup Heartbeat & Peer Pruning
      this.startHeartbeat();

      this.initialized = true;
      this.render();
      this.updatePillBadge();
    }

    async loadConfig() {
      const data = await window.StorageService.get([
        'localFriend_id',
        'localFriend_name',
        'localFriend_room',
        'localFriend_color',
        'localFriend_status',
        'localFriend_statusMsg',
        'localFriend_enabled',
        'localFriend_messages'
      ]);

      if (data.localFriend_id) this.myId = data.localFriend_id;
      else await window.StorageService.set({ localFriend_id: this.myId });

      const globalUserName = window.SettingsManager?.settings?.userName;
      this.myName = data.localFriend_name || (globalUserName && globalUserName !== 'Friend' ? globalUserName : 'Friend');
      this.roomName = data.localFriend_room || 'Local WiFi';
      this.myAvatarColor = data.localFriend_color || AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
      this.myStatus = data.localFriend_status || 'online';
      this.myStatusMsg = data.localFriend_statusMsg || 'Ready to collaborate';
      this.enabled = data.localFriend_enabled !== false;

      if (Array.isArray(data.localFriend_messages)) {
        this.messages = data.localFriend_messages;
      }
    }

    async saveConfig() {
      await window.StorageService.set({
        localFriend_name: this.myName,
        localFriend_room: this.roomName,
        localFriend_color: this.myAvatarColor,
        localFriend_status: this.myStatus,
        localFriend_statusMsg: this.myStatusMsg,
        localFriend_enabled: this.enabled,
        localFriend_messages: this.messages.slice(-50) // keep latest 50
      });
    }

    initDOMElements() {
      this.badgeEl = document.getElementById('local-friend-count-badge');
      this.statusDotEl = document.getElementById('local-friend-status-dot');

      // Toast container
      this.toastContainer = document.getElementById('notification-toast-container');
      if (!this.toastContainer) {
        this.toastContainer = document.createElement('div');
        this.toastContainer.id = 'notification-toast-container';
        this.toastContainer.className = 'toast-container';
        document.body.appendChild(this.toastContainer);
      }

      // Sub-tab switching (Peers vs Local Chat)
      const tabBtns = document.querySelectorAll('.local-friend-tab-btn');
      tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          tabBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.activeTab = btn.dataset.tab;
          this.renderTabContent();
        });
      });

      // Custom Dropdown for Presence Status (Rule 3)
      if (window.CustomDropdown && document.getElementById('dropdown-presence-status')) {
        this.statusDropdown = new window.CustomDropdown({
          container: 'dropdown-presence-status',
          value: this.myStatus || 'online',
          items: [
            { value: 'online', label: 'Online' },
            { value: 'focus', label: 'Deep Focus' },
            { value: 'break', label: 'Taking Break' },
            { value: 'away', label: 'Away' }
          ],
          onChange: (val) => {
            this.setStatus(val, this.myStatusMsg);
          }
        });
      }

      // Room Name change button
      const changeRoomBtn = document.getElementById('btn-change-room');
      if (changeRoomBtn) {
        changeRoomBtn.addEventListener('click', () => {
          this.promptChangeRoom();
        });
      }

      // Manual broadcast / refresh presence button
      const broadcastBtn = document.getElementById('btn-broadcast-presence');
      if (broadcastBtn) {
        broadcastBtn.addEventListener('click', () => {
          this.broadcastPacket('join', { timerState: this.getTimerState() });
          this.showToast({
            title: 'Pulse Broadcast',
            message: `Broadcasting presence to #${this.roomName}...`,
            icon: ICONS.refresh
          });
        });
      }

      // Edit Peer Display Name button
      const editNameBtn = document.getElementById('btn-edit-peer-name');
      if (editNameBtn) {
        editNameBtn.addEventListener('click', () => {
          this.openCustomPromptModal('Your Peer Display Name', 'Enter your name for local collaboration on this network:', this.myName, (newName) => {
            if (newName && newName.trim() !== '') {
              this.myName = newName.trim();
              this.saveConfig();
              this.renderMyProfile();
              this.broadcastPacket('heartbeat', { timerState: this.getTimerState() });
            }
          });
        });
      }

      // Notify peers when leaving tab
      window.addEventListener('beforeunload', () => {
        this.broadcastPacket('leave');
      });

      // Chat input
      const chatForm = document.getElementById('local-chat-form');
      const chatInput = document.getElementById('local-chat-input');
      if (chatForm && chatInput) {
        chatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const text = chatInput.value.trim();
          if (text) {
            this.sendChatMessage(text);
            chatInput.value = '';
          }
        });
      }
    }

    initBroadcastChannel() {
      if (typeof BroadcastChannel === 'undefined') return;

      try {
        this.channel = new BroadcastChannel('aura_local_friend_mesh');
        this.channel.onmessage = (event) => {
          this.handleIncomingPacket(event.data);
        };
      } catch (e) {
        console.warn('BroadcastChannel initialization error:', e);
      }
    }

    getRoomSlug() {
      return (this.roomName || 'Local WiFi').toLowerCase().replace(/[^a-z0-9]/g, '_');
    }

    updateConnectionStatusUI() {
      const pill = document.getElementById('lf-connection-pill');
      const text = document.getElementById('lf-connection-status-text');
      if (!pill || !text) return;

      if (this.isWsConnected) {
        pill.className = 'lf-live-pill connected';
        text.textContent = 'Connected';
      } else {
        pill.className = 'lf-live-pill connecting';
        text.textContent = 'Connecting...';
      }
    }

    initCrossDeviceSignaling() {
      // Connect to a public lightweight WebSocket signaling channel for same-WiFi peer discovery
      const topic = `aura_mesh_${this.getRoomSlug()}`;
      const wsUrl = `wss://ntfy.sh/${topic}/ws`;

      try {
        if (this.ws) {
          try { this.ws.close(); } catch(e) {}
        }

        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          this.isWsConnected = true;
          this.updateConnectionStatusUI();
          // Send announcement immediately
          this.broadcastPacket('join', { timerState: this.getTimerState() });
        };

        this.ws.onmessage = (e) => {
          try {
            const data = JSON.parse(e.data);
            if (data.event === 'message' && data.message) {
              let packet;
              try {
                packet = typeof data.message === 'string' ? JSON.parse(data.message) : data.message;
              } catch (err) {
                return;
              }
              if (packet && packet.senderId !== this.myId) {
                this.handleIncomingPacket(packet);
              }
            }
          } catch (err) {
            // Ignore malformed packets silently
          }
        };

        this.ws.onerror = () => {
          this.isWsConnected = false;
          this.updateConnectionStatusUI();
        };

        this.ws.onclose = () => {
          this.isWsConnected = false;
          this.updateConnectionStatusUI();
          // Reconnect with gentle backoff
          setTimeout(() => {
            if (this.enabled) this.initCrossDeviceSignaling();
          }, 3500);
        };
      } catch (err) {
        this.isWsConnected = false;
        this.updateConnectionStatusUI();
        console.warn('WebSocket signaling unavailable, using local mesh:', err);
      }
    }

    broadcastPacket(type, payload = {}) {
      if (!this.enabled) return;

      const packet = {
        type,
        senderId: this.myId,
        senderName: this.myName,
        senderColor: this.myAvatarColor,
        roomName: this.roomName,
        status: this.myStatus,
        statusMsg: this.myStatusMsg,
        timestamp: Date.now(),
        ...payload
      };

      // 1. Broadcast locally across tabs/windows (BroadcastChannel)
      if (this.channel) {
        try {
          this.channel.postMessage(packet);
        } catch (e) {}
      }

      // 2. Broadcast across local network/WiFi devices via ntfy.sh HTTP POST
      const topic = `aura_mesh_${this.getRoomSlug()}`;
      try {
        fetch(`https://ntfy.sh/${topic}`, {
          method: 'POST',
          headers: {
            'Title': 'PulsePeer',
            'Priority': 'low',
            'Tags': 'aura_peer'
          },
          body: JSON.stringify(packet)
        }).catch(() => {});
      } catch (e) {}
    }

    startHeartbeat() {
      // Broadcast presence every 5 seconds
      this.heartbeatTimer = setInterval(() => {
        const timerState = this.getTimerState();
        this.broadcastPacket('heartbeat', { timerState });
      }, 5000);

      // Prune inactive peers (> 20s without heartbeat)
      this.pruneTimer = setInterval(() => {
        const now = Date.now();
        let changed = false;
        for (const [id, peer] of this.peers.entries()) {
          if (now - peer.lastSeen > 20000) {
            this.peers.delete(id);
            changed = true;
          }
        }
        if (changed) {
          this.render();
          this.updatePillBadge();
        }
      }, 5000);

      // Send initial announcement
      this.broadcastPacket('join', { timerState: this.getTimerState() });
    }

    getTimerState() {
      if (window.FocusTimer) {
        return {
          isRunning: window.FocusTimer.isRunning,
          remainingSeconds: window.FocusTimer.remainingSeconds,
          totalSeconds: window.FocusTimer.totalSeconds,
          mode: window.FocusTimer.currentMode
        };
      }
      return null;
    }

    handleIncomingPacket(packet) {
      if (!packet || packet.senderId === this.myId) return;

      // Filter by room name (case-insensitive)
      if (packet.roomName && packet.roomName.toLowerCase().trim() !== this.roomName.toLowerCase().trim()) return;

      const isNewPeer = !this.peers.has(packet.senderId);

      // Update peer in active peers map
      this.peers.set(packet.senderId, {
        id: packet.senderId,
        name: packet.senderName || 'Friend',
        avatarColor: packet.senderColor || AVATAR_COLORS[0],
        status: packet.status || 'online',
        statusMsg: packet.statusMsg || '',
        timerState: packet.timerState || null,
        lastSeen: Date.now()
      });

      // Immediate reply so joining peer sees us instantly
      if (packet.type === 'join' || isNewPeer) {
        const now = Date.now();
        if (!this.lastReplyTimes) this.lastReplyTimes = {};
        if (now - (this.lastReplyTimes[packet.senderId] || 0) > 3000) {
          this.lastReplyTimes[packet.senderId] = now;
          this.broadcastPacket('heartbeat', { timerState: this.getTimerState() });
        }
      }

      switch (packet.type) {
        case 'heartbeat':
        case 'join':
          this.render();
          this.updatePillBadge();
          break;

        case 'ping':
          this.handleIncomingPing(packet);
          break;

        case 'chat':
          this.handleIncomingChat(packet);
          break;

        case 'leave':
          this.peers.delete(packet.senderId);
          this.render();
          this.updatePillBadge();
          break;
      }
    }

    handleIncomingPing(packet) {
      this.playAcousticChime('ping');

      const pingTypeTitles = {
        coffee: 'Coffee Break?',
        highFive: 'High Five!',
        custom: 'Peer Notification'
      };

      const title = pingTypeTitles[packet.pingType] || 'Friend Ping';
      const msg = packet.message || `${packet.senderName} sent you a ping!`;

      this.showToast({
        title,
        message: msg,
        senderName: packet.senderName,
        senderColor: packet.senderColor,
        icon: ICONS[packet.pingType] || ICONS.coffee,
        actionLabel: 'View Peers',
        onAction: () => this.openDrawer('peers')
      });
    }

    handleIncomingChat(packet) {
      this.messages.push({
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        senderId: packet.senderId,
        senderName: packet.senderName,
        senderColor: packet.senderColor,
        text: packet.text,
        time: packet.timestamp || Date.now(),
        isDirect: !!packet.targetPeerId
      });

      this.saveConfig();

      if (this.activeTab === 'chat' && this.isPaneVisible()) {
        this.renderChatMessages();
      } else {
        this.playAcousticChime('message');
        this.showToast({
          title: `Message from ${packet.senderName}`,
          message: packet.text,
          senderName: packet.senderName,
          senderColor: packet.senderColor,
          icon: ICONS.message,
          actionLabel: 'Reply',
          onAction: () => this.openDrawer('chat')
        });
      }
    }

    sendPing(targetPeerId, pingType = 'coffee', customMsg = '') {
      this.broadcastPacket('ping', {
        targetPeerId,
        pingType,
        message: customMsg
      });

      this.showToast({
        title: 'Ping Sent',
        message: `Your ping was broadcast to your local peers.`,
        icon: ICONS.check
      });
    }

    sendChatMessage(text) {
      const msgObj = {
        id: 'msg_' + Date.now(),
        senderId: this.myId,
        senderName: this.myName,
        senderColor: this.myAvatarColor,
        text: text,
        time: Date.now(),
        isDirect: false
      };

      this.messages.push(msgObj);
      this.saveConfig();

      this.broadcastPacket('chat', { text });
      this.renderChatMessages();
    }

    setStatus(status, message) {
      this.myStatus = status;
      if (message !== undefined) this.myStatusMsg = message;
      if (this.statusDropdown && this.statusDropdown.value !== status) {
        this.statusDropdown.setValue(status);
      }
      this.saveConfig();
      this.broadcastPacket('heartbeat', {
        status: this.myStatus,
        statusMsg: this.myStatusMsg,
        timerState: this.getTimerState()
      });
      this.renderMyProfile();
    }

    promptChangeRoom() {
      this.openCustomPromptModal('Change Local WiFi Room', 'Connect with peers sharing this network room name:', this.roomName, (newRoom) => {
        if (newRoom && newRoom.trim() !== '') {
          this.roomName = newRoom.trim();
          this.peers.clear();
          this.saveConfig();
          this.broadcastPacket('join', { timerState: this.getTimerState() });
          this.render();
          if (this.ws) {
            try { this.ws.close(); } catch (e) {}
            this.initCrossDeviceSignaling();
          }
        }
      });
    }

    openCustomPromptModal(title, message, defaultValue, onConfirm) {
      const modal = document.getElementById('custom-dialog-modal');
      const backdrop = document.getElementById('modal-backdrop');
      if (!modal) return;

      const titleEl = document.getElementById('custom-dialog-title');
      const msgEl = document.getElementById('custom-dialog-message');
      const cancelBtn = document.getElementById('custom-dialog-cancel');
      const confirmBtn = document.getElementById('custom-dialog-confirm');

      if (titleEl) titleEl.textContent = title;

      // Inject clean text input into dialog message container
      if (msgEl) {
        msgEl.innerHTML = `
          <p style="margin-bottom: 12px; color: var(--text-secondary);">${message}</p>
          <input type="text" id="custom-dialog-input" class="settings-text-input" value="${this.escapeHtml(defaultValue)}" style="width: 100%; border-radius: var(--radius-md);" />
        `;
      }

      if (cancelBtn) {
        cancelBtn.style.display = 'inline-flex';
        cancelBtn.onclick = () => {
          modal.classList.remove('open');
          backdrop?.classList.remove('active');
        };
      }

      if (confirmBtn) {
        confirmBtn.className = 'btn-dialog-primary';
        confirmBtn.textContent = 'Save';
        confirmBtn.onclick = () => {
          const input = document.getElementById('custom-dialog-input');
          const val = input ? input.value : defaultValue;
          modal.classList.remove('open');
          backdrop?.classList.remove('active');
          if (typeof onConfirm === 'function') onConfirm(val);
        };
      }

      backdrop?.classList.add('active');
      modal.classList.add('open');
      setTimeout(() => {
        const input = document.getElementById('custom-dialog-input');
        if (input) { input.focus(); input.select(); }
      }, 50);
    }

    // Audio Synthesis (Web Audio API - Pure, discreet, no external files)
    playAcousticChime(type = 'ping') {
      try {
        if (!this.audioCtx) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          if (AudioContext) this.audioCtx = new AudioContext();
        }
        if (!this.audioCtx) return;

        if (this.audioCtx.state === 'suspended') {
          this.audioCtx.resume();
        }

        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        if (type === 'ping') {
          // Pleasant double-bell ping (D5 -> A5)
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, now); // D5
          osc.frequency.setValueAtTime(880.00, now + 0.1); // A5

          gain.gain.setValueAtTime(0.01, now);
          gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

          osc.start(now);
          osc.stop(now + 0.5);
        } else if (type === 'message') {
          // Soft bubble note (F5)
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(698.46, now);
          osc.frequency.exponentialRampToValueAtTime(880.00, now + 0.08);

          gain.gain.setValueAtTime(0.01, now);
          gain.gain.linearRampToValueAtTime(0.15, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

          osc.start(now);
          osc.stop(now + 0.35);
        }
      } catch (err) {
        // Audio policy or synthesis failure ignored silently
      }
    }

    // Floating Glass Toast Notifications
    showToast({ title, message, senderName, senderColor, icon, actionLabel, onAction }) {
      if (!this.toastContainer) return;

      const toast = document.createElement('div');
      toast.className = 'glass-card peer-toast slide-in';

      toast.innerHTML = `
        <div class="peer-toast-icon" style="${senderColor ? `background:${senderColor}` : ''}">
          ${icon || ICONS.coffee}
        </div>
        <div class="peer-toast-body">
          <div class="peer-toast-title">${this.escapeHtml(title)}</div>
          <div class="peer-toast-msg">${this.escapeHtml(message)}</div>
          ${actionLabel ? `<button class="peer-toast-action-btn">${this.escapeHtml(actionLabel)}</button>` : ''}
        </div>
        <button class="peer-toast-close" title="Dismiss">${ICONS.close}</button>
      `;

      const closeBtn = toast.querySelector('.peer-toast-close');
      const actionBtn = toast.querySelector('.peer-toast-action-btn');

      const dismiss = () => {
        toast.classList.remove('slide-in');
        toast.classList.add('slide-out');
        setTimeout(() => toast.remove(), 250);
      };

      if (closeBtn) closeBtn.onclick = dismiss;
      if (actionBtn && onAction) {
        actionBtn.onclick = () => {
          dismiss();
          onAction();
        };
      }

      this.toastContainer.appendChild(toast);

      // Auto dismiss after 6 seconds
      setTimeout(dismiss, 6000);
    }

    openDrawer(tab = 'peers') {
      // Direct activation of Pulse tab inside right widget deck
      if (window.MainApp && typeof window.MainApp.switchWidgetPane === 'function') {
        window.MainApp.switchWidgetPane('pulse');
      }

      this.activeTab = tab;
      const tabBtns = document.querySelectorAll('.local-friend-tab-btn');
      tabBtns.forEach(b => {
        b.classList.toggle('active', b.dataset.tab === tab);
      });

      this.render();
    }

    isPaneVisible() {
      const pane = document.getElementById('widget-pane-pulse');
      return pane && pane.classList.contains('active');
    }

    updatePillBadge() {
      const count = this.peers.size;
      if (this.badgeEl) {
        if (count > 0) {
          this.badgeEl.textContent = count;
          this.badgeEl.style.display = 'inline-flex';
        } else {
          this.badgeEl.style.display = 'none';
        }
      }

      if (this.statusDotEl) {
        this.statusDotEl.className = 'pulse-tab-dot ' + (count > 0 ? 'online' : 'idle');
      }
    }

    render() {
      this.renderMyProfile();
      this.renderTabContent();
    }

    renderMyProfile() {
      const nameEl = document.getElementById('my-peer-name');
      const avatarEl = document.getElementById('my-peer-avatar');
      const roomEl = document.getElementById('my-peer-room');

      if (nameEl) nameEl.textContent = this.myName;
      if (avatarEl) {
        avatarEl.style.background = this.myAvatarColor;
        avatarEl.textContent = this.myName.charAt(0).toUpperCase();
      }
      if (roomEl) roomEl.textContent = this.roomName;
    }

    renderTabContent() {
      const panePeers = document.getElementById('lf-tab-peers');
      const paneChat = document.getElementById('lf-tab-chat');

      if (panePeers) panePeers.style.display = this.activeTab === 'peers' ? 'flex' : 'none';
      if (paneChat) paneChat.style.display = this.activeTab === 'chat' ? 'flex' : 'none';

      if (this.activeTab === 'peers') this.renderPeersList();
      else if (this.activeTab === 'chat') this.renderChatMessages();
    }

    renderPeersList() {
      const listEl = document.getElementById('lf-peers-list');
      if (!listEl) return;

      if (this.peers.size === 0) {
        listEl.innerHTML = `
          <div class="empty-peer-state">
            <div class="empty-peer-icon">${ICONS.wifi}</div>
            <h4 class="empty-peer-title">No local peers on "${this.escapeHtml(this.roomName)}" yet</h4>
            <p class="empty-peer-desc">Open another browser profile or have anyone on this WiFi open New Tab to connect instantly.</p>
            <div class="empty-peer-actions">
              <button id="btn-copy-room-invite" class="btn-secondary btn-sm" style="display:inline-flex; align-items:center; gap:6px;">
                ${ICONS.link}
                <span>Copy Room Name</span>
              </button>
            </div>
          </div>
        `;

        const copyBtn = document.getElementById('btn-copy-room-invite');
        if (copyBtn) {
          copyBtn.onclick = () => {
            navigator.clipboard.writeText(this.roomName);
            copyBtn.innerHTML = `${ICONS.check} <span>Copied!</span>`;
            setTimeout(() => {
              copyBtn.innerHTML = `${ICONS.link} <span>Copy Room Name</span>`;
            }, 2000);
          };
        }
        return;
      }

      listEl.innerHTML = '';
      this.peers.forEach(peer => {
        const item = document.createElement('div');
        item.className = 'peer-card glass-interactive';

        let timerBadge = '';
        if (peer.timerState && peer.timerState.isRunning) {
          const mins = Math.floor(peer.timerState.remainingSeconds / 60);
          const secs = peer.timerState.remainingSeconds % 60;
          const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
          timerBadge = `
            <span class="peer-timer-badge">
              ${ICONS.timer}
              <span>Focus: ${timeStr}</span>
            </span>
          `;
        }

        item.innerHTML = `
          <div class="peer-card-left">
            <div class="peer-avatar" style="background: ${peer.avatarColor}">
              ${peer.name.charAt(0).toUpperCase()}
              <span class="peer-dot status-${peer.status}"></span>
            </div>
            <div class="peer-info">
              <div class="peer-name-row">
                <span class="peer-name">${this.escapeHtml(peer.name)}</span>
                ${timerBadge}
              </div>
              <span class="peer-status-msg">${this.escapeHtml(peer.statusMsg || peer.status)}</span>
            </div>
          </div>
          <div class="peer-card-actions">
            <button class="peer-action-btn btn-ping" title="Send Coffee Ping" data-peer="${peer.id}" data-type="coffee">
              ${ICONS.coffee}
            </button>
            <button class="peer-action-btn btn-highfive" title="Send High Five" data-peer="${peer.id}" data-type="highFive">
              ${ICONS.highFive}
            </button>
            <button class="peer-action-btn btn-chat" title="Send Message" data-peer="${peer.id}">
              ${ICONS.message}
            </button>
          </div>
        `;

        // Bind ping buttons
        item.querySelectorAll('.peer-action-btn[data-type]').forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            const pId = btn.dataset.peer;
            const pType = btn.dataset.type;
            this.sendPing(pId, pType);
          };
        });

        // Bind chat button
        const chatBtn = item.querySelector('.btn-chat');
        if (chatBtn) {
          chatBtn.onclick = (e) => {
            e.stopPropagation();
            this.activeTab = 'chat';
            const tabBtns = document.querySelectorAll('.local-friend-tab-btn');
            tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === 'chat'));
            this.renderTabContent();
          };
        }

        listEl.appendChild(item);
      });
    }

    renderChatMessages() {
      const container = document.getElementById('lf-chat-messages');
      if (!container) return;

      if (this.messages.length === 0) {
        container.innerHTML = `
          <div class="empty-chat-state">
            <div class="empty-peer-icon">${ICONS.message}</div>
            <p>No messages yet in #${this.escapeHtml(this.roomName)}. Say hello to your local peers!</p>
          </div>
        `;
        return;
      }

      container.innerHTML = '';
      this.messages.forEach(msg => {
        const isMe = msg.senderId === this.myId;
        const msgEl = document.createElement('div');
        msgEl.className = `chat-bubble-row ${isMe ? 'is-me' : 'is-peer'}`;

        const timeStr = new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        msgEl.innerHTML = `
          ${!isMe ? `<div class="chat-avatar" style="background:${msg.senderColor}">${(msg.senderName || 'F').charAt(0).toUpperCase()}</div>` : ''}
          <div class="chat-bubble-content">
            ${!isMe ? `<span class="chat-sender-name">${this.escapeHtml(msg.senderName)}</span>` : ''}
            <div class="chat-bubble-text">${this.escapeHtml(msg.text)}</div>
            <span class="chat-time">${timeStr}</span>
          </div>
        `;

        container.appendChild(msgEl);
      });

      // Auto-scroll to bottom
      container.scrollTop = container.scrollHeight;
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

  window.LocalFriendEngine = new LocalFriendEngine();
})();
