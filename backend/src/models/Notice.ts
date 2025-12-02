import mongoose, { Document, Schema } from 'mongoose';

export interface INotice extends Document {
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  isPinned: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const noticeSchema = new Schema<INotice>(
  {
    title: {
      type: String,
      required: [true, 'Notice title is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Notice message is required'],
      trim: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    isPinned: {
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

// Index for faster queries
noticeSchema.index({ isPinned: -1, createdAt: -1 });

const Notice = mongoose.model<INotice>('Notice', noticeSchema);

export default Notice;
