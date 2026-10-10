
# AI Knowledge Governance & Preservation Platform
## Coding Standards & Development Guidelines

Version: 1.0  
Applies To:

- Backend (FastAPI)
- Frontend (React)
- Database (PostgreSQL)
- Infrastructure (Docker)
- Testing
- Documentation

This document is mandatory for all contributors and AI coding agents (OpenCode, Claude Code, Cursor, Copilot, etc.).

---

# 1. Core Development Principles

## Maintainability First

Code must be:

- Readable
- Testable
- Modular
- Extensible

Avoid writing code optimized only for speed of development.

---

## Single Responsibility Principle

Each module must have one responsibility.

Good:

```text id="m7b12x"
DocumentService
MetadataService
VersionService
```

Bad:

```text id="mkzsl5"
DocumentEverythingService
```

---

## Separation of Concerns

Never mix:

- UI Logic
- Business Logic
- Database Logic

Each layer must remain independent.

---

# 2. Project Structure Standards

---

## Backend Structure

```text id="7ye15j"
backend/
│
├── app/
│   ├── api/
│   ├── core/
│   ├── models/
│   ├── schemas/
│   ├── repositories/
│   ├── services/
│   ├── middleware/
│   ├── utils/
│   └── tests/
│
├── migrations/
├── scripts/
└── requirements/
```

---

## Frontend Structure

```text id="m64zxv"
frontend/
│
├── src/
│   ├── pages/
│   ├── components/
│   ├── services/
│   ├── hooks/
│   ├── store/
│   ├── types/
│   ├── utils/
│   └── tests/
```

---

# 3. Python Standards

---

## Python Version

Required:

```text id="oqlk6z"
Python 3.12+
```

---

## Formatting

Use:

```text id="zzuzn5"
black
```

Line length:

```text id="22sijw"
88
```

---

## Import Order

```python id="d32fza"
# Standard Library

# Third Party

# Local Application
```

Example:

```python id="mtxfp8"
import uuid

from fastapi import APIRouter

from app.services.document_service import DocumentService
```

---

## Naming Conventions

### Classes

```python id="8xlt0n"
DocumentService
DocumentRepository
UploadDocumentRequest
```

Use:

```text id="q06k7d"
PascalCase
```

---

### Functions

```python id="4tk0iv"
upload_document()
extract_metadata()
```

Use:

```text id="gfkm7v"
snake_case
```

---

### Variables

```python id="e6p5pr"
document_id
storage_path
```

Use:

```text id="xyr22r"
snake_case
```

---

### Constants

```python id="fjqzhg"
MAX_FILE_SIZE
ALLOWED_EXTENSIONS
```

Use:

```text id="fczxbi"
UPPER_CASE
```

---

# 4. FastAPI Standards

---

## API Layer

Only responsible for:

- Request parsing
- Validation
- Response generation

Must NOT contain:

- SQL queries
- Business logic

Example:

```python id="wwmv7o"
@router.post("/upload")
async def upload_document():
    return service.upload_document()
```

---

## Service Layer

Responsible for:

- Business rules
- Metadata extraction
- Validation

Example:

```python id="jlwm04"
DocumentService
```

---

## Repository Layer

Responsible for:

- Database access only

Example:

```python id="k6k1xz"
DocumentRepository
```

---

## Dependency Injection

Always use FastAPI dependency injection.

Example:

```python id="enp45h"
Depends(get_db)
Depends(get_current_user)
```

---

# 5. SQLAlchemy Standards

---

## ORM Only

Do NOT use raw SQL unless necessary.

Preferred:

```python id="p9jls3"
session.query(Document)
```

---

## UUID Keys

All entities use UUID.

Example:

```python id="u7g8kv"
id = Column(UUID)
```

---

## Relationships

Explicitly define:

```python id="onit6j"
relationship()
```

for all foreign keys.

---

# 6. React Standards

---

## React Version

Required:

```text id="az2j6k"
React 19+
```

---

## TypeScript

Strict mode must be enabled.

```json id="a5b0wj"
{
  "strict": true
}
```

---

## Component Naming

Use:

```typescript id="u7h5xz"
DocumentTable
FileUploader
SearchBox
```

PascalCase only.

---

## Hooks Naming

Use:

```typescript id="kktc7z"
useDocuments
useUpload
```

---

## File Naming

Use:

```text id="l38cfx"
DocumentTable.tsx
FileUploader.tsx
```

Never:

```text id="6q0d7f"
documenttable.tsx
```

---

# 7. API Integration Standards

Use:

```text id="kq18ja"
Axios
```

Create centralized API client.

Example:

```typescript id="rcr6d0"
apiClient.ts
```

All API calls must go through services.

