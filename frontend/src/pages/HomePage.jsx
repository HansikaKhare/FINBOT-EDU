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
    <Box sx={{ py: 8 }}>
      <Box textAlign="center" mb={8}>
        <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
          Finance Quiz Tutor
        </Typography>
        <Typography variant="h5" color="textSecondary" mb={4}>
          AI-Powered Financial Education Platform
        </Typography>
        <Typography variant="body1" color="textSecondary" mb={4} maxWidth="600px" mx="auto">
          Enhance your financial knowledge with personalized assessments based on investment reports. 
          Our AI provides contextual explanations to bridge knowledge gaps and reinforce concepts.
        </Typography>
        <Button 
          variant="contained" 
          size="large" 
          component={Link} 
          to="/upload"
          sx={{ mt: 2, mr: 2 }}
        >
          Get Started
        </Button>
        <Button 
          variant="outlined" 
          size="large" 
          component={Link} 
          to="/analytics"
          sx={{ mt: 2 }}
        >
          View Analytics
        </Button>
      </Box>

      <Grid container spacing={4} justifyContent="center">
        {features.map((feature, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card 
              elevation={3} 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-8px)',
                }
              }}
            >
              <CardContent sx={{ flexGrow: 1, textAlign: 'center' }}>
                <Box mb={2}>{feature.icon}</Box>
                <Typography variant="h6" gutterBottom>{feature.title}</Typography>
                <Typography color="textSecondary">{feature.description}</Typography>
              </CardContent>
              <Box sx={{ p: 2, pt: 0 }}>
                <Button 
                  variant="outlined" 
                  fullWidth
                  component={Link} 
                  to={feature.link}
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