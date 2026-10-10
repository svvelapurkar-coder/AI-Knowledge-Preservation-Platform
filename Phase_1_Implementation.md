
# AI Knowledge Governance & Preservation Platform
## Phase 1 — Implementation Specification

**Version:** 1.0  
**Phase:** Phase 1 — Document Upload & Knowledge Repository Foundation  
**Status:** Ready for Implementation  
**Primary Agent:** OpenCode  
**Architecture:** Modular Monolith  
**Backend:** FastAPI + Python  
**Frontend:** React + TypeScript  
**Database:** PostgreSQL  
**Object Storage:** MinIO  
**Testing:** Pytest + React Testing Library + Playwright

---

# 1. Purpose

This document is the **implementation contract for Phase 1**.

OpenCode must use this document together with:

```text
architecture.md
database_schema.md
api_contracts.md
coding_standards.md
testing_strategy.md
```

These documents collectively define the architecture, database, API, coding, and testing requirements.

If a conflict exists:

```text
1. Explicit Phase 1 acceptance criteria
2. api_contracts.md
3. database_schema.md
4. architecture.md
5. coding_standards.md
6. testing_strategy.md
```

OpenCode must not silently make architectural changes.

If an implementation decision is genuinely ambiguous, document the decision in:

```text
docs/decisions/
```

instead of silently changing the architecture.

---

# 2. Phase 1 Objective

Build the foundational Knowledge Repository capable of accepting, validating, storing, tracking, and governing organizational documents.

The completed system must allow an authenticated user to:

```text
Login
  ↓
Upload Document
  ↓
Validate Document
  ↓
Store File in MinIO
  ↓
Extract Metadata
  ↓
Store Metadata in PostgreSQL
  ↓
Create Document Version
  ↓
Create Audit Log
  ↓
View Document
  ↓
Download Document
```

The system must preserve previous document versions rather than overwriting them.

---

# 3. Scope

## 3.1 Included

Phase 1 includes:

- User authentication
- Basic RBAC
- Document upload
- PDF support
- DOCX support
- PPT support
- PPTX support
- File validation
- Metadata extraction
- MinIO storage
- PostgreSQL persistence
- Document listing
- Document details
- Document versioning
- Document download
- Document permissions
- Soft deletion
- Audit logging
- React frontend
- Docker Compose environment
- Automated testing

---

# 3.2 Excluded

Do NOT implement the following in Phase 1:

```text
OCR
Embeddings
Vector database
RAG
LLM integration
Semantic search
Knowledge graph
Knowledge gap detection
AI-generated summaries
AI chatbot
Predictive analytics
```

These belong to future phases.

Do not add these features merely because the architecture anticipates them.

---

# 4. Multi-Agent Development Model

Phase 1 must use a multi-agent workflow.

The agents are logical roles. They may be implemented by separate OpenCode sessions/agents or by one orchestrating agent executing each role sequentially.

Required roles:

```text
Agent 1 — Architect / Orchestrator
Agent 2 — Backend Engineer
Agent 3 — Frontend Engineer
Agent 4 — Database Engineer
Agent 5 — QA / Testing Engineer
Agent 6 — Security Reviewer
Agent 7 — Integration Reviewer
```

---

# 5. Agent 1 — Architect / Orchestrator

## Responsibilities

Before implementation:

1. Read all project documentation.
2. Verify consistency.
3. Create implementation checklist.
4. Identify dependencies between tasks.
5. Prevent agents from modifying unrelated architecture.

The orchestrator must maintain:

```text
Phase 1 Task Status
├── Database
├── Backend
├── Storage
├── Frontend
├── Testing
├── Security
└── Integration
```

---

# 6. Agent 2 — Backend Engineer

## Responsibilities

Implement:

- FastAPI application
- Authentication
- Document APIs
- Version APIs
- Metadata APIs
- Permission APIs
- Audit APIs
- Services
- Repositories
- Pydantic schemas
- Error handling

