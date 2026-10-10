
# AI Knowledge Governance & Preservation Platform
## API Contracts Specification

Version: 1.0  
Backend Framework: FastAPI  
API Version: v1  
Communication Protocol: REST over HTTPS  
Response Format: JSON

---

# 1. Purpose

This document defines all API contracts required for Phase 1.

The APIs support:

- Authentication
- User Management
- Document Upload
- Document Retrieval
- Version Tracking
- Metadata Retrieval
- Audit Logging

These contracts are the single source of truth for backend and frontend development.

---

# 2. API Standards

## Base URL

Development:

```text
http://localhost:8000/api/v1
```

Production:

```text
https://api.company.com/api/v1
```

---

## Content Types

JSON APIs:

```http
Content-Type: application/json
```

File Upload APIs:

```http
Content-Type: multipart/form-data
```

---

## Authentication

Protected endpoints require:

```http
Authorization: Bearer <jwt_token>
```

---

# 3. Standard Response Format

## Success Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

---

## Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "file",
      "message": "Unsupported file type"
    }
  ]
}
```

---

# 4. Health Check APIs

## Health Check

### Endpoint

```http
GET /health
```

### Response

```json
{
  "status": "healthy"
}
```

### Status Code

```http
200 OK
```

---

# 5. Authentication APIs

---

## Login

### Endpoint

```http
POST /auth/login
```

### Request

```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "access_token": "jwt-token",
    "token_type": "bearer",
    "expires_in": 3600
  }
}
```

### Status Codes

```http
200 OK
401 Unauthorized
```

---

## Current User

### Endpoint

```http
GET /auth/me
```

### Response

```json
{
  "id": "uuid",
  "username": "admin",
  "email": "admin@example.com",
  "roles": [
    "Admin"
  ]
}
```

---

# 6. User APIs

---

## Create User

### Endpoint

```http
POST /users
```

### Request

```json
{
  "username": "john",
  "email": "john@example.com",
  "password": "SecurePassword123",
  "roles": [
    "Contributor"
  ]
}
```

### Response

```json
{
  "success": true,
  "message": "User created successfully"
}
```

---

## List Users

### Endpoint

```http
GET /users
```

### Query Parameters

```http
?page=1
&page_size=20
```

### Response

```json
{
  "items": [],
  "total": 100,
  "page": 1,
  "page_size": 20
}
```

---

## Get User

### Endpoint

```http
GET /users/{user_id}
```

### Response

```json
{
  "id": "uuid",
  "username": "john",
  "email": "john@example.com"
}
```

---

# 7. Document Upload APIs

---

## Upload Document

### Endpoint

```http
POST /documents/upload
```

### Authentication

Required

---

### Request

Multipart Form Data

```http
file=<uploaded_file>
```

Supported Formats:

```text
pdf
docx
ppt
pptx
```

---

### Example

```bash
curl -X POST \
  -H "Authorization: Bearer token" \
  -F "file=@Policy.pdf" \
  http://localhost:8000/api/v1/documents/upload
