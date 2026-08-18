# Your Dentist - Backend

Node.js + Express + MongoDB backend for the dental clinic appointment system.

## Setup

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Create a `.env` file in the root (see `.env.example` structure below):
   \`\`\`env
   PORT=5000
   MONGO_URI=your_mongodb_atlas_connection_string
   WHATSAPP_ACCESS_TOKEN=
   WHATSAPP_PHONE_NUMBER_ID=
   WHATSAPP_BUSINESS_ACCOUNT_ID=
   CLINIC_WHATSAPP_NUMBER=

   # Admin panel
   ADMIN_EMAIL=admin@yourdentistjaipur.com
   ADMIN_PASSWORD_HASH=            # generate using scripts/generateAdminHash.js
   JWT_SECRET=                     # long random string
   JWT_EXPIRES_IN=1d
   \`\`\`

3. Generate your admin password hash (do this once, then paste into `.env`):
   \`\`\`bash
   node scripts/generateAdminHash.js "yourSecurePassword"
   \`\`\`

4. Run the server:
   \`\`\`bash
   npm run dev
   \`\`\`

Server runs on `https://yourdeintistcomplete.onrender.com`

## API Endpoints

### POST /api/appointments

Creates a new appointment.

**Request body:**
\`\`\`json
{
  "name": "Rahul Sharma",
  "phone": "9876543210",
  "email": "rahul@test.com",
  "service": "Dental Implant",
  "preferredDate": "2026-08-15",
  "message": "Need consultation"
}
\`\`\`

**Required fields:** name, phone, service, preferredDate
**Optional fields:** email, message

**Validation rules:**
- `phone`: must be a valid 10-digit Indian number (starts with 6-9)
- `email`: must be valid format if provided
- `preferredDate`: cannot be in the past
- Rate limit: 5 requests per IP per 15 minutes

**Success response (201):**
\`\`\`json
{
  "success": true,
  "message": "Appointment booked successfully",
  "data": { ... }
}
\`\`\`

**Error response (400/500):**
\`\`\`json
{
  "success": false,
  "error": "error message here"
}
\`\`\`

### POST /api/admin/login
Admin login. Returns a JWT token (valid for `JWT_EXPIRES_IN`, default 1 day).

**Request body:**
\`\`\`json
{ "email": "admin@yourdentistjaipur.com", "password": "yourSecurePassword" }
\`\`\`
**Success response (200):**
\`\`\`json
{ "success": true, "message": "Login successful", "token": "..." }
\`\`\`
Rate limited: 10 attempts per IP per 15 minutes.

All routes below require header: `Authorization: Bearer <token>`

### GET /api/admin/me
Returns the logged-in admin's info (use this to verify a saved token is still valid).

### GET /api/admin/appointments
List appointments. Supports query params:
- `status` — filter by `pending` / `confirmed` / `cancelled` / `completed`
- `search` — matches against name, phone, email
- `page`, `limit` — pagination (default page=1, limit=20, max limit=100)
- `sort` — mongoose sort string (default `-createdAt`, i.e. newest first)

**Response (200):**
\`\`\`json
{ "success": true, "count": 20, "total": 57, "page": 1, "totalPages": 3, "data": [ ... ] }
\`\`\`

### GET /api/admin/appointments/stats/summary
Dashboard counts: `total`, `pending`, `confirmed`, `cancelled`, `completed`, `today`.

### GET /api/admin/appointments/:id
Single appointment by id.

### PATCH /api/admin/appointments/:id
Update status. Body: `{ "status": "confirmed" }` (one of pending/confirmed/cancelled/completed).

### DELETE /api/admin/appointments/:id
Deletes an appointment.

## Status
- ✅ Server, DB, API, validation, security — working
- ✅ Admin panel APIs (login, list/filter/search, status update, delete, stats) — working
- 🔜 WhatsApp notification — pending Meta setup

## Notes for Frontend Developer
- CORS is enabled for the origins listed in `server.js` — add your admin panel's origin (e.g. an admin subdomain or `localhost` port) to the `corsOptions.origin` array in `server.js` if it isn't already there
- Send requests as `Content-Type: application/json`
- Store the JWT token from `/api/admin/login` (e.g. in memory or a secure cookie) and send it as `Authorization: Bearer <token>` on every admin request
- A public visitor can only create appointments (`POST /api/appointments`); everything under `/api/admin` requires login