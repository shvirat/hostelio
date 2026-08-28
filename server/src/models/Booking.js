import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
    },
    hostel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hostel',
      required: [true, 'Hostel reference is required'],
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Room reference is required'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Allocated', 'Rejected', 'Cancelled'],
      default: 'Pending',
    },
    payment: {
      method: {
        type: String,
        enum: ['UPI', 'Bank Transfer', 'Cash', 'Other'],
        default: 'UPI',
      },
      transactionId: {
        type: String,
        trim: true,
        default: '',
      },
      amount: {
        type: Number,
        min: 0,
        default: 0,
      },
      paidAt: {
        type: Date,
        default: Date.now,
      },
      status: {
        type: String,
        enum: ['Submitted', 'Verified', 'Rejected'],
        default: 'Submitted',
      },
      verifiedAt: {
        type: Date,
        default: null,
      },
      verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
      rejectionReason: {
        type: String,
        trim: true,
        default: '',
      },
    },
    requestedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    allocatedAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast student queries & preventing duplicate pending requests
bookingSchema.index({ student: 1, status: 1 });
bookingSchema.index({ room: 1, status: 1 });
bookingSchema.index({ 'payment.status': 1 });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
