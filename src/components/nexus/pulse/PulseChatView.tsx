import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputBase,
  Paper,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import ImageRoundedIcon from '@mui/icons-material/ImageRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import type { ChatMessage } from '../../../types/app';
import { compressChatImage, type PendingChatImage } from './pulseHelpers';

interface PulseChatViewProps {
  myId: string;
  roomName: string;
  directPeer: { id: string; name: string; color: string } | null;
  messages: ChatMessage[];
  onClearDirectPeer: () => void;
  onSendMessage: (text: string, imageDataUrl: string | null) => void;
}

export const PulseChatView: React.FC<PulseChatViewProps> = ({
  myId,
  roomName,
  directPeer,
  messages,
  onClearDirectPeer,
  onSendMessage
}) => {
  const [chatText, setChatText] = useState('');
  const [pendingImg, setPendingImg] = useState<PendingChatImage | null>(null);
  const [lightbox, setLightbox] = useState<{ open: boolean; src: string; caption: string }>({
    open: false,
    src: '',
    caption: ''
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const attachFile = async (file: File) => {
    const compressed = await compressChatImage(file);
    if (compressed) setPendingImg(compressed);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatText.trim();
    const image = pendingImg?.dataUrl || null;
    if (!text && !image) return;
    onSendMessage(text, image);
    setChatText('');
    setPendingImg(null);
  };

  return (
    <>
      <Box
        sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) attachFile(f);
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 1.25,
            py: 0.75,
            borderRadius: 2,
            bgcolor: directPeer ? 'primary.main' : 'action.hover',
            color: directPeer ? 'primary.contrastText' : 'text.primary'
          }}
        >
          <Typography sx={{ fontWeight: 700 }} variant="caption">
            {directPeer ? `Direct 1-on-1 with ${directPeer.name}` : `Room Chat: #${roomName}`}
          </Typography>
          {directPeer && (
            <Button size="small" color="inherit" onClick={onClearDirectPeer} sx={{ py: 0, minHeight: 22, fontSize: 11 }}>
              All Peers
            </Button>
          )}
        </Box>

        <Stack spacing={1} sx={{ height: 220, overflowY: 'auto', p: 1, borderRadius: 2, bgcolor: 'action.hover' }}>
          {messages.length === 0 ? (
            <Typography variant="caption" color="text.secondary" sx={{ m: 'auto', textAlign: 'center' }}>
              {directPeer ? `No direct messages with ${directPeer.name} yet.` : `Say hello to peers in #${roomName}!`}
            </Typography>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === myId;
              return (
                <Box
                  key={msg.id}
                  sx={{
                    alignSelf: isMe ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isMe ? 'flex-end' : 'flex-start'
                  }}
                >
                  {!isMe && (
                    <Typography sx={{ fontSize: 10 }} variant="caption" color="text.secondary">
                      {msg.senderName}
                    </Typography>
                  )}
                  {msg.text && (
                    <Paper
                      sx={{
                        px: 1.25,
                        py: 0.75,
                        borderRadius: 2,
                        bgcolor: isMe ? 'primary.main' : 'background.paper',
                        color: isMe ? 'primary.contrastText' : 'text.primary'
                      }}
                    >
                      <Typography sx={{ display: 'block' }} variant="caption">
                        {msg.text}
                      </Typography>
                    </Paper>
                  )}
                  {msg.image && (
                    <Box
                      component="img"
                      src={msg.image}
                      alt="Attachment"
                      onClick={() =>
                        setLightbox({
                          open: true,
                          src: msg.image!,
                          caption: isMe ? 'Photo sent by you' : `Photo from ${msg.senderName}`
                        })
                      }
                      sx={{
                        mt: 0.5,
                        maxWidth: 200,
                        maxHeight: 150,
                        borderRadius: 2,
                        cursor: 'pointer',
                        objectFit: 'cover'
                      }}
                    />
                  )}
                </Box>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </Stack>

        {pendingImg && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 1,
              py: 0.5,
              borderRadius: 1.5,
              bgcolor: 'action.selected'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box component="img" src={pendingImg.dataUrl} sx={{ width: 28, height: 28, borderRadius: 1, objectFit: 'cover' }} />
              <Typography variant="caption" noWrap>
                {pendingImg.name} ({pendingImg.sizeStr})
              </Typography>
            </Box>
            <IconButton size="small" onClick={() => setPendingImg(null)}>
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </Box>
        )}

        <Paper
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 0.75, py: 0.4, borderRadius: 2 }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) attachFile(f);
              e.target.value = '';
            }}
          />
          <Tooltip title="Attach image">
            <IconButton size="small" onClick={() => fileInputRef.current?.click()}>
              <ImageRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <InputBase
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            onPaste={(e) => {
              const items = e.clipboardData?.items;
              if (!items) return;
              for (let i = 0; i < items.length; i++) {
                if (items[i].type.includes('image')) {
                  const blob = items[i].getAsFile();
                  if (blob) {
                    e.preventDefault();
                    attachFile(blob);
                    break;
                  }
                }
              }
            }}
            placeholder={directPeer ? `Message ${directPeer.name}...` : 'Message room...'}
            sx={{ flex: 1, fontSize: 13 }}
          />
          <IconButton type="submit" size="small" color="primary">
            <SendRoundedIcon fontSize="small" />
          </IconButton>
        </Paper>
      </Box>

      <Dialog open={lightbox.open} onClose={() => setLightbox((l) => ({ ...l, open: false }))} maxWidth="md">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1.25 }}>
          <Typography sx={{ fontWeight: 700 }} variant="subtitle2">
            {lightbox.caption}
          </Typography>
          <IconButton size="small" onClick={() => setLightbox((l) => ({ ...l, open: false }))}>
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box component="img" src={lightbox.src} alt="Enlarged" sx={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: 2 }} />
        </DialogContent>
      </Dialog>
    </>
  );
};