Never call APIs directly from components.

---

# 8. State Management Standards

Use:

```text id="0j4cqv"
React Query
```

for server state.

Avoid unnecessary global state.

---

# 9. Error Handling Standards

---

## Backend

Never return:

```python id="g7imv7"
raise Exception()
```

Use custom exceptions.

Example:

```python id="oyhkmn"
DocumentNotFoundException
InvalidFileException
```

---

## Frontend

Always display user-friendly messages.

Bad:

```text id="rz3rn6"
500 Internal Server Error
```

Good:

```text id="5ym7a0"
Unable to upload document.
Please try again.
```

---

# 10. Logging Standards

---

## Logging Framework

Use:

```text id="bx5jxh"
Python logging
```

---

## Log Levels

Allowed:

```text id="wcz0k4"
DEBUG
INFO
WARNING
ERROR
CRITICAL
```

---

## Example

```python id="7xk6sl"
logger.info("Document uploaded successfully")
```

---

## Never Log

Do NOT log:

```text id="v2xmyt"
passwords
tokens
private keys
```

---

# 11. Security Standards

---

## Passwords

Must use:

```text id="qnsxmq"
bcrypt
```

Never store plaintext passwords.

---

## Secrets

Must be stored in:

```text id="8p34mn"
.env
```

Never commit secrets.

---

## File Upload Security

Validate:

- File extension
- MIME type
- File size

Reject invalid uploads.

---

## SQL Injection

Always use ORM parameterization.

Never concatenate SQL strings.

---

# 12. Docker Standards

---

## Services

Required:

```text id="b5s92x"
frontend
backend
postgres
minio
```

---

## Docker Compose

Single command:

```bash id="bhkp6l"
docker compose up
```

must start the system.

---

# 13. Git Standards

---

## Branch Strategy

Main branches:

```text id="e6f1r8"
main
develop
```

Feature branches:

```text id="jlwmj6"
feature/document-upload
feature/version-tracking
```

---

## Commit Messages

Format:

```text id="ntlfpt"
type: description
```

Examples:

```text id="pq0qv7"
feat: add document upload service

fix: resolve metadata extraction bug

test: add upload integration tests
```

---

## Allowed Types

```text id="uv8k85"
feat
fix
refactor
test
docs
chore
```

---

# 14. Documentation Standards

All public functions require docstrings.

Example:

```python id="1e6n5e"
def upload_document():
    """
    Uploads a document and stores metadata.
    """
```

---

## README Requirements

Must contain:

- Setup Instructions
- Environment Variables
- Docker Commands
- API Usage
- Testing Instructions

---

# 15. Testing Standards

---

## Backend

Framework:

```text id="2e50pw"
pytest
```

Coverage Target:

```text id="1zh9cs"
80%
```

Minimum.

---

## Frontend

Frameworks:

```text id="3d4e8v"
Jest
React Testing Library
```

---

## E2E

Framework:

```text id="7jv7n0"
Playwright
```

---

# 16. Database Standards

---

## Naming

Tables:

```text id="9xz2gq"
documents
document_versions
```

Columns:

```text id="0hkq3e"
created_at
updated_at
```

---

## Migrations

Use:

```text id="fmmx1x"
Alembic
```

Never modify production schema manually.

---

# 17. Code Review Checklist

Before merge verify:

- Code builds successfully
- Tests pass
- No secrets committed
- Linting passes
- Formatting passes
- Documentation updated
- No duplicate code
- Security checks passed

---

# 18. OpenCode Development Rules

OpenCode must:

1. Follow Clean Architecture.
2. Use Service-Repository Pattern.
3. Use SQLAlchemy ORM.
4. Use Pydantic schemas.
5. Generate Alembic migrations.
6. Use React + TypeScript strict mode.
7. Write tests for all new functionality.
8. Keep business logic out of controllers.
9. Use dependency injection.
10. Maintain modular design.

OpenCode must NOT:

- Put SQL inside API routes.
- Put business logic inside React components.
- Use hardcoded secrets.
- Skip tests.
- Create monolithic service classes.
- Introduce AI/RAG components in Phase 1.

---

# 19. Definition of Done

A feature is complete only when:

- Code implemented
- Tests written
- Tests passing
- Documentation updated
- Code reviewed
- Linting passing
- Security validation completed

Deployment must succeed using:

```bash id="h3w8gj"
docker compose up
```

without manual intervention.

---

# 20. Quality Gates

Backend:

```text id="d6mjlwm"
pytest passes
ruff passes
black passes
```

Frontend:

```text id="3vk9aq"
npm test passes
npm run build passes
```

Infrastructure:

```text id="jvbhgk"
docker compose up passes
```

Only code meeting all quality gates may be merged.