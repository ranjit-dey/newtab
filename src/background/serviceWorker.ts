import { AVATAR_COLORS, PulseMeshClient, type OutboxEntry, type WsConnectionState } from '../services/pulseMesh';
import {
  resolveDockTheme,
  trimPersistableMessages,
  type PulseIdentity,
  type PulseIncomingEvent,
  type PulseStateSnapshot
} from '../services/pulseBridge';
import { DEFAULT_SETTINGS, type AppSettings, type ChatMessage, type PeerInfo, type PeerPresenceStatus } from '../types/app';

let mesh: PulseMeshClient | null = null;
let initPromise: Promise<void> | null = null;
let wsState: WsConnectionState = 'connecting';
let peers: PeerInfo[] = [];
let messages: ChatMessage[] = [];
let unreadCount = 0;
let settingsCache: Partial<AppSettings> = { ...DEFAULT_SETTINGS };
let identity: PulseIdentity = {
  id: 'peer_' + Math.random().toString(36).slice(2, 9),
  name: DEFAULT_SETTINGS.userName,
  color: AVATAR_COLORS[0],
  roomName: 'Local Network',
  status: 'online'
};

const ports = new Set<chrome.runtime.Port>();

function buildSnapshot(): PulseStateSnapshot {
  return {
    wsState,
    peers,
    messages,
    identity,
    unreadCount,
    showFloatingDock: settingsCache.showFloatingDock !== false,
    showLocalFriend: settingsCache.showLocalFriend !== false,
    dockTheme: resolveDockTheme(settingsCache)
  };
}

function broadcastSnapshot() {
  const snapshot = buildSnapshot();
  ports.forEach((port) => {
    try {
      port.postMessage({ type: 'PULSE_SNAPSHOT', snapshot });
    } catch {
      ports.delete(port);
    }
  });
  chrome.tabs.query({}, (tabs) => {
    for (const tab of tabs) {
      if (!tab.id || !tab.url || !/^https?:\/\//.test(tab.url)) continue;
      chrome.tabs.sendMessage(tab.id, { type: 'PULSE_SNAPSHOT', snapshot }).catch(() => {});
    }
  });
}

function pushIncomingEvent(evt: PulseIncomingEvent) {
  ports.forEach((port) => {
    try {
      port.postMessage({ type: 'PULSE_INCOMING', event: evt });
    } catch {
      ports.delete(port);
    }
  });
  chrome.tabs.query({ active: true }, (tabs) => {
    for (const tab of tabs) {
      if (!tab.id || !tab.url || !/^https?:\/\//.test(tab.url)) continue;
      chrome.tabs.sendMessage(tab.id, { type: 'PULSE_INCOMING', event: evt, snapshot: buildSnapshot() }).catch(() => {});
    }
  });
}

async function ensureInitialized(): Promise<void> {
  if (mesh) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const saved = (await chrome.storage.local.get([
      'settings',
      'localFriend_id',
      'localFriend_name',
      'localFriend_room',
      'localFriend_color',
      'localFriend_status',
      'localFriend_messages',
      'pulse_outbox'
    ])) as {
      settings?: Partial<AppSettings>;
      localFriend_id?: string;
      localFriend_name?: string;
      localFriend_room?: string;
      localFriend_color?: string;
      localFriend_status?: PeerPresenceStatus;
      localFriend_messages?: ChatMessage[];
      pulse_outbox?: OutboxEntry[];
    };

    settingsCache = { ...DEFAULT_SETTINGS, ...(saved.settings || {}) };

    const resolvedId =
      saved.localFriend_id || 'peer_' + Math.random().toString(36).slice(2, 9) + '_' + Date.now().toString(36);
    if (!saved.localFriend_id) {
      await chrome.storage.local.set({ localFriend_id: resolvedId });
    }

    const resolvedName = saved.localFriend_name || settingsCache.userName || 'Friend';
    const rawRoom = saved.localFriend_room;
    const resolvedRoom =
      rawRoom && rawRoom !== 'Local WiFi' && rawRoom !== 'Home Wi-Fi' ? rawRoom : 'Local Network';
    const resolvedColor = saved.localFriend_color || AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const resolvedStatus: PeerPresenceStatus = saved.localFriend_status || 'online';

    identity = {
      id: resolvedId,
      name: resolvedName,
      color: resolvedColor,
      roomName: resolvedRoom,
      status: resolvedStatus
    };

    messages = Array.isArray(saved.localFriend_messages) ? saved.localFriend_messages : [];
    const outbox: OutboxEntry[] = Array.isArray(saved.pulse_outbox) ? saved.pulse_outbox : [];

    mesh = new PulseMeshClient(
      {
        ...identity,
        statusMsg: 'Ready to collaborate'
      },
      {
        onPeersChange: (list) => {
          peers = list;
          broadcastSnapshot();
        },
        onWsStateChange: (state) => {
          wsState = state;
          broadcastSnapshot();
        },
        onOutboxChange: (nextOutbox) => {
          chrome.storage.local.set({ pulse_outbox: nextOutbox });
        },
        onIncomingPing: (packet) => {
          unreadCount += 1;
          pushIncomingEvent({
            id: `ping_${packet.timestamp}_${packet.senderId}`,
            kind: 'ping',
            senderId: packet.senderId,
            senderName: packet.senderName,
            senderColor: packet.senderColor,
            text: packet.message || `${packet.senderName} sent you a direct ping.`,
            isDirect: true,
            time: packet.timestamp || Date.now()
          });
          broadcastSnapshot();
        },
        onIncomingChat: (msg, meta) => {
          if (messages.some((m) => m.id === msg.id)) return;
          messages = trimPersistableMessages([...messages, msg]).sort((a, b) => a.time - b.time);
          unreadCount += 1;
          chrome.storage.local.set({ localFriend_messages: messages });
          pushIncomingEvent({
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
          });
          broadcastSnapshot();
        }
      },
      {
        knownMessageIds: messages.map((m) => m.id),
        outbox
      }
    );

    mesh.start();
  })();

  await initPromise;
}

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'pulse_port') return;
  ports.add(port);
  ensureInitialized().then(() => {
    try {
      port.postMessage({ type: 'PULSE_SNAPSHOT', snapshot: buildSnapshot() });
    } catch {
      // ignore
    }
  });
  port.onDisconnect.addListener(() => {
    ports.delete(port);
  });
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (changes.settings?.newValue) {
    settingsCache = { ...DEFAULT_SETTINGS, ...changes.settings.newValue };
    broadcastSnapshot();
  }
});

