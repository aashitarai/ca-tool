import mongoose, { Schema, Document } from 'mongoose';

export interface IHoliday extends Document {
  name: string;
  date: Date;
  type: 'public' | 'company' | 'restricted';
  description?: string;
  isRecurring: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const HolidaySchema = new Schema<IHoliday>(
  {
    name: {
      type: String,
      required: [true, 'Holiday name is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Holiday date is required'],
      index: true,
    },
    type: {
      type: String,
      enum: ['public', 'company', 'restricted'],
      default: 'public',
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for better query performance
HolidaySchema.index({ date: 1, type: 1 });

const Holiday = mongoose.model<IHoliday>('Holiday', HolidaySchema);

export default Holiday;
