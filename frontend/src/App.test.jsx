import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

// Mock the API service
jest.mock('./services/api', () => ({
  documentService: {
    uploadDocument: jest.fn(),
    uploadTextDocument: jest.fn(),
    getDocuments: jest.fn(),
    getDocument: jest.fn(),
    deleteDocument: jest.fn(),
  },
  quizService: {
    generateQuiz: jest.fn(),
    submitQuiz: jest.fn(),
    getQuiz: jest.fn(),
    getQuizHistory: jest.fn(),
  },
  analyticsService: {
    getOverview: jest.fn(),
    getUserPerformance: jest.fn(),
    getDocumentStats: jest.fn(),
  }
}));

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders home page by default', () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    expect(screen.getByText(/Finance Quiz Tutor/i)).toBeInTheDocument();
    expect(screen.getByText(/AI-Powered Financial Education Platform/i)).toBeInTheDocument();
  });

  test('navigates to upload page', async () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    fireEvent.click(screen.getByText(/Get Started/i));

    await waitFor(() => {
      expect(screen.getByText(/Upload Financial Document/i)).toBeInTheDocument();
    });
  });

  test('navigates to analytics page', async () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    fireEvent.click(screen.getByText(/View Analytics/i));

    await waitFor(() => {
      expect(screen.getByText(/Learning Analytics/i)).toBeInTheDocument();
    });
  });
});