Backend must follow:

```text
API Router
    ↓
Service
    ↓
Repository
    ↓
Database
```

Storage operations follow:

```text
API
 ↓
Service
 ↓
Storage Service
 ↓
MinIO
```

---

# 7. Agent 3 — Frontend Engineer

Implement:

- Login page
- Dashboard
- Upload page
- Document list
- Document details
- Version history
- Download action
- Permission UI where appropriate
- Error states
- Loading states

Frontend communicates only through backend APIs.

Frontend must never connect directly to:

```text
PostgreSQL
MinIO
```

---

# 8. Agent 4 — Database Engineer

Implement:

```text
users
roles
user_roles
documents
document_versions
document_metadata
audit_logs
document_permissions
```

Use:

```text
PostgreSQL
SQLAlchemy 2.x
Alembic
UUID
```

All schema changes must be represented through migrations.

---

# 9. Agent 5 — QA / Testing Engineer

Implement:

- Unit tests
- Integration tests
- API tests
- Frontend tests
- E2E tests
- Security tests
- Regression tests

Minimum overall target:

```text
80%+
```

Critical business logic target:

```text
90%+
```

---

# 10. Agent 6 — Security Reviewer

Review:

- Authentication
- Authorization
- File validation
- MIME validation
- File size limits
- Path traversal
- IDOR-style access
- Secret handling
- Password hashing
- JWT handling
- MinIO access
- Error information leakage

---

# 11. Agent 7 — Integration Reviewer

Verify the complete system:

```text
React
  ↓
FastAPI
  ↓
PostgreSQL
  ↓
MinIO
```

The reviewer must verify that independently developed modules work together.

---

# 12. Repository Structure

OpenCode should create a repository approximately following:

```text
ai-knowledge-platform/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── auth.py
│   │   │       ├── users.py
│   │   │       ├── documents.py
│   │   │       ├── permissions.py
│   │   │       └── audit_logs.py
│   │   │
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   └── exceptions.py
│   │   │
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── role.py
│   │   │   ├── document.py
│   │   │   ├── document_version.py
│   │   │   ├── document_metadata.py
│   │   │   ├── document_permission.py
│   │   │   └── audit_log.py
│   │   │
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── storage/
│   │   ├── middleware/
│   │   ├── utils/
│   │   └── main.py
│   │
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── api/
│   │
│   ├── migrations/
│   ├── requirements/
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── utils/
│   │   └── tests/
│   │
│   ├── e2e/
│   ├── package.json
│   └── Dockerfile
│
├── docs/
│   ├── architecture.md
│   ├── database_schema.md
│   ├── api_contracts.md
│   ├── coding_standards.md
│   ├── testing_strategy.md
│   ├── Phase_1.md
│   ├── Phase_1_Implementation.md
│   └── decisions/
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

The exact structure may be adjusted if required by the selected libraries, but the architectural separation must remain.

---

# 13. Infrastructure Setup

Create Docker Compose services:

```text
frontend
backend
postgres
minio
```

Optional development-only service:

```text
minio-console
```

---

# 14. PostgreSQL Configuration

Use environment variables:

```text
POSTGRES_DB
POSTGRES_USER
POSTGRES_PASSWORD
POSTGRES_HOST
POSTGRES_PORT
DATABASE_URL
```

Never hardcode credentials.

---

# 15. MinIO Configuration

Use:

```text
MINIO_ENDPOINT
MINIO_ACCESS_KEY
MINIO_SECRET_KEY
MINIO_BUCKET
MINIO_SECURE
```

Example development bucket:

```text
knowledge-documents
```

The bucket must be private.

---

# 16. Environment Configuration

Create:

```text
.env.example
```

It must contain configuration placeholders but no real secrets.

Example:

```text
APP_ENV=development

DATABASE_URL=postgresql+asyncpg://user:password@postgres:5432/knowledge_db

