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
      const answerSubmissions = quiz.questions.map(question => ({
        question_id: question.id,
        user_answer: answers[question.id] || ''
      }));

      const response = await quizService.submitQuiz(quiz.id, {
        quiz_id: quiz.id,
        answers: answerSubmissions
      });

      navigate(`/results/${quiz.id}`, { state: { results: response.data } });
    } catch (err) {
      console.error('Error submitting quiz:', err);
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
      <Box sx={{ py: 4, textAlign: 'center' }}>
        <Alert severity="error">{error}</Alert>
        <Button variant="contained" onClick={() => window.location.reload()} sx={{ mt: 2 }}>
          Retry
        </Button>
      </Box>
    );
  }

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="h6">Quiz not found or has no questions</Typography>
        <Typography variant="body1" sx={{ mt: 2 }}>Quiz data: {JSON.stringify(quiz)}</Typography>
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
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Finance Quiz
      </Typography>
      <Typography variant="subtitle1" align="center" color="textSecondary" mb={4}>
        Question {currentQuestionIndex + 1} of {quiz.questions.length}
      </Typography>

      <Card sx={{ maxWidth: 800, mx: 'auto', p: 3, mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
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
                    control={<Radio />}
                    label={option}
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
        >
          Previous
        </Button>

        {currentQuestionIndex < quiz.questions.length - 1 ? (
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={!selectedValue}
          >
            Next
          </Button>
        ) : (
          <Button
            variant="contained"
            color="secondary"
            onClick={handleSubmit}
            disabled={!selectedValue || submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default QuizPage;