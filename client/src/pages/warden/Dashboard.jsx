import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  DoorOpen,
  ClipboardList,
  Users,
  BedDouble,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Sparkles,
  Eye,
  Layers,
  RefreshCw,
  Power,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { getWardenAnalytics, getBookingSessionStatus } from '../../services/api.js';

const WardenDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [isSessionOpen, setIsSessionOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      const [analyticsRes, sessionRes] = await Promise.all([
        getWardenAnalytics(),
        getBookingSessionStatus(),
      ]);

      if (analyticsRes.data?.success) {
        setData(analyticsRes.data.data);
      }
      if (sessionRes.data?.success) {
        setIsSessionOpen(!!sessionRes.data.data?.bookingSessionOpen);
      }
    } catch (err) {
      console.error('Failed to load warden dashboard analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-slate-500 font-medium animate-pulse">
          Loading warden analytics from MongoDB...
        </p>
      </div>
    );
  }

  const hostel = data?.hostel;
  const summary = data?.summary;
  const floorAnalytics = data?.floorAnalytics || [];
  const recentBookings = data?.recentBookings || [];

  if (!hostel || !summary) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="p-8 bg-white border border-amber-200 rounded-3xl shadow-xs space-y-3">
          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto text-amber-600">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">No Hostel Assigned</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Your warden account has not yet been linked to an active hostel residence block. Please contact the Master Administrator to assign your hostel wing.
          </p>
        </div>
      </div>
    );
  }

  const occupancyPercent = summary.occupancyRate || 0;

  return (
    <div className="space-y-8 w-full">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-md relative overflow-hidden">
        <div className="space-y-2 z-10">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-semibold backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Warden Command Portal • {user?.name}</span>
            </div>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              isSessionOpen ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isSessionOpen ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              <span>Booking Session: {isSessionOpen ? 'OPEN' : 'CLOSED'}</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {hostel.name} ({hostel.code})
          </h1>
          <p className="text-xs text-emerald-200 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>{hostel.location || 'University Campus'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 z-10">
          <button
            onClick={fetchAnalytics}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors border border-white/20 cursor-pointer shrink-0"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <Link to="/warden/bookings">
            <Button
              size="md"
              variant={summary.pendingRequests > 0 ? 'primary' : 'secondary'}
              icon={<ClipboardList className="w-4 h-4" />}
            >
              Review Requests ({summary.pendingRequests || 0})
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Assigned Residents
            </p>
            <p className="text-2xl font-extrabold text-slate-900">{summary.totalResidents || 0}</p>
            <p className="text-[11px] text-emerald-600 font-semibold">Active in hostel</p>
          </div>
          <div className="w-11 h-11 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-emerald-600" />
          </div>
        </Card>

        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending Applications
            </p>
            <p className="text-2xl font-extrabold text-amber-600">
              {summary.pendingRequests || 0}
            </p>
            <p className="text-[11px] text-amber-700 font-medium">Awaiting review</p>
          </div>
          <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
        </Card>

        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Occupancy Rate
            </p>
            <p className="text-2xl font-extrabold text-slate-900">{occupancyPercent}%</p>
            <p className="text-[11px] text-slate-500 font-medium">
              {summary.occupiedBeds || 0} / {summary.totalCapacity || 0} Beds Occupied
            </p>
          </div>
          <div className="w-11 h-11 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
            <DoorOpen className="w-5 h-5 text-indigo-600" />
          </div>
        </Card>

        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Vacant Beds
            </p>
            <p className="text-2xl font-extrabold text-emerald-600">
              {summary.availableBeds || 0}
            </p>
            <p className="text-[11px] text-emerald-600 font-medium">Available to allocate</p>
          </div>
          <div className="w-11 h-11 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5 text-emerald-600" />
          </div>
        </Card>
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
        {/* Left Column: Floor by Floor Analytics */}
        <div className="lg:col-span-2 space-y-6">
          <Card padding="lg">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Floor-by-Floor Capacity Overview</h2>
                <p className="text-xs text-slate-500">Live bed utilization across all hostel floors</p>
              </div>
              <Link to="/warden/rooms">
                <Button size="sm" variant="secondary">
                  View Rooms
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              {floorAnalytics.map((floor) => {
                const rate =
                  floor.totalCapacity > 0
                    ? Math.round((floor.occupiedBeds / floor.totalCapacity) * 100)
                    : 0;

                return (
                  <div
                    key={floor.floor}
                    className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center">
                          {floor.floor}
                        </span>
                        <span className="font-bold text-slate-900">Floor {floor.floor}</span>
                        <span className="text-slate-500">({floor.totalRooms} Rooms)</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-700">
                          {floor.occupiedBeds}/{floor.totalCapacity} Beds ({floor.availableBeds} Vacant)
                        </span>
                        <Badge variant={rate >= 90 ? 'danger' : rate >= 70 ? 'warning' : 'success'}>
                          {rate}%
                        </Badge>
                      </div>
                    </div>

                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          rate >= 90 ? 'bg-rose-500' : rate >= 70 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, rate)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Column: Pending Allocation Queue Preview */}
        <div className="space-y-6">
          <Card padding="lg">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-base font-bold text-slate-900">Recent Applications</h2>
              <Link to="/warden/bookings">
                <Button size="sm" variant="ghost" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                  View All
                </Button>
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No recent applications.</p>
            ) : (
              <div className="space-y-3">
                {recentBookings.map((b) => (
                  <div
                    key={b._id}
                    className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{b.student?.name || 'Student'}</p>
                      <p className="text-[11px] text-slate-500">
                        Room {b.room?.roomNumber} • Floor {b.room?.floor}
                      </p>
                    </div>

                    <Badge
                      variant={
                        b.status === 'Allocated'
                          ? 'success'
                          : b.status === 'Pending'
                          ? 'warning'
                          : 'danger'
                      }
                      dot
                    >
                      {b.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default WardenDashboard;
