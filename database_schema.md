
# AI Knowledge Governance & Preservation Platform
## Database Schema Specification

Version: 1.0  
Database: PostgreSQL 16+  
ORM: SQLAlchemy 2.x  
Migration Tool: Alembic

---

# 1. Purpose

This document defines the database design for the AI Knowledge Governance & Preservation Platform.

The schema is designed to support:

- Document Management
- Metadata Management
- Version Tracking
- User Management
- Role-Based Access Control (RBAC)
- Audit Logging
- Knowledge Governance
- Future OCR Integration
- Future RAG Integration
- Future Knowledge Graph Integration

The database must be normalized to at least Third Normal Form (3NF).

---

# 2. Entity Relationship Overview

```text
User
 │
 ├── uploads many Documents
 │
 ├── creates many Audit Logs
 │
 ▼

Document
 │
 ├── has many Versions
 ├── has one Metadata Record
 ├── has many Audit Logs
 │
 ▼

Document Version
 │
 └── stores version history

Document Metadata
 │
 └── stores extracted metadata

Audit Log
 │
 └── stores governance history
```

---

# 3. Database Naming Standards

## Tables

Use:

```text
snake_case
plural_names
```

Examples:

```text
users
documents
document_versions
audit_logs
```

---

## Columns

Use:

```text
snake_case
```

Example:

```text
created_at
updated_at
uploaded_by
```

---

## Primary Keys

All tables must use:

```sql
UUID
```

Example:

```sql
id UUID PRIMARY KEY
```

---

# 4. Users Table

## Purpose

Stores platform users.

---

### Table

```sql
users
```

---

### Columns

| Column | Type | Constraints |
|----------|----------|----------|
| id | UUID | PK |
| username | VARCHAR(100) | UNIQUE NOT NULL |
| email | VARCHAR(255) | UNIQUE NOT NULL |
| password_hash | TEXT | NOT NULL |
| first_name | VARCHAR(100) | NULL |
| last_name | VARCHAR(100) | NULL |
| is_active | BOOLEAN | DEFAULT TRUE |
| created_at | TIMESTAMP | NOT NULL |
| updated_at | TIMESTAMP | NOT NULL |

---

### Indexes

```sql
CREATE INDEX idx_users_email
ON users(email);
```

---

# 5. Roles Table

## Purpose

Stores RBAC roles.

---

### Table

```sql
roles
```

---

### Columns

| Column | Type |
|----------|----------|
| id | UUID |
| role_name | VARCHAR(50) |
| description | TEXT |

---

### Default Roles

```text
Admin
Knowledge Manager
Contributor
Viewer
```

---

# 6. User Roles Table

## Purpose

Many-to-many relationship between users and roles.

---

### Table

```sql
user_roles
```

---

### Columns

| Column | Type |
|----------|----------|
| id | UUID |
| user_id | UUID |
| role_id | UUID |

---

### Relationships

```text
user_id → users.id
role_id → roles.id
```

---

# 7. Documents Table

## Purpose

Stores document master records.

---

### Table

```sql
documents
```

---

### Columns

| Column | Type | Constraints |
|----------|----------|----------|
| id | UUID | PK |
| document_name | VARCHAR(500) | NOT NULL |
| file_type | VARCHAR(20) | NOT NULL |
| current_version | INTEGER | NOT NULL |
| uploaded_by | UUID | FK |
| is_deleted | BOOLEAN | DEFAULT FALSE |
| created_at | TIMESTAMP | NOT NULL |
| updated_at | TIMESTAMP | NOT NULL |

---

### Relationships

```text
uploaded_by → users.id
```

---

### Indexes

```sql
CREATE INDEX idx_documents_name
ON documents(document_name);

CREATE INDEX idx_documents_type
ON documents(file_type);
```

---

# 8. Document Versions Table

## Purpose

Stores all uploaded versions.

No file should ever be overwritten.

---

### Table

```sql
document_versions
```

---

### Columns

| Column | Type |
|----------|----------|
| id | UUID |
| document_id | UUID |
| version_number | INTEGER |
| storage_path | TEXT |
| file_size_bytes | BIGINT |
| checksum_sha256 | VARCHAR(255) |
| uploaded_by | UUID |
| created_at | TIMESTAMP |

---

### Relationships

```text
document_id → documents.id
uploaded_by → users.id
```

---

### Example

```text
EmployeePolicy.pdf

Version 1
Version 2
Version 3
```

All records remain permanently stored.

---

# 9. Document Metadata Table

## Purpose

Stores extracted metadata.

---

### Table

```sql
document_metadata
```

---

### Columns

| Column | Type |
|----------|----------|
| id | UUID |
| document_id | UUID |
| author | VARCHAR(255) |
| title | VARCHAR(500) |
| page_count | INTEGER |
| slide_count | INTEGER |
| language | VARCHAR(50) |
| created_at | TIMESTAMP |

---

### Relationships

```text
document_id → documents.id
```

---

### Notes

PDF:

```text
author
page_count
title
```

