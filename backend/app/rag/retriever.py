from app.rag.vector_store import get_vector_store

def retrieve(query):

    store = get_vector_store()

    retriever = store.as_retriever(
        search_kwargs={"k":5}
    )

    return retriever.invoke(query)