JWT_SECRET_KEY=change-me
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60

MINIO_ENDPOINT=minio:9000
MINIO_ACCESS_KEY=change-me
MINIO_SECRET_KEY=change-me
MINIO_BUCKET=knowledge-documents
MINIO_SECURE=false

MAX_FILE_SIZE_MB=50
```

Production secrets must be injected through the deployment environment.

---

# 17. Database Implementation

Create SQLAlchemy models for:

```text
User
Role
UserRole
Document
DocumentVersion
DocumentMetadata
AuditLog
DocumentPermission
```

---

# 18. Database Constraints

Implement:

## Users

Unique:

```text
username
email
```

---

## User Roles

Unique:

```text
(user_id, role_id)
```

---

## Document Versions

Unique:

```text
(document_id, version_number)
```

---

## Document Metadata

One metadata record per document.

---

## Permissions

Prevent duplicate active permissions for:

```text
(document_id, user_id, permission_type)
```

where appropriate.

---

# 19. Database Migrations

Initialize Alembic.

Create an initial migration.

Migration must create all Phase 1 tables.

Verify:

```bash
alembic upgrade head
```

works on an empty database.

---

# 20. Seed Data

Create development seed data for:

```text
Admin
Knowledge Manager
Contributor
Viewer
```

Create a development administrator account only through configurable seed credentials.

Do not commit real passwords.

---

# 21. Authentication Implementation

Implement JWT-based authentication.

Flow:

```text
POST /api/v1/auth/login
        ↓
Validate credentials
        ↓
Verify password hash
        ↓
Generate JWT
        ↓
Return access token
```

Password storage:

```text
bcrypt
```

Never store plaintext passwords.

---

# 22. Authorization Implementation

Implement dependency-based authorization.

Example concepts:

```text
get_current_user()
require_role()
require_permission()
```

Authorization must happen on the backend.

Frontend restrictions are not security controls.

---

# 23. Default Role Behavior

Implement these baseline permissions:

### Admin

Can:

- Manage users
- Manage roles
- Upload documents
- View documents
- Download documents
- Create versions
- Delete documents
- Manage permissions
- View audit logs

### Knowledge Manager

Can:

- Upload documents
- View documents
- Download documents
- Create versions
- Manage document permissions
- View relevant audit logs

### Contributor

Can:

- Upload documents
- View documents they are permitted to access
- Create versions where permitted
- Download permitted documents

### Viewer

Can:

- View permitted documents
- Download permitted documents

The exact permission matrix must remain configurable rather than hardcoded throughout the application.

---

# 24. File Upload Implementation

Endpoint:

```http
POST /api/v1/documents/upload
```

Use:

```text
multipart/form-data
```

Supported:

```text
.pdf
.docx
.ppt
.pptx
```

---

# 25. File Validation Pipeline

The backend must perform validation in this order:

```text
Receive Upload
      ↓
Check Request
      ↓
Check File Size
      ↓
Check Extension
      ↓
Check MIME Type
      ↓
Inspect File Signature where practical
      ↓
Generate Safe Storage Key
      ↓
Store File
```

Do not trust frontend validation.

---

# 26. Maximum File Size

Default:

```text
50 MB
```

The limit must be configurable.

Use:

```text
MAX_FILE_SIZE_MB
```

Do not hardcode the limit in multiple locations.

---

# 27. Storage Key Generation

Never use the raw filename as the complete storage path.

Recommended pattern:

```text
documents/{document_uuid}/versions/{version_uuid}/original_filename
```

Example:

```text
documents/
  9e4.../
    versions/
      6ab.../
        policy.pdf
```

The generated storage key must prevent:

- Path traversal
- Filename collisions
- Accidental overwrites

---

# 28. Checksum

Calculate SHA-256 for each uploaded file.

Store:

```text
checksum_sha256
```

in `document_versions`.

Use it to support integrity verification and duplicate detection.

---

# 29. Document Creation Flow

For a new document:

```text
Upload
  ↓
