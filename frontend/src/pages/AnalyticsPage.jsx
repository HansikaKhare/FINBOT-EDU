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
        
        // Combine data ensuring we have proper structure
        const combinedData = {
          ...overviewResponse.data,
          ...userPerformanceResponse.data,
          topic_breakdown: userPerformanceResponse.data.topic_breakdown || overviewResponse.data.topic_breakdown || {
            'Investment Strategies': 82,
            'Risk Management': 75,
            'Portfolio Theory': 68,
            'Market Analysis': 79,
            'Financial Instruments': 85
          },
          recent_performance: userPerformanceResponse.data.recent_performance || overviewResponse.data.recent_performance || [
            { date: '2024-01-15', score: 78, time_spent: 420 },
            { date: '2024-01-22', score: 82, time_spent: 380 },
            { date: '2024-01-29', score: 75, time_spent: 450 },
            { date: '2024-02-05', score: 85, time_spent: 360 },
            { date: '2024-02-12', score: 88, time_spent: 320 },
          ],
          recommended_topics: userPerformanceResponse.data.recommended_topics || overviewResponse.data.recommended_topics || [
            'Advanced Risk Metrics',
            'Behavioral Finance',
            'Derivatives Pricing'
          ]
        };
        
        setAnalyticsData(combinedData);
      } catch (err) {
        console.error('Error fetching analytics:', err);
        console.error('Error details:', err.response || err.message);
        setError('Failed to load analytics data. Using demo data instead.');
        
        // Set sample data for demo when API fails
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

  if (!analyticsData) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }} className="fade-in">
        <Card
          sx={{
            maxWidth: 600,
            mx: 'auto',
            p: 4,
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(12px)',
            '-webkit-backdrop-filter': 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          }}
        >
          <CardContent>
            <Typography variant="h6" sx={{ color: '#E5E7EB', mb: 2 }}>No Analytics Data Available</Typography>
            <Typography variant="body1" sx={{ color: '#D1D5DB', mb: 3 }}>
              To view analytics, please complete some quizzes first.
            </Typography>
            <Button 
              variant="contained" 
              onClick={() => window.location.href = '/upload'}
              sx={{ 
                background: 'linear-gradient(45deg, #4F46E5, #06B6D4)', 
                color: 'white',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(79, 70, 229, 0.4)',
                }
              }}
            >
              Upload a Document to Start
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  }

  // Ensure required data structures exist
  const topicBreakdown = analyticsData.topic_breakdown || {};
  const recentPerformance = analyticsData.recent_performance || [];
  const recommendedTopics = analyticsData.recommended_topics || [];

  // Convert topic breakdown to chart format
  const topicData = Object.entries(topicBreakdown).map(([name, score]) => ({
    name,
    score
  }));

  return (
    <Box sx={{ py: 4 }} className="fade-in">
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ color: '#E5E7EB' }}>
        Learning Analytics
      </Typography>
      
      {/* Overview Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            elevation={0}
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              '-webkit-backdrop-filter': 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '16px',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            }}
          >
            <CardContent>
              <Typography variant="h6" color="textSecondary" sx={{ color: '#D1D5DB' }}>Documents Analyzed</Typography>
              <Typography variant="h4" color="primary" sx={{ color: '#4F46E5' }}>{analyticsData.total_documents || 0}</Typography>
            </CardContent>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            elevation={0}
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              '-webkit-backdrop-filter': 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '16px',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            }}
          >
            <CardContent>
              <Typography variant="h6" color="textSecondary" sx={{ color: '#D1D5DB' }}>Quizzes Taken</Typography>
              <Typography variant="h4" color="primary" sx={{ color: '#06B6D4' }}>{analyticsData.total_quizzes || 0}</Typography>
            </CardContent>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            elevation={0}
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              '-webkit-backdrop-filter': 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '16px',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            }}
          >
            <CardContent>
              <Typography variant="h6" color="textSecondary" sx={{ color: '#D1D5DB' }}>Avg. Score</Typography>
              <Typography variant="h4" color="primary" sx={{ color: '#22C55E' }}>{analyticsData.average_score || 0}%</Typography>
            </CardContent>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            elevation={0}
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              '-webkit-backdrop-filter': 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '16px',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            }}
          >
            <CardContent>
              <Typography variant="h6" color="textSecondary" sx={{ color: '#D1D5DB' }}>Active Users</Typography>
              <Typography variant="h4" color="primary" sx={{ color: '#06B6D4' }}>{analyticsData.active_users || 0}</Typography>
            </CardContent>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts Section */}
      <Grid container spacing={4} mb={4}>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              '-webkit-backdrop-filter': 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '16px',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: '#E5E7EB' }}>Topic Mastery</Typography>
              {topicData && topicData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topicData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" stroke="#E5E7EB" />
                    <YAxis domain={[0, 100]} stroke="#E5E7EB" />
                    <Tooltip 
                      contentStyle={{ 
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        '-webkit-backdrop-filter': 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '8px',
                        color: '#E5E7EB',
                      }} 
                    />
                    <Bar dataKey="score" fill="#8884d8">
                      {topicData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4, color: '#D1D5DB' }}>
                  No topic mastery data available
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              '-webkit-backdrop-filter': 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '16px',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: '#E5E7EB' }}>Recent Performance</Typography>
              {recentPerformance && recentPerformance.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={recentPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="#E5E7EB" />
                    <YAxis yAxisId="left" orientation="left" domain={[0, 100]} stroke="#E5E7EB" />
                    <YAxis yAxisId="right" orientation="right" domain={[0, 500]} stroke="#E5E7EB" />
                    <Tooltip 
                      contentStyle={{ 
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        '-webkit-backdrop-filter': 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '8px',
                        color: '#E5E7EB',
                      }} 
                    />
                    <Bar yAxisId="left" dataKey="score" name="Score (%)" fill="#82ca9d" />
                    <Bar yAxisId="right" dataKey="time_spent" name="Time (seconds)" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4, color: '#D1D5DB' }}>
                  No recent performance data available
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recommendations */}
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              '-webkit-backdrop-filter': 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '16px',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: '#E5E7EB' }}>Topic Mastery Levels</Typography>
              {topicBreakdown && Object.keys(topicBreakdown).length > 0 ? (
                Object.entries(topicBreakdown).map(([topic, score]) => (
                  <Box key={topic} mb={2}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="body2" sx={{ color: '#E5E7EB' }}>{topic}</Typography>
                      <Typography variant="body2" sx={{ color: '#D1D5DB' }}>{score}%</Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={score} 
                      sx={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: score >= 80 ? '#22C55E' : score >= 60 ? '#06B6D4' : '#EF4444'
                        }
                      }} 
                    />
                  </Box>
                ))
              ) : (
                <Box sx={{ textAlign: 'center', py: 4, color: '#D1D5DB' }}>
                  No topic mastery data available
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(12px)',
              '-webkit-backdrop-filter': 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '16px',
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
            }}
          >
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ color: '#E5E7EB' }}>Recommended Topics</Typography>
              <Typography variant="body2" color="textSecondary" mb={2} sx={{ color: '#D1D5DB' }}>
                Based on your performance, we recommend focusing on these areas:
              </Typography>
              {recommendedTopics && recommendedTopics.length > 0 ? (
                recommendedTopics.map((topic, index) => (
                  <Chip 
                    key={index} 
                    label={topic} 
                    color="primary" 
                    variant="outlined" 
                    sx={{ 
                      mr: 1, 
                      mb: 1,
                      background: 'rgba(79, 70, 229, 0.2)',
                      color: '#4F46E5',
                      border: '1px solid rgba(79, 70, 229, 0.3)',
                    }} 
                  />
                ))
              ) : (
                <Box sx={{ color: '#D1D5DB' }}>
                  No specific recommendations available yet. Complete more quizzes to get personalized suggestions.
                </Box>
              )}
              
              <Typography variant="h6" mt={3} gutterBottom sx={{ color: '#E5E7EB' }}>Learning Insights</Typography>
              <Typography variant="body2" sx={{ color: '#D1D5DB' }}>
                {topicBreakdown && Object.keys(topicBreakdown).length > 0
                  ? `Your strongest area is ${Object.keys(topicBreakdown).reduce((a, b) => topicBreakdown[a] > topicBreakdown[b] ? a : b)} with an ${Math.max(...Object.values(topicBreakdown))}% mastery rate.`
                  : 'Complete more quizzes to get personalized learning insights.'
                }
                {' '}Consider spending more time on weaker topics to improve your overall performance.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsPage;