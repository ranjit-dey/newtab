import { StorageService } from '../../../services/storage';
import { trimPersistableMessages, type PulseIdentity, type PulseIncomingEvent } from '../../../services/pulseBridge';
import { AVATAR_COLORS, PulseMeshClient, type OutboxEntry, type WsConnectionState } from '../../../services/pulseMesh';
import type { ChatMessage, PeerInfo, PeerPresenceStatus } from '../../../types/app';

export interface PendingChatImage {
  dataUrl: string;
  name: string;
  sizeStr: string;
}

export function persistPulseMessages(list: ChatMessage[]): void {
  StorageService.set({ localFriend_messages: trimPersistableMessages(list) });
}

export async function createStandalonePulseClient(
  defaultUserName: string,
  handlers: {
    onIdentityLoaded: (id: PulseIdentity, msgs: ChatMessage[]) => void;
    onPeersChange: (peers: PeerInfo[]) => void;
    onWsStateChange: (st: WsConnectionState) => void;
    onIncomingEvent: (evt: PulseIncomingEvent, chatMsg?: ChatMessage) => void;
  }
): Promise<PulseMeshClient> {
  const data = await StorageService.get<{
    localFriend_id?: string;
    localFriend_name?: string;
    localFriend_room?: string;
    localFriend_color?: string;
    localFriend_status?: PeerPresenceStatus;
    localFriend_messages?: ChatMessage[];
    pulse_outbox?: OutboxEntry[];
  }>([
    'localFriend_id',
    'localFriend_name',
    'localFriend_room',
    'localFriend_color',
    'localFriend_status',
    'localFriend_messages',
    'pulse_outbox'
  ]);

  const resolvedId =
    data.localFriend_id || 'peer_' + Math.random().toString(36).slice(2, 9) + '_' + Date.now().toString(36);
  if (!data.localFriend_id) await StorageService.set({ localFriend_id: resolvedId });

  const resolvedName = data.localFriend_name || defaultUserName || 'Friend';
  const resolvedRoom =
    data.localFriend_room && data.localFriend_room !== 'Local WiFi' && data.localFriend_room !== 'Home Wi-Fi'
      ? data.localFriend_room
      : 'Local Network';
  const resolvedColor = data.localFriend_color || AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  const resolvedStatus = data.localFriend_status || 'online';
  const initialMsgs = Array.isArray(data.localFriend_messages) ? data.localFriend_messages : [];

  handlers.onIdentityLoaded(
    { id: resolvedId, name: resolvedName, color: resolvedColor, roomName: resolvedRoom, status: resolvedStatus },
    initialMsgs
  );

  const client = new PulseMeshClient(
    {
      id: resolvedId,
      name: resolvedName,
      color: resolvedColor,
      roomName: resolvedRoom,
      status: resolvedStatus,
      statusMsg: 'Ready to collaborate'
    },
    {
      onPeersChange: handlers.onPeersChange,
      onWsStateChange: handlers.onWsStateChange,
      onOutboxChange: (nextOutbox) => StorageService.set({ pulse_outbox: nextOutbox }),
      onIncomingPing: (packet) =>
        handlers.onIncomingEvent({
          id: `ping_${packet.timestamp}`,
          kind: 'ping',
          senderId: packet.senderId,
          senderName: packet.senderName,
          senderColor: packet.senderColor,
          text: packet.message || `${packet.senderName} sent you a direct ping.`,
          isDirect: true,
          time: packet.timestamp || Date.now()
        }),
      onIncomingChat: (msg, meta) =>
        handlers.onIncomingEvent(
          {
            id: msg.id,
            kind: 'chat',
            senderId: msg.senderId,
            senderName: msg.senderName,
            senderColor: msg.senderColor,
            text: msg.text || (msg.image ? '[Photo Attachment]' : 'New message'),
            hasImage: Boolean(msg.image),
            isDirect: Boolean(msg.isDirect),
            fromOfflineReplay: Boolean(meta?.fromOfflineReplay),
            time: msg.time
          },
          msg
        )
    },
    {
      knownMessageIds: initialMsgs.map((m) => m.id),
      outbox: Array.isArray(data.pulse_outbox) ? data.pulse_outbox : []
    }
  );
  client.start();
  return client;
}

export async function compressChatImage(file: File): Promise<PendingChatImage | null> {
  if (!file.type.startsWith('image/')) return null;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d')?.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const kb = Math.round((dataUrl.length * 0.75) / 1024);
        resolve({ dataUrl, name: file.name || 'photo.jpg', sizeStr: `${kb} KB` });
      };
      img.onerror = () => resolve(null);
      img.src = String(ev.target?.result || '');
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}
