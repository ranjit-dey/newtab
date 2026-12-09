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
    ping: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
    message: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`,
    image: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`,
    timer: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    send: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`,
    link: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>`,
    check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    close: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    wifi: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg>`,
    refresh: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>`
  };

  // High-Capacity Global Public MQTT Brokers for Zero-Quota Mesh Signaling
  const MQTT_BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt'
  ];

  const textEncoder = new TextEncoder();
  const textDecoder = new TextDecoder();

  function encodeMqttLength(len) {
    const bytes = [];
    do {
      let digit = len % 128;
      len = Math.floor(len / 128);
      if (len > 0) digit |= 0x80;
      bytes.push(digit);
    } while (len > 0);
    return new Uint8Array(bytes);
  }

  function concatUint8Arrays(...arrays) {
    const totalLength = arrays.reduce((acc, curr) => acc + curr.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;
    for (const arr of arrays) {
      result.set(arr, offset);
      offset += arr.length;
    }
    return result;
  }

  function encodeMqttUtf8(str) {
    const encoded = textEncoder.encode(str);
    const len = encoded.length;
    const header = new Uint8Array([len >> 8, len & 0xff]);
    return concatUint8Arrays(header, encoded);
  }

  function buildMqttConnectPacket(clientId) {
    const proto = new Uint8Array([0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, 0x02, 0x00, 0x3c]);
    const payload = encodeMqttUtf8(clientId);
    const rem = concatUint8Arrays(proto, payload);
    const lenBytes = encodeMqttLength(rem.length);
    return concatUint8Arrays(new Uint8Array([0x10]), lenBytes, rem);
  }

  function buildMqttSubscribePacket(packetId, topic) {
    const varHeader = new Uint8Array([packetId >> 8, packetId & 0xff]);
    const topicBuf = encodeMqttUtf8(topic);
    const qos = new Uint8Array([0x00]);
    const rem = concatUint8Arrays(varHeader, topicBuf, qos);
    const lenBytes = encodeMqttLength(rem.length);
    return concatUint8Arrays(new Uint8Array([0x82]), lenBytes, rem);
  }

  function buildMqttPublishPacket(topic, payloadStr) {
    const topicBuf = encodeMqttUtf8(topic);
    const msgBuf = textEncoder.encode(payloadStr);
    const rem = concatUint8Arrays(topicBuf, msgBuf);
    const lenBytes = encodeMqttLength(rem.length);
    return concatUint8Arrays(new Uint8Array([0x30]), lenBytes, rem);
  }

  function parseMqttPublish(uint8Arr) {
    let offset = 1;
    let multiplier = 1, remLen = 0, digit;
    do {
      digit = uint8Arr[offset++];
      remLen += (digit & 127) * multiplier;
      multiplier *= 128;
    } while ((digit & 128) !== 0);
    const topicLen = (uint8Arr[offset] << 8) | uint8Arr[offset + 1];
    offset += 2;
    const topic = textDecoder.decode(uint8Arr.subarray(offset, offset + topicLen));
    offset += topicLen;
    const payload = textDecoder.decode(uint8Arr.subarray(offset));
    return { topic, payload };
  }

  class LocalFriendEngine {
    constructor() {
      this.initialized = false;
      this.channel = null;
      this.ws = null;
      this.audioCtx = null;
      this.pingTimer = null;
      this.reconnectTimer = null;
      this.brokerIndex = 0;

      // Identity & Settings
      this.myId = 'peer_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36);
      this.myName = 'Friend';
      this.myAvatarColor = AVATAR_COLORS[0];
      this.roomName = 'Local Network';
      this.myStatus = 'online'; // online, focus, break, away
      this.myStatusMsg = 'Ready to collaborate';
      this.enabled = true;
      this.isWsConnected = false;
      this.wsState = 'idle'; // idle, connecting, connected, local, offline
      this.lastReplyTimes = {};

      // State Maps
      this.peers = new Map(); // peerId -> { id, name, avatarColor, status, statusMsg, timerState, lastSeen }
      this.messages = []; // [{ id, senderId, senderName, senderColor, text, image, time, isDirect, targetPeerId, targetPeerName }]
      this.activeTab = 'peers'; // 'peers' or 'chat'
      this.activeChatPeerId = null; // null = room chat (all peers), string = direct chat with peerId
      this.activeChatPeerName = null;
      this.activeChatPeerColor = null;
      this.pendingAttachment = null; // { dataUrl, name, sizeStr }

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
      this.roomName = data.localFriend_room && data.localFriend_room !== 'Local WiFi' && data.localFriend_room !== 'Home Wi-Fi'
        ? data.localFriend_room
        : 'Local Network';
      this.myAvatarColor = data.localFriend_color || AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
      this.myStatus = data.localFriend_status || 'online';
      this.myStatusMsg = data.localFriend_statusMsg || 'Ready to collaborate';
      this.enabled = data.localFriend_enabled !== false;

      if (Array.isArray(data.localFriend_messages)) {
        this.messages = data.localFriend_messages;
      }
    }

    async saveConfig() {
      // Keep latest 50 messages, and strip heavy image data from older ones beyond latest 10 photos to avoid storage quota issues
      let imageCount = 0;
      const safeMessages = this.messages.slice(-50).reverse().map(m => {
        if (m.image) {
          imageCount++;
          if (imageCount > 10) {
            return { ...m, image: null, text: m.text || '[Photo expired from local cache]' };
          }
        }
        return m;
      }).reverse();

      await window.StorageService.set({
        localFriend_name: this.myName,
        localFriend_room: this.roomName,
        localFriend_color: this.myAvatarColor,
        localFriend_status: this.myStatus,
        localFriend_statusMsg: this.myStatusMsg,
        localFriend_enabled: this.enabled,
        localFriend_messages: safeMessages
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
          if (!this.isWsConnected) {
            this.initCrossDeviceSignaling();
          }
          this.broadcastPacket('join', { timerState: this.getTimerState() });
          this.showToast({
            title: 'Pulse Broadcast',
            message: `Broadcasting presence to #${this.roomName}...`,
            icon: ICONS.refresh,
            recordHistory: false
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

      // Chat input & Attachment handling
      const chatForm = document.getElementById('local-chat-form');
      const chatInput = document.getElementById('local-chat-input');
      const attachBtn = document.getElementById('local-chat-attach-btn');
      const fileInput = document.getElementById('local-chat-file-input');

      if (chatForm && chatInput) {
        chatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const text = chatInput.value.trim();
          const image = this.pendingAttachment ? this.pendingAttachment.dataUrl : null;
          if (text || image) {
            this.sendChatMessage(text, image);
            chatInput.value = '';
            this.clearAttachment();
          }
        });
      }

      if (attachBtn && fileInput) {
        attachBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => {
          if (e.target.files && e.target.files[0]) {
            this.handleImageFile(e.target.files[0]);
            fileInput.value = '';
          }
        });
      }

      // Drag and drop image files into chat
      const chatPane = document.getElementById('lf-tab-chat');
      const messagesEl = document.getElementById('lf-chat-messages');
      if (chatPane) {
        ['dragenter', 'dragover'].forEach(eventName => {
          chatPane.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (messagesEl) messagesEl.classList.add('drag-over');
          });
        });
        ['dragleave', 'drop'].forEach(eventName => {
          chatPane.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (messagesEl) messagesEl.classList.remove('drag-over');
          });
        });
        chatPane.addEventListener('drop', (e) => {
          if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type && file.type.startsWith('image/')) {
              this.handleImageFile(file);
            }
          }
        });
      }

      // Clipboard Paste image support
      if (chatInput) {
        chatInput.addEventListener('paste', (e) => {
          if (e.clipboardData && e.clipboardData.items) {
            for (let i = 0; i < e.clipboardData.items.length; i++) {
              const item = e.clipboardData.items[i];
              if (item.type && item.type.indexOf('image') !== -1) {
                const blob = item.getAsFile();
                if (blob) {
                  e.preventDefault();
                  this.handleImageFile(blob);
                  break;
                }
              }
            }
          }
        });
      }

      // Lightbox close binding
      const lightboxModal = document.getElementById('image-lightbox-modal');
      const lightboxClose = document.getElementById('image-lightbox-close');
      if (lightboxClose && lightboxModal) {
        lightboxClose.addEventListener('click', () => this.closeLightbox());
        lightboxModal.addEventListener('click', (e) => {
          if (e.target === lightboxModal) this.closeLightbox();
        });
      }

      // Network online/offline detection
      window.addEventListener('online', () => {
        this.updateConnectionStatusUI();
        this.initCrossDeviceSignaling();
      });
      window.addEventListener('offline', () => {
        this.isWsConnected = false;
        this.updateConnectionStatusUI();
      });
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
      return (this.roomName || 'Local Network').toLowerCase().replace(/[^a-z0-9]/g, '_');
    }

    updateConnectionStatusUI() {
      const pill = document.getElementById('lf-connection-pill');
      const text = document.getElementById('lf-connection-status-text');
      if (!pill || !text) return;

      if (!navigator.onLine) {
        pill.className = 'lf-live-pill offline';
        text.textContent = 'Offline';
        if (this.statusDotEl) {
          this.statusDotEl.className = 'pulse-tab-dot idle';
        }
        return;
      }

      if (this.isWsConnected) {
        pill.className = 'lf-live-pill connected';
        text.textContent = 'Live';
        if (this.statusDotEl) {
          this.statusDotEl.className = 'pulse-tab-dot online';
        }
      } else if (this.wsState === 'connecting') {
        pill.className = 'lf-live-pill connecting';
        text.textContent = 'Connecting...';
        if (this.statusDotEl) {
          this.statusDotEl.className = 'pulse-tab-dot idle';
        }
      } else {
        pill.className = 'lf-live-pill local';
        text.textContent = 'Local Ready';
        if (this.statusDotEl) {
          this.statusDotEl.className = 'pulse-tab-dot online';
        }
      }
    }

    initCrossDeviceSignaling() {
      if (!this.enabled || !navigator.onLine) {
        this.isWsConnected = false;
        this.wsState = navigator.onLine ? 'local' : 'offline';
        this.updateConnectionStatusUI();
        return;
      }

      const brokerUrl = MQTT_BROKERS[this.brokerIndex % MQTT_BROKERS.length];
      const roomTopic = `auratab/mesh/${this.getRoomSlug()}`;

      try {
        if (this.ws) {
          try { this.ws.close(); } catch(e) {}
          this.ws = null;
        }
        clearInterval(this.pingTimer);
        clearTimeout(this.reconnectTimer);

        this.wsState = 'connecting';
        this.updateConnectionStatusUI();

        this.ws = new WebSocket(brokerUrl, ['mqtt']);
        this.ws.binaryType = 'arraybuffer';

        this.ws.onopen = () => {
          // Send MQTT CONNECT packet
          const connectPacket = buildMqttConnectPacket(this.myId);
          this.ws.send(connectPacket);
        };

        this.ws.onmessage = async (event) => {
          try {
            let buffer = event.data;
            if (event.data instanceof Blob) {
              buffer = await event.data.arrayBuffer();
            }
            if (!buffer || !(buffer instanceof ArrayBuffer)) return;
            const bytes = new Uint8Array(buffer);
            const packetType = bytes[0] >> 4;

            if (packetType === 2) {
              // CONNACK: Connected successfully
              this.wsState = 'connected';
              this.isWsConnected = true;
              this.updateConnectionStatusUI();

              // Subscribe to room topic
              const subPacket = buildMqttSubscribePacket(1, roomTopic);
              this.ws.send(subPacket);

              // Maintain MQTT Keep-Alive ping every 25s
              clearInterval(this.pingTimer);
              this.pingTimer = setInterval(() => {
                if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                  this.ws.send(new Uint8Array([0xc0, 0x00])); // PINGREQ
                }
              }, 25000);
            } else if (packetType === 9) {
              // SUBACK: Subscribed to room mesh
              this.broadcastPacket('join', { timerState: this.getTimerState() });
            } else if (packetType === 3) {
              // PUBLISH: Incoming packet from peer
              const { topic, payload } = parseMqttPublish(bytes);
              if (topic.includes(this.getRoomSlug())) {
                try {
                  const packet = JSON.parse(payload);
                  if (packet && packet.senderId !== this.myId) {
                    this.handleIncomingPacket(packet);
                  }
                } catch (err) {}
              }
            }
          } catch (err) {
            console.warn('MQTT message processing error:', err);
          }
        };

        this.ws.onerror = (err) => {
          console.warn('LocalFriend WebSocket error on broker:', brokerUrl, err);
          this.isWsConnected = false;
          this.wsState = 'local';
          this.updateConnectionStatusUI();
        };

        this.ws.onclose = (event) => {
          console.warn('LocalFriend WebSocket closed on broker:', brokerUrl, 'code:', event.code);
          this.isWsConnected = false;
          clearInterval(this.pingTimer);
          this.wsState = 'local';
          this.updateConnectionStatusUI();

          // Reconnect with gentle fallback to backup broker
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = setTimeout(() => {
            if (this.enabled && navigator.onLine) {
              this.brokerIndex = (this.brokerIndex + 1) % MQTT_BROKERS.length;
              this.initCrossDeviceSignaling();
            }
          }, 3500);
        };
      } catch (err) {
        this.isWsConnected = false;
        this.wsState = 'local';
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

      // 1. Broadcast locally across same-profile tabs/windows
      if (this.channel) {
        try {
          this.channel.postMessage(packet);
        } catch (e) {}
      }

      // 2. Broadcast across profiles & network devices via MQTT WebSocket
      if (this.isWsConnected && this.ws && this.ws.readyState === WebSocket.OPEN) {
        try {
          const roomTopic = `auratab/mesh/${this.getRoomSlug()}`;
          const publishPacket = buildMqttPublishPacket(roomTopic, JSON.stringify(packet));
          this.ws.send(publishPacket);
        } catch (e) {
          console.warn('MQTT publish error:', e);
        }
      }
    }

    startHeartbeat() {
      // Broadcast presence every 6 seconds
      this.heartbeatTimer = setInterval(() => {
        const timerState = this.getTimerState();
        this.broadcastPacket('heartbeat', { timerState });
      }, 6000);

      // Prune inactive peers (> 25s without heartbeat)
      this.pruneTimer = setInterval(() => {
        const now = Date.now();
        let changed = false;
        for (const [id, peer] of this.peers.entries()) {
          if (now - peer.lastSeen > 25000) {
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

      // Filter by room name (case-insensitive & separator-tolerant)
      const norm = (str) => (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (packet.roomName && norm(packet.roomName) !== norm(this.roomName)) return;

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
          // Strictly single person targeting: ignore if not intended for me
          if (packet.targetPeerId && packet.targetPeerId !== this.myId) {
            return;
          }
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

      const title = `Ping from ${packet.senderName}`;
      const msg = packet.message || `${packet.senderName} sent you a direct ping.`;

      this.showToast({
        title,
        message: msg,
        senderName: packet.senderName,
        senderColor: packet.senderColor,
        icon: ICONS.ping,
        actionLabel: 'Chat',
        onAction: () => this.openDirectChat(packet.senderId, packet.senderName, packet.senderColor)
      });
    }

    handleIncomingChat(packet) {
      // Direct message privacy: drop if targeted to a specific peer and not me
      if (packet.targetPeerId && packet.targetPeerId !== this.myId && packet.senderId !== this.myId) {
        return;
      }

      const isDirect = !!packet.targetPeerId;
      this.messages.push({
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        senderId: packet.senderId,
        senderName: packet.senderName,
        senderColor: packet.senderColor,
        targetPeerId: packet.targetPeerId || null,
        targetPeerName: packet.targetPeerName || null,
        text: packet.text || '',
        image: packet.image || null,
        time: packet.timestamp || Date.now(),
        isDirect: isDirect
      });

      this.saveConfig();

      const isMatchingCurrentView = (this.activeTab === 'chat' && this.isPaneVisible()) &&
        ((!isDirect && !this.activeChatPeerId) ||
         (isDirect && this.activeChatPeerId === packet.senderId));

      if (isMatchingCurrentView) {
        this.renderChatMessages();
      } else {
        this.playAcousticChime('message');
        const summary = packet.text || (packet.image ? '[Photo Attachment]' : 'New message');
        this.showToast({
          title: isDirect ? `Direct message from ${packet.senderName}` : `Message from ${packet.senderName}`,
          message: summary,
          senderName: packet.senderName,
          senderColor: packet.senderColor,
          icon: ICONS.message,
          actionLabel: isDirect ? 'Reply' : 'Open Chat',
          onAction: () => {
            if (isDirect) {
              this.openDirectChat(packet.senderId, packet.senderName, packet.senderColor);
            } else {
              this.switchToRoomChat();
              this.openDrawer('chat');
            }
          }
        });
      }
    }

    // Direct ping strictly to a single peer
    sendPing(targetPeerId, targetPeerName) {
      const peerName = targetPeerName || this.peers.get(targetPeerId)?.name || 'Peer';
      this.broadcastPacket('ping', {
        targetPeerId,
        targetPeerName: peerName,
        message: `${this.myName} sent you a direct ping.`
      });

      this.showToast({
        title: 'Ping Sent',
        message: `Direct ping sent to ${peerName}.`,
        icon: ICONS.check,
        recordHistory: false
      });
    }

    // Send chat message (broadcast to room, or direct to peer)
    sendChatMessage(text, image = null) {
      if (!text && !image) return;

      const isDirect = !!this.activeChatPeerId;
      const msgObj = {
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        senderId: this.myId,
        senderName: this.myName,
        senderColor: this.myAvatarColor,
        targetPeerId: this.activeChatPeerId || null,
        targetPeerName: this.activeChatPeerName || null,
        text: text || '',
        image: image || null,
        time: Date.now(),
        isDirect: isDirect
      };

      this.messages.push(msgObj);
      this.saveConfig();

      this.broadcastPacket('chat', {
        targetPeerId: this.activeChatPeerId || null,
        targetPeerName: this.activeChatPeerName || null,
        text: text || '',
        image: image || null,
        isDirect: isDirect
      });

      this.renderChatMessages();
    }

    // Open direct 1-on-1 chat with a specific peer
    openDirectChat(peerId, peerName, peerColor) {
      if (window.MainApp && typeof window.MainApp.switchWidgetPane === 'function') {
        window.MainApp.switchWidgetPane('pulse');
      }

      this.activeChatPeerId = peerId;
      this.activeChatPeerName = peerName || this.peers.get(peerId)?.name || 'Peer';
      this.activeChatPeerColor = peerColor || this.peers.get(peerId)?.avatarColor || AVATAR_COLORS[0];

      this.activeTab = 'chat';
      const tabBtns = document.querySelectorAll('.local-friend-tab-btn');
      tabBtns.forEach(b => {
        b.classList.toggle('active', b.dataset.tab === 'chat');
      });

      this.renderTabContent();

      const input = document.getElementById('local-chat-input');
      if (input) {
        input.placeholder = `Message ${this.escapeHtml(this.activeChatPeerName)} directly... (Enter to send)`;
        input.focus();
      }
    }

    // Switch back to room chat where all peers collaborate
    switchToRoomChat() {
      this.activeChatPeerId = null;
      this.activeChatPeerName = null;
      this.activeChatPeerColor = null;

      this.renderTabContent();

      const input = document.getElementById('local-chat-input');
      if (input) {
        input.placeholder = `Message local peers in room... (Enter to send)`;
        input.focus();
      }
    }

    // Render the chat recipient banner (Direct vs Room)
    renderChatHeader() {
      const headerBar = document.getElementById('lf-chat-header-bar');
      if (!headerBar) return;

      if (this.activeChatPeerId) {
        headerBar.innerHTML = `
          <div class="lf-chat-banner direct-mode">
            <div class="lf-chat-banner-left">
              <span class="lf-chat-mode-tag direct">Direct</span>
              <span class="lf-chat-mode-desc">1-on-1 with <strong>${this.escapeHtml(this.activeChatPeerName)}</strong></span>
            </div>
            <button type="button" id="btn-switch-room-chat" class="lf-chat-switch-btn" title="Switch back to All Peers in room">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              <span>All Peers</span>
            </button>
          </div>
        `;
        const switchBtn = document.getElementById('btn-switch-room-chat');
        if (switchBtn) {
          switchBtn.onclick = () => this.switchToRoomChat();
        }
      } else {
        headerBar.innerHTML = `
          <div class="lf-chat-banner room-mode">
            <div class="lf-chat-banner-left">
              <span class="lf-chat-mode-tag">Room Chat</span>
              <span class="lf-chat-mode-desc">Broadcasting to all peers on <strong>#${this.escapeHtml(this.roomName)}</strong></span>
            </div>
          </div>
        `;
      }
    }

    // Handle image file selection / paste / drop and compress to data URL
    handleImageFile(file) {
      if (!file || !file.type || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 800;
          let width = img.width;
          let height = img.height;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.80);
          const kb = Math.round((dataUrl.length * 0.75) / 1024);
          this.pendingAttachment = {
            dataUrl,
            name: file.name || 'photo.jpg',
            sizeStr: `${kb} KB`
          };
          this.renderAttachmentPreview();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    renderAttachmentPreview() {
      const previewEl = document.getElementById('lf-chat-attachment-preview');
      if (!previewEl) return;
      if (!this.pendingAttachment) {
        previewEl.style.display = 'none';
        previewEl.innerHTML = '';
        return;
      }
      previewEl.style.display = 'flex';
      previewEl.innerHTML = `
        <div class="lf-attachment-chip">
          <img src="${this.pendingAttachment.dataUrl}" class="lf-attachment-thumb" alt="Attachment preview" />
          <div class="lf-attachment-info">
            <span class="lf-attachment-name">${this.escapeHtml(this.pendingAttachment.name)}</span>
            <span class="lf-attachment-size">${this.pendingAttachment.sizeStr}</span>
          </div>
          <button type="button" id="lf-attachment-remove-btn" class="lf-attachment-remove" title="Remove attachment">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      `;
      const removeBtn = document.getElementById('lf-attachment-remove-btn');
      if (removeBtn) {
        removeBtn.onclick = () => this.clearAttachment();
      }
    }

    clearAttachment() {
      this.pendingAttachment = null;
      this.renderAttachmentPreview();
      const fileInput = document.getElementById('local-chat-file-input');
      if (fileInput) fileInput.value = '';
    }

    openLightbox(src, caption) {
      const modal = document.getElementById('image-lightbox-modal');
      const img = document.getElementById('image-lightbox-img');
      const cap = document.getElementById('lightbox-caption');
      if (modal && img) {
        img.src = src;
        if (cap) cap.textContent = caption || 'Photo Attachment';
        modal.style.display = 'flex';
        if (window.MainApp && typeof window.MainApp.openModal === 'function') {
          window.MainApp.openModal(modal, true);
        } else {
          modal.classList.add('open');
          document.getElementById('modal-backdrop')?.classList.add('active');
        }
      }
    }

    closeLightbox() {
      const modal = document.getElementById('image-lightbox-modal');
      if (modal) {
        if (window.MainApp && typeof window.MainApp.closeModal === 'function') {
          window.MainApp.closeModal(modal);
        } else {
          modal.classList.remove('open');
          document.getElementById('modal-backdrop')?.classList.remove('active');
        }
        setTimeout(() => {
          if (!modal.classList.contains('open')) modal.style.display = 'none';
        }, 200);
      }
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
      this.openCustomPromptModal(
        'Set Network Name',
        'Chrome prevents extensions from auto-reading your Wi-Fi name for privacy. Enter your Wi-Fi or network name here so peers on the same network can discover each other:',
        this.roomName,
        (newRoom) => {
          if (newRoom && newRoom.trim() !== '') {
            this.roomName = newRoom.trim();
            this.peers.clear();
            this.saveConfig();
            this.isWsConnected = false;
            this.updateConnectionStatusUI();
            this.broadcastPacket('join', { timerState: this.getTimerState() });
            this.render();
            if (this.ws) {
              try { this.ws.close(); } catch (e) {}
            }
            this.initCrossDeviceSignaling();
          }
        }
      );
    }

    openCustomPromptModal(title, message, defaultValue, onConfirm) {
      if (typeof window.showCustomPrompt === 'function') {
        window.showCustomPrompt(title, message, defaultValue, onConfirm);
      }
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

    // Floating Glass Toast Notifications (delegates to unified NotificationManager)
    showToast({ title, message, senderName, senderColor, icon, actionLabel, onAction, recordHistory = true }) {
      if (window.Notify && typeof window.Notify.show === 'function') {
        window.Notify.show({
          title,
          message,
          type: 'pulse',
          senderName,
          senderColor,
          icon,
          actionLabel,
          onAction,
          recordHistory,
          duration: 6000
        });
        return;
      }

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

      if (this.activeTab === 'peers') {
        this.renderPeersList();
      } else if (this.activeTab === 'chat') {
        this.renderChatHeader();
        this.renderChatMessages();
        this.renderAttachmentPreview();
      }
    }

    renderPeersList() {
      const listEl = document.getElementById('lf-peers-list');
      if (!listEl) return;

      if (this.peers.size === 0) {
        listEl.innerHTML = `
          <div class="empty-peer-state">
            <div class="empty-peer-icon">${ICONS.wifi}</div>
            <h4 class="empty-peer-title">No peers on "${this.escapeHtml(this.roomName)}" yet</h4>
            <p class="empty-peer-desc">Open New Tab on another profile or device on this Wi-Fi to collaborate.</p>
          </div>
        `;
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
            <button class="peer-action-btn btn-ping" title="Send Ping to ${this.escapeHtml(peer.name)}" data-peer="${peer.id}">
              ${ICONS.ping}
            </button>
            <button class="peer-action-btn btn-chat" title="Direct Chat with ${this.escapeHtml(peer.name)}" data-peer="${peer.id}">
              ${ICONS.message}
            </button>
          </div>
        `;

        // Bind Ping button (strictly single person)
        const pingBtn = item.querySelector('.btn-ping');
        if (pingBtn) {
          pingBtn.onclick = (e) => {
            e.stopPropagation();
            this.sendPing(peer.id, peer.name);
          };
        }

        // Bind Chat button (strictly that peer)
        const chatBtn = item.querySelector('.btn-chat');
        if (chatBtn) {
          chatBtn.onclick = (e) => {
            e.stopPropagation();
            this.openDirectChat(peer.id, peer.name, peer.avatarColor);
          };
        }

        listEl.appendChild(item);
      });
    }

    renderChatMessages() {
      const container = document.getElementById('lf-chat-messages');
      if (!container) return;

      this.renderChatHeader();

      // Filter messages depending on direct chat vs room chat
      let activeMessages = [];
      if (this.activeChatPeerId) {
        activeMessages = this.messages.filter(msg =>
          (msg.senderId === this.myId && msg.targetPeerId === this.activeChatPeerId) ||
          (msg.senderId === this.activeChatPeerId && msg.targetPeerId === this.myId)
        );
      } else {
        // Room chat (all peers)
        activeMessages = this.messages.filter(msg => !msg.targetPeerId);
      }

      if (activeMessages.length === 0) {
        if (this.activeChatPeerId) {
          container.innerHTML = `
            <div class="empty-chat-state">
              <div class="empty-peer-icon">${ICONS.message}</div>
              <p>No direct messages with <strong>${this.escapeHtml(this.activeChatPeerName)}</strong> yet. Say hello or share a photo!</p>
            </div>
          `;
        } else {
          container.innerHTML = `
            <div class="empty-chat-state">
              <div class="empty-peer-icon">${ICONS.message}</div>
              <p>No messages yet in #${this.escapeHtml(this.roomName)}. Say hello to your local peers!</p>
            </div>
          `;
        }
        return;
      }

      container.innerHTML = '';
      activeMessages.forEach(msg => {
        const isMe = msg.senderId === this.myId;
        const msgEl = document.createElement('div');
        msgEl.className = `chat-bubble-row ${isMe ? 'is-me' : 'is-peer'}`;

        const timeStr = new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        let imageHtml = '';
        if (msg.image) {
          imageHtml = `
            <div class="chat-bubble-image-wrapper">
              <img src="${msg.image}" class="chat-bubble-image" alt="Attachment" loading="lazy" />
            </div>
          `;
        }

        let textHtml = '';
        if (msg.text) {
          textHtml = `<div class="chat-bubble-text">${this.escapeHtml(msg.text)}</div>`;
        }

        msgEl.innerHTML = `
          ${!isMe ? `<div class="chat-avatar" style="background:${msg.senderColor}">${(msg.senderName || 'F').charAt(0).toUpperCase()}</div>` : ''}
          <div class="chat-bubble-content">
            ${!isMe ? `<span class="chat-sender-name">${this.escapeHtml(msg.senderName)}</span>` : ''}
            ${textHtml}
            ${imageHtml}
            <span class="chat-time">${timeStr}</span>
          </div>
        `;

        // Image click to open lightbox
        const imgEl = msgEl.querySelector('.chat-bubble-image');
        if (imgEl) {
          imgEl.onclick = () => {
            const caption = isMe ? 'Photo sent by you' : `Photo from ${msg.senderName}`;
            this.openLightbox(msg.image, caption);
          };
        }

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
