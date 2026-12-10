import type { ChatMessage, PeerInfo, PeerPresenceStatus } from '../types/app';
import {
  buildMqttConnectPacket,
  buildMqttPublishPacket,
  buildMqttSubscribePacket,
  parseMqttFrames,
  type OutboxEntry,
  type PulseMeshCallbacks,
  type PulsePacket,
  type WsConnectionState
} from './mqttWire';

export type { OutboxEntry, PulseMeshCallbacks, PulsePacket, WsConnectionState };

const MQTT_BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt'
];

export const AVATAR_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4', '#64748b'];

export class PulseMeshClient {
  private ws: WebSocket | null = null;
  private channel: BroadcastChannel | null = null;
  private peers = new Map<string, PeerInfo>();
  private seenMessageIds = new Set<string>();
  private outbox: OutboxEntry[] = [];
  private lastReplyTimes: Record<string, number> = {};
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private connectWatchdog: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private pongDeadline = 0;
  private brokerIndex = 0;
  private failedCycleCount = 0;
  private stopped = false;
  private wsState: WsConnectionState = 'connecting';
  private callbacks: PulseMeshCallbacks;
  private readonly sessionTag: string;

  public myId: string;
  public myName: string;
  public myColor: string;
  public roomName: string;
  public myStatus: PeerPresenceStatus = 'online';
  public myStatusMsg = 'Ready to collaborate';

  constructor(
    identity: { id: string; name: string; color: string; roomName: string; status: PeerPresenceStatus; statusMsg: string },
    callbacks: PulseMeshCallbacks,
    initialData?: { knownMessageIds?: string[]; outbox?: OutboxEntry[] }
  ) {
    this.myId = identity.id;
    this.myName = identity.name;
    this.myColor = identity.color;
    this.roomName = identity.roomName;
    this.myStatus = identity.status;
    this.myStatusMsg = identity.statusMsg;
    this.callbacks = callbacks;
    this.sessionTag = Math.random().toString(36).slice(2, 8);
    if (initialData?.knownMessageIds) {
      initialData.knownMessageIds.forEach((id) => this.seenMessageIds.add(id));
    }
    if (initialData?.outbox) {
      const cutoff = Date.now() - 72 * 3600 * 1000;
      this.outbox = initialData.outbox.filter((e) => e?.msg?.id && e.msg.time > cutoff).slice(-35);
    }
  }

  private getRoomSlug(): string {
    const norm = (this.roomName || 'localnetwork').toLowerCase().replace(/[^a-z0-9]/g, '');
    return norm || 'localnetwork';
  }

  private makeMqttClientId(): string {
    const clean = this.myId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
    return `nt_${clean}_${this.sessionTag}`.slice(0, 22);
  }

  private setWsState(next: WsConnectionState) {
    if (this.wsState === next) return;
    this.wsState = next;
    this.callbacks.onWsStateChange(next);
  }

  private isOnline(): boolean {
    return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  }

  private handleOnlineEvent = () => {
    if (!this.stopped && (!this.ws || this.ws.readyState !== WebSocket.OPEN)) {
      this.failedCycleCount = 0;
      this.connectWs();
    }
  };

  private handleOfflineEvent = () => {
    this.setWsState('offline');
  };

  start() {
    this.stopped = false;
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel('auratab_local_mesh_v1');
      this.channel.onmessage = (e) => {
        if (e.data && e.data.senderId !== this.myId) {
          this.handlePacket(e.data as PulsePacket, false);
        }
      };
    }

    if (typeof globalThis.addEventListener === 'function') {
      globalThis.addEventListener('online', this.handleOnlineEvent);
      globalThis.addEventListener('offline', this.handleOfflineEvent);
    }

