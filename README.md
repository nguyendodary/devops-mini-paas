# DevOps Mini PaaS

A mini Platform-as-a-Service system that allows users to create projects and trigger deployment pipelines. Built with React, Node.js/Express, Docker, and Nginx.

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   Browser    │────▶│   Nginx     │────▶│   Express    │
│              │     │  (Frontend) │     │   (Backend)  │
│              │     │   :80       │     │   :3001      │
└─────────────┘     └─────────────┘     └──────────────┘
                          │                     │
                     Static React            REST API
                     + API Proxy            + JWT Auth
                                           + Deploy Engine
```

## Folder Structure

```
devops-mini-paas/
├── backend/                    # Node.js Express API
│   ├── controllers/
│   │   ├── auth.controller.js  # Authentication handlers
│   │   ├── deploy.controller.js# Deployment handlers
│   │   ├── log.controller.js   # Log retrieval handlers
│   │   └── project.controller.js# Project CRUD handlers
│   ├── middleware/
│   │   ├── auth.middleware.js  # JWT verification
│   │   └── error.middleware.js # Global error handler
│   ├── routes/
│   │   ├── auth.routes.js      # /api/auth/*
│   │   ├── deploy.routes.js    # /api/deploy/*
│   │   ├── log.routes.js       # /api/logs/*
│   │   └── project.routes.js   # /api/projects/*
│   ├── services/
│   │   ├── auth.service.js     # Auth logic + JWT
│   │   ├── deploy.service.js   # Deployment engine
│   │   └── project.service.js  # Project data logic
│   ├── scripts/
│   │   └── deploy.sh           # Container deploy script
│   ├── utils/
│   │   └── logger.js           # Structured logger
│   ├── .dockerignore
│   ├── .env                    # Environment variables
│   ├── .env.example            # Env template
│   ├── Dockerfile              # Multi-stage Node build
│   ├── package.json
│   └── server.js               # Entry point
│
├── frontend/                   # React application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js       # Top navigation
│   │   │   └── ProtectedRoute.js# Auth guard
│   │   ├── contexts/
│   │   │   └── AuthContext.js   # Auth state provider
│   │   ├── pages/
│   │   │   ├── Dashboard.js    # Overview stats
│   │   │   ├── Deployments.js  # Deployment history + logs
│   │   │   ├── Login.js        # Authentication page
│   │   │   └── Projects.js     # Project CRUD + deploy
│   │   ├── services/
│   │   │   └── api.js          # Axios API layer
│   │   ├── App.css             # Global styles
│   │   ├── App.js              # Router + layout
│   │   └── index.js            # React entry point
│   ├── .dockerignore
│   ├── Dockerfile              # Multi-stage React + Nginx
│   ├── nginx.conf              # Nginx SPA + proxy config
│   └── package.json
│
├── .env                        # Root environment variables
├── .env.example                # Env template
├── .gitignore
├── .gitlab-ci.yml              # GitLab CI/CD pipeline
├── deploy.sh                   # Production deploy script
├── docker-compose.yml          # Full stack orchestration
├── Jenkinsfile                 # Jenkins CI/CD pipeline
└── README.md
```

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone and navigate to project
cd devops-mini-paas

# Build and start all services
docker-compose up --build

# Or run in background
docker-compose up --build -d
```

Access the application:
- **Frontend**: http://localhost
- **Backend API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/api/health

### Option 2: Local Development

```bash
# Terminal 1 - Start backend
cd backend
cp .env.example .env
npm install
npm run dev

# Terminal 2 - Start frontend
cd frontend
npm install
npm start
```

Access:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api

### Option 3: Deploy Script

```bash
# Make deploy script executable (Linux/macOS)
chmod +x deploy.sh

# Deploy to production (default)
./deploy.sh production

# Deploy to staging
./deploy.sh staging
```

## Demo Credentials

| Field    | Value     |
|----------|-----------|
| Username | `admin`   |
| Password | `admin123`|

## API Endpoints

