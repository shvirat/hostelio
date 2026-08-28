import crypto from 'crypto';
import User from '../models/User.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { hashPassword, comparePassword, generateToken } from '../utils/auth.js';
import { sendPasswordResetEmail } from '../services/emailService.js';

/**
 * @desc    Register a new student account (Public Registration -> Pending Admin Approval)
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
        .json(ApiResponse.error('Please provide full name, college email, password, and student ID', null));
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

    // Create user strictly with role 'student' and status 'pending' (server-enforced)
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
      status: 'pending',
      mustChangePassword: false,
    });

    return res.status(201).json(
      ApiResponse.success(
        'Registration submitted successfully. Your student account is awaiting verification by the college administration.',
        {
          status: 'pending',
          user: newUser.toSafeObject(),
        }
      )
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

    // Rejected account check
    if (user.status === 'rejected') {
      const reasonText = user.rejectionReason
        ? `Reason: ${user.rejectionReason}`
        : 'Your student application could not be verified by the institution.';
      return res
        .status(403)
        .json(
          ApiResponse.error(
            `Student Verification Rejected: ${reasonText} Please contact the college administration if you believe this was a mistake.`,
            null
          )
        );
    }

    // Suspended / Inactive account check
    if (user.status === 'suspended' || user.status === 'Suspended' || user.status === 'Inactive') {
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
        mustChangePassword: user.mustChangePassword || false,
        status: user.status,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request a password reset link/token
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json(ApiResponse.error('Please provide your registered college email address', null));
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    // Generic response regardless of whether user exists to prevent email enumeration
    const genericMsg = 'If an account with that email exists, password reset instructions have been sent.';

    if (!user) {
      return res.status(200).json(ApiResponse.success(genericMsg, null));
    }

    // Generate cryptographically random 32-byte token
    const rawToken = crypto.randomBytes(32).toString('hex');
    // Hash token with SHA-256 for database storage
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    // Set expiry to 20 minutes
    user.passwordResetTokenHash = hashedToken;
    user.passwordResetExpiresAt = new Date(Date.now() + 20 * 60 * 1000);
    await user.save();

    // Construct frontend reset password URL
    const clientBaseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientBaseUrl.replace(/\/$/, '')}/reset-password/${rawToken}`;

    // Send email using Nodemailer Gmail SMTP service
    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
        expiresInMinutes: 20,
      });
    } catch (emailErr) {
      console.error('[EMAIL SERVICE ERROR] Failed to deliver password reset email:', emailErr);
    }

    // Generic safe response: Never expose reset token or URL in API response
    return res.status(200).json(ApiResponse.success(genericMsg, null));
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password using valid reset token
 * @route   POST /api/auth/reset-password/:token
 * @access  Public
 */
export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!token) {
      return res.status(400).json(ApiResponse.error('Password reset token is required', null));
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json(ApiResponse.error('New password must be at least 6 characters in length', null));
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      passwordResetTokenHash: hashedToken,
      passwordResetExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return res
        .status(400)
        .json(
          ApiResponse.error(
            'Password reset link is invalid, has already been used, or has expired. Please request a new one.',
            null
          )
        );
    }

    // Hash new password using native PBKDF2
    const { hash, salt } = hashPassword(newPassword);
    user.passwordHash = hash;
    user.passwordSalt = salt;
    user.mustChangePassword = false;
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    await user.save();

    return res.status(200).json(
      ApiResponse.success('Password reset successfully. You can now log in with your new password.', {
        user: user.toSafeObject(),
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change password (for forced first-login change or profile update)
 * @route   POST /api/auth/change-password
 * @access  Private
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res
        .status(400)
        .json(ApiResponse.error('New password must be at least 6 characters in length', null));
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json(ApiResponse.error('User not found', null));
    }

    // If currentPassword provided, verify current password
    if (currentPassword) {
      const isMatch = comparePassword(currentPassword, user.passwordHash, user.passwordSalt);
      if (!isMatch) {
        return res.status(400).json(ApiResponse.error('Current password is incorrect', null));
      }
    }

    const { hash, salt } = hashPassword(newPassword);
    user.passwordHash = hash;
    user.passwordSalt = salt;
    user.mustChangePassword = false;
    await user.save();

    return res.status(200).json(
      ApiResponse.success('Password changed successfully', {
        user: user.toSafeObject(),
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-passwordHash -passwordSalt')
      .populate('assignedHostel', 'name code type location')
      .populate({
        path: 'allocatedRoom',
        populate: { path: 'hostel', select: 'name code gender type' },
      });

    if (!user) {
      return res.status(404).json(ApiResponse.error('User not found', null));
    }

    return res.status(200).json(
      ApiResponse.success('User profile retrieved successfully', {
        user: user.toSafeObject(),
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current user's permitted profile information
 * @route   PATCH /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, course } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json(ApiResponse.error('User not found', null));
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (course !== undefined) user.course = course.trim();

    // Sensitive eligibility fields (gender, academicYear, studentId) can only be changed by Admin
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
 * @desc    Get all students (Admin only — backwards compatibility)
 * @route   GET /api/auth/students
 * @access  Private (Admin)
 */
export const getStudents = async (req, res, next) => {
  try {
    const { search, course, year, gender, status } = req.query;

    const query = { role: 'student' };

    if (status && status !== 'all') {
      query.status = status;
    }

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
