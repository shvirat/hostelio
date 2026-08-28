import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    hostel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hostel',
      required: [true, 'Hostel reference is required'],
    },
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      trim: true,
      uppercase: true,
    },
    floor: {
      type: Number,
      required: [true, 'Floor number is required'],
      min: [0, 'Floor cannot be negative'],
    },
    roomType: {
      type: String,
      enum: ['Single', 'Double', 'Triple', 'Four-Bed'],
      default: 'Double',
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [8, 'Capacity cannot exceed 8'],
    },
    occupied: {
      type: Number,
      default: 0,
      min: [0, 'Occupied beds cannot be negative'],
    },
    facilities: {
      type: [String],
      default: ['Wi-Fi', 'Study Table', 'Cupboard', 'Attached Balcony'],
    },
    status: {
      type: String,
      enum: ['Available', 'Full', 'Maintenance', 'Inactive'],
      default: 'Available',
    },
    pricePerSemester: {
      type: Number,
      default: 25000,
      min: [0, 'Price cannot be negative'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual property for available beds
roomSchema.virtual('availableBeds').get(function () {
  return Math.max(0, this.capacity - (this.occupied || 0));
});

// Ensure roomNumber is unique within the same hostel
roomSchema.index({ hostel: 1, roomNumber: 1 }, { unique: true });

const Room = mongoose.model('Room', roomSchema);

export default Room;
