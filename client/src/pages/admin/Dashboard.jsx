import { useState, useEffect } from 'react';
import {
  Users,
  Building2,
  DoorOpen,
  ClipboardList,
  BedDouble,
  Clock,
  CheckCircle,
  PlusCircle,
  TrendingUp,
  ArrowRight,
  Shield,
  UserCheck,
  Eye,
  AlertTriangle,
  RefreshCw,
  Power,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X,
  CreditCard,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import {
  getAdminAnalytics,
  getBookingSessionStatus,
  startBookingSession,
  stopBookingSession,
} from '../../services/api.js';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Global Booking Session State
  const [sessionData, setSessionData] = useState({
    bookingSessionOpen: false,
    updatedAt: null,
    updatedBy: null,
  });
  const [sessionLoading, setSessionLoading] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [sessionActionType, setSessionActionType] = useState('start'); // 'start' or 'stop'
  const [sessionFeedback, setSessionFeedback] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [analyticsRes, sessionRes] = await Promise.all([
        getAdminAnalytics(),
        getBookingSessionStatus(),
      ]);

      if (analyticsRes.data?.success) {
        setData(analyticsRes.data.data);
      }
      if (sessionRes.data?.success) {
        setSessionData(sessionRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load admin analytics or session:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const openSessionConfirmModal = (actionType) => {
    setSessionActionType(actionType);
    setIsConfirmModalOpen(true);
  };

  const handleSessionToggle = async () => {
    setSessionLoading(true);
    setSessionFeedback(null);

    try {
      if (sessionActionType === 'start') {
        const res = await startBookingSession();
        if (res.data?.success) {
          setSessionData({
            bookingSessionOpen: true,
            updatedAt: res.data.data.updatedAt,
            updatedBy: res.data.data.updatedBy,
          });
          setSessionFeedback({
            type: 'success',
            text: 'Hostel booking session is now OPEN. Students can submit room requests.',
          });
        }
      } else {
        const res = await stopBookingSession();
        if (res.data?.success) {
          setSessionData({
            bookingSessionOpen: false,
            updatedAt: res.data.data.updatedAt,
            updatedBy: res.data.data.updatedBy,
          });
          setSessionFeedback({
            type: 'success',
            text: 'Hostel booking session is now CLOSED. New room requests are disabled.',
          });
        }
      }
      setIsConfirmModalOpen(false);
    } catch (err) {
      console.error('Failed to update booking session:', err);
      setSessionFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to update booking session. Please try again.',
      });
    } finally {
      setSessionLoading(false);
    }
  };

  const summary = data?.summary || {};
  const hostelAnalytics = data?.hostelAnalytics || [];
  const bookingFunnel = data?.bookingFunnel || {};
  const roomStatus = data?.roomStatusDistribution || {};
  const recentBookings = data?.recentBookings || [];
  const isSessionOpen = !!sessionData.bookingSessionOpen;

  return (
    <div className="space-y-8 w-full">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Shield className="w-3.5 h-3.5" />
            <span>Master Administration Command</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            System Analytics & Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time hostel occupancy, bed vacancies, personnel, and allocation queue metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchDashboardData}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200 cursor-pointer shrink-0"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>
          <Link to="/admin/wardens">
            <Button size="sm" variant="secondary" icon={<UserCheck className="w-3.5 h-3.5" />}>
              Wardens ({summary.totalWardens || 0})
            </Button>
          </Link>
          <Link to="/admin/bookings">
            <Button
              size="sm"
              variant={bookingFunnel.pending > 0 ? 'primary' : 'secondary'}
              icon={<ClipboardList className="w-3.5 h-3.5" />}
            >
              Review Queue ({bookingFunnel.pending || 0})
            </Button>
          </Link>
        </div>
      </div>

      {sessionFeedback && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start gap-2.5 ${
            sessionFeedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {sessionFeedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-bold">{sessionFeedback.type === 'success' ? 'Session Updated' : 'Error'}</p>
            <p className="text-[11px] mt-0.5">{sessionFeedback.text}</p>
          </div>
        </div>
      )}

      {/* GLOBAL BOOKING SESSION COMMAND CARD */}
      <div
        className={`p-6 sm:p-7 rounded-3xl border transition-all shadow-sm ${
          isSessionOpen
            ? 'bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 border-emerald-500/40 text-white'
            : 'bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-slate-700/60 text-white'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                  isSessionOpen
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-700/60 text-slate-300 border border-slate-600'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSessionOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                  }`}
                />
                <span>Hostel Booking Session: {isSessionOpen ? 'OPEN' : 'CLOSED'}</span>
              </span>

              {sessionData.updatedAt && (
                <span className="text-[11px] text-slate-400">
                  Last updated {new Date(sessionData.updatedAt).toLocaleTimeString()}
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {isSessionOpen
                ? 'Student Room Applications are Currently Active'
                : 'Hostel Room Booking is Currently Stopped'}
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              {isSessionOpen
                ? 'All eligible students can select rooms, submit payment references, and apply for hostel allocation. Closing the session will prevent new submissions while keeping existing bookings intact.'
                : 'Students can browse hostel blocks and rooms, but new application submissions are locked across the entire college. Existing bookings and allocations remain fully operational.'}
            </p>
          </div>

          <div className="shrink-0">
            {isSessionOpen ? (
              <Button
                size="lg"
                variant="secondary"
                icon={<Power className="w-4 h-4" />}
                onClick={() => openSessionConfirmModal('stop')}
                className="bg-rose-600/90 hover:bg-rose-600 text-gray-900 border-rose-500/40 shadow-md cursor-pointer"
              >
                Stop Booking Session
              </Button>
            ) : (
              <Button
                size="lg"
                variant="primary"
                icon={<Power className="w-4 h-4" />}
                onClick={() => openSessionConfirmModal('start')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-md cursor-pointer"
              >
                Start Booking Session
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Students
            </p>
            <p className="text-2xl font-extrabold text-slate-900">
              {isLoading ? <Spinner size="sm" /> : summary.totalStudents || 0}
            </p>
            <p className="text-[11px] text-emerald-600 font-semibold">
              {summary.allocatedStudents || 0} Allocated Residents
            </p>
          </div>
          <div className="w-11 h-11 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-indigo-600" />
          </div>
        </Card>

        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending Requests
            </p>
            <p className="text-2xl font-extrabold text-amber-600">
              {isLoading ? <Spinner size="sm" /> : bookingFunnel.pending || 0}
            </p>
            <p className="text-[11px] text-amber-700 font-medium">Awaiting approval</p>
          </div>
          <div className="w-11 h-11 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
        </Card>

        <Card padding="md" className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Overall Occupancy
            </p>
            <p className="text-2xl font-extrabold text-slate-900">
              {isLoading ? <Spinner size="sm" /> : `${summary.overallOccupancyRate || 0}%`}
            </p>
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
              Available Vacancies
            </p>
            <p className="text-2xl font-extrabold text-emerald-600">
              {isLoading ? <Spinner size="sm" /> : summary.availableBeds || 0}
            </p>
            <p className="text-[11px] text-emerald-600 font-medium">
              Ready for immediate allocation
            </p>
          </div>
          <div className="w-11 h-11 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5 text-emerald-600" />
          </div>
        </Card>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
        {/* Left Column (2 Cols: Hostel Capacity Comparison & Alert Strips) */}
        <div className="lg:col-span-2 space-y-6">
          <Card padding="lg">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Hostel Capacity Comparison & Warnings
                </h2>
                <p className="text-xs text-slate-500">Live bed utilization & threshold monitoring</p>
              </div>
              <Link to="/admin/hostels">
                <Button size="sm" variant="secondary">
                  Manage Wings
                </Button>
              </Link>
            </div>

            {isLoading ? (
              <div className="py-12 flex justify-center">
                <Spinner size="md" />
              </div>
            ) : hostelAnalytics.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No hostels found.</p>
            ) : (
              <div className="space-y-4">
                {hostelAnalytics.map((hostel) => (
                  <div
                    key={hostel._id}
                    className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-100">
                          {hostel.code}
                        </span>
                        <span className="text-sm font-bold text-slate-900">{hostel.name}</span>
                        <Badge
                          variant={
                            hostel.type === 'Boys'
                              ? 'indigo'
                              : hostel.type === 'Girls'
                              ? 'rose'
                              : 'warning'
                          }
                        >
                          {hostel.type}
                        </Badge>
                      </div>

                      <Badge
                        variant={
                          hostel.alertLevel === 'Full' || hostel.alertLevel === 'Critical'
                            ? 'danger'
                            : hostel.alertLevel === 'High'
                            ? 'warning'
                            : 'success'
                        }
                        dot
                      >
                        {hostel.alertLevel === 'Full'
                          ? 'Full'
                          : hostel.alertLevel === 'Critical'
                          ? 'Nearly Full'
                          : hostel.alertLevel === 'High'
                          ? 'High Occupancy'
                          : 'Normal'}
                      </Badge>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-600">
                        <span>
                          {hostel.occupiedBeds} / {hostel.totalCapacity} Beds Occupied ({hostel.availableBeds} Vacant)
                        </span>
                        <span className="text-slate-900 font-extrabold">{hostel.occupancyRate}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            hostel.occupancyRate >= 90
                              ? 'bg-rose-500'
                              : hostel.occupancyRate >= 75
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, hostel.occupancyRate)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Booking Pipeline Funnel Card */}
          <Card padding="lg">
            <h2 className="text-base font-bold text-slate-900 mb-1">Booking Allocation Funnel</h2>
            <p className="text-xs text-slate-500 mb-6">Status breakdown across all student applications</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100">
                <p className="text-xs font-bold text-indigo-700">Total Requests</p>
                <p className="text-2xl font-black text-indigo-900 mt-1">{bookingFunnel.total || 0}</p>
              </div>
              <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-100">
                <p className="text-xs font-bold text-amber-700">Pending Review</p>
                <p className="text-2xl font-black text-amber-900 mt-1">{bookingFunnel.pending || 0}</p>
              </div>
              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100">
                <p className="text-xs font-bold text-emerald-700">Allocated</p>
                <p className="text-2xl font-black text-emerald-900 mt-1">{bookingFunnel.allocated || 0}</p>
              </div>
              <div className="p-4 bg-rose-50/60 rounded-2xl border border-rose-100">
                <p className="text-xs font-bold text-rose-700">Rejected</p>
                <p className="text-2xl font-black text-rose-900 mt-1">{bookingFunnel.rejected || 0}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Room Inventory & Quick Navigation */}
        <div className="space-y-6">
          <Card padding="lg">
            <h2 className="text-base font-bold text-slate-900 mb-1">Room Status Inventory</h2>
            <p className="text-xs text-slate-500 mb-4">Live distribution of room states</p>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <span className="font-semibold text-emerald-800">Available Rooms</span>
                <span className="font-bold text-emerald-900 text-sm">{roomStatus.available || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-rose-50 rounded-xl border border-rose-100">
                <span className="font-semibold text-rose-800">Fully Occupied Rooms</span>
                <span className="font-bold text-rose-900 text-sm">{roomStatus.full || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-amber-50 rounded-xl border border-amber-100">
                <span className="font-semibold text-amber-800">Under Maintenance</span>
                <span className="font-bold text-amber-900 text-sm">{roomStatus.maintenance || 0}</span>
              </div>
            </div>
          </Card>

          {/* Fast Navigation Shortcut Card */}
          <Card padding="lg" className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">Administrative Actions</h2>
            <div className="space-y-2">
              <Link to="/admin/wardens" className="block">
                <Button fullWidth variant="secondary" size="md" icon={<UserCheck className="w-4 h-4" />}>
                  Manage Hostel Wardens
                </Button>
              </Link>
              <Link to="/admin/hostels" className="block">
                <Button fullWidth variant="secondary" size="md" icon={<Building2 className="w-4 h-4" />}>
                  Manage Hostel Wings
                </Button>
              </Link>
              <Link to="/admin/rooms" className="block">
                <Button fullWidth variant="secondary" size="md" icon={<DoorOpen className="w-4 h-4" />}>
                  Manage Room Inventory
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>

      {/* Confirmation Modal for Starting/Stopping Session */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                    sessionActionType === 'start'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-rose-50 text-rose-600'
                  }`}
                >
                  <Power className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {sessionActionType === 'start' ? 'Start Hostel Booking Session?' : 'Stop Hostel Booking Session?'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {sessionActionType === 'start'
                ? 'Starting the session will allow all eligible students across the college to submit new hostel room requests and payment references.'
                : 'Stopping the session will immediately disable new room requests for all students. Existing applications, allocations, and room passes will remain completely intact.'}
            </p>

            <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setIsConfirmModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={sessionLoading}
                onClick={handleSessionToggle}
                className={sessionActionType === 'stop' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'}
              >
                {sessionActionType === 'start' ? 'Yes, Start Booking' : 'Yes, Stop Booking'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
