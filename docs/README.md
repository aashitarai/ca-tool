# V.S Sane & Co Practice Management - Documentation

Welcome to the complete documentation for the V.S Sane & Co Practice Management System.

## 📚 Documentation Overview

This documentation is organized into the following sections:

### Getting Started
- **[Getting Started Guide](./GETTING_STARTED.md)** - Complete installation and setup instructions
- **[Troubleshooting](./TROUBLESHOOTING.md)** - Common issues and solutions

### Architecture & Design
- **[System Architecture](./ARCHITECTURE.md)** - Overall system design and architecture
- **[Frontend Guide](./FRONTEND.md)** - Frontend architecture, components, and development
- **[Backend Guide](./BACKEND.md)** - Backend architecture, APIs, and development
- **[Database Schema](./DATABASE.md)** - Data models and relationships

### API Reference
- **[API Documentation](./API_DOCUMENTATION.md)** - Complete REST API reference

### Deployment
- **[Deployment Guide](./DEPLOYMENT.md)** - Production deployment instructions
- **[Environment Configuration](./ENVIRONMENT.md)** - Environment variables and configuration

## 🎯 Quick Links

- **Live Application**: [Configure your domain]
- **Backend API**: `http://localhost:5000/api/v1` (development)
- **Frontend**: `http://localhost:3000` (development)
- **MongoDB**: MongoDB Atlas or local instance
- **File Storage**: Cloudinary

## 📋 Project Information

**Project Name**: V.S Sane & Co Practice Management System
**Version**: 1.0.0
**Status**: Phase 2-3 Complete (~45%)
**Tech Stack**: Next.js 14, Node.js, Express, MongoDB, TypeScript

## 🚀 Quick Start

```bash
# Clone repository
git clone [repository-url]
cd ca-tool

# Install dependencies
npm install

# Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
# Edit .env files with your credentials

# Start development servers
npm run dev
```

Visit `http://localhost:3000` to access the application.

## 📖 What's Inside

This practice management system includes:

- **User Management** - 6 role-based access levels
- **Attendance System** - Punch in/out with geolocation tracking
- **Leave Management** - 6 leave types with approval workflow
- **Client Management** - Client database with DSC/License tracking
- **Task Management** - Kanban-style task boards with assignments
- **Document Management** - Cloudinary-based file storage
- **Compliance Tracking** - Deadline monitoring and alerts
- **Notice Board** - Internal announcements
- **Calendar** - Event and compliance calendar

## 🛠️ Technology Stack

### Frontend
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- shadcn/ui components
- React Hook Form + Zod validation

### Backend
- Node.js 20+
- Express.js
- TypeScript
- MongoDB with Mongoose
- JWT authentication
- Cloudinary file storage

### DevOps
- Git for version control
- npm for package management
- Nodemon for development
- Winston for logging

## 📞 Support

For questions or issues:
1. Check the [Troubleshooting Guide](./TROUBLESHOOTING.md)
2. Review relevant documentation sections
3. Contact the development team

## 📄 License

MIT License - See LICENSE file for details
