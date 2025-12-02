import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { IUser } from '../types';

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    role: {
      type: String,
      enum: ['admin', 'partner', 'manager', 'senior', 'junior', 'intern'],
      default: 'junior',
      required: true,
    },
    permissions: {
      type: [String],
      default: [],
    },
    profileImage: {
      type: String,
      default: '',
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    joiningDate: {
      type: Date,
      required: [true, 'Joining date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'on-leave'],
      default: 'active',
    },
    location: {
      type: {
        type: String,
        enum: ['office', 'remote', 'client-site'],
        default: 'office',
      },
      address: {
        type: String,
        default: '',
      },
    },
    attendance: [
      {
        date: {
          type: Date,
          required: true,
        },
        sessions: [
          {
            punchIn: {
              type: Date,
              required: true,
            },
            punchOut: Date,
            geoLocation: {
              lat: Number,
              lng: Number,
            },
          },
        ],
        totalWorkedMinutes: {
          type: Number,
          default: 0,
        },
        status: {
          type: String,
          enum: ['present', 'absent', 'half-day', 'on-leave'],
          default: 'absent',
        },
      },
    ],
    leaves: [
      {
        type: {
          type: String,
          enum: ['casual', 'earned', 'sick', 'bereavement', 'publicHolidays', 'optionalHolidays'],
          required: true,
        },
        from: {
          type: Date,
          required: true,
        },
        to: {
          type: Date,
          required: true,
        },
        days: {
          type: Number,
          required: true,
        },
        status: {
          type: String,
          enum: ['pending', 'approved', 'rejected'],
          default: 'pending',
        },
        reason: {
          type: String,
          required: true,
        },
        appliedAt: {
          type: Date,
          default: Date.now,
        },
        reviewedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
        },
        reviewedAt: Date,
      },
    ],
    leaveBalance: {
      casual: {
        used: { type: Number, default: 0 },
        total: { type: Number, default: 8 },
      },
      earned: {
        used: { type: Number, default: 0 },
        total: { type: Number, default: 8.75 },
      },
      sick: {
        used: { type: Number, default: 0 },
        total: { type: Number, default: 12 },
      },
      bereavement: {
        used: { type: Number, default: 0 },
        total: { type: Number, default: 3 },
      },
      publicHolidays: {
        used: { type: Number, default: 0 },
        total: { type: Number, default: 6 },
      },
      optionalHolidays: {
        used: { type: Number, default: 0 },
        total: { type: Number, default: 4 },
      },
    },
    reimbursements: [
      {
        amount: {
          type: Number,
          required: true,
        },
        reason: {
          type: String,
          required: true,
        },
        date: {
          type: Date,
          required: true,
        },
        paidBy: {
          type: String,
          enum: ['employee', 'client', 'auditor'],
          required: true,
        },
        status: {
          type: String,
          enum: ['pending', 'approved', 'rejected'],
          default: 'pending',
        },
        approvedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
        },
        approvedAt: Date,
        receiptUrl: String,
      },
    ],
    personalTodos: [
      {
        title: {
          type: String,
          required: true,
        },
        priority: {
          type: String,
          enum: ['low', 'medium', 'high'],
          default: 'medium',
        },
        completed: {
          type: Boolean,
          default: false,
        },
        dueDate: Date,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    ratings: [
      {
        taskId: {
          type: Schema.Types.ObjectId,
          ref: 'Task',
          required: true,
        },
        rating: {
          type: Number,
          min: 1,
          max: 5,
          required: true,
        },
        feedback: String,
        ratedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    onboardingDocuments: [
      {
        name: {
          type: String,
          required: true,
        },
        url: {
          type: String,
          required: true,
        },
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    salary: Number,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual field for full name
UserSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    return false;
  }
};

// Generate password reset token
UserSchema.methods.generateResetPasswordToken = function (): string {
  const crypto = require('crypto');

  // Generate token
  const resetToken = crypto.randomBytes(32).toString('hex');

  // Hash token and set to resetPasswordToken field
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Set expire time (10 minutes)
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

// Indexes for better query performance
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ status: 1 });
UserSchema.index({ department: 1 });

const User = mongoose.model<IUser>('User', UserSchema);

export default User;
