import Hostel from '../models/Hostel.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { hashPassword } from '../utils/auth.js';

// Default seed data for initial setup verification
const defaultSeedHostels = [
  {
    name: 'Aryabhata Hall of Residence',
    code: 'ARY-H1',
    gender: 'male',
    type: 'Boys',
    allowedYears: [1, 2, 3, 4],
    floorRules: [],
    location: 'North Campus, Engineering Enclave',
    description: 'Premier engineering hostel with modern amenities, study lounges, and solar water heating.',
    totalRooms: 12,
    totalCapacity: 24,
    occupiedBeds: 14,
    status: 'Active',
    amenities: ['High-speed Wi-Fi', '24/7 Power Backup', 'Gymnasium', 'Study Hall', 'Mess Facility', 'CCTV Security'],
  },
  {
    name: 'Gargi Hall of Residence',
    code: 'GAR-H2',
    gender: 'female',
    type: 'Girls',
    allowedYears: [1, 2, 3, 4],
    floorRules: [],
    location: 'South Campus, Academic Block B',
    description: 'Secure and comfortable residential hall with dedicated reading rooms and indoor recreational space.',
    totalRooms: 10,
    totalCapacity: 20,
    occupiedBeds: 12,
    status: 'Active',
    amenities: ['High-speed Wi-Fi', '24/7 Power Backup', 'Indoor Sports', 'Reading Lounge', 'Mess Facility', 'Biometric Access'],
  },
  {
    name: 'Kalam Hall of Residence',
    code: 'KAL-H3',
    gender: 'male',
    type: 'Boys',
    allowedYears: [1, 2, 3, 4],
    floorRules: [],
    location: 'West Campus, Research Wing',
    description: 'Postgraduate student residence featuring private and twin suites.',
    totalRooms: 8,
    totalCapacity: 16,
    occupiedBeds: 6,
    status: 'Active',
    amenities: ['High-speed Wi-Fi', 'Air Conditioning', 'Cafeteria', 'Conference Room', 'Laundry Room', '24/7 Security'],
  },
];

/**
 * Seed initial development data and safely sync gender and academicYear fields on existing records
 */
