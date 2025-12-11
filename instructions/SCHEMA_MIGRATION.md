# Schema Migration Guide - V1 to V2

## Overview
This document outlines the changes made to the database schema between Backend Capstone V1 and V2.

## Major Changes

### 1. Users Table
**Changes:**
- ❌ Removed: `users_source_id` (was FUIxxxx format)
- ✅ Added: `batch_id` (foreign key to batches table)
- ✅ Added: `learning_path` (text field)
- ✅ Added: `learning_path_id` (foreign key to learning_paths table)
- ✅ Added: `university` (text field)
- ✅ Added: `learning_group` (text field)

**Reasoning:**
- V1 generated custom user IDs; V2 uses UUID naturally
- Better batch management with explicit batch assignment
- Learning path tracking for personalized curriculum

### 2. New Batches Table
```sql
CREATE TABLE public.batches (
  id text NOT NULL,
  name text,
  start_date date,
  end_date date,
  CONSTRAINT batches_pkey PRIMARY KEY (id)
);
```

**Purpose:** Centralized batch management for organizing cohorts of students.

### 3. New Learning Paths Table
```sql
CREATE TABLE public.learning_paths (
  id integer NOT NULL DEFAULT nextval('learning_paths_id_seq'::regclass),
  name text NOT NULL UNIQUE,
  CONSTRAINT learning_paths_pkey PRIMARY KEY (id)
);
```

**Purpose:** Track different learning paths/specializations available.

### 4. Updated Capstone Groups Table
**Added:**
- `use_case_ref` (foreign key to capstone_use_case)
- `locked_at` (timestamp for when group gets locked)

### 5. Updated Capstone Group Deliverables
**Changed document types:**
- ❌ Old: `PRESENTATION_VIDEO`
- ✅ New: `VIDEO_PRESENTATION`

**Status values remain:**
- SUBMITTED
- REVIEWED
- APPROVED
- REVISION_REQUIRED

### 6. New Capstone 360 Feedback Table
```sql
CREATE TABLE public.capstone_360_feedback (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  reviewer_user_ref uuid NOT NULL,
  reviewee_user_ref uuid NOT NULL,
  group_ref uuid NOT NULL,
  batch_id text NOT NULL,
  is_member_active boolean NOT NULL DEFAULT true,
  contribution_level text,
  reason text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT capstone_360_feedback_pkey PRIMARY KEY (id),
  ...
);
```

**Purpose:** 360-degree feedback system for peer evaluations.

### 7. New Capstone Group Invitation Table
```sql
CREATE TABLE public.capstone_group_invitation (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  group_ref uuid NOT NULL,
  inviter_ref uuid NOT NULL,
  invitee_ref uuid NOT NULL,
  token text NOT NULL,
  state text NOT NULL CHECK (state = ANY (ARRAY['PENDING'::text, 'ACCEPTED'::text, 'DECLINED'::text])),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  acted_at timestamp with time zone,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  ...
);
```

**Purpose:** Manage group invitations with proper state tracking.

### 8. New Capstone Group Rules Table
```sql
CREATE TABLE public.capstone_group_rules (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  batch_id text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  is_required boolean NOT NULL DEFAULT false,
  criteria text NOT NULL,
  user_attribute text NOT NULL,
  attribute_value text,
  operator text NOT NULL,
  value text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  use_case_ref uuid NOT NULL,
  ...
);
```

**Purpose:** Define rules for automatic group formation based on user attributes.

### 9. New Capstone Timeline Table
```sql
CREATE TABLE public.capstone_timeline (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  batch_id text NOT NULL,
  title text NOT NULL,
  start_at timestamp with time zone NOT NULL,
  end_at timestamp with time zone,
  description text,
  order_idx integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  ...
);
```

**Purpose:** Define timeline events for each batch.

### 10. New Capstone Docs Table
```sql
CREATE TABLE public.capstone_docs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  batch_id text NOT NULL,
  title text NOT NULL,
  url text NOT NULL,
  order_idx integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  ...
);
```

**Purpose:** Store batch-specific documentation resources.

### 11. New Capstone Information Table
```sql
CREATE TABLE public.capstone_information (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  batch_id text NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  ...
);
```

**Purpose:** Store batch-specific information/announcements.

### 12. New Capstone Use Case Table
```sql
CREATE TABLE public.capstone_use_case (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT capstone_use_case_pkey PRIMARY KEY (id)
);
```

**Purpose:** Define use cases/projects students can work on.

### 13. Updated Capstone Worksheets
**Status enum updated:**
- Values: `submitted`, `reviewed`, `rejected`, `approved` (lowercase)

## Migration Steps

### Prerequisites
1. Back up your V1 database
2. Create a new Supabase project or use a separate schema for V2

### Data Migration Strategy

1. **Copy existing data:**
   ```sql
   -- Copy users (excluding users_source_id)
   INSERT INTO public.users_v2 (id, email, name, role, password, batch_id, created_at, updated_at)
   SELECT id, email, name, role, password, 'batch-001', created_at, updated_at FROM public.users_v1;
   ```

2. **Create default batch:**
   ```sql
   INSERT INTO public.batches (id, name, start_date, end_date)
   VALUES ('batch-001', 'Legacy Batch', NOW()::date, (NOW() + interval '6 months')::date);
   ```

3. **Migrate group data:**
   ```sql
   INSERT INTO public.capstone_groups_v2 (id, batch_id, group_name, status, creator_user_ref, use_case_ref, created_at, updated_at)
   SELECT id, 'batch-001', group_name, status, creator_user_ref, (SELECT id FROM capstone_use_case LIMIT 1), created_at, updated_at
   FROM public.capstone_groups_v1;
   ```

## Backward Compatibility

**Breaking Changes:**
- `users_source_id` no longer exists - use `id` (UUID) directly
- Batch management is now mandatory
- Group invitations require explicit token-based flow
- Deliverable types changed from `PRESENTATION_VIDEO` to `VIDEO_PRESENTATION`

**Migration Path for Frontend:**
1. Update user identification to use `id` instead of `users_source_id`
2. Ensure batch_id is provided during user registration
3. Update deliverable type constants in frontend code
4. Implement new group invitation flow with token-based acceptance

## Testing Checklist

- [ ] Users can register with batch_id
- [ ] Users can login with UUID identification
- [ ] Batch data is properly retrieved
- [ ] Learning paths are associated with users
- [ ] Group invitations work with tokens
- [ ] 360 feedback submission works
- [ ] Deliverables use correct types
- [ ] Worksheets use correct status values
- [ ] Timeline and docs are accessible by batch
