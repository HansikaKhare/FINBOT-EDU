import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';

import HomePage from './pages/HomePage';
import DocumentUploadPage from './pages/DocumentUploadPage';
import QuizPage from './pages/QuizPage';
import ResultsPage from './pages/ResultsPage';
import AnalyticsPage from './pages/AnalyticsPage';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#e57373',
    },
    background: {
      default: '#f5f5f5',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg">
        <Router>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/upload" element={<DocumentUploadPage />} />
            <Route path="/quiz/:quizId" element={<QuizPage />} />
            <Route path="/results/:quizId" element={<ResultsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
          </Routes>
        </Router>
      </Container>
    </ThemeProvider>
  );
}

export default App;