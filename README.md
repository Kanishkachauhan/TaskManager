# TaskManager — Full Stack REST API

A production-ready full-stack application featuring a **Node.js/Express REST API** with **JWT authentication**, **role-based access control**, and a **React.js frontend** backed by **MongoDB**.

---

## 🗂️ Project Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── app.js                  # Express app entry point
│   │   ├── config/
│   │   │   └── swagger.js          # Swagger/OpenAPI config
│   │   ├── controllers/
│   │   │   ├── authController.js   # Register, login, profile
│   │   │   ├── taskController.js   # Full CRUD + stats
│   │   │   └── adminController.js  # Admin user management
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js   # JWT protect + RBAC authorize
│   │   │   ├── errorMiddleware.js  # Global error handler
│   │   │   └── validateMiddleware.js # express-validator helper
│   │   ├── models/
│   │   │   ├── User.js             # Mongoose user schema
│   │   │   └── Task.js             # Mongoose task schema
│   │   ├── routes/v1/
│   │   │   ├── authRoutes.js       # /api/v1/auth/*
│   │   │   ├── taskRoutes.js       # /api/v1/tasks/*
│   │   │   ├── userRoutes.js       # /api/v1/users/*
│   │   │   └── adminRoutes.js      # /api/v1/admin/*
│   │   └── utils/
│   │       ├── jwt.js              # Token generate/verify
│   │       ├── logger.js           # Winston logger
│   │       └── response.js         # Standardized API responses
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.jsx                 # Routes + providers
│   │   ├── index.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Global auth state
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   ├── tasks/
│   │   │   │   ├── TaskCard.jsx
│   │   │   │   └── TaskForm.jsx
│   │   │   └── ui/
│   │   │       └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── Admin.jsx
│   │   │   └── Profile.jsx
│   │   ├── utils/
│   │   │   ├── api.js              # Axios instance + interceptors
│   │   │   ├── authAPI.js
│   │   │   └── tasksAPI.js
│   │   └── styles/
│   │       └── index.css
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docs/
│   └── TaskManager.postman_collection.json
└── docker-compose.yml
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites
- Node.js v18+
- MongoDB running locally (or MongoDB Atlas URI)
- npm or yarn

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET

# Start dev server
npm run dev
```

Backend runs at: `http://localhost:5000`  
API Docs (Swagger): `http://localhost:5000/api/docs`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# REACT_APP_API_URL=http://localhost:5000/api/v1

# Start React dev server
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🐳 Docker Deployment (Full Stack)

```bash
# From project root
docker-compose up --build

# Services:
# MongoDB  → localhost:27017
# Backend  → localhost:5000
# Frontend → localhost:3000
```

---

## 📡 API Reference

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication
All protected routes require:
```
Authorization: Bearer <jwt_token>
```

---

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | ❌ | Register new user |
| POST | `/auth/login` | ❌ | Login, get JWT token |
| GET | `/auth/me` | ✅ | Get own profile |
| PATCH | `/auth/me` | ✅ | Update own name |
| PATCH | `/auth/change-password` | ✅ | Change password |

**Register Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

**Login Response:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "_id": "65a1b2c3d4e5f6a7b8c9d0e1",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

---

### Task Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/tasks` | ✅ User | List tasks (filter/paginate) |
| POST | `/tasks` | ✅ User | Create task |
| GET | `/tasks/stats` | ✅ User | Get task statistics |
| GET | `/tasks/:id` | ✅ User | Get single task |
| PUT | `/tasks/:id` | ✅ User | Update task |
| DELETE | `/tasks/:id` | ✅ User | Delete task |

**Query Params for GET /tasks:**
```
?page=1&limit=10&status=todo&priority=high&search=keyword&sort=-createdAt
```

**Create Task Body:**
```json
{
  "title": "Build Authentication API",
  "description": "Implement JWT auth with refresh tokens",
  "status": "in-progress",
  "priority": "high",
  "dueDate": "2026-04-30",
  "tags": ["backend", "security"]
}
```

---

### Admin Endpoints (Admin role required)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/stats` | 🔐 Admin | Platform-wide statistics |
| GET | `/admin/users` | 🔐 Admin | List all users |
| PATCH | `/admin/users/:id/toggle-status` | 🔐 Admin | Activate/deactivate user |
| PATCH | `/admin/users/:id/role` | 🔐 Admin | Change user role |
| DELETE | `/admin/users/:id` | 🔐 Admin | Delete user + their tasks |

