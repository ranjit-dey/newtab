(function(){function e(){return typeof chrome<`u`&&!!(chrome.runtime?.id&&chrome.runtime?.sendMessage)}var t=`nt-floating-dock-host`;function n(e){return String(e||``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function r(e){try{return new Date(e).toLocaleTimeString([],{hour:`2-digit`,minute:`2-digit`})}catch{return``}}var i={home:`<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M10 19v-5h4v5c0 .55.45 1 1 1h3c.55 0 1-.45 1-1v-7h1.7c.46 0 .68-.57.33-.87L12.67 3.6c-.38-.34-.96-.34-1.34 0l-8.36 7.53c-.34.3-.13.87.33.87H5v7c0 .55.45 1 1 1h3c.55 0 1-.45 1-1"/></svg>`,chat:`<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2"/></svg>`,send:`<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="m3.4 20.4 17.45-7.48c.81-.35.81-1.49 0-1.84L3.4 3.6c-.66-.29-1.39.2-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91"/></svg>`,ping:`<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2m6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1z"/></svg>`,close:`<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M18.3 5.71a.996.996 0 0 0-1.41 0L12 10.59 7.11 5.7A.996.996 0 1 0 5.7 7.11L10.59 12 5.7 16.89a.996.996 0 1 0 1.41 1.41L12 13.41l4.89 4.89a.996.996 0 1 0 1.41-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4"/></svg>`};function a(){if(window!==window.top||!/^https?:$/.test(location.protocol)||document.getElementById(t)||!e())return;let a=document.createElement(`div`);a.id=t,a.style.cssText=`position:fixed;bottom:18px;right:18px;z-index:2147483647;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;`;let o=a.attachShadow({mode:`open`});document.documentElement.appendChild(a);let s=null,c=!1,l=`chat`,u=null,d=null,f=null,p=``,m=document.createElement(`style`),h=document.createElement(`div`);o.appendChild(m),o.appendChild(h);let g=()=>{let e=s?.dockTheme||{mode:`dark`,primary:`#e9b9ff`,onPrimary:`#4b1763`,primaryContainer:`#642f7b`,onPrimaryContainer:`#f8d8ff`,secondaryContainer:`#524056`,onSecondaryContainer:`#f2dbf3`,surface:`#1e1820`,surfaceHigh:`#2e2630`,textPrimary:`#f3ebf4`,textSecondary:`#cfc2d1`,outline:`rgba(255,255,255,0.12)`};m.textContent=`
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
      .wrap { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; color: ${e.textPrimary}; }
      .pill {
        display: inline-flex; align-items: center; gap: 6px; padding: 5px 6px;
        background: ${e.surface}; color: ${e.textPrimary};
        border: 1px solid ${e.outline}; border-radius: 999px;
        box-shadow: 0 10px 28px rgba(0,0,0,0.28); backdrop-filter: blur(18px);
      }
      .btn {
        display: inline-flex; align-items: center; gap: 6px; border: none; cursor: pointer;
        border-radius: 999px; height: 32px; padding: 0 12px; font-size: 12px; font-weight: 600;
        background: transparent; color: ${e.textPrimary}; transition: background 0.16s ease, transform 0.14s ease;
      }
      .btn:hover { background: ${e.surfaceHigh}; }
      .btn-primary { background: ${e.primaryContainer}; color: ${e.onPrimaryContainer}; }
      .btn-primary:hover { opacity: 0.92; background: ${e.primaryContainer}; }
      .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
      .dot-live { background: #22c55e; }
      .dot-connecting { background: #f59e0b; }
      .dot-local { background: #94a3b8; }
      .dot-offline { background: #ef4444; }
      .badge {
        min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; font-size: 11px; font-weight: 700;
        display: inline-flex; align-items: center; justify-content: center;
        background: ${e.primary}; color: ${e.onPrimary};
      }
      .panel, .toast {
        width: 320px; background: ${e.surface}; color: ${e.textPrimary};
        border: 1px solid ${e.outline}; border-radius: 22px;
        box-shadow: 0 16px 40px rgba(0,0,0,0.34); overflow: hidden;
      }
      .toast { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
      .toast-head { display: flex; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 700; }
      .toast-body { font-size: 12.5px; color: ${e.textSecondary}; line-height: 1.4; word-break: break-word; }
      .toast-actions { display: flex; gap: 6px; justify-content: flex-end; }
      .panel-head {
        display: flex; align-items: center; justify-content: space-between; padding: 12px 14px 10px;
        border-bottom: 1px solid ${e.outline};
      }
      .title { font-size: 13.5px; font-weight: 700; }
      .sub { font-size: 11px; color: ${e.textSecondary}; }
      .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 8px 12px 4px; }
      .tab {
        border: none; cursor: pointer; padding: 6px; border-radius: 999px; font-size: 11.5px; font-weight: 600;
        background: transparent; color: ${e.textSecondary};
      }
      .tab.active { background: ${e.secondaryContainer}; color: ${e.onSecondaryContainer}; }
      .list { max-height: 220px; overflow-y: auto; padding: 8px 12px; display: flex; flex-direction: column; gap: 8px; }
      .peer-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 8px 10px; border-radius: 14px; background: ${e.surfaceHigh};
      }
      .avatar {
        width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
        color: #fff; font-weight: 700; font-size: 12px; flex-shrink: 0;
      }
      .msg { max-width: 85%; padding: 7px 10px; border-radius: 14px; font-size: 12px; line-height: 1.38; word-break: break-word; }
      .msg-me { align-self: flex-end; background: ${e.primaryContainer}; color: ${e.onPrimaryContainer}; }
      .msg-them { align-self: flex-start; background: ${e.surfaceHigh}; color: ${e.textPrimary}; }
      .msg-meta { font-size: 10px; opacity: 0.72; margin-bottom: 2px; }
      .msg-img { max-width: 100%; max-height: 120px; border-radius: 10px; margin-top: 4px; display: block; }
      .composer {
        display: flex; align-items: center; gap: 6px; padding: 8px 12px 12px;
        border-top: 1px solid ${e.outline};
      }
      .input {
        flex: 1; height: 34px; border-radius: 999px; border: 1px solid ${e.outline};
        background: ${e.surfaceHigh}; color: ${e.textPrimary}; padding: 0 12px; font-size: 12px; outline: none;
      }
      .icon-btn {
        width: 32px; height: 32px; border-radius: 50%; border: none; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        background: ${e.primary}; color: ${e.onPrimary}; flex-shrink: 0;
      }
      .icon-btn-muted {
        width: 28px; height: 28px; border-radius: 50%; border: none; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
        background: transparent; color: ${e.textSecondary};
      }
      .icon-btn-muted:hover { background: ${e.surfaceHigh}; color: ${e.textPrimary}; }
    `},_=()=>{let e=o.getElementById(`nt-dock-input`),t=o.activeElement===e,f=e?.selectionStart??null,m=e?.selectionEnd??null;if(e&&(p=e.value),!s||!s.showFloatingDock||!s.showLocalFriend){a.style.display=`none`;return}a.style.display=`block`,g();let v=s.wsState===`connected`?`dot-live`:s.wsState===`connecting`?`dot-connecting`:s.wsState===`offline`?`dot-offline`:`dot-local`,y=s.wsState===`connected`?`Live`:s.wsState===`connecting`?`Connecting`:s.wsState===`offline`?`Offline`:`Local`,b=u?s.messages.filter(e=>e.senderId===s.identity.id&&e.targetPeerId===u.id||e.senderId===u.id&&e.targetPeerId===s.identity.id):s.messages.filter(e=>!e.targetPeerId),x=d&&!c?`
        <div class="toast">
          <div class="toast-head">
            <span>${n(d.kind===`ping`?`Ping from ${d.senderName}`:d.fromOfflineReplay?`Missed message from ${d.senderName}`:`Pulse: ${d.senderName}`)}</span>
            <button class="icon-btn-muted" data-action="dismiss-toast" title="Dismiss">${i.close}</button>
          </div>
          <div class="toast-body">${n(d.text)}</div>
          <div class="toast-actions">
            <button class="btn" data-action="toast-open-tab">New Tab</button>
            <button class="btn btn-primary" data-action="toast-reply">Reply</button>
          </div>
        </div>
      `:``,S=c?`
        <div class="panel">
          <div class="panel-head">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <span class="dot ${v}"></span>
              <div style="min-width:0;">
                <div class="title">Pulse • ${n(y)}</div>
                <div class="sub">#${n(s.identity.roomName)} • ${s.peers.length} peer(s)</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:4px;">
              <button class="btn btn-primary" style="height:28px;padding:0 10px;font-size:11px;" data-action="open-newtab-pulse">New Tab</button>
              <button class="icon-btn-muted" data-action="collapse" title="Minimize">${i.close}</button>
            </div>
          </div>

          <div class="tabs">
            <button class="tab ${l===`peers`?`active`:``}" data-action="tab-peers">Peers (${s.peers.length})</button>
            <button class="tab ${l===`chat`?`active`:``}" data-action="tab-chat">${u?n(u.name):`Room Chat`}</button>
          </div>

          ${l===`peers`?`
            <div class="list">
              ${s.peers.length===0?`<div class="sub" style="text-align:center;padding:24px 8px;">No active peers on #${n(s.identity.roomName)} yet.</div>`:s.peers.map(e=>`
                  <div class="peer-row">
                    <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                      <div class="avatar" style="background:${n(e.avatarColor)}">${n(e.name.charAt(0).toUpperCase())}</div>
                      <div style="min-width:0;">
                        <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${n(e.name)}</div>
                        <div class="sub">${n(e.status)}</div>
                      </div>
                    </div>
                    <div style="display:flex;gap:4px;">
                      <button class="icon-btn-muted" data-action="ping-peer" data-peer-id="${n(e.id)}" data-peer-name="${n(e.name)}" title="Ping">${i.ping}</button>
                      <button class="icon-btn" style="width:28px;height:28px;" data-action="chat-peer" data-peer-id="${n(e.id)}" data-peer-name="${n(e.name)}" title="Direct Chat">${i.chat}</button>
                    </div>
                  </div>`).join(``)}
            </div>
          `:`
            ${u?`<div style="display:flex;align-items:center;justify-content:space-between;padding:4px 14px;font-size:11px;">
                     <span>Direct 1-on-1: <strong>${n(u.name)}</strong></span>
                     <button class="btn" style="height:22px;padding:0 8px;font-size:11px;" data-action="clear-direct">Room Chat</button>
                   </div>`:``}
            <div class="list" id="nt-dock-msgs">
              ${b.length===0?`<div class="sub" style="text-align:center;padding:24px 8px;">No messages yet. Say hello!</div>`:b.slice(-25).map(e=>{let t=e.senderId===s.identity.id;return`
                      <div class="msg ${t?`msg-me`:`msg-them`}">
                        <div class="msg-meta">${t?`You`:n(e.senderName)} • ${n(r(e.time))}</div>
                        ${e.text?`<div>${n(e.text)}</div>`:``}
                        ${e.image?`<img class="msg-img" src="${n(e.image)}" alt="attachment" />`:``}
                      </div>`}).join(``)}
            </div>
            <form class="composer" id="nt-dock-form">
              <input class="input" id="nt-dock-input" type="text" value="${n(p)}" placeholder="${u?`Message ${n(u.name)}...`:`Message #${n(s.identity.roomName)}...`}" />
              <button class="icon-btn" type="submit" title="Send">${i.send}</button>
            </form>
          `}
        </div>
      `:``,C=s.unreadCount>0?s.unreadCount:s.peers.length;h.innerHTML=`
      <div class="wrap">
        ${x}
        ${S}
        <div class="pill">
          <button class="btn" data-action="toggle-panel" title="Toggle Pulse Mini Drawer">
            <span class="dot ${v}"></span>
            <span>Pulse</span>
            ${C>0?`<span class="badge">${C}</span>`:``}
          </button>
          <button class="btn btn-primary" data-action="open-newtab" title="Switch to New Tab">
            ${i.home}
            <span>New Tab</span>
          </button>
        </div>
      </div>
    `;let w=o.getElementById(`nt-dock-msgs`);w&&(w.scrollTop=w.scrollHeight);let T=o.getElementById(`nt-dock-form`),E=o.getElementById(`nt-dock-input`);if(E){if(t&&(E.focus(),f!==null&&m!==null))try{E.setSelectionRange(f,m)}catch{}E.oninput=()=>{p=E.value}}T&&E&&(T.onsubmit=e=>{e.preventDefault();let t=E.value.trim();t&&(p=``,E.value=``,chrome.runtime.sendMessage({type:`PULSE_SEND_CHAT`,text:t,image:null,targetPeerId:u?.id||null,targetPeerName:u?.name||null}).then(e=>{e?.snapshot&&(s=e.snapshot,_())}).catch(()=>{}))})};h.addEventListener(`click`,e=>{let t=e.target?.closest(`[data-action]`);if(!t)return;let n=t.dataset.action;if(n===`toggle-panel`)c=!c,c&&(d=null,chrome.runtime.sendMessage({type:`PULSE_MARK_READ`}).catch(()=>{})),_();else if(n===`collapse`)c=!1,_();else if(n===`open-newtab`)chrome.runtime.sendMessage({type:`OPEN_NEWTAB`,openPulse:!1}).catch(()=>{});else if(n===`open-newtab-pulse`||n===`toast-open-tab`)d=null,chrome.runtime.sendMessage({type:`OPEN_NEWTAB`,openPulse:!0}).catch(()=>{});else if(n===`dismiss-toast`)d=null,_();else if(n===`toast-reply`)d&&(u=d.isDirect?{id:d.senderId,name:d.senderName}:null),d=null,c=!0,l=`chat`,chrome.runtime.sendMessage({type:`PULSE_MARK_READ`}).catch(()=>{}),_();else if(n===`tab-peers`)l=`peers`,_();else if(n===`tab-chat`)l=`chat`,_();else if(n===`clear-direct`)u=null,_();else if(n===`chat-peer`){let e=t.dataset.peerId,n=t.dataset.peerName||`Peer`;e&&(u={id:e,name:n},l=`chat`,_())}else if(n===`ping-peer`){let e=t.dataset.peerId,n=t.dataset.peerName||`Peer`;e&&chrome.runtime.sendMessage({type:`PULSE_SEND_PING`,targetPeerId:e,targetPeerName:n}).catch(()=>{})}}),chrome.runtime.onMessage.addListener(e=>{e?.type===`PULSE_SNAPSHOT`&&e.snapshot?(s=e.snapshot,_()):e?.type===`PULSE_INCOMING`&&e.event&&(e.snapshot&&(s=e.snapshot),c?chrome.runtime.sendMessage({type:`PULSE_MARK_READ`}).catch(()=>{}):(d=e.event,f&&window.clearTimeout(f),f=window.setTimeout(()=>{d=null,_()},9e3)),_())}),chrome.runtime.sendMessage({type:`PULSE_GET_STATE`}).then(e=>{e?.snapshot&&(s=e.snapshot,_())}).catch(()=>{})}a()})();