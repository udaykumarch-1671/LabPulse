import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    usnOrFacultyId: {
      type: String,
      required: [true, 'USN / Faculty ID is required'],
      trim: true,
    },
    role: {
      type: String,
      enum: ['Student', 'Instructor'],
      default: 'Student',
      required: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    fullName: this.fullName,
    usnOrFacultyId: this.usnOrFacultyId,
    role: this.role,
    email: this.email,
    createdAt: this.createdAt,
  };
};

export default mongoose.model('User', userSchema);
