# Quick Start Guide - Backend Capstone V2

## Prerequisites
- Node.js 14+ installed
- Supabase account with the new schema deployed
- npm or yarn package manager

## Installation Steps

### 1. Navigate to the project directory
```bash
cd "d:\decey\Semester 5\BACKEND-CAPSTONE\backend-capstone-v2"
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup environment variables
```bash
# Copy the example environment file
copy .env.example .env

# Edit .env with your configuration
# Required variables:
# - SUPABASE_URL: Your Supabase project URL
# - SUPABASE_SERVICE_ROLE_KEY: Your Supabase service role key
# - JWT_SECRET: A secure secret for JWT signing
# - PORT: Server port (default: 3000)
```

### 4. Verify Supabase Configuration
Make sure your Supabase project has all the required tables from the schema:
- batches
- users
- capstone_groups
- capstone_group_member
- capstone_group_deliverables
- capstone_group_invitation
- capstone_group_rules
- capstone_360_feedback
- capstone_worksheets
- capstone_timeline
- capstone_docs
- capstone_information
- capstone_use_case
- learning_paths

### 5. Start the development server
```bash
npm run dev
```

The server will start at `http://localhost:3000` (or your configured PORT)

## Testing the API

### 1. Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "batch_id": "batch-001"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 3. Use the token to access protected endpoints
```bash
curl -X GET http://localhost:3000/api/user/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Project Structure
```
src/
├── config/              # Supabase configuration
├── controllers/         # API request handlers
├── middleware/          # Auth middleware
├── routes/              # API route definitions
├── services/            # Business logic
└── utils/               # Utility functions
```

## Available Scripts

- `npm run dev` - Start development server with nodemon (auto-restart on changes)
- `npm start` - Start production server
- `npm test` - Run tests (not yet configured)

## Key Differences from V1

1. **User ID Format**
   - V1: `users_source_id` (FUIxxxx)
   - V2: `id` (UUID)

2. **Batch Management**
   - V1: Hardcoded batch_id
   - V2: Explicit batch assignment during registration

3. **New Features**
   - Group invitations with tokens
   - 360-degree feedback system
   - Group formation rules
   - Batch timeline and documentation
   - Learning paths management

## Troubleshooting

### "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY"
- Check your `.env` file
- Ensure variables are set correctly
- Restart the server after updating `.env`

### Database connection errors
- Verify Supabase project is active
- Check that all required tables exist
- Ensure service role key has proper permissions

### Token validation errors
- Ensure JWT_SECRET is set in .env
- Check token format: `Bearer <token>`
- Verify token hasn't expired

## Documentation Files

- **API_CONTRACT.md** - Complete API endpoint documentation with request/response examples
- **SCHEMA_MIGRATION.md** - Detailed guide for migrating from V1 to V2
- **IMPLEMENTATION_SUMMARY.md** - Overview of what's been implemented
- **README.md** - General project information

## Next Steps

1. Deploy the schema to your Supabase instance
2. Configure environment variables
3. Test API endpoints using the curl examples above
4. Integrate with your frontend
5. Implement additional features as needed

## Support

For issues or questions:
1. Check the API_CONTRACT.md for endpoint details
2. Review SCHEMA_MIGRATION.md for database structure
3. Check console output for detailed error messages
4. Verify environment variables are correctly set

## Production Deployment

Before deploying to production:
1. Change JWT_SECRET to a strong random value
2. Review all error messages for sensitive information
3. Set appropriate CORS origins
4. Enable HTTPS for all connections
5. Implement request validation
6. Add rate limiting
7. Set up logging and monitoring
