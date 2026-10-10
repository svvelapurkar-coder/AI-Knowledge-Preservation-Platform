from langchain_openai import ChatOpenAI

from app.rag.retriever import retrieve

llm = ChatOpenAI(
    model="gpt-4o-mini"
)

def ask(query):

    docs = retrieve(query)

    context = "\n".join(
        [d.page_content for d in docs]
    )

    prompt = f"""
    Context:
    {context}

    Question:
    {query}
    """

    return llm.invoke(prompt)