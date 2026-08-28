import Room from '../models/Room.js';
import Hostel from '../models/Hostel.js';
import User from '../models/User.js';
import { ApiResponse } from '../utils/ApiResponse.js';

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
 * @desc    Get all rooms with optional filtering and gender scoping for students
 * @route   GET /api/rooms
 * @access  Public / Optional Protected
 */
export const getRooms = async (req, res, next) => {
  try {
    const { hostel, floor, roomType, status, availableOnly } = req.query;

    const query = {};

    // GENDER FILTERING FOR AUTHENTICATED STUDENTS:
    if (req.user && req.user.role === 'student') {
      const studentGender = (req.user.gender || 'male').toLowerCase();
      const hostelGenderQuery =
        studentGender === 'female'
          ? { $or: [{ gender: 'female' }, { type: 'Girls' }] }
          : { $or: [{ gender: 'male' }, { type: 'Boys' }, { type: 'Co-ed' }, { gender: { $exists: false } }] };

      const eligibleHostels = await Hostel.find(hostelGenderQuery).select('_id');
      const eligibleHostelIds = eligibleHostels.map((h) => h._id);

      if (hostel) {
        if (!eligibleHostelIds.some((id) => id.toString() === hostel.toString())) {
          return res.status(200).json(
            ApiResponse.success('Rooms retrieved successfully', {
              count: 0,
              rooms: [],
            })
          );
        }
        query.hostel = hostel;
      } else {
        query.hostel = { $in: eligibleHostelIds };
      }
    } else if (hostel) {
      query.hostel = hostel;
    }

    if (floor !== undefined && floor !== '') {
      query.floor = Number(floor);
    }

    if (roomType) {
      query.roomType = roomType;
    }

    if (status) {
      query.status = status;
    }

    let rooms = await Room.find(query)
      .populate('hostel', 'name code type gender location')
      .sort({ floor: 1, roomNumber: 1 });

    if (availableOnly === 'true') {
      rooms = rooms.filter((r) => r.status === 'Available' && (r.capacity - (r.occupied || 0)) > 0);
    }

    return res.status(200).json(
      ApiResponse.success('Rooms retrieved successfully', {
        count: rooms.length,
        rooms,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single room by ID (Checks gender match for students)
 * @route   GET /api/rooms/:id
 * @access  Public / Optional Protected
 */
export const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id).populate('hostel');

    if (!room) {
      return res.status(404).json(ApiResponse.error('Room not found', null));
    }

    // GENDER MATCH CHECK FOR STUDENTS:
    if (req.user && req.user.role === 'student') {
      const studentGender = (req.user.gender || 'male').toLowerCase();
      const hostelGender = (room.hostel?.gender || (room.hostel?.type === 'Girls' ? 'female' : 'male')).toLowerCase();

      if (studentGender !== hostelGender) {
        return res
          .status(403)
          .json(
            ApiResponse.error(
              'Access denied: You are not eligible to view rooms in this hostel block due to gender residence policy.',
              null
            )
          );
      }
    }

    return res.status(200).json(
      ApiResponse.success('Room details retrieved successfully', {
        room,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get students currently allocated to a specific room (Admin or Assigned Warden)
 * @route   GET /api/rooms/:id/occupants
 * @access  Private (Admin or Warden)
 */
export const getRoomOccupants = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id).populate('hostel');

    if (!room) {
      return res.status(404).json(ApiResponse.error('Room not found', null));
    }

    // Warden scoping check
    if (req.user.role === 'warden') {
      if (room.hostel?._id.toString() !== req.user.assignedHostel?.toString()) {
        return res
          .status(403)
          .json(
            ApiResponse.error(
              'Forbidden: You can only view occupants for your assigned hostel.',
              null
            )
          );
      }
    }

    const occupants = await User.find({
      role: 'student',
      allocatedRoom: room._id,
    })
      .select('-passwordHash -passwordSalt')
      .sort({ name: 1 });

    return res.status(200).json(
      ApiResponse.success('Room occupants retrieved successfully', {
        room,
        count: occupants.length,
        occupants,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all rooms for a specific hostel
 * @route   GET /api/rooms/hostel/:hostelId
 * @access  Public / Optional Protected
 */
export const getHostelRooms = async (req, res, next) => {
  try {
    const { hostelId } = req.params;
    const hostel = await Hostel.findById(hostelId);

    if (!hostel) {
      return res.status(404).json(ApiResponse.error('Hostel not found', null));
    }

    // Gender check for students
    if (req.user && req.user.role === 'student') {
      const studentGender = (req.user.gender || 'male').toLowerCase();
      const hostelGender = (hostel.gender || (hostel.type === 'Girls' ? 'female' : 'male')).toLowerCase();

      if (studentGender !== hostelGender) {
        return res
          .status(403)
          .json(
            ApiResponse.error(
              'Access denied: You are not eligible to view rooms in this hostel block.',
              null
            )
          );
      }
    }

    const rooms = await Room.find({ hostel: hostelId })
      .populate('hostel', 'name code type gender location')
      .sort({ floor: 1, roomNumber: 1 });

    return res.status(200).json(
      ApiResponse.success(`Rooms for hostel '${hostel.name}' retrieved`, {
        hostel,
        count: rooms.length,
        rooms,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new room (Admin only)
 * @route   POST /api/rooms
 * @access  Private (Admin)
 */
export const createRoom = async (req, res, next) => {
  try {
    const {
      hostel,
      roomNumber,
      floor,
      roomType,
      capacity,
      occupied,
      facilities,
      status,
      pricePerSemester,
    } = req.body;

    if (!hostel || !roomNumber || floor === undefined) {
      return res
        .status(400)
        .json(ApiResponse.error('Hostel, room number, and floor are required', null));
    }

    const hostelRecord = await Hostel.findById(hostel);
    if (!hostelRecord) {
      return res.status(404).json(ApiResponse.error('Referenced hostel does not exist', null));
    }

    const existing = await Room.findOne({
      hostel,
      roomNumber: roomNumber.toUpperCase().trim(),
    });

    if (existing) {
      return res
        .status(409)
        .json(
          ApiResponse.error(
            `Room ${roomNumber} already exists in ${hostelRecord.name}`,
            null
          )
        );
    }

    const typeCapacityMap = {
      Single: 1,
      Double: 2,
      Triple: 3,
      'Four-Bed': 4,
    };
    const finalCapacity = capacity || typeCapacityMap[roomType] || 2;

    const newRoom = await Room.create({
      hostel,
      roomNumber: roomNumber.toUpperCase().trim(),
      floor: Number(floor),
      roomType: roomType || 'Double',
      capacity: finalCapacity,
      occupied: occupied || 0,
      facilities: Array.isArray(facilities)
        ? facilities
        : ['Wi-Fi', 'Study Table', 'Cupboard'],
      status: status || 'Available',
      pricePerSemester: pricePerSemester || 25000,
    });

    await syncHostelStats(hostel);

    const populated = await Room.findById(newRoom._id).populate('hostel');

    return res.status(201).json(
      ApiResponse.success('Room created successfully', {
        room: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update room details (Admin only)
 * @route   PATCH /api/rooms/:id
 * @access  Private (Admin)
 */
export const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json(ApiResponse.error('Room not found', null));
    }

    const {
      roomNumber,
      floor,
      roomType,
      capacity,
      occupied,
      facilities,
      status,
      pricePerSemester,
    } = req.body;

    if (roomNumber) room.roomNumber = roomNumber.toUpperCase().trim();
    if (floor !== undefined) room.floor = Number(floor);
    if (roomType) room.roomType = roomType;
    if (capacity !== undefined) room.capacity = Number(capacity);
    if (occupied !== undefined) room.occupied = Number(occupied);
    if (Array.isArray(facilities)) room.facilities = facilities;
    if (status) room.status = status;
    if (pricePerSemester !== undefined) room.pricePerSemester = Number(pricePerSemester);

    if (room.occupied >= room.capacity && room.status === 'Available') {
      room.status = 'Full';
    }

    await room.save();
    await syncHostelStats(room.hostel);

    const populated = await Room.findById(room._id).populate('hostel');

    return res.status(200).json(
      ApiResponse.success('Room updated successfully', {
        room: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete room (Admin only)
 * @route   DELETE /api/rooms/:id
 * @access  Private (Admin)
 */
export const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json(ApiResponse.error('Room not found', null));
    }

    const hostelId = room.hostel;
    await room.deleteOne();

    await syncHostelStats(hostelId);

    return res.status(200).json(
      ApiResponse.success('Room deleted successfully', null)
    );
  } catch (error) {
    next(error);
  }
};
