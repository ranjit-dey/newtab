import type { ChatMessage, PeerInfo, PeerPresenceStatus } from '../types/app';

const MQTT_BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt'
];

export const AVATAR_COLORS = [
  '#3b82f6',
  '#10b981',
  '#8b5cf6',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#64748b'
];

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function encodeMqttLength(len: number): Uint8Array {
  const bytes: number[] = [];
  let n = len;
  do {
    let digit = n % 128;
    n = Math.floor(n / 128);
    if (n > 0) digit |= 0x80;
    bytes.push(digit);
  } while (n > 0);
  return new Uint8Array(bytes);
}

function concatUint8Arrays(...arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((acc, a) => acc + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const arr of arrays) {
    out.set(arr, offset);
    offset += arr.length;
  }
  return out;
}

function encodeMqttUtf8(str: string): Uint8Array {
  const encoded = textEncoder.encode(str);
  return concatUint8Arrays(new Uint8Array([encoded.length >> 8, encoded.length & 0xff]), encoded);
}

function buildMqttConnectPacket(clientId: string): Uint8Array {
  const proto = new Uint8Array([0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, 0x02, 0x00, 0x3c]);
  const rem = concatUint8Arrays(proto, encodeMqttUtf8(clientId));
  return concatUint8Arrays(new Uint8Array([0x10]), encodeMqttLength(rem.length), rem);
}

function buildMqttSubscribePacket(packetId: number, topic: string): Uint8Array {
  const varHeader = new Uint8Array([packetId >> 8, packetId & 0xff]);
  const rem = concatUint8Arrays(varHeader, encodeMqttUtf8(topic), new Uint8Array([0x00]));
  return concatUint8Arrays(new Uint8Array([0x82]), encodeMqttLength(rem.length), rem);
}

function buildMqttPublishPacket(topic: string, payloadStr: string): Uint8Array {
  const rem = concatUint8Arrays(encodeMqttUtf8(topic), textEncoder.encode(payloadStr));
  return concatUint8Arrays(new Uint8Array([0x30]), encodeMqttLength(rem.length), rem);
}

function parseMqttPublish(bytes: Uint8Array): { topic: string; payload: string } {
  let idx = 1;
  let multiplier = 1;
  let remLen = 0;
  while (idx < bytes.length) {
    const encodedByte = bytes[idx++];
    remLen += (encodedByte & 127) * multiplier;
    multiplier *= 128;
    if ((encodedByte & 128) === 0) break;
  }
  const topicLen = (bytes[idx] << 8) | bytes[idx + 1];
  idx += 2;
  const topic = textDecoder.decode(bytes.subarray(idx, idx + topicLen));
  idx += topicLen;
  const payload = textDecoder.decode(bytes.subarray(idx));
  void remLen;
  return { topic, payload };
}

export interface PulsePacket {
  type: 'join' | 'heartbeat' | 'ping' | 'chat' | 'leave';
  senderId: string;
  senderName: string;
  senderColor: string;
  roomName: string;
  status: PeerPresenceStatus;
  statusMsg: string;
  timestamp: number;
  targetPeerId?: string | null;
  targetPeerName?: string | null;
  message?: string;
  text?: string;
  image?: string | null;
}

export interface PulseMeshCallbacks {
  onPeersChange: (peers: PeerInfo[]) => void;
  onWsStateChange: (state: 'connecting' | 'connected' | 'local' | 'offline') => void;
  onIncomingPing: (packet: PulsePacket) => void;
  onIncomingChat: (msg: ChatMessage) => void;
}

export class PulseMeshClient {
  private ws: WebSocket | null = null;
  private channel: BroadcastChannel | null = null;
  private peers = new Map<string, PeerInfo>();
  private lastReplyTimes: Record<string, number> = {};
  private pingTimer: number | null = null;
  private reconnectTimer: number | null = null;
  private heartbeatTimer: number | null = null;
  private brokerIndex = 0;
  private callbacks: PulseMeshCallbacks;

  public myId: string;
  public myName: string;
  public myColor: string;
  public roomName: string;
  public myStatus: PeerPresenceStatus = 'online';
  public myStatusMsg = 'Ready to collaborate';

  constructor(
    identity: { id: string; name: string; color: string; roomName: string; status: PeerPresenceStatus; statusMsg: string },
    callbacks: PulseMeshCallbacks
  ) {
    this.myId = identity.id;
    this.myName = identity.name;
    this.myColor = identity.color;
    this.roomName = identity.roomName;
    this.myStatus = identity.status;
    this.myStatusMsg = identity.statusMsg;
    this.callbacks = callbacks;
  }

  private getRoomSlug(): string {
    const norm = (this.roomName || 'localnetwork').toLowerCase().replace(/[^a-z0-9]/g, '');
    return norm || 'localnetwork';
  }

  start() {
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel('auratab_local_mesh_v1');
      this.channel.onmessage = (e) => {
        if (e.data && e.data.senderId !== this.myId) {
          this.handlePacket(e.data as PulsePacket);
        }
      };
    }