---

### Standard Response Format

**Success:**
```json
{
  "success": true,
  "message": "Operation description",
  "data": { }
}
```

**Error:**
```json
{
  "success": false,
  "message": "What went wrong",
  "errors": [
    { "field": "email", "message": "Valid email is required" }
  ]
}
```

---

## 🗄️ Database Schema

### Users Collection
```
_id        ObjectId   (auto)
name       String     required, 2–50 chars
email      String     required, unique, lowercase
password   String     required, bcrypt hashed (select: false)
role       String     enum: ['user', 'admin'], default: 'user'
isActive   Boolean    default: true
lastLogin  Date
createdAt  Date       (auto)
updatedAt  Date       (auto)
```

### Tasks Collection
```
_id          ObjectId   (auto)
title        String     required, 3–100 chars
description  String     max 500 chars
status       String     enum: ['todo','in-progress','done']
priority     String     enum: ['low','medium','high']
dueDate      Date       must be future date
tags         [String]
owner        ObjectId   ref: User (required)
createdAt    Date       (auto)
updatedAt    Date       (auto)
```

**Indexes:**
- `User.email` — unique index
- `Task.owner + status` — compound index
- `Task.owner + createdAt` — compound index for sorting

---

## 🔐 Security Features

| Feature | Implementation |
|---------|---------------|
| Password hashing | bcryptjs with salt rounds: 12 |
| JWT authentication | jsonwebtoken, 7-day expiry |
| Role-based access | Middleware: `authorize('admin')` |
| Rate limiting | 100 req/15min global, 10 req/15min on auth |
| Input sanitization | express-validator on all inputs |
| HTTP security headers | Helmet.js |
| CORS | Configured for specific frontend origin |
| Body size limit | 10kb max JSON payload |
| Non-root Docker | Runs as `appuser`, not root |

---

## 🌐 Frontend Pages

| Route | Access | Description |
|-------|--------|-------------|
| `/register` | Public | Create account |
| `/login` | Public | Sign in |
| `/dashboard` | User+ | Stats overview + recent tasks |
| `/tasks` | User+ | Full CRUD with filter/search/pagination |
| `/profile` | User+ | Update name, change password |
| `/admin` | Admin only | User management + platform stats |

---

## 🧪 Testing the API

### Option 1: Swagger UI
Visit `http://localhost:5000/api/docs` — interactive API explorer.

### Option 2: Postman
Import `docs/TaskManager.postman_collection.json` into Postman.  
The Login request auto-saves the token as a collection variable.

### Option 3: curl

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"secret123"}'

# Login (save token)
TOKEN=$(curl -s -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"secret123"}' \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")

# Create a task
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My First Task","priority":"high","status":"todo"}'

# Get all tasks
curl http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📁 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/taskmanager_db
JWT_SECRET=your_super_secret_min_32_chars
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api/v1
```

---

## 🏗️ Scalability Design

- **API Versioning** — all routes under `/api/v1/`, easy to add `/api/v2/`
- **Modular structure** — each feature (auth, tasks, admin) is self-contained
- **Indexed MongoDB** — compound indexes for fast filtered queries
- **Pagination** — all list endpoints support `page` + `limit`
- **Centralized error handling** — single `errorMiddleware` handles all errors
- **Winston logging** — structured logs to files + console
- **Docker-ready** — multi-stage builds, healthchecks, non-root user

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20 |
| Framework | Express.js 4 |
| Database | MongoDB + Mongoose 8 |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator |
| Docs | Swagger UI (swagger-jsdoc) |
| Logging | Winston |
| Security | Helmet, express-rate-limit, CORS |
| Frontend | React 18 + React Router 6 |
| HTTP Client | Axios |
| Notifications | react-hot-toast |
| Icons | Lucide React |
| Containerization | Docker + Docker Compose |
| Web Server | Nginx (frontend) |

---

## 👤 Creating an Admin User

Since public registration only creates regular users, promote a user to admin via MongoDB shell or the admin API:

```bash
# MongoDB shell
mongosh taskmanager_db
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

Or via the Admin API (requires an existing admin token):
```bash
curl -X PATCH http://localhost:5000/api/v1/admin/users/<USER_ID>/role \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"role": "admin"}'
```
