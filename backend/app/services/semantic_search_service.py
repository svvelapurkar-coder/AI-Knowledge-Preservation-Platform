
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.services.embedding_service import generate_embedding


def search_similar_chunks(
    db: Session,
    query: str,
    *,
    top_k: int = 5,
) -> list[dict[str, int | float | str]]:
    """Find similar document chunks and include their source document details."""
    if not query or not query.strip():
        raise ValueError("Search query must not be empty.")

    if not 1 <= top_k <= 20:
        raise ValueError("top_k must be between 1 and 20.")

    query_embedding = generate_embedding(query.strip())

    distance = DocumentChunk.embedding.cosine_distance(
        query_embedding
    ).label("distance")

    statement = (
        select(DocumentChunk, Document, distance)
        .join(
            Document,
            Document.id == DocumentChunk.document_id,
        )
        .where(DocumentChunk.embedding.is_not(None))
        .order_by(distance)
        .limit(top_k)
    )

    rows = db.execute(statement).all()

    results = []

    for chunk, document, cosine_distance in rows:
        results.append(
            {
                "document_id": str(chunk.document_id),
                "document_title": document.title,
                "original_filename": document.original_filename,
                "chunk_index": chunk.chunk_index,
                "chunk_text": chunk.chunk_text,
                "similarity": round(
                    1.0 - float(cosine_distance),
                    4,
                ),
            }
        )

    return results
