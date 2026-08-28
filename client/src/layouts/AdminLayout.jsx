import { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  LogOut,
  Building2,
  LayoutDashboard,
  DoorOpen,
  ClipboardList,
  Users,
  Shield,
  UserCheck,
} from 'lucide-react';
import Sidebar from '../components/layout/Sidebar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import NotificationDropdown from '../components/ui/NotificationDropdown.jsx';

const AdminLayout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="h-screen bg-slate-50 flex w-full overflow-hidden">
      {/* Desktop Fixed Sidebar */}
      <Sidebar />

      {/* Main Scrollable Viewport Container */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 h-16 flex items-center justify-between px-4 sm:px-8 shadow-xs shrink-0">
          {/* Mobile Header Brand & Menu */}
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <span className="text-lg font-black text-slate-900 tracking-tight">
              Hostel<span className="text-indigo-600">io</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Shield className="w-4 h-4 text-indigo-600" />
            <span>Master Administration Portal</span>
          </div>

          {/* User controls & notifications */}
          <div className="flex items-center gap-3">
            {/* Notification Bell Dropdown */}
            <NotificationDropdown />

            <div className="flex items-center gap-2.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/80">
              <div className="w-7 h-7 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-xs">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[120px]">
                  {user?.name || 'Administrator'}
                </p>
                <p className="text-[10px] text-slate-500 leading-tight">Master Admin</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Mobile Sidebar Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-4 py-3 space-y-1 shadow-md">
            {[
              { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { path: '/admin/wardens', label: 'Wardens', icon: UserCheck },
              { path: '/admin/hostels', label: 'Hostels', icon: Building2 },
              { path: '/admin/rooms', label: 'Rooms', icon: DoorOpen },
              { path: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
              { path: '/admin/students', label: 'Students', icon: Users },
            ].map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Icon className="w-5 h-5 text-slate-400" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
