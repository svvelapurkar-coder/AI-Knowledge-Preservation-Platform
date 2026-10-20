
from app.core.database import SessionLocal
from app.services.semantic_search_service import search_similar_chunks


def main():
    db = SessionLocal()

    try:
        results = search_similar_chunks(
            db,
            "knowledge preservation and document information",
            top_k=5,
        )

        print(f"Results found: {len(results)}")

        for index, item in enumerate(results, start=1):
            print(f"\nResult {index}")
            print("Similarity:", item["similarity"])
            print("Document ID:", item["document_id"])
            print("Chunk index:", item["chunk_index"])
            print("Text preview:", item["chunk_text"][:300])

    finally:
        db.close()


if __name__ == "__main__":
    main()
