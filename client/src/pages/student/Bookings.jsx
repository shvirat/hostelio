import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  DoorOpen,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Sparkles,
  Users,
  Printer,
  QrCode,
  RefreshCw,
  CreditCard,
  Check,
  FileText,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { getMyBookings, cancelBooking, getRoomOccupants } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const StudentBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [activeBooking, setActiveBooking] = useState(null);
  const [roommates, setRoommates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const res = await getMyBookings();
      if (res.data?.success) {
        const bList = res.data.data?.bookings || [];
        const act = res.data.data?.activeBooking || null;
        setBookings(bList);
        setActiveBooking(act);

        // Fetch roommates if allocated
        if (act?.status === 'Allocated' && act.room?._id) {
          try {
            const occRes = await getRoomOccupants(act.room._id);
            if (occRes.data?.success) {
              setRoommates(
                (occRes.data.data?.occupants || []).filter(
                  (s) => s._id.toString() !== user?._id.toString()
                )
              );
            }
          } catch (e) {
            console.log('Roommates lookup skipped:', e.message);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load student bookings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleCancel = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel your pending room request?')) {
      try {
        setCancelLoading(true);
        setActionMessage(null);
        await cancelBooking(bookingId);
        setActionMessage({ type: 'success', text: 'Booking application was successfully cancelled.' });
        await fetchBookings();
      } catch (err) {
        console.error('Failed to cancel booking:', err);
        setActionMessage({
          type: 'error',
          text: err.response?.data?.message || 'Failed to cancel request.',
        });
      } finally {
        setCancelLoading(false);
      }
    }
  };

  const handlePrintPass = () => {
    window.print();
  };

  const getPaymentBadge = (status) => {
    switch (status) {
      case 'Verified':
        return <Badge variant="success" dot>Payment Verified</Badge>;
      case 'Rejected':
        return <Badge variant="danger" dot>Payment Rejected</Badge>;
      case 'Submitted':
      default:
        return <Badge variant="warning" dot>Payment Submitted</Badge>;
    }
  };

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs print:hidden">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Allocation Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Room Applications & Pass
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your room booking status, verification status, official hostel pass, and roommates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeBooking?.status === 'Allocated' && (
            <Button
              size="sm"
              variant="secondary"
              icon={<Printer className="w-4 h-4" />}
              onClick={handlePrintPass}
            >
              Print Room Pass
            </Button>
          )}
          <button
            onClick={fetchBookings}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-indigo-50 border border-slate-200 text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {actionMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start gap-2.5 print:hidden ${
            actionMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {actionMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-bold">{actionMessage.type === 'success' ? 'Success' : 'Error'}</p>
            <p className="text-[11px] mt-0.5">{actionMessage.text}</p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 print:hidden">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">
            Checking your room allocation & payment status...
          </p>
        </div>
      ) : activeBooking?.status === 'Allocated' ? (
        /* ================= ALLOCATED STATE / DIGITAL ROOM PASS ================= */
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg border border-indigo-700/50 relative overflow-hidden">
            {/* Background watermark icon */}
            <Building2 className="w-72 h-72 absolute -right-12 -bottom-12 text-white/5 pointer-events-none" />

            <div className="relative z-10 space-y-6">
              {/* Pass Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-indigo-700/60">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Official Verified Hostel Room Pass</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    {activeBooking.hostel?.name}
                  </h2>
                  <p className="text-xs text-indigo-200 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{activeBooking.hostel?.location || 'Main University Campus'}</span>
                  </p>
                </div>

                <div className="text-left sm:text-right bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-xs">
                  <span className="text-[10px] uppercase font-bold text-indigo-200 tracking-wider">
                    Allocated Room
                  </span>
                  <p className="text-3xl font-black text-white">
                    Room {activeBooking.room?.roomNumber}
                  </p>
                  <p className="text-xs text-indigo-200">Floor {activeBooking.room?.floor}</p>
                </div>
              </div>

              {/* Student & Room Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-3.5 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[10px] uppercase text-indigo-300 font-semibold">Resident Student</span>
                  <p className="font-bold text-white mt-0.5 truncate">{user?.name}</p>
                  <p className="text-[10px] text-indigo-200">{user?.studentId}</p>
                </div>

                <div className="p-3.5 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[10px] uppercase text-indigo-300 font-semibold">Room Type</span>
                  <p className="font-bold text-white mt-0.5">{activeBooking.room?.roomType}</p>
                  <p className="text-[10px] text-indigo-200">{activeBooking.room?.capacity} Beds Total</p>
                </div>

                <div className="p-3.5 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[10px] uppercase text-indigo-300 font-semibold">Payment Status</span>
                  <p className="font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified (₹{activeBooking.payment?.amount?.toLocaleString() || activeBooking.room?.pricePerSemester?.toLocaleString()})</span>
                  </p>
                  <p className="text-[10px] text-indigo-200">{activeBooking.payment?.method || 'UPI'}: {activeBooking.payment?.transactionId || 'Verified'}</p>
                </div>

                <div className="p-3.5 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[10px] uppercase text-indigo-300 font-semibold">Allocation Date</span>
                  <p className="font-bold text-white mt-0.5">
                    {activeBooking.allocatedAt
                      ? new Date(activeBooking.allocatedAt).toLocaleDateString()
                      : 'Active'}
                  </p>
                  <p className="text-[10px] text-indigo-200">Pass Valid for 2026-27</p>
                </div>
              </div>

              {/* Roommates Breakdown */}
              {roommates.length > 0 && (
                <div className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-200">
                    <Users className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Your Roommates ({roommates.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {roommates.map((mate) => (
                      <div
                        key={mate._id}
                        className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs font-medium text-white flex items-center gap-2"
                      >
                        <span className="font-bold text-emerald-300">{mate.name}</span>
                        <span className="text-[10px] text-indigo-200">({mate.course || 'Student'})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Included facilities tags */}
              {activeBooking.room?.facilities && (
                <div className="pt-2 border-t border-indigo-700/60 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-indigo-200">Room Inclusions:</span>
                  {activeBooking.room.facilities.map((f) => (
                    <span
                      key={f}
                      className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-semibold text-white border border-white/10"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : activeBooking?.status === 'Pending' ? (
        /* ================= PENDING APPLICATION STATE ================= */
        <Card padding="lg" className="border-amber-200 bg-amber-50/40 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-amber-200/70">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 shadow-2xs">
                <Clock className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">Application Under Review</h2>
                  <Badge variant="warning">Pending Warden Approval</Badge>
                  {activeBooking.payment && getPaymentBadge(activeBooking.payment.status)}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submitted on {new Date(activeBooking.requestedAt).toLocaleString()}
                </p>
              </div>
            </div>

            <Button
              size="sm"
              variant="secondary"
              isLoading={cancelLoading}
              onClick={() => handleCancel(activeBooking._id)}
              className="text-rose-600 hover:bg-rose-50 border-rose-200"
            >
              Cancel Request
            </Button>
          </div>

          {/* Rejection Alert if payment failed */}
          {activeBooking.payment?.status === 'Rejected' && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Payment Verification Issue</p>
                <p className="mt-0.5">{activeBooking.payment.rejectionReason || 'The payment transaction reference could not be verified by accounts.'}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 bg-white rounded-xl border border-amber-100 shadow-2xs">
              <span className="text-slate-500 font-medium">Requested Hostel</span>
              <p className="font-bold text-slate-900 mt-0.5 text-sm">
                {activeBooking.hostel?.name} ({activeBooking.hostel?.code})
              </p>
            </div>
            <div className="p-3.5 bg-white rounded-xl border border-amber-100 shadow-2xs">
              <span className="text-slate-500 font-medium">Requested Room</span>
              <p className="font-bold text-slate-900 mt-0.5 text-sm">
                Room {activeBooking.room?.roomNumber} (Floor {activeBooking.room?.floor})
              </p>
            </div>
            <div className="p-3.5 bg-white rounded-xl border border-amber-100 shadow-2xs">
              <span className="text-slate-500 font-medium">Payment Reference</span>
              <p className="font-bold text-indigo-600 mt-0.5 text-sm">
                {activeBooking.payment?.method || 'UPI'} • ₹{activeBooking.payment?.amount?.toLocaleString() || activeBooking.room?.pricePerSemester?.toLocaleString()}
              </p>
              <p className="text-[10px] text-slate-500 truncate mt-0.5">
                Ref: {activeBooking.payment?.transactionId || 'Submitted'}
              </p>
            </div>
          </div>
        </Card>
      ) : (
        /* ================= NO ACTIVE BOOKING STATE ================= */
        <Card padding="lg" className="text-center py-12 space-y-4">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto shadow-xs">
            <DoorOpen className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h2 className="text-lg font-bold text-slate-900">No Active Room Allocation</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              You haven't submitted a room request yet for the current semester. Browse available hostel wings, select a room, and provide payment details to get started.
            </p>
          </div>
          <div className="pt-2">
            <Link to="/student/rooms">
              <Button size="md" variant="primary" icon={<ArrowRight className="w-4 h-4" />}>
                Browse Available Rooms
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Booking History Table */}
      {bookings.length > 0 && (
        <Card padding="none" className="overflow-hidden border-slate-200 shadow-xs print:hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 bg-white flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Application History</h2>
              <p className="text-xs text-slate-500">Record of your submitted room requests and payment statuses</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">{bookings.length} Records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 sm:px-6">Hostel & Room</th>
                  <th className="py-3 px-4">Payment Details</th>
                  <th className="py-3 px-4">Payment Status</th>
                  <th className="py-3 px-4">Booking Status</th>
                  <th className="py-3 px-4 sm:px-6">Details / Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 sm:px-6">
                      <p className="font-bold text-slate-900">{b.hostel?.name || 'Hostel Block'}</p>
                      <p className="text-[11px] text-slate-500">
                        Room {b.room?.roomNumber || '—'} (Floor {b.room?.floor || '—'})
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">
                        ₹{b.payment?.amount?.toLocaleString() || b.room?.pricePerSemester?.toLocaleString() || '25,000'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {b.payment?.method || 'UPI'} • {b.payment?.transactionId ? b.payment.transactionId.slice(0, 12) + '...' : 'Submitted'}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      {b.payment ? (
                        getPaymentBadge(b.payment.status)
                      ) : (
                        <Badge variant="default">Legacy</Badge>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          b.status === 'Allocated'
                            ? 'success'
                            : b.status === 'Pending'
                            ? 'warning'
                            : b.status === 'Rejected'
                            ? 'danger'
                            : 'default'
                        }
                        dot
                      >
                        {b.status}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 sm:px-6 text-slate-500">
                      {b.status === 'Rejected' && b.rejectionReason ? (
                        <span className="text-rose-600 font-semibold">Reason: {b.rejectionReason}</span>
                      ) : b.status === 'Allocated' ? (
                        <span className="text-emerald-700 font-semibold">Room Pass Active</span>
                      ) : b.status === 'Cancelled' ? (
                        <span className="text-slate-400 italic">Cancelled by you</span>
                      ) : (
                        <span>Under admin review</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default StudentBookings;
