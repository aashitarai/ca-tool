import mongoose, { Schema, Document } from 'mongoose';

export interface IClientGroup extends Document {
  groupName: string;
  groupId: string;
  clients: mongoose.Types.ObjectId[];
  primaryContact: {
    name: string;
    email: string;
    phone: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ClientGroupSchema = new Schema<IClientGroup>(
  {
    groupName: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
    },
    groupId: {
      type: String,
      required: [true, 'Group ID is required'],
      unique: true,
      trim: true,
    },
    clients: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Client',
      },
    ],
    primaryContact: {
      name: {
        type: String,
        required: [true, 'Primary contact name is required'],
      },
      email: {
        type: String,
        required: [true, 'Primary contact email is required'],
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
      },
      phone: {
        type: String,
        required: [true, 'Primary contact phone is required'],
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
ClientGroupSchema.index({ groupId: 1 });
ClientGroupSchema.index({ groupName: 1 });

const ClientGroup = mongoose.model<IClientGroup>('ClientGroup', ClientGroupSchema);

export default ClientGroup;
