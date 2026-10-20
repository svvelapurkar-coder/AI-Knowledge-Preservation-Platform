from app.services.document_extraction import extract_text
from app.repositories.document_repository import save_document_content
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from fastapi import File, UploadFile
from pathlib import Path
from app.services.semantic_search_service import search_similar_chunks
from app.services.document_storage import save_uploaded_file, UPLOAD_DIR

from app.core.database import get_db

from app.repositories.document_repository import (
    get_document_chunks,
)
from app.services.document_chunking_service import chunk_document
from app.services.chunk_embedding_service import embed_existing_chunks
from app.repositories.document_repository import (
    create_document,
    get_document_by_id,
    get_document_statistics,
    get_documents,
)
from app.repositories.document_repository import (
    create_document,
    delete_all_documents,
    get_document_by_id,
    get_document_statistics,
    get_documents,
)

from app.schemas.document import DocumentCreate, DocumentResponse

router = APIRouter(prefix="/documents", tags=["Documents"])

def to_document_response(document) -> DocumentResponse:
    content = document.content

    return DocumentResponse(
        id=document.id,
        title=document.title,
        original_filename=document.original_filename,
        content_type=document.content_type,
        description=document.description,
        status=document.status,
        extraction_status=content.extraction_status if content else None,
        extraction_error=content.extraction_error if content else None,
        extracted_at=content.extracted_at if content else None,
        extracted_text=content.extracted_text if content else None,
        created_at=document.created_at,
        updated_at=document.updated_at,
    )

@router.get("/stats")
def get_document_statistics_endpoint(
    db: Session = Depends(get_db),
) -> dict[str, int]:
    try:
        return get_document_statistics(db)
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to retrieve document statistics.",
        ) from exc


@router.post(
    "/upload",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_document_endpoint(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> DocumentResponse:
    storage_key: str | None = None

    try:
        storage_key, original_filename = await save_uploaded_file(file)

        document = create_document(
            db,
            title=Path(original_filename).stem,
            original_filename=original_filename,
            content_type=file.content_type,
            description=None,
            storage_key=storage_key,
        )

        db.commit()
        db.refresh(document)

        try:
            extracted_text = extract_text(UPLOAD_DIR / storage_key)

            save_document_content(
                db,
                document_id=document.id,
                extracted_text=extracted_text,
                extraction_status="completed",
            )
            db.commit()

        except Exception as exc:
            db.rollback()

            save_document_content(
                db,
                document_id=document.id,
                extracted_text=None,
                extraction_status="failed",
                extraction_error=str(exc)[:2000],
            )
            db.commit()

        return document

    except Exception as exc:
        db.rollback()

        if storage_key is not None:
            (UPLOAD_DIR / storage_key).unlink(missing_ok=True)

        if isinstance(exc, HTTPException):
            raise

        if isinstance(exc, SQLAlchemyError):
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Unable to save document metadata.",
            ) from exc

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to upload document.",
        ) from exc


@router.post(
    "",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_document_endpoint(
    payload: DocumentCreate,
    db: Session = Depends(get_db),
) -> DocumentResponse:
    try:
        document = create_document(
            db,
            title=payload.title,
            original_filename=payload.original_filename,
            content_type=payload.content_type,
            description=payload.description,
        )
        db.commit()
        db.refresh(document)
        return document
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create document.",
        ) from exc


@router.get("", response_model=list[DocumentResponse])
def list_documents_endpoint(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[DocumentResponse]:
    try:
        documents = get_documents(db, limit=limit, offset=offset)
        return [to_document_response(document) for document in documents]
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to retrieve documents.",
        ) from exc


@router.delete("/all")
def delete_all_documents_endpoint(
    confirm: bool = Query(default=False),
    db: Session = Depends(get_db),
) -> dict[str, int | str]:
    if not confirm:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Set confirm=true to delete all documents.",
        )

    try:
        deleted_count, storage_keys = delete_all_documents(db)

        db.commit()

        for storage_key in storage_keys:
            file_path = (UPLOAD_DIR / storage_key).resolve()

            # Only remove files located directly inside UPLOAD_DIR.
            if file_path.parent == UPLOAD_DIR.resolve():
                file_path.unlink(missing_ok=True)

        return {
            "message": "All document records deleted.",
            "deleted_documents": deleted_count,
        }

    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete documents.",
        ) from exc


@router.get("/{document_id}", response_model=DocumentResponse)
def get_document_endpoint(
    document_id: UUID,
    db: Session = Depends(get_db),
) -> DocumentResponse:
    try:
        document = get_document_by_id(db, document_id)
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to retrieve document.",
        ) from exc

    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found.",
        )

    return to_document_response(document)


@router.post("/{document_id}/chunks")
def create_document_chunks_endpoint(
    document_id: UUID,
    db: Session = Depends(get_db),
) -> dict[str, int | str]:
    try:
        result = chunk_document(db, document_id)
        return result
    except ValueError as exc:
        db.rollback()
        message = str(exc)

        if message.startswith("Document not found:"):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=message,
            ) from exc

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=message,
        ) from exc
    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create document chunks.",
        ) from exc


@router.get("/{document_id}/chunks")
def list_document_chunks_endpoint(
    document_id: UUID,
    db: Session = Depends(get_db),
) -> list[dict[str, int | str]]:
    try:
        document = get_document_by_id(db, document_id)

        if document is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Document not found.",
            )

        chunks = get_document_chunks(db, document_id)

        return [
            {
                "chunk_index": chunk.chunk_index,
                "chunk_text": chunk.chunk_text,
                "character_count": len(chunk.chunk_text),
            }
            for chunk in chunks
        ]
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to retrieve document chunks.",
        ) from exc


@router.post("/embeddings/generate")
def generate_chunk_embeddings_endpoint(
    batch_size: int = Query(default=32, ge=1, le=128),
    db: Session = Depends(get_db),
) -> dict[str, int]:
    try:
        return embed_existing_chunks(db, batch_size=batch_size)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to generate chunk embeddings.",
        ) from exc


@router.get("/search/semantic")
def semantic_search_endpoint(
    q: str = Query(..., min_length=1, max_length=2000),
    top_k: int = Query(default=5, ge=1, le=20),
    db: Session = Depends(get_db),
) -> list[dict[str, int | float | str]]:
    try:
        return search_similar_chunks(
            db,
            q,
            top_k=top_k,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=500,
            detail="Unable to perform semantic search.",
        ) from exc

