import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  DoorOpen,
  Building2,
  MapPin,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Bed,
  Layers,
  ShieldCheck,
  Zap,
  Info,
  AlertCircle,
  Clock,
  X,
  Send,
  CreditCard,
  Calendar,
  Hash,
  FileCheck,
  ChevronRight,
  ArrowRight,
  ShieldAlert,
  Power,
  Users,
  GraduationCap,
} from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { getRoomById, getMyBookings, createBooking, getBookingSessionStatus } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const RoomDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [room, setRoom] = useState(null);
  const [isSessionOpen, setIsSessionOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // Student booking status
  const [activeBooking, setActiveBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Step state: 1 = Payment Form, 2 = Review Summary
  const [step, setStep] = useState(1);

  // Payment Form State
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [transactionId, setTransactionId] = useState('');
  const [paidAt, setPaidAt] = useState(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [roomRes, bookingsRes, sessionRes] = await Promise.all([
          getRoomById(id),
          user?.role === 'student' ? getMyBookings() : Promise.resolve({ data: { data: {} } }),
          getBookingSessionStatus(),
        ]);

        if (roomRes.data?.success && roomRes.data.data?.room) {
          setRoom(roomRes.data.data.room);
        } else {
          setErrorMessage('Room details could not be found.');
        }

        if (bookingsRes.data?.success) {
          setActiveBooking(bookingsRes.data.data?.activeBooking || null);
        }

        if (sessionRes.data?.success) {
          setIsSessionOpen(!!sessionRes.data.data?.bookingSessionOpen);
        }
      } catch (err) {
        console.error('Failed to fetch room details:', err);
        setErrorMessage(
          err.response?.data?.message || 'Unable to retrieve room information from database.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, user]);

  const openRequestModal = () => {
    if (!isSessionOpen || room?.isYearIncompatible) return;
    setStep(1);
    setPaymentMethod('UPI');
    setTransactionId('');
    setPaidAt(new Date().toISOString().split('T')[0]);
    setRemarks('');
    setSubmitError(null);
    setIsModalOpen(true);
  };

  const handleProceedToReview = (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (paymentMethod !== 'Cash' && !transactionId.trim()) {
      setSubmitError('Please provide the Transaction ID or UTR Reference Number from your payment.');
      return;
    }

    setStep(2);
  };

  const handleBookingSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await createBooking({
        roomId: room._id,
        remarks,
        payment: {
          method: paymentMethod,
          transactionId: paymentMethod === 'Cash' ? 'CASH-REC' : transactionId.trim(),
          paidAt: paidAt ? new Date(paidAt) : new Date(),
        },
      });

      setIsModalOpen(false);
      navigate('/student/bookings');
    } catch (err) {
      console.error('Booking submission failed:', err);
      setSubmitError(
        err.response?.data?.message || 'Failed to submit room booking request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-slate-500 font-medium animate-pulse">
          Loading room details from MongoDB...
        </p>
      </div>
    );
  }

  if (errorMessage || !room) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="p-8 bg-white border border-rose-200 rounded-2xl shadow-xs space-y-3">
          <p className="text-base font-bold text-rose-700">{errorMessage || 'Room Not Found'}</p>
          <p className="text-xs text-slate-500">
            The requested room may have been removed or does not match your batch/gender eligibility.
          </p>
          <div className="pt-2">
            <Link to="/student/rooms">
              <Button size="sm" variant="primary" icon={<ArrowLeft className="w-4 h-4" />}>
                Back to Room Directory
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const availableBeds =
    room.availableBeds !== undefined
      ? room.availableBeds
      : Math.max(0, room.capacity - (room.occupied || 0));

  const isAvailable = room.status === 'Available' && availableBeds > 0 && !room.isYearIncompatible;
  const occupancyPercent =
    room.capacity > 0 ? Math.round(((room.occupied || 0) / room.capacity) * 100) : 0;

  const isAllocated = activeBooking?.status === 'Allocated';
  const isPending = activeBooking?.status === 'Pending';
  const isCurrentRoom = activeBooking?.room?._id === room._id;
  const roomPrice = Number(room.pricePerSemester) || 25000;

  const occYearLabel = room.occupantAcademicYear
    ? `${room.occupantAcademicYear === 1 ? '1st' : room.occupantAcademicYear === 2 ? '2nd' : room.occupantAcademicYear === 3 ? '3rd' : '4th'} Year`
    : null;

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto">
      {/* Back button */}
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Rooms</span>
        </button>
      </div>

      {/* Booking Session Closed Notice Banner */}
      {!isSessionOpen && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-amber-900">Hostel Booking Session is Currently Closed</p>
            <p className="text-amber-800 leading-relaxed">
              New applications for Room {room.roomNumber} are temporarily closed by college administration. You can view all room inclusions below, but request submission is disabled until the session is opened.
            </p>
          </div>
        </div>
      )}

      {/* Same-Year Room Conflict Notice */}
      {room.isYearIncompatible && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-xs text-rose-900">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-rose-900">Room Reserved for {occYearLabel} Students</p>
            <p className="text-rose-800 leading-relaxed">
              Institutional policy requires all residents in a shared room to belong to the same academic batch. Because Room {room.roomNumber} is currently occupied by <strong>{occYearLabel} students</strong>, students from other academic years cannot book remaining beds in this room.
            </p>
          </div>
        </div>
      )}

      {/* Main Room Hero Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider">
                {room.hostel?.code || 'BLOCK'}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                Floor {room.floor}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Room {room.roomNumber}
            </h1>
            <p className="text-sm font-semibold text-indigo-600 flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              <span>{room.hostel?.name || 'Campus Residence'}</span>
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2">
            {room.isYearIncompatible ? (
              <Badge variant="danger" dot>
                {occYearLabel} Batch Only
              </Badge>
            ) : (
              <Badge variant={isAvailable ? 'success' : 'danger'} dot>
                {isAvailable ? `${availableBeds} Available Beds` : 'Room Full'}
              </Badge>
            )}
            <span className="text-xs text-slate-500 font-medium">
              Hostel Type: <strong className="text-slate-800">{room.hostel?.type || 'Co-ed'}</strong>
            </span>
          </div>
        </div>

        {/* 3 Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Room Type</p>
            <p className="text-xl font-extrabold text-slate-900">{room.roomType}</p>
            <p className="text-[11px] text-slate-500">{room.capacity} Bed Capacity</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Occupancy Breakdown
            </p>
            <p className="text-xl font-extrabold text-slate-900">
              {room.occupied || 0} / {room.capacity} Beds
            </p>
            <p className="text-[11px] text-emerald-600 font-medium">
              {availableBeds} {availableBeds === 1 ? 'Bed' : 'Beds'} currently vacant
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Semester Fee</p>
            <p className="text-xl font-extrabold text-indigo-600">
              ₹{roomPrice.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500">Includes maintenance & utility</p>
          </div>
        </div>

        {/* Live Occupancy Bar */}
        <div className="space-y-2 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>Room Bed Occupancy</span>
            <span>{occupancyPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                occupancyPercent >= 100
                  ? 'bg-rose-500'
                  : occupancyPercent >= 50
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${occupancyPercent}%` }}
            />
          </div>
        </div>

        {/* Facilities & Amenities */}
        <div className="space-y-4 pt-2">
          <h2 className="text-base font-bold text-slate-900">Room Inclusions & Facilities</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {room.facilities?.map((f) => (
              <div
                key={f}
                className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hostel Overview */}
        {room.hostel && (
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" />
              <span>About {room.hostel.name}</span>
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {room.hostel.description || 'Dedicated campus residence designed for focused academic study.'}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{room.hostel.location || 'Main Campus'}</span>
            </div>
          </div>
        )}

        {/* Dynamic Booking Action Bar */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">Room Allocation & Payment Details</h3>
              <p className="text-xs text-slate-300">
                {isAllocated
                  ? isCurrentRoom
                    ? 'You are currently allocated to this room.'
                    : 'You already have an active room allocation.'
                  : isPending
                  ? 'You already have a pending room application under review.'
                  : room.isYearIncompatible
                  ? `This room is reserved for ${occYearLabel} batch residents only.`
                  : !isSessionOpen
                  ? 'Hostel booking session is currently closed by the administration.'
                  : !isAvailable
                  ? 'This room has reached maximum occupancy or is under maintenance.'
                  : 'Submit room booking along with your payment reference for verification.'}
              </p>
            </div>

            <div>
              {isAllocated ? (
                <Link to="/student/bookings">
                  <Button size="lg" variant="success" icon={<CheckCircle2 className="w-4 h-4" />}>
                    {isCurrentRoom ? 'View My Room Pass' : 'Already Allocated (View Pass)'}
                  </Button>
                </Link>
              ) : isPending ? (
                <Link to="/student/bookings">
                  <Button size="lg" variant="secondary" icon={<Clock className="w-4 h-4" />}>
                    Application Pending (View)
                  </Button>
                </Link>
              ) : room.isYearIncompatible ? (
                <Button size="lg" variant="secondary" disabled className="opacity-60 cursor-not-allowed">
                  Reserved for {occYearLabel}
                </Button>
              ) : !isSessionOpen ? (
                <Button size="lg" variant="secondary" disabled className="opacity-60 cursor-not-allowed">
                  Booking Session Closed
                </Button>
              ) : !isAvailable ? (
                <Button size="lg" variant="secondary" disabled className="opacity-60 cursor-not-allowed">
                  Room Full
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="primary"
                  icon={<Send className="w-4 h-4" />}
                  onClick={openRequestModal}
                >
                  Request This Room
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Step Booking & Payment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-xs">
                  {step === 1 ? <CreditCard className="w-4 h-4" /> : <FileCheck className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {step === 1 ? 'Step 1: Payment Details' : 'Step 2: Review & Submit Application'}
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {step === 1 ? 'Provide transaction reference' : 'Confirm your request information'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            {/* Room Summary Header */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500">Room & Block:</span>
                <p className="font-bold text-slate-900">
                  Room {room.roomNumber} • {room.hostel?.name}
                </p>
              </div>
              <div className="text-right">
                <span className="text-slate-500">Semester Fee:</span>
                <p className="font-extrabold text-indigo-600">₹{roomPrice.toLocaleString()}</p>
              </div>
            </div>

            {/* STEP 1: PAYMENT DETAILS FORM */}
            {step === 1 ? (
              <form onSubmit={handleProceedToReview} className="space-y-4 text-xs">
                <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 flex items-start gap-2.5 text-indigo-900">
                  <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    Make your payment through the official college payment channels (UPI, Bank Transfer, or Cash Desk) and enter your transaction reference below.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="block font-semibold text-slate-700">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                    >
                      <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                      <option value="Bank Transfer">Bank Transfer (NEFT / IMPS / RTGS)</option>
                      <option value="Cash">Cash Receipt at Accounts Office</option>
                      <option value="Other">Other / Cheque / DD</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-semibold text-slate-700">Payment Date</label>
                    <input
                      type="date"
                      value={paidAt}
                      onChange={(e) => setPaidAt(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      required
                      className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Transaction ID / Reference Number {paymentMethod === 'Cash' ? '(Optional)' : '(Required)'}
                  </label>
                  <Input
                    placeholder={paymentMethod === 'UPI' ? 'e.g. 423589123456 or UPI Reference' : 'e.g. UTR / Receipt Number'}
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    required={paymentMethod !== 'Cash'}
                  />
                  <p className="text-[10px] text-slate-400">
                    Enter the exact reference number provided by your banking app or receipt.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">
                    Special Remarks / Requests (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Preferred bed near window or ground floor"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-indigo-600 outline-hidden transition-all resize-none"
                  />
                </div>

                <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 border-t border-slate-100">
                  <Button type="button" variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="md" icon={<ChevronRight className="w-4 h-4" />}>
                    Review Request
                  </Button>
                </div>
              </form>
            ) : (
              /* STEP 2: REVIEW REQUEST SUMMARY */
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] text-indigo-700">
                    Booking Summary
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-slate-500">Applicant:</span>
                      <p className="font-bold text-slate-900">{user?.name}</p>
                      <p className="text-[10px] text-slate-500">{user?.studentId} • {user?.year}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Residence Block:</span>
                      <p className="font-bold text-slate-900">{room.hostel?.name}</p>
                      <p className="text-[10px] text-indigo-600 font-semibold">{room.hostel?.code}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Room & Floor:</span>
                      <p className="font-bold text-slate-900">
                        Room {room.roomNumber} (Floor {room.floor})
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Room Type:</span>
                      <p className="font-bold text-slate-900">{room.roomType} ({room.capacity} Bed)</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-3">
                  <h4 className="font-bold text-emerald-900 uppercase tracking-wider text-[11px]">
                    Payment Verification Information
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-slate-500">Payment Method:</span>
                      <p className="font-bold text-slate-900">{paymentMethod}</p>
                    </div>
                    <div>
                      <span className="text-slate-500">Transaction Reference:</span>
                      <p className="font-bold text-slate-900 truncate">
                        {paymentMethod === 'Cash' ? (transactionId || 'Cash Desk Receipt') : transactionId}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Amount Paid:</span>
                      <p className="font-extrabold text-emerald-700 text-sm">
                        ₹{roomPrice.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Payment Date:</span>
                      <p className="font-bold text-slate-900">{paidAt}</p>
                    </div>
                  </div>
                </div>

                {remarks && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="font-semibold text-slate-700">Remarks:</span>
                    <p className="text-slate-600 mt-0.5">{remarks}</p>
                  </div>
                )}

                <div className="pt-3 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 border-t border-slate-100">
                  <Button type="button" variant="secondary" size="md" onClick={() => setStep(1)}>
                    Edit Details
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    isLoading={isSubmitting}
                    icon={<Send className="w-4 h-4" />}
                    onClick={handleBookingSubmit}
                  >
                    Submit Booking Request
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomDetails;
