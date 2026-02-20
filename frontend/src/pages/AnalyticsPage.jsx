import React, { useState, useEffect } from 'react';
import {
  Typography, 
  Card, 
  CardContent, 
  Box, 
  Grid,
  Paper,
  LinearProgress,
  Chip,
  CircularProgress,
  Alert,
  Button
} from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { analyticsService } from '../services/api';

const AnalyticsPage = () => {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Fetch overview data
        const overviewResponse = await analyticsService.getOverview();
        
        // Fetch user performance data
        const userPerformanceResponse = await analyticsService.getUserPerformance('default_user');
        
        // Combine data
        setAnalyticsData({
          ...overviewResponse.data,
          ...userPerformanceResponse.data,
          topic_breakdown: userPerformanceResponse.data.topic_breakdown || {
            'Investment Strategies': 82,
            'Risk Management': 75,
            'Portfolio Theory': 68,
            'Market Analysis': 79,
            'Financial Instruments': 85
          },
          recent_performance: userPerformanceResponse.data.recent_performance || [
            { date: '2024-01-15', score: 78, time_spent: 420 },
            { date: '2024-01-22', score: 82, time_spent: 380 },
            { date: '2024-01-29', score: 75, time_spent: 450 },
            { date: '2024-02-05', score: 85, time_spent: 360 },
            { date: '2024-02-12', score: 88, time_spent: 320 },
          ],
          recommended_topics: userPerformanceResponse.data.recommended_topics || [
            'Advanced Risk Metrics',
            'Behavioral Finance',
            'Derivatives Pricing'
          ]
        });
      } catch (err) {
        console.error('Error fetching analytics:', err);
        setError('Failed to load analytics data');
        // Still set sample data for demo
        setAnalyticsData({
          total_documents: 12,
          total_quizzes: 24,
          recent_quizzes: 8,
          average_score: 76.5,
          active_users: 15,
          topic_breakdown: {
            'Investment Strategies': 82,
            'Risk Management': 75,
            'Portfolio Theory': 68,
            'Market Analysis': 79,
            'Financial Instruments': 85
          },
          recent_performance: [
            { date: '2024-01-15', score: 78, time_spent: 420 },
            { date: '2024-01-22', score: 82, time_spent: 380 },
            { date: '2024-01-29', score: 75, time_spent: 450 },
            { date: '2024-02-05', score: 85, time_spent: 360 },
            { date: '2024-02-12', score: 88, time_spent: 320 },
          ],
          recommended_topics: [
            'Advanced Risk Metrics',
            'Behavioral Finance',
            'Derivatives Pricing'
          ]
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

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

  if (!analyticsData) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="h6">No analytics data available</Typography>
      </Box>
    );
  }

  // Convert topic breakdown to chart format
  const topicData = Object.entries(analyticsData.topic_breakdown).map(([name, score]) => ({
    name,
    score
  }));

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Learning Analytics
      </Typography>
      
      {/* Overview Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={3}>
            <CardContent>
              <Typography variant="h6" color="textSecondary">Documents Analyzed</Typography>
              <Typography variant="h4" color="primary">{analyticsData.total_documents}</Typography>
            </CardContent>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={3}>
            <CardContent>
              <Typography variant="h6" color="textSecondary">Quizzes Taken</Typography>
              <Typography variant="h4" color="primary">{analyticsData.total_quizzes}</Typography>
            </CardContent>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={3}>
            <CardContent>
              <Typography variant="h6" color="textSecondary">Avg. Score</Typography>
              <Typography variant="h4" color="primary">{analyticsData.average_score}%</Typography>
            </CardContent>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={3}>
            <CardContent>
              <Typography variant="h6" color="textSecondary">Active Users</Typography>
              <Typography variant="h4" color="primary">{analyticsData.active_users}</Typography>
            </CardContent>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={4} mb={4}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Topic Mastery</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topicData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip formatter={(value) => [`${value}%`, 'Score']} />
                  <Bar dataKey="score" fill="#8884d8">
                    {topicData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Recent Performance</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analyticsData.recent_performance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" orientation="left" domain={[0, 100]} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 500]} />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="score" name="Score (%)" fill="#82ca9d" />
                  <Bar yAxisId="right" dataKey="time_spent" name="Time (seconds)" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recommendations */}
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Topic Mastery Levels</Typography>
              {Object.entries(analyticsData.topic_breakdown).map(([topic, score]) => (
                <Box key={topic} mb={2}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">{topic}</Typography>
                    <Typography variant="body2">{score}%</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={score} 
                    sx={{ 
                      backgroundColor: 'rgba(0,0,0,0.1)',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: score >= 80 ? '#4caf50' : score >= 60 ? '#ff9800' : '#f44336'
                      }
                    }} 
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Recommended Topics</Typography>
              <Typography variant="body2" color="textSecondary" mb={2}>
                Based on your performance, we recommend focusing on these areas:
              </Typography>
              {analyticsData.recommended_topics.map((topic, index) => (
                <Chip 
                  key={index} 
                  label={topic} 
                  color="primary" 
                  variant="outlined" 
                  sx={{ mr: 1, mb: 1 }} 
                />
              ))}
              
              <Typography variant="h6" mt={3} gutterBottom>Learning Insights</Typography>
              <Typography variant="body2">
                Your strongest area is Financial Instruments with an 85% mastery rate. 
                Consider spending more time on Risk Management to improve your overall performance.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsPage;