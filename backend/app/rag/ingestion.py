from app.rag.loaders import load_pdf
from app.rag.chunker import split_documents
from app.rag.vector_store import get_vector_store

def ingest_pdf(path):

    docs = load_pdf(path)

    chunks = split_documents(docs)

    store = get_vector_store()

    store.add_documents(chunks)