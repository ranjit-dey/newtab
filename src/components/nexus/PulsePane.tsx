import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, Box, Chip, IconButton, Tooltip, Typography } from '@mui/material';
import WifiRoundedIcon from '@mui/icons-material/WifiRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { AVATAR_COLORS, PulseMeshClient, type WsConnectionState } from '../../services/pulseMesh';
import { hasExtensionRuntime, type PulseIncomingEvent, type PulseStateSnapshot } from '../../services/pulseBridge';
import { StorageService } from '../../services/storage';
import { soundscapeEngine } from '../../services/soundscapes';
import type { ChatMessage, PeerInfo, PeerPresenceStatus } from '../../types/app';
import { PulsePeersList } from './pulse/PulsePeersList';
import { PulseChatView } from './pulse/PulseChatView';
import { createStandalonePulseClient, persistPulseMessages } from './pulse/pulseHelpers';

const STATUS_CYCLE: { value: PeerPresenceStatus; label: string }[] = [
  { value: 'online', label: 'Online' },
  { value: 'focus', label: 'Focus' },
  { value: 'break', label: 'Break' },
  { value: 'away', label: 'Away' }
];

export const PulsePane: React.FC<{ onPeerCountChange?: (count: number) => void }> = ({ onPeerCountChange }) => {
  const { settings, openPrompt, setActiveNexusTab } = useApp();
  const { notify } = useNotify();

  const [subTab, setSubTab] = useState<'peers' | 'chat'>('peers');
  const [wsState, setWsState] = useState<WsConnectionState>('connecting');
  const [peers, setPeers] = useState<PeerInfo[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [roomName, setRoomName] = useState('Local Network');
  const [myName, setMyName] = useState(settings.userName || 'Friend');
  const [myStatus, setMyStatus] = useState<PeerPresenceStatus>('online');
  const [myColor, setMyColor] = useState(AVATAR_COLORS[0]);
  const [myId, setMyId] = useState('peer_' + Math.random().toString(36).slice(2, 9));
  const [directPeer, setDirectPeer] = useState<{ id: string; name: string; color: string } | null>(null);

  const meshRef = useRef<PulseMeshClient | null>(null);
  const usingRuntime = useMemo(() => hasExtensionRuntime(), []);

  useEffect(() => {
    onPeerCountChange?.(peers.length);
  }, [onPeerCountChange, peers.length]);

  const applySnapshot = (snap: PulseStateSnapshot) => {
    setWsState(snap.wsState);
    setPeers(snap.peers || []);
    setMessages(snap.messages || []);
    if (snap.identity) {
      setMyId(snap.identity.id);
      setMyName(snap.identity.name);
      setRoomName(snap.identity.roomName);
      setMyColor(snap.identity.color);
      setMyStatus(snap.identity.status);
    }
  };

  const handleIncomingNotification = (evt: PulseIncomingEvent) => {
    if (evt.kind === 'ping') {
      soundscapeEngine.playChime('haptic');
      notify({
        title: `Ping from ${evt.senderName}`,
        message: evt.text,
        type: 'pulse',
        actionLabel: 'Chat',
        onAction: () => {
          setDirectPeer({ id: evt.senderId, name: evt.senderName, color: evt.senderColor });
          setSubTab('chat');
          setActiveNexusTab('pulse');
        }
      });
    } else {
      soundscapeEngine.playChime('marimba');
      const prefix = evt.fromOfflineReplay ? 'Missed message from' : evt.isDirect ? 'Direct message from' : 'Message from';
      notify({
        title: `${prefix} ${evt.senderName}`,
        message: evt.text,
        type: 'pulse',
        actionLabel: 'Open',
        onAction: () => {
          setDirectPeer(evt.isDirect ? { id: evt.senderId, name: evt.senderName, color: evt.senderColor } : null);
          setSubTab('chat');
          setActiveNexusTab('pulse');
        }
      });
    }
  };

  useEffect(() => {
    if (usingRuntime) {
      let port: chrome.runtime.Port | null = null;
      let active = true;

      const connectPort = () => {
        try {
          port = chrome.runtime.connect({ name: 'pulse_port' });
          port.onMessage.addListener((packet) => {
            if (!active) return;
            if (packet?.type === 'PULSE_SNAPSHOT' && packet.snapshot) {
              applySnapshot(packet.snapshot as PulseStateSnapshot);
            } else if (packet?.type === 'PULSE_INCOMING' && packet.event) {
              handleIncomingNotification(packet.event as PulseIncomingEvent);
            }
          });
          port.onDisconnect.addListener(() => {
            if (active) {
              window.setTimeout(connectPort, 1000);
            }
          });
        } catch {
          // ignore transient reload disconnect
        }
      };

      chrome.runtime.sendMessage({ type: 'PULSE_GET_STATE' }).then((res) => {
        if (active && res?.snapshot) applySnapshot(res.snapshot as PulseStateSnapshot);
      }).catch(() => {});
      chrome.runtime.sendMessage({ type: 'PULSE_MARK_READ' }).catch(() => {});
      connectPort();

      return () => {
        active = false;
        try { port?.disconnect(); } catch { /* ignore */ }
      };
    }

    // Fallback direct client when previewed outside extension runtime
    let cancelled = false;
    let client: PulseMeshClient | null = null;
    createStandalonePulseClient(settings.userName || 'Friend', {
      onIdentityLoaded: (id, initialMsgs) => {
        if (cancelled) return;
        setMyId(id.id);
        setMyName(id.name);
        setRoomName(id.roomName);
        setMyColor(id.color);
        setMyStatus(id.status);
        setMessages(initialMsgs);
      },
      onPeersChange: (list) => !cancelled && setPeers(list),
      onWsStateChange: (st) => !cancelled && setWsState(st),
      onIncomingEvent: (evt, msg) => {
        if (cancelled) return;
        if (msg) {
          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) return prev;
            const next = [...prev, msg].sort((a, b) => a.time - b.time);
            persistPulseMessages(next);
            return next;
          });
        }
        handleIncomingNotification(evt);
      }
    }).then((c) => {
      if (cancelled) c.stop();
      else {
        client = c;
        meshRef.current = c;
      }
    });

    return () => {
      cancelled = true;
      client?.stop();
    };
  }, [usingRuntime]);

  const visibleMessages = useMemo(() => {
    if (directPeer) {
      return messages.filter(
        (m) =>
          (m.senderId === myId && m.targetPeerId === directPeer.id) ||
          (m.senderId === directPeer.id && m.targetPeerId === myId)
      );
    }
    return messages.filter((m) => !m.targetPeerId);
  }, [directPeer, messages, myId]);

  const statusChipLabel =
    wsState === 'connected' ? 'Live' : wsState === 'connecting' ? 'Connecting' : wsState === 'offline' ? 'Offline' : 'Local';

  const updateIdentityField = (partial: Partial<{ name: string; roomName: string; status: PeerPresenceStatus }>) => {
    if (usingRuntime) {
      chrome.runtime.sendMessage({ type: 'PULSE_UPDATE_IDENTITY', partial }).catch(() => {});
      return;
    }
    if (partial.name !== undefined) {
      setMyName(partial.name);
      StorageService.set({ localFriend_name: partial.name });
    }
    if (partial.roomName !== undefined) {
      setRoomName(partial.roomName);
      StorageService.set({ localFriend_room: partial.roomName });
    }
    if (partial.status !== undefined) {
      setMyStatus(partial.status);
      StorageService.set({ localFriend_status: partial.status });
    }
    meshRef.current?.updateIdentity(partial);
  };

  const handleSendChat = (text: string, image: string | null) => {
    if (usingRuntime) {
      chrome.runtime.sendMessage({
        type: 'PULSE_SEND_CHAT',
        text,
        image,
        targetPeerId: directPeer?.id || null,
        targetPeerName: directPeer?.name || null
      }).catch(() => {});
      return;
    }
    const msg: ChatMessage = {
      id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      senderId: myId,
      senderName: myName,
      senderColor: myColor,
      targetPeerId: directPeer?.id || null,
      targetPeerName: directPeer?.name || null,
      text,
      image,
      time: Date.now(),
      isDirect: !!directPeer
    };
    setMessages((prev) => {
      const next = [...prev, msg];
      persistPulseMessages(next);
      return next;
    });
    meshRef.current?.queueAndSendChat(msg);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, minHeight: 0 }}>
      {/* Network Pill Header */}
      <Box
        sx={(theme) => ({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 1,
          borderRadius: '20px',
          bgcolor: theme.md3.surfaceContainer
        })}
      >
        <Chip
          icon={<WifiRoundedIcon sx={{ fontSize: 15 }} />}
          label={roomName}
          size="small"
          onClick={() =>
            openPrompt({
              title: 'Set Network Name',
              message: 'Enter your Wi-Fi or room name so peers on the same network discover each other:',
              defaultValue: roomName,
              onConfirm: (val) => {
                if (val.trim()) updateIdentityField({ roomName: val.trim() });
              }
            })
          }
          sx={(theme) => ({
            fontWeight: 600,
            cursor: 'pointer',
            bgcolor: theme.md3.surfaceContainerHigh
          })}
        />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Chip
            label={statusChipLabel}
            size="small"
            color={wsState === 'connected' ? 'success' : wsState === 'connecting' ? 'warning' : 'default'}
            sx={{ height: 24, fontSize: 11, fontWeight: 700 }}
          />
          <Tooltip title="Reconnect & sync peers">
            <IconButton
              size="small"
              onClick={() => {
                if (usingRuntime) {
                  chrome.runtime.sendMessage({ type: 'PULSE_REFRESH' }).catch(() => {});
                } else {
                  meshRef.current?.reconnectNow();
                }
                notify({ title: 'Pulse Sync', message: `Synced presence & offline inbox on #${roomName}`, type: 'info', recordHistory: false, duration: 2200 });
              }}
              sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh })}
            >
              <RefreshRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* My Identity Tonal Card */}
      <Box
        sx={(theme) => ({
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
          p: 1.5,
          borderRadius: '22px',
          bgcolor: theme.md3.surfaceContainer
        })}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: myColor, fontSize: 14, fontWeight: 700 }}>
            {myName.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography sx={{ fontWeight: 700 }} variant="body2" noWrap>
                {myName}
              </Typography>
              <IconButton
                size="small"
                sx={{ p: 0.25 }}
                onClick={() =>
                  openPrompt({
                    title: 'Peer Display Name',
                    message: 'Enter your name for local collaboration:',
                    defaultValue: myName,
                    onConfirm: (val) => {
                      if (val.trim()) updateIdentityField({ name: val.trim() });
                    }
                  })
                }
              >
                <EditRoundedIcon sx={{ fontSize: 13 }} />
              </IconButton>
            </Box>
            <Typography sx={{ display: 'block', fontSize: 11 }} variant="caption" color="text.secondary" noWrap>
              Persistent on {roomName}
            </Typography>
          </Box>
        </Box>

        {/* M3 Connected Status Pills (zero dropdowns) */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '3px' }}>
          {STATUS_CYCLE.map((st, idx) => {
            const active = myStatus === st.value;
            const radius = active
              ? '999px'
              : idx === 0
                ? '16px 6px 6px 16px'
                : idx === STATUS_CYCLE.length - 1
                  ? '6px 16px 16px 6px'
                  : '6px';
            return (
              <Box
                key={st.value}
                onClick={() => updateIdentityField({ status: st.value })}
                sx={(theme) => ({
                  py: 0.55,
                  textAlign: 'center',
                  borderRadius: radius,
                  fontSize: '0.7rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  userSelect: 'none',
                  bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainerHigh,
                  color: active ? theme.md3.onSecondaryContainer : 'text.secondary',
                  transition: 'all 0.16s ease'
                })}
              >
                {st.label}
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* M3 Connected Peers / Local Chat Switcher */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '4px' }}>
        {(
          [
            { key: 'peers', label: `Peers (${peers.length})`, icon: <PeopleOutlineRoundedIcon sx={{ fontSize: 16 }} /> },
            { key: 'chat', label: 'Local Chat', icon: <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 16 }} /> }
          ] as const
        ).map((tab, idx) => {
          const active = subTab === tab.key;
          return (
            <Box
              key={tab.key}
              onClick={() => setSubTab(tab.key)}
              sx={(theme) => ({
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.75,
                py: 1,
                borderRadius: active ? '999px' : idx === 0 ? '20px 8px 8px 20px' : '8px 20px 20px 8px',
                cursor: 'pointer',
                bgcolor: active ? theme.md3.secondaryContainer : theme.md3.surfaceContainer,
                color: active ? theme.md3.onSecondaryContainer : 'text.secondary',
                fontWeight: active ? 700 : 600,
                fontSize: '0.8rem',
                transition: 'all 0.18s cubic-bezier(0.2, 0, 0, 1)'
              })}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </Box>
          );
        })}
      </Box>

      {subTab === 'peers' ? (
        <PulsePeersList
          peers={peers}
          roomName={roomName}
          onPingPeer={(peer) => {
            const pingMsg = `${myName} sent you a direct ping.`;
            if (usingRuntime) {
              chrome.runtime.sendMessage({
                type: 'PULSE_SEND_PING',
                targetPeerId: peer.id,
                targetPeerName: peer.name,
                message: pingMsg
              }).catch(() => {});
            } else {
              meshRef.current?.broadcast('ping', {
                targetPeerId: peer.id,
                targetPeerName: peer.name,
                message: pingMsg
              });
            }
            notify({ title: 'Ping Sent', message: `Direct ping sent to ${peer.name}.`, type: 'success', recordHistory: false, duration: 2200 });
          }}
          onChatPeer={(peer) => {
            setDirectPeer({ id: peer.id, name: peer.name, color: peer.avatarColor });
            setSubTab('chat');
          }}
        />
      ) : (
        <PulseChatView
          myId={myId}
          roomName={roomName}
          directPeer={directPeer}
          messages={visibleMessages}
          onClearDirectPeer={() => setDirectPeer(null)}
          onSendMessage={handleSendChat}
        />
      )}
    </Box>
  );
};
