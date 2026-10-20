
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.document_chunk import DocumentChunk
from app.services.embedding_service import generate_embeddings


def embed_existing_chunks(
    db: Session,
    *,
    batch_size: int = 32,
) -> dict[str, int]:
    """Generate embeddings for chunks that do not have one yet."""
    if batch_size < 1:
        raise ValueError("batch_size must be greater than zero.")

    embedded_count = 0

    try:
        while True:
            statement = (
                select(DocumentChunk)
                .where(DocumentChunk.embedding.is_(None))
                .order_by(
                    DocumentChunk.document_id,
                    DocumentChunk.chunk_index,
                )
                .limit(batch_size)
                .with_for_update(skip_locked=True)
            )

            chunks = list(db.execute(statement).scalars().all())

            if not chunks:
                break

            embeddings = generate_embeddings(
                [chunk.chunk_text for chunk in chunks]
            )

            for chunk, embedding in zip(chunks, embeddings):
                chunk.embedding = embedding

            db.flush()
            embedded_count += len(chunks)

        db.commit()

    except Exception:
        db.rollback()
        raise

    remaining = db.execute(
        select(DocumentChunk.id).where(
            DocumentChunk.embedding.is_(None)
        )
    ).scalars().all()

    return {
        "embedded_count": embedded_count,
        "remaining_count": len(remaining),
    }
