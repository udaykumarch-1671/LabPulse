import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Department name is required'],
      unique: true,
      trim: true,
    },
    shortLabel: {
      type: String,
      required: [true, 'Short label is required'],
      trim: true,
    },
    defaultRoom: {
      type: String,
      required: [true, 'Default room number is required'],
      trim: true,
    },
    subjects: {
      type: [String],
      default: [],
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Department', departmentSchema);
