import axios from 'axios';

// Create an axios instance with base configuration
const apiClient = axios.create({
  baseURL: '/api/v1', // This will be proxied to the backend
  timeout: 60000, // Increased to 60 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Document-related API calls
export const documentService = {
  // Upload a document
  uploadDocument: async (formData) => {
    return apiClient.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Upload text document
  uploadTextDocument: async (data) => {
    return apiClient.post('/documents/upload-text', data);
  },

  // Get all documents
  getDocuments: async () => {
    return apiClient.get('/documents/');
  },

  // Get a specific document
  getDocument: async (documentId) => {
    return apiClient.get(`/documents/${documentId}`);
  },

  // Delete a document
  deleteDocument: async (documentId) => {
    return apiClient.delete(`/documents/${documentId}`);
  },
};

// Quiz-related API calls
export const quizService = {
  // Generate a quiz from a document
  generateQuiz: async (data) => {
    console.log('Sending quiz generation request:', data);
    try {
      const response = await apiClient.post('/quiz/generate', data);
      console.log('Quiz generation response:', response);
      return response;
    } catch (error) {
      console.error('Quiz generation error:', error);
      throw error;
    }
  },

  // Submit quiz answers
  submitQuiz: async (quizId, data) => {
    return apiClient.post(`/quiz/submit/${quizId}`, data);
  },

  // Get quiz details
  getQuiz: async (quizId) => {
    return apiClient.get(`/quiz/${quizId}`);
  },

  // Get user's quiz history
  getQuizHistory: async (userId) => {
    return apiClient.get(`/quiz/history/${userId}`);
  },
};

// Analytics-related API calls
export const analyticsService = {
  // Get overall analytics overview
  getOverview: async () => {
    return apiClient.get('/analytics/overview');
  },

  // Get user performance metrics
  getUserPerformance: async (userId) => {
    return apiClient.get(`/analytics/performance/${userId}`);
  },

  // Get document statistics
  getDocumentStats: async (documentId) => {
    return apiClient.get(`/analytics/document-stats/${documentId}`);
  },
};

export default apiClient;