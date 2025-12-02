# System Architecture

This document provides a comprehensive overview of the V.S Sane & Co Practice Management System architecture.

## Table of Contents

1. [High-Level Architecture](#high-level-architecture)
2. [Technology Stack](#technology-stack)
3. [System Components](#system-components)
4. [Data Flow](#data-flow)
5. [Security Architecture](#security-architecture)
6. [Deployment Architecture](#deployment-architecture)

## High-Level Architecture

The system follows a **three-tier architecture**:

```
┌─────────────────────────────────────────────────────┐
│                  Presentation Layer                  │
│              (Next.js 14 Frontend)                   │
│   - React Components                                 │
│   - Client-side Routing                             │
│   - State Management                                │
│   - UI/UX (Tailwind CSS + shadcn/ui)               │
└──────────────────┬──────────────────────────────────┘
                   │ HTTPS/REST API
                   │ JSON
┌──────────────────▼──────────────────────────────────┐
│                Application Layer                     │
│              (Express.js Backend)                    │
│   - REST API Endpoints                              │
│   - Business Logic                                  │
│   - Authentication & Authorization                  │
│   - File Upload/Download                            │
│   - Validation & Error Handling                     │
└──────────────────┬──────────────────────────────────┘
                   │ MongoDB Driver
                   │ Mongoose ODM
┌──────────────────▼──────────────────────────────────┐
│                   Data Layer                         │
│           (MongoDB + Cloudinary)                     │
│   - MongoDB: Structured data                        │
│   - Cloudinary: File storage                        │
└─────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend (Presentation Layer)

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 14.0.4 | React framework with App Router |
| React | 18.2.0 | UI library |
| TypeScript | 5.3.3 | Type safety |
| Tailwind CSS | 3.4.0 | Styling |
| shadcn/ui | Latest | UI components |
| Axios | 1.6.2 | HTTP client |
| React Hook Form | 7.66.0 | Form management |
| Zod | 3.25.76 | Schema validation |
| React Query | 5.14.2 | Server state management |
| FullCalendar | 6.1.10 | Calendar views |
| Recharts | 2.10.3 | Data visualization |
| jsPDF | 2.5.1 | PDF generation |

### Backend (Application Layer)

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 20.x | Runtime environment |
| Express.js | 4.18.2 | Web framework |
| TypeScript | 5.3.3 | Type safety |
| MongoDB | 6.x | Database |
| Mongoose | 8.0.3 | ODM for MongoDB |
| JWT | 9.0.2 | Authentication |
| bcryptjs | 2.4.3 | Password hashing |
| Cloudinary | 1.41.0 | File storage |
| Multer | 1.4.5 | File upload middleware |
| Winston | 3.11.0 | Logging |
| Zod | 3.22.4 | Validation |
| Helmet | 7.1.0 | Security headers |
| CORS | 2.8.5 | Cross-origin requests |

### Database & Storage

| Service | Purpose |
|---------|---------|
| MongoDB | Primary database for all structured data |
| Cloudinary | Cloud storage for files (documents, images) |

## System Components

### Frontend Architecture

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Auth routes (login, register)
│   │   ├── (dashboard)/       # Protected dashboard routes
│   │   │   ├── dashboard/     # Main dashboard
│   │   │   ├── attendance/    # Attendance & leaves
│   │   │   ├── clients/       # Client management
│   │   │   ├── tasks/         # Task management
│   │   │   ├── documents/     # Document management
│   │   │   ├── compliance/    # Compliance tracking
│   │   │   ├── notices/       # Notice board
│   │   │   ├── team/          # Team management
│   │   │   ├── profile/       # User profile
│   │   │   └── admin/         # Admin features
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Landing page
│   ├── components/            # Reusable components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── layout/           # Layout components
│   │   ├── clients/          # Client components
│   │   ├── tasks/            # Task components
│   │   └── ...
│   ├── lib/                   # Utilities
│   │   ├── api.ts            # API client
│   │   └── utils.ts          # Helper functions
│   └── styles/               # Global styles
└── public/                    # Static assets
```

**Key Frontend Patterns:**

1. **Server Components** - Default for data fetching
2. **Client Components** - Interactive UI with 'use client'
3. **Route Groups** - Organize routes with (folder) syntax
4. **Layouts** - Shared layouts for route groups
5. **API Client** - Centralized Axios instance with auth

### Backend Architecture

```
backend/
├── src/
│   ├── models/               # Mongoose models (Data layer)
│   │   ├── User.ts          # User model
│   │   ├── Client.ts        # Client model
│   │   ├── Task.ts          # Task model
│   │   ├── Attendance.ts    # Attendance model
│   │   ├── Notice.ts        # Notice model
│   │   ├── Compliance.ts    # Compliance model
│   │   ├── Holiday.ts       # Holiday model
│   │   └── Reimbursement.ts # Reimbursement model
│   ├── controllers/          # Business logic
│   │   ├── authController.ts
│   │   ├── userController.ts
│   │   ├── clientController.ts
│   │   ├── taskController.ts
│   │   ├── attendanceController.ts
│   │   ├── noticeController.ts
│   │   ├── complianceController.ts
│   │   └── holidayController.ts
│   ├── routes/              # API routes
│   │   ├── authRoutes.ts
│   │   ├── userRoutes.ts
│   │   ├── clientRoutes.ts
│   │   ├── taskRoutes.ts
│   │   └── ...
│   ├── middleware/          # Middleware
│   │   ├── auth.ts         # JWT authentication
│   │   └── upload.ts       # File upload (Multer)
│   ├── utils/              # Utilities
│   │   ├── jwt.ts         # JWT generation/verification
│   │   ├── logger.ts      # Winston logger
│   │   ├── validation.ts  # Zod schemas
│   │   ├── clientValidation.ts
│   │   └── cloudinaryUpload.ts
│   ├── types/             # TypeScript types
│   │   └── index.ts       # Shared type definitions
│   ├── config/           # Configuration
│   │   ├── database.ts   # MongoDB connection
│   │   └── cloudinary.ts # Cloudinary config
│   └── server.ts         # Express app entry point
├── .env                  # Environment variables
└── package.json
```

**Key Backend Patterns:**

1. **MVC Pattern** - Models, Controllers, Routes separation
2. **Middleware Chain** - Request processing pipeline
3. **Repository Pattern** - Mongoose models as repositories
4. **Service Layer** - Business logic in controllers
5. **Validation Layer** - Zod schemas for input validation

## Data Flow

### Authentication Flow

```
┌──────────┐      POST /auth/login       ┌──────────┐
│          │ ────────────────────────────>│          │
│  Client  │    email + password         │  Backend │
│          │                              │          │
│          │<────────────────────────────│          │
└──────────┘   Access + Refresh Token    └──────────┘
     │                                         │
     │         Store in:                       │
     │   - Access: sessionStorage              │
     │   - Refresh: httpOnly cookie            │
     │                                         │
     │      Protected API Request              │
     │ ──────────────────────────────────────>│
     │    Header: Bearer {accessToken}        │
     │                                         │
     │         JWT Verification                │
     │                                   ┌─────▼─────┐
     │                                   │  Verify   │
     │                                   │   Token   │
     │                                   └─────┬─────┘
     │                                         │
     │                                    Valid? ──┐
     │                                         │   │
     │<────────────────────────────────────────│   │ No
     │         Response Data                   │   │
     │                                         │   └──> 401
     │                                         │
```

### Data CRUD Flow

```
User Action (Frontend)
    │
    ▼
React Component
    │
    ▼
Form Submission / User Interaction
    │
    ▼
Validation (Zod Schema - Client Side)
    │
    ├─ Invalid ──> Show Error
    │
    ▼
API Call (Axios)
    │
    ▼
Express Route Handler
    │
    ▼
Authentication Middleware
    │
    ├─ Unauthorized ──> 401
    │
    ▼
Authorization Check (Role-based)
    │
    ├─ Forbidden ──> 403
    │
    ▼
Controller Function
    │
    ▼
Validation (Zod Schema - Server Side)
    │
    ├─ Invalid ──> 400
    │
    ▼
Business Logic
    │
    ├─ File Upload? ──> Cloudinary
    │
    ▼
Database Operation (Mongoose)
    │
    ├─ Error ──> 500
    │
    ▼
Response (JSON)
    │
    ▼
Frontend State Update
    │
    ▼
UI Re-render
```

### File Upload Flow

```
User selects file
    │
    ▼
Frontend validates file type/size
    │
    ▼
FormData with file + metadata
    │
    ▼
POST to /api/v1/clients/:id/documents
    │
    ▼
Multer middleware (memory storage)
    │
    ▼
File stored in buffer
    │
    ▼
Controller: uploadToCloudinary()
    │
    ▼
Cloudinary Upload API
    │
    ▼
Returns secure_url
    │
    ▼
Save URL + metadata to MongoDB
    │
    ▼
Response with document info
```

## Security Architecture

### Authentication & Authorization

1. **JWT-based Authentication**
   - Access Token: 15 minutes (short-lived)
   - Refresh Token: 7 days (httpOnly cookie)
   - Tokens contain: userId, email, role

2. **Password Security**
   - bcrypt hashing with 10 salt rounds
   - Never stored in plain text
   - Password validation on client and server

3. **Role-Based Access Control (RBAC)**
   - 6 Roles: Admin, Partner, Manager, Senior, Junior, Intern
   - Hierarchical permissions
   - Middleware: `restrictTo('admin', 'partner')`

### Security Measures

| Layer | Measure | Implementation |
|-------|---------|----------------|
| **Network** | HTTPS | SSL/TLS certificates |
| **Headers** | Security Headers | Helmet.js middleware |
| **CORS** | Cross-Origin Control | CORS middleware with whitelist |
| **Input** | Validation | Zod schemas (client + server) |
| **Output** | Sanitization | MongoDB injection prevention |
| **Authentication** | JWT Tokens | Access + Refresh token pattern |
| **Authorization** | RBAC | Role-based middleware |
| **Passwords** | Hashing | bcrypt (10 rounds) |
| **Files** | Type Validation | Multer file filter |
| **Rate Limiting** | API Throttling | express-rate-limit |
| **Logging** | Audit Trail | Winston logger |

### Data Protection

1. **Sensitive Data**
   - Passwords: bcrypt hashed
   - Portal Credentials: bcrypt encrypted
   - Tokens: httpOnly cookies for refresh tokens

2. **File Security**
   - Cloudinary secure URLs
   - File type validation
   - Size limits (10MB for documents)

3. **Database Security**
   - MongoDB connection with credentials
   - No SQL injection (Mongoose sanitization)
   - Input validation before queries

## Deployment Architecture

### Development Environment

```
Developer Machine
├── Frontend: localhost:3000
├── Backend: localhost:5000
├── MongoDB: localhost:27017 OR MongoDB Atlas
└── Cloudinary: Cloud service
```

### Production Environment (Recommended)

```
┌─────────────────────────────────────────────┐
│              CDN (Cloudflare)               │
│          Static Assets + Caching            │
└───────────────┬─────────────────────────────┘
                │
┌───────────────▼─────────────────────────────┐
│            Load Balancer (nginx)            │
│         SSL/TLS Termination                 │
└───┬─────────────────────────────────────┬───┘
    │                                     │
┌───▼──────────┐                  ┌──────▼────┐
│   Frontend   │                  │  Backend  │
│   (Vercel/   │                  │  (AWS/    │
│   Netlify)   │                  │  Heroku)  │
└──────────────┘                  └──────┬────┘
                                         │
                                  ┌──────▼─────┐
                                  │  MongoDB   │
                                  │   Atlas    │
                                  └────────────┘

                                  ┌────────────┐
                                  │ Cloudinary │
                                  │  (Files)   │
                                  └────────────┘
```

**Recommended Services:**
- **Frontend**: Vercel or Netlify (Next.js optimized)
- **Backend**: AWS EC2, Heroku, or DigitalOcean
- **Database**: MongoDB Atlas (managed)
- **File Storage**: Cloudinary
- **CDN**: Cloudflare
- **SSL**: Let's Encrypt (free) or Cloudflare

## Performance Considerations

### Frontend Optimization

1. **Code Splitting**
   - Next.js automatic code splitting
   - Dynamic imports for heavy components
   - Route-based splitting

2. **Image Optimization**
   - Next.js Image component
   - Cloudinary transformations
   - Lazy loading

3. **Caching**
   - Server component caching
   - API response caching
   - Static generation where possible

### Backend Optimization

1. **Database Indexing**
   - Index on frequently queried fields
   - Compound indexes for complex queries
   - Unique indexes for email, etc.

2. **Query Optimization**
   - Select only required fields
   - Populate only when needed
   - Pagination for large datasets

3. **Caching (Optional)**
   - Redis for session storage
   - Cache frequently accessed data
   - Implement cache invalidation

## Scalability

### Horizontal Scaling

- **Frontend**: Multiple Next.js instances behind load balancer
- **Backend**: Multiple Express instances with session sharing
- **Database**: MongoDB replica sets and sharding

### Vertical Scaling

- Increase server resources (CPU, RAM)
- Optimize database queries
- Implement caching strategies

## Monitoring & Logging

### Logging Strategy

1. **Backend Logging** (Winston)
   - Error logs
   - Access logs
   - Audit logs (user actions)
   - Log levels: error, warn, info, debug

2. **Frontend Logging**
   - Error boundaries
   - Console errors (development)
   - Analytics (production)

### Monitoring

- **Application Monitoring**: PM2, New Relic, or Datadog
- **Database Monitoring**: MongoDB Atlas built-in monitoring
- **Error Tracking**: Sentry or Rollbar
- **Uptime Monitoring**: UptimeRobot or Pingdom

## Backup & Disaster Recovery

1. **Database Backups**
   - MongoDB Atlas: Automated daily backups
   - Point-in-time recovery
   - Backup retention: 7-30 days

2. **File Backups**
   - Cloudinary: Built-in redundancy
   - Automatic backups and CDN

3. **Code Repository**
   - Git version control
   - Remote repositories (GitHub/GitLab)
   - Tagged releases

## Future Architecture Enhancements

### Phase 4-10 Additions

1. **Real-time Features**
   - Socket.io for chat
   - Live notifications
   - Presence indicators

2. **Microservices**
   - Separate billing service
   - Email service
   - Report generation service

3. **Message Queue**
   - Bull/RabbitMQ for background jobs
   - Email sending
   - Report generation

4. **Caching Layer**
   - Redis for session management
   - Cache frequently accessed data
   - Pub/sub for notifications

5. **Advanced Analytics**
   - Data warehouse for reporting
   - Business intelligence tools
   - Advanced dashboards

## Conclusion

This architecture provides a solid foundation for a scalable, secure, and maintainable CA practice management system. The separation of concerns, type safety with TypeScript, and modern tech stack ensure long-term viability and ease of development.
