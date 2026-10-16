import os
from pathlib import Path
from uuid import uuid4
from zipfile import BadZipFile, ZipFile

from docx import Document as DocxDocument
from fastapi import HTTPException, UploadFile
from pypdf import PdfReader


PROJECT_ROOT = Path(__file__).resolve().parents[3]
UPLOAD_DIR = Path(
    os.getenv("DOCUMENT_STORAGE_DIR", str(PROJECT_ROOT / "storage" / "uploads"))
).resolve()

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
CHUNK_SIZE = 1024 * 1024  # 1 MB


def validate_pdf(file_path: Path) -> None:
    """Validate that the uploaded file is a readable PDF."""
    with file_path.open("rb") as saved_file:
        if saved_file.read(5) != b"%PDF-":
            raise HTTPException(
                status_code=415,
                detail="Invalid PDF file content.",
            )

    try:
        reader = PdfReader(str(file_path), strict=True)

        if reader.is_encrypted:
            raise HTTPException(
                status_code=415,
                detail="Encrypted PDF files are not supported.",
            )

        # Force the parser to inspect the document's page structure.
        len(reader.pages)

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=415,
            detail="The uploaded PDF is invalid or cannot be read.",
        ) from exc


def validate_docx(file_path: Path) -> None:
    """Validate that the uploaded file is a readable DOCX document."""
    try:
        with ZipFile(file_path) as archive:
            required_files = {
                "[Content_Types].xml",
                "word/document.xml",
            }

            if not required_files.issubset(set(archive.namelist())):
                raise HTTPException(
                    status_code=415,
                    detail="Invalid Word document structure.",
                )

            if archive.testzip() is not None:
                raise HTTPException(
                    status_code=415,
                    detail="The Word document is corrupted.",
                )

        # Check that python-docx can open the document.
        DocxDocument(str(file_path))

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=415,
            detail="The uploaded Word document is invalid or cannot be read.",
        ) from exc


async def save_uploaded_file(file: UploadFile) -> tuple[str, str]:
    original_filename = Path(file.filename or "").name

    if not original_filename or original_filename in {".", ".."}:
        raise HTTPException(status_code=400, detail="A valid filename is required.")

    extension = Path(original_filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail="Unsupported file type. Allowed types: PDF, DOCX, TXT.",
        )

    storage_key = f"{uuid4().hex}{extension}"
    destination = UPLOAD_DIR / storage_key
    total_size = 0

    try:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

        with destination.open("xb") as output:
            while chunk := await file.read(CHUNK_SIZE):
                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File exceeds the 10 MB upload limit.",
                    )

                output.write(chunk)

        if total_size == 0:
            raise HTTPException(status_code=400, detail="Empty files are not allowed.")

        if extension == ".pdf":
            validate_pdf(destination)

        elif extension == ".docx":
            validate_docx(destination)

        elif extension == ".txt":
            # Validate the entire text file as UTF-8.
            try:
                with destination.open("r", encoding="utf-8-sig") as saved_file:
                    for line in saved_file:
                        if "\x00" in line:
                            raise HTTPException(
                                status_code=415,
                                detail="Invalid text file content.",
                            )
            except UnicodeDecodeError as exc:
                raise HTTPException(
                    status_code=415,
                    detail="Text files must use UTF-8 encoding.",
                ) from exc

        return storage_key, original_filename

    except Exception:
        destination.unlink(missing_ok=True)
        raise

    finally:
        await file.close()
