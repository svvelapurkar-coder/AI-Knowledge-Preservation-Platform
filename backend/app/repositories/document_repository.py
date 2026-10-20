from app.models.document_content import DocumentContent
from uuid import UUID

from sqlalchemy import case, func, select
from sqlalchemy.orm import Session
from app.models.document_chunk import DocumentChunk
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

def get_document_statistics(db: Session) -> dict[str, int]:
    statement = (
        select(
            func.count(Document.id).label("total_documents"),
            func.count(
                case(
                    (DocumentContent.extraction_status == "completed", 1)
                )
            ).label("completed"),
            func.count(
                case(
                    (DocumentContent.extraction_status == "failed", 1)
                )
            ).label("failed"),
            func.count(
                case(
                    (
                        (DocumentContent.id.is_(None))
                        | (DocumentContent.extraction_status == "pending"),
                        1,
                    )
                )
            ).label("pending"),
        )
        .outerjoin(
            DocumentContent,
            DocumentContent.document_id == Document.id,
        )
    )

    result = db.execute(statement).one()

    return {
        "total_documents": result.total_documents,
        "completed": result.completed,
        "failed": result.failed,
        "pending": result.pending,
    }

def get_document_chunks(
    db: Session,
    document_id: UUID,
) -> list[DocumentChunk]:
    statement = (
        select(DocumentChunk)
        .where(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.chunk_index.asc())
    )

    return list(db.execute(statement).scalars().all())


def replace_document_chunks(
    db: Session,
    *,
    document_id: UUID,
    chunks: list[str],
) -> list[DocumentChunk]:
    db.execute(
        DocumentChunk.__table__.delete().where(
            DocumentChunk.document_id == document_id
        )
    )

    document_chunks = [
        DocumentChunk(
            document_id=document_id,
            chunk_index=index,
            chunk_text=chunk_text,
        )
        for index, chunk_text in enumerate(chunks)
        if chunk_text.strip()
    ]

    db.add_all(document_chunks)
    db.flush()

    return document_chunks



def delete_all_documents(db: Session) -> tuple[int, list[str]]:
    """Delete all document records and return their count and stored file keys."""
    documents = list(db.execute(select(Document)).scalars().all())

    deleted_count = len(documents)

    storage_keys = [
        document.storage_key
        for document in documents
        if document.storage_key
    ]

    for document in documents:
        db.delete(document)

    db.flush()

    return deleted_count, storage_keys

