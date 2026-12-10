import React from 'react';
import { Avatar, Badge, Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import WifiRoundedIcon from '@mui/icons-material/WifiRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import type { PeerInfo } from '../../../types/app';

interface PulsePeersListProps {
  peers: PeerInfo[];
  roomName: string;
  onPingPeer: (peer: PeerInfo) => void;
  onChatPeer: (peer: PeerInfo) => void;
}

export const PulsePeersList: React.FC<PulsePeersListProps> = ({
  peers,
  roomName,
  onPingPeer,
  onChatPeer
}) => (
  <Stack spacing={1} sx={{ maxHeight: 280, overflowY: 'auto' }}>
    {peers.length === 0 ? (
      <Box
        sx={(theme) => ({
          textAlign: 'center',
          py: 3.5,
          px: 2,
          borderRadius: '22px',
          bgcolor: theme.md3.surfaceContainer
        })}
      >
        <WifiRoundedIcon color="primary" sx={{ fontSize: 28, mb: 0.5, opacity: 0.75 }} />
        <Typography sx={{ fontWeight: 600 }} variant="body2">
          No peers on &ldquo;{roomName}&rdquo; yet
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Open New Tab on another profile or device on this Wi-Fi.
        </Typography>
      </Box>
    ) : (
      peers.map((peer) => (
        <Box
          key={peer.id}
          sx={(theme) => ({
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1.35,
            borderRadius: '20px',
            bgcolor: theme.md3.surfaceContainer
          })}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
            <Badge
              variant="dot"
              color={peer.status === 'online' ? 'success' : peer.status === 'focus' ? 'primary' : 'warning'}
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
              <Avatar sx={{ width: 34, height: 34, bgcolor: peer.avatarColor, fontSize: 13, fontWeight: 700 }}>
                {peer.name.charAt(0).toUpperCase()}
              </Avatar>
            </Badge>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600 }} variant="body2" noWrap>
                {peer.name}
              </Typography>
              <Typography sx={{ display: 'block' }} variant="caption" color="text.secondary" noWrap>
                {peer.statusMsg || peer.status}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <Tooltip title={`Ping ${peer.name}`}>
              <IconButton
                size="small"
                onClick={() => onPingPeer(peer)}
                sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh })}
              >
                <NotificationsActiveRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title={`Chat with ${peer.name}`}>
              <IconButton
                size="small"
                onClick={() => onChatPeer(peer)}
                sx={(theme) => ({
                  bgcolor: theme.md3.primaryContainer,
                  color: theme.md3.onPrimaryContainer
                })}
              >
                <ChatBubbleOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      ))
    )}
  </Stack>
);