async function focusOrCreateNewTab(openPulse = false): Promise<void> {
  if (openPulse) {
    await chrome.storage.local.set({ pulse_open_requested: Date.now() });
  }
  const overridePath = chrome.runtime.getManifest().chrome_url_overrides?.newtab || 'dist/index.html';
  const extNewTabUrl = chrome.runtime.getURL(overridePath);
  const allTabs = await chrome.tabs.query({});
  const existing = allTabs.find(
    (t) =>
      (t.url && t.url.startsWith(extNewTabUrl)) ||
      (t.pendingUrl && t.pendingUrl.startsWith(extNewTabUrl))
  );
  if (existing?.id) {
    await chrome.tabs.update(existing.id, { active: true });
    if (existing.windowId) {
      await chrome.windows.update(existing.windowId, { focused: true }).catch(() => {});
    }
  } else {
    await chrome.tabs.create({ url: extNewTabUrl });
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    await ensureInitialized();

    if (msg?.type === 'PULSE_GET_STATE') {
      sendResponse({ ok: true, snapshot: buildSnapshot() });
      return;
    }

    if (msg?.type === 'PULSE_MARK_READ') {
      unreadCount = 0;
      broadcastSnapshot();
      sendResponse({ ok: true });
      return;
    }

    if (msg?.type === 'PULSE_REFRESH') {
      mesh?.reconnectNow();
      sendResponse({ ok: true, snapshot: buildSnapshot() });
      return;
    }

    if (msg?.type === 'PULSE_SEND_CHAT') {
      const text = String(msg.text || '').trim();
      const image = msg.image ? String(msg.image) : null;
      if (!text && !image) {
        sendResponse({ ok: false });
        return;
      }
      const chatMsg: ChatMessage = {
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        senderId: identity.id,
        senderName: identity.name,
        senderColor: identity.color,
        targetPeerId: msg.targetPeerId || null,
        targetPeerName: msg.targetPeerName || null,
        text,
        image,
        time: Date.now(),
        isDirect: Boolean(msg.targetPeerId)
      };
      messages = trimPersistableMessages([...messages, chatMsg]);
      await chrome.storage.local.set({ localFriend_messages: messages });
      mesh?.queueAndSendChat(chatMsg);
      broadcastSnapshot();
      sendResponse({ ok: true, message: chatMsg, snapshot: buildSnapshot() });
      return;
    }

    if (msg?.type === 'PULSE_SEND_PING') {
      mesh?.broadcast('ping', {
        targetPeerId: msg.targetPeerId || null,
        targetPeerName: msg.targetPeerName || null,
        message: msg.message || `${identity.name} sent you a direct ping.`
      });
      sendResponse({ ok: true });
      return;
    }

    if (msg?.type === 'PULSE_UPDATE_IDENTITY') {
      const partial = msg.partial || {};
      identity = { ...identity, ...partial };
      const storePatch: Record<string, unknown> = {};
      if (partial.name !== undefined) storePatch.localFriend_name = partial.name;
      if (partial.roomName !== undefined) storePatch.localFriend_room = partial.roomName;
      if (partial.color !== undefined) storePatch.localFriend_color = partial.color;
      if (partial.status !== undefined) storePatch.localFriend_status = partial.status;
      await chrome.storage.local.set(storePatch);
      mesh?.updateIdentity(partial);
      broadcastSnapshot();
      sendResponse({ ok: true, snapshot: buildSnapshot() });
      return;
    }

    if (msg?.type === 'OPEN_NEWTAB') {
      await focusOrCreateNewTab(Boolean(msg.openPulse));
      sendResponse({ ok: true });
      return;
    }

    sendResponse({ ok: false });
  })();
  return true;
});

chrome.runtime.onInstalled.addListener(() => {
  ensureInitialized();
});

chrome.runtime.onStartup.addListener(() => {
  ensureInitialized();
});

chrome.tabs.onActivated.addListener(() => {
  ensureInitialized();
});

ensureInitialized();
