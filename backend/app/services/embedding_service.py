
from functools import lru_cache

from sentence_transformers import SentenceTransformer


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
EMBEDDING_DIMENSIONS = 384


@lru_cache(maxsize=1)
def get_embedding_model() -> SentenceTransformer:
    """Load and cache the local embedding model."""
    return SentenceTransformer(MODEL_NAME, device="cpu")


def generate_embedding(text: str) -> list[float]:
    """Generate a normalized embedding for one text."""
    if not text or not text.strip():
        raise ValueError("Text must not be empty.")

    model = get_embedding_model()
    embedding = model.encode(
        text,
        normalize_embeddings=True,
        convert_to_numpy=True,
    )

    if len(embedding) != EMBEDDING_DIMENSIONS:
        raise ValueError(
            f"Expected {EMBEDDING_DIMENSIONS} dimensions, "
            f"received {len(embedding)}."
        )

    return embedding.tolist()


def generate_embeddings(texts: list[str]) -> list[list[float]]:
    """Generate normalized embeddings for multiple texts."""
    if not texts:
        return []

    if any(not text or not text.strip() for text in texts):
        raise ValueError("All texts must be non-empty.")

    model = get_embedding_model()
    embeddings = model.encode(
        texts,
        normalize_embeddings=True,
        convert_to_numpy=True,
        batch_size=32,
        show_progress_bar=False,
    )

    if embeddings.shape != (len(texts), EMBEDDING_DIMENSIONS):
        raise ValueError(
            f"Unexpected embedding shape: {embeddings.shape}."
        )

    return embeddings.tolist()