    this.connectWs();
    this.heartbeatTimer = window.setInterval(() => {
      this.broadcast('heartbeat');
      const now = Date.now();
      let changed = false;
      this.peers.forEach((peer, id) => {
        if (now - peer.lastSeen > 35000) {
          this.peers.delete(id);
          changed = true;
        }
      });
      if (changed) this.emitPeers();
    }, 8000);
  }

  stop() {
    this.broadcast('leave');
    if (this.heartbeatTimer) window.clearInterval(this.heartbeatTimer);
    if (this.pingTimer) window.clearInterval(this.pingTimer);
    if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
    try { this.ws?.close(); } catch { /* ignore */ }
    try { this.channel?.close(); } catch { /* ignore */ }
  }

  updateIdentity(partial: Partial<{ name: string; color: string; roomName: string; status: PeerPresenceStatus; statusMsg: string }>) {
    const roomChanged = partial.roomName !== undefined && partial.roomName !== this.roomName;
    if (partial.name !== undefined) this.myName = partial.name;
    if (partial.color !== undefined) this.myColor = partial.color;
    if (partial.roomName !== undefined) this.roomName = partial.roomName;
    if (partial.status !== undefined) this.myStatus = partial.status;
    if (partial.statusMsg !== undefined) this.myStatusMsg = partial.statusMsg;

    if (roomChanged) {
      this.peers.clear();
      this.emitPeers();
      try { this.ws?.close(); } catch { /* ignore */ }
      this.connectWs();
    } else {
      this.broadcast('heartbeat');
    }
  }

  private connectWs() {
    if (!navigator.onLine) {
      this.callbacks.onWsStateChange('offline');
      return;
    }
    const brokerUrl = MQTT_BROKERS[this.brokerIndex % MQTT_BROKERS.length];
    const roomTopic = `auratab/mesh/${this.getRoomSlug()}`;

    try {
      if (this.ws) {
        try { this.ws.close(); } catch { /* ignore */ }
        this.ws = null;
      }
      if (this.pingTimer) window.clearInterval(this.pingTimer);
      if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);

      this.callbacks.onWsStateChange('connecting');
      const ws = new WebSocket(brokerUrl, ['mqtt']);
      ws.binaryType = 'arraybuffer';
      this.ws = ws;

      ws.onopen = () => {
        ws.send(buildMqttConnectPacket(this.myId).buffer as ArrayBuffer);
      };

      ws.onmessage = async (event) => {
        try {
          let buffer = event.data;
          if (event.data instanceof Blob) {
            buffer = await event.data.arrayBuffer();
          }
          if (!(buffer instanceof ArrayBuffer)) return;
          const bytes = new Uint8Array(buffer);
          const packetType = bytes[0] >> 4;
          if (packetType === 2) {
            this.callbacks.onWsStateChange('connected');
            ws.send(buildMqttSubscribePacket(1, roomTopic).buffer as ArrayBuffer);
            this.pingTimer = window.setInterval(() => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(new Uint8Array([0xc0, 0x00]));
              }
            }, 25000);
          } else if (packetType === 9) {
            this.broadcast('join');
          } else if (packetType === 3) {
            const { topic, payload } = parseMqttPublish(bytes);
            if (topic.includes(this.getRoomSlug())) {
              const packet = JSON.parse(payload) as PulsePacket;
              if (packet && packet.senderId !== this.myId) {
                this.handlePacket(packet);
              }
            }
          }
        } catch {
          // ignore malformed packet
        }
      };

      ws.onerror = () => {
        this.callbacks.onWsStateChange('local');
      };

      ws.onclose = () => {
        this.callbacks.onWsStateChange('local');
        if (this.pingTimer) window.clearInterval(this.pingTimer);
        this.reconnectTimer = window.setTimeout(() => {
          if (navigator.onLine) {
            this.brokerIndex = (this.brokerIndex + 1) % MQTT_BROKERS.length;
            this.connectWs();
          }
        }, 4000);
      };
    } catch {
      this.callbacks.onWsStateChange('local');
    }
  }

  broadcast(type: PulsePacket['type'], extra: Partial<PulsePacket> = {}) {
    const packet: PulsePacket = {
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
    try { this.channel?.postMessage(packet); } catch { /* ignore */ }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        const roomTopic = `auratab/mesh/${this.getRoomSlug()}`;
        this.ws.send(buildMqttPublishPacket(roomTopic, JSON.stringify(packet)).buffer as ArrayBuffer);
      } catch { /* ignore */ }
    }
  }

  private emitPeers() {
    this.callbacks.onPeersChange(Array.from(this.peers.values()));
  }

  private handlePacket(packet: PulsePacket) {
    const norm = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (packet.roomName && norm(packet.roomName) !== norm(this.roomName)) return;

    const isNew = !this.peers.has(packet.senderId);
    this.peers.set(packet.senderId, {
      id: packet.senderId,
      name: packet.senderName || 'Friend',
      avatarColor: packet.senderColor || AVATAR_COLORS[0],
      status: packet.status || 'online',
      statusMsg: packet.statusMsg || '',
      lastSeen: Date.now()
    });

    if (packet.type === 'join' || isNew) {
      const now = Date.now();
      if (now - (this.lastReplyTimes[packet.senderId] || 0) > 3000) {
        this.lastReplyTimes[packet.senderId] = now;
        this.broadcast('heartbeat');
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
    } else if (packet.type === 'chat') {
      if (packet.targetPeerId && packet.targetPeerId !== this.myId && packet.senderId !== this.myId) return;
      this.callbacks.onIncomingChat({
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        senderId: packet.senderId,
        senderName: packet.senderName,
        senderColor: packet.senderColor,
        targetPeerId: packet.targetPeerId || null,
        targetPeerName: packet.targetPeerName || null,
        text: packet.text || '',
        image: packet.image || null,
        time: packet.timestamp || Date.now(),
        isDirect: !!packet.targetPeerId
      });
    }
  }
}