```

---

### Success Response

```json
{
  "success": true,
  "message": "Document uploaded successfully",
  "data": {
    "document_id": "uuid",
    "version": 1
  }
}
```

---

### Error Responses

Unsupported File

```json
{
  "success": false,
  "message": "Unsupported file type"
}
```

Status:

```http
400 Bad Request
```

---

Oversized File

```json
{
  "success": false,
  "message": "Maximum file size exceeded"
}
```

Status:

```http
413 Payload Too Large
```

---

# 8. Documents APIs

---

## List Documents

### Endpoint

```http
GET /documents
```

### Query Parameters

```http
?page=1
&page_size=20
&search=policy
&file_type=pdf
```

---

### Response

```json
{
  "items": [
    {
      "id": "uuid",
      "document_name": "Policy.pdf",
      "file_type": "pdf",
      "current_version": 2,
      "created_at": "2026-01-01T00:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "page_size": 20
}
```

---

## Get Document

### Endpoint

```http
GET /documents/{document_id}
```

### Response

```json
{
  "id": "uuid",
  "document_name": "Policy.pdf",
  "file_type": "pdf",
  "current_version": 2,
  "uploaded_by": "uuid"
}
```

---

## Delete Document

Soft Delete Only

### Endpoint

```http
DELETE /documents/{document_id}
```

### Response

```json
{
  "success": true,
  "message": "Document deleted successfully"
}
```

---

# 9. Document Metadata APIs

---

## Get Metadata

### Endpoint

```http
GET /documents/{document_id}/metadata
```

### Response

```json
{
  "author": "John Doe",
  "title": "Company Policy",
  "page_count": 10,
  "slide_count": null,
  "language": "English"
}
```

---

# 10. Document Version APIs

---

## List Versions

### Endpoint

```http
GET /documents/{document_id}/versions
```

### Response

```json
{
  "items": [
    {
      "version_number": 1,
      "created_at": "2026-01-01T00:00:00Z"
    },
    {
      "version_number": 2,
      "created_at": "2026-02-01T00:00:00Z"
    }
  ]
}
```

---

## Upload New Version

### Endpoint

```http
POST /documents/{document_id}/versions
```

### Request

```http
multipart/form-data
```

```text
file=<uploaded_file>
```

### Response

```json
{
  "success": true,
  "data": {
    "version": 3
  }
}
```

---

# 11. Document Download APIs

---

## Generate Download URL

### Endpoint

```http
GET /documents/{document_id}/download
```

### Response

```json
{
  "download_url": "signed-url"
}
```

---

### Notes

Backend must generate temporary signed URLs.

Frontend must never access MinIO directly.

---

# 12. Permissions APIs

---

## Assign Permission

### Endpoint

```http
POST /documents/{document_id}/permissions
```

### Request

```json
{
  "user_id": "uuid",
  "permission_type": "READ"
}
```

### Response

```json
{
  "success": true
}
```

---

## List Permissions

### Endpoint

```http
GET /documents/{document_id}/permissions
```

### Response

```json
{
  "items": [
    {
      "user_id": "uuid",
      "permission_type": "READ"
    }
  ]
}
```

---

# 13. Audit Log APIs

---

## List Audit Logs

### Endpoint

```http
GET /audit-logs
```

### Query Parameters

```http
?page=1
&page_size=20
```

---

### Response

```json
{
  "items": [
    {
      "action_type": "UPLOAD_DOCUMENT",
      "created_at": "2026-01-01T00:00:00Z"
    }
  ]
}
```

---

## Audit Logs for Document

### Endpoint

```http
GET /documents/{document_id}/audit-logs
```

### Response

```json
{
  "items": [
    {
      "action_type": "UPLOAD_DOCUMENT",
      "user_id": "uuid"
    }
  ]
}
```

---

# 14. Pagination Standard

All list APIs must support:

### Request

```http
?page=1
&page_size=20
```

Maximum:

```http
page_size=100
```

---

### Response

```json
{
  "items": [],
  "total": 100,
  "page": 1,
  "page_size": 20
}
```

---

# 15. HTTP Status Codes

| Code | Meaning |
|--------|----------|
| 200 | Success |
| 201 | Resource Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 413 | Payload Too Large |
| 422 | Validation Error |
| 500 | Internal Server Error |

---

# 16. Validation Rules

## Allowed File Types

```text
pdf
docx
ppt
pptx
```

---

## Maximum File Size

```text
50 MB
```

Configurable using environment variables.

---

## File Naming

Allowed:

```text
Policy.pdf
Employee_Handbook.docx
```

Rejected:

```text
../../policy.pdf
```

Prevent path traversal attacks.

---

# 17. API Security Requirements

Must Implement:

- JWT Authentication
- Password Hashing (bcrypt)
- RBAC Authorization
- Input Validation
- Request Logging
- Rate Limiting Hooks

Must Not Implement Yet:

- OAuth
- LDAP
- SSO

Reserved for future phases.

---

# 18. OpenAPI Requirements

FastAPI must generate:

```http
/docs
```

Swagger UI

and

```http
/redoc
```

ReDoc

automatically.

---

# 19. Phase 1 Required Endpoints

Authentication:

```text
POST /auth/login
GET /auth/me
```

Users:

```text
POST /users
GET /users
GET /users/{id}
```

Documents:

```text
POST /documents/upload
GET /documents
GET /documents/{id}
DELETE /documents/{id}
```

Metadata:

```text
GET /documents/{id}/metadata
```

Versions:

```text
GET /documents/{id}/versions
POST /documents/{id}/versions
```

Downloads:

```text
GET /documents/{id}/download
```

Audit Logs:

```text
GET /audit-logs
GET /documents/{id}/audit-logs
```

Permissions:

```text
POST /documents/{id}/permissions
GET /documents/{id}/permissions
```

---

# 20. OpenCode Instructions

Implementation Requirements:

1. Use FastAPI Pydantic request/response schemas.
2. Validate all inputs.
3. Return standardized response format.
4. Use UUID identifiers.
5. Implement pagination on list endpoints.
6. Protect endpoints with JWT authentication.
7. Apply RBAC authorization checks.
8. Log all document actions to audit_logs.
9. Generate OpenAPI documentation automatically.
10. Maintain backward compatibility within API version v1.

Definition of Done:

- All endpoints implemented.
- OpenAPI docs generated.
- Authentication functional.
- Validation tested.
- Error handling standardized.
- Integration tests passing.
- Frontend successfully consumes APIs.