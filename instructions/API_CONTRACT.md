# API Contract - Backend Capstone V2

## Base URL
```
http://localhost:3000/api
```

## Authentication
All protected endpoints require a `Bearer` token in the `Authorization` header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### POST /auth/login
Login user with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "student",
      "batch_id": "batch-001"
    }
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### POST /auth/register
Register a new user (role defaults to student).

**Request:**
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "name": "Jane Doe",
  "batch_id": "batch-001"
}
```

**Response (201):**
```json
{
  "message": "Registration successful. Please login.",
  "data": {
    "user": {
      "id": "uuid",
      "email": "newuser@example.com",
      "name": "Jane Doe",
      "role": "student",
      "batch_id": "batch-001"
    }
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### POST /auth/logout
Logout user.

**Response (200):**
```json
{
  "message": "Logout successful. Token is no longer valid.",
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

---

## User Endpoints (Protected)

### GET /user/profile
Get current user's profile.

**Response (200):**
```json
{
  "message": "Profile retrieved successfully.",
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "student",
    "batch_id": "batch-001",
    "university": "University Name",
    "learning_group": "Group Name",
    "learning_path_id": 1
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### PUT /user/profile
Update user profile.

**Request:**
```json
{
  "name": "John Updated",
  "university": "New University",
  "learning_group": "New Group",
  "learning_path_id": 2
}
```

**Response (200):**
```json
{
  "message": "Profile updated successfully.",
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Updated",
    "role": "student",
    "batch_id": "batch-001",
    "university": "New University",
    "learning_group": "New Group",
    "learning_path_id": 2
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### GET /user/docs
Get documents for user's batch.

**Response (200):**
```json
{
  "message": "Documents retrieved successfully.",
  "data": [
    {
      "id": "uuid",
      "title": "Project Plan Template",
      "url": "https://example.com/docs/plan.pdf",
      "order_idx": 1,
      "created_at": "2025-01-15T10:00:00.000Z"
    }
  ],
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### GET /user/timeline
Get project timeline for user's batch.

**Response (200):**
```json
{
  "message": "Timeline retrieved successfully.",
  "data": [
    {
      "id": "uuid",
      "title": "Project Phase 1",
      "start_at": "2025-02-01T00:00:00.000Z",
      "end_at": "2025-03-01T00:00:00.000Z",
      "description": "Planning and requirements gathering",
      "order_idx": 1
    }
  ],
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### GET /user/use-cases
Get all available use cases.

**Response (200):**
```json
{
  "message": "Use cases retrieved successfully.",
  "data": [
    {
      "id": "uuid",
      "name": "E-Commerce Platform",
      "company": "TechCorp Inc.",
      "created_at": "2025-01-15T10:00:00.000Z"
    }
  ],
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### GET /user/rules?batchId=<id>&useCaseId=<id>
Get group formation rules.

**Response (200):**
```json
{
  "message": "Rules retrieved successfully.",
  "data": [
    {
      "id": "uuid",
      "criteria": "Same Learning Path",
      "user_attribute": "learning_path_id",
      "operator": "equals",
      "value": "1",
      "is_active": true,
      "is_required": true
    }
  ],
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

---

## Group Endpoints (Protected)

### POST /group/worksheets
Submit a worksheet.

**Request:**
```json
{
  "group_ref": "uuid",
  "batch_id": "batch-001",
  "activity_description": "Team met and discussed project scope",
  "proof_url": "https://example.com/proof.pdf",
  "period_start": "2025-02-01",
  "period_end": "2025-02-05"
}
```

**Response (201):**
```json
{
  "message": "Worksheet submitted successfully.",
  "data": {
    "id": "uuid",
    "user_ref": "uuid",
    "group_ref": "uuid",
    "batch_id": "batch-001",
    "activity_description": "Team met and discussed project scope",
    "proof_url": "https://example.com/proof.pdf",
    "period_start": "2025-02-01",
    "period_end": "2025-02-05",
    "status": "submitted",
    "feedback": null,
    "submitted_at": "2025-01-15T10:00:00.000Z",
    "created_at": "2025-01-15T10:00:00.000Z",
    "updated_at": "2025-01-15T10:00:00.000Z"
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### GET /group/worksheets
Get user's worksheets.

**Response (200):**
```json
{
  "message": "Worksheets retrieved successfully.",
  "data": [
    {
      "id": "uuid",
      "activity_description": "Team met and discussed project scope",
      "proof_url": "https://example.com/proof.pdf",
      "period_start": "2025-02-01",
      "period_end": "2025-02-05",
      "status": "submitted",
      "feedback": null,
      "submitted_at": "2025-01-15T10:00:00.000Z",
      "updated_at": "2025-01-15T10:00:00.000Z"
    }
  ],
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### POST /group/feedback
Submit 360-degree feedback.

**Request:**
```json
{
  "reviewee_user_ref": "uuid",
  "group_ref": "uuid",
  "batch_id": "batch-001",
  "is_member_active": true,
  "contribution_level": "high",
  "reason": "Good communication and problem solving"
}
```

**Response (201):**
```json
{
  "message": "Feedback submitted successfully.",
  "data": {
    "id": "uuid",
    "reviewer_user_ref": "uuid",
    "reviewee_user_ref": "uuid",
    "group_ref": "uuid",
    "batch_id": "batch-001",
    "is_member_active": true,
    "contribution_level": "high",
    "reason": "Good communication and problem solving",
    "created_at": "2025-01-15T10:00:00.000Z"
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### GET /group/feedback/status?groupId=<id>
Get feedback status for a group.

**Response (200):**
```json
{
  "message": "Feedback status retrieved successfully.",
  "data": {
    "total_members": 4,
    "feedback_received": 2,
    "pending": 1
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### POST /group/deliverables
Submit a deliverable.

**Request:**
```json
{
  "document_type": "PROJECT_PLAN",
  "file_path": "uploads/project-plan-v1.pdf",
  "description": "Initial project plan with scope and timeline"
}
```

**Response (201):**
```json
{
  "message": "Deliverable submitted successfully.",
  "data": {
    "id": "uuid",
    "group_ref": "uuid",
    "use_case_ref": "uuid",
    "document_type": "PROJECT_PLAN",
    "file_path": "uploads/project-plan-v1.pdf",
    "description": "Initial project plan with scope and timeline",
    "status": "SUBMITTED",
    "submitted_at": "2025-01-15T10:00:00.000Z",
    "updated_at": "2025-01-15T10:00:00.000Z"
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

---

## Admin Endpoints (Protected)

### GET /admin/batches
Get all batches (admin only).

**Response (200):**
```json
{
  "message": "Batches retrieved successfully.",
  "data": [
    {
      "id": "batch-001",
      "name": "Batch 2025 Q1",
      "start_date": "2025-01-15",
      "end_date": "2025-06-30"
    }
  ],
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### GET /admin/batches/:batchId
Get batch details (admin only).

**Response (200):**
```json
{
  "message": "Batch retrieved successfully.",
  "data": {
    "id": "batch-001",
    "name": "Batch 2025 Q1",
    "start_date": "2025-01-15",
    "end_date": "2025-06-30"
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

### GET /admin/batches/:batchId/info
Get batch information (admin only).

**Response (200):**
```json
{
  "message": "Information retrieved successfully.",
  "data": [
    {
      "id": "uuid",
      "title": "Batch Overview",
      "content": "This batch covers...",
      "created_at": "2025-01-15T10:00:00.000Z",
      "updated_at": "2025-01-15T10:00:00.000Z"
    }
  ],
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

---

## Error Response Format

**Example (400 - Validation Error):**
```json
{
  "message": "Deliverable data is incomplete.",
  "error": {
    "code": "VALIDATION_FAILED",
    "fields": {
      "document_type": "Document type is required.",
      "file_path": "File path is required."
    }
  },
  "meta": {
    "timestamp": "2025-01-15T10:00:00.000Z"
  }
}
```

**Example (401 - Unauthorized):**
```json
{
  "error": "Unauthorized"
}
```

**Example (403 - Forbidden):**
```json
{
  "error": "Forbidden"
}
```

---

## Status Codes
- `200 OK` - Successful request
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - User does not have permission
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists (e.g., email)
- `500 Internal Server Error` - Server error
