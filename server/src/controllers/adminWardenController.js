import User from '../models/User.js';
import Hostel from '../models/Hostel.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { hashPassword, generateAdminTemporaryPassword } from '../utils/auth.js';

/**
 * @desc    Get all wardens with assigned hostel info (Admin only)
 * @route   GET /api/admin/wardens
 * @access  Private (Admin)
 */
export const getWardens = async (req, res, next) => {
  try {
    const wardens = await User.find({ role: 'warden' })
      .select('-passwordHash -passwordSalt')
      .populate('assignedHostel', 'name code type location totalRooms totalCapacity occupiedBeds status')
      .sort({ createdAt: -1 });

    return res.status(200).json(
      ApiResponse.success('Wardens retrieved successfully', {
        count: wardens.length,
        wardens,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new warden and assign to a hostel (Admin only)
 * @route   POST /api/admin/wardens
 * @access  Private (Admin)
 */
export const createWarden = async (req, res, next) => {
  try {
    const { name, email, password, phone, assignedHostel } = req.body;

    if (!name || !email) {
      return res
        .status(400)
        .json(ApiResponse.error('Name and email are required', null));
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json(ApiResponse.error('A user account with this email address already exists', null));
    }

    if (assignedHostel) {
      const hostelExists = await Hostel.findById(assignedHostel);
      if (!hostelExists) {
        return res
          .status(404)
          .json(ApiResponse.error('Referenced hostel block does not exist', null));
      }
    }

    // Auto-generate 8-character temporary password (first 3 letters of name + 5 random digits) if not provided
    const tempPassword =
      password && password.trim().length >= 6
        ? password.trim()
        : generateAdminTemporaryPassword(name);

    // Cryptographically hash password using native PBKDF2/SHA-512
    const { hash, salt } = hashPassword(tempPassword);

    const warden = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hash,
      passwordSalt: salt,
      role: 'warden',
      phone: phone ? phone.trim() : '',
      assignedHostel: assignedHostel || null,
      status: 'approved',
      mustChangePassword: true,
      approvedAt: new Date(),
      approvedBy: req.user._id,
    });

    const populated = await User.findById(warden._id)
      .select('-passwordHash -passwordSalt')
      .populate('assignedHostel', 'name code type location');

    return res.status(201).json(
      ApiResponse.success('Warden account provisioned successfully with secure temporary credentials', {
        warden: populated,
        temporaryPassword: tempPassword,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update warden details (Admin only)
 * @route   PATCH /api/admin/wardens/:id
 * @access  Private (Admin)
 */
export const updateWarden = async (req, res, next) => {
  try {
    const warden = await User.findOne({ _id: req.params.id, role: 'warden' });

    if (!warden) {
      return res.status(404).json(ApiResponse.error('Warden not found', null));
    }

    const { name, phone, assignedHostel, status, password } = req.body;

    if (name) warden.name = name.trim();
    if (phone !== undefined) warden.phone = phone.trim();
    if (status) {
      warden.status = status === 'Active' || status === 'approved' ? 'approved' : 'suspended';
    }
    if (assignedHostel !== undefined) {
      warden.assignedHostel = assignedHostel || null;
    }

    if (password && password.length >= 6) {
      const { hash, salt } = hashPassword(password);
      warden.passwordHash = hash;
      warden.passwordSalt = salt;
    }

    await warden.save();

    const populated = await User.findById(warden._id)
      .select('-passwordHash -passwordSalt')
      .populate('assignedHostel', 'name code type location');

    return res.status(200).json(
      ApiResponse.success('Warden account updated successfully', {
        warden: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reassign a warden to a different hostel (Admin only)
 * @route   PATCH /api/admin/wardens/:id/assignment
 * @access  Private (Admin)
 */
export const updateWardenAssignment = async (req, res, next) => {
  try {
    const { assignedHostel } = req.body;
    const warden = await User.findOne({ _id: req.params.id, role: 'warden' });

    if (!warden) {
      return res.status(404).json(ApiResponse.error('Warden not found', null));
    }

    if (assignedHostel) {
      const hostel = await Hostel.findById(assignedHostel);
      if (!hostel) {
        return res.status(404).json(ApiResponse.error('Hostel not found', null));
      }
      warden.assignedHostel = hostel._id;
    } else {
      warden.assignedHostel = null;
    }

    await warden.save();

    const populated = await User.findById(warden._id)
      .select('-passwordHash -passwordSalt')
      .populate('assignedHostel', 'name code type location');

    return res.status(200).json(
      ApiResponse.success('Hostel assignment updated successfully', {
        warden: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Deactivate a warden account (Admin only)
 * @route   PATCH /api/admin/wardens/:id/deactivate
 * @access  Private (Admin)
 */
export const deactivateWarden = async (req, res, next) => {
  try {
    const warden = await User.findOne({ _id: req.params.id, role: 'warden' });

    if (!warden) {
      return res.status(404).json(ApiResponse.error('Warden not found', null));
    }

    warden.status = 'suspended';
    await warden.save();

    const populated = await User.findById(warden._id)
      .select('-passwordHash -passwordSalt')
      .populate('assignedHostel', 'name code type location');

    return res.status(200).json(
      ApiResponse.success('Warden account deactivated successfully', {
        warden: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Activate a warden account (Admin only)
 * @route   PATCH /api/admin/wardens/:id/activate
 * @access  Private (Admin)
 */
export const activateWarden = async (req, res, next) => {
  try {
    const warden = await User.findOne({ _id: req.params.id, role: 'warden' });

    if (!warden) {
      return res.status(404).json(ApiResponse.error('Warden not found', null));
    }

    warden.status = 'approved';
    await warden.save();

    const populated = await User.findById(warden._id)
      .select('-passwordHash -passwordSalt')
      .populate('assignedHostel', 'name code type location');

    return res.status(200).json(
      ApiResponse.success('Warden account activated successfully', {
        warden: populated,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete warden permanently (Admin only)
 * @route   DELETE /api/admin/wardens/:id
 * @access  Private (Admin)
 */
export const deleteWarden = async (req, res, next) => {
  try {
    const warden = await User.findOne({ _id: req.params.id, role: 'warden' });

    if (!warden) {
      return res.status(404).json(ApiResponse.error('Warden not found', null));
    }

    await warden.deleteOne();

    return res.status(200).json(
      ApiResponse.success('Warden account deleted successfully', null)
    );
  } catch (error) {
    next(error);
  }
};
