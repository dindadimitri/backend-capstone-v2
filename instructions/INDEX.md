# Backend Capstone V2 - Documentation Index

Welcome to Backend Capstone V2! This document serves as a navigation guide for all available documentation.

## 📚 Documentation Files

### Getting Started
1. **[README.md](README.md)**
   - Overview of the project
   - Key changes from V1
   - Setup instructions
   - Project structure

2. **[QUICK_START.md](QUICK_START.md)**
   - Installation steps
   - Environment setup
   - Testing the API with curl examples
   - Troubleshooting guide
   - **👉 Start here if you're new to the project**

### Technical Documentation

3. **[API_CONTRACT.md](API_CONTRACT.md)**
   - Complete API endpoint reference
   - Request/response examples for every endpoint
   - Status codes and error responses
   - Authentication details
   - **👉 Use this when integrating with frontend**

4. **[SCHEMA_MIGRATION.md](SCHEMA_MIGRATION.md)**
   - Detailed schema changes from V1 to V2
   - Migration steps and SQL examples
   - New tables and their purposes
   - Backward compatibility notes
   - Testing checklist
   - **👉 Use this for database setup and migration**

5. **[MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)**
   - File mapping between V1 and V2
   - Breaking changes summary
   - Service layer enhancements
   - Frontend integration checklist
   - Database migration steps
   - **👉 Use this to plan your upgrade**

6. **[IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)**
   - Project structure overview
   - Features implemented
   - File count and organization
   - V1 vs V2 comparison table
   - Next steps and TODO items
   - **👉 Use this to understand what's been built**

## 🚀 Quick Navigation

### I want to...

#### Set up and run the project
→ Read [QUICK_START.md](QUICK_START.md)

#### Integrate with my frontend
→ Read [API_CONTRACT.md](API_CONTRACT.md)

#### Migrate from V1 to V2
→ Read [SCHEMA_MIGRATION.md](SCHEMA_MIGRATION.md) + [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)

#### Understand the project structure
→ Read [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)

#### Know what's different in V2
→ Read [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md)

#### Find a specific API endpoint
→ Search in [API_CONTRACT.md](API_CONTRACT.md)

#### Understand the database schema
→ Read [SCHEMA_MIGRATION.md](SCHEMA_MIGRATION.md)

## 📁 Project Structure

```
backend-capstone-v2/
├── 📖 README.md                    (Overview)
├── 📖 QUICK_START.md               (Setup Guide) ⭐ START HERE
├── 📖 API_CONTRACT.md              (API Reference)
├── 📖 SCHEMA_MIGRATION.md          (Database Guide)
├── 📖 MIGRATION_CHECKLIST.md       (V1→V2 Guide)
├── 📖 IMPLEMENTATION_SUMMARY.md    (What's Built)
├── 📖 INDEX.md                     (This file)
├── 📁 src/
│   ├── server.js                   (Express app entry point)
│   ├── 📁 config/                  (Supabase configuration)
│   ├── 📁 controllers/             (API route handlers)
│   ├── 📁 middleware/              (JWT auth middleware)
│   ├── 📁 routes/                  (Express route definitions)
│   ├── 📁 services/                (Business logic)
│   └── 📁 utils/                   (Utility functions)
├── package.json                    (Dependencies)
├── .env.example                    (Environment template)
└── .gitignore                      (Git ignore rules)
```

## 🔑 Key Features

✅ **Authentication**
- JWT-based user authentication
- Role-based access control (student, mentor, admin)
- Custom JWT middleware

✅ **User Management**
- User profiles with batch assignment
- Learning path tracking
- University and learning group fields
- Profile update functionality

✅ **Group Management**
- Group formation rules
- Worksheet submission and tracking
- 360-degree feedback system
- Deliverable management
- Group invitations with tokens

✅ **Admin Features**
- Batch management
- Batch documentation and timeline
- Batch information/announcements
- Use case management

✅ **Email Service**
- Group invitation emails
- Worksheet feedback emails
- Development mock email support

## 📊 File Summary

