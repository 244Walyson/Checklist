import os
import magic
from typing import List, Dict, Any
from PyPDF2 import PdfReader
from docx import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
import logging

logger = logging.getLogger(__name__)

class DocumentService:
    def __init__(self, chunk_size: int = 1000, chunk_overlap: int = 200):
        self.supported_types = {
            'application/pdf': self._extract_pdf,
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': self._extract_docx,
            'text/plain': self._extract_txt
        }

        # Configura o text splitter do LangChain
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            length_function=len,
            separators=[
                "\n\n",  # Parágrafos
                "\n",    # Linhas
                " ",     # Palavras
                ".",     # Sentenças
                ",",     # Vírgulas
                "\u200b", # Zero-width space
                "\uff0c", # Fullwidth comma
                "\u3001", # Ideographic comma
                "\uff0e", # Fullwidth full stop
                "\u3002", # Ideographic full stop
                "",      # Caracteres
            ],
            keep_separator=True,
        )

        logger.info(f"DocumentService inicializado com chunk_size={chunk_size}, overlap={chunk_overlap}")

    def extract_text(self, file_path: str) -> str:
        """Extrai texto de um arquivo baseado no tipo MIME"""
        try:
            # Detecta tipo MIME
            mime_type = magic.from_file(file_path, mime=True)

            if mime_type not in self.supported_types:
                raise ValueError(f"Tipo de arquivo não suportado: {mime_type}")

            # Extrai texto usando o método apropriado
            text = self.supported_types[mime_type](file_path)

            if not text.strip():
                raise ValueError("Arquivo vazio ou sem texto extraível")

            return text

        except Exception as e:
            logger.error(f"Erro ao extrair texto de {file_path}: {e}")
            raise

    def _extract_pdf(self, file_path: str) -> str:
        """Extrai texto de PDF"""
        text = ""
        with open(file_path, 'rb') as file:
            reader = PdfReader(file)
            for page in reader.pages:
                text += page.extract_text() + "\n"
        return text

    def _extract_docx(self, file_path: str) -> str:
        """Extrai texto de DOCX"""
        doc = Document(file_path)
        text = ""
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        return text

    def _extract_txt(self, file_path: str) -> str:
        """Extrai texto de arquivo TXT"""
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read()

    def chunk_text(self, text: str) -> List[str]:
        """Divide texto em chunks usando RecursiveCharacterTextSplitter do LangChain"""
        try:
            if not text.strip():
                return []

            # Usa o text splitter do LangChain para divisão inteligente
            chunks = self.text_splitter.split_text(text)

            # Filtra chunks vazios e muito pequenos
            filtered_chunks = [
                chunk.strip() for chunk in chunks
                if chunk.strip() and len(chunk.strip()) > 10
            ]

            logger.info(f"Texto dividido em {len(filtered_chunks)} chunks")
            return filtered_chunks

        except Exception as e:
            logger.error(f"Erro ao dividir texto em chunks: {e}")
            # Fallback para método simples se o LangChain falhar
            return self._simple_chunk_text(text)

    def _simple_chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
        """Método de fallback para divisão simples de texto"""
        if len(text) <= chunk_size:
            return [text]

        chunks = []
        start = 0

        while start < len(text):
            end = start + chunk_size

            # Se não é o último chunk, tenta quebrar em uma frase
            if end < len(text):
                # Procura por quebra de linha ou ponto
                last_break = max(
                    text.rfind('\n', start, end),
                    text.rfind('.', start, end),
                    text.rfind('!', start, end),
                    text.rfind('?', start, end)
                )

                if last_break > start:
                    end = last_break + 1

            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)

            start = end - overlap

        return chunks

    def get_file_metadata(self, file_path: str, original_filename: str) -> Dict[str, Any]:
        """Extrai metadados do arquivo"""
        stat = os.stat(file_path)
        mime_type = magic.from_file(file_path, mime=True)

        return {
            "filename": original_filename,
            "file_size": stat.st_size,
            "mime_type": mime_type,
            "upload_timestamp": stat.st_mtime
        }

    def ingest_file(self, file_path: str, original_filename: str, qdrant_service) -> Dict[str, Any]:
        """Ingesta um arquivo: extrai texto, divide em chunks e envia ao Qdrant.

        Retorna um dicionário com o número de chunks e os IDs dos documentos inseridos.
        """
        try:
            # Extrai texto do arquivo
            text = self.extract_text(file_path)

            # Extrai metadados do arquivo
            metadata = self.get_file_metadata(file_path, original_filename)

            # Divide em chunks
            chunks = self.chunk_text(text)

            document_ids = []
            for i, chunk in enumerate(chunks):
                chunk_metadata = {
                    **metadata,
                    "chunk_index": i,
                    "total_chunks": len(chunks)
                }
                # Delega a inserção ao serviço Qdrant fornecido
                doc_id = qdrant_service.add_document(chunk, chunk_metadata)
                document_ids.append(doc_id)

            return {
                "filename": original_filename,
                "chunks_created": len(chunks),
                "document_ids": document_ids
            }

        except Exception as e:
            logger.error(f"Erro na ingestão do arquivo {original_filename}: {e}")
            raise