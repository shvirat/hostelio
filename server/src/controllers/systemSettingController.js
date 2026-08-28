import SystemSetting from '../models/SystemSetting.js';
import { ApiResponse } from '../utils/ApiResponse.js';

/**
 * Get or initialize system settings helper
 */
const getOrCreateBookingSetting = async () => {
  let setting = await SystemSetting.findOne({ key: 'bookingSession' }).populate('updatedBy', 'name email role');
  if (!setting) {
    setting = await SystemSetting.create({
      key: 'bookingSession',
      bookingSessionOpen: false,
    });
  }
  return setting;
};

/**
 * @desc    Get current hostel booking session status
 * @route   GET /api/system/booking-session
 * @access  Public / Optional Protected
 */
export const getBookingSession = async (req, res, next) => {
  try {
    const setting = await getOrCreateBookingSetting();

    return res.status(200).json(
      ApiResponse.success('Booking session status retrieved', {
        bookingSessionOpen: !!setting.bookingSessionOpen,
        updatedAt: setting.updatedAt,
        updatedBy: setting.updatedBy || null,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Start global hostel booking session (Admin only)
 * @route   POST /api/system/booking-session/start
 * @access  Private (Admin)
 */
export const startBookingSession = async (req, res, next) => {
  try {
    let setting = await SystemSetting.findOne({ key: 'bookingSession' });
    if (!setting) {
      setting = new SystemSetting({ key: 'bookingSession' });
    }

    setting.bookingSessionOpen = true;
    setting.updatedBy = req.user._id;
    await setting.save();

    const populated = await SystemSetting.findById(setting._id).populate('updatedBy', 'name email role');

    return res.status(200).json(
      ApiResponse.success('Hostel room booking session has been started successfully. Students can now submit applications.', {
        bookingSessionOpen: true,
        updatedAt: populated.updatedAt,
        updatedBy: populated.updatedBy,
      })
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Stop global hostel booking session (Admin only)
 * @route   POST /api/system/booking-session/stop
 * @access  Private (Admin)
 */
export const stopBookingSession = async (req, res, next) => {
  try {
    let setting = await SystemSetting.findOne({ key: 'bookingSession' });
    if (!setting) {
      setting = new SystemSetting({ key: 'bookingSession' });
    }

    setting.bookingSessionOpen = false;
    setting.updatedBy = req.user._id;
    await setting.save();

    const populated = await SystemSetting.findById(setting._id).populate('updatedBy', 'name email role');

    return res.status(200).json(
      ApiResponse.success('Hostel room booking session has been stopped successfully. New room requests are now closed.', {
        bookingSessionOpen: false,
        updatedAt: populated.updatedAt,
        updatedBy: populated.updatedBy,
      })
    );
  } catch (error) {
    next(error);
  }
};
