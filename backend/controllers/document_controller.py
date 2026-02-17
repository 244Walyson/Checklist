import os
import tempfile
from typing import List, Dict, Any
from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from fastapi.responses import JSONResponse
from services.qdrant_service import QdrantService
from services.document_service import DocumentService
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/documents", tags=["documents"])

# Inicializa serviços com configurações do ambiente
chunk_size = int(os.getenv("CHUNK_SIZE", "1000"))
chunk_overlap = int(os.getenv("CHUNK_OVERLAP", "200"))

qdrant_service = QdrantService()
document_service = DocumentService(chunk_size=chunk_size, chunk_overlap=chunk_overlap)

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    """Upload e processamento de documento"""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Nome do arquivo é obrigatório")

    # Salva temporariamente e delega toda a lógica de processamento ao DocumentService
    with tempfile.NamedTemporaryFile(delete=False, suffix=f"_{file.filename}") as temp_file:
        content = await file.read()
        temp_file.write(content)
        temp_file_path = temp_file.name

    try:
        # Delegação: DocumentService faz extração, chunking e chama Qdrant
        result = document_service.ingest_file(temp_file_path, file.filename, qdrant_service)

        return JSONResponse(status_code=200, content={
            "message": "Documento processado com sucesso",
            **result
        })

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Erro no upload: {e}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")
    finally:
        try:
            os.unlink(temp_file_path)
        except Exception:
            logger.debug("Não foi possível deletar arquivo temporário")

@router.get("/search")
async def search_documents(
    query: str = Query(..., description="Texto para busca"),
    limit: int = Query(5, ge=1, le=20, description="Número máximo de resultados")
):
    """Busca documentos por similaridade"""
    try:
        results = qdrant_service.search_documents(query, limit)
        return JSONResponse(
            status_code=200,
            content={
                "query": query,
                "results": results,
                "total_found": len(results)
            }
        )
    except Exception as e:
        logger.error(f"Erro na busca: {e}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")
@router.delete("/document/{doc_id}")
async def delete_document(doc_id: str):
    """Remove um documento (kept for compatibility)"""
    try:
        # Delegate to service; if not implemented, return 404 to avoid breaking clients
        success = getattr(qdrant_service, "delete_document", lambda _id: False)(doc_id)
        if success:
            return JSONResponse(
                status_code=200,
                content={"message": f"Documento {doc_id} removido com sucesso"}
            )
        else:
            raise HTTPException(status_code=404, detail="Documento não encontrado")
    except Exception as e:
        logger.error(f"Erro ao remover documento: {e}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")


@router.get("/collection/info")
async def get_collection_info():
    """Informações da coleção"""
    try:
        info = getattr(qdrant_service, "get_collection_info", lambda: {} )()
        return JSONResponse(status_code=200, content=info)
    except Exception as e:
        logger.error(f"Erro ao obter informações: {e}")
        raise HTTPException(status_code=500, detail="Erro interno do servidor")