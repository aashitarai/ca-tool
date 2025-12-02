# Database Schema Documentation

This document provides complete schema definitions for all MongoDB collections in the V.S Sane & Co Practice Management System.

## Table of Contents

1. [Database Overview](#database-overview)
2. [User Collection](#user-collection)
3. [Client Collection](#client-collection)
4. [Task Collection](#task-collection)
5. [Notice Collection](#notice-collection)
6. [ComplianceEvent Collection](#complianceevent-collection)
7. [Holiday Collection](#holiday-collection)
8. [ClientGroup Collection](#clientgroup-collection)
9. [Service Collection](#service-collection)
10. [Relationships](#relationships)
11. [Indexes](#indexes)

## Database Overview

**Database Name**: `vssane`

**Collections**: 8 main collections

**ODM**: Mongoose (MongoDB Object Document Mapper)

**Connection**: MongoDB Atlas (cloud) or Local MongoDB

## User Collection

**Collection Name**: `users`

**Model File**: `backend/src/models/User.ts`

### Schema Definition

```typescript
{
  // Basic Information
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    select: false  // Not returned in queries by default
  },
  phone: {
    type: String,
    required: true
  },

  // Professional Information
  role: {
    type: String,
    enum: ['junior', 'senior', 'manager', 'partner', 'admin', 'intern'],
    default: 'junior'
  },
  designation: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  joiningDate: {
    type: Date,
    default: Date.now
  },

  // Profile
  profileImage: {
    type: String  // Cloudinary URL
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'on-leave'],
    default: 'active'
  },

  // Leave Balance
  leaveBalance: {
    casual: {
      used: { type: Number, default: 0 },
      total: { type: Number, default: 12 }
    },
    earned: {
      used: { type: Number, default: 0 },
      total: { type: Number, default: 8.75 }
    },
    sick: {
      used: { type: Number, default: 0 },
      total: { type: Number, default: 12 }
    },
    bereavement: {
      used: { type: Number, default: 0 },
      total: { type: Number, default: 3 }
    },
    publicHolidays: {
      used: { type: Number, default: 0 },
      total: { type: Number, default: 6 }
    },
    optionalHolidays: {
      used: { type: Number, default: 0 },
      total: { type: Number, default: 4 }
    }
  },

  // Leave Applications
  leaves: [{
    type: {
      type: String,
      enum: ['casual', 'earned', 'sick', 'bereavement',
             'publicHolidays', 'optionalHolidays']
    },
    startDate: Date,
    endDate: Date,
    days: Number,
    reason: String,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    respondedAt: Date,
    respondedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  }],

  // Attendance Reference (virtual populate)
  attendance: [{
    type: Schema.Types.ObjectId,
    ref: 'Attendance'
  }],

  // Timestamps
  createdAt: Date,  // auto
  updatedAt: Date   // auto
}
```

### Virtual Fields

```typescript
fullName: String  // firstName + lastName
```

### Methods

```typescript
comparePassword(candidatePassword: string): Promise<boolean>
// Compares hashed password with candidate password
```

### Hooks

```typescript
pre('save')  // Hashes password before saving if modified
```

### Indexes

- `email`: unique index
- `role`: standard index
- `status`: standard index

### Example Document

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@vssane.in",
  "phone": "9876543210",
  "role": "senior",
  "designation": "Senior Accountant",
  "department": "Audit",
  "joiningDate": "2024-01-15T00:00:00.000Z",
  "profileImage": "https://res.cloudinary.com/...",
  "status": "active",
  "leaveBalance": {
    "casual": { "used": 2, "total": 12 },
    "earned": { "used": 0, "total": 8.75 },
    "sick": { "used": 1, "total": 12 },
    "bereavement": { "used": 0, "total": 3 },
    "publicHolidays": { "used": 0, "total": 6 },
    "optionalHolidays": { "used": 0, "total": 4 }
  },
  "leaves": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "type": "casual",
      "startDate": "2024-12-24T00:00:00.000Z",
      "endDate": "2024-12-25T00:00:00.000Z",
      "days": 2,
      "reason": "Family function",
      "status": "approved",
      "appliedAt": "2024-12-01T10:30:00.000Z",
      "respondedAt": "2024-12-02T09:15:00.000Z",
      "respondedBy": "507f1f77bcf86cd799439013"
    }
  ],
  "createdAt": "2024-01-10T00:00:00.000Z",
  "updatedAt": "2024-12-01T00:00:00.000Z"
}
```

## Client Collection

**Collection Name**: `clients`

**Model File**: `backend/src/models/Client.ts`

### Schema Definition

```typescript
{
  // Company Information
  companyName: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  businessType: {
    type: String,
    enum: [
      'proprietorship',
      'partnership',
      'llp',
      'pvt-ltd',
      'public-ltd',
      'trust',
      'ngo',
      'society',
      'huf',
      'others'
    ],
    required: true
  },

  // Contact Information
  contactPerson: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    designation: String
  },

  // Address
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    country: { type: String, default: 'India' }
  },

  // Registrations
  registrations: {
    pan: String,
    gstin: String,
    tan: String,
    cin: String
  },

  // Group Information
  groupId: {
    groupName: String,
    groupId: String
  },

  // DSC (Digital Signature Certificates)
  dsc: [{
    name: { type: String, required: true },
    issueDate: Date,
    expiryDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['active', 'expired', 'revoked'],
      default: 'active'
    }
  }],

  // Licenses
  licenses: [{
    type: { type: String, required: true },
    number: { type: String, required: true },
    issueDate: Date,
    expiryDate: Date,
    authority: String,
    status: {
      type: String,
      enum: ['active', 'expired', 'under-renewal'],
      default: 'active'
    }
  }],

  // Portal Credentials
  portals: [{
    name: { type: String, required: true },
    username: String,
    password: String,  // Hashed
    url: String,
    lastAccessed: Date
  }],

  // Documents
  documents: [{
    name: { type: String, required: true },
    url: { type: String, required: true },  // Cloudinary URL
    category: {
      type: String,
      enum: [
        'registration',
        'tax',
        'legal',
        'compliance',
        'financial',
        'agreement',
        'others'
      ],
      default: 'others'
    },
    direction: {
      type: String,
      enum: ['doc-in', 'doc-out'],
      default: 'doc-in'
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['checked-in', 'checked-out'],
      default: 'checked-in'
    },
    checkedOutBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    checkedOutAt: Date
  }],

  // Client Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'closed'],
    default: 'active'
  },

  // Timestamps
  createdAt: Date,
  updatedAt: Date
}
```

### Hooks

```typescript
pre('save')  // Hashes portal passwords before saving
```

### Indexes

- `companyName`: unique index
- `status`: standard index
- `registrations.pan`: standard index
- `registrations.gstin`: standard index

## Task Collection

**Collection Name**: `tasks`

**Model File**: `backend/src/models/Task.ts`

### Schema Definition

```typescript
{
  taskId: {
    type: String,
    unique: true,
    // Auto-generated: TK-YYYYMMDD-XXXX
  },
  title: {
    type: String,
    required: true
  },
  description: String,

  // Relations
  client: {
    type: Schema.Types.ObjectId,
    ref: 'Client'
  },
  assignedTo: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  assignedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },

  // Task Details
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['todo', 'in-progress', 'review', 'completed', 'cancelled'],
    default: 'todo'
  },

  // Dates
  dueDate: Date,
  startDate: Date,
  completedDate: Date,

  // Categorization
  category: {
    type: String,
    enum: [
      'compliance',
      'gst',
      'income-tax',
      'tds',
      'audit',
      'accounting',
      'consultation',
      'others'
    ]
  },

  // Attachments
  attachments: [{
    name: String,
    url: String,
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Comments
  comments: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],

  // Time Tracking
  timeTracking: {
    estimatedHours: Number,
    actualHours: Number
  },

  // Recurring Tasks
  recurring: {
    isRecurring: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly']
    },
    nextDueDate: Date
  },

  // Timestamps
  createdAt: Date,
  updatedAt: Date
}
```

### Methods

```typescript
generateTaskId(): String
// Generates unique task ID: TK-20241201-0001
```

### Indexes

- `taskId`: unique index
- `status`: standard index
- `assignedTo`: standard index
- `dueDate`: standard index

## Notice Collection

**Collection Name**: `notices`

**Model File**: `backend/src/models/Notice.ts`

### Schema Definition

```typescript
{
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: [
      'general',
      'urgent',
      'policy',
      'event',
      'holiday',
      'meeting'
    ],
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  publishedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  publishedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: Date,
  attachments: [{
    name: String,
    url: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: Date,
  updatedAt: Date
}
```

## ComplianceEvent Collection

**Collection Name**: `complianceevents`

**Model File**: `backend/src/models/ComplianceEvent.ts`

### Schema Definition

```typescript
{
  title: {
    type: String,
    required: true
  },
  description: String,
  client: {
    type: Schema.Types.ObjectId,
    ref: 'Client'
  },
  category: {
    type: String,
    enum: [
      'gst',
      'income-tax',
      'tds',
      'roc',
      'audit',
      'others'
    ],
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  reminderDays: {
    type: Number,
    default: 7  // Remind 7 days before
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'overdue'],
    default: 'pending'
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  completedDate: Date,
  remarks: String,
  recurring: {
    isRecurring: Boolean,
    frequency: {
      type: String,
      enum: ['monthly', 'quarterly', 'half-yearly', 'yearly']
    },
    nextDueDate: Date
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Holiday Collection

**Collection Name**: `holidays`

**Model File**: `backend/src/models/Holiday.ts`

### Schema Definition

```typescript
{
  name: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  type: {
    type: String,
    enum: ['public', 'optional', 'regional'],
    default: 'public'
  },
  description: String,
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: Date,
  updatedAt: Date
}
```

## ClientGroup Collection

**Collection Name**: `clientgroups`

**Model File**: `backend/src/models/ClientGroup.ts`

### Schema Definition

```typescript
{
  groupName: {
    type: String,
    required: true,
    unique: true
  },
  groupId: {
    type: String,
    required: true,
    unique: true
  },
  description: String,
  clients: [{
    type: Schema.Types.ObjectId,
    ref: 'Client'
  }],
  createdAt: Date,
  updatedAt: Date
}
```

## Service Collection

**Collection Name**: `services`

**Model File**: `backend/src/models/Service.ts`

### Schema Definition

```typescript
{
  name: {
    type: String,
    required: true
  },
  description: String,
  category: {
    type: String,
    enum: [
      'tax',
      'audit',
      'compliance',
      'accounting',
      'consultation',
      'others'
    ]
  },
  basePrice: Number,
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Relationships

### User ↔ Client
- **Type**: Many-to-Many (through Tasks and Documents)
- **User** uploads documents for **Clients**
- **User** is assigned to work on **Client** tasks

### User ↔ Task
- **Type**: Many-to-Many
- **User** can be assigned to multiple **Tasks**
- **Task** can have multiple **Users** assigned

### Client ↔ Task
- **Type**: One-to-Many
- **Client** can have multiple **Tasks**
- **Task** belongs to one **Client**

### User ↔ Leave
- **Type**: One-to-Many (embedded)
- **User** has multiple leave applications (embedded in User document)

### Client ↔ Document
- **Type**: One-to-Many (embedded)
- **Client** has multiple documents (embedded in Client document)

### ClientGroup ↔ Client
- **Type**: One-to-Many
- **ClientGroup** contains multiple **Clients**
- **Client** belongs to one **ClientGroup**

## Indexes

### Performance Indexes

```typescript
// User
User.index({ email: 1 }, { unique: true });
User.index({ role: 1 });
User.index({ status: 1 });

// Client
Client.index({ companyName: 1 }, { unique: true });
Client.index({ status: 1 });
Client.index({ 'registrations.pan': 1 });
Client.index({ 'registrations.gstin': 1 });

// Task
Task.index({ taskId: 1 }, { unique: true });
Task.index({ status: 1 });
Task.index({ assignedTo: 1 });
Task.index({ dueDate: 1 });
Task.index({ client: 1 });

// ComplianceEvent
ComplianceEvent.index({ dueDate: 1 });
ComplianceEvent.index({ status: 1 });
ComplianceEvent.index({ client: 1 });
ComplianceEvent.index({ assignedTo: 1 });

// Notice
Notice.index({ publishedAt: -1 });
Notice.index({ isActive: 1 });

// Holiday
Holiday.index({ date: 1 });
Holiday.index({ type: 1 });
```

## Data Integrity

### Cascading Deletes

When deleting a **User**:
- Remove from Task assignments
- Update leave approvals
- Update document uploads

When deleting a **Client**:
- Delete associated Tasks
- Delete associated ComplianceEvents
- Delete documents from Cloudinary

### Soft Deletes

Instead of hard deletes, use status fields:
- User: `status: 'inactive'`
- Client: `status: 'closed'`
- Notice: `isActive: false`

## Backup Strategy

1. **MongoDB Atlas** (if used):
   - Automatic daily backups
   - Point-in-time recovery
   - 7-day retention

2. **Local MongoDB**:
   - Use `mongodump` for backups
   - Schedule with cron jobs
   - Store off-site

```bash
# Backup command
mongodump --db=vssane --out=/backups/$(date +%Y%m%d)

# Restore command
mongorestore --db=vssane /backups/20241201/vssane
```

## Migration Strategy

### Adding New Fields

```typescript
// Add migration script
db.users.updateMany(
  { newField: { $exists: false } },
  { $set: { newField: defaultValue } }
);
```

### Changing Data Types

```typescript
// Convert string to number
db.collection.find().forEach(doc => {
  db.collection.updateOne(
    { _id: doc._id },
    { $set: { field: parseInt(doc.field) } }
  );
});
```

## Performance Optimization

1. **Use Projection**: Select only required fields
2. **Implement Pagination**: Limit query results
3. **Use Indexes**: On frequently queried fields
4. **Avoid $where**: Use native operators
5. **Use Lean Queries**: For read-only operations

```typescript
// Good
User.find({ role: 'admin' })
  .select('firstName lastName email')
  .limit(10)
  .lean();

// Bad
User.find({ $where: 'this.role === "admin"' });
```

## Conclusion

This database schema provides a comprehensive foundation for the CA practice management system. Regular monitoring, indexing, and optimization will ensure optimal performance as data grows.
