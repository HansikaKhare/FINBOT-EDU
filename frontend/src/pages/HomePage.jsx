import React from 'react';
import { Typography, Button, Card, CardContent, Grid, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import SchoolIcon from '@mui/icons-material/School';
import BarChartIcon from '@mui/icons-material/BarChart';
import UploadFileIcon from '@mui/icons-material/UploadFile';

const HomePage = () => {
  const features = [
    {
      title: 'Document Upload',
      description: 'Upload financial reports, research papers, and investment documents for personalized assessments.',
      icon: <UploadFileIcon fontSize="large" color="primary" />,
      link: '/upload'
    },
    {
      title: 'AI-Powered Quizzes',
      description: 'Take quizzes generated from your documents with intelligent feedback and explanations.',
      icon: <SchoolIcon fontSize="large" color="primary" />,
      link: '/upload'
    },
    {
      title: 'Learning Analytics',
      description: 'Track your progress and identify knowledge gaps with detailed performance analytics.',
      icon: <BarChartIcon fontSize="large" color="primary" />,
      link: '/analytics'
    }
  ];

  return (
    <Box sx={{ py: 8 }} className="fade-in">
      <Box textAlign="center" mb={8}>
        <Typography variant="h2" component="h1" gutterBottom fontWeight="bold" sx={{ color: '#E5E7EB' }}>
          Finance Quiz Tutor
        </Typography>
        <Typography variant="h5" color="textSecondary" mb={4} sx={{ color: '#D1D5DB' }}>
          AI-Powered Financial Education Platform
        </Typography>
        <Typography variant="body1" color="textSecondary" mb={4} maxWidth="600px" mx="auto" sx={{ color: '#D1D5DB' }}>
          Enhance your financial knowledge with personalized assessments based on investment reports. 
          Our AI provides contextual explanations to bridge knowledge gaps and reinforce concepts.
        </Typography>
        <Button 
          variant="contained" 
          size="large" 
          component={Link} 
          to="/upload"
          sx={{ mt: 2, mr: 2, background: 'linear-gradient(45deg, #4F46E5, #06B6D4)', color: 'white' }}
        >
          Get Started
        </Button>
        <Button 
          variant="outlined" 
          size="large" 
          component={Link} 
          to="/analytics"
          sx={{ mt: 2, color: '#4F46E5', borderColor: 'rgba(79, 70, 229, 0.5)' }}
        >
          View Analytics
        </Button>
      </Box>

      <Grid container spacing={4} justifyContent="center">
        {features.map((feature, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card 
              elevation={0} 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-8px)',
                },
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(12px)',
                '-webkit-backdrop-filter': 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '16px',
                boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
              }}
            >
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', color: '#E5E7EB' }}>
                <Box mb={2}>{feature.icon}</Box>
                <Typography variant="h6" gutterBottom sx={{ color: '#E5E7EB' }}>{feature.title}</Typography>
                <Typography color="textSecondary" sx={{ color: '#D1D5DB' }}>{feature.description}</Typography>
              </CardContent>
              <Box sx={{ p: 2, pt: 0 }}>
                <Button 
                  variant="outlined" 
                  fullWidth
                  component={Link} 
                  to={feature.link}
                  sx={{ color: '#4F46E5', borderColor: 'rgba(79, 70, 229, 0.5)' }}
                >
                  Explore
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default HomePage;