# Getting Started Guide

This guide will walk you through setting up the V.S Sane & Co Practice Management System on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
- **Node.js**: Version 20.x or higher
  - Download from: https://nodejs.org/
  - Verify: `node --version`

- **npm**: Version 9.x or higher (comes with Node.js)
  - Verify: `npm --version`

- **MongoDB**: Version 6.x or higher
  - Option 1: MongoDB Atlas (cloud) - https://www.mongodb.com/cloud/atlas
  - Option 2: Local MongoDB - https://www.mongodb.com/try/download/community
  - Verify: `mongod --version`

- **Git**: For version control
  - Download from: https://git-scm.com/
  - Verify: `git --version`

### Required Accounts
- **Cloudinary Account**: For file storage (free tier available)
  - Sign up: https://cloudinary.com/users/register/free
  - Note your Cloud Name, API Key, and API Secret

## Installation Steps

### 1. Clone the Repository

```bash
git clone [repository-url]
cd ca-tool
```

### 2. Install Dependencies

Install dependencies for both backend and frontend:

```bash
# Install root dependencies (for running both together)
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to root
cd ..
```

### 3. Configure Environment Variables

#### Backend Configuration

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your configuration:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# Database - Choose one option
# Option 1: MongoDB Atlas (Cloud)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/vssane?retryWrites=true&w=majority

# Option 2: Local MongoDB
# MONGODB_URI=mongodb://localhost:27017/vssane

MONGODB_TEST_URI=mongodb://localhost:27017/vssane_test

# JWT Configuration (CHANGE THESE IN PRODUCTION!)
JWT_SECRET=vssane-super-secret-jwt-key-2024-change-in-production
JWT_EXPIRE=15m
JWT_REFRESH_SECRET=vssane-refresh-token-secret-2024-change-in-production
JWT_REFRESH_EXPIRE=7d

# Email Configuration (for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@vssane.in

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Socket.io
SOCKET_PORT=5001

# Redis (optional, for caching)
REDIS_URL=redis://localhost:6379
REDIS_ENABLED=false
```

**Important Notes:**
- For **MongoDB Atlas**: Replace `username`, `password`, and `cluster` with your credentials
- For **Cloudinary**: Get these from your Cloudinary dashboard
- For **Email**: Use Gmail app password (not your regular password)
- **Change JWT secrets** before deploying to production

#### Frontend Configuration

Create a `.env.local` file in the `frontend` directory:

```bash
cd ../frontend
cp .env.local.example .env.local
```

Edit `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:5001
NEXT_PUBLIC_APP_NAME=V.S Sane & Co Practice Management
```

### 4. Setup Cloudinary Upload Presets

1. Login to your Cloudinary dashboard
2. Go to Settings → Upload
3. Scroll to "Upload presets"
4. Create two new presets:
   - **Name**: `vssane_documents`
     - Signing Mode: Unsigned
     - Folder: vssane/documents
   - **Name**: `vssane_profiles`
     - Signing Mode: Unsigned
     - Folder: vssane/profiles

### 5. Start MongoDB (if using local)

If you're using local MongoDB:

```bash
# On Windows
mongod

# On macOS (if installed via Homebrew)
brew services start mongodb-community

# On Linux
sudo systemctl start mongod
```

### 6. Start the Application

You have two options:

#### Option 1: Run Both Together (Recommended)

From the root directory:

```bash
npm run dev
```

This will start both backend (port 5000) and frontend (port 3000) concurrently.

#### Option 2: Run Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 7. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api/v1
- **API Health Check**: http://localhost:5000/health

## First Time Setup

### Create Your First User

1. Navigate to http://localhost:3000
2. Click "Register"
3. Fill in the registration form:
   - First Name: Your name
   - Last Name: Your surname
   - Email: your-email@example.com
   - Password: Strong password
   - Role: Select "Admin" for first user
   - Designation: "Partner" or "Admin"
   - Department: "Management"
4. Click "Register"
5. You'll be redirected to login
6. Login with your credentials

### Initial Configuration

After logging in as admin:

1. **Go to Settings** (Admin → Settings)
2. **Configure Organization Details**:
   - Company Name: V.S Sane & Co
   - Email: admin@vssane.in
   - Phone, Address, GST, PAN

3. **Configure Attendance Policy**:
   - Working hours per day: 8
   - Half day hours: 4
   - Late mark minutes: 15
   - Enable geolocation tracking
   - Enable multiple sessions

4. **Configure Leave Policy**:
   - Casual Leave: 12 days/year
   - Earned Leave: 8.75 days/year
   - Sick Leave: 12 days/year
   - Bereavement: 3 days/year
   - Public Holidays: 6 days/year
   - Optional Holidays: 4 days/year

5. **Configure Notifications**:
   - Enable email notifications
   - Configure notification preferences

## Verify Installation

### Backend Verification

Test the backend API:

```bash
# Check server health
curl http://localhost:5000/health

# Check API version
curl http://localhost:5000/api/v1
```

You should see success responses.

### Frontend Verification

1. Open http://localhost:3000
2. You should see the login page with "V.S Sane & Co" branding
3. Try logging in with your credentials
4. Verify you can access the dashboard

## Common Setup Issues

### Port Already in Use

If ports 3000 or 5000 are already in use:

**Backend:**
```env
# In backend/.env, change:
PORT=5001
```

**Frontend:**
```bash
# Start on different port:
PORT=3001 npm run dev
```

### MongoDB Connection Failed

**For MongoDB Atlas:**
- Verify your connection string is correct
- Check if your IP is whitelisted in MongoDB Atlas
- Ensure username/password are correct

**For Local MongoDB:**
- Ensure MongoDB is running: `mongod`
- Check if port 27017 is available
- Verify MongoDB service is started

### Cloudinary Upload Errors

- Verify Cloud Name, API Key, and API Secret are correct
- Ensure upload presets are created
- Check if upload presets are set to "Unsigned"

### Module Not Found Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Do this for both backend and frontend
```

## Development Tools

### Recommended VS Code Extensions

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Tailwind CSS IntelliSense** - Tailwind autocomplete
- **MongoDB for VS Code** - MongoDB integration
- **Thunder Client** or **REST Client** - API testing

### Code Formatting

```bash
# Format backend code
cd backend
npm run format

# Format frontend code
cd frontend
npm run format
```

### Linting

```bash
# Lint backend
cd backend
npm run lint

# Lint frontend
cd frontend
npm run lint
```

## Next Steps

After successful installation:

1. **Read the [Architecture Guide](./ARCHITECTURE.md)** to understand the system design
2. **Review the [API Documentation](./API_DOCUMENTATION.md)** for available endpoints
3. **Check the [Frontend Guide](./FRONTEND.md)** for frontend development
4. **Check the [Backend Guide](./BACKEND.md)** for backend development
5. **Read the [Database Schema](./DATABASE.md)** to understand data models

## Need Help?

If you encounter issues:

1. Check the [Troubleshooting Guide](./TROUBLESHOOTING.md)
2. Review error messages in terminal
3. Check browser console for frontend errors
4. Review backend logs
5. Contact the development team

## Production Deployment

For production deployment instructions, see the [Deployment Guide](./DEPLOYMENT.md).
