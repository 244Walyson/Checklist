import os
import uuid
from typing import List, Dict, Any, Optional
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
from sentence_transformers import SentenceTransformer
import logging

logger = logging.getLogger(__name__)

class QdrantService:
    def __init__(self):
        self.client = QdrantClient(
            host=os.getenv("QDRANT_HOST", "localhost"),
            port=int(os.getenv("QDRANT_PORT", "6333"))
        )
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        self.collection_name = "documents"
        self._ensure_collection()

    def _ensure_collection(self):
        """Garante que a coleção existe"""
        try:
            collections = self.client.get_collections()
            collection_names = [col.name for col in collections.collections]

            if self.collection_name not in collection_names:
                self.client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(
                        size=384,  # Tamanho do vetor do modelo all-MiniLM-L6-v2
                        distance=Distance.COSINE
                    )
                )
                logger.info(f"Coleção '{self.collection_name}' criada com sucesso")
        except Exception as e:
            logger.error(f"Erro ao criar coleção: {e}")
            raise

    def add_document(self, text: str, metadata: Dict[str, Any]) -> str:
        """Adiciona um documento ao Qdrant"""
        try:
            # Gera embedding do texto
            embedding = self.model.encode(text, show_progress_bar=False).tolist()

            # Gera ID único
            doc_id = str(uuid.uuid4())

            # Cria ponto
            point = PointStruct(
                id=doc_id,
                vector=embedding,
                payload={
                    "text": text,
                    **metadata
                }
            )

            # Insere no Qdrant
            self.client.upsert(
                collection_name=self.collection_name,
                points=[point]
            )

            logger.info(f"Documento adicionado com ID: {doc_id}")
            return doc_id

        except Exception as e:
            logger.error(f"Erro ao adicionar documento: {e}")
            raise

    def search_documents(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Busca documentos similares"""
        try:
            # Gera embedding da query
            query_embedding = self.model.encode(query, show_progress_bar=False).tolist()

            # Busca no Qdrant
            results = self.client.search(
                collection_name=self.collection_name,
                query_vector=query_embedding,
                limit=limit,
                with_payload=True
            )

            # Formata resultados
            documents = []
            for result in results:
                documents.append({
                    "id": result.id,
                    "score": result.score,
                    "text": result.payload.get("text", ""),
                    "metadata": {k: v for k, v in result.payload.items() if k != "text"}
                })

            return documents

        except Exception as e:
            logger.error(f"Erro ao buscar documentos: {e}")
            raise

    def delete_document(self, doc_id: str) -> bool:
        """Remove um documento"""
        try:
            self.client.delete(
                collection_name=self.collection_name,
                points_selector=[doc_id]
            )
            logger.info(f"Documento {doc_id} removido")
            return True
        except Exception as e:
            logger.error(f"Erro ao remover documento: {e}")
            return False

    def get_collection_info(self) -> Dict[str, Any]:
        """Retorna informações da coleção"""
        try:
            info = self.client.get_collection(self.collection_name)
            return {
                "name": info.config.params.vectors.size,
                "vectors_count": info.vectors_count,
                "points_count": info.points_count
            }
        except Exception as e:
            logger.error(f"Erro ao obter informações da coleção: {e}")
            return {}