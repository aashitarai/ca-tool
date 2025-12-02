# Backend Development Guide

This guide covers the backend architecture, API design, database models, and development practices for the V.S Sane & Co Practice Management System.

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [Project Structure](#project-structure)
3. [Database Models](#database-models)
4. [API Architecture](#api-architecture)
5. [Authentication & Authorization](#authentication--authorization)
6. [File Upload System](#file-upload-system)
7. [Validation](#validation)
8. [Error Handling](#error-handling)
9. [Logging](#logging)
10. [Development Workflow](#development-workflow)

## Technology Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 20.x | Runtime environment |
| **Express.js** | 4.18.2 | Web framework |
| **TypeScript** | 5.3.3 | Type safety |
| **MongoDB** | 6.x | Database |
| **Mongoose** | 8.0.3 | MongoDB ODM |

### Security & Authentication

| Library | Purpose |
|---------|---------|
| **jsonwebtoken** | JWT token generation/verification |
| **bcryptjs** | Password hashing |
| **Helmet** | Security headers |
| **CORS** | Cross-origin resource sharing |
| **express-rate-limit** | API rate limiting |

### Utilities

| Library | Purpose |
|---------|---------|
| **Winston** | Logging |
| **Zod** | Schema validation |
| **Multer** | File upload handling |
| **Cloudinary** | Cloud file storage |
| **Nodemailer** | Email sending |
| **node-cron** | Task scheduling |

## Project Structure

```
backend/
├── src/
│   ├── models/                    # Mongoose models
│   │   ├── User.ts               # User model
│   │   ├── Client.ts             # Client model
│   │   ├── Task.ts               # Task model
│   │   ├── Attendance.ts         # Attendance model
│   │   ├── Notice.ts             # Notice model
│   │   ├── Compliance.ts         # Compliance model
│   │   ├── Holiday.ts            # Holiday model
│   │   └── Reimbursement.ts      # Reimbursement model
│   │
│   ├── controllers/               # Business logic
│   │   ├── authController.ts     # Authentication
│   │   ├── userController.ts     # User management
│   │   ├── clientController.ts   # Client management
│   │   ├── taskController.ts     # Task management
│   │   ├── noticeController.ts   # Notice management
│   │   ├── complianceController.ts # Compliance
│   │   └── holidayController.ts  # Holiday management
│   │
│   ├── routes/                    # API routes
│   │   ├── authRoutes.ts         # /api/v1/auth/*
│   │   ├── userRoutes.ts         # /api/v1/users/*
│   │   ├── clientRoutes.ts       # /api/v1/clients/*
│   │   ├── taskRoutes.ts         # /api/v1/tasks/*
│   │   ├── noticeRoutes.ts       # /api/v1/notices/*
│   │   ├── complianceRoutes.ts   # /api/v1/compliance/*
│   │   └── holidayRoutes.ts      # /api/v1/holidays/*
│   │
│   ├── middleware/                # Middleware functions
│   │   ├── auth.ts               # JWT authentication
│   │   └── upload.ts             # File upload (Multer)
│   │
│   ├── utils/                     # Utility functions
│   │   ├── jwt.ts                # JWT helpers
│   │   ├── logger.ts             # Winston logger
│   │   ├── validation.ts         # Zod schemas
│   │   ├── clientValidation.ts   # Client validation
│   │   └── cloudinaryUpload.ts   # Cloudinary upload
│   │
│   ├── types/                     # TypeScript types
│   │   └── index.ts              # Shared types
│   │
│   ├── config/                    # Configuration
│   │   ├── database.ts           # MongoDB connection
│   │   └── cloudinary.ts         # Cloudinary config
│   │
│   └── server.ts                  # Express app entry point
│
├── .env                           # Environment variables
├── .env.example                   # Environment template
├── tsconfig.json                  # TypeScript config
└── package.json
```

## Database Models

### 1. User Model

**Location**: `src/models/User.ts`

**Schema**:
```typescript
{
  firstName: String (required)
  lastName: String (required)
  email: String (required, unique)
  password: String (required, hashed)
  phone: String (required)
  role: Enum (junior, senior, manager, partner, admin, intern)
  designation: String (required)
  department: String (required)
  joiningDate: Date (default: now)
  profileImage: String (Cloudinary URL)
  status: Enum (active, inactive, on-leave)

  leaveBalance: {
    casual: { used: Number, total: Number }
    earned: { used: Number, total: Number }
    sick: { used: Number, total: Number }
    bereavement: { used: Number, total: Number }
    publicHolidays: { used: Number, total: Number }
    optionalHolidays: { used: Number, total: Number }
  }

  leaves: [{
    type: LeaveType
    startDate: Date
    endDate: Date
    days: Number
    reason: String
    status: Enum (pending, approved, rejected)
    appliedAt: Date
    respondedAt: Date
    respondedBy: ObjectId (ref: User)
  }]

  attendance: [{ type: ObjectId, ref: 'Attendance' }]

  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

**Methods**:
- `comparePassword(candidatePassword)` - Verify password
- `fullName` (virtual) - Get full name

**Hooks**:
- `pre('save')` - Hash password before saving

### 2. Client Model

**Location**: `src/models/Client.ts`

**Schema**:
```typescript
{
  companyName: String (required, unique)
  businessType: Enum (proprietorship, partnership, llp, pvt-ltd, etc.)

  contactPerson: {
    name: String
    email: String
    phone: String
    designation: String
  }

  address: {
    street: String
    city: String
    state: String
    pincode: String
    country: String (default: 'India')
  }

  registrations: {
    pan: String
    gstin: String
    tan: String
    cin: String
  }

  groupId: {
    groupName: String
    groupId: String
  }

  dsc: [{
    name: String
    issueDate: Date
    expiryDate: Date
    status: Enum (active, expired, revoked)
  }]

  licenses: [{
    type: String
    number: String
    issueDate: Date
    expiryDate: Date
    authority: String
    status: Enum (active, expired, under-renewal)
  }]

  portals: [{
    name: String
    username: String
    password: String (hashed)
    url: String
    lastAccessed: Date
  }]

  documents: [{
    name: String
    url: String (Cloudinary)
    category: Enum (registration, tax, legal, etc.)
    direction: Enum (doc-in, doc-out)
    uploadedBy: ObjectId (ref: User)
    uploadedAt: Date
    status: Enum (checked-in, checked-out)
    checkedOutBy: ObjectId (ref: User)
    checkedOutAt: Date
  }]

  status: Enum (active, inactive, closed)

  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

**Hooks**:
- `pre('save')` - Hash portal passwords

### 3. Task Model

**Location**: `src/models/Task.ts`

**Schema**:
```typescript
{
  taskId: String (auto-generated, unique)
  title: String (required)
  description: String

  client: {
    type: ObjectId
    ref: 'Client'
  }

  assignedTo: [{ type: ObjectId, ref: 'User' }]
  assignedBy: { type: ObjectId, ref: 'User' }

  priority: Enum (low, medium, high, urgent)
  status: Enum (todo, in-progress, review, completed, cancelled)

  dueDate: Date
  startDate: Date
  completedDate: Date

  category: Enum (compliance, gst, income-tax, audit, etc.)

  attachments: [{
    name: String
    url: String
    uploadedBy: ObjectId
    uploadedAt: Date
  }]

  comments: [{
    user: ObjectId (ref: User)
    comment: String
    timestamp: Date
  }]

  timeTracking: {
    estimatedHours: Number
    actualHours: Number
  }

  recurring: {
    isRecurring: Boolean
    frequency: Enum (daily, weekly, monthly, yearly)
    nextDueDate: Date
  }

  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

**Methods**:
- `generateTaskId()` - Auto-generate task ID

### 4. Attendance Model

**Location**: `src/models/Attendance.ts`

**Schema**:
```typescript
{
  user: { type: ObjectId, ref: 'User', required: true }
  date: Date (required, indexed)

  sessions: [{
    checkIn: Date
    checkOut: Date
    location: {
      latitude: Number
      longitude: Number
      address: String
    }
    ipAddress: String
  }]

  status: Enum (present, half-day, absent, on-leave, holiday)
  totalHours: Number (calculated)

  isLate: Boolean
  lateBy: Number (minutes)

  remarks: String

  approvedBy: { type: ObjectId, ref: 'User' }
  approvedAt: Date

  createdAt: Date (auto)
  updatedAt: Date (auto)
}
```

**Indexes**:
- Compound index on `user` and `date` (unique)

### 5. Other Models

**Notice Model**: Announcements and notices
**Compliance Model**: Compliance events and deadlines
**Holiday Model**: Public and optional holidays
**Reimbursement Model**: Employee reimbursements

See [DATABASE.md](./DATABASE.md) for complete schema details.

## API Architecture

### Route Structure

```
/api/v1
├── /auth
│   ├── POST   /register              # Register user
│   ├── POST   /login                 # Login
│   ├── POST   /logout                # Logout
│   ├── POST   /refresh-token         # Refresh access token
│   ├── GET    /me                    # Get current user
│   ├── PUT    /update-profile        # Update profile
│   ├── PUT    /change-password       # Change password
│   └── POST   /upload-profile-picture # Upload profile pic
│
├── /users
│   ├── GET    /                      # Get all users
│   ├── GET    /:id                   # Get user by ID
│   ├── PUT    /:id                   # Update user
│   ├── DELETE /:id                   # Delete user
│   ├── GET    /:id/attendance        # Get user attendance
│   ├── POST   /:id/attendance/check-in  # Check in
│   ├── POST   /:id/attendance/check-out # Check out
│   ├── GET    /:id/leaves            # Get user leaves
│   ├── POST   /:id/leaves            # Apply leave
│   ├── PUT    /:id/leaves/:leaveId   # Update leave status
│   └── PUT    /:id/leave-balance     # Update leave balance (admin)
│
├── /clients
│   ├── GET    /                      # Get all clients
│   ├── POST   /                      # Create client
│   ├── GET    /:id                   # Get client by ID
│   ├── PUT    /:id                   # Update client
│   ├── DELETE /:id                   # Delete client
│   ├── POST   /:id/dsc               # Add DSC
│   ├── PUT    /:id/dsc/:dscId        # Update DSC
│   ├── GET    /dsc/expiring          # Get expiring DSCs
│   ├── POST   /:id/licenses          # Add license
│   ├── PUT    /:id/licenses/:licenseId # Update license
│   ├── GET    /licenses/expiring     # Get expiring licenses
│   ├── POST   /:id/portals           # Add portal
│   ├── PUT    /:id/portals/:portalId # Update portal
│   ├── GET    /:id/portals/:portalId/password # Get portal password
│   ├── POST   /:id/documents         # Upload document
│   ├── DELETE /:id/documents/:docId  # Delete document
│   ├── POST   /:id/documents/:docId/checkout # Check out doc
│   ├── POST   /:id/documents/:docId/checkin  # Check in doc
│   └── GET    /export                # Export to CSV
│
├── /tasks
│   ├── GET    /                      # Get all tasks
│   ├── POST   /                      # Create task
│   ├── GET    /:id                   # Get task by ID
│   ├── PUT    /:id                   # Update task
│   ├── DELETE /:id                   # Delete task
│   ├── POST   /:id/comments          # Add comment
│   └── POST   /:id/attachments       # Add attachment
│
├── /notices
│   ├── GET    /                      # Get all notices
│   ├── POST   /                      # Create notice
│   ├── GET    /:id                   # Get notice by ID
│   ├── PUT    /:id                   # Update notice
│   └── DELETE /:id                   # Delete notice
│
├── /compliance
│   ├── GET    /                      # Get all compliance items
│   ├── POST   /                      # Create compliance item
│   ├── GET    /:id                   # Get compliance by ID
│   ├── PUT    /:id                   # Update compliance
│   ├── DELETE /:id                   # Delete compliance
│   └── GET    /upcoming              # Get upcoming deadlines
│
└── /holidays
    ├── GET    /                      # Get all holidays
    ├── POST   /                      # Create holiday
    ├── GET    /:id                   # Get holiday by ID
    ├── PUT    /:id                   # Update holiday
    └── DELETE /:id                   # Delete holiday
```

### Controller Pattern

**Example: Client Controller**

```typescript
// src/controllers/clientController.ts
import { Request, Response } from 'express';
import Client from '../models/Client';
import { logger } from '../utils/logger';

// @desc    Get all clients
// @route   GET /api/v1/clients
// @access  Private
export const getAllClients = async (req: Request, res: Response) => {
  try {
    const {
      status = 'all',
      search = '',
      page = '1',
      limit = '10',
    } = req.query;

    // Build query
    const query: any = {};
    if (status !== 'all') query.status = status;
    if (search) query.$or = [
      { companyName: { $regex: search, $options: 'i' } },
      { 'contactPerson.email': { $regex: search, $options: 'i' } },
    ];

    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Execute
    const clients = await Client.find(query)
      .skip(skip)
      .limit(limitNum)
      .populate('groupId');

    const total = await Client.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        clients,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error: any) {
    logger.error('Error fetching clients:', error);
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};
```

## Authentication & Authorization

### JWT Authentication

**Token Generation**:

```typescript
// src/utils/jwt.ts
import jwt from 'jsonwebtoken';

export const generateAccessToken = (payload: {
  id: string;
  email: string;
  role: string;
}) => {
  return jwt.sign(payload, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRE || '15m',
  });
};

export const generateRefreshToken = (userId: string) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET!, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  });
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET!);
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET!);
};
```

**Authentication Middleware**:

```typescript
// src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import User from '../models/User';

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        status: 'error',
        message: 'No token provided',
      });
    }

    const token = authHeader.substring(7);

    // Verify token
    const decoded = verifyAccessToken(token) as any;

    // Get user
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'User not found',
      });
    }

    // Attach user to request
    (req as any).user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid or expired token',
    });
  }
};
```

**Authorization Middleware**:

```typescript
export const restrictTo = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!roles.includes(user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to perform this action',
      });
    }

    next();
  };
};
```

**Usage**:

```typescript
// src/routes/clientRoutes.ts
import { authenticate, restrictTo } from '../middleware/auth';

