import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Avatar,
  Box,
  Chip,
  IconButton,
  MenuItem,
  Select,
  Tab,
  Tabs,
  Tooltip,
  Typography
} from '@mui/material';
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
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 1,
          borderRadius: 2,
          bgcolor: 'action.hover'
        }}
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
          sx={{ fontWeight: 600, cursor: 'pointer' }}
        />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Chip
            label={statusChipLabel}
            size="small"
            color={wsState === 'connected' ? 'success' : wsState === 'connecting' ? 'warning' : 'default'}
            sx={{ height: 22, fontSize: 11, fontWeight: 700 }}
          />
          <Tooltip title="Refresh peers">
            <IconButton
              size="small"
              onClick={() => {
                meshRef.current?.broadcast('join');
                notify({ title: 'Pulse Broadcast', message: `Announced presence to #${roomName}`, type: 'info', recordHistory: false, duration: 2400 });
              }}
            >
              <RefreshRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 1.25,
          borderRadius: 2,
          bgcolor: 'action.hover',
          gap: 1
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Avatar sx={{ width: 34, height: 34, bgcolor: myColor, fontSize: 14, fontWeight: 700 }}>
            {myName.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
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
            <Typography sx={{ display: 'block', fontSize: 10.5 }} variant="caption" color="text.secondary" noWrap>
              Broadcasting on {roomName}
            </Typography>
          </Box>
        </Box>

        <Select
          size="small"
          value={myStatus}
          onChange={(e) => {
            const st = e.target.value as PeerPresenceStatus;
            setMyStatus(st);
            StorageService.set({ localFriend_status: st });
            meshRef.current?.updateIdentity({ status: st });
          }}
          sx={{ fontSize: 12, height: 30, minWidth: 105 }}
        >
          <MenuItem value="online">Online</MenuItem>
          <MenuItem value="focus">Deep Focus</MenuItem>
          <MenuItem value="break">Break</MenuItem>
          <MenuItem value="away">Away</MenuItem>
        </Select>
      </Box>

      <Tabs value={subTab} onChange={(_, v) => setSubTab(v)} variant="fullWidth" sx={{ minHeight: 34 }}>
        <Tab value="peers" icon={<PeopleOutlineRoundedIcon sx={{ fontSize: 16 }} />} iconPosition="start" label={`Peers (${peers.length})`} sx={{ minHeight: 34 }} />
        <Tab value="chat" icon={<ChatBubbleOutlineRoundedIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="Local Chat" sx={{ minHeight: 34 }} />
      </Tabs>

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
