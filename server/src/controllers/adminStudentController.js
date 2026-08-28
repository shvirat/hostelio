import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { hashPassword, generateAdminTemporaryPassword } from '../utils/auth.js';

/**
 * @desc    Get all students with status counters & filters (Admin only)
 * @route   GET /api/admin/students
 * @access  Private (Admin)
 */
export const getAdminStudents = async (req, res, next) => {
  try {
    const { status, search, year, gender, allocation } = req.query;

    const query = { role: 'student' };

    if (status && status !== 'all') {
      if (status === 'approved') {
        query.status = { $in: ['approved', 'Active'] };
      } else if (status === 'suspended') {
        query.status = { $in: ['suspended', 'Suspended', 'Inactive'] };
      } else {
        query.status = status;
      }
    }

    if (gender && ['male', 'female'].includes(gender.toLowerCase())) {
      query.gender = gender.toLowerCase();
    }

    if (year) {
      if (['1', '2', '3', '4'].includes(String(year))) {
        query.academicYear = Number(year);
      } else {
        query.year = year;
      }
    }

    if (allocation === 'allocated') {
      query.allocatedRoom = { $ne: null };
    } else if (allocation === 'unallocated') {
      query.allocatedRoom = null;
    }

    if (search) {
      const q = search.trim();
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { studentId: { $regex: q, $options: 'i' } },
        { course: { $regex: q, $options: 'i' } },
      ];
    }

    const students = await User.find(query)
      .select('-passwordHash -passwordSalt')
      .populate({
        path: 'allocatedRoom',
        populate: { path: 'hostel', select: 'name code gender type location' },
      })
      .populate('approvedBy', 'name email role')
      .populate('rejectedBy', 'name email role')
      .populate('suspendedBy', 'name email role')
      .sort({ createdAt: -1 });

    // Compute status counts across all students for tab badges
    const allStudents = await User.find({ role: 'student' }).select('status allocatedRoom');
    const pendingCount = allStudents.filter((s) => s.status === 'pending').length;
    const approvedCount = allStudents.filter(
      (s) => s.status === 'approved' || s.status === 'Active' || !s.status
    ).length;
    const rejectedCount = allStudents.filter((s) => s.status === 'rejected').length;
    const suspendedCount = allStudents.filter(
      (s) => s.status === 'suspended' || s.status === 'Suspended' || s.status === 'Inactive'
    ).length;
    const allocatedCount = allStudents.filter((s) => s.allocatedRoom).length;

    return res.status(200).json(
      ApiResponse.success('Students retrieved successfully', {
        count: students.length,
        total: allStudents.length,
        pendingCount,
        approvedCount,
        rejectedCount,
        suspendedCount,
        allocatedCount,
        students,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve, Reject, or Suspend a Student (Admin only)
 * @route   PATCH /api/admin/students/:id/status
 * @access  Private (Admin)
 */
export const updateStudentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    if (!['approved', 'rejected', 'suspended'].includes(status)) {
      return res
        .status(400)
        .json(ApiResponse.error('Invalid status. Must be "approved", "rejected", or "suspended"', null));
    }

    const student = await User.findOne({ _id: id, role: 'student' });
    if (!student) {
      return res.status(404).json(ApiResponse.error('Student account not found', null));
    }

    student.status = status;

    if (status === 'approved') {
      student.approvedAt = new Date();
      student.approvedBy = req.user._id;
      student.rejectionReason = '';
    } else if (status === 'rejected') {
      student.rejectedAt = new Date();
      student.rejectedBy = req.user._id;
      student.rejectionReason = rejectionReason || 'Student information could not be verified by the college administration.';
    } else if (status === 'suspended') {
      student.suspendedAt = new Date();
      student.suspendedBy = req.user._id;
    }

    await student.save();

    const updated = await User.findById(student._id)
      .select('-passwordHash -passwordSalt')
      .populate('approvedBy', 'name email')
      .populate('rejectedBy', 'name email')
      .populate('suspendedBy', 'name email');

    return res.status(200).json(
      ApiResponse.success(`Student account successfully updated to ${status}`, {
        student: updated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin directly creates an approved student with a secure temporary password
 * @route   POST /api/admin/students
 * @access  Private (Admin)
 */
export const createStudentByAdmin = async (req, res, next) => {
  try {
    const { name, email, studentId, gender, course, academicYear, phone } = req.body;

    if (!name || !email || !studentId) {
      return res
        .status(400)
        .json(ApiResponse.error('Name, email, and Student ID/Roll number are required', null));
    }

    if (!gender || !['male', 'female'].includes(gender.toLowerCase().trim())) {
      return res
        .status(400)
        .json(ApiResponse.error('Gender must be specified as "male" or "female"', null));
    }

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedStudentId = studentId.trim();

    // Duplicate checks
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res
        .status(409)
        .json(ApiResponse.error('An account with this email address already exists', null));
    }

    const existingStudentId = await User.findOne({ studentId: normalizedStudentId });
    if (existingStudentId) {
      return res
        .status(409)
        .json(ApiResponse.error('A student with this Student ID/Roll Number already exists', null));
    }

    // Generate 8-character temporary password: first 3 letters of name + 5 random digits
    const temporaryPassword = generateAdminTemporaryPassword(name);
    const { hash, salt } = hashPassword(temporaryPassword);

    let parsedYear = Number(academicYear) || 1;
    if (![1, 2, 3, 4].includes(parsedYear)) {
      parsedYear = 1;
    }
    const friendlyYear = `${parsedYear === 1 ? '1st' : parsedYear === 2 ? '2nd' : parsedYear === 3 ? '3rd' : '4th'} Year`;

    const newStudent = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hash,
      passwordSalt: salt,
      role: 'student',
      gender: gender.toLowerCase().trim(),
      studentId: normalizedStudentId,
      phone: phone ? phone.trim() : '',
      course: course ? course.trim() : 'B.Tech CSE',
      academicYear: parsedYear,
      year: friendlyYear,
      status: 'approved',
      mustChangePassword: true,
      approvedAt: new Date(),
      approvedBy: req.user._id,
    });

    return res.status(201).json(
      ApiResponse.success('Student account created successfully with secure temporary credentials', {
        student: newStudent.toSafeObject(),
        temporaryPassword, // One-time delivery to Admin
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin updates verified student record
 * @route   PUT /api/admin/students/:id
 * @access  Private (Admin)
 */
export const updateStudentDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, studentId, gender, course, academicYear, phone, email } = req.body;

    const student = await User.findOne({ _id: id, role: 'student' });
    if (!student) {
      return res.status(404).json(ApiResponse.error('Student account not found', null));
    }

    if (studentId && studentId.trim() !== student.studentId) {
      const existing = await User.findOne({ studentId: studentId.trim(), _id: { $ne: student._id } });
      if (existing) {
        return res.status(409).json(ApiResponse.error('Student ID already in use by another account', null));
      }
      student.studentId = studentId.trim();
    }

    if (email && email.toLowerCase().trim() !== student.email) {
      const existing = await User.findOne({ email: email.toLowerCase().trim(), _id: { $ne: student._id } });
      if (existing) {
        return res.status(409).json(ApiResponse.error('Email already in use by another account', null));
      }
      student.email = email.toLowerCase().trim();
    }

    if (name) student.name = name.trim();
    if (gender && ['male', 'female'].includes(gender.toLowerCase().trim())) {
      student.gender = gender.toLowerCase().trim();
    }
    if (phone !== undefined) student.phone = phone.trim();
    if (course !== undefined) student.course = course.trim();

    if (academicYear && [1, 2, 3, 4].includes(Number(academicYear))) {
      const yr = Number(academicYear);
      student.academicYear = yr;
      student.year = `${yr === 1 ? '1st' : yr === 2 ? '2nd' : yr === 3 ? '3rd' : '4th'} Year`;
    }

    await student.save();

    return res.status(200).json(
      ApiResponse.success('Student details updated successfully', {
        student: student.toSafeObject(),
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete student account (Only if no active room allocation)
 * @route   DELETE /api/admin/students/:id
 * @access  Private (Admin)
 */
export const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const student = await User.findOne({ _id: id, role: 'student' });

    if (!student) {
      return res.status(404).json(ApiResponse.error('Student not found', null));
    }

    if (student.allocatedRoom) {
      return res
        .status(400)
        .json(ApiResponse.error('Cannot delete student with active allocated room. Deallocate room first.', null));
    }

    // Check active approved bookings
    const activeBooking = await Booking.findOne({
      student: student._id,
      status: { $in: ['Approved', 'Pending'] },
    });
    if (activeBooking) {
      return res
        .status(400)
        .json(ApiResponse.error('Cannot delete student with active or pending room bookings.', null));
    }

    await User.findByIdAndDelete(student._id);

    return res.status(200).json(ApiResponse.success('Student account removed successfully', null));
  } catch (error) {
    next(error);
  }
};
