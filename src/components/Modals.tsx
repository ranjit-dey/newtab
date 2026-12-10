import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grow,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import MyLocationRoundedIcon from '@mui/icons-material/MyLocationRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { useApp } from '../context/AppContext';
import { useNotify } from '../context/NotificationContext';
import { searchCities, type CitySearchResult } from '../services/weather';
import { StorageService } from '../services/storage';

const m3DialogProps = {
  paper: {
    sx: { borderRadius: '28px', p: 0.5 }
  }
};

const m3FieldSx = { '& .MuiOutlinedInput-root': { borderRadius: '18px' } };

export const AddLinkDialog: React.FC = () => {
  const { addLinkModal, closeAddLinkModal, addBookmark, addQuickDockLink } = useApp();
  const { notify } = useNotify();

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  useEffect(() => {
    if (addLinkModal.open) {
      setTitle('');
      setUrl('');
    }
  }, [addLinkModal.open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl) {
      notify({ title: 'URL Required', message: 'Please enter a website address.', type: 'warning' });
      return;
    }
    const label = title.trim() || cleanUrl.replace(/^https?:\/\//i, '').split('/')[0];
    if (addLinkModal.boardId === 'quick_dock') {
      addQuickDockLink(label, cleanUrl);
      notify({ title: 'Shortcut Added', message: `"${label}" pinned below search bar.`, type: 'success' });
    } else {
      addBookmark(addLinkModal.boardId, label, cleanUrl);
      notify({ title: 'Shortcut Added', message: `"${label}" added to board.`, type: 'success' });
    }
    closeAddLinkModal();
  };

  return (
    <Dialog open={addLinkModal.open} onClose={closeAddLinkModal} maxWidth="xs" fullWidth slots={{ transition: Grow }} slotProps={m3DialogProps}>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Typography sx={{ fontWeight: 700 }} variant="h6">
            Add Quick Shortcut
          </Typography>
          <IconButton
            size="small"
            onClick={closeAddLinkModal}
            sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh })}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 0.75 }}>
            <TextField
              autoFocus
              label="Title / Name"
              placeholder="e.g. GitHub, Linear, Figma"
              size="small"
              fullWidth
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              sx={m3FieldSx}
            />
            <TextField
              label="Website URL"
              placeholder="e.g. https://github.com"
              size="small"
              fullWidth
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              sx={m3FieldSx}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeAddLinkModal} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained">
            Add Shortcut
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export const CityPickerDialog: React.FC = () => {
  const { cityPickerOpen, setCityPickerOpen, refreshWeather } = useApp();
  const { notify } = useNotify();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!cityPickerOpen) return;
    setQuery('');
    setResults([]);
  }, [cityPickerOpen]);

  useEffect(() => {
    const clean = query.trim();
    if (clean.length < 2) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const id = window.setTimeout(async () => {
      const list = await searchCities(clean);
      if (!cancelled) {
        setResults(list);
        setLoading(false);
      }
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [query]);

  const selectCity = async (city: CitySearchResult) => {
    await StorageService.set({
      customLocation: { lat: city.latitude, lon: city.longitude, name: city.name }
    });
    await refreshWeather();
    notify({ title: 'Weather Updated', message: `Location set to ${city.name}.`, type: 'success' });
    setCityPickerOpen(false);
  };

  const resetToAuto = async () => {
    await StorageService.remove(['customLocation']);
    await refreshWeather();
    notify({ title: 'Auto-Detect Enabled', message: 'Location switched back to automatic IP detection.', type: 'info' });
    setCityPickerOpen(false);
  };

  return (
    <Dialog open={cityPickerOpen} onClose={() => setCityPickerOpen(false)} maxWidth="xs" fullWidth slots={{ transition: Grow }} slotProps={m3DialogProps}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
        <Typography sx={{ fontWeight: 700 }} variant="h6">
          Weather Location
        </Typography>
        <IconButton
          size="small"
          onClick={() => setCityPickerOpen(false)}
          sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh })}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={1.5} sx={{ mt: 0.5 }}>
          <TextField
            autoFocus
            size="small"
            fullWidth
            placeholder="Search any city (e.g. Tokyo, London, Mumbai)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            sx={m3FieldSx}
          />
          <Button
            size="small"
            startIcon={<MyLocationRoundedIcon fontSize="small" />}
            onClick={resetToAuto}
            sx={(theme) => ({
              alignSelf: 'flex-start',
              bgcolor: theme.md3.secondaryContainer,
              color: theme.md3.onSecondaryContainer
            })}
          >
            Use Auto-Detected Location
          </Button>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress size={22} />
            </Box>
          ) : (
            <List dense sx={{ maxHeight: 240, overflowY: 'auto' }}>
              {results.map((c, i) => (
                <ListItemButton
                  key={`${c.latitude}-${c.longitude}-${i}`}
                  onClick={() => selectCity(c)}
                  sx={(theme) => ({
                    borderRadius: '18px',
                    mb: 0.5,
                    '&:hover': { bgcolor: theme.md3.surfaceContainerHigh }
                  })}
                >
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <LocationOnRoundedIcon fontSize="small" color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary={c.name}
                    secondary={[c.admin1, c.country].filter(Boolean).join(', ')}
                  />
                </ListItemButton>
              ))}
              {query.trim().length >= 2 && results.length === 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 2, textAlign: 'center' }}>
                  No matching cities found.
                </Typography>
              )}
            </List>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export const PromptConfirmDialog: React.FC = () => {
  const { promptModal, closePrompt } = useApp();
  const [value, setValue] = useState('');

  useEffect(() => {
    if (promptModal.open) {
      setValue(promptModal.defaultValue || '');
    }
  }, [promptModal.open, promptModal.defaultValue]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const cb = promptModal.onConfirm;
    closePrompt();
    cb(value);
  };

  return (
    <Dialog open={promptModal.open} onClose={closePrompt} maxWidth="xs" fullWidth slots={{ transition: Grow }} slotProps={m3DialogProps}>
      <Box component="form" onSubmit={handleConfirm}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Stack sx={{ alignItems: 'center' }} direction="row" spacing={1}>
            {promptModal.isDanger ? (
              <WarningAmberRoundedIcon color="error" fontSize="small" />
            ) : (
              <EditRoundedIcon color="primary" fontSize="small" />
            )}
            <Typography sx={{ fontWeight: 700 }} variant="h6">
              {promptModal.title}
            </Typography>
          </Stack>
          <IconButton
            size="small"
            onClick={closePrompt}
            sx={(theme) => ({ bgcolor: theme.md3.surfaceContainerHigh })}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: promptModal.isConfirm ? 0 : 2 }}>
            {promptModal.message}
          </Typography>
          {!promptModal.isConfirm && (
            <TextField
              autoFocus
              size="small"
              fullWidth
              value={value}
              onChange={(e) => setValue(e.target.value)}
              sx={m3FieldSx}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closePrompt} color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color={promptModal.isDanger ? 'error' : 'primary'}
          >
            {promptModal.isConfirm ? 'Confirm' : 'Save'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