### Authentication
| Method | Endpoint           | Description          | Auth |
|--------|--------------------|----------------------|------|
| POST   | `/api/auth/login`  | Login & get JWT      | No   |
| POST   | `/api/auth/register`| Register new user   | No   |
| GET    | `/api/auth/me`     | Get current user     | Yes  |
| POST   | `/api/auth/logout` | Logout               | Yes  |

### Projects
| Method | Endpoint              | Description          | Auth |
|--------|-----------------------|----------------------|------|
| GET    | `/api/projects`       | List all projects    | Yes  |
| GET    | `/api/projects/:id`   | Get project by ID    | Yes  |
| POST   | `/api/projects`       | Create project       | Yes  |
| PUT    | `/api/projects/:id`   | Update project       | Yes  |
| DELETE | `/api/projects/:id`   | Delete project       | Yes  |
| GET    | `/api/projects/stats` | Project statistics   | Yes  |

### Deployments
| Method | Endpoint                    | Description           | Auth |
|--------|-----------------------------|-----------------------|------|
| POST   | `/api/deploy/:projectId`    | Trigger deployment    | Yes  |
| GET    | `/api/deploy/:deploymentId` | Get deployment status | Yes  |
| GET    | `/api/deploy/project/:projectId` | Project deployments | Yes  |
| GET    | `/api/deploy`               | All deployments       | Yes  |
| GET    | `/api/deploy/stats`         | Deployment statistics  | Yes  |

### Logs
| Method | Endpoint                            | Description         | Auth |
|--------|-------------------------------------|---------------------|------|
| GET    | `/api/logs/deploy/:deploymentId`    | Deployment logs     | Yes  |
| GET    | `/api/logs/deploy/:deploymentId/stream` | SSE log stream  | Yes  |
| GET    | `/api/logs/project/:projectId/latest` | Latest project logs | Yes  |
| GET    | `/api/logs/system`                  | System logs (admin) | Yes  |

## Environment Variables

| Variable          | Default                        | Description              |
|-------------------|--------------------------------|--------------------------|
| `PORT`            | `3001`                         | Backend server port      |
| `NODE_ENV`        | `development`                  | Environment mode         |
| `JWT_SECRET`      | `devops-paas-secret-key-2024`  | JWT signing key          |
| `JWT_EXPIRES_IN`  | `24h`                          | Token expiration         |
| `ADMIN_USERNAME`  | `admin`                        | Default admin username   |
| `ADMIN_PASSWORD`  | `admin123`                     | Default admin password   |
| `REACT_APP_API_URL`| `http://localhost/api`        | API URL for frontend     |

> **Important**: Change `JWT_SECRET` and `ADMIN_PASSWORD` in production!

## CI/CD

### GitLab CI

The `.gitlab-ci.yml` defines a 5-stage pipeline:

1. **Install** - Install npm dependencies for both services
2. **Build** - Build the React frontend
3. **Test** - Run tests for backend and frontend in parallel
4. **Docker** - Build and push Docker images to registry
5. **Deploy** - Deploy to staging (auto) or production (manual approval)

Required GitLab CI variables:
- `CI_REGISTRY` - Docker registry URL
- `CI_REGISTRY_USER` / `CI_REGISTRY_PASSWORD` - Registry credentials
- `SSH_PRIVATE_KEY` - SSH key for deployment server
- `DEPLOY_USER` / `DEPLOY_HOST` - Deployment target
- `REACT_APP_API_URL` - API URL for frontend build

### Jenkins

The `Jenkinsfile` implements the same pipeline with Jenkins-specific syntax:
- Parallel test execution
- Docker registry integration via Jenkins credentials
- Manual approval gate for production deployment

Required Jenkins credentials:
- `docker-registry-url` - Registry URL
- `docker-registry-creds` - Registry authentication
- Node.js 18 tool installation named `NodeJS-18`

## Tech Stack

| Layer         | Technology                    |
|---------------|-------------------------------|
| Frontend      | React 18, React Router 6, Axios |
| Backend       | Node.js 18, Express 4, JWT    |
| Containerization | Docker (multi-stage builds) |
| Orchestration | Docker Compose                |
| Reverse Proxy | Nginx (SPA + API proxy)       |
| CI/CD         | GitLab CI / Jenkins           |

## License

MIT
