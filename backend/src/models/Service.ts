import mongoose, { Schema, Document } from 'mongoose';

export interface IService extends Document {
  name: string;
  category: string;
  description?: string;
  defaultRate: number;
  billingType: 'hourly' | 'fixed' | 'monthly';
  recurrence: {
    isRecurring: boolean;
    frequency?: 'monthly' | 'quarterly' | 'yearly';
    dueDate?: number;
    autoCreate?: boolean;
  };
  sop: Array<{
    step: number;
    title: string;
    description: string;
    documents: string[];
  }>;
  checklist: Array<{
    item: string;
    required: boolean;
  }>;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Service category is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    defaultRate: {
      type: Number,
      required: [true, 'Default rate is required'],
      min: [0, 'Rate cannot be negative'],
    },
    billingType: {
      type: String,
      enum: ['hourly', 'fixed', 'monthly'],
      required: [true, 'Billing type is required'],
    },
    recurrence: {
      isRecurring: {
        type: Boolean,
        default: false,
      },
      frequency: {
        type: String,
        enum: ['monthly', 'quarterly', 'yearly'],
      },
      dueDate: {
        type: Number,
        min: 1,
        max: 31,
      },
      autoCreate: {
        type: Boolean,
        default: false,
      },
    },
    sop: [
      {
        step: {
          type: Number,
          required: true,
        },
        title: {
          type: String,
          required: true,
        },
        description: {
          type: String,
          required: true,
        },
        documents: [String],
      },
    ],
    checklist: [
      {
        item: {
          type: String,
          required: true,
        },
        required: {
          type: Boolean,
          default: false,
        },
      },
    ],
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
ServiceSchema.index({ name: 1 });
ServiceSchema.index({ category: 1 });
ServiceSchema.index({ status: 1 });

const Service = mongoose.model<IService>('Service', ServiceSchema);

export default Service;
