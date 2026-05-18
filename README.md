# 🏥 Smart Healthcare Appointment System

A full-stack AI-powered healthcare platform built with the MERN stack. Designed for final-year projects, portfolio showcases, and startup MVPs.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js (MVC) |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| AI Service | Python FastAPI + scikit-learn |
| File Upload | Multer |
| Email | Nodemailer |
| PDF | PDFKit |

## 📁 Project Structure

```
smart-healthcare-system/
├── frontend/          # React + Vite app
├── backend/           # Node.js + Express REST API
├── ai-service/        # Python FastAPI AI microservice
├── docs/              # API documentation
└── README.md
```

## ⚡ Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account
- Python >= 3.9
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/golladeepa/PulseAI--AI-Powered-Smart-Healthcare-Appointment-System.git
cd smart-healthcare-system
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in your .env variables
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### 4. AI Service Setup

```bash
cd ai-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## 🔑 Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
AI_SERVICE_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
VITE_AI_URL=http://localhost:8000
```

## 👥 User Roles & Default Credentials (Development)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@healthcare.com | Admin@123 |
| Doctor | doctor@healthcare.com | Doctor@123 |
| Patient | patient@healthcare.com | Patient@123 |

## 🌐 API Endpoints

### Auth
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `GET /api/auth/me` — Get current user

### Patients
- `GET /api/patients/profile` — Patient profile
- `PUT /api/patients/profile` — Update profile
- `GET /api/patients/appointments` — My appointments
- `POST /api/patients/appointments` — Book appointment
- `PUT /api/patients/appointments/:id/cancel` — Cancel
- `GET /api/patients/medical-records` — Medical records
- `POST /api/patients/medical-records` — Upload record

### Doctors
- `GET /api/doctors` — List all doctors
- `GET /api/doctors/:id` — Doctor profile
- `PUT /api/doctors/profile` — Update profile
- `GET /api/doctors/appointments` — My appointments
- `PUT /api/doctors/appointments/:id` — Accept/Reject
- `POST /api/doctors/availability` — Set availability
- `POST /api/doctors/prescriptions` — Upload prescription

### Admin
- `GET /api/admin/users` — All users
- `PUT /api/admin/doctors/:id/verify` — Verify doctor
- `PUT /api/admin/users/:id/block` — Block/unblock user
- `GET /api/admin/analytics` — Dashboard analytics
- `GET /api/admin/appointments` — All appointments

### AI Service
- `POST /api/ai/symptom-check` — Symptom checker
- `POST /api/ai/health-risk` — Health risk prediction
- `GET /api/ai/recommend-doctors` — Doctor recommendation
- `POST /api/ai/chat` — Chatbot assistant

## 🚀 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
vercel --prod
```

### Backend → Render
- Connect your GitHub repo
- Set environment variables in Render dashboard
- Build command: `npm install`
- Start command: `node server.js`

### AI Service → Railway
- Connect GitHub repo
- Set `PORT` environment variable
- Railway auto-detects Python/FastAPI

### Database → MongoDB Atlas
- Create cluster on mongodb.com/atlas
- Whitelist `0.0.0.0/0` for Render IPs
- Copy connection string to `MONGO_URI`

## ✨ Features

### Patient
- 🔍 Search doctors by specialty, name, location
- 📅 Book, cancel, reschedule appointments
- 📄 Upload & view medical records
- 💊 View prescriptions
- 🔔 Real-time notifications
- 🤖 AI symptom checker

### Doctor
- 📊 Dashboard with daily stats
- ✅ Accept/Reject appointment requests
- 🗓️ Set weekly availability
- 📝 Write consultation notes
- 💊 Upload digital prescriptions
- 👁️ View patient medical history

### Admin
- 📈 System analytics & reports
- ✔️ Verify doctor credentials
- 🚫 Block/unblock users
- 🏥 Manage departments
- 📋 Monitor all appointments

### AI Features
- 🧠 Symptom → Disease prediction
- 🎯 Smart doctor recommendations
- ⚠️ Health risk scoring (diabetes, heart)
- 🤖 24/7 healthcare chatbot

## 📄 License

MIT License — Free to use for educational and commercial purposes.

## 🙏 Credits

Built with ❤️ using MERN Stack + AI/ML
