# Capstone Backend V2

Updated backend implementation aligned with the new schema structure.

## Key Changes from V1

### Schema Updates
- **Users Table**: Removed `users_source_id`, added `batch_id`, `learning_path`, `learning_path_id`, `university`, `learning_group`
- **Batches Table**: New table for batch management with id, name, start_date, end_date
- **Capstone Groups**: Added relationships to batches and use cases
- **Capstone Group Deliverables**: Updated with new structure (PROJECT_PLAN, FINAL_REPORT, VIDEO_PRESENTATION)
- **360 Feedback**: New table for 360-degree feedback system
- **Capstone Worksheets**: Updated structure with batch_id and status enum values
- **Capstone Group Invitation**: New table for group invitations
- **Capstone Group Rules**: New table for group formation rules
- **Capstone Timeline**: New table for batch timelines
- **Capstone Docs**: New table for batch documentation
- **Capstone Information**: New table for batch information
- **Learning Paths**: New table for learning path management
- **Capstone Use Case**: New table for use case management

## Setup

1. Copy `.env.example` to `.env` and fill in your Supabase credentials
2. Install dependencies: `npm install`
3. Start dev server: `npm run dev`

## API Routes

- `/api/auth` - Authentication (login, register, logout)
- `/api/user` - User profile and information
- `/api/group` - Group management, worksheets, feedback, deliverables
- `/api/admin` - Admin operations

## Project Structure

```
src/
├── config/          # Configuration (Supabase client)
├── controllers/     # Route handlers
├── middleware/      # Auth and other middleware
├── routes/          # Express route definitions
├── services/        # Business logic
└── utils/           # Utility functions
```
