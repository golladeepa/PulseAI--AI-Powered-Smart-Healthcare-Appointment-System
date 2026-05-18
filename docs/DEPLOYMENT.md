# Deployment Guide

## Overview

| Component   | Platform       | Free Tier |
|------------|----------------|-----------|
| Frontend   | Vercel         | ✅ Yes |
| Backend    | Render         | ✅ Yes (spins down after inactivity) |
| Database   | MongoDB Atlas  | ✅ 512MB free |
| AI Service | Railway        | ✅ $5 credit/month |

---

## 1. Database — MongoDB Atlas

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free M0 cluster
3. Create a database user (Settings → Database Access)
4. Whitelist all IPs: `0.0.0.0/0` (Network Access)
5. Get connection string: Clusters → Connect → Drivers

```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/healthcare?retryWrites=true&w=majority
```

6. Seed the database:
```bash
cd backend
MONGO_URI="your-atlas-uri" npm run seed
```

---

## 2. Backend — Render

### Setup
1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repository
4. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Environment:** Node

### Environment Variables on Render
```
NODE_ENV=production
PORT=10000
MONGO_URI=mongodb+srv://...
JWT_SECRET=<generate-a-strong-random-string>
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-gmail-app-password
AI_SERVICE_URL=https://your-railway-ai.up.railway.app
FRONTEND_URL=https://your-vercel-app.vercel.app
MAX_FILE_SIZE=5242880
```

### Gmail App Password
1. Enable 2FA on your Google account
2. Go to Google Account → Security → App Passwords
3. Create an app password for "Mail"
4. Use this 16-char password as `EMAIL_PASS`

---

## 3. Frontend — Vercel

### Setup
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

### Environment Variables on Vercel
```
VITE_API_URL=https://your-render-backend.onrender.com/api
VITE_AI_URL=https://your-railway-ai.up.railway.app
```

---

## 4. AI Service — Railway

### Setup
1. Go to [railway.app](https://railway.app) → New Project
2. Deploy from GitHub repo
3. Select the `ai-service` directory
4. Railway auto-detects Python + FastAPI

### Environment Variables on Railway
```
PORT=8000
ENVIRONMENT=production
```

### Custom Start Command
```
uvicorn main:app --host 0.0.0.0 --port $PORT
```

---

## 5. Post-Deployment Checklist

- [ ] MongoDB Atlas IP whitelist set to `0.0.0.0/0`
- [ ] Backend `FRONTEND_URL` matches your Vercel domain
- [ ] Frontend `VITE_API_URL` points to Render backend
- [ ] Frontend `VITE_AI_URL` points to Railway AI service
- [ ] Run database seeder to create admin + sample data
- [ ] Test login with seeded credentials
- [ ] Test doctor search and booking flow
- [ ] Test AI symptom checker
- [ ] Verify email notifications (optional)

---

## Local Development

### Start all services concurrently

Install `concurrently` globally:
```bash
npm install -g concurrently
```

Root `package.json` (create at project root):
```json
{
  "scripts": {
    "dev": "concurrently \"cd backend && npm run dev\" \"cd frontend && npm run dev\""
  }
}
```

Then:
```bash
npm run dev
```

### Ports
| Service    | Port |
|-----------|------|
| Backend   | 5000 |
| Frontend  | 5173 |
| AI Service| 8000 |

---

## Docker (Optional)

### docker-compose.yml
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports: ["5000:5000"]
    environment:
      - MONGO_URI=${MONGO_URI}
      - JWT_SECRET=${JWT_SECRET}
    depends_on: [mongo]

  frontend:
    build: ./frontend
    ports: ["5173:5173"]
    environment:
      - VITE_API_URL=http://backend:5000/api

  ai-service:
    build: ./ai-service
    ports: ["8000:8000"]

  mongo:
    image: mongo:7
    ports: ["27017:27017"]
    volumes: [mongo-data:/data/db]

volumes:
  mongo-data:
```

### Dockerfile — Backend
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json .
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

### Dockerfile — Frontend
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json .
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

### Dockerfile — AI Service
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```
