from pathlib import Path

import pymupdf
from docx import Document as DocxDocument
from fastapi import HTTPException
from pypdf import PdfReader
from rapidocr_onnxruntime import RapidOCR


def extract_pdf_text(file_path: Path) -> str:
    """Extract native PDF text, using OCR for pages without readable text."""
    reader = PdfReader(str(file_path), strict=True)

    if reader.is_encrypted:
        raise ValueError("Encrypted PDF files are not supported.")

    page_texts = []
    ocr_engine = None

    with pymupdf.open(str(file_path)) as pdf:
        for index, page in enumerate(reader.pages):
            native_text = page.extract_text() or ""

            if native_text.strip():
                page_texts.append(native_text.strip())
                continue

            # Render scanned or image-only pages for OCR.
            if ocr_engine is None:
                ocr_engine = RapidOCR()

            pdf_page = pdf[index]
            pixmap = pdf_page.get_pixmap(
                matrix=pymupdf.Matrix(2, 2),
                alpha=False,
            )

            image_bytes = pixmap.tobytes("png")
            import numpy as np

            image = np.frombuffer(image_bytes, dtype=np.uint8)
            image = __import__("cv2").imdecode(
                image,
                __import__("cv2").IMREAD_COLOR,
            )

            results, _ = ocr_engine(image)

            if results:
                page_texts.append(
                    "\n".join(
                        str(item[1])
                        for item in results
                        if len(item) >= 2 and str(item[1]).strip()
                    )
                )
            else:
                page_texts.append("")

    return "\n\n".join(page_texts).strip()


def extract_text(file_path: Path) -> str:
    """Extract text from a supported PDF, DOCX, or TXT file."""
    if not file_path.is_file():
        raise FileNotFoundError("The stored document file was not found.")

    extension = file_path.suffix.lower()

    try:
        if extension == ".pdf":
            text = extract_pdf_text(file_path)

        elif extension == ".docx":
            document = DocxDocument(str(file_path))

            paragraphs = [
                paragraph.text
                for paragraph in document.paragraphs
                if paragraph.text.strip()
            ]

            table_rows = [
                " | ".join(cell.text for cell in row.cells)
                for table in document.tables
                for row in table.rows
            ]

            text = "\n".join(paragraphs + table_rows)

        elif extension == ".txt":
            text = file_path.read_text(encoding="utf-8-sig")

        else:
            raise HTTPException(
                status_code=415,
                detail="Unsupported file type for text extraction.",
            )

    except HTTPException:
        raise
    except Exception as exc:
        raise ValueError(
            f"Could not extract text from the {extension or 'unknown'} file."
        ) from exc

    if not text.strip():
        raise ValueError(
            "No extractable text was found. The document may be scanned, "
            "blank, or contain images that OCR could not read."
        )

    return text.strip()
