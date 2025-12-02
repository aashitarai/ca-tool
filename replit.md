# V.S Sane & Co Practice Management System

## Overview
A comprehensive practice management software for Chartered Accountants built with Next.js 14, Express.js, TypeScript, and MongoDB.

## Project Structure
- **Frontend**: Next.js 14 (App Router) with TypeScript and Tailwind CSS (port 5000)
- **Backend**: Express.js with TypeScript and MongoDB (port 3000)
- **Database**: MongoDB Atlas
- **File Storage**: Cloudinary
- **Authentication**: JWT-based with refresh tokens

## Key Features
- User Management (6 role-based access levels)
- Attendance System with geolocation tracking
- Leave Management (6 leave types)
- Client Management with DSC/License tracking
- Task Management (Kanban-style)
- Document Management via Cloudinary
- Compliance Tracking
- Notice Board
- Calendar Integration

## Development Setup (Replit)

### Environment Variables (Already Configured)
The following environment variables are set up in Replit Secrets:
- `MONGODB_URI` - MongoDB Atlas connection string
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` - File storage
- `JWT_SECRET`, `JWT_REFRESH_SECRET` - Authentication secrets

Additional env vars are set in the shared environment.

### Running the Application
The application runs automatically via the "Start application" workflow, which:
1. Starts the backend on port 3000 (localhost)
2. Starts the frontend on port 5000 (0.0.0.0)

You can also run manually:
```bash
npm run dev
```

### Port Configuration
- **Frontend**: Port 5000 (exposed to internet via Replit proxy)
- **Backend**: Port 3000 (internal only, accessed via localhost)

## Architecture
- **Monorepo**: Uses npm workspaces for backend and frontend
- **Frontend**: Next.js with App Router, React Hook Form, Zod validation
- **Backend**: Express with Mongoose ODM, JWT auth, Cloudinary integration
- **API**: RESTful API at `/api/v1` with versioning

## User Roles
1. Admin
2. Partner
3. Manager
4. Senior Associate
5. Associate
6. Intern

## Recent Changes (Replit Setup)
**Date**: December 2, 2025

### Configuration Updates
1. Updated Next.js to run on port 5000 with host 0.0.0.0
2. Added Cache-Control headers to prevent caching issues in Replit
3. Updated backend to run on port 3000 (binds to all interfaces for Replit proxy)
4. Configured secure CORS with allowlist for FRONTEND_URL and Replit domains (*.replit.dev, *.repl.co)
5. Set up environment variables for Replit deployment
6. Created workflow to run both frontend and backend concurrently

### Files Modified
- `frontend/next.config.js` - Added cache control headers
- `frontend/package.json` - Updated dev script for port 5000
- `backend/src/server.ts` - Updated port and CORS configuration
- `backend/package.json` - No changes needed
- Root `package.json` - Uses concurrently to run both services

## Tech Stack
### Frontend
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- shadcn/ui components
- React Hook Form + Zod
- Axios for API calls
- FullCalendar for calendar views
- DND Kit for drag-and-drop

### Backend
- Node.js 20+
- Express.js
- TypeScript
- MongoDB + Mongoose
- JWT authentication
- Cloudinary for file uploads
- Winston for logging
- Helmet for security
- Nodemailer for emails

## API Endpoints
- `/api/v1/auth` - Authentication (login, register, refresh)
- `/api/v1/users` - User management
- `/api/v1/clients` - Client management
- `/api/v1/tasks` - Task management
- `/api/v1/notices` - Notice board
- `/api/v1/compliance` - Compliance tracking
- `/api/v1/holidays` - Holiday management

## Database Models
- User
- Client
- ClientGroup
- Service
- Task
- Notice
- ComplianceEvent
- Holiday

## Security Features
- JWT access tokens (15min expiry)
- Refresh tokens (7 day expiry)
- Password hashing with bcrypt
- Secure CORS configuration with origin allowlist (FRONTEND_URL + Replit domains)
- Helmet security headers
- Input validation with Zod
- Role-based access control
- Credentials-enabled CORS for secure cookie handling

## Deployment Notes
- Frontend runs on port 5000 (webview)
- Backend runs on port 3000 (internal)
- MongoDB Atlas connection required
- Cloudinary credentials required
- Environment variables stored in Replit Secrets

## Next Steps
1. Register your first admin user
2. Configure organization settings
3. Add employees/users
4. Set up clients
5. Configure attendance policies
6. Add holidays

## Support
For issues or questions, refer to the `/docs` directory for detailed documentation:
- `docs/GETTING_STARTED.md` - Setup guide
- `docs/ARCHITECTURE.md` - System architecture
- `docs/FRONTEND.md` - Frontend development
- `docs/BACKEND.md` - Backend development
- `docs/DEPLOYMENT.md` - Deployment guide
