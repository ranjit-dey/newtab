import type { ChatMessage, PeerInfo, PeerPresenceStatus } from '../types/app';

export interface OutboxEntry {
  msg: ChatMessage;
  ackedBy: string[];
}

export interface PulsePacket {
  type: 'join' | 'heartbeat' | 'ping' | 'chat' | 'sync_batch' | 'ack' | 'leave';
  senderId: string;
  senderName: string;
  senderColor: string;
  roomName: string;
  status: PeerPresenceStatus;
  statusMsg: string;
  timestamp: number;
  msgId?: string;
  targetPeerId?: string | null;
  targetPeerName?: string | null;
  message?: string;
  text?: string;
  image?: string | null;
  batch?: ChatMessage[];
  ackIds?: string[];
}

export type WsConnectionState = 'connecting' | 'connected' | 'local' | 'offline';

export interface PulseMeshCallbacks {
  onPeersChange: (peers: PeerInfo[]) => void;
  onWsStateChange: (state: WsConnectionState) => void;
  onIncomingPing: (packet: PulsePacket) => void;
  onIncomingChat: (msg: ChatMessage, meta?: { fromOfflineReplay?: boolean }) => void;
  onOutboxChange?: (outbox: OutboxEntry[]) => void;
}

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

export function buildMqttConnectPacket(clientId: string, keepAliveSec = 45): Uint8Array {
  const proto = new Uint8Array([
    0x00, 0x04, 0x4d, 0x51, 0x54, 0x54,
    0x04, 0x02,
    (keepAliveSec >> 8) & 0xff, keepAliveSec & 0xff
  ]);
  const rem = concatUint8Arrays(proto, encodeMqttUtf8(clientId));
  return concatUint8Arrays(new Uint8Array([0x10]), encodeMqttLength(rem.length), rem);
}

export function buildMqttSubscribePacket(packetId: number, topics: string[]): Uint8Array {
  const varHeader = new Uint8Array([packetId >> 8, packetId & 0xff]);
  const parts: Uint8Array[] = [varHeader];
  for (const t of topics) {
    parts.push(encodeMqttUtf8(t), new Uint8Array([0x00]));
  }
  const rem = concatUint8Arrays(...parts);
  return concatUint8Arrays(new Uint8Array([0x82]), encodeMqttLength(rem.length), rem);
}

export function buildMqttPublishPacket(topic: string, payloadStr: string, retain = false): Uint8Array {
  const headerByte = retain ? 0x31 : 0x30;
  const rem = concatUint8Arrays(encodeMqttUtf8(topic), textEncoder.encode(payloadStr));
  return concatUint8Arrays(new Uint8Array([headerByte]), encodeMqttLength(rem.length), rem);
}

export type ParsedMqttFrame =
  | { type: 'connack' }
  | { type: 'suback' }
  | { type: 'pingresp' }
  | { type: 'publish'; topic: string; payload: string; retained: boolean };

export function parseMqttFrames(bytes: Uint8Array): ParsedMqttFrame[] {
  const frames: ParsedMqttFrame[] = [];
  let offset = 0;

  while (offset + 2 <= bytes.length) {
    const firstByte = bytes[offset];
    const packetType = firstByte >> 4;
    const flags = firstByte & 0x0f;

    let pos = offset + 1;
    let multiplier = 1;
    let remLen = 0;
    let validLen = false;

    while (pos < bytes.length) {
      const encodedByte = bytes[pos++];
      remLen += (encodedByte & 127) * multiplier;
      multiplier *= 128;
      if ((encodedByte & 128) === 0) {
        validLen = true;
        break;
      }
      if (multiplier > 128 * 128 * 128) break;
    }

    if (!validLen || pos + remLen > bytes.length) break;
    const frameEnd = pos + remLen;

    if (packetType === 2) {
      frames.push({ type: 'connack' });
    } else if (packetType === 9) {
      frames.push({ type: 'suback' });
    } else if (packetType === 13) {
      frames.push({ type: 'pingresp' });
    } else if (packetType === 3 && pos + 2 <= frameEnd) {
      const topicLen = (bytes[pos] << 8) | bytes[pos + 1];
      pos += 2;
      if (pos + topicLen <= frameEnd) {
        const topic = textDecoder.decode(bytes.subarray(pos, pos + topicLen));
        pos += topicLen;
        const qos = (flags >> 1) & 0x03;
        if (qos > 0) pos += 2;
        if (pos <= frameEnd) {
          const payload = textDecoder.decode(bytes.subarray(pos, frameEnd));
          frames.push({ type: 'publish', topic, payload, retained: (flags & 0x01) === 1 });
        }
      }
    }

    offset = frameEnd;
  }

  return frames;
}
