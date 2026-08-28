# Hostelio — Hostel Room Booking Management System

A full-stack, production-ready Hostel Room Booking & Allocation Management System built with **React (Vite)**, **Node.js (Express)**, and **MongoDB Atlas**.

---

## 📌 1. Project Overview

**Hostelio** streamlines university and college residential hostel operations. It replaces manual paperwork with a centralized, automated web portal featuring:
- **Role-Based Portals**: Dedicated, isolated workspaces for **Students**, **Hostel Wardens**, and **Master Administrators**.
- **Real-Time Room Vacancies**: Live bed occupancy calculation across campus wings and floors.
- **Atomic Concurrency Control**: Prevents overbooking and ensures room capacity can never be exceeded.
- **Warden Scope Enforcement**: Wardens are restricted strictly to their assigned hostel residence.
- **In-App Persistent Notifications**: Real-time alerts for booking submissions, warden approvals, and rejections.
- **Digital Hostel Room Pass**: Verification pass with student credentials, allocated floor, semester fee, and roommate list.

---

## 🏛️ 2. Role & Access Control Matrix

| Feature | Student | Warden | Master Admin |
| :--- | :---: | :---: | :---: |
| **Browse Hostels & Available Rooms** | ✅ | ✅ | ✅ |
| **Submit Room Booking Application** | ✅ | ❌ | ❌ |
| **View Active Digital Room Pass** | ✅ | ❌ | ❌ |
| **View Assigned Hostel & Rooms** | ❌ | ✅ *(Assigned block)* | ✅ *(All campus blocks)* |
| **Toggle Room Maintenance Status** | ❌ | ✅ *(Assigned block)* | ✅ *(All campus blocks)* |
| **Approve / Reject Booking Requests**| ❌ | ✅ *(Assigned block)* | ✅ *(All campus blocks)* |
| **Inspect Live Room Occupants** | ❌ | ✅ *(Assigned block)* | ✅ *(All campus blocks)* |
| **Create & Manage Warden Accounts** | ❌ | ❌ | ✅ |
| **Create & Delete Hostels / Rooms** | ❌ | ❌ | ✅ |
| **System-Wide Analytics & Metrics** | ❌ | ❌ | ✅ |
| **Receive In-App Notifications** | ✅ | ✅ | ✅ |

---

## 🏗️ 3. Architecture & Data Flow

```text
                                  React Client (Port 5173)
                                            │
                                            │ Axios HTTP + Bearer JWT
                                            ▼
                                  Express API (Port 5000)
                                            │
                    ┌───────────────────────┼───────────────────────┐
                    ▼                       ▼                       ▼
            Auth Middleware          Warden Scoping          Atomic Controllers
          (Token & Role Guard)   (Hostel Assignment Guard) (Room Occupancy Lock)
                    │                       │                       │
                    └───────────────────────┼───────────────────────┘
                                            ▼
                                   Mongoose ODM Engine
                                            │
                                            ▼
                                  MongoDB Atlas Database
```

---

## 📦 4. Database Collections & Schema Models

1. **`User`** (`server/src/models/User.js`):
   - `name`, `email` (unique), `passwordHash`, `passwordSalt` (PBKDF2/SHA-512)
   - `role`: `'student' | 'warden' | 'admin'`
   - `studentId`, `phone`, `course`, `year`
   - `allocatedRoom`: Ref `Room`
   - `assignedHostel`: Ref `Hostel` (for wardens)
2. **`Hostel`** (`server/src/models/Hostel.js`):
   - `name`, `code` (unique), `type` (`'Boys' | 'Girls' | 'Co-ed'`), `location`, `description`, `amenities`, `totalRooms`, `totalCapacity`, `occupiedBeds`, `status`
3. **`Room`** (`server/src/models/Room.js`):
   - `hostel` (ref `Hostel`), `roomNumber`, `floor`, `roomType` (`'Single' | 'Double' | 'Triple' | 'Four-Bed'`), `capacity`, `occupied`, `pricePerSemester`, `facilities`, `status`
   - Virtual: `availableBeds = capacity - occupied`
4. **`Booking`** (`server/src/models/Booking.js`):
   - `student` (ref `User`), `hostel` (ref `Hostel`), `room` (ref `Room`), `status` (`'Pending' | 'Allocated' | 'Rejected' | 'Cancelled'`), `requestedAt`, `allocatedAt`, `reviewedBy`, `rejectionReason`, `remarks`
5. **`Notification`** (`server/src/models/Notification.js`):
   - `recipient` (ref `User`), `title`, `message`, `type` (`'booking' | 'allocation' | 'system'`), `read`, `link`, `createdAt`

---

## 🚀 5. Local Setup Guide

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Database (Atlas URI or Local MongoDB instance)

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit server/.env with your MONGODB_URI and JWT_SECRET
npm run dev
```
Backend will start on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Frontend will start on `http://localhost:5173`.

---

## 🔑 6. Environment Variables Reference

### Backend (`server/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/hostelio?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 👤 7. Automated Seeding & Demo Logins

If the database is clean, the server automatically provisions the default test accounts and sample rooms upon first request:

| Role | Email | Password | Assigned Scope |
| :--- | :--- | :--- | :--- |
| **Master Admin** | `admin@hostelio.edu` | `Admin@1234` | System-wide authority |
| **Hostel Warden** | `warden@hostelio.edu` | `Warden@1234` | Aryabhata Hall (`ARY-H1`) |
| **Student** | `rahul.sharma@hostelio.edu` | `Student@1234` | Student applicant |

> **Quick Login Shortcut**: On the `/login` page, click any of the 3 instant role buttons (**Admin**, **Warden**, **Student**) to automatically fill the credentials.

---

## 📋 8. Manual Deployment Checklist (For Production)

When you are ready to deploy manually:

1. **MongoDB Atlas**:
   - Ensure Network Access allows your production server IP (or `0.0.0.0/0` with secure user auth).
   - Use the production MongoDB URI string in backend environment variables.
2. **Server Environment**:
   - Set `NODE_ENV=production`.
   - Set `JWT_SECRET` to a strong 64-character random string.
   - Set `CLIENT_URL` to your production frontend domain (for CORS header whitelisting).
3. **Frontend Client Build**:
   - Set `VITE_API_URL=https://your-api-domain.com/api` in your frontend environment.
   - Run `npm run build` in the `client` directory to generate the static `dist/` bundle.
   - Deploy `dist/` to your static host (e.g. Vercel, Netlify, Nginx, or AWS S3).
4. **Security Check**:
   - Ensure HTTPS is enabled on both frontend and backend.
