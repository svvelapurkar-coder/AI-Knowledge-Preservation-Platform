from langchain_postgres import PGVector

from app.rag.embeddings import embeddings

def get_vector_store():

    return PGVector(
        embeddings=embeddings,
        collection_name="documents",
        connection="postgresql://postgres:postgres@localhost:5432/knowledge_db"
    )