export const seedInitialDataIfEmpty = async () => {
  try {
    // 1. Sync / Seed Hostels
    let hostels = await Hostel.find();
    if (hostels.length === 0) {
      console.log('🌱 Auto-seeding initial development hostels...');
      await Hostel.insertMany(defaultSeedHostels);
      hostels = await Hostel.find();
      console.log(`✅ Seeded ${hostels.length} hostels.`);
    } else {
      // Immediate database migration: ensure all existing hostels have correct gender and allowedYears
      await Hostel.updateMany(
        { type: 'Girls', $or: [{ gender: { $exists: false } }, { gender: null }, { gender: '' }] },
        { $set: { gender: 'female' } }
      );
      await Hostel.updateMany(
        { type: { $in: ['Boys', 'Co-ed'] }, $or: [{ gender: { $exists: false } }, { gender: null }, { gender: '' }] },
        { $set: { gender: 'male' } }
      );
      await Hostel.updateMany(
        { $or: [{ allowedYears: { $exists: false } }, { allowedYears: null }, { allowedYears: { $size: 0 } }] },
        { $set: { allowedYears: [1, 2, 3, 4] } }
      );
    }

    // 2. Check Admin User
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount === 0) {
      console.log('🌱 Creating default Admin account: admin@hostelio.edu / Admin@1234');
      const { hash: adminHash, salt: adminSalt } = hashPassword('Admin@1234');
      await User.create({
        name: 'System Administrator',
        email: 'admin@hostelio.edu',
        passwordHash: adminHash,
        passwordSalt: adminSalt,
        role: 'admin',
        phone: '+91 98765 00001',
        status: 'Active',
      });
    }

    // 3. Check Warden User
    const wardenCount = await User.countDocuments({ role: 'warden' });
    if (wardenCount === 0 && hostels.length > 0) {
      console.log('🌱 Creating default Warden account: warden@hostelio.edu / Warden@1234');
      const { hash: wardenHash, salt: wardenSalt } = hashPassword('Warden@1234');
      await User.create({
        name: 'Dr. Suresh Verma',
        email: 'warden@hostelio.edu',
        passwordHash: wardenHash,
        passwordSalt: wardenSalt,
        role: 'warden',
        phone: '+91 98765 00002',
        assignedHostel: hostels[0]._id,
        status: 'Active',
      });
    }

    // 4. Safe sync of academicYear on existing student accounts
    await User.updateMany(
      { role: 'student', year: '1st Year', academicYear: { $exists: false } },
      { $set: { academicYear: 1 } }
    );
    await User.updateMany(
      { role: 'student', year: '2nd Year', academicYear: { $exists: false } },
      { $set: { academicYear: 2 } }
    );
    await User.updateMany(
      { role: 'student', year: '3rd Year', academicYear: { $exists: false } },
      { $set: { academicYear: 3 } }
    );
    await User.updateMany(
      { role: 'student', year: '4th Year', academicYear: { $exists: false } },
      { $set: { academicYear: 4 } }
    );
    await User.updateMany(
      { role: 'student', academicYear: { $exists: false } },
      { $set: { academicYear: 1 } }
    );

    // 5. Check Seed Students
    const studentCount = await User.countDocuments({ role: 'student' });
    if (studentCount === 0) {
      console.log('🌱 Creating initial development student accounts...');
      const { hash: stuHash, salt: stuSalt } = hashPassword('Student@1234');

      await User.create({
        name: 'Rahul Sharma',
        email: 'rahul.sharma@hostelio.edu',
        passwordHash: stuHash,
        passwordSalt: stuSalt,
        role: 'student',
        gender: 'male',
        studentId: '23BCE1042',
        phone: '+91 98765 43210',
        course: 'B.Tech Computer Science',
        academicYear: 2,
        year: '2nd Year',
        status: 'Active',
      });

      await User.create({
        name: 'Priya Patel',
        email: 'priya.patel@hostelio.edu',
        passwordHash: stuHash,
        passwordSalt: stuSalt,
        role: 'student',
        gender: 'female',
        studentId: '23BEE1015',
        phone: '+91 98765 43211',
        course: 'B.Tech Electrical Engineering',
        academicYear: 1,
        year: '1st Year',
        status: 'Active',
      });

      await User.create({
        name: 'Aman Gupta',
        email: 'aman.gupta@hostelio.edu',
        passwordHash: stuHash,
        passwordSalt: stuSalt,
        role: 'student',
        gender: 'male',
        studentId: '22BCE1099',
        phone: '+91 98765 43219',
        course: 'B.Tech Information Technology',
        academicYear: 3,
        year: '3rd Year',
        status: 'Active',
      });
    }

    // 6. Check Rooms
    const roomCount = await Room.countDocuments();
    if (roomCount === 0 && hostels.length > 0) {
      console.log('🌱 Auto-seeding initial development rooms across hostels...');
      const sampleRooms = [];

      for (const hostel of hostels) {
        // Floor 1 Rooms
        sampleRooms.push(
          {
            hostel: hostel._id,
            roomNumber: '101',
            floor: 1,
            roomType: 'Single',
            capacity: 1,
            occupied: 0,
            status: 'Available',
            facilities: ['High-speed Wi-Fi', 'Attached Washroom', 'Air Conditioning', 'Study Desk'],
            pricePerSemester: 35000,
          },
          {
            hostel: hostel._id,
            roomNumber: '102',
            floor: 1,
            roomType: 'Double',
            capacity: 2,
            occupied: 0,
            status: 'Available',
            facilities: ['High-speed Wi-Fi', 'Attached Balcony', 'Study Desks', 'Cupboard'],
            pricePerSemester: 26000,
          },
          {
            hostel: hostel._id,
            roomNumber: '103',
            floor: 1,
            roomType: 'Double',
            capacity: 2,
            occupied: 0,
            status: 'Available',
            facilities: ['High-speed Wi-Fi', 'Study Desks', 'Cupboard'],
            pricePerSemester: 24000,
          },
          // Floor 2 Rooms
          {
            hostel: hostel._id,
            roomNumber: '201',
            floor: 2,
            roomType: 'Triple',
            capacity: 3,
            occupied: 0,
            status: 'Available',
            facilities: ['High-speed Wi-Fi', 'Attached Balcony', 'Individual Lockers'],
            pricePerSemester: 20000,
          },
          {
            hostel: hostel._id,
            roomNumber: '202',
            floor: 2,
            roomType: 'Four-Bed',
            capacity: 4,
            occupied: 0,
            status: 'Available',
            facilities: ['High-speed Wi-Fi', 'Individual Lockers', 'Reading Lamp'],
            pricePerSemester: 16000,
          },
          {
            hostel: hostel._id,
            roomNumber: '203',
            floor: 2,
            roomType: 'Single',
            capacity: 1,
            occupied: 0,
            status: 'Available',
            facilities: ['High-speed Wi-Fi', 'Attached Washroom', 'Air Conditioning'],
            pricePerSemester: 35000,
          }
        );
      }

      await Room.insertMany(sampleRooms);
      console.log(`✅ Seeded ${sampleRooms.length} sample rooms across ${hostels.length} hostels.`);
    }
  } catch (err) {
    console.error('Error during development seeding:', err.message);
  }
};

/**
 * @desc    Get all hostels (Filtered by Gender & Academic Year for authenticated students)
 * @route   GET /api/hostels
 * @access  Public / Protected (Optional token)
 */
export const getHostels = async (req, res, next) => {
  try {
    await seedInitialDataIfEmpty();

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
    const { name, code, gender, allowedYears, floorRules, type, location, description, amenities, status } = req.body;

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

    // Parse floorRules (cannot expand beyond hostel allowedYears)
    let parsedFloorRules = [];
    if (Array.isArray(floorRules)) {
      parsedFloorRules = floorRules
        .filter(r => r && r.floor !== undefined)
        .map(r => ({
          floor: Number(r.floor),
          allowedYears: Array.isArray(r.allowedYears)
            ? r.allowedYears.map(Number).filter(y => parsedAllowedYears.includes(y))
            : [],
        }));
    }

    const newHostel = await Hostel.create({
      name: name.trim(),
      code: code.toUpperCase().trim(),
      gender: hostelGender,
      allowedYears: parsedAllowedYears,
      floorRules: parsedFloorRules,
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

    const { name, gender, allowedYears, floorRules, type, location, description, amenities, status } = req.body;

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

    if (Array.isArray(floorRules)) {
      hostel.floorRules = floorRules
        .filter(r => r && r.floor !== undefined)
        .map(r => ({
          floor: Number(r.floor),
          allowedYears: Array.isArray(r.allowedYears)
            ? r.allowedYears.map(Number).filter(y => hostel.allowedYears.includes(y))
            : [],
        }));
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