router.post('/', authenticate, restrictTo('admin', 'manager'), createClient);
router.delete('/:id', authenticate, restrictTo('admin'), deleteClient);
```

## File Upload System

### Multer Configuration

```typescript
// src/middleware/upload.ts
import multer from 'multer';

const storage = multer.memoryStorage();

// Profile image upload
const imageFileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files allowed'), false);
  }
};

export const uploadProfilePicture = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
}).single('profileImage');

// Document upload
const documentFileFilter = (req: any, file: Express.Multer.File, cb: any) => {
  const allowed = /pdf|doc|docx|xls|xlsx|csv|txt|jpg|jpeg|png/;
  const extname = allowed.test(file.originalname.toLowerCase());
  if (extname) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

export const uploadDocument = multer({
  storage,
  fileFilter: documentFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
}).single('document');
```

### Cloudinary Upload

```typescript
// src/utils/cloudinaryUpload.ts
import cloudinary from '../config/cloudinary';

export const uploadToCloudinary = (
  fileBuffer: Buffer,
  folder: string = 'vssane',
  options: any = {}
): Promise<any> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto', ...options },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    const bufferStream = Readable.from(fileBuffer);
    bufferStream.pipe(uploadStream);
  });
};
```

**Controller Usage**:

```typescript
export const addDocument = async (req: Request, res: Response) => {
  const file = (req as any).file;
  if (!file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Upload to Cloudinary
  const result = await uploadToCloudinary(file.buffer, 'vssane/documents');

  // Save to database
  const document = {
    name: file.originalname,
    url: result.secure_url,
    category: req.body.category,
  };

  // ... save logic
};
```

## Validation

### Zod Schemas

```typescript
// src/utils/validation.ts
import { z } from 'zod';

export const registerSchema = z.object({
  firstName: z.string().min(2, 'First name required'),
  lastName: z.string().min(2, 'Last name required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().regex(/^\d{10}$/, 'Invalid phone number'),
  role: z.enum(['junior', 'senior', 'manager', 'partner', 'admin', 'intern']),
  designation: z.string().min(2, 'Designation required'),
  department: z.string().min(2, 'Department required'),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});
```

**Usage in Controller**:

```typescript
export const register = async (req: Request, res: Response) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    // ... proceed with validated data
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        status: 'error',
        message: 'Validation error',
        errors: error.errors,
      });
    }
  }
};
```

## Error Handling

### Global Error Handler

```typescript
// src/server.ts
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(`Error: ${err.message}`, { stack: err.stack });

  res.status(500).json({
    status: 'error',
    message: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
});
```

### Custom Error Classes

```typescript
export class AppError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';
  }
}