Validate
  ↓
Generate Document UUID
  ↓
Create Document
  ↓
Create Version 1
  ↓
Upload Object to MinIO
  ↓
Extract Metadata
  ↓
Create Metadata Record
  ↓
Create Audit Log
  ↓
Commit Transaction
```

The implementation must define a recovery strategy for failures between MinIO and PostgreSQL.

---

# 30. Existing Document / New Version Flow

When the user uploads a new version:

```text
Upload
  ↓
Validate
  ↓
Find Document
  ↓
Determine Next Version
  ↓
Create New Version
  ↓
Store New Object
  ↓
Extract Metadata
  ↓
Update Current Version
  ↓
Create Audit Log
```

Previous versions must remain unchanged.

---

# 31. Version Numbering

Use sequential integers:

```text
1
2
3
4
...
```

The next version must be calculated safely under concurrent uploads.

OpenCode must prevent:

```text
Version 2
Version 2
```

from being created simultaneously for the same document.

Database uniqueness constraints must provide final protection.

---

# 32. Metadata Extraction

Create a dedicated metadata service.

Example:

```text
MetadataExtractor
```

It must dispatch based on file type.

Conceptually:

```text
PDF
 ↓
PDF Metadata Extractor

DOCX
 ↓
DOCX Metadata Extractor

PPT/PPTX
 ↓
Presentation Metadata Extractor
```

Metadata extraction must not be embedded directly in API routes.

---

# 33. Metadata Failure Handling

If optional metadata is unavailable:

```text
author = null
title = null
```

where allowed.

The system should not fail a valid upload merely because optional metadata is missing.

Corrupted or unreadable documents should return an appropriate validation/processing error.

---

# 34. Document Listing

Endpoint:

```http
GET /api/v1/documents
```

Support:

```text
page
page_size
search
file_type
```

Do not load all documents into memory.

Use database-level pagination.

---

# 35. Document Search in Phase 1

The `search` parameter is limited to basic metadata/document-name filtering.

Example:

```text
?search=policy
```

This is NOT semantic search.

Semantic search belongs to a future RAG phase.

---

# 36. Document Details

Endpoint:

```http
GET /api/v1/documents/{document_id}
```

Return:

- Document ID
- Name
- Type
- Current version
- Uploader
- Created date
- Updated date
- Relevant metadata

Do not expose internal storage credentials.

---

# 37. Document Download

Endpoint:

```http
GET /api/v1/documents/{document_id}/download
```

Backend must verify authorization before generating a download URL.

Use a temporary MinIO presigned URL.

Do not expose:

```text
MINIO_ACCESS_KEY
MINIO_SECRET_KEY
```

to the frontend.

---

# 38. Soft Delete

Endpoint:

```http
DELETE /api/v1/documents/{document_id}
```

The operation must mark the document as deleted.

Historical versions must remain available to authorized governance/admin workflows.

Do not physically delete historical knowledge as part of normal Phase 1 deletion.

---

# 39. Audit Logging

Create a centralized audit service:

```text
AuditService
```

Log at minimum:

```text
LOGIN
UPLOAD_DOCUMENT
VERSION_CREATED
VIEW_DOCUMENT
DOWNLOAD_DOCUMENT
DELETE_DOCUMENT
PERMISSION_CHANGED
```

Each log should contain relevant identifiers and structured details.

Never store passwords, JWTs, or secrets.

---

# 40. API Implementation

Implement the contracts defined in:

```text
api_contracts.md
```

Required groups:

```text
/auth
/users
/documents
/documents/{id}/metadata
/documents/{id}/versions
/documents/{id}/permissions
/documents/{id}/audit-logs
/audit-logs
```

Use:

```text
/api/v1
```

as the API prefix.

---

# 41. Pydantic Schemas

Create separate request and response schemas.

Examples:

```text
LoginRequest
TokenResponse

