import React, { useState, useEffect } from 'react';
import {
  Typography, 
  Card, 
  CardContent, 
  Box, 
  Grid,
  LinearProgress,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper
} from '@mui/material';
import { analyticsService } from '../services/api';

const ProgressTracker = () => {
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProgressData = async () => {
      try {
        // Fetch user performance data
        const response = await analyticsService.getUserPerformance('default_user');
        
        setProgressData(response.data);
      } catch (err) {
        console.error('Error fetching progress data:', err);
        setError('Failed to load progress data');
        // Set default data for demo
        setProgressData({
          user_id: 'default_user',
          total_attempts: 12,
          average_score: 76.5,
          best_score: 92,
          recent_performance: [
            { quiz_id: 'q1', score: 78, completed_at: '2024-02-10T10:30:00Z', time_spent: 420 },
            { quiz_id: 'q2', score: 82, completed_at: '2024-02-11T14:15:00Z', time_spent: 380 },
            { quiz_id: 'q3', score: 75, completed_at: '2024-02-12T09:45:00Z', time_spent: 450 },
          ],
          topic_breakdown: {
            'Investment Strategies': { average_score: 82, attempt_count: 5 },
            'Risk Management': { average_score: 75, attempt_count: 4 },
            'Portfolio Theory': { average_score: 68, attempt_count: 3 },
            'Market Analysis': { average_score: 79, attempt_count: 6 },
            'Financial Instruments': { average_score: 85, attempt_count: 7 }
          }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProgressData();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        Loading progress data...
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        Error loading progress data
      </Box>
    );
  }

  if (!progressData) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        No progress data available
      </Box>
    );
  }

  // Convert topic breakdown to sorted array
  const sortedTopics = Object.entries(progressData.topic_breakdown)
    .map(([topic, data]) => ({ topic, ...data }))
    .sort((a, b) => b.average_score - a.average_score);

  return (
    <Grid container spacing={3}>
      {/* Stats Overview */}
      <Grid item xs={12} md={3}>
        <Paper elevation={2}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Overall Performance</Typography>
            <Typography variant="h4" color="primary">{progressData.average_score}%</Typography>
            <Typography variant="body2">Average Score</Typography>
          </CardContent>
        </Paper>
      </Grid>
      <Grid item xs={12} md={3}>
        <Paper elevation={2}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Best Score</Typography>
            <Typography variant="h4" color="secondary">{progressData.best_score}%</Typography>
            <Typography variant="body2">Highest Achievement</Typography>
          </CardContent>
        </Paper>
      </Grid>
      <Grid item xs={12} md={3}>
        <Paper elevation={2}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Quizzes Taken</Typography>
            <Typography variant="h4" color="success.main">{progressData.total_attempts}</Typography>
            <Typography variant="body2">Total Attempts</Typography>
          </CardContent>
        </Paper>
      </Grid>
      <Grid item xs={12} md={3}>
        <Paper elevation={2}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Topics Covered</Typography>
            <Typography variant="h4" color="info.main">{sortedTopics.length}</Typography>
            <Typography variant="body2">Knowledge Areas</Typography>
          </CardContent>
        </Paper>
      </Grid>

      {/* Topic Mastery */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>Topic Mastery</Typography>
            {sortedTopics.map((item, index) => (
              <Box key={item.topic} mb={2}>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body1">{item.topic}</Typography>
                  <Typography variant="body2">{item.average_score}%</Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={item.average_score} 
                  sx={{ 
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: 'rgba(0,0,0,0.1)',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: item.average_score >= 80 ? '#4caf50' : 
                                      item.average_score >= 60 ? '#ff9800' : '#f44336'
                    }
                  }} 
                />
                <Typography variant="caption" color="textSecondary">
                  {item.attempt_count} attempts
                </Typography>
              </Box>
            ))}
          </CardContent>
        </Card>
      </Grid>

      {/* Recent Activity */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>Recent Activity</Typography>
            <List>
              {progressData.recent_performance && progressData.recent_performance.slice(0, 5).map((activity, index) => (
                <ListItem key={index} divider>
                  <ListItemAvatar>
                    <Avatar 
                      sx={{
                        backgroundColor: activity.score >= 80 ? '#4caf50' : 
                                        activity.score >= 60 ? '#ff9800' : '#f44336'
                      }}
                    >
                      {activity.score}%
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={`Quiz ${activity.quiz_id}`}
                    secondary={`Score: ${activity.score}% • Time: ${Math.floor(activity.time_spent / 60)}m ${activity.time_spent % 60}s`}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>

      {/* Recommendations */}
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h5" gutterBottom>Learning Recommendations</Typography>
            <Typography variant="body2" color="textSecondary" mb={2}>
              Based on your performance, here are suggested focus areas:
            </Typography>
            <Box>
              {sortedTopics.slice(0, 3).map((item, index) => (
                <Chip 
                  key={item.topic} 
                  label={`${item.topic} (${item.average_score}%)`} 
                  color={item.average_score >= 80 ? 'success' : item.average_score >= 60 ? 'warning' : 'error'} 
                  variant="outlined" 
                  sx={{ mr: 1, mb: 1 }} 
                />
              ))}
            </Box>
            
            <Typography variant="h6" mt={3} gutterBottom>Focus Areas</Typography>
            <Typography variant="body2">
              {sortedTopics.length > 0 && sortedTopics[sortedTopics.length - 1]?.topic
                ? `Your weakest area is ${sortedTopics[sortedTopics.length - 1].topic}. Focus on improving this area first.`
                : 'Consider reviewing fundamental concepts to strengthen your foundation.'}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default ProgressTracker;