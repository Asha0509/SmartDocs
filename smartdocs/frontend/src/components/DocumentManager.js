import React, { useState, useEffect } from 'react';
import {
  Paper, Typography, Box, Button, List, ListItem, ListItemText,
  ListItemSecondaryAction, IconButton, LinearProgress, Alert,
  Chip, Divider
} from '@mui/material';
import { Upload, Delete, Description, CloudUpload } from '@mui/icons-material';
import { documentAPI, systemAPI } from '../services/api';

function DocumentManager({ onDocumentChange }) {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDocuments();
    loadStats();
  }, []);

  const loadDocuments = async () => {
    try {
      const response = await documentAPI.list();
      setDocuments(response.data);
    } catch (err) {
      setError('Failed to load documents');
    }
  };

  const loadStats = async () => {
    try {
      const response = await systemAPI.getStats();
      setStats(response.data);
    } catch (err) {
      console.error('Failed to load stats');
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    setError('');

    try {
      await documentAPI.upload(file);
      await loadDocuments();
      await loadStats();
      onDocumentChange();
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm('Delete this document?')) return;

    try {
      await documentAPI.delete(docId);
      await loadDocuments();
      await loadStats();
      onDocumentChange();
    } catch (err) {
      setError('Failed to delete document');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getFileTypeColor = (type) => {
    const colors = {
      pdf: 'error',
      docx: 'primary',
      txt: 'secondary',
      md: 'success'
    };
    return colors[type] || 'default';
  };

  return (
    <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h6" gutterBottom>
        Document Library
      </Typography>

      {stats && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {stats.documents} documents • {stats.chunks} chunks
          </Typography>
        </Box>
      )}

      <input
        accept=".pdf,.docx,.txt,.md"
        style={{ display: 'none' }}
        id="file-upload"
        type="file"
        onChange={handleFileUpload}
      />
      <label htmlFor="file-upload">
        <Button
          variant="contained"
          component="span"
          startIcon={<CloudUpload />}
          disabled={uploading}
          fullWidth
          sx={{ mb: 2 }}
        >
          {uploading ? 'Uploading...' : 'Upload Document'}
        </Button>
      </label>

      {uploading && <LinearProgress sx={{ mb: 2 }} />}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Supported: PDF, DOCX, TXT, MD
      </Typography>

      <Divider sx={{ mb: 2 }} />

      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        {documents.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Description sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography color="text.secondary">
              No documents uploaded yet
            </Typography>
          </Box>
        ) : (
          <List dense>
            {documents.map((doc) => (
              <ListItem key={doc.id} sx={{ px: 0 }}>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" noWrap>
                        {doc.filename}
                      </Typography>
                      <Chip
                        label={doc.file_type.toUpperCase()}
                        size="small"
                        color={getFileTypeColor(doc.file_type)}
                      />
                    </Box>
                  }
                  secondary={formatDate(doc.upload_date)}
                />
                <ListItemSecondaryAction>
                  <IconButton
                    edge="end"
                    onClick={() => handleDelete(doc.id)}
                    size="small"
                  >
                    <Delete />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}
      </Box>
    </Paper>
  );
}

export default DocumentManager;
