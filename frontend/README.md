# Finance Quiz Tutor - Frontend

## Overview
This is the React frontend for the Finance Quiz Tutor Bot, built with Vite and Material UI. It provides an intuitive interface for users to upload financial documents, take AI-generated quizzes, and track their learning progress.

## Features
- Document upload interface (PDF and text)
- Interactive quiz interface with multiple question types
- Detailed results and feedback display
- Learning analytics and progress tracking
- Responsive design for all devices
- Modern UI with Material Design components

## Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Environment Variables
The frontend uses a proxy to connect to the backend. The proxy configuration is in `vite.config.js`.

## Project Structure
```
frontend/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components
│   │   └── ProgressTracker.jsx
│   ├── pages/              # Page components
│   │   ├── HomePage.jsx
│   │   ├── DocumentUploadPage.jsx
│   │   ├── QuizPage.jsx
│   │   ├── ResultsPage.jsx
│   │   └── AnalyticsPage.jsx
│   ├── services/           # API service functions
│   │   └── api.js
│   ├── utils/              # Utility functions
│   │   └── helpers.js
│   ├── App.jsx             # Main application component
│   ├── main.jsx            # Entry point
│   └── index.css           # Global styles
├── package.json            # Dependencies and scripts
└── vite.config.js          # Vite configuration
```

## API Integration
The frontend communicates with the backend API through the services in `src/services/api.js`. The API calls are organized by domain (documents, quizzes, analytics).

## Components
- **ProgressTracker**: Displays user learning progress and analytics
- **DocumentUploadPage**: Handles document upload functionality
- **QuizPage**: Interactive quiz interface
- **ResultsPage**: Displays quiz results and feedback
- **AnalyticsPage**: Shows comprehensive learning analytics

## Development

### Adding New Pages
1. Create a new component in `src/pages/`
2. Add the route in `src/App.jsx`
3. Implement the UI with Material UI components

### Adding New API Calls
1. Add the function to the appropriate service in `src/services/api.js`
2. Import and use in components

### Styling
- Use Material UI components for consistency
- Add custom styles in `src/index.css` for global styles
- Use inline styles or sx prop for component-specific styles

## Proxy Configuration
The Vite development server is configured to proxy API requests to the backend server running on port 8000. This avoids CORS issues during development.

## Building for Production
To build the application for production:
```bash
npm run build
```

To preview the production build locally:
```bash
npm run preview
```

## Dependencies
- React 18
- React Router DOM for navigation
- Material UI for components and styling
- Axios for HTTP requests
- Recharts for data visualization
- Vite for build tooling

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request