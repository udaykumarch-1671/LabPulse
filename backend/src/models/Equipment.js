import mongoose from 'mongoose';

const damageReportSchema = new mongoose.Schema(
  {
    damagedComponent: { type: String, default: '', trim: true },
    severity: {
      type: String,
      enum: ['None', 'Minor', 'Moderate', 'Critical'],
      default: 'None',
    },
    notes: { type: String, default: '', trim: true },
    reportedBy: { type: String, default: '', trim: true },
    reportedAt: { type: Date, default: null },
  },
  { _id: false }
);

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name is required'],
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department / Lab is required'],
      trim: true,
    },
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      trim: true,
    },
    labRoom: {
      type: String,
      required: [true, 'Lab Room / Block is required'],
      trim: true,
    },
    relatedSubject: {
      type: String,
      required: [true, 'Related subject is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Lab Bench', 'Hardware Kit', 'Testing Instrument'],
      required: [true, 'Category is required'],
    },
    specs: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Available', 'Maintenance', 'Damaged'],
      default: 'Available',
    },
    damageReport: {
      type: damageReportSchema,
      default: () => ({}),
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Equipment', equipmentSchema);
