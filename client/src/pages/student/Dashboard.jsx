import { useState, useEffect } from 'react';
import {
  Building2,
  DoorOpen,
  ClipboardList,
  ArrowRight,
  User,
  CheckCircle,
  Calendar,
  Sparkles,
  BedDouble,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { getHostels, getRooms, getMyBookings } from '../../services/api.js';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalHostels: 0,
    totalRooms: 0,
    availableRooms: 0,
    isLoading: true,
  });

  const [activeBooking, setActiveBooking] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [hostelsRes, roomsRes, bookingsRes] = await Promise.all([
          getHostels(),
          getRooms(),
          getMyBookings(),
        ]);

        const hostels = hostelsRes.data?.data?.hostels || [];
        const rooms = roomsRes.data?.data?.rooms || [];
        const available = rooms.filter(
          (r) => r.status === 'Available' && r.capacity - (r.occupied || 0) > 0
        ).length;

        setStats({
          totalHostels: hostels.length,
          totalRooms: rooms.length,
          availableRooms: available,
          isLoading: false,
        });

        if (bookingsRes.data?.success) {
          setActiveBooking(bookingsRes.data.data?.activeBooking || null);
        }
      } catch (err) {
        console.error('Failed to load student dashboard stats:', err);
        setStats((prev) => ({ ...prev, isLoading: false }));
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 w-full">
      {/* Account Verification Pending Banner */}
      {user?.status === 'pending' && (
        <div className="p-4 sm:p-5 bg-amber-50/90 border border-amber-200/90 rounded-3xl flex items-start gap-3.5 text-xs text-amber-900 shadow-2xs">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-amber-950 text-xs">Account Verification in Progress</span>
              <Badge variant="warning">Pending Admin Review</Badge>
            </div>
            <p className="text-amber-800 leading-relaxed">
              Your student profile registration is currently awaiting verification by the college administration. You can explore residential blocks and campus rules in the meantime. Room allocation requests will be automatically unlocked once your profile is verified.
            </p>
          </div>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 text-white p-6 sm:p-8 rounded-3xl shadow-md relative overflow-hidden">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>Welcome back, {user?.name?.split(' ')[0] || 'Student'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Hostel Allocation Portal
          </h1>
          <p className="text-sm text-indigo-200 max-w-xl">
            Browse available residential blocks, check live floor vacancy, and manage your room applications.
          </p>
        </div>

        <div className="z-10 flex sm:flex-col items-start sm:items-end gap-2 shrink-0">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Active Semester: 2026-27
          </span>
          <span className="text-xs text-indigo-300">Roll No: {user?.studentId || 'N/A'}</span>
        </div>
      </div>

      {/* Dynamic Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Hostel Blocks
            </p>
            <p className="text-2xl font-extrabold text-slate-900">
              {stats.isLoading ? <Spinner size="sm" /> : stats.totalHostels}
            </p>
            <p className="text-[11px] text-indigo-600 font-medium">Boys, Girls & Co-ed</p>
          </div>
          <div className="w-11 h-11 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-indigo-600" />
          </div>
        </Card>

        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Rooms
            </p>
            <p className="text-2xl font-extrabold text-slate-900">
              {stats.isLoading ? <Spinner size="sm" /> : stats.totalRooms}
            </p>
            <p className="text-[11px] text-slate-500 font-medium">Across all campus floors</p>
          </div>
          <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
            <DoorOpen className="w-5 h-5 text-amber-600" />
          </div>
        </Card>

        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Vacant Rooms
            </p>
            <p className="text-2xl font-extrabold text-emerald-600">
              {stats.isLoading ? <Spinner size="sm" /> : stats.availableRooms}
            </p>
            <p className="text-[11px] text-emerald-600 font-medium">Ready for allocation</p>
          </div>
          <div className="w-11 h-11 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5 text-emerald-600" />
          </div>
        </Card>

        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              My Room Status
            </p>
            <p className="text-base font-bold text-slate-900">
              {activeBooking?.status === 'Allocated'
                ? `Room ${activeBooking.room?.roomNumber}`
                : activeBooking?.status === 'Pending'
                ? 'Pending Review'
                : 'Unallocated'}
            </p>
            <p className="text-[11px] text-slate-500 font-medium truncate max-w-[130px]">
              {activeBooking?.status === 'Allocated'
                ? activeBooking.hostel?.name
                : activeBooking?.status === 'Pending'
                ? 'Under admin review'
                : 'Ready to request'}
            </p>
          </div>
          <div className="w-11 h-11 bg-sky-50 rounded-xl flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5 text-sky-600" />
          </div>
        </Card>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Allocation / Application Banner */}
          {activeBooking?.status === 'Allocated' ? (
            <Card padding="lg" className="border-emerald-200 bg-emerald-50/40 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="success" dot>
                    Active Allocation
                  </Badge>
                  <span className="text-xs text-slate-500">Official Room Pass Verified</span>
                </div>
                <Link to="/student/bookings">
                  <Button size="sm" variant="success" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                    View Digital Pass
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg shrink-0">
                  {activeBooking.room?.roomNumber}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Room {activeBooking.room?.roomNumber} • {activeBooking.hostel?.name}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Floor {activeBooking.room?.floor} • {activeBooking.room?.roomType} Room
                  </p>
                </div>
              </div>
            </Card>
          ) : activeBooking?.status === 'Pending' ? (
            <Card padding="lg" className="border-amber-200 bg-amber-50/40 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="warning" dot>
                    Application Pending
                  </Badge>
                  <span className="text-xs text-slate-500">Awaiting Warden Approval</span>
                </div>
                <Link to="/student/bookings">
                  <Button size="sm" variant="secondary" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                    View Request
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                <p className="text-xs text-slate-700">
                  You applied for <strong>Room {activeBooking.room?.roomNumber}</strong> in{' '}
                  <strong>{activeBooking.hostel?.name}</strong>.
                </p>
              </div>
            </Card>
          ) : null}

          {/* Quick Actions Card */}
          <Card padding="lg">
            <h2 className="text-base font-bold text-slate-900 mb-1">Hostel Services & Portal Links</h2>
            <p className="text-xs text-slate-500 mb-5">Quick access to student residence tools</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                to="/student/hostels"
                className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-300 hover:shadow-xs transition-all group"
              >
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform text-indigo-600">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    Hostel Blocks
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    View facilities, mess & rules
                  </p>
                </div>
              </Link>

              <Link
                to="/student/rooms"
                className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-emerald-300 hover:shadow-xs transition-all group"
              >
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform text-emerald-600">
                  <DoorOpen className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                    Browse Rooms
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Check live vacant beds
                  </p>
                </div>
              </Link>

              <Link
                to="/student/bookings"
                className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-amber-300 hover:shadow-xs transition-all group"
              >
                <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform text-amber-600">
                  <ClipboardList className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                    My Applications
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Track status & room pass
                  </p>
                </div>
              </Link>

              <Link
                to="/student/profile"
                className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-sky-300 hover:shadow-xs transition-all group"
              >
                <div className="w-12 h-12 bg-sky-50 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform text-sky-600">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 group-hover:text-sky-600 transition-colors">
                    My Profile
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update contact & course info
                  </p>
                </div>
              </Link>
            </div>
          </Card>
        </div>

        {/* Right Column (1 Col) */}
        <div className="space-y-6">
          {/* Profile Summary Card */}
          <Card padding="lg">
            <h2 className="text-base font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
              Student Details
            </h2>

            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-12 h-12 bg-indigo-600 text-white font-bold text-lg rounded-2xl flex items-center justify-center shrink-0 shadow-xs">
                {user?.name?.charAt(0) || 'S'}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Student ID</span>
                <span className="text-slate-900 font-semibold">{user?.studentId || '—'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Course</span>
                <span className="text-slate-900 font-semibold truncate max-w-[140px]">
                  {user?.course || 'General'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Academic Year</span>
                <span className="text-slate-900 font-semibold">{user?.year || '1st Year'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Pass Status</span>
                <Badge
                  variant={
                    activeBooking?.status === 'Allocated'
                      ? 'success'
                      : activeBooking?.status === 'Pending'
                      ? 'warning'
                      : 'default'
                  }
                >
                  {activeBooking?.status || 'Unallocated'}
                </Badge>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <Link
                to="/student/profile"
                className="block text-center text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Edit Profile Details →
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
