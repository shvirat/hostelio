import mongoose from 'mongoose';

const hostelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hostel name is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Hostel code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    gender: {
      type: String,
      enum: ['male', 'female'],
      required: [true, 'Hostel gender is required'],
      default: 'male',
    },
    allowedYears: {
      type: [Number],
      default: [1, 2, 3, 4],
    },
    type: {
      type: String,
      enum: ['Boys', 'Girls', 'Co-ed'],
      default: 'Boys',
    },
    location: {
      type: String,
      trim: true,
      default: 'Main Campus, North Zone',
    },
    description: {
      type: String,
      trim: true,
    },
    totalRooms: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalCapacity: {
      type: Number,
      default: 0,
      min: 0,
    },
    occupiedBeds: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Active', 'Maintenance', 'Inactive'],
      default: 'Active',
    },
    amenities: {
      type: [String],
      default: ['High-speed Wi-Fi', '24/7 Power Backup', 'Study Hall', 'CCTV Security', 'Mess Facility'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for available beds
hostelSchema.virtual('availableBeds').get(function () {
  return Math.max(0, (this.totalCapacity || 0) - (this.occupiedBeds || 0));
});

const Hostel = mongoose.model('Hostel', hostelSchema);

export default Hostel;
