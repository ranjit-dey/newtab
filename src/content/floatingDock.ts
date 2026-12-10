import { hasExtensionRuntime, type PulseIncomingEvent, type PulseStateSnapshot } from '../services/pulseBridge';

const HOST_ID = 'nt-floating-dock-host';

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

const ICONS = {
  home: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M10 19v-5h4v5c0 .55.45 1 1 1h3c.55 0 1-.45 1-1v-7h1.7c.46 0 .68-.57.33-.87L12.67 3.6c-.38-.34-.96-.34-1.34 0l-8.36 7.53c-.34.3-.13.87.33.87H5v7c0 .55.45 1 1 1h3c.55 0 1-.45 1-1"/></svg>',
  chat: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2"/></svg>',
  send: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="m3.4 20.4 17.45-7.48c.81-.35.81-1.49 0-1.84L3.4 3.6c-.66-.29-1.39.2-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91"/></svg>',
  ping: '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2m6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1z"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M18.3 5.71a.996.996 0 0 0-1.41 0L12 10.59 7.11 5.7A.996.996 0 1 0 5.7 7.11L10.59 12 5.7 16.89a.996.996 0 1 0 1.41 1.41L12 13.41l4.89 4.89a.996.996 0 1 0 1.41-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4"/></svg>'
};

