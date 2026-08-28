import User from '../models/User.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { hashPassword, comparePassword, generateToken } from '../utils/auth.js';

/**
 * @desc    Register a new student account (Public)
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, studentId, gender, phone, course, year } = req.body;

    // Validation
    if (!name || !email || !password || !studentId) {
      return res
        .status(400)
        .json(ApiResponse.error('Please provide name, email, password, and student ID', null));
    }

    if (!gender || !['male', 'female'].includes(gender.toLowerCase().trim())) {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            'Gender is required for student registration and must be either "male" or "female"',
            null
          )
        );
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json(ApiResponse.error('Password must be at least 6 characters in length', null));
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check duplicate email
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res
        .status(409)
        .json(ApiResponse.error('An account with this email address already exists', null));
    }

    // Check duplicate studentId
    const existingStudentId = await User.findOne({ studentId: studentId.trim() });
    if (existingStudentId) {
      return res
        .status(409)
        .json(ApiResponse.error('A student with this Student Roll Number/ID already exists', null));
    }

    // Hash password using native PBKDF2/SHA-512
    const { hash, salt } = hashPassword(password);

    // Parse academicYear (accepts number or friendly year string)
    let parsedAcademicYear = 1;
    if (req.body.academicYear) {
      parsedAcademicYear = Number(req.body.academicYear);
    } else if (year) {
      if (year.includes('2')) parsedAcademicYear = 2;
      else if (year.includes('3')) parsedAcademicYear = 3;
      else if (year.includes('4')) parsedAcademicYear = 4;
      else parsedAcademicYear = 1;
    }
    if (![1, 2, 3, 4].includes(parsedAcademicYear)) {
      parsedAcademicYear = 1;
    }
    const friendlyYear = `${parsedAcademicYear === 1 ? '1st' : parsedAcademicYear === 2 ? '2nd' : parsedAcademicYear === 3 ? '3rd' : '4th'} Year`;

    // Create user strictly with role 'student' (prevents role elevation)
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hash,
      passwordSalt: salt,
      role: 'student',
      gender: gender.toLowerCase().trim(),
      studentId: studentId.trim(),
      phone: phone ? phone.trim() : '',
      course: course ? course.trim() : 'General',
      academicYear: parsedAcademicYear,
      year: friendlyYear,
      status: 'Active',
    });

    const token = generateToken({
      userId: newUser._id.toString(),
      role: newUser.role,
      email: newUser.email,
    });

    return res.status(201).json(
      ApiResponse.success('Student account registered successfully', {
        token,
        user: newUser.toSafeObject(),
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user (student, warden, or admin)
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json(ApiResponse.error('Please provide both email and password', null));
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json(ApiResponse.error('Invalid email or password', null));
    }

    // Compare password hash
    const isMatch = comparePassword(password, user.passwordHash, user.passwordSalt);
    if (!isMatch) {
      return res.status(401).json(ApiResponse.error('Invalid email or password', null));
    }

    // Check account active status (Deactivated or Suspended accounts cannot login)
    if (user.status === 'Inactive' || user.status === 'Suspended') {
      return res
        .status(403)
        .json(
          ApiResponse.error(
            'Your account has been deactivated or suspended. Please contact the college administrator.',
            null
          )
        );
    }

    const token = generateToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    return res.status(200).json(
      ApiResponse.success('Login successful', {
        token,
        user: user.toSafeObject(),
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('allocatedRoom')
      .populate('assignedHostel');

    if (!user) {
      return res.status(404).json(ApiResponse.error('User not found', null));
    }

    return res.status(200).json(
      ApiResponse.success('User profile retrieved', {
        user: user.toSafeObject(),
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update student profile
 * @route   PATCH /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, course, year } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json(ApiResponse.error('User not found', null));
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (course !== undefined) user.course = course.trim();
    if (year !== undefined) user.year = year.trim();

    await user.save();

    return res.status(200).json(
      ApiResponse.success('Profile updated successfully', {
        user: user.toSafeObject(),
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all students (Admin only)
 * @route   GET /api/auth/students
 * @access  Private (Admin)
 */
export const getStudents = async (req, res, next) => {
  try {
    const { search, course, year, gender } = req.query;

    const query = { role: 'student' };

    if (gender && ['male', 'female'].includes(gender)) {
      query.gender = gender;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
      ];
    }

    if (course) {
      query.course = { $regex: course, $options: 'i' };
    }

    if (year) {
      query.year = year;
    }

    const students = await User.find(query)
      .select('-passwordHash -passwordSalt')
      .populate({
        path: 'allocatedRoom',
        populate: { path: 'hostel', select: 'name code gender type' },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json(
      ApiResponse.success('Students retrieved successfully', {
        count: students.length,
        students,
      })
    );
  } catch (error) {
    next(error);
  }
};
