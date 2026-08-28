import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import Hostel from '../models/Hostel.js';
import User from '../models/User.js';
import SystemSetting from '../models/SystemSetting.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { createNotification } from '../utils/notification.js';

// Sync hostel room and capacity count helper
const syncHostelStats = async (hostelId) => {
  try {
    const rooms = await Room.find({ hostel: hostelId });
    const totalRooms = rooms.length;
    const totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
    const occupiedBeds = rooms.reduce((acc, r) => acc + (r.occupied || 0), 0);

    await Hostel.findByIdAndUpdate(hostelId, {
      totalRooms,
      totalCapacity,
      occupiedBeds,
    });
  } catch (err) {
    console.error('Error syncing hostel stats:', err.message);
  }
};

/**
 * @desc    Submit a new room booking request with payment details
 * @route   POST /api/bookings
 * @access  Private (Student)
 */
export const createBooking = async (req, res, next) => {
  try {
    const { roomId, remarks, payment } = req.body;
    const studentId = req.user._id;

    // 0. GLOBAL BOOKING SESSION GATE
    let setting = await SystemSetting.findOne({ key: 'bookingSession' });
    if (!setting) {
      setting = await SystemSetting.create({ key: 'bookingSession', bookingSessionOpen: false });
    }

    if (!setting.bookingSessionOpen) {
      return res.status(403).json(
        ApiResponse.error(
          'Hostel room booking is currently closed by the administration. New room applications are not being accepted at this time.',
          null
        )
      );
    }

    // 0.5. STUDENT VERIFICATION STATUS GATE
    const isApproved = req.user.status === 'approved' || req.user.status === 'Active';
    if (!isApproved) {
      if (req.user.status === 'pending') {
        return res.status(403).json(
          ApiResponse.error(
            'Account verification pending: Your student account is awaiting verification by the college administration. Booking access is restricted until approved.',
            null
          )
        );
      }
      if (req.user.status === 'rejected') {
        return res.status(403).json(
          ApiResponse.error(
            `Student verification rejected: ${req.user.rejectionReason || 'Please contact the college administration.'}`,
            null
          )
        );
      }
      return res.status(403).json(
        ApiResponse.error(
          'Your account is currently suspended. Please contact the college administration.',
          null
        )
      );
    }

    if (!roomId) {
      return res.status(400).json(ApiResponse.error('Room ID is required', null));
    }

    // 1. Check if student already has an active room allocation
    const user = await User.findById(studentId);
    if (user.allocatedRoom) {
      return res
        .status(409)
        .json(
          ApiResponse.error(
            'You already have an active room allocation. Multiple allocations are not permitted.',
            null
          )
        );
    }

    // 2. Check if student already has a pending application
    const existingPending = await Booking.findOne({
      student: studentId,
      status: 'Pending',
    });

    if (existingPending) {
      return res
        .status(409)
        .json(
          ApiResponse.error(
            'You already have a pending room application awaiting admin review.',
            null
          )
        );
    }

    // 3. Verify room exists and is currently available
    const room = await Room.findById(roomId).populate('hostel');
    if (!room) {
      return res.status(404).json(ApiResponse.error('Requested room does not exist', null));
    }

    // STRICT GENDER COMPATIBILITY VERIFICATION:
    const studentGender = (user.gender || 'male').toLowerCase();
    const studentAcademicYear = Number(user.academicYear) || (user.year?.includes('2') ? 2 : user.year?.includes('3') ? 3 : user.year?.includes('4') ? 4 : 1);
    const hostelGender = (room.hostel?.gender || (room.hostel?.type === 'Girls' ? 'female' : 'male')).toLowerCase();

    if (hostelGender !== studentGender) {
      return res
        .status(403)
        .json(
          ApiResponse.error(
            'You are not eligible to book a room in this hostel block due to institutional gender residence policy.',
            null
          )
        );
    }

    // HOSTEL ALLOWED YEARS VERIFICATION:
    const hostelAllowedYears = room.hostel?.allowedYears && room.hostel.allowedYears.length > 0
      ? room.hostel.allowedYears
      : [1, 2, 3, 4];

    if (!hostelAllowedYears.includes(studentAcademicYear)) {
      return res
        .status(403)
        .json(
          ApiResponse.error(
            `You are not eligible to book in this hostel: This block only accepts ${hostelAllowedYears.map(y => `${y === 1 ? '1st' : y === 2 ? '2nd' : y === 3 ? '3rd' : '4th'} Year`).join(', ')} students.`,
            null
          )
        );
    }

    // FLOOR ALLOWED YEARS VERIFICATION:
    const floorAllowedYears = typeof room.hostel?.getEffectiveFloorYears === 'function'
      ? room.hostel.getEffectiveFloorYears(room.floor)
      : hostelAllowedYears;

    if (!floorAllowedYears.includes(studentAcademicYear)) {
      return res
        .status(403)
        .json(
          ApiResponse.error(
            `Floor ${room.floor} in this hostel is restricted and does not accept ${studentAcademicYear === 1 ? '1st' : studentAcademicYear === 2 ? '2nd' : studentAcademicYear === 3 ? '3rd' : '4th'} Year students.`,
            null
          )
        );
    }

    // SAME-YEAR ROOM OCCUPANCY RULE:
    if ((room.occupied || 0) > 0) {
      const existingOccupants = await User.find({ allocatedRoom: room._id }).select('name studentId academicYear year');
      if (existingOccupants.length > 0) {
        const firstYear = existingOccupants[0].academicYear || (existingOccupants[0].year?.includes('2') ? 2 : existingOccupants[0].year?.includes('3') ? 3 : existingOccupants[0].year?.includes('4') ? 4 : 1);
        if (firstYear !== studentAcademicYear) {
          const occLabel = firstYear === 1 ? '1st' : firstYear === 2 ? '2nd' : firstYear === 3 ? '3rd' : '4th';
          return res
            .status(400)
            .json(
              ApiResponse.error(
                `Room ${room.roomNumber} is currently occupied by ${occLabel} Year students. Multi-seater rooms must be shared by students of the same academic year.`,
                null
              )
            );
        }
      }
    }

    // HOSTEL ACTIVE STATUS VERIFICATION:
    if (room.hostel?.status && room.hostel.status !== 'Active') {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            `Cannot request room: Hostel '${room.hostel.name}' is currently marked as '${room.hostel.status}' and not accepting new applications.`,
            null
          )
        );
    }

    if (room.status !== 'Available') {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            `This room is currently ${room.status.toLowerCase()} and cannot accept new requests.`,
            null
          )
        );
    }

    const availableBeds = room.capacity - (room.occupied || 0);
    if (availableBeds <= 0) {
      return res
        .status(400)
        .json(ApiResponse.error('This room has reached full capacity.', null));
    }

    // 4. Validate payment details (Non-gateway verification payload)
    const paymentMethod = payment?.method || 'UPI';
    const validMethods = ['UPI', 'Bank Transfer', 'Cash', 'Other'];
    if (!validMethods.includes(paymentMethod)) {
      return res
        .status(400)
        .json(ApiResponse.error(`Invalid payment method. Supported: ${validMethods.join(', ')}`, null));
    }

    const transactionId = payment?.transactionId ? String(payment.transactionId).trim() : '';
    if (paymentMethod !== 'Cash' && !transactionId) {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            'Transaction ID / Reference Number is required for digital and bank transfer payments.',
            null
          )
        );
    }

    const paidAt = payment?.paidAt ? new Date(payment.paidAt) : new Date();

    // Server-enforced amount based on the authoritative room semester fee
    const expectedAmount = Number(room.pricePerSemester) || 25000;

    // 5. Create the Booking with payment subdocument
    const booking = await Booking.create({
      student: studentId,
      hostel: room.hostel._id || room.hostel,
      room: room._id,
      status: 'Pending',
      payment: {
        method: paymentMethod,
        transactionId: transactionId || 'CASH-REC',
        amount: expectedAmount,
        paidAt: isNaN(paidAt.getTime()) ? new Date() : paidAt,
        status: 'Submitted',
      },
      remarks: remarks ? remarks.trim() : '',
      requestedAt: new Date(),
    });

    // 6. Send notifications
    await createNotification(
      studentId,
      'Room Application & Payment Submitted',
      `Your request for Room ${room.roomNumber} (${room.hostel?.name}) and payment of ₹${expectedAmount.toLocaleString()} have been submitted for verification.`,
      'booking',
      '/student/bookings'
    );

    // Notify warden assigned to this hostel
    const warden = await User.findOne({
      role: 'warden',
      assignedHostel: room.hostel._id || room.hostel,
    });
    if (warden) {
      await createNotification(
        warden._id,
        'New Room & Payment Application',
        `New booking & payment request received for Room ${room.roomNumber} from ${user.name} (${user.studentId}).`,
        'booking',
        '/warden/bookings'
      );
    }

    // Notify all admins
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await createNotification(
        admin._id,
        'New Room & Payment Application',
        `New booking & payment received for Room ${room.roomNumber} (${room.hostel?.code}) from ${user.name}.`,
        'booking',
        '/admin/bookings'
      );
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate('hostel', 'name code type gender location')
      .populate('room', 'roomNumber floor roomType capacity occupied pricePerSemester');

    return res.status(201).json(
      ApiResponse.success('Room booking and payment details submitted successfully', {
        booking: populatedBooking,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify booking payment (Admin or Assigned Warden)
 * @route   PATCH /api/bookings/:id/payment/verify
 * @access  Private (Admin or Warden)
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('hostel');

    if (!booking) {
      return res.status(404).json(ApiResponse.error('Booking request not found', null));
    }

    // Warden scoping check
    if (req.user.role === 'warden') {
      if (booking.hostel?._id?.toString() !== req.user.assignedHostel?.toString()) {
        return res
          .status(403)
          .json(
            ApiResponse.error(
              'Forbidden: You can only verify payments for your assigned hostel.',
              null
            )
          );
      }
    }

    if (!booking.payment) {
      booking.payment = {
        method: 'UPI',
        transactionId: 'VERIFIED',
        amount: 25000,
        paidAt: new Date(),
        status: 'Verified',
      };
    }

    booking.payment.status = 'Verified';
    booking.payment.verifiedAt = new Date();
    booking.payment.verifiedBy = req.user._id;
    booking.payment.rejectionReason = '';
    await booking.save();

    // Notify student
    await createNotification(
      booking.student,
      'Payment Verified! ✅',
      `Your payment of ₹${booking.payment.amount?.toLocaleString() || ''} for Room allocation has been verified.`,
      'booking',
      '/student/bookings'
    );

    const populated = await Booking.findById(booking._id)
      .populate('student', 'name email studentId phone course year gender')
      .populate('hostel', 'name code type gender location')
      .populate('room', 'roomNumber floor roomType capacity occupied facilities pricePerSemester status')
      .populate('reviewedBy', 'name email')
      .populate('payment.verifiedBy', 'name email');

    return res.status(200).json(
      ApiResponse.success('Payment verified successfully', {
        booking: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject booking payment (Admin or Assigned Warden)
 * @route   PATCH /api/bookings/:id/payment/reject
 * @access  Private (Admin or Warden)
 */
export const rejectPayment = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id).populate('hostel');

    if (!booking) {
      return res.status(404).json(ApiResponse.error('Booking request not found', null));
    }

    // Warden scoping check
    if (req.user.role === 'warden') {
      if (booking.hostel?._id?.toString() !== req.user.assignedHostel?.toString()) {
        return res
          .status(403)
          .json(
            ApiResponse.error(
              'Forbidden: You can only reject payments for your assigned hostel.',
              null
            )
          );
      }
    }

    const rejectionReason = reason ? reason.trim() : 'Transaction ID could not be verified.';

    if (!booking.payment) {
      booking.payment = {
        method: 'UPI',
        transactionId: '',
        amount: 25000,
        paidAt: new Date(),
        status: 'Rejected',
      };
    }

    booking.payment.status = 'Rejected';
    booking.payment.rejectionReason = rejectionReason;
    booking.payment.verifiedAt = new Date();
    booking.payment.verifiedBy = req.user._id;
    await booking.save();

    // Notify student
    await createNotification(
      booking.student,
      'Payment Verification Failed ⚠️',
      `Your hostel payment could not be verified. Reason: ${rejectionReason}`,
      'booking',
      '/student/bookings'
    );

    const populated = await Booking.findById(booking._id)
      .populate('student', 'name email studentId phone course year gender')
      .populate('hostel', 'name code type gender location')
      .populate('room', 'roomNumber floor roomType capacity occupied facilities pricePerSemester status')
      .populate('reviewedBy', 'name email')
      .populate('payment.verifiedBy', 'name email');

    return res.status(200).json(
      ApiResponse.success('Payment status marked as Rejected', {
        booking: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all bookings for the authenticated student
 * @route   GET /api/bookings/my
 * @access  Private (Student)
 */
export const getMyBookings = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    const bookings = await Booking.find({ student: studentId })
      .populate('hostel', 'name code type gender location')
      .populate('room', 'roomNumber floor roomType capacity occupied facilities pricePerSemester status')
      .populate('reviewedBy', 'name email')
      .populate('payment.verifiedBy', 'name email')
      .sort({ createdAt: -1 });

    const activeBooking = bookings.find((b) => b.status === 'Pending' || b.status === 'Allocated');

    return res.status(200).json(
      ApiResponse.success('Student bookings retrieved', {
        count: bookings.length,
        activeBooking: activeBooking || null,
        bookings,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single booking by ID
 * @route   GET /api/bookings/:id
 * @access  Private (Student, Warden, or Admin)
 */
export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('student', 'name email studentId phone course year gender')
      .populate('hostel', 'name code type gender location')
      .populate('room', 'roomNumber floor roomType capacity occupied facilities pricePerSemester status')
      .populate('reviewedBy', 'name email')
      .populate('payment.verifiedBy', 'name email');

    if (!booking) {
      return res.status(404).json(ApiResponse.error('Booking record not found', null));
    }

    const isOwner = booking.student?._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isHostelWarden =
      req.user.role === 'warden' &&
      booking.hostel?._id.toString() === req.user.assignedHostel?.toString();

    if (!isOwner && !isAdmin && !isHostelWarden) {
      return res.status(403).json(ApiResponse.error('Unauthorized to view this booking', null));
    }

    return res.status(200).json(
      ApiResponse.success('Booking details retrieved', {
        booking,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel a pending booking request
 * @route   PATCH /api/bookings/:id/cancel
 * @access  Private (Student)
 */
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json(ApiResponse.error('Booking not found', null));
    }

    if (booking.student.toString() !== req.user._id.toString()) {
      return res.status(403).json(ApiResponse.error('You can only cancel your own bookings', null));
    }

    if (booking.status !== 'Pending') {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            `Cannot cancel a booking with status '${booking.status}'. Only pending requests can be cancelled.`,
            null
          )
        );
    }

    booking.status = 'Cancelled';
    booking.cancelledAt = new Date();
    await booking.save();

    await createNotification(
      booking.student,
      'Application Cancelled',
      'You have cancelled your pending room allocation application.',
      'booking',
      '/student/bookings'
    );

    return res.status(200).json(
      ApiResponse.success('Booking request cancelled successfully', {
        booking,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all booking requests (Admin only)
 * @route   GET /api/bookings/admin/all
 * @access  Private (Admin)
 */
export const getAllBookings = async (req, res, next) => {
  try {
    const { status, hostel, search } = req.query;

    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (hostel) {
      query.hostel = hostel;
    }

    let bookings = await Booking.find(query)
      .populate('student', 'name email studentId phone course year gender')
      .populate('hostel', 'name code type gender location')
      .populate('room', 'roomNumber floor roomType capacity occupied facilities pricePerSemester status')
      .populate('reviewedBy', 'name email')
      .populate('payment.verifiedBy', 'name email')
      .sort({ requestedAt: -1 });

    if (search) {
      const q = search.toLowerCase();
      bookings = bookings.filter((b) => {
        const studentName = b.student?.name?.toLowerCase() || '';
        const studentId = b.student?.studentId?.toLowerCase() || '';
        const roomNum = b.room?.roomNumber?.toLowerCase() || '';
        const hostelCode = b.hostel?.code?.toLowerCase() || '';
        const txnId = b.payment?.transactionId?.toLowerCase() || '';
        return (
          studentName.includes(q) ||
          studentId.includes(q) ||
          roomNum.includes(q) ||
          hostelCode.includes(q) ||
          txnId.includes(q)
        );
      });
    }

    const totalCount = await Booking.countDocuments();
    const pendingCount = await Booking.countDocuments({ status: 'Pending' });
    const allocatedCount = await Booking.countDocuments({ status: 'Allocated' });
    const rejectedCount = await Booking.countDocuments({ status: 'Rejected' });

    return res.status(200).json(
      ApiResponse.success('Bookings retrieved successfully', {
        count: bookings.length,
        stats: {
          total: totalCount,
          pending: pendingCount,
          allocated: allocatedCount,
          rejected: rejectedCount,
        },
        bookings,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve and allocate a booking (Admin or Assigned Warden)
 * @route   PATCH /api/bookings/:id/approve
 * @access  Private (Admin or Warden)
 */
export const approveBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('student')
      .populate('hostel')
      .populate('room');

    if (!booking) {
      return res.status(404).json(ApiResponse.error('Booking request not found', null));
    }

    // Warden scoping check
    if (req.user.role === 'warden') {
      if (booking.hostel?._id?.toString() !== req.user.assignedHostel?.toString()) {
        return res
          .status(403)
          .json(
            ApiResponse.error(
              'Forbidden: You can only approve bookings for your assigned hostel.',
              null
            )
          );
      }
    }

    if (booking.status !== 'Pending') {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            `Cannot approve a request that is already '${booking.status}'.`,
            null
          )
        );
    }

    // PAYMENT VERIFICATION REQUIREMENT:
    if (booking.payment && booking.payment.status && booking.payment.status !== 'Verified') {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            `Cannot allocate room: Payment status is currently '${booking.payment.status}'. Payment must be verified before room allocation can be approved.`,
            null
          )
        );
    }

    // 1. Verify student, gender, and academic year compatibility
    const student = booking.student;
    if (!student) {
      return res.status(404).json(ApiResponse.error('Student account no longer exists', null));
    }

    const studentGender = (student.gender || 'male').toLowerCase();
    const studentAcademicYear = Number(student.academicYear) || (student.year?.includes('2') ? 2 : student.year?.includes('3') ? 3 : student.year?.includes('4') ? 4 : 1);
    const hostelGender = (booking.hostel?.gender || (booking.hostel?.type === 'Girls' ? 'female' : 'male')).toLowerCase();

    if (studentGender !== hostelGender) {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            `Allocation failed: Student gender (${student.gender}) does not match hostel residence policy (${booking.hostel?.gender}).`,
            null
          )
        );
    }

    // Hostel Allowed Years check
    const hostelYears = booking.hostel?.allowedYears && booking.hostel.allowedYears.length > 0
      ? booking.hostel.allowedYears
      : [1, 2, 3, 4];

    if (!hostelYears.includes(studentAcademicYear)) {
      return res.status(400).json(
        ApiResponse.error(
          `Allocation failed: Hostel ${booking.hostel?.name} does not accept ${studentAcademicYear === 1 ? '1st' : studentAcademicYear === 2 ? '2nd' : studentAcademicYear === 3 ? '3rd' : '4th'} Year students.`,
          null
        )
      );
    }

    // Floor Allowed Years check
    const effectiveFloorYears = typeof booking.hostel?.getEffectiveFloorYears === 'function'
      ? booking.hostel.getEffectiveFloorYears(booking.room?.floor)
      : hostelYears;

    if (!effectiveFloorYears.includes(studentAcademicYear)) {
      return res.status(400).json(
        ApiResponse.error(
          `Allocation failed: Floor ${booking.room?.floor} does not accept ${studentAcademicYear === 1 ? '1st' : studentAcademicYear === 2 ? '2nd' : studentAcademicYear === 3 ? '3rd' : '4th'} Year students.`,
          null
        )
      );
    }

    // Same-Year Room Occupancy Rule check
    const existingOccupants = await User.find({ allocatedRoom: booking.room?._id || booking.room }).select('academicYear year name');
    if (existingOccupants.length > 0) {
      const firstYear = existingOccupants[0].academicYear || (existingOccupants[0].year?.includes('2') ? 2 : existingOccupants[0].year?.includes('3') ? 3 : existingOccupants[0].year?.includes('4') ? 4 : 1);
      if (firstYear !== studentAcademicYear) {
        const occLabel = firstYear === 1 ? '1st' : firstYear === 2 ? '2nd' : firstYear === 3 ? '3rd' : '4th';
        return res.status(400).json(
          ApiResponse.error(
            `Allocation failed: Room ${booking.room?.roomNumber} is currently occupied by ${occLabel} Year students. Multi-seater rooms must be shared by students of the same academic year.`,
            null
          )
        );
      }
    }

    if (student.allocatedRoom) {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            'This student is already allocated to another room. Revoke the existing allocation first.',
            null
          )
        );
    }

    // 2. Atomic increment of room occupancy
    const updatedRoom = await Room.findOneAndUpdate(
      {
        _id: booking.room._id || booking.room,
        status: { $in: ['Available', 'Full'] },
        $expr: { $lt: ['$occupied', '$capacity'] },
      },
      { $inc: { occupied: 1 } },
      { new: true }
    );

    if (!updatedRoom) {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            'Room allocation failed: Room is either full or unavailable.',
            null
          )
        );
    }

    if (updatedRoom.occupied >= updatedRoom.capacity) {
      updatedRoom.status = 'Full';
      await updatedRoom.save();
    }

    // 3. Update Student
    student.allocatedRoom = updatedRoom._id;
    await student.save();

    // 4. Update Booking
    booking.status = 'Allocated';
    booking.reviewedBy = req.user._id;
    booking.reviewedAt = new Date();
    booking.allocatedAt = new Date();
    await booking.save();

    // 5. Sync Hostel
    await syncHostelStats(booking.hostel._id || booking.hostel);

    // 6. Notify student
    const hostel = booking.hostel;
    await createNotification(
      booking.student._id || booking.student,
      'Room Application Approved! 🎉',
      `Congratulations! You have been allocated Room ${updatedRoom.roomNumber} in ${hostel?.name}. Your digital Room Pass is now active.`,
      'allocation',
      '/student/bookings'
    );

    const populated = await Booking.findById(booking._id)
      .populate('student', 'name email studentId phone course year gender')
      .populate('hostel', 'name code type gender location')
      .populate('room', 'roomNumber floor roomType capacity occupied facilities pricePerSemester status')
      .populate('reviewedBy', 'name email')
      .populate('payment.verifiedBy', 'name email');

    return res.status(200).json(
      ApiResponse.success('Room allocated to student successfully', {
        booking: populated,
        room: updatedRoom,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reject a booking request (Admin or Assigned Warden)
 * @route   PATCH /api/bookings/:id/reject
 * @access  Private (Admin or Warden)
 */
export const rejectBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json(ApiResponse.error('Booking request not found', null));
    }

    // Warden scoping check
    if (req.user.role === 'warden') {
      if (booking.hostel.toString() !== req.user.assignedHostel?.toString()) {
        return res
          .status(403)
          .json(
            ApiResponse.error(
              'Forbidden: You can only reject bookings for your assigned hostel.',
              null
            )
          );
      }
    }

    if (booking.status !== 'Pending') {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            `Cannot reject a request that is already '${booking.status}'.`,
            null
          )
        );
    }

    const rejectionReason = reason ? reason.trim() : 'Application did not meet criteria';

    booking.status = 'Rejected';
    booking.rejectionReason = rejectionReason;
    booking.reviewedBy = req.user._id;
    booking.reviewedAt = new Date();
    await booking.save();

    // Notify student
    const room = await Room.findById(booking.room);
    await createNotification(
      booking.student,
      'Room Application Update',
      `Your request for Room ${room?.roomNumber || ''} was not approved. Reason: ${rejectionReason}`,
      'booking',
      '/student/bookings'
    );

    const populated = await Booking.findById(booking._id)
      .populate('student', 'name email studentId gender')
      .populate('hostel', 'name code gender')
      .populate('room', 'roomNumber floor')
      .populate('reviewedBy', 'name email')
      .populate('payment.verifiedBy', 'name email');

    return res.status(200).json(
      ApiResponse.success('Booking request rejected', {
        booking: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};