    this.connectWs();
    this.heartbeatTimer = globalThis.setInterval(() => {
      if (this.stopped) return;
      this.broadcast('heartbeat');
      const now = Date.now();
      let changed = false;
      this.peers.forEach((peer, id) => {
        if (now - peer.lastSeen > 42000) {
          this.peers.delete(id);
          changed = true;
        }
      });
      if (changed) this.emitPeers();
    }, 12000);
  }

  private clearWsTimers() {
    if (this.pingTimer) { globalThis.clearInterval(this.pingTimer); this.pingTimer = null; }
    if (this.reconnectTimer) { globalThis.clearTimeout(this.reconnectTimer); this.reconnectTimer = null; }
    if (this.connectWatchdog) { globalThis.clearTimeout(this.connectWatchdog); this.connectWatchdog = null; }
  }

  stop() {
    this.stopped = true;
    this.broadcast('leave');
    if (this.heartbeatTimer) globalThis.clearInterval(this.heartbeatTimer);
    this.clearWsTimers();
    if (typeof globalThis.removeEventListener === 'function') {
      globalThis.removeEventListener('online', this.handleOnlineEvent);
      globalThis.removeEventListener('offline', this.handleOfflineEvent);
    }
    try { this.ws?.close(); } catch { /* ignore */ }
    try { this.channel?.close(); } catch { /* ignore */ }
  }

  reconnectNow() {
    if (this.stopped) return;
    this.failedCycleCount = 0;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.broadcast('join');
      this.flushAllMailboxes();
      return;
    }
    this.connectWs();
  }

  updateIdentity(partial: Partial<{ name: string; color: string; roomName: string; status: PeerPresenceStatus; statusMsg: string }>) {
    const roomChanged = partial.roomName !== undefined && partial.roomName !== this.roomName;
    if (partial.name !== undefined) this.myName = partial.name;
    if (partial.color !== undefined) this.myColor = partial.color;
    if (partial.roomName !== undefined) this.roomName = partial.roomName;
    if (partial.status !== undefined) this.myStatus = partial.status;
    if (partial.statusMsg !== undefined) this.myStatusMsg = partial.statusMsg;
    if (!roomChanged) { this.broadcast('heartbeat'); return; }
    this.peers.clear();
    this.emitPeers();
    this.failedCycleCount = 0;
    this.connectWs();
  }

  queueAndSendChat(msg: ChatMessage) {
    this.seenMessageIds.add(msg.id);
    this.outbox = [...this.outbox, { msg, ackedBy: [] }].slice(-35);
    this.callbacks.onOutboxChange?.(this.outbox);

    this.broadcast('chat', {
      msgId: msg.id,
      targetPeerId: msg.targetPeerId || null,
      targetPeerName: msg.targetPeerName || null,
      text: msg.text,
      image: msg.image || null,
      timestamp: msg.time
    });

    this.publishRetainedMailbox(msg.targetPeerId || 'room');
  }

  private scheduleReconnect() {
    if (this.stopped || this.reconnectTimer) return;
    const attempt = this.failedCycleCount;
    const delayMs = attempt === 0 ? 1200 : Math.min(8000, 1500 * attempt);
    this.reconnectTimer = globalThis.setTimeout(() => {
      this.reconnectTimer = null;
      if (this.stopped) return;
      if (!this.isOnline()) {
        this.setWsState('offline');
        this.scheduleReconnect();
        return;
      }
      this.brokerIndex = (this.brokerIndex + 1) % MQTT_BROKERS.length;
      this.connectWs();
    }, delayMs);
  }

  private connectWs() {
    if (this.stopped) return;
    if (!this.isOnline()) {
      this.setWsState('offline');
      this.scheduleReconnect();
      return;
    }

    const brokerUrl = MQTT_BROKERS[this.brokerIndex % MQTT_BROKERS.length];
    const roomSlug = this.getRoomSlug();
    const roomTopic = `auratab/mesh/${roomSlug}`;
    const directMailboxTopic = `auratab/mailbox/${roomSlug}/${this.myId}/+`;
    const roomMailboxTopic = `auratab/mailbox/${roomSlug}/room/+`;

    try {
      if (this.ws) {
        const old = this.ws;
        this.ws = null;
        old.onclose = old.onerror = old.onmessage = null;
        try { old.close(); } catch { /* ignore */ }
      }
      this.clearWsTimers();

      if (this.failedCycleCount === 0) this.setWsState('connecting');

      const ws = new WebSocket(brokerUrl, ['mqtt']);
      ws.binaryType = 'arraybuffer';
      this.ws = ws;

      this.connectWatchdog = globalThis.setTimeout(() => {
        if (this.ws === ws && ws.readyState !== WebSocket.OPEN) {
          this.failedCycleCount++;
          if (this.failedCycleCount >= MQTT_BROKERS.length) this.setWsState('local');
          try { ws.close(); } catch { /* ignore */ }
          this.scheduleReconnect();
        }
      }, 6500);

      ws.onopen = () => {
        if (this.ws !== ws) return;
        try {
          ws.send(buildMqttConnectPacket(this.makeMqttClientId(), 45).buffer as ArrayBuffer);
        } catch {
          this.scheduleReconnect();
        }
      };

      ws.onmessage = async (event) => {
        if (this.ws !== ws) return;
        try {
          let buffer = event.data;
          if (typeof Blob !== 'undefined' && event.data instanceof Blob) {
            buffer = await event.data.arrayBuffer();
          }
          if (!(buffer instanceof ArrayBuffer)) return;
          const frames = parseMqttFrames(new Uint8Array(buffer));

          for (const frame of frames) {
            if (frame.type === 'connack') {
              if (this.connectWatchdog) globalThis.clearTimeout(this.connectWatchdog);
              this.failedCycleCount = 0;
              this.pongDeadline = 0;
              this.setWsState('connected');
              ws.send(buildMqttSubscribePacket(1, [roomTopic, directMailboxTopic, roomMailboxTopic]).buffer as ArrayBuffer);
              if (this.pingTimer) globalThis.clearInterval(this.pingTimer);
              this.pingTimer = globalThis.setInterval(() => {
                if (this.ws !== ws || ws.readyState !== WebSocket.OPEN) return;
                if (this.pongDeadline > 0 && Date.now() > this.pongDeadline) {
                  try { ws.close(); } catch { /* ignore */ }
                  return;
                }
                this.pongDeadline = Date.now() + 14000;
                try { ws.send(new Uint8Array([0xc0, 0x00])); } catch { /* ignore */ }
              }, 20000);
            } else if (frame.type === 'pingresp') {
              this.pongDeadline = 0;
            } else if (frame.type === 'suback') {
              this.broadcast('join');
              this.flushAllMailboxes();
            } else if (frame.type === 'publish') {
              const packet = JSON.parse(frame.payload || '{}') as PulsePacket;
              if (packet && packet.senderId && packet.senderId !== this.myId) {
                this.handlePacket(packet, frame.topic.includes('/mailbox/'));
              }
            }
          }
        } catch {
          // ignore malformed MQTT packet
        }
      };

      ws.onerror = () => {
        if (this.ws !== ws) return;
        this.onSocketDrop();
      };

      ws.onclose = () => {
        if (this.ws !== ws) return;
        this.clearWsTimers();
        this.onSocketDrop(true);
      };
    } catch {
      this.onSocketDrop(true);
    }
  }

  private onSocketDrop(shouldSchedule = false) {
    this.failedCycleCount++;
    if (this.failedCycleCount >= MQTT_BROKERS.length) {
      this.setWsState(this.isOnline() ? 'local' : 'offline');
    } else if (shouldSchedule && this.wsState === 'connected') {
      this.setWsState('connecting');
    }
    if (shouldSchedule) this.scheduleReconnect();
  }

  private createPacket(type: PulsePacket['type'], extra: Partial<PulsePacket> = {}): PulsePacket {
    return {
      type,
      senderId: this.myId,
      senderName: this.myName,
      senderColor: this.myColor,
      roomName: this.roomName,
      status: this.myStatus,
      statusMsg: this.myStatusMsg,
      timestamp: Date.now(),
      ...extra
    };
  }

  private flushAllMailboxes() {
    const targets = new Set<string>(this.outbox.map((e) => e.msg.targetPeerId || 'room'));
    targets.forEach((t) => this.publishRetainedMailbox(t));
  }

  private publishRetainedMailbox(targetOrRoom: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const entries = this.outbox
      .filter((e) => (e.msg.targetPeerId || 'room') === targetOrRoom)
      .filter((e) => targetOrRoom === 'room' || !e.ackedBy.includes(targetOrRoom))
      .slice(-15)
      .map((e) => ({
        ...e.msg,
        image: e.msg.image && e.msg.image.length < 18000 ? e.msg.image : null
      }));

    const topic = `auratab/mailbox/${this.getRoomSlug()}/${targetOrRoom}/${this.myId}`;
    try {
      const payload =
        entries.length === 0
          ? ''
          : JSON.stringify(
              this.createPacket('sync_batch', {
                targetPeerId: targetOrRoom === 'room' ? null : targetOrRoom,
                batch: entries
              })
            );
      this.ws.send(buildMqttPublishPacket(topic, payload, true).buffer as ArrayBuffer);
    } catch {
      // ignore oversized/transient publish failure
    }
  }

  broadcast(type: PulsePacket['type'], extra: Partial<PulsePacket> = {}) {
    const packet = this.createPacket(type, extra);
    try { this.channel?.postMessage(packet); } catch { /* ignore */ }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        const roomTopic = `auratab/mesh/${this.getRoomSlug()}`;
        this.ws.send(buildMqttPublishPacket(roomTopic, JSON.stringify(packet), false).buffer as ArrayBuffer);
      } catch { /* ignore */ }
    }
  }

  private replayOutboxToPeer(peerId: string) {
    const pending = this.outbox
      .filter((e) => !e.ackedBy.includes(peerId) && (!e.msg.targetPeerId || e.msg.targetPeerId === peerId))
      .map((e) => e.msg);
    if (pending.length === 0) return;

    this.broadcast('sync_batch', {
      targetPeerId: peerId,
      batch: pending.slice(-20)
    });
  }

  private recordIncomingMessage(msg: ChatMessage, fromOfflineReplay: boolean): boolean {
    if (!msg.id || this.seenMessageIds.has(msg.id)) return false;
    this.seenMessageIds.add(msg.id);
    this.callbacks.onIncomingChat(msg, { fromOfflineReplay });
    return true;
  }

  private emitPeers() {
    this.callbacks.onPeersChange(Array.from(this.peers.values()));
  }

  private handlePacket(packet: PulsePacket, fromMailbox: boolean) {
    const norm = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (packet.roomName && norm(packet.roomName) !== norm(this.roomName)) return;

    const isNew = !this.peers.has(packet.senderId);
    if (!fromMailbox && packet.type !== 'leave') {
      this.peers.set(packet.senderId, {
        id: packet.senderId,
        name: packet.senderName || 'Friend',
        avatarColor: packet.senderColor || AVATAR_COLORS[0],
        status: packet.status || 'online',
        statusMsg: packet.statusMsg || '',
        lastSeen: Date.now()
      });
    }

    if (packet.type === 'join' || (!fromMailbox && isNew)) {
      const now = Date.now();
      if (now - (this.lastReplyTimes[packet.senderId] || 0) > 3000) {
        this.lastReplyTimes[packet.senderId] = now;
        this.broadcast('heartbeat');
        this.replayOutboxToPeer(packet.senderId);
      }
      this.emitPeers();
    } else if (packet.type === 'heartbeat') {
      this.emitPeers();
    } else if (packet.type === 'leave') {
      this.peers.delete(packet.senderId);
      this.emitPeers();
    } else if (packet.type === 'ping') {
      if (packet.targetPeerId && packet.targetPeerId !== this.myId) return;
      this.callbacks.onIncomingPing(packet);
    } else if (packet.type === 'ack') {
      if (packet.targetPeerId && packet.targetPeerId !== this.myId) return;
      const ackSet = new Set(packet.ackIds || []);
      let changed = false;
      const affectedTargets = new Set<string>();
      this.outbox = this.outbox.map((entry) => {
        if (ackSet.has(entry.msg.id) && !entry.ackedBy.includes(packet.senderId)) {
          changed = true;
          affectedTargets.add(entry.msg.targetPeerId || 'room');
          return { ...entry, ackedBy: [...entry.ackedBy, packet.senderId] };
        }
        return entry;
      });
      if (changed) {
        this.callbacks.onOutboxChange?.(this.outbox);
        affectedTargets.forEach((t) => this.publishRetainedMailbox(t));
      }
    } else if (packet.type === 'chat') {
      if (packet.targetPeerId && packet.targetPeerId !== this.myId && packet.senderId !== this.myId) return;
      const msg: ChatMessage = {
        id: packet.msgId || `msg_${packet.timestamp || Date.now()}_${packet.senderId.slice(-4)}`,
        senderId: packet.senderId,
        senderName: packet.senderName,
        senderColor: packet.senderColor,
        targetPeerId: packet.targetPeerId || null,
        targetPeerName: packet.targetPeerName || null,
        text: packet.text || '',
        image: packet.image || null,
        time: packet.timestamp || Date.now(),
        isDirect: !!packet.targetPeerId
      };
      if (this.recordIncomingMessage(msg, false)) {
        this.broadcast('ack', { targetPeerId: packet.senderId, ackIds: [msg.id] });
      }
    } else if (packet.type === 'sync_batch') {
      if (packet.targetPeerId && packet.targetPeerId !== this.myId) return;
      const ackIds = (packet.batch || [])
        .filter((item) => !item.targetPeerId || item.targetPeerId === this.myId)
        .filter((item) => {
          this.recordIncomingMessage(item, true);
          return Boolean(item.id);
        })
        .map((item) => item.id);
      if (ackIds.length > 0) {
        this.broadcast('ack', { targetPeerId: packet.senderId, ackIds });
      }
    }
  }
}
