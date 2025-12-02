# Production Deployment Guide

This guide provides step-by-step instructions for deploying the V.S Sane & Co Practice Management System to production.

## Table of Contents

1. [Deployment Options](#deployment-options)
2. [Pre-Deployment Checklist](#pre-deployment-checklist)
3. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
4. [Backend Deployment (Heroku)](#backend-deployment-heroku)
5. [Database Setup (MongoDB Atlas)](#database-setup-mongodb-atlas)
6. [SSL Certificate Setup](#ssl-certificate-setup)
7. [Environment Variables](#environment-variables)
8. [Post-Deployment](#post-deployment)
9. [Monitoring & Maintenance](#monitoring--maintenance)
10. [Rollback Procedure](#rollback-procedure)

## Deployment Options

### Recommended Stack

| Component | Service | Why |
|-----------|---------|-----|
| **Frontend** | Vercel | Next.js optimized, automatic deployments, global CDN |
| **Backend** | Heroku / AWS EC2 | Easy setup, scalable, good for Node.js |
| **Database** | MongoDB Atlas | Managed service, automatic backups, scalable |
| **File Storage** | Cloudinary | Already integrated, CDN, transformations |
| **SSL** | Let's Encrypt / Cloudflare | Free SSL certificates |
| **Monitoring** | PM2 / New Relic | Process management, performance monitoring |

### Alternative Options

- **Frontend**: Netlify, AWS Amplify, DigitalOcean App Platform
- **Backend**: AWS EC2, DigitalOcean Droplets, Google Cloud Run
- **Database**: Self-hosted MongoDB, AWS DocumentDB

## Pre-Deployment Checklist

### Code Preparation

- [ ] All features tested locally
- [ ] All tests passing
- [ ] No console.log statements in production code
- [ ] Error handling implemented
- [ ] Input validation in place
- [ ] Security best practices followed
- [ ] Code committed to Git
- [ ] Environment variables documented

### Security Checklist

- [ ] Change default JWT secrets
- [ ] Use strong passwords
- [ ] Enable HTTPS
- [ ] Configure CORS properly
- [ ] Rate limiting enabled
- [ ] Input sanitization implemented
- [ ] SQL/NoSQL injection prevention
- [ ] XSS protection enabled
- [ ] Security headers configured (Helmet.js)

### Database Checklist

- [ ] Database backed up
- [ ] Indexes created
- [ ] Migration scripts ready
- [ ] Seed data prepared (if needed)

## Frontend Deployment (Vercel)

### Step 1: Prepare Repository

```bash
# Ensure code is committed
git add .
git commit -m "Prepare for deployment"
git push origin main
```

### Step 2: Create Vercel Account

1. Go to https://vercel.com
2. Sign up with GitHub
3. Authorize Vercel to access your repositories

### Step 3: Deploy Frontend

1. Click "New Project"
2. Import your repository
3. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

4. Add Environment Variables:
   ```env
   NEXT_PUBLIC_API_URL=https://your-backend-url.herokuapp.com/api/v1
   NEXT_PUBLIC_SOCKET_URL=https://your-backend-url.herokuapp.com
   NEXT_PUBLIC_APP_NAME=V.S Sane & Co Practice Management
   ```

5. Click "Deploy"

### Step 4: Configure Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your domain: `www.vssane.com`
3. Configure DNS with your domain registrar:
   ```
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

### Vercel Configuration File

Create `frontend/vercel.json`:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/$1"
    }
  ]
}
```

## Backend Deployment (Heroku)

### Step 1: Install Heroku CLI

```bash
# Install Heroku CLI
# macOS
brew tap heroku/brew && brew install heroku

# Windows
# Download from: https://devcenter.heroku.com/articles/heroku-cli

# Verify installation
heroku --version
```

### Step 2: Create Heroku App

```bash
# Login to Heroku
heroku login

# Create new app
heroku create vssane-backend

# Add to Git remote
git remote add heroku https://git.heroku.com/vssane-backend.git
```

### Step 3: Configure Environment Variables

```bash
heroku config:set NODE_ENV=production
heroku config:set PORT=5000
heroku config:set MONGODB_URI=your-mongodb-atlas-connection-string
heroku config:set JWT_SECRET=your-production-jwt-secret
heroku config:set JWT_REFRESH_SECRET=your-production-refresh-secret
heroku config:set JWT_EXPIRE=15m
heroku config:set JWT_REFRESH_EXPIRE=7d
heroku config:set CLOUDINARY_CLOUD_NAME=your-cloud-name
heroku config:set CLOUDINARY_API_KEY=your-api-key
heroku config:set CLOUDINARY_API_SECRET=your-api-secret
heroku config:set FRONTEND_URL=https://your-frontend-url.vercel.app
heroku config:set EMAIL_HOST=smtp.gmail.com
heroku config:set EMAIL_PORT=587
heroku config:set EMAIL_USER=your-email@gmail.com
heroku config:set EMAIL_PASSWORD=your-app-password
heroku config:set EMAIL_FROM=noreply@vssane.in
```

### Step 4: Configure Procfile

Create `backend/Procfile`:

```
web: npm start
```

### Step 5: Deploy to Heroku

```bash
# From project root
cd backend

# Deploy backend only
git subtree push --prefix backend heroku main

# Or if deploying from backend folder
git push heroku main
```

### Step 6: Verify Deployment

```bash
# View logs
heroku logs --tail

# Open app in browser
heroku open
```

## Database Setup (MongoDB Atlas)

### Step 1: Create MongoDB Atlas Account

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free tier
3. Create a new cluster

### Step 2: Configure Cluster

1. **Choose Provider**: AWS / Google Cloud / Azure
2. **Region**: Choose closest to your users
3. **Cluster Tier**: M0 (Free) or M10+ (Production)
4. **Cluster Name**: `vssane-cluster`

### Step 3: Create Database User

1. Go to Database Access
2. Add New Database User
3. Username: `vssane-admin`
4. Password: Generate secure password
5. Permissions: `Atlas admin` or `Read and write to any database`

### Step 4: Configure Network Access

1. Go to Network Access
2. Add IP Address
3. Options:
   - **Allow Access from Anywhere**: `0.0.0.0/0` (for Heroku)
   - **Or** add specific IP addresses

### Step 5: Get Connection String

1. Go to Clusters → Connect
2. Choose "Connect your application"
3. Copy connection string:
   ```
   mongodb+srv://vssane-admin:<password>@vssane-cluster.xxxxx.mongodb.net/vssane?retryWrites=true&w=majority
   ```
4. Replace `<password>` with actual password
5. Add to environment variables

### Step 6: Create Indexes

Connect to database and create indexes:

```javascript
// Connect using MongoDB Compass or mongosh
use vssane

// Create indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.clients.createIndex({ companyName: 1 }, { unique: true })
db.tasks.createIndex({ taskId: 1 }, { unique: true })
db.tasks.createIndex({ status: 1 })
db.tasks.createIndex({ assignedTo: 1 })
```

## SSL Certificate Setup

### Option 1: Cloudflare (Recommended)

1. Sign up at https://cloudflare.com
2. Add your domain
3. Update nameservers at your domain registrar
4. Enable SSL/TLS → Full (strict)
5. Configure page rules for HTTPS redirect

### Option 2: Let's Encrypt (for custom server)

```bash
# Install Certbot
sudo apt-get install certbot

# Get certificate
sudo certbot certonly --standalone -d vssane.com -d www.vssane.com

# Renew certificate (setup cron job)
sudo certbot renew --dry-run
```

## Environment Variables

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=https://vssane-backend.herokuapp.com/api/v1
NEXT_PUBLIC_SOCKET_URL=https://vssane-backend.herokuapp.com
NEXT_PUBLIC_APP_NAME=V.S Sane & Co Practice Management
```

### Backend (.env)

```env
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/vssane?retryWrites=true&w=majority

# JWT
JWT_SECRET=complex-random-string-for-production-at-least-32-chars
JWT_EXPIRE=15m
JWT_REFRESH_SECRET=another-complex-random-string-for-refresh-token
JWT_REFRESH_EXPIRE=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-production-cloud-name
CLOUDINARY_API_KEY=your-production-api-key
CLOUDINARY_API_SECRET=your-production-api-secret

# Frontend
FRONTEND_URL=https://vssane.vercel.app

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=notifications@vssane.in
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=noreply@vssane.in

# Optional
SOCKET_PORT=5001
REDIS_URL=redis://your-redis-url
REDIS_ENABLED=false
```

## Post-Deployment

### 1. Smoke Testing

Test critical functionality:

```bash
# Health check
curl https://your-backend.herokuapp.com/health

# API endpoint
curl https://your-backend.herokuapp.com/api/v1

# Frontend
curl https://your-frontend.vercel.app
```

### 2. Create First Admin User

1. Visit frontend: https://your-frontend.vercel.app
2. Go to /register
3. Create admin user
4. Verify email works
5. Login and test features

### 3. Configure Settings

Login as admin and configure:
- Organization details
- Attendance policy
- Leave policy
- Notification preferences

### 4. Import Data (if migrating)

```bash
# Export from old system
mongodump --uri="old-connection-string" --out=backup

# Import to new system
mongorestore --uri="new-connection-string" backup/
```

## Monitoring & Maintenance

### Backend Monitoring

**Using PM2 (if on VPS)**:

```bash
# Install PM2
npm install -g pm2

# Start app
pm2 start dist/server.js --name vssane-backend

# Monitor
pm2 monit

# View logs
pm2 logs

# Restart
pm2 restart vssane-backend
```

**Using Heroku Logs**:

```bash
heroku logs --tail
```

### Database Monitoring

1. MongoDB Atlas Dashboard
2. Monitor:
   - Query performance
   - Connection count
   - Disk usage
   - Index usage

### Uptime Monitoring

Use services like:
- **UptimeRobot**: Free uptime monitoring
- **Pingdom**: Advanced monitoring
- **StatusCake**: Free and paid plans

Setup checks for:
- Frontend URL
- Backend API health endpoint
- Database connectivity

### Error Tracking

Consider integrating:
- **Sentry**: Error tracking and reporting
- **Rollbar**: Real-time error monitoring
- **LogRocket**: Session replay

### Performance Monitoring

Tools:
- **New Relic**: APM (Application Performance Monitoring)
- **Datadog**: Infrastructure monitoring
- **Google Analytics**: User analytics

## Backup Strategy

### Automated Backups

**MongoDB Atlas**:
- Enabled by default
- Continuous backups
- Point-in-time recovery
- Retention: 7 days (free tier) to 35 days (paid)

**Manual Backup**:

```bash
# Backup command
mongodump --uri="your-mongodb-atlas-uri" --out=backup/$(date +%Y%m%d)

# Compress
tar -czf backup-$(date +%Y%m%d).tar.gz backup/$(date +%Y%m%d)

# Upload to cloud storage (AWS S3, Google Cloud, etc.)
```

### Schedule Backups

Create cron job for daily backups:

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /path/to/backup-script.sh
```

## Rollback Procedure

### Frontend Rollback (Vercel)

1. Go to Vercel Dashboard
2. Select Project → Deployments
3. Find previous working deployment
4. Click "Promote to Production"

### Backend Rollback (Heroku)

```bash
# View releases
heroku releases

# Rollback to previous version
heroku rollback v42

# Or specific release
heroku releases:rollback v40
```

### Database Rollback

```bash
# Restore from backup
mongorestore --uri="your-mongodb-uri" --drop backup/20241201/vssane
```

## Scaling

### Frontend Scaling

- **Vercel**: Automatically scales
- No configuration needed

### Backend Scaling

**Heroku**:

```bash
# Scale dynos
heroku ps:scale web=2

# Upgrade dyno type
heroku ps:type hobby
heroku ps:type standard-1x
```

**Custom Server**:
- Use PM2 cluster mode
- Setup load balancer (nginx)
- Add more server instances

### Database Scaling

**MongoDB Atlas**:
1. Upgrade cluster tier
2. Enable sharding (for large datasets)
3. Add read replicas

## Security Hardening

### 1. Enable Rate Limiting

Already implemented in code. Verify it's active:

```typescript
// backend/src/server.ts
app.use('/api/', limiter);
```

### 2. Configure Security Headers

Helmet.js is configured. Verify:

```bash
curl -I https://your-backend.herokuapp.com
```

Should see headers like:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`

### 3. Setup Web Application Firewall

Use Cloudflare's WAF to protect against:
- DDoS attacks
- SQL injection
- XSS attacks

### 4. Regular Updates

```bash
# Check for vulnerabilities
npm audit

# Update dependencies
npm update

# Fix vulnerabilities
npm audit fix
```

## Troubleshooting Common Issues

### Issue: Build Fails

```bash
# Check build logs
heroku logs --tail

# Common fixes:
# 1. Ensure all dependencies are in package.json
# 2. Check Node version compatibility
# 3. Verify build scripts
```

### Issue: Database Connection Timeout

- Verify MongoDB Atlas network access
- Check connection string
- Ensure database user has correct permissions

### Issue: CORS Errors

Update CORS configuration:

```typescript
// backend/src/server.ts
app.use(cors({
  origin: [
    'https://your-frontend.vercel.app',
    'https://www.vssane.com'
  ],
  credentials: true
}));
```

## Cost Estimation

### Free Tier (Development/Small Teams)

- **Frontend (Vercel)**: Free
- **Backend (Heroku)**: Free (hobby dyno, sleeps after 30 min inactivity)
- **Database (MongoDB Atlas)**: Free (512MB storage)
- **File Storage (Cloudinary)**: Free (25GB storage, 25GB bandwidth)
- **SSL**: Free (Cloudflare or Let's Encrypt)

**Total**: $0/month

### Production (Small Business)

- **Frontend (Vercel)**: $20/month (Pro plan)
- **Backend (Heroku)**: $25/month (Hobby dyno, always on)
- **Database (MongoDB Atlas)**: $57/month (M10 cluster, 10GB storage)
- **File Storage (Cloudinary)**: $89/month (Plus plan, 75GB storage)
- **Monitoring (New Relic)**: Free tier or $99/month

**Total**: ~$191-290/month

### Production (Medium Business)

- **Frontend (Vercel)**: $20/month
- **Backend (AWS EC2)**: $40/month (t3.medium)
- **Database (MongoDB Atlas)**: $147/month (M30 cluster, 40GB storage)
- **File Storage (Cloudinary)**: $224/month (Advanced plan)
- **Monitoring & Tools**: $150/month

**Total**: ~$581/month

## Support & Maintenance

After deployment, plan for:

1. **Regular Updates**: Security patches, dependency updates
2. **Feature Additions**: Based on user feedback
3. **Performance Optimization**: As usage grows
4. **Backup Verification**: Regular restore testing
5. **Security Audits**: Quarterly security reviews
6. **User Training**: Documentation and support

## Conclusion

This deployment guide provides a comprehensive path to production. Start with the free tier for testing, then scale as needed based on usage and business requirements.

For any issues during deployment, refer to the [Troubleshooting Guide](./TROUBLESHOOTING.md) or contact support.
