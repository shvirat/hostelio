import Hostel from '../models/Hostel.js';
import Room from '../models/Room.js';
import { ApiResponse } from '../utils/ApiResponse.js';

/**
 * @desc    Get all hostels (Filtered by Gender & Academic Year for authenticated students)
 * @route   GET /api/hostels
 * @access  Public / Protected (Optional token)
 */
export const getHostels = async (req, res, next) => {
  try {

    const query = {};

    // GENDER, ACADEMIC YEAR & STATUS FILTERING FOR STUDENTS:
    if (req.user && req.user.role === 'student') {
      const studentGender = (req.user.gender || 'male').toLowerCase();
      const studentYear = Number(req.user.academicYear) || (req.user.year?.includes('2') ? 2 : req.user.year?.includes('3') ? 3 : req.user.year?.includes('4') ? 4 : 1);

      if (studentGender === 'female') {
        query.$or = [{ gender: 'female' }, { type: 'Girls' }];
      } else {
        query.$or = [{ gender: 'male' }, { type: 'Boys' }, { type: 'Co-ed' }, { gender: { $exists: false } }];
      }

      // Filter by Allowed Academic Years and Active Status
      query.allowedYears = { $in: [studentYear] };
      query.status = 'Active';
    }

    const hostels = await Hostel.find(query).sort({ createdAt: -1 });

    const hostelsWithLiveCounts = await Promise.all(
      hostels.map(async (hostel) => {
        const rooms = await Room.find({ hostel: hostel._id });
        if (rooms.length > 0) {
          const totalRooms = rooms.length;
          const totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
          const occupiedBeds = rooms.reduce((acc, r) => acc + (r.occupied || 0), 0);
          const obj = hostel.toObject();
          obj.totalRooms = totalRooms;
          obj.totalCapacity = totalCapacity;
          obj.occupiedBeds = occupiedBeds;
          obj.availableBeds = Math.max(0, totalCapacity - occupiedBeds);
          return obj;
        }
        return hostel;
      })
    );

    return res.status(200).json(
      ApiResponse.success('Hostels retrieved successfully', {
        count: hostelsWithLiveCounts.length,
        hostels: hostelsWithLiveCounts,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single hostel by ID (Enforces student gender, year, and status eligibility)
 * @route   GET /api/hostels/:id
 * @access  Public / Protected
 */
export const getHostelById = async (req, res, next) => {
  try {
    const hostel = await Hostel.findById(req.params.id);

    if (!hostel) {
      return res.status(404).json(ApiResponse.error('Hostel not found', null));
    }

    // STRICT ELIGIBILITY CHECK FOR STUDENTS:
    if (req.user && req.user.role === 'student') {
      if (hostel.status !== 'Active') {
        return res.status(403).json(
          ApiResponse.error(
            `Access denied: This hostel is currently marked as '${hostel.status}' and is not accepting room applications.`,
            null
          )
        );
      }

      const studentGender = (req.user.gender || 'male').toLowerCase();
      const studentYear = Number(req.user.academicYear) || 1;
      const hostelGender = (hostel.gender || (hostel.type === 'Girls' ? 'female' : 'male')).toLowerCase();
      const allowedYears = hostel.allowedYears && hostel.allowedYears.length > 0 ? hostel.allowedYears : [1, 2, 3, 4];

      if (studentGender !== hostelGender) {
        return res.status(403).json(
          ApiResponse.error(
            'Access denied: You are not eligible to view this hostel due to gender residence policy.',
            null
          )
        );
      }

      if (!allowedYears.includes(studentYear)) {
        return res.status(403).json(
          ApiResponse.error(
            `Access denied: This hostel does not accept ${studentYear === 1 ? '1st' : studentYear === 2 ? '2nd' : studentYear === 3 ? '3rd' : '4th'} Year students.`,
            null
          )
        );
      }
    }

    const rooms = await Room.find({ hostel: hostel._id }).sort({ floor: 1, roomNumber: 1 });

    const hostelObj = hostel.toObject();
    if (rooms.length > 0) {
      hostelObj.totalRooms = rooms.length;
      hostelObj.totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
      hostelObj.occupiedBeds = rooms.reduce((acc, r) => acc + (r.occupied || 0), 0);
      hostelObj.availableBeds = Math.max(0, hostelObj.totalCapacity - hostelObj.occupiedBeds);
    }
    hostelObj.rooms = rooms;

    return res.status(200).json(
      ApiResponse.success('Hostel details retrieved successfully', {
        hostel: hostelObj,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new hostel (Admin only)
 * @route   POST /api/hostels
 * @access  Private (Admin)
 */
export const createHostel = async (req, res, next) => {
  try {
    const { name, code, gender, allowedYears, type, location, description, amenities, status } = req.body;

    if (!name || !code) {
      return res
        .status(400)
        .json(ApiResponse.error('Hostel name and code are required', null));
    }

    const hostelGender = gender && ['male', 'female'].includes(gender.toLowerCase().trim())
      ? gender.toLowerCase().trim()
      : type === 'Girls' ? 'female' : 'male';

    const existingCode = await Hostel.findOne({ code: code.toUpperCase().trim() });
    if (existingCode) {
      return res
        .status(409)
        .json(ApiResponse.error(`A hostel with code '${code}' already exists`, null));
    }

    // Parse allowedYears
    let parsedAllowedYears = [1, 2, 3, 4];
    if (Array.isArray(allowedYears) && allowedYears.length > 0) {
      parsedAllowedYears = allowedYears.map(Number).filter(n => [1, 2, 3, 4].includes(n));
      if (parsedAllowedYears.length === 0) parsedAllowedYears = [1, 2, 3, 4];
    }

    const newHostel = await Hostel.create({
      name: name.trim(),
      code: code.toUpperCase().trim(),
      gender: hostelGender,
      allowedYears: parsedAllowedYears,
      type: hostelGender === 'female' ? 'Girls' : 'Boys',
      location: location ? location.trim() : 'Main Campus',
      description: description ? description.trim() : '',
      amenities: Array.isArray(amenities)
        ? amenities
        : ['High-speed Wi-Fi', '24/7 Power Backup', 'Study Hall', 'CCTV Security'],
      status: status || 'Active',
      totalRooms: 0,
      totalCapacity: 0,
      occupiedBeds: 0,
    });

    return res.status(201).json(
      ApiResponse.success('Hostel created successfully', {
        hostel: newHostel,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update hostel details & eligibility (Admin only)
 * @route   PATCH /api/hostels/:id
 * @access  Private (Admin)
 */
export const updateHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.findById(req.params.id);

    if (!hostel) {
      return res.status(404).json(ApiResponse.error('Hostel not found', null));
    }

    const { name, gender, allowedYears, type, location, description, amenities, status } = req.body;

    // Consequential Gender Change Protection
    if (gender && gender !== hostel.gender) {
      const occupiedRooms = await Room.countDocuments({
        hostel: hostel._id,
        occupied: { $gt: 0 },
      });

      if (occupiedRooms > 0) {
        return res
          .status(400)
          .json(
            ApiResponse.error(
              'Cannot change hostel gender: This hostel currently has active resident student allocations. Revoke or reassign existing residents first.',
              null
            )
          );
      }

      hostel.gender = gender;
      hostel.type = gender === 'female' ? 'Girls' : 'Boys';
    }

    if (name) hostel.name = name.trim();
    if (type && !gender) hostel.type = type;
    if (location) hostel.location = location.trim();
    if (description !== undefined) hostel.description = description.trim();
    if (Array.isArray(amenities)) hostel.amenities = amenities;
    if (status) hostel.status = status;

    if (Array.isArray(allowedYears) && allowedYears.length > 0) {
      const parsed = allowedYears.map(Number).filter(n => [1, 2, 3, 4].includes(n));
      if (parsed.length > 0) {
        hostel.allowedYears = parsed;
      }
    }

    await hostel.save();

    return res.status(200).json(
      ApiResponse.success('Hostel updated successfully', {
        hostel,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete hostel (Admin only)
 * @route   DELETE /api/hostels/:id
 * @access  Private (Admin)
 */
export const deleteHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.findById(req.params.id);

    if (!hostel) {
      return res.status(404).json(ApiResponse.error('Hostel not found', null));
    }

    // Safeguard: Check if hostel currently has occupied beds
    if ((hostel.occupiedBeds || 0) > 0) {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            `Cannot delete Hostel '${hostel.name}': It currently has ${hostel.occupiedBeds} occupied bed(s). Please relocate or deallocate all residents before deleting this hostel block.`,
            null
          )
        );
    }

    // Safeguard: Check if any child room has active occupants
    const occupiedRooms = await Room.find({ hostel: hostel._id, occupied: { $gt: 0 } }).select('roomNumber occupied');
    if (occupiedRooms.length > 0) {
      const roomList = occupiedRooms.map((r) => `Room ${r.roomNumber} (${r.occupied} occupant(s))`).join(', ');
      return res
        .status(400)
        .json(
          ApiResponse.error(
            `Cannot delete Hostel '${hostel.name}': The following room(s) still have active occupants: ${roomList}. Please deallocate all occupants first.`,
            null
          )
        );
    }

    // Delete associated rooms
    await Room.deleteMany({ hostel: hostel._id });
    await hostel.deleteOne();

    return res.status(200).json(
      ApiResponse.success('Hostel and its associated rooms deleted successfully', null)
    );
  } catch (error) {
    next(error);
  }
};
