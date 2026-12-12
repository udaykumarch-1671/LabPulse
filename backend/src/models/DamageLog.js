import mongoose from 'mongoose';

const damageLogSchema = new mongoose.Schema(
  {
    equipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Equipment',
      required: true,
    },
    equipmentName: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },
    damagedComponent: {
      type: String,
      required: [true, 'Damaged component or subsystem is required'],
      trim: true,
    },
    severity: {
      type: String,
      enum: ['Minor', 'Moderate', 'Critical'],
      required: true,
      default: 'Moderate',
    },
    description: {
      type: String,
      required: [true, 'Damage description is required'],
      trim: true,
    },
    actionStatus: {
      type: String,
      enum: ['Reported', 'Under Repair', 'Resolved'],
      default: 'Reported',
    },
    reportedBy: {
      type: String,
      required: true,
      trim: true,
    },
    reportedByRole: {
      type: String,
      enum: ['Student', 'Instructor'],
      required: true,
    },
    resolvedBy: {
      type: String,
      default: '',
      trim: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model('DamageLog', damageLogSchema);
