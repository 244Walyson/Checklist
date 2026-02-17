import asyncio
import threading
import logging
import websockets
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from dotenv import load_dotenv

# Carrega variáveis de ambiente
load_dotenv()

from controllers.audio_controller import AudioController
from controllers.document_controller import router as document_router

# Configuração de logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Inicializa controlador de áudio
audio_controller = AudioController()

# Cria aplicação FastAPI
app = FastAPI(
    title="Sistema RAG com STT",
    description="Sistema integrado com WebSocket para áudio e API REST para documentos",
    version="1.0.0"
)

# Configuração CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inclui rotas do backoffice
app.include_router(document_router)

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "rag-stt-system"}

# Função para WebSocket
async def handle_websocket_client(websocket):
    await audio_controller.register_client(websocket)
    try:
        async for message in websocket:
            await audio_controller.handle_message(websocket, message)
    except websockets.exceptions.ConnectionClosed:
        logger.info("Conexão WebSocket fechada pelo cliente")
    finally:
        await audio_controller.unregister_client(websocket)

# Função para iniciar WebSocket em thread separada
def start_websocket_server():
    async def serve():
        async with websockets.serve(handle_websocket_client, "localhost", 8765):
            await asyncio.Future()  # run forever

    logger.info("Servidor WebSocket iniciado em ws://localhost:8765")
    asyncio.run(serve())

def main():
    # Inicia WebSocket em thread separada
    websocket_thread = threading.Thread(target=start_websocket_server, daemon=True)
    websocket_thread.start()

    # Inicia FastAPI
    logger.info("Sistema RAG com STT iniciado!")
    logger.info("FastAPI rodando em: http://localhost:8000")
    logger.info("WebSocket rodando em: ws://localhost:8765")

    uvicorn.run(app, host="0.0.0.0", port=8000)

if __name__ == "__main__":
    main()