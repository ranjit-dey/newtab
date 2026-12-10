import React from 'react';
import { Box, Chip, Typography, keyframes } from '@mui/material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import AppsRoundedIcon from '@mui/icons-material/AppsRounded';
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded';
import ViewAgendaRoundedIcon from '@mui/icons-material/ViewAgendaRounded';
import TimerRoundedIcon from '@mui/icons-material/TimerRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import MusicNoteRoundedIcon from '@mui/icons-material/MusicNoteRounded';
import ChatBubbleRoundedIcon from '@mui/icons-material/ChatBubbleRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';

const gentleFloat = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
`;

const softPulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.72; }
  50% { transform: scale(1.08); opacity: 1; }
`;

const shimmerSlide = keyframes`
  0% { transform: translateX(-8px); opacity: 0.55; }
  50% { transform: translateX(6px); opacity: 1; }
  100% { transform: translateX(-8px); opacity: 0.55; }
`;

const eqWave = keyframes`
  0%, 100% { transform: scaleY(0.45); }
  50% { transform: scaleY(1); }
`;

export const OnboardingArtwork: React.FC<{ step: number }> = ({ step }) => {
  if (step === 0) {
    return (
      <Box
        sx={(theme) => ({
          position: 'relative',
          height: 158,
          borderRadius: '26px',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: theme.md3.surfaceContainerHigh,
          backgroundImage: `radial-gradient(circle at 25% 25%, ${theme.md3.primaryContainer}cc 0%, transparent 58%), radial-gradient(circle at 80% 78%, ${theme.md3.secondaryContainer}bb 0%, transparent 55%)`
        })}
      >
        <Box
          sx={(theme) => ({
            position: 'absolute',
            width: 112,
            height: 112,
            borderRadius: '34px',
            bgcolor: theme.md3.primaryContainer,
            opacity: 0.45,
            animation: `${softPulse} 4.2s ease-in-out infinite`
          })}
        />
        <Box
          sx={(theme) => ({
            position: 'relative',
            width: 72,
            height: 72,
            borderRadius: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            boxShadow: '0 14px 32px rgba(0,0,0,0.22)',
            animation: `${gentleFloat} 3.6s ease-in-out infinite`
          })}
        >
          <AutoAwesomeRoundedIcon sx={{ fontSize: 34 }} />
        </Box>
      </Box>
    );
  }

  if (step === 1) {
    return (
      <Box
        sx={(theme) => ({
          height: 158,
          borderRadius: '26px',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1.25,
          bgcolor: theme.md3.surfaceContainerHigh
        })}
      >
        <Chip
          icon={<AccessTimeRoundedIcon sx={{ fontSize: 16 }} />}
          label="10:30 AM • Good morning"
          size="small"
          sx={(theme) => ({
            fontWeight: 700,
            bgcolor: theme.md3.secondaryContainer,
            color: theme.md3.onSecondaryContainer,
            animation: `${gentleFloat} 3.8s ease-in-out infinite`
          })}
        />
        <Box
          sx={(theme) => ({
            width: '86%',
            height: 40,
            px: 1.75,
            borderRadius: '999px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            bgcolor: theme.md3.surfaceContainer,
            border: `1px solid ${theme.md3.outlineVariant}`
          })}
        >
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
            Search web, ask AI, or type 125 * 4...
          </Typography>
          <Box
            sx={(theme) => ({
              width: 26,
              height: 26,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: theme.palette.primary.main,
              color: theme.palette.primary.contrastText
            })}
          >
            <SearchRoundedIcon sx={{ fontSize: 15 }} />
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {[0, 1, 2, 3].map((idx) => (
            <Box
              key={idx}
              sx={(theme) => ({
                width: 28,
                height: 28,
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: idx === 1 ? theme.md3.primaryContainer : theme.md3.surfaceContainer,
                color: idx === 1 ? theme.md3.onPrimaryContainer : 'text.secondary',
                animation: `${gentleFloat} ${3 + idx * 0.35}s ease-in-out infinite`
              })}
            >
              <AppsRoundedIcon sx={{ fontSize: 15 }} />
            </Box>
          ))}
        </Box>
      </Box>
    );
  }

  if (step === 2) {
    return (
      <Box
        sx={(theme) => ({
          height: 158,
          borderRadius: '26px',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 1.25,
          bgcolor: theme.md3.surfaceContainerHigh
        })}
      >
        <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'center' }}>
          {['Work', 'Personal', 'Shopping'].map((tab, i) => (
            <Chip
              key={tab}
              size="small"
              label={tab}
              sx={(theme) => ({
                height: 24,
                fontSize: '0.72rem',
                fontWeight: i === 0 ? 700 : 500,
                bgcolor: i === 0 ? theme.md3.primaryContainer : theme.md3.surfaceContainer,
                color: i === 0 ? theme.md3.onPrimaryContainer : 'text.secondary'
              })}
            />
          ))}
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25, width: '90%', mx: 'auto' }}>
          {[
            { title: 'Daily Tools', icon: <ViewAgendaRoundedIcon sx={{ fontSize: 15 }} />, anim: true },
            { title: 'Reading List', icon: <BookmarkRoundedIcon sx={{ fontSize: 15 }} />, anim: false }
          ].map((board) => (
            <Box
              key={board.title}
              sx={(theme) => ({
                p: 1.25,
                borderRadius: '16px',
                bgcolor: theme.md3.surfaceContainer,
                display: 'flex',
                flexDirection: 'column',
                gap: 0.75
              })}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                {board.icon}
                <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.7rem' }}>
                  {board.title}
                </Typography>
              </Box>
              <Box
                sx={(theme) => ({
                  height: 18,
                  borderRadius: '8px',
                  bgcolor: board.anim ? theme.md3.primaryContainer : theme.md3.surfaceContainerHighest,
                  animation: board.anim ? `${shimmerSlide} 3.2s ease-in-out infinite` : 'none'
                })}
              />
            </Box>
          ))}
        </Box>
      </Box>
    );
  }

  if (step === 3) {
    return (
      <Box
        sx={(theme) => ({
          height: 158,
          borderRadius: '26px',
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          bgcolor: theme.md3.surfaceContainerHigh
        })}
      >
        <Box
          sx={(theme) => ({
            width: 78,
            height: 78,
            borderRadius: '50%',
            border: `4px solid ${theme.palette.primary.main}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: theme.md3.surfaceContainer,
            animation: `${softPulse} 3.8s ease-in-out infinite`
          })}
        >
          <TimerRoundedIcon color="primary" sx={{ fontSize: 22 }} />
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.72rem' }}>
            25:00
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box
            sx={(theme) => ({
              px: 1.5,
              py: 0.85,
              borderRadius: '14px',
              bgcolor: theme.md3.secondaryContainer,
              color: theme.md3.onSecondaryContainer,
              display: 'flex',
              alignItems: 'center',
              gap: 0.75
            })}
          >
            <CheckCircleRoundedIcon sx={{ fontSize: 16 }} />
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
              Today&apos;s Top Goal
            </Typography>
          </Box>
          <Box
            sx={(theme) => ({
              px: 1.5,
              py: 0.85,
              borderRadius: '14px',
              bgcolor: theme.md3.surfaceContainer,
              display: 'flex',
              alignItems: 'center',
              gap: 1
            })}
          >
            <MusicNoteRoundedIcon color="primary" sx={{ fontSize: 16 }} />
            <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: 14 }}>
              {[0, 0.2, 0.4, 0.15].map((delay, i) => (
                <Box
                  key={i}
                  sx={(theme) => ({
                    width: 3,
                    height: 14,
                    borderRadius: '2px',
                    bgcolor: theme.palette.primary.main,
                    transformOrigin: 'bottom',
                    animation: `${eqWave} 1.2s ease-in-out ${delay}s infinite`
                  })}
                />
              ))}
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              Gentle Rain
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={(theme) => ({
        position: 'relative',
        height: 158,
        borderRadius: '26px',
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        bgcolor: theme.md3.surfaceContainerHigh
      })}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, maxWidth: '78%' }}>
        <Box
          sx={(theme) => ({
            px: 1.5,
            py: 0.85,
            borderRadius: '16px 16px 16px 4px',
            bgcolor: theme.md3.surfaceContainer,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            animation: `${gentleFloat} 3.6s ease-in-out infinite`
          })}
        >
          <ChatBubbleRoundedIcon color="primary" sx={{ fontSize: 15 }} />
          <Typography variant="caption" sx={{ fontWeight: 600 }}>
            &ldquo;Shared a link while you were away!&rdquo;
          </Typography>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ pl: 0.5, fontSize: '0.7rem' }}>
          Delivered automatically as soon as you&apos;re online
        </Typography>
      </Box>

      {/* Bottom-right mini dock illustration */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Box
          sx={(theme) => ({
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            px: 1,
            py: 0.6,
            borderRadius: '999px',
            bgcolor: theme.md3.surfaceContainer,
            border: `1px solid ${theme.md3.outlineVariant}`,
            boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
            animation: `${softPulse} 3.2s ease-in-out infinite`
          })}
        >
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#22c55e' }} />
          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.7rem' }}>
            Pulse
          </Typography>
          <Chip
            size="small"
            icon={<HomeRoundedIcon sx={{ fontSize: 13 }} />}
            label="New Tab"
            sx={(theme) => ({
              height: 22,
              fontSize: '0.68rem',
              fontWeight: 700,
              bgcolor: theme.md3.primaryContainer,
              color: theme.md3.onPrimaryContainer
            })}
          />
        </Box>
      </Box>
    </Box>
  );
};
