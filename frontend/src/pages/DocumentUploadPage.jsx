import React, { useState } from 'react';
import {
  Typography, 
  Button, 
  Card, 
  CardContent, 
  TextField, 
  Box, 
  Alert,
  LinearProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { documentService } from '../services/api';

const DocumentUploadPage = () => {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadMethod, setUploadMethod] = useState('file');
  const [textContent, setTextContent] = useState('');

  const navigate = useNavigate();

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    
    if (!title.trim()) {
      setError('Please enter a document title');
      return;
    }

    if (uploadMethod === 'file' && !file) {
      setError('Please select a file to upload');
      return;
    }

    if (uploadMethod === 'text' && !textContent.trim()) {
      setError('Please enter document content');
      return;
    }

    setLoading(true);

    try {
      if (uploadMethod === 'file') {
        const formData = new FormData();
        formData.append('title', title);
        formData.append('file', file);

        const response = await documentService.uploadDocument(formData);

        setSuccess('Document uploaded successfully!');
        setTimeout(() => {
          navigate(`/quiz/${response.data.id}`);
        }, 1500);
      } else {
        const response = await documentService.uploadTextDocument({
          title,
          content: textContent
        });

        setSuccess('Document uploaded successfully!');
        setTimeout(() => {
          navigate(`/quiz/${response.data.id}`);
        }, 1500);
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.detail || 'Failed to upload document. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Upload Financial Document
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={4} align="center">
        Upload investment reports, research papers, or other financial documents to create personalized quizzes
      </Typography>

      <Card sx={{ maxWidth: 600, mx: 'auto', p: 3 }}>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Document Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              margin="normal"
              required
            />

            <FormControl fullWidth margin="normal">
              <InputLabel>Upload Method</InputLabel>
              <Select
                value={uploadMethod}
                label="Upload Method"
                onChange={(e) => setUploadMethod(e.target.value)}
              >
                <MenuItem value="file">Upload File (PDF)</MenuItem>
                <MenuItem value="text">Paste Text Content</MenuItem>
              </Select>
            </FormControl>

            {uploadMethod === 'file' ? (
              <Box mt={2}>
                <input
                  accept=".pdf"
                  style={{ display: 'none' }}
                  id="raised-button-file"
                  type="file"
                  onChange={handleFileChange}
                />
                <label htmlFor="raised-button-file">
                  <Button 
                    variant="outlined" 
                    component="span" 
                    fullWidth
                  >
                    {file ? file.name : 'Choose PDF File'}
                  </Button>
                </label>
                <Typography variant="caption" color="textSecondary" mt={1} display="block">
                  Supported formats: PDF
                </Typography>
              </Box>
            ) : (
              <TextField
                fullWidth
                label="Document Content"
                multiline
                rows={6}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                margin="normal"
                placeholder="Paste your financial document content here..."
              />
            )}

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mt: 2 }}>
                {success}
              </Alert>
            )}

            {loading && <LinearProgress sx={{ mt: 2 }} />}

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              sx={{ mt: 3 }}
              disabled={loading}
            >
              {loading ? 'Uploading...' : 'Upload Document'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default DocumentUploadPage;