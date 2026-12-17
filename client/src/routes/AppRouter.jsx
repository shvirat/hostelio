import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext.jsx';
import ProtectedRoute from '../components/auth/ProtectedRoute.jsx';
import PageMetadata from '../components/seo/PageMetadata.jsx';

// Layouts
import AuthLayout from '../layouts/AuthLayout.jsx';
import StudentLayout from '../layouts/StudentLayout.jsx';
import WardenLayout from '../layouts/WardenLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';

// Public & Auth Pages
import Landing from '../pages/Landing.jsx';
import HowItWorks from '../pages/HowItWorks.jsx';
import PublicHostels from '../pages/PublicHostels.jsx';
import About from '../pages/About.jsx';
import Contact from '../pages/Contact.jsx';
import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';
import ForgotPassword from '../pages/ForgotPassword.jsx';
import ResetPassword from '../pages/ResetPassword.jsx';
import ChangePassword from '../pages/ChangePassword.jsx';
import NotFound from '../pages/NotFound.jsx';

// Student Pages
import StudentDashboard from '../pages/student/Dashboard.jsx';
import StudentHostels from '../pages/student/Hostels.jsx';
import StudentRooms from '../pages/student/Rooms.jsx';
import StudentRoomDetails from '../pages/student/RoomDetails.jsx';
import StudentBookings from '../pages/student/Bookings.jsx';
import StudentProfile from '../pages/student/Profile.jsx';

// Warden Pages
import WardenDashboard from '../pages/warden/Dashboard.jsx';
import WardenHostel from '../pages/warden/Hostel.jsx';
import WardenRooms from '../pages/warden/Rooms.jsx';
import WardenBookings from '../pages/warden/Bookings.jsx';
import WardenStudents from '../pages/warden/Students.jsx';
import WardenProfile from '../pages/warden/Profile.jsx';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard.jsx';
import AdminWardens from '../pages/admin/Wardens.jsx';
import AdminHostels from '../pages/admin/Hostels.jsx';
import AdminRooms from '../pages/admin/Rooms.jsx';
import AdminBookings from '../pages/admin/Bookings.jsx';
import AdminStudents from '../pages/admin/Students.jsx';

const AppRouter = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PageMetadata />
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/hostels" element={<PublicHostels />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Route>

          {/* Dedicated Protected Change-Password Route */}
          <Route path="/change-password" element={<ChangePassword />} />

          {/* Protected Student Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student" element={<StudentLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="hostels" element={<StudentHostels />} />
              <Route path="rooms" element={<StudentRooms />} />
              <Route path="rooms/:id" element={<StudentRoomDetails />} />
              <Route path="bookings" element={<StudentBookings />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>
          </Route>

          {/* Protected Warden Routes */}
          <Route element={<ProtectedRoute allowedRoles={['warden']} />}>
            <Route path="/warden" element={<WardenLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<WardenDashboard />} />
              <Route path="hostel" element={<WardenHostel />} />
              <Route path="rooms" element={<WardenRooms />} />
              <Route path="bookings" element={<WardenBookings />} />
              <Route path="students" element={<WardenStudents />} />
              <Route path="profile" element={<WardenProfile />} />
            </Route>
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="wardens" element={<AdminWardens />} />
              <Route path="hostels" element={<AdminHostels />} />
              <Route path="rooms" element={<AdminRooms />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="students" element={<AdminStudents />} />
            </Route>
          </Route>

          {/* 404 Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default AppRouter;
