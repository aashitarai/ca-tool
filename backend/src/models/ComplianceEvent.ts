import mongoose, { Schema, Document } from 'mongoose';

export interface IComplianceEvent extends Document {
  title: string;
  description: string;
  type: 'gst' | 'income-tax' | 'tds' | 'audit' | 'roc' | 'other';
  dueDate: Date;
  reminderDays: number;
  status: 'pending' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high';
  applicableTo: 'all' | 'specific';
  clients: mongoose.Types.ObjectId[];
  completedBy?: mongoose.Types.ObjectId;
  completedAt?: Date;
  notes?: string;
  attachments: {
    name: string;
    url: string;
    uploadedAt: Date;
  }[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ComplianceEventSchema = new Schema<IComplianceEvent>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['gst', 'income-tax', 'tds', 'audit', 'roc', 'other'],
      required: [true, 'Type is required'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
      index: true,
    },
    reminderDays: {
      type: Number,
      default: 7,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'overdue'],
      default: 'pending',
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    applicableTo: {
      type: String,
      enum: ['all', 'specific'],
      default: 'all',
    },
    clients: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Client',
      },
    ],
    completedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    completedAt: Date,
    notes: {
      type: String,
      trim: true,
    },
    attachments: [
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

// Update status to overdue if past due date
ComplianceEventSchema.pre('save', function (next) {
  if (this.status === 'pending' && this.dueDate < new Date()) {
    this.status = 'overdue';
  }
  next();
});

// Indexes for better query performance
ComplianceEventSchema.index({ dueDate: 1, status: 1 });
ComplianceEventSchema.index({ type: 1 });
ComplianceEventSchema.index({ createdBy: 1 });

const ComplianceEvent = mongoose.model<IComplianceEvent>('ComplianceEvent', ComplianceEventSchema);

export default ComplianceEvent;
