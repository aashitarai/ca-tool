# Troubleshooting Guide

This guide helps you diagnose and fix common issues in the V.S Sane & Co Practice Management System.

## Table of Contents

1. [Installation Issues](#installation-issues)
2. [Backend Issues](#backend-issues)
3. [Frontend Issues](#frontend-issues)
4. [Database Issues](#database-issues)
5. [Authentication Issues](#authentication-issues)
6. [File Upload Issues](#file-upload-issues)
7. [Performance Issues](#performance-issues)
8. [Production Issues](#production-issues)

## Installation Issues

### Issue: npm install fails

**Symptoms**:
```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**Solution**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install

# If still fails, use legacy peer deps
npm install --legacy-peer-deps
```

### Issue: Node version incompatibility

**Symptoms**:
```
Error: The engine "node" is incompatible with this module
```

**Solution**:
```bash
# Check current version
node --version

# Install Node 20+
# Using nvm (recommended)
nvm install 20
nvm use 20

# Or download from nodejs.org
```

### Issue: Port already in use

**Symptoms**:
```
Error: listen EADDRINUSE: address already in use :::3000
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution**:

**On Windows**:
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or start on different port
PORT=3001 npm run dev
```

**On macOS/Linux**:
```bash
# Find and kill process
lsof -ti:3000 | xargs kill -9

# Or start on different port
PORT=3001 npm run dev
```

## Backend Issues

### Issue: Server won't start

**Symptoms**:
```
Error: Cannot find module './dist/server.js'
```

**Solution**:
```bash
cd backend

# Build TypeScript
npm run build

# Start server
npm start

# For development
npm run dev
```

### Issue: MongoDB connection failed

**Symptoms**:
```
MongooseServerSelectionError: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions**:

**For Local MongoDB**:
```bash
# Check if MongoDB is running
# Windows
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Verify connection
mongosh
```

**For MongoDB Atlas**:
1. Check connection string in `.env`
2. Verify IP is whitelisted in MongoDB Atlas
3. Check username/password are correct
4. Ensure `vssane` database exists

### Issue: JWT_SECRET not defined

**Symptoms**:
```
Error: JWT_SECRET is not defined
```

**Solution**:
```bash
# Ensure .env file exists in backend directory
cd backend
ls .env

# If not, copy from example
cp .env.example .env

# Edit .env and add secrets
JWT_SECRET=your-secret-key-at-least-32-characters-long
JWT_REFRESH_SECRET=another-secret-key-for-refresh-token
```

### Issue: CORS errors

**Symptoms**:
```
Access to XMLHttpRequest has been blocked by CORS policy
```

**Solution**:

Edit `backend/src/server.ts`:
```typescript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
```

Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL.

### Issue: Cloudinary upload fails

**Symptoms**:
```
Error: Must supply api_key
```

**Solution**:

1. Check `.env` has Cloudinary credentials:
```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

2. Verify credentials are correct (check Cloudinary dashboard)

3. Ensure `backend/src/config/cloudinary.ts` is properly configured

## Frontend Issues

### Issue: Page not found (404)

**Symptoms**:
- Blank page or 404 error
- Routes not working

**Solution**:

1. Check route file exists:
```bash
# Correct structure
app/(dashboard)/clients/page.tsx  # /clients route
app/(auth)/login/page.tsx         # /login route
```

2. Verify route group syntax:
```typescript
// Correct
app/(dashboard)/clients/page.tsx

// Incorrect (missing page.tsx)
app/(dashboard)/clients/
```

3. Clear Next.js cache:
```bash
cd frontend
rm -rf .next
npm run dev
```

### Issue: API calls failing

**Symptoms**:
```
Error: Network Error
Error: Request failed with status code 500
```

**Solution**:

1. Check `NEXT_PUBLIC_API_URL` in `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

2. Verify backend is running:
```bash
curl http://localhost:5000/health
```

3. Check browser console for detailed error

4. Verify API client configuration in `lib/api.ts`

### Issue: Hydration errors

**Symptoms**:
```
Error: Hydration failed because the initial UI does not match
```

**Solution**:

1. Don't use browser-only APIs in Server Components:
```typescript
// Bad - causes hydration error
const Component = () => {
  const data = localStorage.getItem('key');
  return <div>{data}</div>;
};

// Good - use client component
'use client';
import { useEffect, useState } from 'react';

const Component = () => {
  const [data, setData] = useState('');

  useEffect(() => {
    setData(localStorage.getItem('key') || '');
  }, []);

  return <div>{data}</div>;
};
```

2. Ensure server and client render the same HTML

3. Check for random IDs or timestamps

### Issue: Environment variables not working

**Symptoms**:
- `process.env.NEXT_PUBLIC_API_URL` is undefined
- Features not working

**Solution**:

1. Verify `.env.local` exists in frontend directory

2. Ensure variables start with `NEXT_PUBLIC_`:
```env
# Correct - accessible in browser
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1

# Incorrect - only available server-side
API_URL=http://localhost:5000/api/v1
```

3. Restart development server after changing .env:
```bash
# Stop server (Ctrl+C)
# Start again
npm run dev
```

## Database Issues

### Issue: Duplicate key error

**Symptoms**:
```
E11000 duplicate key error collection
```

**Solution**:

1. Check if document already exists:
```javascript
// Find duplicate
db.users.find({ email: "duplicate@email.com" })
```

2. Remove duplicate:
```javascript
// Delete by ID
db.users.deleteOne({ _id: ObjectId("duplicate-id") })
```

3. If migrating data, drop indexes first:
```javascript
db.users.dropIndex("email_1")
// Import data
db.users.createIndex({ email: 1 }, { unique: true })
```

### Issue: Slow queries

**Symptoms**:
- API responses taking > 2 seconds
- High CPU usage

**Solution**:

1. Check if indexes exist:
```javascript
db.users.getIndexes()
db.clients.getIndexes()
db.tasks.getIndexes()
```

2. Create missing indexes:
```javascript
db.users.createIndex({ email: 1 })
db.clients.createIndex({ companyName: 1 })
db.tasks.createIndex({ status: 1 })
db.tasks.createIndex({ assignedTo: 1 })
```

3. Use explain() to analyze queries:
```javascript
db.users.find({ role: "admin" }).explain("executionStats")
```

4. Add select() to limit fields:
```typescript
// Before (slow - returns all fields)
User.find({ role: 'admin' });

// After (fast - only needed fields)
User.find({ role: 'admin' })
  .select('firstName lastName email');
```

### Issue: Database connection pool exhausted

**Symptoms**:
```
MongoError: connection pool exhausted
```

**Solution**:

1. Increase pool size in `database.ts`:
```typescript
mongoose.connect(mongoURI, {
  maxPoolSize: 10  // Default is 5
});
```

2. Ensure connections are properly closed

3. Check for memory leaks

## Authentication Issues

### Issue: Token expired

**Symptoms**:
```
401 Unauthorized
Error: Invalid or expired token
```

**Solution**:

1. **If access token expired** (normal behavior):
   - Frontend should automatically refresh token
   - Check if refresh token logic is working

2. **If refresh token expired**:
   - User must login again
   - This is expected after 7 days

3. **Check token expiration times**:
```env
# backend/.env
JWT_EXPIRE=15m        # Access token
JWT_REFRESH_EXPIRE=7d # Refresh token
```

### Issue: Cannot login

**Symptoms**:
```
Error: Invalid email or password
```

**Solution**:

1. Verify user exists:
```javascript
db.users.findOne({ email: "user@example.com" })
```

2. Check user status:
```javascript
// User must be 'active'
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { status: 'active' } }
)
```

3. Reset password (if forgotten):
```javascript
// Hash new password using bcrypt
const bcrypt = require('bcryptjs');
const hashedPassword = await bcrypt.hash('newPassword123', 10);

db.users.updateOne(
  { email: "user@example.com" },
  { $set: { password: hashedPassword } }
)
```

### Issue: Token not being sent

**Symptoms**:
- 401 errors even after login
- Token is null/undefined

**Solution**:

1. Check token is stored correctly:
```typescript
// After login
sessionStorage.setItem('token', accessToken);
localStorage.setItem('user', JSON.stringify(user));
```

2. Verify API client adds token to requests:
```typescript
// lib/api.ts
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

3. Check browser's Application tab → Storage

## File Upload Issues

### Issue: File upload fails

**Symptoms**:
```
Error: File too large
Error: Invalid file type
```

**Solution**:

1. **File too large**:

Check limits in `backend/src/middleware/upload.ts`:
```typescript
export const uploadDocument = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
}).single('document');
```

Increase if needed (not recommended > 10MB)

2. **Invalid file type**:

Add file type to allowed list:
```typescript
const documentFileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|doc|docx|xls|xlsx|csv|txt|jpg|jpeg|png/;
  // Add more: |ppt|pptx
  const extname = allowedTypes.test(file.originalname.toLowerCase());
  if (extname) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};
```

### Issue: Cloudinary upload timeout

**Symptoms**:
```
Error: Request timeout
```

**Solution**:

1. Check internet connection
2. Try with smaller file first
3. Check Cloudinary account status
4. Verify Cloudinary credentials

### Issue: File not appearing after upload

**Symptoms**:
- Upload succeeds but file not in list
- No errors shown

**Solution**:

1. Check if document was saved to database:
```javascript
db.clients.findOne(
  { _id: clientId },
  { documents: 1 }
)
```

2. Verify Cloudinary URL is being saved

3. Check frontend is refreshing data after upload

## Performance Issues

### Issue: Slow page load

**Symptoms**:
- Pages take > 3 seconds to load
- Sluggish user experience

**Solutions**:

**Frontend**:
```bash
# Build for production and analyze
cd frontend
npm run build

# Check bundle size
# Look for large dependencies
```

**Backend**:
```typescript
// Add pagination
const clients = await Client.find(query)
  .limit(10)      // Limit results
  .skip((page - 1) * 10)
  .select('companyName contactPerson status'); // Select only needed fields
```

**Database**:
- Add indexes (see Database Issues above)
- Use lean() for read-only operations
- Avoid populating unnecessary references

### Issue: High memory usage

**Symptoms**:
- Server crashes with out of memory error
- Slow performance

**Solution**:

1. **Check for memory leaks**:
```bash
# Monitor memory
node --inspect backend/dist/server.js

# Use Chrome DevTools to profile
```

2. **Limit query results**:
```typescript
// Bad - loads all documents into memory
const allClients = await Client.find();

// Good - use pagination
const clients = await Client.find().limit(50);
```

3. **Use streams for large data**:
```typescript
const stream = Client.find().cursor();

for await (const doc of stream) {
  // Process one at a time
}
```

## Production Issues

### Issue: Environment variables not working in production

**Symptoms**:
- Features work locally but not in production
- Undefined environment variables

**Solution**:

**Vercel (Frontend)**:
1. Go to Project Settings → Environment Variables
2. Add all `NEXT_PUBLIC_*` variables
3. Redeploy

**Heroku (Backend)**:
```bash
# Check current config
heroku config

# Set variable
heroku config:set VARIABLE_NAME=value

# Restart
heroku restart
```

### Issue: 502 Bad Gateway

**Symptoms**:
- Backend returns 502 error
- App crashes after deploy

**Solution**:

1. Check Heroku logs:
```bash
heroku logs --tail
```

2. Common causes:
   - App not binding to correct PORT
   - Startup script fails
   - Database connection fails

3. Verify Procfile:
```
web: npm start
```

4. Ensure PORT is used from environment:
```typescript
const PORT = process.env.PORT || 5000;
```

### Issue: CORS errors in production

**Symptoms**:
- Frontend can't access backend API
- CORS policy errors

**Solution**:

Update CORS configuration:
```typescript
// backend/src/server.ts
app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    'https://your-domain.vercel.app',
    'https://www.vssane.com'
  ],
  credentials: true
}));
```

Ensure `FRONTEND_URL` environment variable is set correctly in production.

## Getting Help

If you're still experiencing issues:

1. **Check Logs**:
   - Backend: `heroku logs --tail` or check server console
   - Frontend: Browser console (F12)
   - Database: MongoDB Atlas logs

2. **Enable Debug Mode**:
```env
# backend/.env
LOG_LEVEL=debug
```

3. **Create Minimal Reproduction**:
   - Isolate the issue
   - Remove unrelated code
   - Test with fresh data

4. **Search for Similar Issues**:
   - Check GitHub issues
   - Search Stack Overflow
   - Review documentation

5. **Contact Support**:
   - Provide error messages
   - Share relevant logs
   - Describe steps to reproduce

## Common Error Codes

| Code | Meaning | Common Cause |
|------|---------|-------------|
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate entry |
| 500 | Internal Server Error | Server-side bug |
| 502 | Bad Gateway | Server not responding |
| 503 | Service Unavailable | Server overloaded |

## Prevention Tips

1. **Use TypeScript** - Catch errors before runtime
2. **Validate Input** - Use Zod schemas
3. **Handle Errors** - Implement try-catch blocks
4. **Add Logging** - Use Winston logger
5. **Write Tests** - Catch bugs early
6. **Monitor Production** - Use monitoring tools
7. **Regular Backups** - Prevent data loss
8. **Update Dependencies** - Fix security issues
9. **Code Reviews** - Catch issues before deployment
10. **Documentation** - Keep docs up to date

## Conclusion

This troubleshooting guide covers the most common issues. For complex problems, review the specific component documentation or contact the development team.