function initFloatingDock() {
  if (window !== window.top || !/^https?:$/.test(location.protocol)) return;
  if (document.getElementById(HOST_ID) || !hasExtensionRuntime()) return;

  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.cssText = 'position:fixed;bottom:18px;right:18px;z-index:2147483647;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
  const shadow = host.attachShadow({ mode: 'open' });
  document.documentElement.appendChild(host);

  let snapshot: PulseStateSnapshot | null = null;
  let expanded = false;
  let subTab: 'peers' | 'chat' = 'chat';
  let directPeer: { id: string; name: string } | null = null;
  let toastEvent: PulseIncomingEvent | null = null;
  let toastTimer: number | null = null;
  let draftText = '';

  const styleEl = document.createElement('style');
  const rootEl = document.createElement('div');
  shadow.appendChild(styleEl);
  shadow.appendChild(rootEl);

  const applyThemeCss = () => {
    const t = snapshot?.dockTheme || {
      mode: 'dark',
      primary: '#e9b9ff',
      onPrimary: '#4b1763',
      primaryContainer: '#642f7b',
      onPrimaryContainer: '#f8d8ff',
      secondaryContainer: '#524056',
      onSecondaryContainer: '#f2dbf3',
      surface: '#1e1820',
      surfaceHigh: '#2e2630',
      textPrimary: '#f3ebf4',
      textSecondary: '#cfc2d1',
      outline: 'rgba(255,255,255,0.12)'
    };

    styleEl.textContent = `
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
      .wrap { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; color: ${t.textPrimary}; }
      .pill {
        display: inline-flex; align-items: center; gap: 6px; padding: 5px 6px;
        background: ${t.surface}; color: ${t.textPrimary};
        border: 1px solid ${t.outline}; border-radius: 999px;
        box-shadow: 0 10px 28px rgba(0,0,0,0.28); backdrop-filter: blur(18px);
      }
      .btn {
        display: inline-flex; align-items: center; gap: 6px; border: none; cursor: pointer;
        border-radius: 999px; height: 32px; padding: 0 12px; font-size: 12px; font-weight: 600;
        background: transparent; color: ${t.textPrimary}; transition: background 0.16s ease, transform 0.14s ease;
      }
      .btn:hover { background: ${t.surfaceHigh}; }
      .btn-primary { background: ${t.primaryContainer}; color: ${t.onPrimaryContainer}; }
      .btn-primary:hover { opacity: 0.92; background: ${t.primaryContainer}; }
      .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
      .dot-live { background: #22c55e; }
      .dot-connecting { background: #f59e0b; }
      .dot-local { background: #94a3b8; }
      .dot-offline { background: #ef4444; }
      .badge {
        min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; font-size: 11px; font-weight: 700;
        display: inline-flex; align-items: center; justify-content: center;
        background: ${t.primary}; color: ${t.onPrimary};
      }
      .panel, .toast {
        width: 320px; background: ${t.surface}; color: ${t.textPrimary};
        border: 1px solid ${t.outline}; border-radius: 22px;
        box-shadow: 0 16px 40px rgba(0,0,0,0.34); overflow: hidden;
      }
      .toast { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
      .toast-head { display: flex; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 700; }
      .toast-body { font-size: 12.5px; color: ${t.textSecondary}; line-height: 1.4; word-break: break-word; }
      .toast-actions { display: flex; gap: 6px; justify-content: flex-end; }
      .panel-head {
        display: flex; align-items: center; justify-content: space-between; padding: 12px 14px 10px;
        border-bottom: 1px solid ${t.outline};
      }
      .title { font-size: 13.5px; font-weight: 700; }
      .sub { font-size: 11px; color: ${t.textSecondary}; }
      .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 8px 12px 4px; }
      .tab {
        border: none; cursor: pointer; padding: 6px; border-radius: 999px; font-size: 11.5px; font-weight: 600;
        background: transparent; color: ${t.textSecondary};
      }
      .tab.active { background: ${t.secondaryContainer}; color: ${t.onSecondaryContainer}; }
      .list { max-height: 220px; overflow-y: auto; padding: 8px 12px; display: flex; flex-direction: column; gap: 8px; }
      .peer-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 8px 10px; border-radius: 14px; background: ${t.surfaceHigh};
      }
      .avatar {
        width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
        color: #fff; font-weight: 700; font-size: 12px; flex-shrink: 0;
      }
      .msg { max-width: 85%; padding: 7px 10px; border-radius: 14px; font-size: 12px; line-height: 1.38; word-break: break-word; }
      .msg-me { align-self: flex-end; background: ${t.primaryContainer}; color: ${t.onPrimaryContainer}; }
      .msg-them { align-self: flex-start; background: ${t.surfaceHigh}; color: ${t.textPrimary}; }
      .msg-meta { font-size: 10px; opacity: 0.72; margin-bottom: 2px; }
      .msg-img { max-width: 100%; max-height: 120px; border-radius: 10px; margin-top: 4px; display: block; }
      .composer {
        display: flex; align-items: center; gap: 6px; padding: 8px 12px 12px;
        border-top: 1px solid ${t.outline};
      }
      .input {
        flex: 1; height: 34px; border-radius: 999px; border: 1px solid ${t.outline};
        background: ${t.surfaceHigh}; color: ${t.textPrimary}; padding: 0 12px; font-size: 12px; outline: none;
      }
      .icon-btn {
        width: 32px; height: 32px; border-radius: 50%; border: none; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        background: ${t.primary}; color: ${t.onPrimary}; flex-shrink: 0;
      }
      .icon-btn-muted {
        width: 28px; height: 28px; border-radius: 50%; border: none; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        background: transparent; color: ${t.textSecondary};
      }
      .icon-btn-muted:hover { background: ${t.surfaceHigh}; color: ${t.textPrimary}; }
    `;
  };

  const render = () => {
    const prevInput = shadow.getElementById('nt-dock-input') as HTMLInputElement | null;
    const wasFocused = shadow.activeElement === prevInput;
    const selStart = prevInput?.selectionStart ?? null;
    const selEnd = prevInput?.selectionEnd ?? null;
    if (prevInput) draftText = prevInput.value;

    if (!snapshot || !snapshot.showFloatingDock || !snapshot.showLocalFriend) {
      host.style.display = 'none';
      return;
    }
    host.style.display = 'block';
    applyThemeCss();

    const dotClass =
      snapshot.wsState === 'connected'
        ? 'dot-live'
        : snapshot.wsState === 'connecting'
          ? 'dot-connecting'
          : snapshot.wsState === 'offline'
            ? 'dot-offline'
            : 'dot-local';

    const statusLabel =
      snapshot.wsState === 'connected'
        ? 'Live'
        : snapshot.wsState === 'connecting'
          ? 'Connecting'
          : snapshot.wsState === 'offline'
            ? 'Offline'
            : 'Local';

    const visibleMessages = directPeer
      ? snapshot.messages.filter(
          (m) =>
            (m.senderId === snapshot!.identity.id && m.targetPeerId === directPeer!.id) ||
            (m.senderId === directPeer!.id && m.targetPeerId === snapshot!.identity.id)
        )
      : snapshot.messages.filter((m) => !m.targetPeerId);

    const toastHtml =
      toastEvent && !expanded
        ? `
        <div class="toast">
          <div class="toast-head">
            <span>${escapeHtml(toastEvent.kind === 'ping' ? `Ping from ${toastEvent.senderName}` : toastEvent.fromOfflineReplay ? `Missed message from ${toastEvent.senderName}` : `Pulse: ${toastEvent.senderName}`)}</span>
            <button class="icon-btn-muted" data-action="dismiss-toast" title="Dismiss">${ICONS.close}</button>
          </div>
          <div class="toast-body">${escapeHtml(toastEvent.text)}</div>
          <div class="toast-actions">
            <button class="btn" data-action="toast-open-tab">New Tab</button>
            <button class="btn btn-primary" data-action="toast-reply">Reply</button>
          </div>
        </div>
      `
        : '';

    const panelHtml = expanded
      ? `
        <div class="panel">
          <div class="panel-head">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <span class="dot ${dotClass}"></span>
              <div style="min-width:0;">
                <div class="title">Pulse • ${escapeHtml(statusLabel)}</div>
                <div class="sub">#${escapeHtml(snapshot.identity.roomName)} • ${snapshot.peers.length} peer(s)</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:4px;">
              <button class="btn btn-primary" style="height:28px;padding:0 10px;font-size:11px;" data-action="open-newtab-pulse">New Tab</button>
              <button class="icon-btn-muted" data-action="collapse" title="Minimize">${ICONS.close}</button>
            </div>
          </div>

          <div class="tabs">
            <button class="tab ${subTab === 'peers' ? 'active' : ''}" data-action="tab-peers">Peers (${snapshot.peers.length})</button>
            <button class="tab ${subTab === 'chat' ? 'active' : ''}" data-action="tab-chat">${directPeer ? escapeHtml(directPeer.name) : 'Room Chat'}</button>
          </div>

          ${
            subTab === 'peers'
              ? `
            <div class="list">
              ${
                snapshot.peers.length === 0
                  ? `<div class="sub" style="text-align:center;padding:24px 8px;">No active peers on #${escapeHtml(snapshot.identity.roomName)} yet.</div>`
                  : snapshot.peers
                      .map(
                        (p) => `
                  <div class="peer-row">
                    <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                      <div class="avatar" style="background:${escapeHtml(p.avatarColor)}">${escapeHtml(p.name.charAt(0).toUpperCase())}</div>
                      <div style="min-width:0;">
                        <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)}</div>
                        <div class="sub">${escapeHtml(p.status)}</div>
                      </div>
                    </div>
                    <div style="display:flex;gap:4px;">
                      <button class="icon-btn-muted" data-action="ping-peer" data-peer-id="${escapeHtml(p.id)}" data-peer-name="${escapeHtml(p.name)}" title="Ping">${ICONS.ping}</button>
                      <button class="icon-btn" style="width:28px;height:28px;" data-action="chat-peer" data-peer-id="${escapeHtml(p.id)}" data-peer-name="${escapeHtml(p.name)}" title="Direct Chat">${ICONS.chat}</button>
                    </div>
                  </div>`
                      )
                      .join('')
              }
            </div>
          `
              : `
            ${
              directPeer
                ? `<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 14px;font-size:11px;">
                     <span>Direct 1-on-1: <strong>${escapeHtml(directPeer.name)}</strong></span>
                     <button class="btn" style="height:22px;padding:0 8px;font-size:11px;" data-action="clear-direct">Room Chat</button>
                   </div>`
                : ''
            }
            <div class="list" id="nt-dock-msgs">
              ${
                visibleMessages.length === 0
                  ? `<div class="sub" style="text-align:center;padding:24px 8px;">No messages yet. Say hello!</div>`
                  : visibleMessages
                      .slice(-25)
                      .map((m) => {
                        const isMe = m.senderId === snapshot!.identity.id;
                        return `
                      <div class="msg ${isMe ? 'msg-me' : 'msg-them'}">
                        <div class="msg-meta">${isMe ? 'You' : escapeHtml(m.senderName)} • ${escapeHtml(formatTime(m.time))}</div>
                        ${m.text ? `<div>${escapeHtml(m.text)}</div>` : ''}
                        ${m.image ? `<img class="msg-img" src="${escapeHtml(m.image)}" alt="attachment" />` : ''}
                      </div>`;
                      })
                      .join('')
              }
            </div>
            <form class="composer" id="nt-dock-form">
              <input class="input" id="nt-dock-input" type="text" value="${escapeHtml(draftText)}" placeholder="${directPeer ? `Message ${escapeHtml(directPeer.name)}...` : `Message #${escapeHtml(snapshot.identity.roomName)}...`}" />
              <button class="icon-btn" type="submit" title="Send">${ICONS.send}</button>
            </form>
          `
          }
        </div>
      `
      : '';

    const badgeCount = snapshot.unreadCount > 0 ? snapshot.unreadCount : snapshot.peers.length;
    rootEl.innerHTML = `
      <div class="wrap">
        ${toastHtml}
        ${panelHtml}
        <div class="pill">
          <button class="btn" data-action="toggle-panel" title="Toggle Pulse Mini Drawer">
            <span class="dot ${dotClass}"></span>
            <span>Pulse</span>
            ${badgeCount > 0 ? `<span class="badge">${badgeCount}</span>` : ''}
          </button>
          <button class="btn btn-primary" data-action="open-newtab" title="Switch to New Tab">
            ${ICONS.home}
            <span>New Tab</span>
          </button>
        </div>
      </div>
    `;

    const msgBox = shadow.getElementById('nt-dock-msgs');
    if (msgBox) msgBox.scrollTop = msgBox.scrollHeight;

    const form = shadow.getElementById('nt-dock-form') as HTMLFormElement | null;
    const input = shadow.getElementById('nt-dock-input') as HTMLInputElement | null;
    if (input) {
      if (wasFocused) {
        input.focus();
        if (selStart !== null && selEnd !== null) {
          try { input.setSelectionRange(selStart, selEnd); } catch { /* ignore */ }
        }
      }
      input.oninput = () => {
        draftText = input.value;
      };
    }
    if (form && input) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        draftText = '';
        input.value = '';
        chrome.runtime
          .sendMessage({
            type: 'PULSE_SEND_CHAT',
            text,
            image: null,
            targetPeerId: directPeer?.id || null,
            targetPeerName: directPeer?.name || null
          })
          .then((res) => {
            if (res?.snapshot) {
              snapshot = res.snapshot;
              render();
            }
          })
          .catch(() => {});
      };
    }
  };

  rootEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement | null)?.closest('[data-action]') as HTMLElement | null;
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'toggle-panel') {
      expanded = !expanded;
      if (expanded) {
        toastEvent = null;
        chrome.runtime.sendMessage({ type: 'PULSE_MARK_READ' }).catch(() => {});
      }
      render();
    } else if (action === 'collapse') {
      expanded = false;
      render();
    } else if (action === 'open-newtab') {
      chrome.runtime.sendMessage({ type: 'OPEN_NEWTAB', openPulse: false }).catch(() => {});
    } else if (action === 'open-newtab-pulse' || action === 'toast-open-tab') {
      toastEvent = null;
      chrome.runtime.sendMessage({ type: 'OPEN_NEWTAB', openPulse: true }).catch(() => {});
    } else if (action === 'dismiss-toast') {
      toastEvent = null;
      render();
    } else if (action === 'toast-reply') {
      if (toastEvent) {
        directPeer = toastEvent.isDirect ? { id: toastEvent.senderId, name: toastEvent.senderName } : null;
      }
      toastEvent = null;
      expanded = true;
      subTab = 'chat';
      chrome.runtime.sendMessage({ type: 'PULSE_MARK_READ' }).catch(() => {});
      render();
    } else if (action === 'tab-peers') {
      subTab = 'peers';
      render();
    } else if (action === 'tab-chat') {
      subTab = 'chat';
      render();
    } else if (action === 'clear-direct') {
      directPeer = null;
      render();
    } else if (action === 'chat-peer') {
      const pid = btn.dataset.peerId;
      const pname = btn.dataset.peerName || 'Peer';
      if (pid) {
        directPeer = { id: pid, name: pname };
        subTab = 'chat';
        render();
      }
    } else if (action === 'ping-peer') {
      const pid = btn.dataset.peerId;
      const pname = btn.dataset.peerName || 'Peer';
      if (pid) {
        chrome.runtime.sendMessage({ type: 'PULSE_SEND_PING', targetPeerId: pid, targetPeerName: pname }).catch(() => {});
      }
    }
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === 'PULSE_SNAPSHOT' && msg.snapshot) {
      snapshot = msg.snapshot;
      render();
    } else if (msg?.type === 'PULSE_INCOMING' && msg.event) {
      if (msg.snapshot) snapshot = msg.snapshot;
      if (!expanded) {
        toastEvent = msg.event;
        if (toastTimer) window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
          toastEvent = null;
          render();
        }, 9000);
      } else {
        chrome.runtime.sendMessage({ type: 'PULSE_MARK_READ' }).catch(() => {});
      }
      render();
    }
  });

  chrome.runtime
    .sendMessage({ type: 'PULSE_GET_STATE' })
    .then((res) => {
      if (res?.snapshot) {
        snapshot = res.snapshot;
        render();
      }
    })
    .catch(() => {});
}

initFloatingDock();
