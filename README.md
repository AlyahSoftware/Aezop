# Aezop Marketplace - Frontend

A modern React-based frontend application for the Aezop Marketplace platform, built with Vite and featuring a comprehensive UI for clients, freelancers, and administrators.

## 🏗️ Architecture Overview

The frontend is built with React 19.x and follows modern development practices:

- **Framework**: React 19.x with Vite
- **State Management**: Redux Toolkit + React Query
- **UI Libraries**: Ant Design + Bootstrap
- **Routing**: React Router DOM
- **Real-time**: Pusher JS
- **HTTP Client**: Axios
- **Styling**: CSS with Tailwind utilities

## 📁 Directory Structure

```
frontend/
├── src/
│   ├── components/              # React components
│   │   ├── Auth/               # Authentication components
│   │   ├── Dashboards/         # Dashboard layouts
│   │   │   ├── Admin/          # Admin dashboard
│   │   │   ├── Client/         # Client dashboard
│   │   │   └── Freelancer/     # Freelancer dashboard
│   │   ├── pages/              # Page components
│   │   └── common/             # Shared components
│   ├── services/               # API services
│   ├── utils/                  # Utility functions
│   ├── assets/                 # Static assets
│   ├── api/                    # API configuration
│   ├── App.jsx                 # Main app component
│   └── main.jsx                # App entry point
├── public/                     # Public assets
├── package.json                # Dependencies
└── vite.config.js             # Vite configuration
```

## 🎯 Key Features

### Public Pages
- **Homepage**: Landing page with job listings
- **Job Listings**: Browse and search jobs
- **Category Pages**: Filter jobs by category
- **Gig Pages**: Browse freelancer services
- **User Profiles**: Public profile views

### Client Dashboard
- **Job Management**: Post and manage jobs
- **Proposal Review**: Review freelancer proposals
- **Messaging**: Real-time chat with freelancers
- **Profile Management**: Update client profile
- **Transaction History**: View payment history

### Freelancer Dashboard
- **Job Discovery**: Browse and apply for jobs
- **Proposal Management**: Track job applications
- **Portfolio Management**: Showcase skills and work
- **Gig Management**: Create and manage services
- **Earnings Tracking**: Monitor income and payments

### Admin Dashboard
- **User Management**: Manage clients and freelancers
- **Job Moderation**: Review and approve jobs
- **Category Management**: Manage job categories
- **Skill Management**: Manage available skills
- **Transaction Monitoring**: Track platform payments
- **Content Management**: Manage gigs and tags

## 🛠️ Technology Stack

### Core Dependencies
```json
{
  "react": "^19.1.0",
  "react-dom": "^19.1.0",
  "react-router-dom": "^7.6.3",
  "@reduxjs/toolkit": "^2.8.2",
  "react-redux": "^9.2.0",
  "@tanstack/react-query": "^5.83.0"
}
```

### UI Libraries
```json
{
  "antd": "^5.26.4",
  "@ant-design/icons": "^6.0.0",
  "bootstrap": "^5.3.7",
  "react-bootstrap": "^2.10.10"
}
```

### Development Tools
```json
{
  "vite": "^7.0.4",
  "eslint": "^9.32.0",
  "prettier": "^3.6.2",
  "vitest": "^3.2.4"
}
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Backend API running (Laravel)
- Pusher account for real-time features

### Installation
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm run dev
```

### Environment Configuration
```env
# API Configuration
VITE_API_URL=http://localhost:8000/api

# Pusher Configuration
VITE_PUSHER_APP_KEY=your-pusher-key
VITE_PUSHER_APP_CLUSTER=mt1

# App Configuration
VITE_APP_NAME=Aezop Marketplace
VITE_APP_URL=http://localhost:5173
```

## 📱 Component Architecture

### Layout Components

#### Main App Layout
- **File**: `src/App.jsx`
- **Purpose**: Main routing and layout structure
- **Features**: Route protection, layout switching

#### Dashboard Layouts
- **Admin Layout**: `src/components/Dashboards/Admin/AezopAdminLayout.jsx`
- **Client Layout**: `src/components/Dashboards/Client/AezopClientLayout.jsx`
- **Freelancer Layout**: `src/components/Dashboards/Freelancer/AezopFreelanceLayout.jsx`

### Authentication Components
- **Login/Register**: `src/components/Auth/`
- **Password Reset**: `src/components/Auth/PasswordResetModal.jsx`
- **Activity Logs**: `src/components/Auth/ActivityLog.jsx`

### Dashboard Components

#### Admin Dashboard
- **User Management**: Profile management for all users
- **Job Management**: Job moderation and approval
- **Category Management**: Manage job categories and skills
- **Transaction Management**: Monitor platform payments
- **Content Management**: Manage gigs and tags

#### Client Dashboard
- **Job Posting**: Create and manage job listings
- **Proposal Review**: Review and accept proposals
- **Messaging**: Real-time chat with freelancers
- **Profile Management**: Update client information

#### Freelancer Dashboard
- **Job Discovery**: Browse and apply for jobs
- **Portfolio Management**: Showcase skills and work
- **Gig Management**: Create and manage services
- **Proposal Tracking**: Monitor application status

### Shared Components
- **Header**: `src/components/Header.jsx`
- **Messaging**: `src/components/Message.jsx`
- **Common UI**: `src/components/common/`

## 🔄 State Management

### Redux Toolkit
```javascript
// Store configuration
import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import jobReducer from './slices/jobSlice'
import messageReducer from './slices/messageSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobReducer,
    messages: messageReducer,
  },
})
```

