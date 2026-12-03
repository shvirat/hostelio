# 📘 Hostelio — Hostel Room Booking & Allocation System Documentation

> **Project Goal:** A full-stack, role-based Campus Hostel Room Booking & Allocation Management System (**Student**, **Warden**, **Admin**) built with React, Vite, Express.js, and MongoDB Atlas.

---

## 📑 Table of Contents
1. [Architecture & Tech Stack](#-1-architecture--tech-stack)
2. [Database Models & Schemas](#-2-database-models--schemas)
3. [Core Business Rules & Security](#-3-core-business-rules--security)
4. [REST API Specification](#-4-rest-api-specification)
5. [Project Directory Layout](#-5-project-directory-layout)
6. [Frontend Routes & Role Portals](#-6-frontend-routes--role-portals)
7. [Environment Variables & Setup](#-7-environment-variables--setup)
8. [End-to-End Verification Flow](#-8-end-to-end-verification-flow)

---

## 🏛️ 1. Architecture & Tech Stack

```text
┌─────────────────────────────────────────────────────────────┐
│               React 19 Client (Vite Port 5173)              │
│   Tailwind CSS v4 • Framer Motion • Lucide • React Router   │
└──────────────────────────────┬──────────────────────────────┘
                               │ Axios HTTP + Bearer JWT
                               ▼
┌─────────────────────────────────────────────────────────────┐
│              Express.js REST API (Port 5000)                │
│  Helmet • CORS • Rate Limiter • RBAC Middleware • Nodemailer│
└──────────────────────────────┬──────────────────────────────┘
                               │ Mongoose 8 ODM
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   MongoDB Atlas Database                    │
│  users • hostels • rooms • bookings • notifications •       │
│  systemsettings                                             │
└─────────────────────────────────────────────────────────────┘
```

### Core Tech Stack
- **Backend (`server/`):** Node.js (ESM), Express.js `^4.21.2`, Mongoose `^8.9.5`, Helmet `^8.0.0`, CORS, Morgan, Dotenv, Nodemailer `^9.0.6`.
- **Authentication & Crypto:** Native Node.js `crypto` module — PBKDF2 with SHA-512 (10,000 iterations, 16-byte random salt, timing-safe comparison) and custom HMAC-SHA256 JWT tokens (7-day expiry).
- **Frontend (`client/`):** React `^19.2.8`, Vite `^8.2.0`, React Router `^7.18.2`, Tailwind CSS `^4.3.3` (`@tailwindcss/vite`), Framer Motion `^13.1.1`, Lucide React `^1.33.0`, Axios `^1.19.0`.
- **External Services:**
  - **MongoDB Atlas:** Cloud database storage.
  - **Nodemailer (SMTP):** Password reset email delivery (with console simulation fallback when SMTP credentials are not configured).
  - **Web3Forms:** Public contact inquiry submission on `/contact`.

---

## 🗄️ 2. Database Models & Schemas

### 1. `User` (`server/src/models/User.js`)
Stores Students, Wardens, and Admins. Includes `toSafeObject()` to strip `passwordHash`, `passwordSalt`, `passwordResetTokenHash`, and `passwordResetExpiresAt`.
- **Identity & Auth:** `name`, `email` (unique, lowercase), `passwordHash`, `passwordSalt`, `role` (`'student' | 'warden' | 'admin'`), `mustChangePassword` (Boolean), `passwordResetTokenHash`, `passwordResetExpiresAt`.
- **Status & Audit:** `status` (`'pending' | 'approved' | 'rejected' | 'suspended' | 'Active' | 'Suspended' | 'Inactive'`), `rejectionReason`, `approvedAt`, `approvedBy`, `rejectedAt`, `rejectedBy`, `suspendedAt`, `suspendedBy`.
- **Student Fields:** `gender` (`'male' | 'female'`), `studentId` (sparse), `phone`, `course`, `academicYear` (`1 | 2 | 3 | 4`), `year` (`'1st Year'`, etc.), `allocatedRoom` (ref `Room`).
- **Warden Fields:** `assignedHostel` (ref `Hostel`).

### 2. `Hostel` (`server/src/models/Hostel.js`)
Represents residential blocks with hostel-level eligibility rules and virtual `availableBeds`.
- **Fields:** `name`, `code` (unique, uppercase), `gender` (`'male' | 'female'`), `allowedYears` (`[Number]`, default `[1, 2, 3, 4]`), `type` (`'Boys' | 'Girls' | 'Co-ed'`), `location`, `description`, `totalRooms`, `totalCapacity`, `occupiedBeds`, `status` (`'Active' | 'Maintenance' | 'Inactive'`), `amenities` (`[String]`).
- **Note:** Eligibility is enforced strictly at the hostel level (`gender` + `allowedYears`). Floors are organizational only.

### 3. `Room` (`server/src/models/Room.js`)
Represents individual rooms organized by floor within a hostel.
- **Fields:** `hostel` (ref `Hostel`), `roomNumber` (uppercase), `floor` (Number $\ge 0$), `roomType` (`'Single' | 'Double' | 'Triple' | 'Four-Bed'`), `capacity` (`1`–`8`), `occupied` (Number), `facilities` (`[String]`), `status` (`'Available' | 'Full' | 'Maintenance' | 'Inactive'`), `pricePerSemester` (default `25000`).
- **Indexes & Virtuals:** Compound unique index `{ hostel: 1, roomNumber: 1 }`; virtual `availableBeds`.

### 4. `Booking` (`server/src/models/Booking.js`)
Tracks student room allocation requests, offline/reference payment verification, and review history.
- **Fields:** `student` (ref `User`), `hostel` (ref `Hostel`), `room` (ref `Room`), `status` (`'Pending' | 'Allocated' | 'Rejected' | 'Cancelled'`), `requestedAt`, `reviewedAt`, `reviewedBy`, `rejectionReason`, `allocatedAt`, `cancelledAt`, `remarks`.
- **Embedded `payment` Subdocument:** `method` (`'UPI' | 'Bank Transfer' | 'Cash' | 'Other'`), `transactionId`, `amount`, `paidAt`, `status` (`'Submitted' | 'Verified' | 'Rejected'`), `verifiedAt`, `verifiedBy`, `rejectionReason`.
- **Indexes:** `{ student: 1, status: 1 }`, `{ room: 1, status: 1 }`, `{ 'payment.status': 1 }`.

### 5. `Notification` (`server/src/models/Notification.js`)
User-scoped notifications for booking updates, payment verification, and system events.
- **Fields:** `recipient` (ref `User`), `title`, `message`, `type` (`'booking' | 'allocation' | 'system' | 'maintenance'`), `read` (Boolean), `link`.
- **Index:** `{ recipient: 1, read: 1, createdAt: -1 }`.

### 6. `SystemSetting` (`server/src/models/SystemSetting.js`)
Global system configuration (e.g., `key: 'bookingSession'`).
- **Fields:** `key` (unique), `bookingSessionOpen` (Boolean, default `false`), `updatedBy` (ref `User`).

---

## 🛡️ 3. Core Business Rules & Security

1. **Authentication & Temporary Passwords:**
   - Public registration creates students with `role: 'student'` and `status: 'pending'` (requires Admin approval before booking).
   - Admin-created students and wardens receive an 8-character temporary password (`First3Letters + 5Digits`) and `mustChangePassword: true`.
   - Backend `protect` middleware blocks all protected endpoints (except `/api/auth/change-password`) with HTTP `403` (`PASSWORD_CHANGE_REQUIRED`) until the temporary password is replaced.
   - Regular password changes (`mustChangePassword: false`) strictly require `currentPassword` verification on the backend.
2. **Forgot & Reset Password:**
   - Generates a 32-byte random token, stores its SHA-256 hash with a 20-minute expiration, sends the reset link via Nodemailer, and invalidates the token after single use.
3. **Rate Limiting:**
   - `createRateLimiter(20, 15 * 60 * 1000)` protects `/register`, `/login`, `/forgot-password`, and `/reset-password/:token`.
4. **Role & Warden Scoping:**
   - `authorize('admin')`, `authorize('warden')`, `authorize('student')` guard all private routes.
   - Wardens are strictly scoped to `req.user.assignedHostel` for viewing rooms/students/bookings, updating room status, verifying payments, and approving/rejecting bookings.
5. **Booking Eligibility & Concurrency:**
   - **Booking Session Gate:** `SystemSetting.bookingSessionOpen` must be `true` for students to submit requests.
   - **Student Status Gate:** Only `approved` / `Active` students can submit bookings.
   - **Hostel Eligibility:** Student `gender` must match hostel `gender`, and `hostel.allowedYears` must include `student.academicYear`.
   - **Same-Year Room Rule:** Multi-seater rooms with existing occupants (`occupied > 0`) only accept applicants from the same `academicYear`.
   - **Atomic Capacity Increment:** `approveBooking` requires `payment.status === 'Verified'` and uses an atomic `Room.findOneAndUpdate` with `$expr: { $lt: ['$occupied', '$capacity'] }` to prevent overbooking.
   - **Deletion Safeguards:** `deleteRoom` and `deleteHostel` reject deletion if any room has `occupied > 0` or allocated students.

---

## 📡 4. REST API Specification

All endpoints are mounted under `/api`.

### Health Check
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & MongoDB Atlas connection status |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Register student account (`status: 'pending'`) |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticate user & issue JWT |
| `POST` | `/api/auth/forgot-password` | Public (Rate-limited) | Send password reset email via Nodemailer |
| `POST` | `/api/auth/reset-password/:token` | Public (Rate-limited) | Reset password with single-use token |
| `GET` | `/api/auth/me` | Private | Get authenticated user profile |
| `PATCH` | `/api/auth/profile` | Private | Update allowed profile fields (`name`, `phone`, `course`) |
| `POST` | `/api/auth/change-password` | Private | Change password (required for first-login temp password) |

### Hostels (`/api/hostels`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/hostels` | Public / Optional Auth | List hostels (filtered by gender/year for students) |
| `GET` | `/api/hostels/:id` | Public / Optional Auth | Get single hostel details |
| `POST` | `/api/hostels` | Admin | Create hostel block |
| `PATCH` | `/api/hostels/:id` | Admin | Update hostel details & allowed years |
| `DELETE` | `/api/hostels/:id` | Admin | Delete hostel (blocked if occupied) |

### Rooms (`/api/rooms`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/rooms` | Public / Optional Auth | List rooms with filters & student compatibility flags |
| `GET` | `/api/rooms/:id` | Public / Optional Auth | Get room details & same-year compatibility |
| `GET` | `/api/rooms/hostel/:hostelId` | Public / Optional Auth | List rooms for a specific hostel |
| `GET` | `/api/rooms/:id/occupants` | Admin / Warden | View current occupants of a room |
| `POST` | `/api/rooms` | Admin | Create single room |
| `PATCH` | `/api/rooms/:id` | Admin | Update room details |
| `DELETE` | `/api/rooms/:id` | Admin | Delete room (blocked if occupied) |
| `POST` | `/api/rooms/bulk-generate` | Admin | Bulk generate rooms for a floor |
| `PATCH` | `/api/rooms/bulk-update` | Admin | Bulk update selected rooms |
| `POST` | `/api/rooms/bulk-delete` | Admin | Bulk delete unoccupied rooms |

### Bookings & Payments (`/api/bookings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/bookings` | Student | Submit room booking + payment details |
| `GET` | `/api/bookings/my` | Student | Get student's bookings & active allocation |
| `GET` | `/api/bookings/:id` | Student / Warden / Admin | Get single booking (owner/assigned warden/admin only) |
| `PATCH` | `/api/bookings/:id/cancel` | Student | Cancel pending booking |
| `GET` | `/api/bookings/admin/all` | Admin | List all bookings with filters & stats |
| `PATCH` | `/api/bookings/:id/payment/verify` | Admin / Warden | Verify payment before allocation |
| `PATCH` | `/api/bookings/:id/payment/reject` | Admin / Warden | Reject payment with reason |
| `PATCH` | `/api/bookings/:id/approve` | Admin / Warden | Approve booking & atomically allocate room |
| `PATCH` | `/api/bookings/:id/reject` | Admin / Warden | Reject booking with reason |

### Warden Scoped (`/api/warden`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/warden/hostel` | Warden | Get assigned hostel & occupancy metrics |
| `GET` | `/api/warden/rooms` | Warden | List rooms in assigned hostel |
| `PATCH` | `/api/warden/rooms/:id/status` | Warden | Update room status (`Available`, `Maintenance`, etc.) |
| `GET` | `/api/warden/students` | Warden | List students allocated to assigned hostel |
| `GET` | `/api/warden/bookings` | Warden | List bookings for assigned hostel |

### Admin Student & Warden Management
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/students` | Admin | List students with status counts & filters |
| `POST` | `/api/admin/students` | Admin | Create approved student with temp password |
| `PATCH` | `/api/admin/students/:id/status` | Admin | Approve, reject, or suspend student |
| `PUT` | `/api/admin/students/:id` | Admin | Update student profile & eligibility fields |
| `DELETE` | `/api/admin/students/:id` | Admin | Delete unallocated student |
| `GET` | `/api/admin/wardens` | Admin | List all wardens & assigned hostels |
| `POST` | `/api/admin/wardens` | Admin | Provision warden with temp password |
| `PATCH` | `/api/admin/wardens/:id` | Admin | Update warden profile/status/password |
| `PATCH` | `/api/admin/wardens/:id/assignment` | Admin | Reassign warden to a hostel |
| `PATCH` | `/api/admin/wardens/:id/deactivate` | Admin | Deactivate warden (`suspended`) |
| `PATCH` | `/api/admin/wardens/:id/activate` | Admin | Activate warden (`approved`) |
| `DELETE` | `/api/admin/wardens/:id` | Admin | Delete warden account |

### Notifications, Analytics & System
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Private | Get user's notifications & unread count |
| `PATCH` | `/api/notifications/read-all` | Private | Mark all notifications as read |
| `PATCH` | `/api/notifications/:id/read` | Private | Mark single notification as read |
| `GET` | `/api/analytics/admin` | Admin | Consolidated system-wide analytics |
| `GET` | `/api/analytics/warden` | Warden | Assigned hostel analytics |
| `GET` | `/api/system/booking-session` | Public / Optional Auth | Get global booking session open/closed state |
| `POST` | `/api/system/booking-session/start` | Admin | Open global booking session |
| `POST` | `/api/system/booking-session/stop` | Admin | Close global booking session |

---

## 📂 5. Project Directory Layout

```text
hostel-mgmt/
├── server/
│   ├── scripts/
│   │   ├── createAdmin.js               # Initial master admin provisioning script
│   │   └── resetAdmin.js                # Emergency admin password reset script
│   ├── src/
│   │   ├── config/db.js                 # MongoDB Atlas connection
│   │   ├── controllers/
│   │   │   ├── adminStudentController.js
│   │   │   ├── adminWardenController.js
│   │   │   ├── analyticsController.js
│   │   │   ├── authController.js
│   │   │   ├── bookingController.js
│   │   │   ├── hostelController.js
│   │   │   ├── notificationController.js
│   │   │   ├── roomController.js
│   │   │   ├── systemSettingController.js
│   │   │   └── wardenController.js
│   │   ├── middleware/
│   │   │   ├── auth.js                  # protect, optionalAuth, authorize, mustChangePassword gate
│   │   │   ├── errorHandler.js          # Global error handler
│   │   │   └── rateLimiter.js           # In-memory IP rate limiter
│   │   ├── models/
│   │   │   ├── Booking.js
│   │   │   ├── Hostel.js
│   │   │   ├── Notification.js
│   │   │   ├── Room.js
│   │   │   ├── SystemSetting.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── index.js                 # Central API router & /health
│   │   │   ├── adminStudentRoutes.js
│   │   │   ├── adminWardenRoutes.js
│   │   │   ├── analyticsRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── bookingRoutes.js
│   │   │   ├── hostelRoutes.js
│   │   │   ├── notificationRoutes.js
│   │   │   ├── roomRoutes.js
│   │   │   ├── systemRoutes.js
│   │   │   └── wardenRoutes.js
│   │   ├── services/emailService.js     # Nodemailer SMTP service + dev fallback
│   │   ├── utils/
│   │   │   ├── ApiResponse.js
│   │   │   ├── auth.js                  # PBKDF2 hashing & HMAC-SHA256 JWT
│   │   │   └── notification.js
│   │   └── app.js
│   ├── .env.example
│   └── package.json
│
└── client/
    ├── src/
    │   ├── components/
    │   │   ├── auth/ProtectedRoute.jsx
    │   │   ├── hostels/ManageFloorsModal.jsx
    │   │   ├── layout/{Footer,Navbar,Sidebar}.jsx
    │   │   ├── rooms/{BulkRoomGeneratorModal,RoomOccupantsModal}.jsx
    │   │   └── ui/{Badge,Button,Card,EmptyState,Input,NotificationDropdown,Spinner,SystemStatusBanner}.jsx
    │   ├── context/AuthContext.jsx
    │   ├── layouts/{AdminLayout,AuthLayout,StudentLayout,WardenLayout}.jsx
    │   ├── pages/
    │   │   ├── {Landing,HowItWorks,PublicHostels,About,Contact,NotFound}.jsx
    │   │   ├── {Login,Register,ForgotPassword,ResetPassword,ChangePassword}.jsx
    │   │   ├── student/{Dashboard,Hostels,Rooms,RoomDetails,Bookings,Profile}.jsx
    │   │   ├── warden/{Dashboard,Hostel,Rooms,Bookings,Students,Profile}.jsx
    │   │   └── admin/{Dashboard,Wardens,Hostels,Rooms,Bookings,Students}.jsx
    │   ├── routes/AppRouter.jsx
    │   ├── services/api.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

---

## 💻 6. Frontend Routes & Role Portals

- **Public Routes:** `/`, `/how-it-works`, `/hostels`, `/about`, `/contact`
- **Auth Routes:** `/login`, `/register`, `/forgot-password`, `/reset-password/:token`, `/change-password`
- **Student Portal (`/student/*`):** `dashboard`, `hostels`, `rooms`, `rooms/:id`, `bookings`, `profile`
- **Warden Portal (`/warden/*`):** `dashboard`, `hostel`, `rooms`, `bookings`, `students`, `profile`
- **Admin Portal (`/admin/*`):** `dashboard`, `wardens`, `hostels`, `rooms`, `bookings`, `students`

---

## ⚙️ 7. Environment Variables & Setup

### Backend (`server/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/hostelio?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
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

### Initial Admin Setup & Running Locally
```bash
# 1. Install & provision initial admin (server/)
cd server
npm install
npm run create-admin
npm run dev

# 2. Install & start frontend (client/)
cd client
npm install
npm run dev
```

---

## 🧪 8. End-to-End Verification Flow

1. **Servers Running:** Backend on `http://localhost:5000` (`/api/health` returns `Connected`) and Frontend on `http://localhost:5173`.
2. **Admin Setup:** Log in with Admin credentials $\rightarrow$ Create a Hostel (`gender`, `allowedYears`) $\rightarrow$ Use **Bulk Floor & Room Generator** to generate rooms $\rightarrow$ Click **Start Booking Session**.
3. **Student Registration & Approval:** Register a student on `/register` (`status: 'pending'`) $\rightarrow$ Approve the student in **Admin → Students**.
4. **Booking & Payment:** Log in as the approved student $\rightarrow$ Browse eligible hostel/rooms $\rightarrow$ Submit room request with payment details (`UPI` / `Bank Transfer` / `Cash`).
5. **Verification & Allocation:** Log in as Admin or assigned Warden $\rightarrow$ **Verify Payment** $\rightarrow$ **Approve Allocation** $\rightarrow$ Verify student's dashboard displays the Digital Room Pass and room occupancy increments atomically.