// Usage
throw new AppError(404, 'Client not found');
```

## Logging

### Winston Logger

```typescript
// src/utils/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}
```

**Usage**:

```typescript
logger.info('Server started on port 5000');
logger.error('Database connection failed:', error);
logger.warn('High memory usage detected');
```

## Development Workflow

### Running Development Server

```bash
cd backend
npm run dev
```

Nodemon will auto-restart on file changes.

### Building for Production

```bash
npm run build  # Compiles TypeScript to JavaScript
npm start      # Runs compiled code
```

### Testing Endpoints

Use tools like:
- **Postman**: GUI for API testing
- **Thunder Client**: VS Code extension
- **curl**: Command-line tool

**Example**:
```bash
# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'

# Get clients (with token)
curl http://localhost:5000/api/v1/clients \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Database Management

```bash
# Connect to MongoDB
mongosh "mongodb://localhost:27017/vssane"

# View collections
show collections

# Query users
db.users.find()

# Drop database (DANGER!)
use vssane
db.dropDatabase()
```

## Best Practices

1. **Always validate input** - Use Zod schemas
2. **Hash sensitive data** - Never store passwords in plain text
3. **Use transactions** - For operations affecting multiple collections
4. **Implement rate limiting** - Prevent abuse
5. **Log important events** - For debugging and auditing
6. **Use TypeScript strictly** - Avoid `any` type
7. **Handle errors gracefully** - Return meaningful error messages
8. **Keep secrets secure** - Use environment variables
9. **Document your code** - Add JSDoc comments
10. **Follow RESTful conventions** - Consistent API design

## Next Steps

- Review the [API Documentation](./API_DOCUMENTATION.md) for complete endpoint reference
- Check the [Database Schema](./DATABASE.md) for detailed model information
- See the [Deployment Guide](./DEPLOYMENT.md) for production setup
