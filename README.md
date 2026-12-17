# 🏨 Hostelio — Hostel Room Booking & Allocation System

A full-stack, role-based **Hostel Room Booking & Allocation Management System** built with **React 19 (Vite)**, **Tailwind CSS v4**, **Node.js (Express)**, and **MongoDB Atlas**.

> For full technical specifications, database schemas, and REST API endpoints, see [HOSTELIO_DOC.md](./HOSTELIO_DOC.md).

---

## ✨ Key Features

- **3 Isolated Role Portals:** Dedicated dashboards and workflows for **Students**, **Hostel Wardens**, and **Master Administrators**.
- **Student Verification & Onboarding:** Public student registrations start as `pending` until verified and approved by an Administrator.
- **Temporary Password & Email Recovery:**
  - Admin-provisioned students and wardens receive 8-character temporary passwords with enforced first-login password updates (`mustChangePassword` guard on both frontend and backend).
  - Secure **Forgot & Reset Password** flow using SHA-256 hashed single-use tokens and **Nodemailer** SMTP delivery.
- **Eligibility & Allocation Rules:**
  - **Hostel-Level Eligibility:** Enforces gender (`male` / `female`) and academic year (`1st`–`4th Year`) compatibility.
  - **Same-Year Room Occupancy:** Multi-seater rooms restrict shared occupancy to students of the same academic year.
  - **Atomic Concurrency Lock:** Prevents overbooking and ensures room capacity is never exceeded.
- **Global Booking Session Control:** Administrators can open or close the campus-wide booking window in real time.
- **Payment Verification Workflow:** Students submit payment references (`UPI`, `Bank Transfer`, `Cash`, `Other`); Wardens or Admins must verify payment before room allocation can be approved.
- **Bulk Room Generator & Floor Overview:** Quickly generate dozens of rooms per floor with occupancy safeguards on deletion.
- **Digital Room Pass & Notifications:** Printable/viewable allocation pass for approved students plus persistent in-app notifications.
- **Public Contact Inquiries:** Integrated with **Web3Forms** on `/contact`.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite, React Router v7, Tailwind CSS v4, Framer Motion, Lucide React, Axios
- **Backend:** Node.js (ESM), Express.js, Mongoose 8, Helmet, Morgan, CORS, Nodemailer 9
- **Security & Auth:** Native Node.js `crypto` (PBKDF2/SHA-512 password hashing + HMAC-SHA256 JWT tokens), IP-based rate limiting on auth routes
- **Database:** MongoDB Atlas

---

## 🏛️ Role & Access Control Matrix

| Feature | Student | Warden | Master Admin |
| :--- | :---: | :---: | :---: |
| **Browse Eligible Hostels & Rooms** | ✅ | ✅ | ✅ |
| **Submit Booking & Payment Details** | ✅ *(When session open & approved)* | ❌ | ❌ |
| **View Active Digital Room Pass** | ✅ | ❌ | ❌ |
| **View Assigned Hostel & Residents** | ❌ | ✅ *(Assigned block)* | ✅ *(All blocks)* |
| **Toggle Room Maintenance Status** | ❌ | ✅ *(Assigned block)* | ✅ *(All blocks)* |
| **Verify / Reject Payments & Bookings** | ❌ | ✅ *(Assigned block)* | ✅ *(All blocks)* |
| **Approve / Reject / Suspend Students** | ❌ | ❌ | ✅ |
| **Provision & Manage Wardens** | ❌ | ❌ | ✅ |
| **Manage Hostels & Bulk Generate Rooms** | ❌ | ❌ | ✅ |
| **Start / Stop Global Booking Session** | ❌ | ❌ | ✅ |
| **System-Wide Analytics** | ❌ | ❌ | ✅ |

---

## 🗄️ Database Collections

1. **`User`** (`server/src/models/User.js`) — Students, Wardens, Admins, status lifecycle, credentials, and room/hostel references.
2. **`Hostel`** (`server/src/models/Hostel.js`) — Hostel blocks, gender, `allowedYears`, capacity counters, and amenities.
3. **`Room`** (`server/src/models/Room.js`) — Floor-organized rooms, capacity, occupancy, pricing, and status.
4. **`Booking`** (`server/src/models/Booking.js`) — Room requests, embedded payment verification subdocument, and review audit fields.
5. **`Notification`** (`server/src/models/Notification.js`) — Persistent user-scoped alerts and read state.
6. **`SystemSetting`** (`server/src/models/SystemSetting.js`) — Global `bookingSessionOpen` toggle and audit metadata.

---

## 🚀 Local Setup Guide

### Prerequisites
- **Node.js** v20.19+ or v22.12+
- **MongoDB Atlas** URI (or local MongoDB instance)

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd hostel-mgmt
```

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
cp .env.example .env
```
Update `server/.env` with your MongoDB URI, JWT secret, and SMTP credentials, then provision the initial Master Admin and start the server:
```bash
npm run create-admin -- "A-Strong-Unique-Password"
npm run dev
```
The API server will run on `http://localhost:5000` (health check: `GET /api/health`).

> **Note:** If you ever need to reset the Master Admin password, run `npm run reset-admin -- admin@hostelio.edu "A-Strong-Unique-Password"` inside `server/`. The account must change this password on next login.

### 3. Frontend Setup (`client/`)
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
The React client will run on `http://localhost:5173`.

---

## 🔑 Environment Variables

### Backend (`server/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/hostelio?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
CLIENT_URL=http://localhost:5173

# SMTP Email Service (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM="Hostelio Campus Residences <no-reply@hostelio.edu>"
```

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key_here
```

---

## 📋 Production Deployment Checklist

1. **MongoDB Atlas:** Whitelist your production server IP and use a dedicated database user.
2. **Backend Environment:** Set `NODE_ENV=production`, a strong 64-character `JWT_SECRET`, production `CLIENT_URL` for CORS, and valid SMTP credentials.
3. **Frontend Build:** Set `VITE_API_URL` to your production API URL and `VITE_SITE_URL` to the frontend's public origin (for example, `https://hostelio.example`). Run `npm run build` in `client/` to generate `dist/`; the build creates `robots.txt` and, when `VITE_SITE_URL` is set, a sitemap containing the public pages.
4. **HTTPS:** Ensure HTTPS is enabled on both frontend and backend origins.

5. **Recovery Test Script:** Never run `server/scripts/testAuthRecovery.js` against production. It is database-mutating and requires `RUN_AUTH_RECOVERY_TEST=true`, `TEST_RECOVERY_OLD_PASSWORD`, and `TEST_RECOVERY_NEW_PASSWORD` in an explicit development/test environment.
