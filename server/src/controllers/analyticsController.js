import Hostel from '../models/Hostel.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { ApiResponse } from '../utils/ApiResponse.js';

/**
 * @desc    Get consolidated administrative system analytics
 * @route   GET /api/analytics/admin
 * @access  Private (Admin)
 */
export const getAdminAnalytics = async (req, res, next) => {
  try {
    const [hostels, rooms, students, wardens, bookings] = await Promise.all([
      Hostel.find().sort({ name: 1 }),
      Room.find(),
      User.find({ role: 'student' }).select('-passwordHash -passwordSalt'),
      User.find({ role: 'warden' }).select('-passwordHash -passwordSalt'),
      Booking.find().sort({ requestedAt: -1 }),
    ]);

    // 1. Capacity & Bed Calculations
    const totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
    const occupiedBeds = rooms.reduce((acc, r) => acc + (r.occupied || 0), 0);
    const availableBeds = Math.max(0, totalCapacity - occupiedBeds);
    const overallOccupancyRate =
      totalCapacity > 0 ? Math.round((occupiedBeds / totalCapacity) * 100) : 0;

    // 2. Hostel Comparison with capacity warning levels
    const hostelAnalytics = hostels.map((h) => {
      const hostelRooms = rooms.filter((r) => r.hostel.toString() === h._id.toString());
      const cap = hostelRooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
      const occ = hostelRooms.reduce((acc, r) => acc + (r.occupied || 0), 0);
      const avail = Math.max(0, cap - occ);
      const rate = cap > 0 ? Math.round((occ / cap) * 100) : 0;

      let alertLevel = 'Normal';
      if (rate >= 100) alertLevel = 'Full';
      else if (rate >= 90) alertLevel = 'Critical';
      else if (rate >= 75) alertLevel = 'High';

      return {
        _id: h._id,
        name: h.name,
        code: h.code,
        type: h.type,
        location: h.location,
        status: h.status,
        totalRooms: hostelRooms.length,
        totalCapacity: cap,
        occupiedBeds: occ,
        availableBeds: avail,
        occupancyRate: rate,
        alertLevel,
      };
    });

    // 3. Booking Funnel Statistics
    const bookingFunnel = {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === 'Pending').length,
      allocated: bookings.filter((b) => b.status === 'Allocated').length,
      rejected: bookings.filter((b) => b.status === 'Rejected').length,
      cancelled: bookings.filter((b) => b.status === 'Cancelled').length,
    };

    // 4. Payment Statistics
    const paymentStats = {
      submitted: bookings.filter((b) => b.payment?.status === 'Submitted').length,
      verified: bookings.filter((b) => b.payment?.status === 'Verified').length,
      rejected: bookings.filter((b) => b.payment?.status === 'Rejected').length,
    };

    // 5. Room Status Distribution
    const roomStatusDistribution = {
      available: rooms.filter((r) => r.status === 'Available' && r.capacity > (r.occupied || 0)).length,
      full: rooms.filter((r) => r.status === 'Full' || (r.occupied || 0) >= r.capacity).length,
      maintenance: rooms.filter((r) => r.status === 'Maintenance').length,
      inactive: rooms.filter((r) => r.status === 'Inactive').length,
    };

    // 6. Allocation Status of Students
    const allocatedStudentsCount = students.filter((s) => s.allocatedRoom).length;
    const unallocatedStudentsCount = students.length - allocatedStudentsCount;

    return res.status(200).json(
      ApiResponse.success('System analytics retrieved successfully', {
        summary: {
          totalStudents: students.length,
          allocatedStudents: allocatedStudentsCount,
          unallocatedStudents: unallocatedStudentsCount,
          totalWardens: wardens.length,
          totalHostels: hostels.length,
          totalRooms: rooms.length,
          totalCapacity,
          occupiedBeds,
          availableBeds,
          overallOccupancyRate,
          paymentsAwaitingVerification: paymentStats.submitted,
        },
        hostelAnalytics,
        bookingFunnel,
        paymentStats,
        roomStatusDistribution,
        recentBookings: bookings.slice(0, 6),
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get scoped analytics for warden's assigned hostel
 * @route   GET /api/analytics/warden
 * @access  Private (Warden)
 */
export const getWardenAnalytics = async (req, res, next) => {
  try {
    if (!req.user.assignedHostel) {
      return res.status(200).json(
        ApiResponse.success('No assigned hostel', {
          hostel: null,
          summary: null,
          floorAnalytics: [],
          bookings: [],
        })
      );
    }

    const hostelId = req.user.assignedHostel;
    const [hostel, rooms, bookings, students] = await Promise.all([
      Hostel.findById(hostelId),
      Room.find({ hostel: hostelId }).sort({ floor: 1, roomNumber: 1 }),
      Booking.find({ hostel: hostelId })
        .populate('student', 'name email studentId phone')
        .populate('room', 'roomNumber floor roomType')
        .sort({ requestedAt: -1 }),
      User.find({ role: 'student', allocatedRoom: { $in: (await Room.find({ hostel: hostelId }).select('_id')).map(r => r._id) } })
        .select('-passwordHash -passwordSalt'),
    ]);

    const totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
    const occupiedBeds = rooms.reduce((acc, r) => acc + (r.occupied || 0), 0);
    const availableBeds = Math.max(0, totalCapacity - occupiedBeds);
    const occupancyRate =
      totalCapacity > 0 ? Math.round((occupiedBeds / totalCapacity) * 100) : 0;

    // Floor-by-floor breakdown
    const floorsMap = {};
    for (const r of rooms) {
      const fl = r.floor || 1;
      if (!floorsMap[fl]) {
        floorsMap[fl] = {
          floor: fl,
          totalRooms: 0,
          totalCapacity: 0,
          occupiedBeds: 0,
          availableBeds: 0,
        };
      }
      floorsMap[fl].totalRooms += 1;
      floorsMap[fl].totalCapacity += r.capacity || 0;
      floorsMap[fl].occupiedBeds += r.occupied || 0;
      floorsMap[fl].availableBeds = Math.max(0, floorsMap[fl].totalCapacity - floorsMap[fl].occupiedBeds);
    }

    const floorAnalytics = Object.values(floorsMap).sort((a, b) => a.floor - b.floor);

    return res.status(200).json(
      ApiResponse.success('Warden hostel analytics retrieved', {
        hostel: {
          _id: hostel._id,
          name: hostel.name,
          code: hostel.code,
          type: hostel.type,
          location: hostel.location,
        },
        summary: {
          totalRooms: rooms.length,
          totalCapacity,
          occupiedBeds,
          availableBeds,
          occupancyRate,
          totalResidents: students.length,
          pendingRequests: bookings.filter((b) => b.status === 'Pending').length,
          paymentsAwaitingVerification: bookings.filter((b) => b.payment?.status === 'Submitted').length,
        },
        floorAnalytics,
        recentBookings: bookings.slice(0, 5),
      })
    );
  } catch (error) {
    next(error);
  }
};
