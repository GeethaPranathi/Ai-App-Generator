from app.core.config import settings
print(f"EMBEDDING_MODEL: {settings.EMBEDDING_MODEL}")
print(f"RAG Embeddings Model: {settings.rag.embeddings_config.model}")
