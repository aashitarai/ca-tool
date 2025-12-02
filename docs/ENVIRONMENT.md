# Environment Configuration Guide

This document provides detailed information about all environment variables used in the V.S Sane & Co Practice Management System.

## Table of Contents

1. [Overview](#overview)
2. [Backend Environment Variables](#backend-environment-variables)
3. [Frontend Environment Variables](#frontend-environment-variables)
4. [Security Best Practices](#security-best-practices)
5. [Environment Examples](#environment-examples)

## Overview

Environment variables are used to configure the application for different environments (development, staging, production) without changing code.

### File Locations

- **Backend**: `backend/.env`
- **Frontend**: `frontend/.env.local`
- **Templates**: `.env.example` files in each directory

### Loading Priority

1. `.env.local` (loaded first, gitignored)
2. `.env` (committed to repository, contains non-sensitive defaults)
3. Process environment variables
4. Hardcoded defaults in code

## Backend Environment Variables

### Server Configuration

#### `NODE_ENV`
- **Type**: String
- **Values**: `development` | `production` | `test`
- **Required**: No
- **Default**: `development`
- **Description**: Determines the runtime environment
- **Example**: `NODE_ENV=production`

**Impact**:
- `development`: Verbose logging, stack traces in errors
- `production`: Minimal logging, generic error messages
- `test`: Test-specific configuration

#### `PORT`
- **Type**: Number
- **Required**: No
- **Default**: `5000`
- **Description**: Port number for the Express server
- **Example**: `PORT=5000`

**Note**: In production (Heroku), this is set automatically.

#### `API_URL`
- **Type**: String (URL)
- **Required**: No
- **Default**: `http://localhost:5000`
- **Description**: Base URL for the API
- **Example**: `API_URL=https://api.vssane.com`

### Database Configuration

#### `MONGODB_URI`
- **Type**: String (MongoDB Connection String)
- **Required**: Yes
- **Description**: MongoDB connection string
- **Example (Local)**:
  ```
  MONGODB_URI=mongodb://localhost:27017/vssane
  ```
- **Example (Atlas)**:
  ```
  MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/vssane?retryWrites=true&w=majority
  ```

**Security Note**: Never commit real credentials to git. Use `.env.example` with placeholders.

#### `MONGODB_TEST_URI`
- **Type**: String (MongoDB Connection String)
- **Required**: No (required for testing)
- **Description**: Separate database for running tests
- **Example**:
  ```
  MONGODB_TEST_URI=mongodb://localhost:27017/vssane_test
  ```

### JWT Configuration

#### `JWT_SECRET`
- **Type**: String
- **Required**: Yes
- **Description**: Secret key for signing access tokens
- **Min Length**: 32 characters (recommended)
- **Example**:
  ```
  JWT_SECRET=your-super-secret-key-change-this-in-production-min-32-chars
  ```

**Security**:
- Use a strong, random string
- Different for each environment
- Never share or commit to version control
- Change immediately if compromised

**Generate Strong Secret**:
```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Using OpenSSL
openssl rand -hex 32
```

#### `JWT_EXPIRE`
- **Type**: String (Time Duration)
- **Required**: No
- **Default**: `15m`
- **Description**: Access token expiration time
- **Format**: `<number><unit>` where unit is `s`, `m`, `h`, `d`
- **Examples**:
  - `15m` - 15 minutes
  - `1h` - 1 hour
  - `24h` - 24 hours
- **Recommended**: `15m` for security

#### `JWT_REFRESH_SECRET`
- **Type**: String
- **Required**: Yes
- **Description**: Secret key for signing refresh tokens
- **Min Length**: 32 characters (recommended)
- **Example**:
  ```
  JWT_REFRESH_SECRET=different-secret-for-refresh-tokens-min-32-chars
  ```

**Note**: Must be different from `JWT_SECRET`

#### `JWT_REFRESH_EXPIRE`
- **Type**: String (Time Duration)
- **Required**: No
- **Default**: `7d`
- **Description**: Refresh token expiration time
- **Recommended**: `7d` to `30d`

### Cloudinary Configuration

#### `CLOUDINARY_CLOUD_NAME`
- **Type**: String
- **Required**: Yes
- **Description**: Your Cloudinary cloud name
- **Where to Find**: Cloudinary Dashboard → Account Details
- **Example**: `CLOUDINARY_CLOUD_NAME=your-cloud-name`

#### `CLOUDINARY_API_KEY`
- **Type**: String
- **Required**: Yes
- **Description**: Cloudinary API key
- **Where to Find**: Cloudinary Dashboard → Account Details
- **Example**: `CLOUDINARY_API_KEY=123456789012345`

#### `CLOUDINARY_API_SECRET`
- **Type**: String
- **Required**: Yes
- **Description**: Cloudinary API secret
- **Where to Find**: Cloudinary Dashboard → Account Details
- **Example**: `CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz`

**Security**: Keep secret, never commit to git

### Email Configuration

#### `EMAIL_HOST`
- **Type**: String
- **Required**: Yes (if email features used)
- **Description**: SMTP server hostname
- **Common Values**:
  - Gmail: `smtp.gmail.com`
  - Outlook: `smtp-mail.outlook.com`
  - SendGrid: `smtp.sendgrid.net`
- **Example**: `EMAIL_HOST=smtp.gmail.com`

#### `EMAIL_PORT`
- **Type**: Number
- **Required**: Yes (if email features used)
- **Description**: SMTP server port
- **Common Values**:
  - `587` - TLS (recommended)
  - `465` - SSL
  - `25` - Unencrypted (not recommended)
- **Example**: `EMAIL_PORT=587`

#### `EMAIL_USER`
- **Type**: String (Email Address)
- **Required**: Yes (if email features used)
- **Description**: Email account username
- **Example**: `EMAIL_USER=notifications@vssane.in`

#### `EMAIL_PASSWORD`
- **Type**: String
- **Required**: Yes (if email features used)
- **Description**: Email account password or app-specific password
- **Example**: `EMAIL_PASSWORD=your-app-specific-password`

**For Gmail**:
1. Enable 2-factor authentication
2. Generate app-specific password
3. Use app password here (not your regular password)

#### `EMAIL_FROM`
- **Type**: String (Email Address)
- **Required**: No
- **Default**: `EMAIL_USER` value
- **Description**: Default "From" email address
- **Example**: `EMAIL_FROM=noreply@vssane.in`

### Frontend Configuration

#### `FRONTEND_URL`
- **Type**: String (URL)
- **Required**: Yes
- **Description**: Frontend application URL (for CORS and redirects)
- **Development**: `http://localhost:3000`
- **Production**: `https://vssane.vercel.app`

### Socket.IO Configuration

#### `SOCKET_PORT`
- **Type**: Number
- **Required**: No
- **Default**: `5001`
- **Description**: Port for Socket.IO server
- **Example**: `SOCKET_PORT=5001`

**Note**: Currently not fully implemented (Phase 4+)

### Redis Configuration (Optional)

#### `REDIS_URL`
- **Type**: String (URL)
- **Required**: No
- **Description**: Redis connection URL
- **Example**: `REDIS_URL=redis://localhost:6379`

**Note**: Currently not implemented (Phase 4+)

#### `REDIS_ENABLED`
- **Type**: Boolean
- **Required**: No
- **Default**: `false`
- **Description**: Enable/disable Redis caching
- **Example**: `REDIS_ENABLED=false`

### Logging Configuration

#### `LOG_LEVEL`
- **Type**: String
- **Required**: No
- **Default**: `info`
- **Values**: `error` | `warn` | `info` | `debug`
- **Description**: Winston logger level
- **Example**: `LOG_LEVEL=debug`

**Levels**:
- `error`: Only errors
- `warn`: Warnings and errors
- `info`: General information (recommended for production)
- `debug`: Verbose logging (development only)

## Frontend Environment Variables

### Required Variables

#### `NEXT_PUBLIC_API_URL`
- **Type**: String (URL)
- **Required**: Yes
- **Description**: Backend API base URL
- **Development**: `http://localhost:5000/api/v1`
- **Production**: `https://your-backend.herokuapp.com/api/v1`

**Important**: Must start with `NEXT_PUBLIC_` to be accessible in browser.

#### `NEXT_PUBLIC_SOCKET_URL`
- **Type**: String (URL)
- **Required**: No (Phase 4+)
- **Description**: Socket.IO server URL
- **Development**: `http://localhost:5001`
- **Production**: `https://your-backend.herokuapp.com`

#### `NEXT_PUBLIC_APP_NAME`
- **Type**: String
- **Required**: No
- **Default**: `V.S Sane & Co Practice Management`
- **Description**: Application name displayed in UI
- **Example**: `NEXT_PUBLIC_APP_NAME=V.S Sane & Co Practice Management`

### Optional Variables

#### `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- **Type**: String
- **Required**: No (if uploading from frontend)
- **Description**: Cloudinary cloud name for direct uploads
- **Example**: `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name`

**Note**: Current implementation uploads through backend, so this is optional.

## Security Best Practices

### 1. Never Commit Secrets

**Bad** ❌:
```env
# .env (committed to git)
JWT_SECRET=actual-secret-key-123456
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/db
```

**Good** ✅:
```env
# .env.example (committed to git)
JWT_SECRET=your-secret-key-change-in-production
MONGODB_URI=mongodb://localhost:27017/vssane

# .env (gitignored)
JWT_SECRET=actual-production-secret-xyzabc123
MONGODB_URI=mongodb+srv://prod:real-password@cluster.mongodb.net/vssane
```

### 2. Use Different Secrets Per Environment

- **Development**: Simple, can be shared with team
- **Staging**: Different from development
- **Production**: Unique, strong, never shared

### 3. Rotate Secrets Regularly

- Change JWT secrets every 3-6 months
- Rotate API keys if compromised
- Update database passwords annually

### 4. Use Strong Secrets

**Weak** ❌:
```env
JWT_SECRET=secret
JWT_SECRET=12345678
```

**Strong** ✅:
```env
JWT_SECRET=a8f5f167f44f4964e6c998dee827110c3bde84f5ae8b5d3d5f5e5c5d5e5f5a5b
```

### 5. Limit Access

- Developers: Read-only access to production secrets
- CI/CD: Only necessary secrets
- Production servers: Environment-specific secrets only

### 6. Use Secret Management Tools

**For Production**:
- AWS Secrets Manager
- HashiCorp Vault
- Google Secret Manager
- Heroku Config Vars
- Vercel Environment Variables

## Environment Examples

### Development (.env)

**Backend**:
```env
# Server
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# Database
MONGODB_URI=mongodb://localhost:27017/vssane
MONGODB_TEST_URI=mongodb://localhost:27017/vssane_test

# JWT (weak secrets OK for dev)
JWT_SECRET=dev-jwt-secret-not-for-production
JWT_EXPIRE=15m
JWT_REFRESH_SECRET=dev-refresh-secret-not-for-production
JWT_REFRESH_EXPIRE=7d

# Cloudinary (dev account)
CLOUDINARY_CLOUD_NAME=dev-cloud
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=dev-api-secret

# Email (local or dev account)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=dev@vssane.in
EMAIL_PASSWORD=dev-app-password
EMAIL_FROM=noreply-dev@vssane.in

# Frontend
FRONTEND_URL=http://localhost:3000

# Logging
LOG_LEVEL=debug
```

**Frontend**:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SOCKET_URL=http://localhost:5001
NEXT_PUBLIC_APP_NAME=V.S Sane & Co (Development)
```

### Production (.env)

**Backend**:
```env
# Server
NODE_ENV=production
PORT=5000

# Database (MongoDB Atlas)
MONGODB_URI=mongodb+srv://prod-user:STRONG-PASSWORD@prod-cluster.mongodb.net/vssane?retryWrites=true&w=majority

# JWT (strong secrets)
JWT_SECRET=a8f5f167f44f4964e6c998dee827110c3bde84f5ae8b5d3d5f5e5c5d5e5f5a5b
JWT_EXPIRE=15m
JWT_REFRESH_SECRET=b9g6g278g55g5075f7d099dff938221d4cef95g6bf9c6e4e6g6f6d6f6g6b6c
JWT_REFRESH_EXPIRE=7d

# Cloudinary (production account)
CLOUDINARY_CLOUD_NAME=vssane-prod
CLOUDINARY_API_KEY=987654321098765
CLOUDINARY_API_SECRET=prod-api-secret-strong-value

# Email (production email service)
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASSWORD=SG.actual-sendgrid-api-key
EMAIL_FROM=noreply@vssane.in

# Frontend
FRONTEND_URL=https://vssane.vercel.app

# Logging
LOG_LEVEL=info
```

**Frontend**:
```env
NEXT_PUBLIC_API_URL=https://vssane-backend.herokuapp.com/api/v1
NEXT_PUBLIC_SOCKET_URL=https://vssane-backend.herokuapp.com
NEXT_PUBLIC_APP_NAME=V.S Sane & Co Practice Management
```

## Checking Environment Variables

### Backend

```typescript
// Check if variable is loaded
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Loaded' : 'Missing');
console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'Loaded' : 'Missing');

// In code
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required');
}
```

### Frontend

```typescript
// Browser console
console.log('API URL:', process.env.NEXT_PUBLIC_API_URL);

// Component
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
if (!apiUrl) {
  console.error('API URL not configured');
}
```

## Troubleshooting

### Variable Not Loading

1. **Check file name**: Must be `.env` (not `.env.txt` or `.env.local.txt`)
2. **Check location**: Must be in correct directory (backend/ or frontend/)
3. **Restart server**: Environment variables are loaded on startup
4. **Check syntax**: `KEY=value` (no spaces around `=`)
5. **Check quotes**: Usually not needed unless value contains spaces

### Variable is Undefined

**Backend**:
```bash
# Check if .env file exists
ls backend/.env

# Check file contents
cat backend/.env | grep JWT_SECRET
```

**Frontend**:
```bash
# Must start with NEXT_PUBLIC_
# Restart dev server after changing .env.local
npm run dev
```

### Production Variables Not Working

- **Heroku**: Use `heroku config:set KEY=value`
- **Vercel**: Set in dashboard under Environment Variables
- **AWS**: Use Parameter Store or Secrets Manager

## Conclusion

Proper environment configuration is crucial for:
- Security (protecting secrets)
- Flexibility (different configs per environment)
- Maintainability (easy to update without code changes)

Always use environment variables for sensitive data and environment-specific configuration.
