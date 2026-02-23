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
    <Box sx={{ py: 4 }} className="fade-in">
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ color: '#E5E7EB' }}>
        Upload Financial Document
      </Typography>
      <Typography variant="body1" color="textSecondary" mb={4} align="center" sx={{ color: '#D1D5DB' }}>
        Upload investment reports, research papers, or other financial documents to create personalized quizzes
      </Typography>

      <Card sx={{ 
        maxWidth: 600, 
        mx: 'auto', 
        p: 3,
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(12px)',
        '-webkit-backdrop-filter': 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '16px',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
      }}>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Document Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              margin="normal"
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  background: 'rgba(255, 255, 255, 0.08)',
                  backdropFilter: 'blur(10px)',
                  '-webkit-backdrop-filter': 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px',
                  color: '#E5E7EB',
                  '& fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#4F46E5',
                    boxShadow: '0 0 0 3px rgba(79, 70, 229, 0.3)',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(229, 231, 235, 0.7)',
                  '&.Mui-focused': {
                    color: '#4F46E5',
                  },
                },
              }}
            />

            <FormControl fullWidth margin="normal" sx={{
              '& .MuiOutlinedInput-root': {
                background: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(10px)',
                '-webkit-backdrop-filter': 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '12px',
                color: '#E5E7EB',
                '& fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#4F46E5',
                  boxShadow: '0 0 0 3px rgba(79, 70, 229, 0.3)',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'rgba(229, 231, 235, 0.7)',
                '&.Mui-focused': {
                  color: '#4F46E5',
                },
              },
            }}>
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
                    sx={{ 
                      color: '#4F46E5', 
                      borderColor: 'rgba(79, 70, 229, 0.5)',
                      background: 'rgba(79, 70, 229, 0.1)',
                      backdropFilter: 'blur(10px)',
                      '-webkit-backdrop-filter': 'blur(10px)',
                      borderRadius: '12px',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                    }}
                  >
                    {file ? file.name : 'Choose PDF File'}
                  </Button>
                </label>
                <Typography variant="caption" color="textSecondary" mt={1} display="block" sx={{ color: '#D1D5DB' }}>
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
                sx={{
                  '& .MuiOutlinedInput-root': {
                    background: 'rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(10px)',
                    '-webkit-backdrop-filter': 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '12px',
                    color: '#E5E7EB',
                    '& fieldset': {
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#4F46E5',
                      boxShadow: '0 0 0 3px rgba(79, 70, 229, 0.3)',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: 'rgba(229, 231, 235, 0.7)',
                    '&.Mui-focused': {
                      color: '#4F46E5',
                    },
                  },
                }}
              />
            )}

            {error && (
              <Alert severity="error" sx={{ mt: 2, background: 'rgba(239, 68, 68, 0.2)', backdropFilter: 'blur(10px)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mt: 2, background: 'rgba(34, 197, 94, 0.2)', backdropFilter: 'blur(10px)', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                {success}
              </Alert>
            )}

            {loading && <LinearProgress sx={{ mt: 2, background: 'rgba(255, 255, 255, 0.1)', borderRadius: '10px' }} />}

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              sx={{ 
                mt: 3, 
                background: 'linear-gradient(45deg, #4F46E5, #06B6D4)', 
                color: 'white',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(79, 70, 229, 0.4)',
                }
              }}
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