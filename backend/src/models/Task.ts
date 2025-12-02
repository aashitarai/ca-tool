import mongoose, { Schema, Document } from 'mongoose';

export interface ITask extends Document {
  taskId: string;
  title: string;
  description: string;
  clientId: mongoose.Types.ObjectId;
  serviceId?: mongoose.Types.ObjectId;
  assignedTo: mongoose.Types.ObjectId[];
  createdBy: mongoose.Types.ObjectId;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in-progress' | 'sent-for-review' | 'request-changes' | 'on-hold' | 'completed' | 'cancelled' | 'overdue';
  dueDate: Date;
  startDate?: Date;
  completedDate?: Date;
  estimatedHours?: number;
  actualHours?: number;
  subtasks: Array<{
    title: string;
    description?: string;
    completed: boolean;
    completedBy?: mongoose.Types.ObjectId;
    completedAt?: Date;
  }>;
  checklist: Array<{
    item: string;
    completed: boolean;
    completedBy?: mongoose.Types.ObjectId;
  }>;
  documents: Array<{
    name: string;
    url: string;
    uploadedBy: mongoose.Types.ObjectId;
    uploadedAt: Date;
    category?: string;
  }>;
  comments: Array<{
    text: string;
    userId: mongoose.Types.ObjectId;
    createdAt: Date;
    attachments?: string[];
  }>;
  statusHistory: Array<{
    status: string;
    changedBy: mongoose.Types.ObjectId;
    changedAt: Date;
    comment?: string;
  }>;
  feedback?: {
    rating: number;
    comment: string;
    givenBy: mongoose.Types.ObjectId;
    givenAt: Date;
  };
  linkedInvoiceId?: mongoose.Types.ObjectId;
  isRecurring: boolean;
  recurringPattern?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    interval: number;
    startDate: Date;
    endDate?: Date;
    nextOccurrence?: Date;
  };
  parentTaskId?: mongoose.Types.ObjectId;
  tags: string[];
  agingDays?: number;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    taskId: {
      type: String,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    clientId: {
      type: Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Client is required'],
      index: true,
    },
    serviceId: {
      type: Schema.Types.ObjectId,
      ref: 'Service',
    },
    assignedTo: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'sent-for-review', 'request-changes', 'on-hold', 'completed', 'cancelled', 'overdue'],
      default: 'pending',
      index: true,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
      index: true,
    },
    startDate: Date,
    completedDate: Date,
    estimatedHours: Number,
    actualHours: Number,
    subtasks: [
      {
        title: {
          type: String,
          required: true,
        },
        description: String,
        completed: {
          type: Boolean,
          default: false,
        },
        completedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
        },
        completedAt: Date,
      },
    ],
    checklist: [
      {
        item: {
          type: String,
          required: true,
        },
        completed: {
          type: Boolean,
          default: false,
        },
        completedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
        },
      },
    ],
    documents: [
      {
        name: {
          type: String,
          required: true,
        },
        url: {
          type: String,
          required: true,
        },
        uploadedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
        category: String,
      },
    ],
    comments: [
      {
        text: {
          type: String,
          required: true,
        },
        userId: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
        attachments: [String],
      },
    ],
    statusHistory: [
      {
        status: {
          type: String,
          required: true,
        },
        changedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        changedAt: {
          type: Date,
          default: Date.now,
        },
        comment: String,
      },
    ],
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      comment: String,
      givenBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
      givenAt: Date,
    },
    linkedInvoiceId: {
      type: Schema.Types.ObjectId,
      ref: 'Invoice',
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringPattern: {
      frequency: {
        type: String,
        enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
      },
      interval: Number,
      startDate: Date,
      endDate: Date,
      nextOccurrence: Date,
    },
    parentTaskId: {
      type: Schema.Types.ObjectId,
      ref: 'Task',
    },
    tags: [String],
  },
  {
    timestamps: true,
  }
);

// Auto-generate taskId before saving
TaskSchema.pre('save', async function (next) {
  if (!this.taskId) {
    try {
      // Get the count of existing tasks to generate next ID
      const count = await mongoose.model('Task').countDocuments();
      this.taskId = `TSK${String(count + 1).padStart(5, '0')}`;
    } catch (error) {
      return next(error as Error);
    }
  }
  next();
});

// Virtual field for aging days
TaskSchema.virtual('agingDays').get(function () {
  const today = new Date();
  const created = new Date(this.createdAt);
  const diffTime = Math.abs(today.getTime() - created.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Auto-update status to overdue if past due date
TaskSchema.pre('save', function (next) {
  if (
    this.dueDate &&
    new Date(this.dueDate) < new Date() &&
    this.status !== 'completed' &&
    this.status !== 'cancelled'
  ) {
    this.status = 'overdue';
  }
  next();
});

// Add status to history when status changes
TaskSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      changedBy: this.createdBy, // In real implementation, get from request context
      changedAt: new Date(),
    } as any);
  }
  next();
});

// Indexes for better query performance
TaskSchema.index({ clientId: 1, status: 1 });
TaskSchema.index({ assignedTo: 1, status: 1 });
TaskSchema.index({ dueDate: 1, status: 1 });
TaskSchema.index({ createdAt: -1 });
TaskSchema.index({ priority: 1, status: 1 });
TaskSchema.index({ tags: 1 });

// Ensure virtuals are included in JSON
TaskSchema.set('toJSON', { virtuals: true });
TaskSchema.set('toObject', { virtuals: true });

const Task = mongoose.model<ITask>('Task', TaskSchema);

export default Task;
