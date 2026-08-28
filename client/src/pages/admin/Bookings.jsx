import { useState, useEffect } from 'react';
import {
  ClipboardList,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  DoorOpen,
  User,
  AlertCircle,
  X,
  Send,
  Eye,
  Filter,
  RefreshCw,
  CreditCard,
  Check,
  ShieldCheck,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import {
  getAllBookings,
  approveBooking,
  rejectBooking,
  verifyBookingPayment,
  rejectBookingPayment,
} from '../../services/api.js';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, allocated: 0, rejected: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);
  const [isRejectingPayment, setIsRejectingPayment] = useState(false);
  const [paymentRejectionReason, setPaymentRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;

      const res = await getAllBookings(params);
      if (res.data?.success) {
        setBookings(res.data.data?.bookings || []);
        if (res.data.data?.stats) {
          setStats(res.data.data.stats);
        }
      }
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings();
    }, 200);
    return () => clearTimeout(timer);
  }, [statusFilter, searchTerm]);

  const openReviewModal = (booking) => {
    setSelectedBooking(booking);
    setIsRejecting(false);
    setIsRejectingPayment(false);
    setRejectionReason('');
    setPaymentRejectionReason('');
    setActionError(null);
    setActionSuccess(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
    setIsRejecting(false);
    setIsRejectingPayment(false);
    setRejectionReason('');
    setPaymentRejectionReason('');
    setActionError(null);
    setActionSuccess(null);
  };

  const handleVerifyPayment = async () => {
    if (!selectedBooking) return;
    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const res = await verifyBookingPayment(selectedBooking._id);
      if (res.data?.success && res.data.data?.booking) {
        setSelectedBooking(res.data.data.booking);
      }
      setActionSuccess('Payment verified successfully!');
      fetchBookings();
    } catch (err) {
      console.error('Payment verification failed:', err);
      setActionError(err.response?.data?.message || 'Failed to verify payment.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectPayment = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const res = await rejectBookingPayment(selectedBooking._id, {
        reason: paymentRejectionReason,
      });
      if (res.data?.success && res.data.data?.booking) {
        setSelectedBooking(res.data.data.booking);
      }
      setActionSuccess('Payment marked as Rejected.');
      setIsRejectingPayment(false);
      fetchBookings();
    } catch (err) {
      console.error('Payment rejection failed:', err);
      setActionError(err.response?.data?.message || 'Failed to reject payment.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedBooking) return;
    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await approveBooking(selectedBooking._id);
      setActionSuccess('Booking approved and room successfully allocated!');
      setTimeout(() => {
        closeModal();
        fetchBookings();
      }, 1000);
    } catch (err) {
      console.error('Approval failed:', err);
      setActionError(
        err.response?.data?.message || 'Failed to approve booking. Room might be full or payment unverified.'
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setActionLoading(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await rejectBooking(selectedBooking._id, { reason: rejectionReason });
      setActionSuccess('Booking request was rejected.');
      setTimeout(() => {
        closeModal();
        fetchBookings();
      }, 1000);
    } catch (err) {
      console.error('Rejection failed:', err);
      setActionError(err.response?.data?.message || 'Failed to reject booking.');
    } finally {
      setActionLoading(false);
    }
  };

  const getPaymentBadge = (status) => {
    switch (status) {
      case 'Verified':
        return <Badge variant="success" dot>Verified</Badge>;
      case 'Rejected':
        return <Badge variant="danger" dot>Rejected</Badge>;
      case 'Submitted':
      default:
        return <Badge variant="warning" dot>Submitted</Badge>;
    }
  };

  const isPaymentVerified =
    !selectedBooking?.payment || selectedBooking.payment?.status === 'Verified';

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Allocation Queue</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Booking & Allocation Requests
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review student room applications, verify payments, and allocate beds.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-50 hover:bg-indigo-50 border border-slate-200 text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* 4 Status Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {[
          { label: 'Total Requests', count: stats.total, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Pending Review', count: stats.pending, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Allocated', count: stats.allocated, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Rejected', count: stats.rejected, color: 'text-rose-600', bg: 'bg-rose-50' },
        ].map((item) => (
          <div
            key={item.label}
            className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1"
          >
            <p className="text-xs font-semibold text-slate-500">{item.label}</p>
            <p className={`text-2xl font-black ${item.color}`}>{item.count}</p>
          </div>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by student name, roll number, room, or transaction ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {['All', 'Pending', 'Allocated', 'Rejected', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" />
          <p className="text-xs text-slate-500 font-medium animate-pulse">
            Loading booking requests from MongoDB...
          </p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="p-12 bg-white border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
          <p className="text-base font-bold text-slate-800">No booking requests found</p>
          <p className="text-xs text-slate-500">
            Incoming room applications submitted by students will appear here.
          </p>
        </div>
      ) : (
        <Card padding="none" className="overflow-hidden border-slate-200 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 sm:px-6">Student Applicant</th>
                  <th className="py-3.5 px-4">Requested Room</th>
                  <th className="py-3.5 px-4">Hostel Block</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Booking Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0">
                          {b.student?.name?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{b.student?.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {b.student?.studentId} • {b.student?.course || 'Student'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">Room {b.room?.roomNumber}</span>
                        <span className="text-[11px] text-slate-500">(Floor {b.room?.floor})</span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {b.room?.occupied || 0}/{b.room?.capacity || 0} Beds Occupied
                      </p>
                    </td>

                    <td className="py-4 px-4">
                      <p className="font-bold text-slate-900">{b.hostel?.name}</p>
                      <p className="text-[11px] text-indigo-600 font-semibold">{b.hostel?.code}</p>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5">
                        {b.payment ? (
                          getPaymentBadge(b.payment.status)
                        ) : (
                          <Badge variant="default">Legacy</Badge>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                        {b.payment?.method || 'UPI'} • ₹{b.payment?.amount?.toLocaleString() || b.room?.pricePerSemester?.toLocaleString()}
                      </p>
                    </td>

                    <td className="py-4 px-4">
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

                    <td className="py-4 px-4 sm:px-6 text-right">
                      <Button
                        size="sm"
                        variant={b.status === 'Pending' ? 'primary' : 'secondary'}
                        icon={<Eye className="w-3.5 h-3.5" />}
                        onClick={() => openReviewModal(b)}
                      >
                        {b.status === 'Pending' ? 'Review & Verify' : 'View Details'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Review / Allocation Modal */}
      {isModalOpen && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs">
                  <ClipboardList className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Application Review</h3>
                  <span className="text-[10px] text-slate-500">ID: {selectedBooking._id}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Notification banner if action */}
            {actionSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{actionSuccess}</span>
              </div>
            )}

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Student Info Card */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-indigo-700">
                Applicant Information
              </h4>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-slate-500">Full Name:</span>
                  <p className="font-bold text-slate-900">{selectedBooking.student?.name}</p>
                </div>
                <div>
                  <span className="text-slate-500">Student Roll No:</span>
                  <p className="font-bold text-slate-900">{selectedBooking.student?.studentId}</p>
                </div>
                <div>
                  <span className="text-slate-500">Email:</span>
                  <p className="font-medium text-slate-800 truncate">{selectedBooking.student?.email}</p>
                </div>
                <div>
                  <span className="text-slate-500">Phone:</span>
                  <p className="font-medium text-slate-800">{selectedBooking.student?.phone || '—'}</p>
                </div>
                <div>
                  <span className="text-slate-500">Course & Year:</span>
                  <p className="font-medium text-slate-800">
                    {selectedBooking.student?.course} ({selectedBooking.student?.year})
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Submitted:</span>
                  <p className="font-medium text-slate-800">
                    {new Date(selectedBooking.requestedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Requested Room Overview */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-indigo-700">
                Requested Room Details
              </h4>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-slate-500">Hostel Residence:</span>
                  <p className="font-bold text-slate-900">
                    {selectedBooking.hostel?.name} ({selectedBooking.hostel?.code})
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Room & Floor:</span>
                  <p className="font-bold text-slate-900">
                    Room {selectedBooking.room?.roomNumber} (Floor {selectedBooking.room?.floor})
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Current Occupancy:</span>
                  <p className="font-bold text-slate-900">
                    {selectedBooking.room?.occupied || 0} / {selectedBooking.room?.capacity || 0} Beds
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Semester Fee:</span>
                  <p className="font-bold text-emerald-600">
                    ₹{selectedBooking.room?.pricePerSemester?.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Details Panel */}
            <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-indigo-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Payment Verification Details</span>
                </h4>
                {selectedBooking.payment && getPaymentBadge(selectedBooking.payment.status)}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-slate-500">Method:</span>
                  <p className="font-bold text-slate-900">{selectedBooking.payment?.method || 'UPI'}</p>
                </div>
                <div>
                  <span className="text-slate-500">Amount:</span>
                  <p className="font-extrabold text-emerald-700">
                    ₹{selectedBooking.payment?.amount?.toLocaleString() || selectedBooking.room?.pricePerSemester?.toLocaleString()}
                  </p>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500">Transaction ID / Reference:</span>
                  <p className="font-mono font-bold text-slate-900 bg-white p-1.5 rounded-lg border border-indigo-100 mt-0.5 truncate select-all">
                    {selectedBooking.payment?.transactionId || 'CASH-RECEIPT'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Paid Date:</span>
                  <p className="font-medium text-slate-800">
                    {selectedBooking.payment?.paidAt ? new Date(selectedBooking.payment.paidAt).toLocaleDateString() : 'Today'}
                  </p>
                </div>
                {selectedBooking.payment?.verifiedAt && (
                  <div>
                    <span className="text-slate-500">Verified On:</span>
                    <p className="font-medium text-emerald-700">
                      {new Date(selectedBooking.payment.verifiedAt).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>

              {/* Payment Rejection reason if any */}
              {selectedBooking.payment?.status === 'Rejected' && selectedBooking.payment.rejectionReason && (
                <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200 text-rose-800 text-[11px]">
                  <strong>Payment Rejection Reason:</strong> {selectedBooking.payment.rejectionReason}
                </div>
              )}

              {/* Payment verification action buttons if Pending */}
              {selectedBooking.status === 'Pending' && selectedBooking.payment?.status !== 'Verified' && !isRejectingPayment && (
                <div className="pt-2 flex items-center justify-end gap-2 border-t border-indigo-100">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsRejectingPayment(true)}
                    className="text-rose-600 hover:bg-rose-50 border-rose-200"
                  >
                    Reject Payment
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    isLoading={actionLoading}
                    icon={<Check className="w-3.5 h-3.5" />}
                    onClick={handleVerifyPayment}
                  >
                    Verify Payment
                  </Button>
                </div>
              )}

              {/* Payment Rejection Sub-form */}
              {isRejectingPayment && (
                <form onSubmit={handleRejectPayment} className="space-y-2 pt-2 border-t border-indigo-100">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Reason for Rejecting Payment
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Transaction ID not found in bank statement"
                    value={paymentRejectionReason}
                    onChange={(e) => setPaymentRejectionReason(e.target.value)}
                    required
                    className="w-full h-9 px-3 bg-white border border-rose-300 rounded-xl text-xs font-medium text-slate-900 focus:outline-hidden"
                  />
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="secondary" size="sm" onClick={() => setIsRejectingPayment(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary" size="sm" isLoading={actionLoading} className="bg-rose-600">
                      Confirm Payment Rejection
                    </Button>
                  </div>
                </form>
              )}
            </div>

            {/* Optional remarks */}
            {selectedBooking.remarks && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <span className="font-semibold text-slate-800">Student Remarks:</span>
                <p className="text-slate-700 mt-0.5">{selectedBooking.remarks}</p>
              </div>
            )}

            {/* Rejection reason if already rejected */}
            {selectedBooking.status === 'Rejected' && selectedBooking.rejectionReason && (
              <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-800">
                <span className="font-bold">Booking Rejection Reason:</span>
                <p className="mt-0.5">{selectedBooking.rejectionReason}</p>
              </div>
            )}

            {/* Rejection Form Input */}
            {isRejecting ? (
              <form onSubmit={handleReject} className="space-y-3 pt-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Reason for Rejection
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Room is booked for visiting exchange faculty"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-rose-600 outline-hidden transition-all resize-none"
                    required
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setIsRejecting(false)}
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={actionLoading}
                    className="bg-rose-600 hover:bg-rose-700"
                  >
                    Confirm Rejection
                  </Button>
                </div>
              </form>
            ) : selectedBooking.status === 'Pending' ? (
              /* Approval / Rejection Action Buttons */
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-[11px] text-slate-500">
                  {!isPaymentVerified && (
                    <span className="text-amber-700 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      Verify payment before allocating room.
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() => setIsRejecting(true)}
                    className="text-rose-600 hover:bg-rose-50 border-rose-200"
                  >
                    Reject Application
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    isLoading={actionLoading}
                    disabled={!isPaymentVerified}
                    onClick={handleApprove}
                    icon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    Approve & Allocate
                  </Button>
                </div>
              </div>
            ) : (
              <div className="pt-2 text-right">
                <Button type="button" variant="secondary" size="md" onClick={closeModal}>
                  Close
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
