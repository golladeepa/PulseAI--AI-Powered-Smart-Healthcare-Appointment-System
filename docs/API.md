# Smart Healthcare System — API Documentation

## Base URL
```
Development:  http://localhost:5000/api
Production:   https://your-render-app.onrender.com/api
AI Service:   http://localhost:8000  (or Railway/Render URL)
```

## Authentication
All protected routes require a Bearer token in the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

Tokens are returned on login/register and expire after 7 days.

---

## Auth Endpoints

### POST /auth/register
Register a new user.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Secret@123",
  "role": "patient",
  "phone": "+91-9876543210",
  // Doctor-only fields:
  "specialization": "Cardiologist",
  "registrationNumber": "MCI-ABC123",
  "yearsOfExperience": 10,
  "consultationFee": 800
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "Registration successful",
  "token": "eyJhbG...",
  "user": { "id": "...", "name": "John Doe", "email": "...", "role": "patient" }
}
```

---

### POST /auth/login
Authenticate and receive JWT token.

**Body:**
```json
{ "email": "john@example.com", "password": "Secret@123" }
```

**Response `200`:**
```json
{
  "success": true,
  "token": "eyJhbG...",
  "user": { "id": "...", "name": "...", "role": "patient" }
}
```

---

### GET /auth/me *(Protected)*
Get current authenticated user profile.

**Response `200`:**
```json
{
  "success": true,
  "user": { "id": "...", "name": "...", "role": "doctor", "doctorProfile": { ... } }
}
```

---

### PUT /auth/profile *(Protected, multipart/form-data)*
Update user profile. Supports `avatar` file upload.

### PUT /auth/password *(Protected)*
```json
{ "currentPassword": "OldPass@1", "newPassword": "NewPass@1" }
```

### POST /auth/logout *(Protected)*
Clears auth cookie.

---

## Doctor Endpoints

### GET /doctors
List verified doctors with filters.

**Query params:** `specialization`, `name`, `rating`, `sortBy` (rating|experience|fee|appointments), `page`, `limit`

**Response `200`:**
```json
{
  "success": true,
  "total": 45,
  "pages": 4,
  "doctors": [{ "_id": "...", "specialization": "Cardiologist", "user": {...}, ... }]
}
```

---

### GET /doctors/:id
Get a single doctor's full profile.

---

### GET /doctors/:id/slots
Get available time slots for a doctor on a given date.

**Query:** `?date=2025-12-25`

**Response:**
```json
{
  "slots": [
    { "start": "09:00", "end": "09:30", "isAvailable": true },
    { "start": "09:30", "end": "10:00", "isAvailable": false }
  ]
}
```

---

### GET /doctors/dashboard *(Doctor only)*
Get doctor's daily stats, today's appointments, and weekly chart data.

### PUT /doctors/profile *(Doctor only)*
Update doctor profile (bio, fee, qualifications, etc.)

### POST /doctors/availability *(Doctor only)*
Set weekly availability schedule.

**Body:**
```json
{
  "availability": [
    { "day": "monday", "startTime": "09:00", "endTime": "17:00", "slotDuration": 30, "isAvailable": true }
  ]
}
```

---

## Appointment Endpoints

### GET /appointments *(Protected)*
- Patients see their appointments
- Doctors see their appointments
- Admins see all

**Query:** `status`, `startDate`, `endDate`, `page`, `limit`

---

### POST /appointments *(Patient only)*
Book an appointment.

**Body:**
```json
{
  "doctorId": "...",
  "appointmentDate": "2025-12-20T00:00:00.000Z",
  "timeSlot": { "start": "10:00", "end": "10:30" },
  "type": "in-person",
  "symptoms": ["fever", "headache"],
  "notes": "Been sick for 3 days"
}
```

---

### PUT /appointments/:id/status *(Doctor/Admin)*
Accept, reject, or complete an appointment.

**Body:**
```json
{
  "status": "confirmed",
  "consultationNotes": "Patient has viral fever. Prescribed rest and Paracetamol.",
  "diagnosis": "Viral Fever"
}
```

**Valid transitions:**
- `pending` → `confirmed` | `cancelled`
- `confirmed` → `completed` | `cancelled` | `no-show`

---

### PUT /appointments/:id/cancel *(Patient)*
Cancel with 24h advance notice requirement.

```json
{ "reason": "Schedule conflict" }
```

### POST /appointments/:id/rate *(Patient, completed only)*
```json
{ "score": 5, "review": "Excellent doctor, very thorough." }
```

---

## Medical Records Endpoints

### GET /records *(Protected)*
Get patient's medical records. Query: `type`, `page`, `limit`

### POST /records *(Protected, multipart/form-data)*
Upload a medical record. File field: `medicalRecord`

```
FormData:
  medicalRecord: <file>
  title: "Blood Test Report"
  type: "lab_report"
  description: "Annual checkup"
