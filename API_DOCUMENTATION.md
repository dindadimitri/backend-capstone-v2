# Capstone Backend API Documentation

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

## 🔐 Authentication Endpoints

### POST /auth/login
Login user dengan email dan password.

**Request:**
```json
{
  "email": "student@indo.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-user-1",
    "email": "student@indo.com",
    "role": "student",
    "users_source_id": "FUI0001"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

**Error Response (401):**
```json
{
  "message": "Invalid credentials.",
  "error": {
    "code": "INVALID_CREDENTIALS"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### POST /auth/register
Mendaftarkan pengguna baru.

**Request:**
```json
{
  "email": "student@indo.com",
  "password": "password123",
  "name": "Budi Santoso",
  "batch_id": "asah-batch-1"
}
```

**Response (201 Created):**
```json
{
  "message": "Registrasi berhasil.",
  "user": {
    "id": "uuid-user-1",
    "email": "student@indo.com",
    "name": "Budi Santoso",
    "role": "student",
    "batch_id": "asah-batch-1"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

**Error Response (409):**
```json
{
  "message": "Email already registered.",
  "error": {
    "code": "EMAIL_ALREADY_EXISTS"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### POST /auth/logout
Logout user.

**Response (200 OK):**
```json
{
  "message": "Logout successful. Token is no longer valid.",
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

## 👤 User & Dashboard Endpoints (Protected)

### GET /user/profile
Mengambil profil pengguna.

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil profil pengguna.",
  "data": {
    "name": "Budi Santoso",
    "email": "student@indo.com",
    "role": "student",
    "university": "Universitas Indonesia",
    "learning_group": "M01",
    "learning_path": "Machine Learning (ML)",
    "users_source_id": "FUI0001"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### PUT /user/profile
Memperbarui data profil pengguna.

**Catatan:** `learning_path` hanya bisa diset SEKALI. Jika sudah ada nilainya, tidak bisa diubah lagi (kecuali oleh admin).

**Request:**
```json
{
  "name": "Budi Santoso",
  "university": "Institut Teknologi Bandung",
  "learning_group": "M02",
  "learning_path": "Machine Learning (ML)"
}
```

**Response (200 OK):**
```json
{
  "message": "Profil berhasil diperbarui.",
  "data": {
    "name": "Budi Santoso",
    "email": "student@indo.com",
    "role": "student",
    "university": "Institut Teknologi Bandung",
    "learning_group": "M02",
    "learning_path": "Machine Learning (ML)"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "message": "Learning path can only be set once.",
  "error": {
    "code": "LEARNING_PATH_LOCKED"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /user/docs
Mengambil daftar dokumen untuk batch pengguna.

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil daftar dokumen.",
  "data": [
    {
      "id": "uuid-doc-1",
      "title": "Guidebook",
      "url": "http://example.com/guidebook.pdf",
      "order_idx": 1,
      "created_at": "2023-10-01T10:00:00Z"
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /user/timeline
Mengambil timeline proyek untuk batch pengguna.

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil timeline proyek.",
  "data": [
    {
      "id": "uuid-timeline-1",
      "title": "Pendaftaran",
      "start_at": "2023-10-01T00:00:00Z",
      "end_at": "2023-10-15T00:00:00Z",
      "description": "Periode pendaftaran tim",
      "order_idx": 1
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /user/use-cases
Mengambil daftar use cases yang tersedia.

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil daftar use cases.",
  "data": [
    {
      "id": "uuid-uc-1",
      "name": "Company Profile AI",
      "company": "Dicoding",
      "created_at": "2023-10-01T10:00:00Z"
    },
    {
      "id": "uuid-uc-2",
      "name": "E-Commerce",
      "company": "Tokopedia",
      "created_at": "2023-10-01T10:00:00Z"
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

## 👥 Group & Team Endpoints (Protected - Student Only)

### POST /group/register
Register tim baru.

**Request:**
```json
{
  "group_name": "Capstone Team A",
  "use_case_source_id": "uuid-uc-1",
  "member_source_ids": ["FUI0001", "FUI0002", "FUI0003"]
}
```

**Response (201 Created):**
```json
{
  "message": "Pendaftaran tim berhasil dikirim dan menunggu validasi.",
  "data": {
    "group_id": "uuid-group-1",
    "status": "pending_validation"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

**Error Response (400 - Invalid Composition):**
```json
{
  "message": "Komposisi tim tidak memenuhi syarat: Machine Learning harus >= 2.",
  "error": {
    "code": "INVALID_COMPOSITION"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /group/my-team
Mengambil data tim pengguna.

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil data tim.",
  "data": {
    "id": "uuid-group-1",
    "group_name": "Capstone Team A",
    "status": "pending_validation",
    "members": [
      {
        "name": "Budi",
        "role": "leader",
        "learning_path": "Cloud Computing"
      },
      {
        "name": "Siti",
        "role": "member",
        "learning_path": "Machine Learning"
      }
    ]
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

**Error Response (404):**
```json
{
  "message": "You are not a member of any group.",
  "error": {
    "code": "NO_GROUP"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /group/rules
Melihat aturan komposisi tim yang aktif.

**Query Parameters:**
- `batchId` (required) - ID batch
- `useCaseId` (required) - ID use case

**Example:**
```
GET /api/group/rules?batchId=asah-batch-1&useCaseId=uuid-uc-1
```

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil aturan grup.",
  "data": [
    {
      "id": "uuid-rule-1",
      "user_attribute": "learning_path",
      "attribute_value": "Machine Learning",
      "operator": ">=",
      "value": "2",
      "is_active": true,
      "is_required": true
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

## 📦 Deliverables Endpoints (Protected - Student Only)

### POST /group/deliverables
Submit deliverable oleh student.

**Request:**
```json
{
  "document_type": "PROJECT_PLAN",
  "file_path": "https://drive.google.com/file/d/...",
  "description": "Submitted by Budi"
}
```

**Document Types:**
- `PROJECT_PLAN`
- `FINAL_REPORT`
- `VIDEO_PRESENTATION`

**Response (201 Created):**
```json
{
  "message": "Dokumen berhasil dikumpulkan.",
  "data": {
    "id": "uuid-deliv-1",
    "document_type": "PROJECT_PLAN",
    "file_path": "https://drive.google.com/file/d/...",
    "description": "Submitted by Budi",
    "status": "SUBMITTED",
    "submitted_at": "2023-10-01T10:00:00Z"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

**Error Response (400):**
```json
{
  "message": "You are not a member of any group.",
  "error": {
    "code": "NO_GROUP"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

## 📅 Capstone Worksheet (Check-in) Endpoints (Protected - Student Only)

### POST /group/worksheets
Submit worksheet oleh student.

**Request:**
```json
{
  "group_ref": "uuid-group-1",
  "batch_id": "asah-batch-1",
  "period_start": "2023-10-01",
  "period_end": "2023-10-14",
  "activity_description": "Membuat API Login dan Register.",
  "proof_url": "https://github.com/capstone-team/backend/pull/1"
}
```

**Response (201 Created):**
```json
{
  "message": "Worksheet berhasil dikumpulkan.",
  "data": {
    "id": "uuid-ws-1",
    "activity_description": "Membuat API Login dan Register.",
    "proof_url": "https://github.com/capstone-team/backend/pull/1",
    "period_start": "2023-10-01",
    "period_end": "2023-10-14",
    "status": "submitted",
    "submitted_at": "2023-10-01T10:00:00Z"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /group/worksheets
Mengambil riwayat worksheet pengguna.

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil riwayat worksheet.",
  "data": [
    {
      "id": "uuid-ws-1",
      "activity_description": "Membuat API Login dan Register.",
      "proof_url": "https://github.com/capstone-team/backend/pull/1",
      "period_start": "2023-10-01",
      "period_end": "2023-10-14",
      "status": "approved",
      "feedback": "Good job!",
      "submitted_at": "2023-10-01T10:00:00Z",
      "updated_at": "2023-10-02T10:00:00Z"
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

**Status Values:**
- `submitted` - Baru dikumpulkan
- `reviewed` - Sudah direview
- `approved` - Disetujui
- `rejected` - Ditolak

---

## 🔄 360-Degree Feedback Endpoints (Protected - Student Only)

### POST /group/feedback
Submit feedback 360 derajat.

**Request:**
```json
{
  "reviewee_source_id": "FUI0002",
  "group_ref": "uuid-group-1",
  "batch_id": "asah-batch-1",
  "is_member_active": true,
  "contribution_level": "signifikan",
  "reason": "Sangat proaktif dalam coding."
}
```

**Response (201 Created):**
```json
{
  "message": "Penilaian berhasil dikirim.",
  "data": {
    "id": "uuid-fb-1",
    "reviewer_user_ref": "uuid-user-1",
    "reviewee_user_ref": "uuid-user-2",
    "group_ref": "uuid-group-1",
    "batch_id": "asah-batch-1",
    "is_member_active": true,
    "contribution_level": "signifikan",
    "reason": "Sangat proaktif dalam coding.",
    "created_at": "2023-10-01T10:00:00Z"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /group/feedback/status
Mengambil status penilaian untuk tim pengguna.

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil status penilaian.",
  "data": [
    {
      "name": "Siti (FUI0002)",
      "status": "pending"
    },
    {
      "name": "Andi (FUI0003)",
      "status": "completed"
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

**Status Values:**
- `pending` - Belum memberikan feedback
- `completed` - Sudah memberikan feedback

---

## 🛡️ Admin Management Endpoints (Protected - Admin Only)

### GET /admin/groups
Melihat semua grup yang terdaftar.

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil semua grup.",
  "data": [
    {
      "id": "uuid-group-1",
      "group_name": "Capstone A",
      "status": "pending_validation",
      "creator_name": "Budi",
      "created_at": "2023-10-01T10:00:00Z"
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

**Status Values:**
- `pending_validation` - Menunggu validasi admin
- `accepted` - Diterima
- `rejected` - Ditolak
- `locked` - Terkunci
- `archived` - Diarsipkan

---

### POST /admin/groups/:groupId/validate
Validasi pendaftaran tim mahasiswa.

**Request:**
```json
{
  "status": "accepted",
  "rejection_reason": ""
}
```

**Status Values:**
- `accepted` - Terima tim
- `rejected` - Tolak tim

**Response (200 OK):**
```json
{
  "message": "Grup berhasil divalidasi sebagai accepted.",
  "data": {
    "id": "uuid-group-1",
    "status": "accepted"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### POST /admin/groups
Membuat grup oleh admin (manual).

**Request:**
```json
{
  "group_name": "Tim Cadangan",
  "batch_id": "asah-batch-1"
}
```

**Response (201 Created):**
```json
{
  "message": "Grup berhasil dibuat.",
  "group": {
    "id": "uuid-group-new",
    "group_name": "Tim Cadangan"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /admin/deliverables
Melihat semua deliverables.

**Query Parameters:**
- `document_type` (optional) - Filter by document type (`PROJECT_PLAN`, `FINAL_REPORT`, `VIDEO_PRESENTATION`)

**Example:**
```
GET /api/admin/deliverables?document_type=PROJECT_PLAN
```

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil daftar deliverables.",
  "data": [
    {
      "id": "uuid-deliv-1",
      "document_type": "PROJECT_PLAN",
      "file_path": "https://drive.google.com/file/d/...",
      "description": "Submitted by Budi",
      "status": "SUBMITTED",
      "submitted_at": "2023-10-01T10:00:00Z",
      "group": {
        "group_name": "Capstone Team A"
      }
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /admin/worksheets
Melihat semua worksheet.

**Query Parameters:**
- `status` (optional) - Filter by status (`submitted`, `reviewed`, `approved`, `rejected`)

**Example:**
```
GET /api/admin/worksheets?status=submitted
```

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil daftar worksheet.",
  "data": [
    {
      "id": "uuid-ws-1",
      "user_ref": "uuid-user-1",
      "activity_description": "Membuat API Login dan Register.",
      "proof_url": "https://github.com/capstone-team/backend/pull/1",
      "period_start": "2023-10-01",
      "period_end": "2023-10-14",
      "status": "submitted",
      "feedback": null,
      "submitted_at": "2023-10-01T10:00:00Z",
      "users": {
        "name": "Budi",
        "email": "budi@mail.com"
      }
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### PUT /admin/worksheets/:id/validate
Validasi worksheet oleh admin.

**Request:**
```json
{
  "status": "approved",
  "feedback": "Deskripsi sangat jelas, lanjutkan."
}
```

**Status Values:**
- `approved` - Setujui
- `rejected` - Tolak
- `reviewed` - Sudah direview

**Response (200 OK):**
```json
{
  "message": "Worksheet berhasil divalidasi.",
  "data": {
    "id": "uuid-ws-1",
    "status": "approved",
    "feedback": "Deskripsi sangat jelas, lanjutkan."
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /admin/feedback/export
Export data feedback untuk analisis.

**Response (200 OK):**
```json
{
  "message": "Berhasil mengambil data export feedback.",
  "data": [
    {
      "reviewer_name": "Budi",
      "reviewee_name": "Siti",
      "group_name": "Capstone Team A",
      "contribution": "signifikan",
      "reason": "Sangat proaktif dalam coding.",
      "is_member_active": true
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### POST /admin/rules
Mengatur aturan komposisi tim untuk batch.

**Request:**
```json
{
  "batch_id": "asah-batch-1",
  "use_case_ref": "uuid-uc-1",
  "rules": [
    {
      "user_attribute": "learning_path",
      "attribute_value": "Machine Learning",
      "operator": ">=",
      "value": 2,
      "is_required": true,
      "criteria": "Minimum 2 Machine Learning students"
    }
  ]
}
```

**Operators:**
- `>=` - Greater than or equal
- `==` - Equal
- `<=` - Less than or equal
- `>` - Greater than
- `<` - Less than

**Response (201 Created):**
```json
{
  "message": "Aturan grup berhasil disimpan.",
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### PUT /admin/users/:userId/learning-path
Update learning path student (admin override - bisa mengubah meskipun sudah pernah diset).

**Request:**
```json
{
  "learning_path": "Front-End Web & Back-End with AI (FEBE)"
}
```

**Response (200 OK):**
```json
{
  "message": "Learning path student berhasil diperbarui oleh admin.",
  "data": {
    "id": "uuid-user-1",
    "email": "student@indo.com",
    "name": "Budi Santoso",
    "role": "student",
    "learning_path": "Front-End Web & Back-End with AI (FEBE)",
    "learning_path_id": 2,
    "user_source_id": "FUI0001"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /admin/batches
Melihat semua batch.

**Response (200 OK):**
```json
{
  "message": "Batches retrieved successfully.",
  "data": [
    {
      "id": "asah-batch-1",
      "name": "Batch 2023 Q4",
      "start_date": "2023-10-01",
      "end_date": "2024-03-31"
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /admin/batches/:batchId
Melihat detail batch.

**Response (200 OK):**
```json
{
  "message": "Batch retrieved successfully.",
  "data": {
    "id": "asah-batch-1",
    "name": "Batch 2023 Q4",
    "start_date": "2023-10-01",
    "end_date": "2024-03-31"
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

### GET /admin/batches/:batchId/info
Melihat informasi batch.

**Response (200 OK):**
```json
{
  "message": "Information retrieved successfully.",
  "data": [
    {
      "id": "uuid-info-1",
      "title": "Pengumuman Penting",
      "content": "Informasi penting untuk batch ini...",
      "created_at": "2023-10-01T10:00:00Z",
      "updated_at": "2023-10-01T10:00:00Z"
    }
  ],
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "message": "Error message description",
  "error": {
    "code": "ERROR_CODE",
    "fields": {
      "field_name": "Field-specific error message"
    }
  },
  "meta": {
    "timestamp": "2023-10-01T10:00:00Z"
  }
}
```

### Common Error Codes

- `VALIDATION_FAILED` - Request validation failed
- `INVALID_CREDENTIALS` - Invalid email or password
- `EMAIL_ALREADY_EXISTS` - Email already registered
- `NOT_FOUND` - Resource not found
- `NOT_MEMBER` - User is not a member of the group
- `NO_GROUP` - User is not a member of any group
- `INVALID_COMPOSITION` - Group composition doesn't meet requirements
- `LEARNING_PATH_LOCKED` - Learning path can only be set once
- `INVALID_STATUS` - Invalid status value
- `UNAUTHORIZED` - Missing or invalid token
- `FORBIDDEN` - User doesn't have permission
- `DB_ERROR` - Database error
- `INTERNAL_SERVER_ERROR` - Server error

---

## HTTP Status Codes

- `200 OK` - Successful request
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid input or validation error
- `401 Unauthorized` - Missing or invalid authentication token
- `403 Forbidden` - User doesn't have required permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (e.g., email already exists)
- `500 Internal Server Error` - Server error

---

## Notes

1. **Authentication**: All protected endpoints require a valid JWT token in the `Authorization` header as `Bearer <token>`

2. **Role-Based Access**: 
   - Student endpoints: Require `role: "student"` in token
   - Admin endpoints: Require `role: "admin"` in token

3. **Learning Path**: Can only be set once by the user. Admin can override using `/admin/users/:userId/learning-path`

4. **Group Registration**: Validates composition rules before creating the group. Returns `pending_validation` status until admin validates.

5. **Source IDs**: 
   - `users_source_id` - User source identifier (e.g., "FUI0001")
   - `use_case_source_id` - Use case UUID (not a source ID format, but UUID)

6. **Date Formats**: 
   - Dates: `YYYY-MM-DD` (e.g., "2023-10-01")
   - Timestamps: ISO 8601 format (e.g., "2023-10-01T10:00:00Z")

7. **Pagination**: Currently not implemented. All list endpoints return all results.

---

## Example Usage

### Login Flow
```javascript
// 1. Login
const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'student@indo.com',
    password: 'password123'
  })
});

const { token, user } = await loginResponse.json();

// 2. Store token
localStorage.setItem('token', token);

// 3. Use token for protected endpoints
const profileResponse = await fetch('http://localhost:3000/api/user/profile', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

---

**Last Updated:** January 2025
**Version:** 2.0.0

