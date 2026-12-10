import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, Box, Chip, IconButton, Tooltip, Typography } from '@mui/material';
import WifiRoundedIcon from '@mui/icons-material/WifiRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded';
import { useApp } from '../../context/AppContext';
import { useNotify } from '../../context/NotificationContext';
import { AVATAR_COLORS, PulseMeshClient } from '../../services/pulseMesh';
import { StorageService } from '../../services/storage';
import { soundscapeEngine } from '../../services/soundscapes';
import type { ChatMessage, PeerInfo, PeerPresenceStatus } from '../../types/app';
import { PulsePeersList } from './pulse/PulsePeersList';
import { PulseChatView } from './pulse/PulseChatView';
import { persistPulseMessages } from './pulse/pulseHelpers';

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
  const [wsState, setWsState] = useState<'connecting' | 'connected' | 'local' | 'offline'>('connecting');
  const [peers, setPeers] = useState<PeerInfo[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [roomName, setRoomName] = useState('Local Network');
  const [myName, setMyName] = useState(settings.userName || 'Friend');
  const [myStatus, setMyStatus] = useState<PeerPresenceStatus>('online');
  const [myColor, setMyColor] = useState(AVATAR_COLORS[0]);
  const [myId, setMyId] = useState('peer_' + Math.random().toString(36).slice(2, 9));
  const [directPeer, setDirectPeer] = useState<{ id: string; name: string; color: string } | null>(null);

  const meshRef = useRef<PulseMeshClient | null>(null);

  useEffect(() => {
    onPeerCountChange?.(peers.length);
  }, [onPeerCountChange, peers.length]);

  useEffect(() => {
    let client: PulseMeshClient | null = null;
    (async () => {
      const data = await StorageService.get<{
        localFriend_id?: string;
        localFriend_name?: string;
        localFriend_room?: string;
        localFriend_color?: string;
        localFriend_status?: PeerPresenceStatus;
        localFriend_messages?: ChatMessage[];
      }>([
        'localFriend_id',
        'localFriend_name',
        'localFriend_room',
        'localFriend_color',
        'localFriend_status',
        'localFriend_messages'
      ]);

      const resolvedId =
        data.localFriend_id || 'peer_' + Math.random().toString(36).slice(2, 9) + '_' + Date.now().toString(36);
      if (!data.localFriend_id) await StorageService.set({ localFriend_id: resolvedId });

      const resolvedName = data.localFriend_name || settings.userName || 'Friend';
      const resolvedRoom =
        data.localFriend_room && data.localFriend_room !== 'Local WiFi' && data.localFriend_room !== 'Home Wi-Fi'
          ? data.localFriend_room
          : 'Local Network';
      const resolvedColor = data.localFriend_color || AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
      const resolvedStatus = data.localFriend_status || 'online';

      setMyId(resolvedId);
      setMyName(resolvedName);
      setRoomName(resolvedRoom);
      setMyColor(resolvedColor);
      setMyStatus(resolvedStatus);
      if (Array.isArray(data.localFriend_messages)) setMessages(data.localFriend_messages);

      client = new PulseMeshClient(
        {
          id: resolvedId,
          name: resolvedName,
          color: resolvedColor,
          roomName: resolvedRoom,
          status: resolvedStatus,
          statusMsg: 'Ready to collaborate'
        },
        {
          onPeersChange: (list) => setPeers(list),
          onWsStateChange: (st) => setWsState(st),
          onIncomingPing: (packet) => {
            soundscapeEngine.playChime('haptic');
            notify({
              title: `Ping from ${packet.senderName}`,
              message: packet.message || `${packet.senderName} sent you a direct ping.`,
              type: 'pulse',
              actionLabel: 'Chat',
              onAction: () => {
                setDirectPeer({ id: packet.senderId, name: packet.senderName, color: packet.senderColor });
                setSubTab('chat');
                setActiveNexusTab('pulse');
              }
            });
          },
          onIncomingChat: (msg) => {
            setMessages((prev) => {
              const next = [...prev, msg];
              persistPulseMessages(next);
              return next;
            });
            soundscapeEngine.playChime('marimba');
            notify({
              title: msg.isDirect ? `Direct message from ${msg.senderName}` : `Message from ${msg.senderName}`,
              message: msg.text || (msg.image ? '[Photo Attachment]' : 'New message'),
              type: 'pulse',
              actionLabel: 'Open',
              onAction: () => {
                setDirectPeer(msg.isDirect ? { id: msg.senderId, name: msg.senderName, color: msg.senderColor } : null);
                setSubTab('chat');
                setActiveNexusTab('pulse');
              }
            });
          }
        }
      );

      meshRef.current = client;
      client.start();
    })();

    return () => {
      client?.stop();
    };
  }, []);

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

  const handleSendChat = (text: string, image: string | null) => {
    const msg: ChatMessage = {
      id: 'msg_' + Date.now(),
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
    meshRef.current?.broadcast('chat', {
      targetPeerId: directPeer?.id || null,
      targetPeerName: directPeer?.name || null,
      text,
      image
    });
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
                if (val.trim()) {
                  setRoomName(val.trim());
                  StorageService.set({ localFriend_room: val.trim() });
                  meshRef.current?.updateIdentity({ roomName: val.trim() });
                }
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
          <Tooltip title="Refresh peers">
            <IconButton
              size="small"
              onClick={() => {
                meshRef.current?.broadcast('join');
                notify({ title: 'Pulse Broadcast', message: `Announced presence to #${roomName}`, type: 'info', recordHistory: false, duration: 2400 });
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
                      if (val.trim()) {
                        setMyName(val.trim());
                        StorageService.set({ localFriend_name: val.trim() });
                        meshRef.current?.updateIdentity({ name: val.trim() });
                      }
                    }
                  })
                }
              >
                <EditRoundedIcon sx={{ fontSize: 13 }} />
              </IconButton>
            </Box>
            <Typography sx={{ display: 'block', fontSize: 11 }} variant="caption" color="text.secondary" noWrap>
              Broadcasting on {roomName}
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
                onClick={() => {
                  setMyStatus(st.value);
                  StorageService.set({ localFriend_status: st.value });
                  meshRef.current?.updateIdentity({ status: st.value });
                }}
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
            meshRef.current?.broadcast('ping', {
              targetPeerId: peer.id,
              targetPeerName: peer.name,
              message: `${myName} sent you a direct ping.`
            });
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
