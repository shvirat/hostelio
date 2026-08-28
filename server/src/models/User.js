import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: true,
    },
    passwordSalt: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['student', 'warden', 'admin'],
      default: 'student',
    },
    gender: {
      type: String,
      enum: ['male', 'female'],
      default: 'male',
    },
    studentId: {
      type: String,
      trim: true,
      sparse: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    course: {
      type: String,
      trim: true,
      default: '',
    },
    academicYear: {
      type: Number,
      enum: [1, 2, 3, 4],
      default: 1,
    },
    year: {
      type: String,
      trim: true,
      default: '1st Year',
    },
    allocatedRoom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      default: null,
    },
    assignedHostel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hostel',
      default: null, // Populated for wardens
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended', 'Active', 'Suspended', 'Inactive'],
      default: 'approved', // Defaults to approved for existing seeded users, while registration explicitly sets 'pending'
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    passwordResetTokenHash: {
      type: String,
      default: null,
    },
    passwordResetExpiresAt: {
      type: Date,
      default: null,
    },
    approvedAt: {
      type: Date,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    rejectedAt: {
      type: Date,
    },
    rejectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    suspendedAt: {
      type: Date,
    },
    suspendedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Method to return safe public user object (strip password and sensitive fields)
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.passwordSalt;
  delete obj.passwordResetTokenHash;
  delete obj.passwordResetExpiresAt;
  return obj;
};

const User = mongoose.model('User', userSchema);

export default User;
