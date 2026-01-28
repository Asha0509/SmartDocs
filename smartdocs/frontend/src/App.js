import React, { useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box, AppBar, Toolbar, Typography, Container } from '@mui/material';
import DocumentManager from './components/DocumentManager';
import ChatInterface from './components/ChatInterface';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' },
  },
});

function App() {
  const [selectedSession, setSelectedSession] = useState(null);
  const [refreshDocs, setRefreshDocs] = useState(0);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              SmartDocs - AI Document Chat
            </Typography>
          </Toolbar>
        </AppBar>
        
        <Container maxWidth="xl" sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, height: 'calc(100vh - 100px)' }}>
            <Box sx={{ width: '30%', minWidth: 300 }}>
              <DocumentManager 
                onDocumentChange={() => setRefreshDocs(prev => prev + 1)}
              />
            </Box>
            <Box sx={{ width: '70%' }}>
              <ChatInterface 
                selectedSession={selectedSession}
                onSessionChange={setSelectedSession}
                refreshTrigger={refreshDocs}
              />
            </Box>
          </Box>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;