```

### DELETE /records/:id *(Patient only)*
Delete own record.

---

## Prescription Endpoints

### GET /prescriptions *(Patient)*
Get all active prescriptions.

### POST /prescriptions *(Doctor only)*
Create a digital prescription.

**Body:**
```json
{
  "appointment": "...",
  "patient": "...",
  "diagnosis": "Hypertension",
  "medications": [
    { "name": "Amlodipine", "dosage": "5mg", "frequency": "Once daily", "duration": "30 days" }
  ],
  "notes": "Monitor BP weekly. Low sodium diet.",
  "followUpDate": "2026-01-15T00:00:00.000Z"
}
```

### GET /prescriptions/:id/pdf *(Protected)*
Download prescription as PDF. Returns `application/pdf`.

---

## Notification Endpoints

### GET /notifications *(Protected)*
Get user notifications (latest 50).

**Response:**
```json
{
  "notifications": [...],
  "unreadCount": 3
}
```

### PUT /notifications/:id/read *(Protected)*
Mark a single notification as read.

### PUT /notifications/read-all *(Protected)*
Mark all notifications as read.

---

## Admin Endpoints *(Admin only)*

### GET /admin/analytics
System-wide analytics: user counts, appointment trends, revenue.

### GET /admin/users
All users with filters: `search`, `role`, `isActive`, `page`, `limit`

### PUT /admin/users/:id/toggle-block
Block or unblock a user account.

### GET /admin/doctors/pending
List doctors awaiting verification.

### PUT /admin/doctors/:id/verify
Verify or reject a doctor application.

```json
{ "action": "verify" }
// or
{ "action": "reject", "reason": "Invalid registration number" }
```

### GET /admin/departments
List all active departments.

### POST /admin/departments
Create a new department.

---

## AI Service Endpoints

### POST /ai/symptom-check *(Public)*
Analyze symptoms and suggest specialist.

**Body:**
```json
{ "symptoms": ["chest pain", "shortness of breath", "fatigue"] }
```

**Response:**
```json
{
  "disease": "Cardiovascular Condition",
  "specialization": "Cardiologist",
  "urgency": "high",
  "confidence": 87.5,
  "matchedSymptoms": [...]
}
```

**Urgency levels:** `low` | `medium` | `high` | `critical`

---

### POST /ai/health-risk *(Protected)*
Predict diabetes and heart disease risk.

**Body:**
```json
{
  "age": 45,
  "bmi": 28.5,
  "glucose": 115,
  "bloodPressure": 130,
  "insulin": 85,
  "dpf": 0.4
}
```

**Response:**
```json
{
  "diabetesRisk": { "percentage": 42.5, "level": "Medium", "factors": [...] },
  "heartRisk":    { "percentage": 55.0, "level": "Medium", "factors": [...] },
  "overallRisk":  { "percentage": 48.8, "level": "Medium" },
  "recommendations": [...]
}
```

---

### POST /ai/chat *(Public)*
Healthcare chatbot conversation.

**Body:**
```json
{
  "message": "How do I book an appointment?",
  "conversationHistory": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hello! How can I help?" }
  ]
}
```

**Response:**
```json
{
  "reply": "To book an appointment: 1) Go to Find Doctors...",
  "intent": "book_appointment"
}
```

---

### GET /ai/recommend-doctors *(Public)*
Smart doctor recommendations based on specialization and availability.

**Query:** `specialization`, `urgency`

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Descriptive error message",
  "errors": ["field1 is required", "field2 is invalid"]  // validation only
}
```

| HTTP Status | Meaning |
|-------------|---------|
| 400 | Bad request / validation error |
| 401 | Unauthorized — missing or invalid token |
| 403 | Forbidden — insufficient role |
| 404 | Resource not found |
| 409 | Conflict (e.g., duplicate email, slot taken) |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

---

## Rate Limits
- General API: **100 requests/minute** per IP
- Auth endpoints: **10 requests/15 minutes** per IP

---

## Data Models Summary

### User
`name`, `email`, `password (hashed)`, `role`, `phone`, `avatar`, `isActive`, `bloodGroup`, `gender`, `dateOfBirth`, `address`, `emergencyContact`

### Doctor  
`user (ref)`, `specialization`, `registrationNumber`, `yearsOfExperience`, `consultationFee`, `availability[]`, `isVerified`, `rating`, `qualifications[]`, `experience[]`

### Appointment  
`patient (ref)`, `doctor (ref)`, `appointmentDate`, `timeSlot`, `type`, `status`, `symptoms[]`, `consultationNotes`, `fee`, `rating`, `urgencyLevel`

### MedicalRecord  
`patient (ref)`, `title`, `type`, `fileUrl`, `description`, `tags[]`

### Prescription  
`appointment (ref)`, `patient (ref)`, `doctor (ref)`, `diagnosis`, `medications[]`, `notes`, `followUpDate`

### Notification  
`recipient (ref)`, `title`, `message`, `type`, `isRead`, `data`