### React Query
```javascript
// API data fetching
import { useQuery, useMutation } from '@tanstack/react-query'

// Fetch jobs
const { data: jobs, isLoading } = useQuery({
  queryKey: ['jobs'],
  queryFn: () => api.getJobs(),
})

// Submit proposal
const submitProposal = useMutation({
  mutationFn: (data) => api.submitProposal(data),
  onSuccess: () => {
    // Handle success
  },
})
```

## 🌐 Routing

### Route Structure
```javascript
// Public routes
<Route path="/" element={<HomePage />} />
<Route path="/jobs" element={<AllJobs />} />
<Route path="/gigs" element={<GigsPage />} />

// Admin routes
<Route path="/aezop-admin" element={<AezopAdminLayout />}>
  <Route index element={<AdminDashboard />} />
  <Route path="freelancer-profiles" element={<FreelancerProfileManagementForAdmin />} />
  <Route path="jobs-management" element={<AdminJobManagement />} />
</Route>

// Client routes
<Route path="/aezop-client" element={<AezopClientLayout />}>
  <Route path="profile" element={<ClientProfileManagement />} />
  <Route path="jobs" element={<MyJobs />} />
</Route>

// Freelancer routes
<Route path="/aezop-freelancer" element={<AezopFreelanceLayout />}>
  <Route path="profile" element={<ProfileManagement />} />
  <Route path="gigs/management" element={<GigManagement />} />
</Route>
```

## 📡 API Integration

### API Service Structure
```javascript
// src/services/api.js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for authentication
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)
```

### API Endpoints
```javascript
// Job management
export const jobAPI = {
  getAllJobs: () => api.get('/alljobs'),
  getJob: (id) => api.get(`/jobs/${id}`),
  createJob: (data) => api.post('/jobs', data),
  updateJob: (id, data) => api.put(`/jobs/${id}`, data),
  deleteJob: (id) => api.delete(`/jobs/${id}`),
}

// Proposal management
export const proposalAPI = {
  submitProposal: (data) => api.post('/proposals', data),
  getJobProposals: (jobId) => api.get(`/jobs/${jobId}/proposals`),
  updateProposalStatus: (jobId, proposalId, status) => 
    api.patch(`/jobs/${jobId}/proposals/${proposalId}`, { status }),
}

// Messaging
export const messageAPI = {
  getChats: () => api.get('/chats'),
  getMessages: (chatId) => api.get(`/chats/${chatId}/messages`),
  sendMessage: (chatId, message) => api.post(`/chats/${chatId}/messages`, { message }),
}
```

## 💬 Real-time Messaging

### Pusher Integration
```javascript
// src/services/pusher.js
import Pusher from 'pusher-js'

const pusher = new Pusher(import.meta.env.VITE_PUSHER_APP_KEY, {
  cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
})

export const subscribeToChannel = (channelName, event, callback) => {
  const channel = pusher.subscribe(channelName)
  channel.bind(event, callback)
  return () => {
    pusher.unsubscribe(channelName)
  }
}
```

### Message Component
- **File**: `src/components/Message.jsx`
- **Features**: Real-time messaging, file sharing, message history
- **Styling**: `src/components/Messages.css`

## 🎨 Styling & UI

### CSS Architecture
- **Global Styles**: `src/index.css`
- **Component Styles**: Component-specific CSS files
- **Tailwind Utilities**: Utility-first CSS classes

### UI Components
- **Ant Design**: Primary UI library for forms and data display
- **Bootstrap**: Additional styling and responsive utilities
- **Custom Components**: Tailored components for specific features

## 🧪 Testing

### Test Structure
```
tests/
├── components/           # Component tests
├── services/            # Service tests
└── utils/              # Utility tests
```

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

## 🚀 Build & Deployment

### Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Production Build
```bash
# Build the application
npm run build

# The built files will be in the dist/ directory
# Deploy the dist/ folder to your web server
```

### Environment Variables for Production
```env
VITE_API_URL=https://api.aezop.com/api
VITE_PUSHER_APP_KEY=your-production-pusher-key
VITE_PUSHER_APP_CLUSTER=mt1
VITE_APP_URL=https://aezop.com
```

## 🔧 Configuration

### Vite Configuration
```javascript
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
```

### ESLint Configuration
```javascript
// .eslintrc.json
{
  "extends": [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended"
  ],
  "rules": {
    "react/react-in-jsx-scope": "off"
  }
}
```

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Mobile-First Approach
- Responsive design using CSS Grid and Flexbox
- Touch-friendly interface elements
- Optimized navigation for mobile devices

## 🔒 Security

### Authentication
- Token-based authentication with localStorage
- Automatic token refresh
- Protected routes with role-based access

### Data Protection
- Input validation and sanitization
- XSS protection
- Secure API communication

## 📊 Performance

### Optimization Techniques
- Code splitting with React.lazy()
- Image optimization
- Bundle size optimization
- Caching strategies

### Monitoring
- Performance monitoring with React DevTools
- Bundle analyzer for optimization
- Error tracking and logging

## 🤝 Contributing

### Development Guidelines
1. Follow React best practices
2. Use functional components with hooks
3. Write meaningful component names
4. Add proper TypeScript types (if using TS)
5. Write tests for new features
6. Follow the established folder structure

### Code Style
- Use Prettier for code formatting
- Follow ESLint rules
- Use meaningful variable and function names
- Add proper comments for complex logic

## 📄 License

This project is licensed under the MIT License.

---

**Aezop Marketplace Frontend** - Built with React ❤️