| Category | Count | Details |
|----------|-------|---------|
| Services | 8 | Auth, User, Deliverable, Worksheet, Feedback, Group, Admin, Email |
| Controllers | 6 | Auth, User, Deliverable, Worksheet, Feedback, Admin |
| Routes | 4 | Auth, User, Group, Admin |
| Middleware | 1 | JWT Authentication & Authorization |
| Configuration | 1 | Supabase Client |
| Utilities | 1 | Response Formatting |
| Documentation | 7 | README, Quick Start, API Contract, Schema, Migration, Summary, Index |
| **Total** | **29** | Fully functional backend |

## 🔐 Authentication Flow

```
1. User registers → POST /api/auth/register
2. System validates email & creates user
3. User logs in → POST /api/auth/login
4. System returns JWT token
5. User includes token in header → Authorization: Bearer <token>
6. System validates token & processes request
7. User logs out → POST /api/auth/logout
```

## 📋 API Routes Overview

```
Authentication:
  POST /api/auth/login        - User login
  POST /api/auth/register     - User registration
  POST /api/auth/logout       - User logout

User Profile:
  GET  /api/user/profile      - Get user profile
  PUT  /api/user/profile      - Update profile
  GET  /api/user/docs         - Get batch docs
  GET  /api/user/timeline     - Get batch timeline
  GET  /api/user/use-cases    - Get use cases
  GET  /api/user/rules        - Get group rules

Group Features:
  POST /api/group/worksheets              - Submit worksheet
  GET  /api/group/worksheets              - Get user worksheets
  POST /api/group/feedback                - Submit feedback
  GET  /api/group/feedback/status         - Get feedback status
  POST /api/group/deliverables            - Submit deliverable

Admin Features:
  GET  /api/admin/batches                 - List batches
  GET  /api/admin/batches/:id             - Get batch details
  GET  /api/admin/batches/:id/info        - Get batch info
```

## 🛠️ Development Commands

```bash
# Install dependencies
npm install

# Start development server (with auto-reload)
npm run dev

# Start production server
npm start

# Run tests
npm test
```

## 🔧 Environment Variables

```env
SUPABASE_URL              # Supabase project URL
SUPABASE_SERVICE_ROLE_KEY # Service role API key
JWT_SECRET                # JWT signing secret
PORT                      # Server port (default: 3000)
EMAIL_SERVICE             # Email provider (optional)
EMAIL_USER                # Email account (optional)
EMAIL_PASS                # Email password (optional)
EMAIL_FROM                # From address (optional)
```

## ✅ Pre-Launch Checklist

- [ ] Read QUICK_START.md
- [ ] Set up .env file with Supabase credentials
- [ ] Run `npm install`
- [ ] Deploy schema to Supabase
- [ ] Test endpoints with API_CONTRACT.md examples
- [ ] Integrate with frontend using API routes
- [ ] Test authentication flow
- [ ] Verify all database tables exist
- [ ] Test error handling
- [ ] Review MIGRATION_CHECKLIST.md for completeness

## 🔗 External Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Express.js Documentation](https://expressjs.com/)
- [JWT Documentation](https://jwt.io/)
- [Nodemailer Documentation](https://nodemailer.com/)

## 📞 Common Issues & Solutions

### Issue: "Missing SUPABASE_URL"
**Solution:** Check .env file is created and variables are set correctly

### Issue: Database connection errors
**Solution:** Verify Supabase project is active and has all required tables

### Issue: Authentication failures
**Solution:** Check JWT_SECRET is set and token format is correct

→ See QUICK_START.md for more troubleshooting

## 🎯 Next Steps

1. **Immediate:** Read QUICK_START.md and set up the project
2. **Short-term:** Review API_CONTRACT.md and test endpoints
3. **Development:** Integrate with frontend using API routes
4. **Migration:** Follow MIGRATION_CHECKLIST.md for V1→V2 upgrade
5. **Enhancement:** Check IMPLEMENTATION_SUMMARY.md for TODO items

## 📝 Document Versions

- Backend Capstone V2
- Documentation Index: 1.0
- Last Updated: January 15, 2025

---

**Happy Coding! 🚀**

If you have questions, start with the [QUICK_START.md](QUICK_START.md) file and work through the documentation in order.
