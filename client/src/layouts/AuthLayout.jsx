import { Outlet, Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-6 w-full">
      {/* Header with Logo */}
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5 group">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xs group-hover:bg-indigo-700 transition-colors">
            <Building2 className="w-5 h-5" />
          </div>
          <span className="text-xl font-extrabold text-slate-900 tracking-tight">
            Hostel<span className="text-indigo-600">io</span>
          </span>
        </Link>

        <Link
          to="/"
          className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
        >
          ← Back to Home
        </Link>
      </div>

      {/* Main Form Container */}
      <div className="w-full max-w-md mx-auto my-8">
        <Outlet />
      </div>

      {/* Footer text */}
      <div className="text-center text-xs text-slate-400 pb-2">
        © {new Date().getFullYear()} Hostelio — Hostel Room Booking Management System
      </div>
    </div>
  );
};

export default AuthLayout;
