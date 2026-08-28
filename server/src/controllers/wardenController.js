import Hostel from '../models/Hostel.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { ApiResponse } from '../utils/ApiResponse.js';

/**
 * @desc    Get warden's assigned hostel with occupancy metrics
 * @route   GET /api/warden/hostel
 * @access  Private (Warden)
 */
export const getMyHostel = async (req, res, next) => {
  try {
    const warden = await User.findById(req.user._id).populate('assignedHostel');

    if (!warden.assignedHostel) {
      return res.status(200).json(
        ApiResponse.success('No hostel currently assigned to your warden account', {
          hostel: null,
        })
      );
    }

    const hostelId = warden.assignedHostel._id;
    const hostel = await Hostel.findById(hostelId);
    const rooms = await Room.find({ hostel: hostelId }).sort({ floor: 1, roomNumber: 1 });

    const totalRooms = rooms.length;
    const totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
    const occupiedBeds = rooms.reduce((acc, r) => acc + (r.occupied || 0), 0);
    const availableBeds = Math.max(0, totalCapacity - occupiedBeds);

    const hostelObj = hostel.toObject();
    hostelObj.totalRooms = totalRooms;
    hostelObj.totalCapacity = totalCapacity;
    hostelObj.occupiedBeds = occupiedBeds;
    hostelObj.availableBeds = availableBeds;
    hostelObj.roomsCount = totalRooms;

    return res.status(200).json(
      ApiResponse.success('Assigned hostel details retrieved', {
        hostel: hostelObj,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get rooms belonging strictly to the warden's assigned hostel
 * @route   GET /api/warden/rooms
 * @access  Private (Warden)
 */
export const getMyRooms = async (req, res, next) => {
  try {
    if (!req.user.assignedHostel) {
      return res.status(200).json(
        ApiResponse.success('No hostel assigned', {
          count: 0,
          rooms: [],
        })
      );
    }

    const { floor, roomType, status } = req.query;
    const query = { hostel: req.user.assignedHostel };

    if (floor !== undefined && floor !== '') query.floor = Number(floor);
    if (roomType) query.roomType = roomType;
    if (status) query.status = status;

    const rooms = await Room.find(query)
      .populate('hostel', 'name code type location')
      .sort({ floor: 1, roomNumber: 1 });

    return res.status(200).json(
      ApiResponse.success('Hostel rooms retrieved', {
        count: rooms.length,
        rooms,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update room status (e.g. mark maintenance / available) in assigned hostel
 * @route   PATCH /api/warden/rooms/:id/status
 * @access  Private (Warden)
 */
export const updateRoomStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json(ApiResponse.error('Room not found', null));
    }

    // Verify hostel ownership
    if (room.hostel.toString() !== req.user.assignedHostel?.toString()) {
      return res
        .status(403)
        .json(
          ApiResponse.error(
            'Forbidden: You are not authorized to manage rooms in another hostel block.',
            null
          )
        );
    }

    if (status) {
      room.status = status;
      await room.save();
    }

    const populated = await Room.findById(room._id).populate('hostel');

    return res.status(200).json(
      ApiResponse.success('Room status updated successfully', {
        room: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get students allocated to the warden's assigned hostel
 * @route   GET /api/warden/students
 * @access  Private (Warden)
 */
export const getMyStudents = async (req, res, next) => {
  try {
    if (!req.user.assignedHostel) {
      return res.status(200).json(
        ApiResponse.success('No hostel assigned', {
          count: 0,
          students: [],
        })
      );
    }

    const rooms = await Room.find({ hostel: req.user.assignedHostel }).select('_id');
    const roomIds = rooms.map((r) => r._id);

    const { search } = req.query;
    const query = {
      role: 'student',
      allocatedRoom: { $in: roomIds },
    };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
      ];
    }

    const students = await User.find(query)
      .select('-passwordHash -passwordSalt')
      .populate({
        path: 'allocatedRoom',
        populate: { path: 'hostel', select: 'name code' },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json(
      ApiResponse.success('Hostel resident students retrieved', {
        count: students.length,
        students,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get booking requests specifically for the warden's assigned hostel
 * @route   GET /api/warden/bookings
 * @access  Private (Warden)
 */
export const getMyBookings = async (req, res, next) => {
  try {
    if (!req.user.assignedHostel) {
      return res.status(200).json(
        ApiResponse.success('No hostel assigned', {
          count: 0,
          stats: { total: 0, pending: 0, allocated: 0, rejected: 0 },
          bookings: [],
        })
      );
    }

    const { status, search } = req.query;
    const query = { hostel: req.user.assignedHostel };

    if (status && status !== 'All') {
      query.status = status;
    }

    let bookings = await Booking.find(query)
      .populate('student', 'name email studentId phone course year')
      .populate('hostel', 'name code type location')
      .populate('room', 'roomNumber floor roomType capacity occupied facilities pricePerSemester status')
      .populate('reviewedBy', 'name email')
      .sort({ requestedAt: -1 });

    if (search) {
      const q = search.toLowerCase();
      bookings = bookings.filter((b) => {
        const studentName = b.student?.name?.toLowerCase() || '';
        const studentId = b.student?.studentId?.toLowerCase() || '';
        const roomNum = b.room?.roomNumber?.toLowerCase() || '';
        return studentName.includes(q) || studentId.includes(q) || roomNum.includes(q);
      });
    }

    const totalCount = await Booking.countDocuments({ hostel: req.user.assignedHostel });
    const pendingCount = await Booking.countDocuments({
      hostel: req.user.assignedHostel,
      status: 'Pending',
    });
    const allocatedCount = await Booking.countDocuments({
      hostel: req.user.assignedHostel,
      status: 'Allocated',
    });
    const rejectedCount = await Booking.countDocuments({
      hostel: req.user.assignedHostel,
      status: 'Rejected',
    });

    return res.status(200).json(
      ApiResponse.success('Hostel bookings retrieved', {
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
