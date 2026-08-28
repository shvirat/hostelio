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
 * @desc    Get all rooms with eligibility and same-year occupancy scoping for students
 * @route   GET /api/rooms
 * @access  Public / Optional Protected
 */
export const getRooms = async (req, res, next) => {
  try {
    const { hostel, floor, roomType, status, availableOnly } = req.query;

    const query = {};
    let studentAcademicYear = null;

    // GENDER & ACADEMIC YEAR FILTERING FOR AUTHENTICATED STUDENTS:
    if (req.user && req.user.role === 'student') {
      const studentGender = (req.user.gender || 'male').toLowerCase();
      studentAcademicYear = Number(req.user.academicYear) || (req.user.year?.includes('2') ? 2 : req.user.year?.includes('3') ? 3 : req.user.year?.includes('4') ? 4 : 1);

      const hostelGenderQuery =
        studentGender === 'female'
          ? { $or: [{ gender: 'female' }, { type: 'Girls' }] }
          : { $or: [{ gender: 'male' }, { type: 'Boys' }, { type: 'Co-ed' }, { gender: { $exists: false } }] };

      // Hostels must also allow student's academic year and have Active status
      const eligibleHostels = await Hostel.find({
        ...hostelGenderQuery,
        allowedYears: { $in: [studentAcademicYear] },
        status: 'Active',
      });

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
      .populate('hostel')
      .sort({ floor: 1, roomNumber: 1 });

    // For students: Filter floors by floor rules and annotate same-year occupancy
    if (req.user && req.user.role === 'student' && studentAcademicYear) {
      // 1. Filter out rooms whose floor does not allow student's academic year
      rooms = rooms.filter((r) => {
        if (!r.hostel) return false;
        const effectiveYears = typeof r.hostel.getEffectiveFloorYears === 'function'
          ? r.hostel.getEffectiveFloorYears(r.floor)
          : (r.hostel.allowedYears || [1, 2, 3, 4]);
        return effectiveYears.includes(studentAcademicYear);
      });

      // 2. Check same-year occupancy compatibility for each room
      const roomIdsWithOccupants = rooms.filter((r) => (r.occupied || 0) > 0).map((r) => r._id);
      const allocatedOccupants = await User.find({
        allocatedRoom: { $in: roomIdsWithOccupants },
      }).select('allocatedRoom academicYear year');

      const roomOccupantsMap = {};
      allocatedOccupants.forEach((occ) => {
        const rId = occ.allocatedRoom.toString();
        if (!roomOccupantsMap[rId]) roomOccupantsMap[rId] = [];
        roomOccupantsMap[rId].push(occ);
      });

      rooms = rooms.map((r) => {
        const rObj = r.toObject ? r.toObject() : { ...r };
        const occupants = roomOccupantsMap[r._id.toString()] || [];

        if (occupants.length > 0) {
          const firstOccupantYear = occupants[0].academicYear || (occupants[0].year?.includes('2') ? 2 : occupants[0].year?.includes('3') ? 3 : occupants[0].year?.includes('4') ? 4 : 1);
          rObj.occupantAcademicYear = firstOccupantYear;
          rObj.isYearIncompatible = firstOccupantYear !== studentAcademicYear;
        } else {
          rObj.occupantAcademicYear = null;
          rObj.isYearIncompatible = false;
        }
        return rObj;
      });
    }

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
 * @desc    Get single room by ID (Checks gender and year eligibility for students)
 * @route   GET /api/rooms/:id
 * @access  Public / Optional Protected
 */
export const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id).populate('hostel');

    if (!room) {
      return res.status(404).json(ApiResponse.error('Room not found', null));
    }

    let isYearIncompatible = false;
    let occupantAcademicYear = null;

    // ELIGIBILITY CHECK FOR STUDENTS:
    if (req.user && req.user.role === 'student') {
      const studentGender = (req.user.gender || 'male').toLowerCase();
      const studentAcademicYear = Number(req.user.academicYear) || (req.user.year?.includes('2') ? 2 : req.user.year?.includes('3') ? 3 : req.user.year?.includes('4') ? 4 : 1);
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

      // Check hostel allowedYears
      const hostelYears = room.hostel?.allowedYears && room.hostel.allowedYears.length > 0
        ? room.hostel.allowedYears
        : [1, 2, 3, 4];

      if (!hostelYears.includes(studentAcademicYear)) {
        return res.status(403).json(
          ApiResponse.error(
            `Access denied: This hostel does not accept ${studentAcademicYear === 1 ? '1st' : studentAcademicYear === 2 ? '2nd' : studentAcademicYear === 3 ? '3rd' : '4th'} Year students.`,
            null
          )
        );
      }

      // Check floor allowedYears
      const effectiveFloorYears = typeof room.hostel?.getEffectiveFloorYears === 'function'
        ? room.hostel.getEffectiveFloorYears(room.floor)
        : hostelYears;

      if (!effectiveFloorYears.includes(studentAcademicYear)) {
        return res.status(403).json(
          ApiResponse.error(
            `Access denied: Floor ${room.floor} in this hostel is restricted and does not accept ${studentAcademicYear === 1 ? '1st' : studentAcademicYear === 2 ? '2nd' : studentAcademicYear === 3 ? '3rd' : '4th'} Year students.`,
            null
          )
        );
      }

      // Check same-year occupants
      if ((room.occupied || 0) > 0) {
        const occupants = await User.find({ allocatedRoom: room._id }).select('academicYear year name');
        if (occupants.length > 0) {
          const occYear = occupants[0].academicYear || (occupants[0].year?.includes('2') ? 2 : occupants[0].year?.includes('3') ? 3 : occupants[0].year?.includes('4') ? 4 : 1);
          occupantAcademicYear = occYear;
          if (occYear !== studentAcademicYear) {
            isYearIncompatible = true;
          }
        }
      }
    }

    const roomObj = room.toObject();
    roomObj.isYearIncompatible = isYearIncompatible;
    roomObj.occupantAcademicYear = occupantAcademicYear;

    return res.status(200).json(
      ApiResponse.success('Room details retrieved successfully', {
        room: roomObj,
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

/**
 * @desc    Bulk generate rooms for a hostel floor (Admin only)
 * @route   POST /api/rooms/bulk-generate
 * @access  Private (Admin)
 */
export const bulkGenerateRooms = async (req, res, next) => {
  try {
    const {
      hostelId,
      floor,
      startRoomNumber,
      count,
      capacity = 4,
      roomType,
      pricePerSemester = 25000,
      facilities,
      floorAllowedYears,
    } = req.body;

    if (!hostelId) {
      return res.status(400).json(ApiResponse.error('Hostel ID is required', null));
    }

    const floorNum = Number(floor);
    if (isNaN(floorNum) || floorNum < 0 || floorNum > 100) {
      return res.status(400).json(ApiResponse.error('Floor must be a valid non-negative integer', null));
    }

    const roomCount = Number(count);
    if (isNaN(roomCount) || roomCount < 1 || roomCount > 150) {
      return res.status(400).json(ApiResponse.error('Room count must be between 1 and 150', null));
    }

    const capNum = Number(capacity) || 4;
    if (capNum < 1 || capNum > 10) {
      return res.status(400).json(ApiResponse.error('Room capacity must be between 1 and 10 beds', null));
    }

    const startNum = Number(startRoomNumber);
    if (isNaN(startNum) || startNum < 1) {
      return res.status(400).json(ApiResponse.error('Starting room number must be a positive integer', null));
    }

    const hostelRecord = await Hostel.findById(hostelId);
    if (!hostelRecord) {
      return res.status(404).json(ApiResponse.error('Referenced hostel does not exist', null));
    }

    // 1. Generate room numbers array
    const generatedRoomNumbers = [];
    for (let i = 0; i < roomCount; i++) {
      generatedRoomNumbers.push(String(startNum + i));
    }

    // 2. Strict Conflict Check across the entire range
    const conflictingRooms = await Room.find({
      hostel: hostelId,
      roomNumber: { $in: generatedRoomNumbers },
    }).select('roomNumber');

    if (conflictingRooms.length > 0) {
      const conflictList = conflictingRooms.map((r) => r.roomNumber).sort((a, b) => Number(a) - Number(b));
      return res.status(409).json(
        ApiResponse.error(
          `Conflict: Room(s) ${conflictList.join(', ')} already exist in ${hostelRecord.name}. Please choose a different starting number or range.`,
          { conflictingRooms: conflictList }
        )
      );
    }

    // 3. Update floor eligibility if provided
    if (Array.isArray(floorAllowedYears) && floorAllowedYears.length > 0) {
      // Validate floor allowed years are a subset of hostel allowed years
      const validHostelYears = hostelRecord.allowedYears || [1, 2, 3, 4];
      const sanitizedFloorYears = floorAllowedYears.filter((y) => validHostelYears.includes(Number(y)));

      const existingRules = hostelRecord.floorRules || [];
      const ruleIndex = existingRules.findIndex((r) => r.floor === floorNum);

      if (ruleIndex >= 0) {
        existingRules[ruleIndex].allowedYears = sanitizedFloorYears;
      } else {
        existingRules.push({ floor: floorNum, allowedYears: sanitizedFloorYears });
      }

      hostelRecord.floorRules = existingRules;
      await hostelRecord.save();
    }

    // 4. Derive roomType if not explicitly given
    const typeMap = { 1: 'Single', 2: 'Double', 3: 'Triple', 4: 'Four-Bed' };
    const finalRoomType = roomType || typeMap[capNum] || `${capNum}-Bed`;

    const defaultFacilities = Array.isArray(facilities) && facilities.length > 0
      ? facilities
      : ['High-speed Wi-Fi', 'Study Desk & Chair', 'Wardrobe', 'Ceiling Fan'];

    // 5. Prepare documents for bulk insertion
    const roomDocs = generatedRoomNumbers.map((num) => ({
      hostel: hostelId,
      roomNumber: num,
      floor: floorNum,
      capacity: capNum,
      roomType: finalRoomType,
      occupied: 0,
      pricePerSemester: Number(pricePerSemester) || 25000,
      facilities: defaultFacilities,
      status: 'Available',
    }));

    // 6. Bulk Insert
    const insertedRooms = await Room.insertMany(roomDocs);

    // 7. Synchronize Hostel Capacity Stats
    await syncHostelStats(hostelId);

    return res.status(201).json(
      ApiResponse.success(
        `Successfully generated ${insertedRooms.length} rooms (${insertedRooms.length * capNum} beds) for Floor ${floorNum} in ${hostelRecord.name}.`,
        {
          hostelId,
          hostelName: hostelRecord.name,
          floor: floorNum,
          count: insertedRooms.length,
          totalBeds: insertedRooms.length * capNum,
          startRoom: generatedRoomNumbers[0],
          endRoom: generatedRoomNumbers[generatedRoomNumbers.length - 1],
          rooms: insertedRooms,
        }
      )
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk update multiple rooms (Admin only)
 * @route   PATCH /api/rooms/bulk-update
 * @access  Private (Admin)
 */
export const bulkUpdateRooms = async (req, res, next) => {
  try {
    const { roomIds, status, pricePerSemester, roomType, capacity, facilities } = req.body;

    if (!Array.isArray(roomIds) || roomIds.length === 0) {
      return res.status(400).json(ApiResponse.error('An array of room IDs is required', null));
    }

    const updateFields = {};
    if (status) updateFields.status = status;
    if (pricePerSemester !== undefined) updateFields.pricePerSemester = Number(pricePerSemester);
    if (roomType) updateFields.roomType = roomType;
    if (capacity !== undefined) updateFields.capacity = Number(capacity);
    if (Array.isArray(facilities)) updateFields.facilities = facilities;

    const result = await Room.updateMany({ _id: { $in: roomIds } }, { $set: updateFields });

    // Sync all affected hostels
    const affectedRooms = await Room.find({ _id: { $in: roomIds } }).select('hostel');
    const uniqueHostelIds = [...new Set(affectedRooms.map((r) => r.hostel?.toString()))];

    for (const hId of uniqueHostelIds) {
      if (hId) await syncHostelStats(hId);
    }

    return res.status(200).json(
      ApiResponse.success(`Updated ${result.modifiedCount} rooms successfully`, {
        modifiedCount: result.modifiedCount,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk delete multiple rooms (Admin only)
 * @route   POST /api/rooms/bulk-delete
 * @access  Private (Admin)
 */
export const bulkDeleteRooms = async (req, res, next) => {
  try {
    const { roomIds } = req.body;

    if (!Array.isArray(roomIds) || roomIds.length === 0) {
      return res.status(400).json(ApiResponse.error('An array of room IDs is required', null));
    }

    // Safeguard: Check if any rooms have occupied beds
    const occupiedRooms = await Room.find({
      _id: { $in: roomIds },
      occupied: { $gt: 0 },
    }).select('roomNumber occupied');

    if (occupiedRooms.length > 0) {
      const occupiedNumbers = occupiedRooms.map((r) => `Room ${r.roomNumber} (${r.occupied} occupant)`).join(', ');
      return res.status(400).json(
        ApiResponse.error(
          `Cannot delete rooms with active allocations: ${occupiedNumbers}. Please vacate or reallocate students before deletion.`,
          { occupiedRooms }
        )
      );
    }

    const roomsToDelete = await Room.find({ _id: { $in: roomIds } }).select('hostel');
    const uniqueHostelIds = [...new Set(roomsToDelete.map((r) => r.hostel?.toString()))];

    const deleteResult = await Room.deleteMany({ _id: { $in: roomIds } });

    for (const hId of uniqueHostelIds) {
      if (hId) await syncHostelStats(hId);
    }

    return res.status(200).json(
      ApiResponse.success(`Successfully deleted ${deleteResult.deletedCount} rooms`, {
        deletedCount: deleteResult.deletedCount,
      })
    );
  } catch (error) {
    next(error);
  }
};