UserCreateRequest
UserResponse

DocumentResponse
DocumentListResponse

DocumentMetadataResponse

DocumentVersionResponse

PermissionCreateRequest
PermissionResponse

AuditLogResponse
```

Do not expose SQLAlchemy ORM objects directly from API endpoints.

---

# 42. Error Handling

Implement centralized exception handling.

Return the standardized error format defined in:

```text
api_contracts.md
```

Examples:

```text
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
413 Payload Too Large
422 Unprocessable Entity
500 Internal Server Error
```

Do not expose internal stack traces to clients.

Stack traces may be logged securely on the server.

---

# 43. Frontend Implementation

Use:

```text
React
TypeScript
Tailwind CSS
React Query
Axios
```

TypeScript strict mode must be enabled.

---

# 44. Frontend Pages

Implement:

```text
/login
/dashboard
/documents
/documents/:id
/upload
```

Additional routes may be created where required.

---

# 45. Login UI

Provide:

- Email input
- Password input
- Submit button
- Loading state
- Error state

On successful login:

```text
Login
 ↓
Store authentication state
 ↓
Navigate to Dashboard
```

Do not expose JWT secrets or backend credentials.

---

# 46. Upload UI

Implement:

```text
FileUploader
```

Features:

- Drag and drop
- File selection
- File type validation
- File size validation
- Upload progress
- Success message
- Failure message

Frontend validation improves UX but does not replace backend validation.

---

# 47. Document List UI

Display:

```text
Document Name
File Type
Current Version
Uploaded By
Upload Date
Actions
```

Actions may include:

```text
View
Download
Version History
Delete
```

Actions must respect permissions.

---

# 48. Version History UI

Display:

```text
Version
Uploaded By
Created At
```

Example:

```text
Version 1
Version 2
Version 3
```

Do not allow users to modify historical versions directly.

---

# 49. API Client

Create a centralized Axios client.

Example:

```text
services/apiClient.ts
```

Services:

```text
services/authService.ts
services/documentService.ts
services/userService.ts
services/permissionService.ts
services/auditService.ts
```

React components must use services/hooks rather than directly constructing HTTP requests.

---

# 50. React Query

Use React Query for server state.

Handle:

```text
loading
success
error
refetch
cache invalidation
```

After successful upload:

```text
Invalidate document list
```

so the newly uploaded document appears without requiring a full page reload.

---

# 51. Testing Implementation

Every feature must include tests during implementation.

Backend:

```text
tests/unit/
tests/integration/
tests/api/
```

Frontend:

```text
src/tests/
```

E2E:

```text
frontend/e2e/
```

---

# 52. Required Backend Tests

At minimum:

```text
test_health
test_login_success
test_login_invalid_password
test_unauthorized_request

test_upload_pdf
test_upload_docx
test_upload_ppt
test_upload_pptx

test_invalid_extension
test_invalid_mime_type
test_file_too_large
test_path_traversal_filename

test_document_listing
test_document_details
test_document_download

test_create_version
test_version_sequence
test_duplicate_version_protection

test_soft_delete
test_permissions
test_audit_logging
```

---

# 53. Required Frontend Tests

At minimum:

```text
FileUploader.test.tsx
DocumentTable.test.tsx
Login.test.tsx
DocumentDetails.test.tsx
VersionHistory.test.tsx
```

Test:

- Rendering
- User interaction
- Loading
- Success
- Empty state
- Error state

---

# 54. Required E2E Tests

At minimum:

```text
login.spec.ts
upload-document.spec.ts
document-version.spec.ts
permissions.spec.ts
document-delete.spec.ts
```

The most important E2E workflow:

```text
Login
 ↓
Upload
 ↓
MinIO storage
 ↓
PostgreSQL record
 ↓
Audit record
 ↓
Document visible
 ↓
