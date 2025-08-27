# DevOps Pipeline Visualizer

A full-stack web application for visualizing and monitoring DevOps pipelines with AI-powered suggestions.

## 🚀 Tech Stack

- **Frontend**: React + Vite + TailwindCSS + Framer Motion + Axios
- **Backend**: Node.js + Express + MongoDB (Mongoose)
- **Authentication**: JWT-based auth
- **CI/CD Integrations**: GitHub Actions, Jenkins (extensible)
- **AI Suggestions**: Placeholder for OpenAI/Claude integration

## 📁 Project Structure

```
root/
├── backend/           # Node.js Express API
├── frontend/          # React Vite app
├── docker-compose.yml # Local development setup
└── README.md
```

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose
- MongoDB (or use Docker)

### 1. Clone and Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Setup

Copy `.env.example` files in both backend and frontend directories and configure:

**Backend (.env)**:
```env
MONGODB_URI=mongodb://localhost:27017/devops-visualizer
JWT_SECRET=your-jwt-secret-key
PORT=5000
NODE_ENV=development
```

### 3. Start Development Servers

#### Option A: Using Docker Compose (Recommended)
```bash
docker-compose up -d
```

#### Option B: Manual Setup
```bash
# Start MongoDB (if not using Docker)
# mongod

# Start backend
cd backend
npm run dev

# Start frontend (new terminal)
cd frontend
npm run dev
```

### 4. Seed Database (Optional)
```bash
cd backend
npm run seed
```

## 📱 Application Features

### Frontend
- **Dashboard**: Pipeline overview with status indicators
- **Pipeline Details**: Timeline view of pipeline steps
- **Logs Viewer**: Raw logs, formatted logs, AI suggestions
- **Settings**: Integration management (GitHub/Jenkins)
- **Authentication**: Login/Register with JWT

### Backend API
- **Auth**: `/api/auth/*` - User authentication
- **Pipelines**: `/api/pipelines/*` - Pipeline management
- **Logs**: `/api/logs/*` - Log retrieval and analysis
- **Integrations**: `/api/integrations/*` - CI/CD platform connections
- **AI**: `/api/ai-suggestions/*` - AI-powered recommendations

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 🚀 Deployment

### Production Build
```bash
# Build frontend
cd frontend
npm run build

# Start production backend
cd backend
npm start
```

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Pipelines
- `GET /api/pipelines` - Get all pipelines
- `GET /api/pipelines/:id` - Get pipeline details
- `GET /api/pipelines/:id/runs` - Get pipeline runs

### Logs
- `GET /api/logs/:runId` - Get logs for a specific run

### Integrations
- `GET /api/integrations` - Get user integrations
- `POST /api/integrations` - Add new integration
- `POST /api/integrations/test` - Test integration connection

### AI Suggestions
- `POST /api/ai-suggestions` - Get AI-powered suggestions for pipeline optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License
