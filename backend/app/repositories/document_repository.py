from app.models.document_content import DocumentContent
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.document import Document


def create_document(
    db: Session,
    *,
    title: str,
    original_filename: str,
    content_type: str | None = None,
    description: str | None = None,
    storage_key: str | None = None,
) -> Document:
    document = Document(
        title=title,
        original_filename=original_filename,
        content_type=content_type,
        description=description,
        storage_key=storage_key,
    )

    db.add(document)
    db.flush()

    return document


def get_document_by_id(
    db: Session,
    document_id: UUID,
) -> Document | None:
    statement = select(Document).where(Document.id == document_id)
    return db.execute(statement).scalar_one_or_none()


def get_documents(
    db: Session,
    *,
    limit: int = 20,
    offset: int = 0,
) -> list[Document]:
    statement = (
        select(Document)
        .order_by(Document.created_at.desc())
        .limit(limit)
        .offset(offset)
    )

    return list(db.execute(statement).scalars().all())


def save_document_content(
    db: Session,
    *,
    document_id: UUID,
    extracted_text: str | None,
    extraction_status: str,
    extraction_error: str | None = None,
) -> DocumentContent:
    from datetime import datetime, timezone

    content = db.execute(
        select(DocumentContent).where(
            DocumentContent.document_id == document_id
        )
    ).scalar_one_or_none()

    if content is None:
        content = DocumentContent(
            document_id=document_id,
            extracted_text=extracted_text,
            extraction_status=extraction_status,
            extraction_error=extraction_error,
            extracted_at=(
                datetime.now(timezone.utc)
                if extraction_status == "completed"
                else None
            ),
        )
        db.add(content)
    else:
        content.extracted_text = extracted_text
        content.extraction_status = extraction_status
        content.extraction_error = extraction_error
        content.extracted_at = (
            datetime.now(timezone.utc)
            if extraction_status == "completed"
            else None
        )

    db.flush()
    return content
