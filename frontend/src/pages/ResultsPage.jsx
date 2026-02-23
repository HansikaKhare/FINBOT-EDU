import React, { useState, useEffect } from 'react';
import {
  Typography, 
  Button, 
  Card, 
  CardContent, 
  Box, 
  Chip,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const ResultsPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [results, setResults] = useState(null);

  // In a real app, we would fetch results from the backend
  // For now, we'll use sample data
  useEffect(() => {
    // Simulate loading results
    const sampleResults = {
      quiz_id: quizId,
      score: 80,
      total_questions: 5,
      correct_answers: 4,
      answers_feedback: [
        {
          question_id: 'q1',
          is_correct: true,
          explanation: 'Correct! Diversification is indeed a key strategy to reduce portfolio risk.',
          correct_answer: 'Spreading investments across different asset classes',
          confidence_score: 0.9
        },
        {
          question_id: 'q2',
          is_correct: false,
          explanation: 'Incorrect. The Sharpe ratio measures risk-adjusted returns, not volatility alone. It considers both returns and risk.',
          correct_answer: 'Risk-adjusted return measure',
          confidence_score: 0.3
        },
        {
          question_id: 'q3',
          is_correct: true,
          explanation: 'Correct! Bonds typically provide more stable income compared to stocks.',
          correct_answer: 'Fixed-income securities',
          confidence_score: 0.95
        },
        {
          question_id: 'q4',
          is_correct: true,
          explanation: 'Correct! Beta measures systematic risk relative to the market.',
          correct_answer: 'Systematic risk relative to the market',
          confidence_score: 0.88
        },
        {
          question_id: 'q5',
          is_correct: false,
          explanation: 'Incorrect. The Efficient Market Hypothesis suggests that prices reflect all available information, making it difficult to consistently outperform the market.',
          correct_answer: 'Markets are efficient and prices reflect all available information',
          confidence_score: 0.25
        }
      ],
      completed_at: new Date().toISOString(),
      time_spent: 345 // in seconds
    };

    setResults(sampleResults);
  }, [quizId]);

  if (!results) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <Typography sx={{ color: '#E5E7EB' }}>Loading results...</Typography>
      </Box>
    );
  }

  const correctCount = results.answers_feedback.filter(feedback => feedback.is_correct).length;
  const incorrectCount = results.answers_feedback.length - correctCount;

  return (
    <Box sx={{ py: 4 }} className="fade-in">
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ color: '#E5E7EB' }}>
        Quiz Results
      </Typography>
      
      <Grid container spacing={3} justifyContent="center">
        <Grid item xs={12} md={8}>
          <Card sx={{ 
            mb: 3,
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(12px)',
            '-webkit-backdrop-filter': 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          }}>
            <CardContent>
              <Typography variant="h5" align="center" gutterBottom sx={{ color: '#E5E7EB' }}>
                Final Score: {results.score}%
              </Typography>
              
              <Box display="flex" justifyContent="center" gap={2} flexWrap="wrap" mb={3}>
                <Chip 
                  label={`Correct: ${correctCount}/${results.total_questions}`} 
                  color="success" 
                  variant="outlined" 
                  sx={{
                    background: 'rgba(34, 197, 94, 0.2)',
                    color: '#22C55E',
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                  }}
                />
                <Chip 
                  label={`Incorrect: ${incorrectCount}/${results.total_questions}`} 
                  color="error" 
                  variant="outlined" 
                  sx={{
                    background: 'rgba(239, 68, 68, 0.2)',
                    color: '#EF4444',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                  }}
                />
                <Chip 
                  label={`Time: ${Math.floor(results.time_spent / 60)}m ${results.time_spent % 60}s`} 
                  color="info" 
                  variant="outlined" 
                  sx={{
                    background: 'rgba(6, 182, 212, 0.2)',
                    color: '#06B6D4',
                    border: '1px solid rgba(6, 182, 212, 0.3)',
                  }}
                />
              </Box>
              
              <Divider sx={{ my: 2, borderColor: 'rgba(255, 255, 255, 0.2)' }} />
              
              <Typography variant="h6" gutterBottom sx={{ color: '#E5E7EB' }}>Performance Summary</Typography>
              <Typography variant="body1" sx={{ color: '#D1D5DB' }}>
                {results.score >= 80 
                  ? "Excellent job! You have a strong grasp of the financial concepts." 
                  : results.score >= 60 
                  ? "Good work! You understand the fundamentals but there's room for improvement." 
                  : "Keep studying! Review the explanations below to strengthen your knowledge."}
              </Typography>
            </CardContent>
          </Card>
          
          <Typography variant="h6" gutterBottom sx={{ mt: 3, color: '#E5E7EB' }}>Detailed Feedback</Typography>
          
          {results.answers_feedback.map((feedback, index) => (
            <Accordion 
              key={feedback.question_id} 
              sx={{ 
                mb: 2,
                background: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(10px)',
                '-webkit-backdrop-filter': 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '12px',
                '&:before': {
                  display: 'none',
                },
                '&.Mui-expanded': {
                  margin: 'auto',
                },
              }}
            >
              <AccordionSummary 
                expandIcon={<ExpandMoreIcon sx={{ color: '#E5E7EB' }} />} 
                sx={{
                  color: '#E5E7EB',
                  borderRadius: '12px',
                }}
              >
                <Box display="flex" alignItems="center" width="100%">
                  <Typography variant="subtitle1" sx={{ flex: 1, color: '#E5E7EB' }}>
                    Question {index + 1}: {feedback.is_correct ? '✓' : '✗'}
                  </Typography>
                  <Chip 
                    label={feedback.is_correct ? 'Correct' : 'Incorrect'} 
                    color={feedback.is_correct ? 'success' : 'error'} 
                    size="small" 
                    sx={{
                      background: feedback.is_correct ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                      color: feedback.is_correct ? '#22C55E' : '#EF4444',
                      border: feedback.is_correct ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
                    }}
                  />
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ color: '#D1D5DB' }}>
                <Typography variant="body2" gutterBottom sx={{ color: '#D1D5DB' }}>
                  <strong sx={{ color: '#E5E7EB' }}>Your answer:</strong> {feedback.user_answer || 'No answer provided'}
                </Typography>
                <Typography variant="body2" gutterBottom sx={{ color: '#D1D5DB' }}>
                  <strong sx={{ color: '#E5E7EB' }}>Correct answer:</strong> {feedback.correct_answer}
                </Typography>
                <Typography variant="body2" sx={{ color: '#D1D5DB' }}>
                  <strong sx={{ color: '#E5E7EB' }}>Explanation:</strong> {feedback.explanation}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Grid>
      </Grid>
      
      <Box display="flex" justifyContent="center" gap={2} mt={3}>
        <Button 
          variant="outlined" 
          onClick={() => navigate('/')}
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
          Back to Home
        </Button>
        <Button 
          variant="contained" 
          onClick={() => navigate('/upload')}
          sx={{ 
            background: 'linear-gradient(45deg, #4F46E5, #06B6D4)', 
            color: 'white',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 25px rgba(79, 70, 229, 0.4)',
            }
          }}
        >
          Take Another Quiz
        </Button>
      </Box>
    </Box>
  );
};

export default ResultsPage;