Download
```

---

# 55. Security Tests

OpenCode must test:

```text
Path traversal
Invalid MIME type
File extension spoofing
Oversized files
Missing JWT
Invalid JWT
Expired JWT
Unauthorized document access
Unauthorized delete
Unauthorized permission modification
SQL injection attempts
```

---

# 56. Integration Test Environment

Integration tests must run against actual:

```text
PostgreSQL
MinIO
```

when testing their integration behavior.

Do not replace every external dependency with mocks.

Unit tests may use mocks when isolation is the purpose.

---

# 57. Docker Implementation

Create:

```text
docker-compose.yml
```

Services:

```text
postgres
minio
backend
frontend
```

All services must communicate using Docker Compose service names rather than hardcoded local IP addresses.

---

# 58. Health Checks

Docker services should have health checks where practical.

Backend health endpoint:

```http
GET /health
```

Expected:

```json
{
  "status": "healthy"
}
```

Backend should not report healthy if its required dependencies are unavailable if dependency-aware health is implemented.

---

# 59. Documentation

Update:

```text
README.md
```

with:

- Prerequisites
- Docker setup
- Environment setup
- Database migration
- Seed data
- Running backend
- Running frontend
- Running tests
- API documentation
- Troubleshooting

---

# 60. Implementation Order

OpenCode should implement Phase 1 in this order:

## Step 1 — Repository Setup

```text
Create repository
Create backend
Create frontend
Create docs
Create Docker configuration
```

---

## Step 2 — Infrastructure

```text
PostgreSQL
MinIO
Docker networking
Environment configuration
```

---

## Step 3 — Database

```text
SQLAlchemy
Models
Alembic
Migration
Seed data
```

---

## Step 4 — Backend Foundation

```text
FastAPI
Configuration
Logging
Exception handling
Dependencies
```

---

## Step 5 — Authentication

```text
Password hashing
Login
JWT
Current user
RBAC
```

---

## Step 6 — Storage Service

```text
MinIO client
Bucket initialization
Upload
Download URL
Checksum
```

---

## Step 7 — Document Service

```text
Document creation
Document retrieval
Version creation
Metadata extraction
Soft deletion
```

---

## Step 8 — APIs

Implement endpoints according to:

```text
api_contracts.md
```

---

## Step 9 — Audit & Permissions

```text
Audit service
Permission service
Authorization dependencies
```

---

## Step 10 — Backend Testing

Run:

```text
Unit
Integration
API
Security
```

---

## Step 11 — Frontend

Implement:

```text
Login
Dashboard
Upload
Documents
Document Details
Version History
```

---

## Step 12 — Frontend Testing

Run:

```text
Component tests
Integration tests
Build
```

---

## Step 13 — E2E

Run complete workflows using Playwright.

---

## Step 14 — Security Review

Run security checklist.

---

## Step 15 — Final Integration

Verify:

```text
React
 ↓
FastAPI
 ↓
PostgreSQL
 ↓
MinIO
```

---

# 61. Git Commit Strategy

Use logical commits.

Recommended:

```text
chore: initialize project structure

chore: configure docker services

feat: add database models and migrations

feat: implement authentication

feat: implement minio storage service

feat: implement document upload

feat: implement document versioning

feat: implement document metadata

feat: implement permissions

feat: implement audit logging

feat: implement document frontend

test: add backend document tests

test: add frontend tests

test: add phase 1 e2e tests

