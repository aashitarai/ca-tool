import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IClient extends Document {
  companyName: string;
  businessType: 'individual' | 'partnership' | 'llp' | 'private-limited' | 'public-limited';
  contactPerson: {
    name: string;
    designation: string;
    email: string;
    phone: string;
  };
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  registrations: {
    pan?: string;
    gstin?: string;
    tan?: string;
    cin?: string;
    udyam?: string;
  };
  groupId?: mongoose.Types.ObjectId;
  status: 'active' | 'inactive' | 'prospect';
  rating?: number;
  ratingHistory: Array<{
    rating: number;
    comment: string;
    ratedBy: mongoose.Types.ObjectId;
    taskId?: mongoose.Types.ObjectId;
    date: Date;
  }>;
  dsc: Array<{
    name: string;
    expiryDate: Date;
    status: 'active' | 'expired' | 'expiring-soon';
  }>;
  licenses: Array<{
    type: string;
    licenseNumber: string;
    issuedDate: Date;
    expiryDate: Date;
    authority: string;
    status: 'active' | 'expired' | 'expiring-soon';
  }>;
  portals: Array<{
    name: string;
    username: string;
    password: string;
    url?: string;
    notes?: string;
  }>;
  agreements: Array<{
    type: 'service' | 'retainer' | 'project';
    startDate: Date;
    endDate: Date;
    billingFrequency: 'monthly' | 'quarterly' | 'yearly' | 'project-based';
    amount: number;
    status: 'active' | 'expired' | 'renewed';
  }>;
  rateCard: Array<{
    serviceId: mongoose.Types.ObjectId;
    rate: number;
    billingType: 'hourly' | 'fixed' | 'monthly';
  }>;
  documents: Array<{
    name: string;
    category: string;
    url: string;
    uploadedBy: mongoose.Types.ObjectId;
    uploadedAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const ClientSchema = new Schema<IClient>(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      index: true,
    },
    businessType: {
      type: String,
      enum: ['individual', 'partnership', 'llp', 'private-limited', 'public-limited'],
      required: [true, 'Business type is required'],
    },
    contactPerson: {
      name: {
        type: String,
        required: [true, 'Contact person name is required'],
      },
      designation: String,
      email: {
        type: String,
        required: [true, 'Contact email is required'],
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
      },
      phone: {
        type: String,
        required: [true, 'Contact phone is required'],
      },
    },
    address: {
      line1: {
        type: String,
        required: [true, 'Address line 1 is required'],
      },
      line2: String,
      city: {
        type: String,
        required: [true, 'City is required'],
      },
      state: {
        type: String,
        required: [true, 'State is required'],
      },
      pincode: {
        type: String,
        required: [true, 'Pincode is required'],
      },
      country: {
        type: String,
        default: 'India',
      },
    },
    registrations: {
      pan: String,
      gstin: String,
      tan: String,
      cin: String,
      udyam: String,
    },
    groupId: {
      type: Schema.Types.ObjectId,
      ref: 'ClientGroup',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'prospect'],
      default: 'active',
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    ratingHistory: [
      {
        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
        },
        comment: String,
        ratedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        taskId: {
          type: Schema.Types.ObjectId,
          ref: 'Task',
        },
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    dsc: [
      {
        name: {
          type: String,
          required: true,
        },
        expiryDate: {
          type: Date,
          required: true,
        },
        status: {
          type: String,
          enum: ['active', 'expired', 'expiring-soon'],
          default: 'active',
        },
      },
    ],
    licenses: [
      {
        type: {
          type: String,
          required: true,
        },
        licenseNumber: {
          type: String,
          required: true,
        },
        issuedDate: {
          type: Date,
          required: true,
        },
        expiryDate: {
          type: Date,
          required: true,
        },
        authority: {
          type: String,
          required: true,
        },
        status: {
          type: String,
          enum: ['active', 'expired', 'expiring-soon'],
          default: 'active',
        },
      },
    ],
    portals: [
      {
        name: {
          type: String,
          required: true,
        },
        username: {
          type: String,
          required: true,
        },
        password: {
          type: String,
          required: true,
          select: false, // Don't return password by default
        },
        url: String,
        notes: String,
      },
    ],
    agreements: [
      {
        type: {
          type: String,
          enum: ['service', 'retainer', 'project'],
          required: true,
        },
        startDate: {
          type: Date,
          required: true,
        },
        endDate: {
          type: Date,
          required: true,
        },
        billingFrequency: {
          type: String,
          enum: ['monthly', 'quarterly', 'yearly', 'project-based'],
          required: true,
        },
        amount: {
          type: Number,
          required: true,
        },
        status: {
          type: String,
          enum: ['active', 'expired', 'renewed'],
          default: 'active',
        },
      },
    ],
    rateCard: [
      {
        serviceId: {
          type: Schema.Types.ObjectId,
          ref: 'Service',
          required: true,
        },
        rate: {
          type: Number,
          required: true,
        },
        billingType: {
          type: String,
          enum: ['hourly', 'fixed', 'monthly'],
          required: true,
        },
      },
    ],
    documents: [
      {
        name: {
          type: String,
          required: true,
        },
        category: {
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
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Encrypt portal passwords before saving
ClientSchema.pre('save', async function (next) {
  if (!this.isModified('portals')) {
    return next();
  }

  try {
    // Encrypt passwords for all portals
    for (const portal of this.portals) {
      if (portal.password && !portal.password.startsWith('$2')) {
        // Check if not already hashed
        const salt = await bcrypt.genSalt(10);
        portal.password = await bcrypt.hash(portal.password, salt);
      }
    }
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Indexes for better query performance
ClientSchema.index({ companyName: 1 });
ClientSchema.index({ status: 1 });
ClientSchema.index({ businessType: 1 });
ClientSchema.index({ 'registrations.pan': 1 });
ClientSchema.index({ 'registrations.gstin': 1 });
ClientSchema.index({ groupId: 1 });

const Client = mongoose.model<IClient>('Client', ClientSchema);

export default Client;
