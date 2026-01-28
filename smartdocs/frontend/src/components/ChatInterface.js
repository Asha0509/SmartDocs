import React, { useState, useEffect, useRef } from 'react';
import {
  Paper, Box, TextField, Button, Typography, List, ListItem,
  Chip, CircularProgress, Alert, Divider, IconButton, Tooltip
} from '@mui/material';
import { Send, Clear, Psychology } from '@mui/icons-material';
import { chatAPI } from '../services/api';

function ChatInterface({ selectedSession, onSessionChange, refreshTrigger }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (selectedSession) {
      loadSessionHistory(selectedSession);
      setCurrentSession(selectedSession);
    }
  }, [selectedSession]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadSessionHistory = async (sessionId) => {
    try {
      const response = await chatAPI.getHistory(sessionId);
      setMessages(response.data.history || []);
    } catch (err) {
      console.error('Failed to load session history');
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);
    setError('');

    // Add user message immediately
    const newUserMessage = {
      message_type: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, newUserMessage]);

    try {
      const response = await chatAPI.sendMessage(userMessage, currentSession);
      const { answer, citations, session_id, confidence_score, reasoning_analysis } = response.data;

      // Update session if new one was created
      if (!currentSession && session_id) {
        setCurrentSession(session_id);
        onSessionChange?.(session_id);
      }

      // Add assistant message
      const assistantMessage = {
        message_type: 'assistant',
        content: answer,
        timestamp: new Date().toISOString(),
        confidence_score,
        citations,
        reasoning_analysis
      };
      setMessages(prev => [...prev, assistantMessage]);

    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to send message');
      // Remove the user message if request failed
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setCurrentSession(null);
    onSessionChange?.(null);
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getConfidenceColor = (score) => {
    if (score >= 0.8) return 'success';
    if (score >= 0.5) return 'warning';
    return 'error';
  };

  return (
    <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            Chat with Documents
          </Typography>
          <Tooltip title="Clear Chat">
            <IconButton onClick={clearChat} size="small">
              <Clear />
            </IconButton>
          </Tooltip>
        </Box>
        {currentSession && (
          <Typography variant="body2" color="text.secondary">
            Session: {currentSession}
          </Typography>
        )}
      </Box>

      {/* Messages */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', p: 1 }}>
        {messages.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Psychology sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Start a conversation
            </Typography>
            <Typography color="text.secondary">
              Ask questions about your uploaded documents
            </Typography>
          </Box>
        ) : (
          <List>
            {messages.map((message, index) => (
              <ListItem key={index} sx={{ flexDirection: 'column', alignItems: 'stretch', py: 1 }}>
                <Box sx={{
                  alignSelf: message.message_type === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  bgcolor: message.message_type === 'user' ? 'primary.main' : 'grey.100',
                  color: message.message_type === 'user' ? 'white' : 'text.primary',
                  p: 2,
                  borderRadius: 2,
                  mb: 1
                }}>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                    {message.content}
                  </Typography>
                  
                  {message.message_type === 'assistant' && (
                    <Box sx={{ mt: 1 }}>
                      {message.confidence_score && (
                        <Chip
                          label={`Confidence: ${(message.confidence_score * 100).toFixed(0)}%`}
                          size="small"
                          color={getConfidenceColor(message.confidence_score)}
                          sx={{ mr: 1, mb: 1 }}
                        />
                      )}
                      
                      {message.reasoning_analysis?.reasoning_type && (
                        <Chip
                          label={message.reasoning_analysis.reasoning_type}
                          size="small"
                          variant="outlined"
                          sx={{ mr: 1, mb: 1 }}
                        />
                      )}
                      
                      {message.citations && message.citations.length > 0 && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Sources:
                          </Typography>
                          {message.citations.map((citation, idx) => (
                            <Chip
                              key={idx}
                              label={citation.document || `Source ${idx + 1}`}
                              size="small"
                              variant="outlined"
                              sx={{ ml: 0.5, mt: 0.5 }}
                            />
                          ))}
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>
                
                <Typography variant="caption" color="text.secondary" sx={{
                  alignSelf: message.message_type === 'user' ? 'flex-end' : 'flex-start',
                  mr: message.message_type === 'user' ? 1 : 0,
                  ml: message.message_type === 'assistant' ? 1 : 0
                }}>
                  {formatTimestamp(message.timestamp)}
                </Typography>
              </ListItem>
            ))}
            {loading && (
              <ListItem>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={16} />
                  <Typography variant="body2" color="text.secondary">
                    Thinking...
                  </Typography>
                </Box>
              </ListItem>
            )}
          </List>
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ m: 1 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Input */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder="Ask a question about your documents..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <Button
            variant="contained"
            onClick={handleSend}
            disabled={!input.trim() || loading}
            sx={{ minWidth: 'auto', px: 2 }}
          >
            <Send />
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

export default ChatInterface;
