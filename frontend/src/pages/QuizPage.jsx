import React, { useState, useEffect } from 'react';
import {
  Typography,
  Button,
  Card,
  CardContent,
  Box,
  CircularProgress,
  Alert,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { quizService, documentService } from '../services/api';

const QuizPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        console.log('Fetching quiz for document ID:', quizId);
        const response = await quizService.generateQuiz({
          document_id: quizId,
          num_questions: 5,
          difficulty: 'medium'
        });

        console.log('Full response:', response);
        console.log('Response data:', response.data);
        
        if (response && response.data && response.data.questions) {
          // Validate that all questions have options
          const validatedQuestions = response.data.questions.map(question => {
            if (!question.options || !Array.isArray(question.options) || question.options.length === 0) {
              console.warn('Question missing options, adding fallback options:', question);
              return {
                ...question,
                options: ['Option A', 'Option B', 'Option C', 'Option D']
              };
            }
            return question;
          });
          
          const validatedQuiz = {
            ...response.data,
            questions: validatedQuestions
          };
          
          console.log('Setting quiz with validated questions:', validatedQuiz);
          setQuiz(validatedQuiz);
        } else {
          throw new Error('Invalid quiz data structure');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching quiz:', err);
        console.error('Error response:', err.response);
        setError('Failed to load quiz: ' + (err.response?.data?.detail || err.message || 'Unknown error'));
        setLoading(false);
      }
    };

    if (quizId) {
      fetchQuiz();
    }
  }, [quizId]);

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleNext = () => {
    if (quiz && quiz.questions && currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (quiz && quiz.questions && currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      console.log('=== Quiz Submission Debug ===');
      console.log('Quiz data:', quiz);
      console.log('Current answers:', answers);
      
      const answerSubmissions = quiz.questions.map(question => ({
        question_id: question.id,
        user_answer: answers[question.id] || ''
      }));
      
      console.log('Answer submissions being sent:', answerSubmissions);
      
      const response = await quizService.submitQuiz(quiz.id, {
        quiz_id: quiz.id,
        answers: answerSubmissions
      });
      
      console.log('Submission response:', response);
      navigate(`/results/${quiz.id}`, { state: { results: response.data } });
    } catch (err) {
      console.error('=== Quiz Submission Error ===');
      console.error('Error:', err);
      console.error('Error response:', err.response);
      console.error('Error message:', err.message);
      setError('Failed to submit quiz: ' + (err.response?.data?.detail || err.message || 'Please try again'));
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }} className="fade-in">
        <Alert severity="error" sx={{ background: 'rgba(239, 68, 68, 0.2)', backdropFilter: 'blur(10px)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#E5E7EB' }}>{error}</Alert>
        <Button 
          variant="contained" 
          onClick={() => window.location.reload()} 
          sx={{ 
            mt: 2, 
            background: 'linear-gradient(45deg, #4F46E5, #06B6D4)', 
            color: 'white',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 25px rgba(79, 70, 229, 0.4)',
            }
          }}
        >
          Retry
        </Button>
      </Box>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }} className="fade-in">
        <Typography variant="h6" sx={{ color: '#E5E7EB' }}>Quiz not found or has no questions</Typography>
        <Typography variant="body1" sx={{ mt: 2, color: '#D1D5DB' }}>Quiz data: {JSON.stringify(quiz)}</Typography>
      </Box>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const selectedValue = currentQuestion ? answers[currentQuestion.id] || '' : '';

  // Validate current question has options
  const questionWithOptions = currentQuestion && currentQuestion.options && Array.isArray(currentQuestion.options) && currentQuestion.options.length > 0
    ? currentQuestion
    : {
        ...currentQuestion,
        options: ['Option A', 'Option B', 'Option C', 'Option D']
      };

  return (
    <Box sx={{ py: 4 }} className="fade-in">
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ color: '#E5E7EB' }}>
        Finance Quiz
      </Typography>
      <Typography variant="subtitle1" align="center" color="textSecondary" mb={4} sx={{ color: '#D1D5DB' }}>
        Question {currentQuestionIndex + 1} of {quiz.questions.length}
      </Typography>

      <Card sx={{ 
        maxWidth: 800, 
        mx: 'auto', 
        p: 3, 
        mb: 3,
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(12px)',
        '-webkit-backdrop-filter': 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '16px',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
      }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ color: '#E5E7EB' }}>
            {questionWithOptions.question_text}
          </Typography>

          {questionWithOptions.options && questionWithOptions.options.length > 0 && (
            <FormControl component="fieldset" sx={{ mt: 2 }}>
              <RadioGroup
                aria-label={`question-${questionWithOptions.id}`}
                name={`question-${questionWithOptions.id}`}
                value={selectedValue}
                onChange={(e) => handleAnswerChange(questionWithOptions.id, e.target.value)}
              >
                {questionWithOptions.options.map((option, idx) => (
                  <FormControlLabel
                    key={idx}
                    value={option}
                    control={
                      <Radio 
                        sx={{
                          color: '#D1D5DB',
                          '&.Mui-checked': {
                            color: '#4F46E5',
                          },
                        }}
                      />
                    }
                    label={option}
                    sx={{
                      color: '#E5E7EB',
                      mb: 1,
                      borderRadius: '8px',
                      p: 1,
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      }
                    }}
                  />
                ))}
              </RadioGroup>
            </FormControl>
          )}
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', maxWidth: 800, mx: 'auto' }}>
        <Button
          variant="outlined"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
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
          Previous
        </Button>

        {currentQuestionIndex < quiz.questions.length - 1 ? (
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={!selectedValue}
            sx={{ 
              background: 'linear-gradient(45deg, #4F46E5, #06B6D4)', 
              color: 'white',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 25px rgba(79, 70, 229, 0.4)',
              }
            }}
          >
            Next
          </Button>
        ) : (
          <Button
            variant="contained"
            color="secondary"
            onClick={handleSubmit}
            disabled={!selectedValue || submitting}
            sx={{ 
              background: 'linear-gradient(45deg, #06B6D4, #22C55E)', 
              color: 'white',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 25px rgba(6, 182, 212, 0.4)',
              }
            }}
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default QuizPage;