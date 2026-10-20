
from uuid import UUID

from sqlalchemy.orm import Session

from app.repositories.document_repository import (
    get_document_by_id,
    replace_document_chunks,
)
from app.models.document_content import DocumentContent
from app.services.text_chunking_service import split_text_into_chunks


def chunk_document(
    db: Session,
    document_id: UUID,
    *,
    chunk_size: int = 1000,
    chunk_overlap: int = 150,
) -> dict[str, int | str]:
    """Split a document's extracted text and store its chunks."""

    document = get_document_by_id(db, document_id)

    if document is None:
        raise ValueError(f"Document not found: {document_id}")

    content = (
        db.query(DocumentContent)
        .filter(DocumentContent.document_id == document_id)
        .one_or_none()
    )

    if content is None:
        raise ValueError("No extracted content exists for this document.")

    if content.extraction_status != "completed":
        raise ValueError(
            f"Document extraction is not completed: "
            f"{content.extraction_status}"
        )

    if not content.extracted_text or not content.extracted_text.strip():
        raise ValueError("The document contains no extracted text to chunk.")

    langchain_chunks = split_text_into_chunks(
        content.extracted_text,
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
    )

    stored_chunks = replace_document_chunks(
        db,
        document_id=document_id,
        chunks=[chunk.page_content for chunk in langchain_chunks],
    )

    db.commit()

    return {
        "document_id": str(document_id),
        "chunk_count": len(stored_chunks),
    }