PPTX:

```text
slide_count
author
```

DOCX:

```text
author
page_count
```

---

# 10. Audit Logs Table

## Purpose

Track every governance activity.

---

### Table

```sql
audit_logs
```

---

### Columns

| Column | Type |
|----------|----------|
| id | UUID |
| user_id | UUID |
| document_id | UUID |
| action_type | VARCHAR(100) |
| action_details | JSONB |
| ip_address | VARCHAR(100) |
| created_at | TIMESTAMP |

---

### Relationships

```text
user_id → users.id
document_id → documents.id
```

---

### Example Actions

```text
UPLOAD_DOCUMENT
DELETE_DOCUMENT
VIEW_DOCUMENT
DOWNLOAD_DOCUMENT
LOGIN
LOGOUT
```

---

# 11. Access Control Table

## Purpose

Stores document-level permissions.

---

### Table

```sql
document_permissions
```

---

### Columns

| Column | Type |
|----------|----------|
| id | UUID |
| document_id | UUID |
| user_id | UUID |
| permission_type | VARCHAR(50) |
| granted_by | UUID |
| created_at | TIMESTAMP |

---

### Permission Types

```text
READ
WRITE
DELETE
MANAGE
```

---

# 12. Future OCR Table

## Purpose

Stores OCR extraction results.

Not required in Phase 1.

---

### Table

```sql
ocr_results
```

---

### Columns

| Column | Type |
|----------|----------|
| id | UUID |
| document_version_id | UUID |
| extracted_text | TEXT |
| confidence_score | DECIMAL(5,2) |
| created_at | TIMESTAMP |

---

# 13. Future Chunks Table

## Purpose

Stores text chunks for RAG.

Not required in Phase 1.

---

### Table

```sql
document_chunks
```

---

### Columns

| Column | Type |
|----------|----------|
| id | UUID |
| document_version_id | UUID |
| chunk_index | INTEGER |
| chunk_text | TEXT |
| token_count | INTEGER |
| created_at | TIMESTAMP |

---

# 14. Future Embeddings Table

## Purpose

Stores embedding references.

Actual vectors remain in Qdrant.

---

### Table

```sql
embeddings
```

---

### Columns

| Column | Type |
|----------|----------|
| id | UUID |
| chunk_id | UUID |
| qdrant_point_id | UUID |
| embedding_model | VARCHAR(255) |
| created_at | TIMESTAMP |

---

# 15. Future Knowledge Graph Tables

## Purpose

Support organizational memory.

---

### Entities Table

```sql
knowledge_entities
```

Columns:

```text
id
entity_name
entity_type
created_at
```

---

### Relationships Table

```sql
knowledge_relationships
```

Columns:

```text
id
source_entity_id
target_entity_id
relationship_type
created_at
```

---

# 16. Common Columns Standard

Every table must contain where applicable:

```sql
created_at TIMESTAMP NOT NULL
updated_at TIMESTAMP NOT NULL
```

Timezone:

```sql
TIMESTAMP WITH TIME ZONE
```

Recommended.

---

# 17. Soft Delete Policy

Never physically delete documents.

Use:

```sql
is_deleted BOOLEAN
```

Benefits:

- Governance compliance
- Historical recovery
- Auditability

---

# 18. Data Retention Policy

Documents:

```text
Permanent
```

Versions:

```text
Permanent
```

Audit Logs:

```text
Permanent
```

OCR Results:

```text
Configurable
```

---

# 19. Phase 1 Required Tables

OpenCode must implement:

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

---

# 20. Phase 1 Excluded Tables

Do NOT implement yet:

```text
ocr_results
document_chunks
embeddings
knowledge_entities
knowledge_relationships
```

Reserved for future phases.

---

# 21. Mermaid ER Diagram

```mermaid
erDiagram

USERS ||--o{ DOCUMENTS : uploads

USERS ||--o{ AUDIT_LOGS : creates

USERS ||--o{ USER_ROLES : assigned

ROLES ||--o{ USER_ROLES : contains

DOCUMENTS ||--o{ DOCUMENT_VERSIONS : has

DOCUMENTS ||--|| DOCUMENT_METADATA : contains

DOCUMENTS ||--o{ AUDIT_LOGS : generates

DOCUMENTS ||--o{ DOCUMENT_PERMISSIONS : secured_by

USERS ||--o{ DOCUMENT_PERMISSIONS : receives
```

---

# 22. OpenCode Instructions

Implementation Requirements:

1. Use PostgreSQL UUID primary keys.
2. Use SQLAlchemy ORM models.
3. Generate Alembic migrations.
4. Add indexes for frequently queried columns.
5. Use foreign key constraints.
6. Enable cascade rules where appropriate.
7. Store timestamps in UTC.
8. Never overwrite document versions.
9. Implement soft delete.
10. Maintain audit trail for all document operations.

Definition of Done:

- Database schema created.
- Alembic migration generated.
- Constraints validated.
- Relationships functional.
- CRUD operations tested.
- Documentation updated.