import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import DocumentUploadPage from './pages/DocumentUploadPage';

// Mock the API service
jest.mock('../services/api', () => ({
  documentService: {
    uploadDocument: jest.fn(),
    uploadTextDocument: jest.fn(),
  },
}));

// Mock useNavigate
const mockedUsedNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockedUsedNavigate,
}));

describe('DocumentUploadPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders document upload form', () => {
    render(
      <BrowserRouter>
        <DocumentUploadPage />
      </BrowserRouter>
    );

    expect(screen.getByText(/Upload Financial Document/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Document Title/i)).toBeInTheDocument();
    expect(screen.getByText(/Upload File \(PDF\)/i)).toBeInTheDocument();
  });

  test('shows error for empty title', async () => {
    render(
      <BrowserRouter>
        <DocumentUploadPage />
      </BrowserRouter>
    );

    const submitButton = screen.getByRole('button', { name: /Upload Document/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Please enter a document title/i)).toBeInTheDocument();
    });
  });

  test('switches between file and text upload', async () => {
    render(
      <BrowserRouter>
        <DocumentUploadPage />
      </BrowserRouter>
    );

    // Initially file upload should be selected
    expect(screen.getByText(/Choose PDF File/i)).toBeInTheDocument();

    // Switch to text upload
    const selectElement = screen.getByLabelText(/Upload Method/);
    fireEvent.mouseDown(selectElement);
    
    const textOption = screen.getByText(/Paste Text Content/i);
    fireEvent.click(textOption);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Paste your financial document content here/i)).toBeInTheDocument();
    });
  });
});