import React from 'react';
import ReactDOM from 'react-dom/client';
import { Box, Button, Typography } from '@mui/material';
import { NotificationProvider } from './context/NotificationContext';
import { AppProvider } from './context/AppContext';
import { App } from './App';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class RootErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected workspace rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            minHeight: '100vh',
            bgcolor: '#1b1117',
            color: '#f6ecf2',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
            textAlign: 'center',
            gap: 2
          }}
        >
          <Typography sx={{ fontWeight: 700 }} variant="h5">
            New Tab Encountered a Recovery State
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.75, maxWidth: 460 }}>
            {this.state.message}
          </Typography>
          <Button variant="contained" onClick={() => window.location.reload()}>
            Reload Workspace
          </Button>
        </Box>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <NotificationProvider>
        <AppProvider>
          <App />
        </AppProvider>
      </NotificationProvider>
    </RootErrorBoundary>
  </React.StrictMode>
);