docs: update phase 1 documentation
```

Avoid one giant commit containing the entire project.

---

# 62. Definition of Done

Phase 1 is complete only when all of the following are true.

## Infrastructure

- [ ] Docker Compose starts successfully
- [ ] PostgreSQL available
- [ ] MinIO available
- [ ] Backend available
- [ ] Frontend available

## Database

- [ ] All Phase 1 tables implemented
- [ ] Alembic migration works
- [ ] Constraints implemented
- [ ] Indexes implemented
- [ ] Seed data works

## Authentication

- [ ] Login works
- [ ] JWT works
- [ ] Passwords hashed
- [ ] RBAC works

## Documents

- [ ] PDF upload works
- [ ] DOCX upload works
- [ ] PPT upload works
- [ ] PPTX upload works
- [ ] File validation works
- [ ] Metadata extraction works
- [ ] MinIO storage works
- [ ] SHA-256 checksum stored

## Versioning

- [ ] Version 1 created
- [ ] New versions created
- [ ] Previous versions preserved
- [ ] Concurrent version collision prevented

## Governance

- [ ] Permissions work
- [ ] Soft delete works
- [ ] Audit logs created
- [ ] Unauthorized operations rejected

## Frontend

- [ ] Login page works
- [ ] Upload page works
- [ ] Document list works
- [ ] Document details work
- [ ] Version history works
- [ ] Download works
- [ ] Loading states work
- [ ] Error states work

## Testing

- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] API tests pass
- [ ] Security tests pass
- [ ] Frontend tests pass
- [ ] E2E tests pass
- [ ] Coverage target achieved

## Documentation

- [ ] README updated
- [ ] API documentation available
- [ ] Environment variables documented
- [ ] Architecture unchanged or documented
- [ ] Important implementation decisions documented

---

# 63. Final Validation Workflow

Before declaring Phase 1 complete, execute:

```text
1. Start Docker environment
        ↓
2. Run database migrations
        ↓
3. Seed development data
        ↓
4. Start backend
        ↓
5. Start frontend
        ↓
6. Run backend unit tests
        ↓
7. Run backend integration tests
        ↓
8. Run API tests
        ↓
9. Run frontend tests
        ↓
10. Build frontend
        ↓
11. Run Playwright E2E tests
        ↓
12. Run security tests
        ↓
13. Verify Docker restart
        ↓
14. Verify API documentation
        ↓
15. Verify README
        ↓
16. Final integration review
```

---

# 64. OpenCode Final Instruction

OpenCode must treat this document as an **implementation contract**, not as a suggestion.

Before writing code:

```text
Read all project documentation.
Create an implementation plan.
Identify dependencies.
```

During implementation:

```text
Implement one logical feature at a time.
Write tests alongside the feature.
Run relevant tests.
Do not bypass failing tests.
```

After implementation:

```text
Run the complete Phase 1 test suite.
Verify Docker deployment.
Verify API contracts.
Verify database migrations.
Verify security requirements.
Verify frontend/backend integration.
```

OpenCode must not:

```text
- Introduce RAG in Phase 1
- Introduce an LLM in Phase 1
- Introduce a vector database in Phase 1
- Replace PostgreSQL without approval
- Replace MinIO without approval
- Change API contracts without documenting the change
- Store files directly inside PostgreSQL
- Store secrets in source code
- Put business logic inside API routers
- Put database queries inside React components
- Skip tests
- Remove failing tests
- Use production credentials
- Delete historical document versions
```

If an implementation requirement cannot be satisfied exactly, OpenCode must document the deviation in:

```text
docs/decisions/
```

with:

```text
Decision
Reason
Alternatives considered
Impact
```

---

# 65. Phase 1 Completion Statement

OpenCode may mark Phase 1 as:

```text
PHASE 1 COMPLETE
```

only after all Definition of Done requirements have passed.

The resulting system must provide a stable foundation for:

```text
Phase 2
   ↓
OCR + Document Parsing + Text Extraction

Phase 3
   ↓
Chunking + Embeddings + Vector Search

Phase 4
   ↓
RAG + Context-Aware Retrieval

Phase 5
   ↓
Knowledge Governance + Organizational Memory

Phase 6
   ↓
Knowledge Graph + Advanced Analytics
```

Phase 1 must therefore prioritize **correctness, traceability, version preservation, security, modularity, and testability** over premature AI functionality.