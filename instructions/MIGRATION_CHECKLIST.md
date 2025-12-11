# File Mapping - V1 to V2 Migration

## Files Structure Comparison

### Core Server Files
| File | V1 | V2 | Status |
|------|----|----|--------|
| server.js | ✓ | ✓ | Updated with V2 message |
| package.json | ✓ | ✓ | Updated version to 2.0.0 |

### Configuration
| File | V1 | V2 | Changes |
|------|----|----|---------|
| supabaseClient.js | ✓ | ✓ | No changes needed |
| .env.example | ✓ | ✓ | Same configuration |

### Middleware
| File | V1 | V2 | Changes |
|------|----|----|---------|
| auth.js | ✓ | ✓ | No changes needed |

### Routes
| File | V1 | V2 | Changes |
|------|----|----|---------|
| auth.js | ✓ | ✓ | Compatible |
| user.js | ✓ | ✓ | Added `getGroupRulesController` |
| group.js | ✓ | ✓ | Role case updated (lowercase) |
| admin.js | ✓ | ✓ | New batch management routes |

### Controllers
| File | V1 | V2 | Changes |
|------|----|----|---------|
| authController.js | ✓ | ✓ | Uses new response utils |
| userController.js | ✓ | ✓ | Compatible, added getGroupRulesController |
| deliverableController.js | ✓ | ✓ | Uses new response utils |
| worksheetController.js | ✓ | ✓ | Uses new response utils |
| feedbackController.js | ✓ | ✓ | Uses new response utils |
| adminController.js | ✗ | ✓ | **NEW** - Batch management |

### Services
| File | V1 | V2 | Changes |
|------|----|----|---------|
| authService.js | ✓ | ✓ | Updated for new schema |
| userService.js | ✓ | ✓ | **NEW FIELDS**: university, learning_group, learning_path_id |
| deliverableService.js | ✓ | ✓ | Updated document types |
| worksheetService.js | ✓ | ✓ | Updated status values |
| feedbackService.js | ✓ | ✓ | Compatible |
| groupService.js | ✗ | ✓ | **NEW** - Group rules |
| emailService.js | ✗ | ✓ | **NEW** - Email sending |
| adminService.js | ✗ | ✓ | **NEW** - Admin operations |

### Utilities
| File | V1 | V2 | Changes |
|------|----|----|---------|
| respons.js | ✓ | ✗ | Renamed to response.js |
| response.js | ✗ | ✓ | **NEW** - Standardized format |

### Documentation
| File | V1 | V2 | Status |
|------|----|----|--------|
| README.md | ✓ | ✓ | Rewritten for V2 |
| API_CONTRACT.md | ✓ | ✓ | **NEW** - Comprehensive API docs |
| SCHEMA_MIGRATION.md | ✗ | ✓ | **NEW** - Migration guide |
| IMPLEMENTATION_SUMMARY.md | ✗ | ✓ | **NEW** - Implementation overview |
| QUICK_START.md | ✗ | ✓ | **NEW** - Setup guide |

## Breaking Changes Summary

### 1. User Registration
**V1:**
```javascript
// Auto-generated users_source_id
{ email, password, name, role? }
// batch_id hardcoded
```

**V2:**
```javascript
// Using UUID id
{ email, password, name, batch_id, role? }
// batch_id required parameter
```

### 2. Response Format
**V1:**
```javascript
res.status(status).json({
  message: "...",
  data: {...},
  meta: { timestamp: "..." }
})
```

**V2:**
```javascript
res.status(status).json({
  message: "...",
  data: {...},
  error: { code: "...", fields: {...} },  // For errors
  meta: { timestamp: "..." }
})
```

### 3. Deliverable Types
**V1:**
```javascript
['PROJECT_PLAN', 'FINAL_REPORT', 'PRESENTATION_VIDEO']
```

**V2:**
```javascript
['PROJECT_PLAN', 'FINAL_REPORT', 'VIDEO_PRESENTATION']
```

### 4. Worksheet Status Values
**V1:**
```javascript
['submitted', 'reviewed', 'rejected', 'approved']
```

**V2:**
```javascript
['submitted', 'reviewed', 'rejected', 'approved']
// (Same values, but now properly aligned with schema)
```

### 5. Role Comparison
**V1:**
```javascript
role: 'STUDENT' (uppercase)
```

**V2:**
```javascript
role: 'student' (lowercase in database)
// But uppercase in authorization check
```

## New Database Tables Added

1. **batches** - Batch management
2. **learning_paths** - Learning path definitions
3. **capstone_use_case** - Use case/project definitions
4. **capstone_group_invitation** - Group invitations with tokens
5. **capstone_group_rules** - Rules for group formation
6. **capstone_360_feedback** - 360-degree feedback
7. **capstone_timeline** - Batch timeline events
8. **capstone_docs** - Batch documentation
9. **capstone_information** - Batch announcements

## New API Endpoints in V2

### User Routes
- `GET /api/user/rules` - Get group formation rules

### Admin Routes (NEW)
- `GET /api/admin/batches` - List all batches
- `GET /api/admin/batches/:batchId` - Get batch details
- `GET /api/admin/batches/:batchId/info` - Get batch information

## Removed From V1

- `users_source_id` field
- Custom user ID generation logic
- Hardcoded batch assignment logic

## Service Layer Enhancements

### New Services
- **groupService.js** - Handles group rules
- **emailService.js** - Handles email sending
- **adminService.js** - Handles admin operations

### Updated Services
- **authService.js** - Validates batch_id on registration
- **userService.js** - Supports additional user fields
- **deliverableService.js** - Updated document type validation
- **worksheetService.js** - Updated status validation

## File Count Comparison

| Category | V1 | V2 | Difference |
|----------|----|----|-----------|
| Controllers | 5 | 6 | +1 (admin) |
| Services | 5 | 8 | +3 (group, email, admin) |
| Routes | 4 | 4 | - |
| Middleware | 1 | 1 | - |
| Config | 1 | 1 | - |
| Utils | 1 | 1 | - (renamed) |
| Documentation | 1-2 | 5 | +3-4 |
| **Total** | **18-19** | **26-27** | **+8** |

## Migration Checklist for Frontend

- [ ] Update user ID references from `users_source_id` to `id`
- [ ] Add `batch_id` to registration form/request
- [ ] Update error handling to check `error.code` and `error.fields`
- [ ] Update deliverable type enum from `PRESENTATION_VIDEO` to `VIDEO_PRESENTATION`
- [ ] Update role casing in authorization checks
- [ ] Implement batch selection in user flows
- [ ] Add learning path support to user profile
- [ ] Update university and learning_group fields in user profile
- [ ] Implement token-based group invitation flow
- [ ] Add 360 feedback UI components
- [ ] Test all endpoints with new schema

## Database Migration Steps

1. Create new Supabase project or schema
2. Run the schema creation SQL from the new schema
3. Migrate users: `INSERT INTO users_v2 ... SELECT ... FROM users_v1`
4. Create default batch: `INSERT INTO batches VALUES ('batch-001', ...)`
5. Migrate groups with batch assignment
6. Test all data integrity
7. Update application configuration to use V2
8. Verify all endpoints work with migrated data
