from app.services.document_storage import UPLOAD_DIR
from app.services.document_extraction import extract_text


files = [
    path
    for path in UPLOAD_DIR.iterdir()
    if path.suffix.lower() in {".pdf", ".docx", ".txt"}
]

print("Files found:", len(files))

for path in files:
    try:
        text = extract_text(path)
        print(f"\nOK: {path.name}")
        print(f"Extracted characters: {len(text)}")
        print(f"Preview: {text[:100]!r}")

    except Exception as exc:
        print(f"\nFAILED: {path.name}")
        print(f"Error: {type(exc).__name__}: {exc}")
