import json
import base64
import os
import uuid
from services.audio_service import ConversationService
from services.stt_service import STTService
from services.agent_service import AgentService
from services.tts_service import TTSService
import logging

logger = logging.getLogger(__name__)

class AudioController:
    def __init__(self):
        self.conversation_service = ConversationService()
        self.stt_service = STTService()
        self.agent_service = AgentService()
        self.tts_service = TTSService() # Inicializa o serviço de TTS (implícito: ElevenLabs)
        self.clients = set()

    async def register_client(self, websocket):
        self.clients.add(websocket)
        logger.info(f"Cliente conectado. Total: {len(self.clients)}")

    async def _generate_and_send_audio(self, websocket, text: str, client_id: int):
        """Helper para gerar áudio da resposta e enviar ao cliente"""
        try:
            # Recuperar diretório da conversa
            conversation = self.conversation_service.conversations.get(client_id)
            if conversation:
                conversation_dir = conversation['conversation_dir']
            else:
                conversation_dir = os.path.join("conversations", "unsaved")
                os.makedirs(conversation_dir, exist_ok=True)

            timestamp = __import__('datetime').datetime.now().strftime("%Y%m%d_%H%M%S")

            # Caminho para o arquivo de áudio
            filename = f"agent_audio_{timestamp}.mp3"
            output_path = os.path.join(conversation_dir, filename)

            # Salvar texto da resposta também
            text_filename = f"agent_text_{timestamp}.txt"
            text_path = os.path.join(conversation_dir, text_filename)
            with open(text_path, "w") as f:
                f.write(text)

            # Gerar Audio
            audio_path = self.tts_service.generate_audio(text, output_path)

            if audio_path and os.path.exists(audio_path):
                # Ler arquivo e converter para base64
                with open(audio_path, "rb") as audio_file:
                    audio_b64 = base64.b64encode(audio_file.read()).decode('utf-8')

                # Envia para o frontend
                await websocket.send(json.dumps({
                    'type': 'audio_response',
                    'audio': audio_b64,
                    'text': text
                }))
                logger.info(f"Áudio de resposta enviado: {audio_path}")
            else:
                 logger.error("Falha ao gerar arquivo de áudio TTS")
                 await websocket.send(json.dumps({
                    'type': 'error',
                    'message': 'Falha ao gerar áudio da resposta.'
                }))

        except Exception as e:
            logger.error(f"Erro ao processar TTS: {e}")
            await websocket.send(json.dumps({
                'type': 'error',
                'message': f'Erro no processamento de voz: {str(e)}'
            }))

    async def handle_message(self, websocket, message):
        try:
            client_id = id(websocket)

            # Se a mensagem é binária (áudio), processa diretamente
            if isinstance(message, bytes):
                await self._handle_audio_data(websocket, client_id, message)
                return

            # Se é JSON, processa como comando
            data = json.loads(message)
            msg_type = data.get('type')

            if msg_type == 'init_conversation':
                convo = self.conversation_service.start_conversation(client_id)
                response = {
                    'type': 'conversation_initialized',
                    'conversation_id': convo['conversation_id'],
                    'conversation_dir': convo['conversation_dir']
                }
                await websocket.send(json.dumps(response))

            elif msg_type == 'start_recording':
                result = self.conversation_service.start_recording(client_id)
                if result:
                    response = {'type': 'recording_started', **result}
                    await websocket.send(json.dumps(response))
                else:
                    response = {'type': 'error', 'message': 'No active conversation'}
                    await websocket.send(json.dumps(response))

            elif msg_type == 'stop_recording':
                result = self.conversation_service.stop_recording(client_id)
                if result:
                    response = {'type': 'recording_stopped', **result}
                    await websocket.send(json.dumps(response))

                    # Se houver transcrição, executa o agente
                    if result.get('transcription'):
                        # 1. Enviar transcrição para o usuário ver o que falou
                        await websocket.send(json.dumps({
                            'type': 'transcription',
                            'text': result['transcription']
                        }))

                        # 2. Obter resposta do agente
                        agent_response = self.agent_service.run_agent(result['transcription'])
                        await websocket.send(json.dumps({
                            'type': 'agent_response',
                            'text': agent_response
                        }))

                        # 3. Gerar e enviar áudio da resposta
                        await self._generate_and_send_audio(websocket, agent_response, client_id)

                else:
                    response = {'type': 'error', 'message': 'No active recording session'}
                    await websocket.send(json.dumps(response))

            elif msg_type == 'audio_chunk':
                # Envia chunk para o serviço acumular
                # data['audio'] já está em base64, que é o que write_chunk espera
                self.conversation_service.write_chunk(client_id, data['audio'])

                # logger.info(f"Processado áudio para cliente {client_id}")
            else:
                logger.warning(f"Tipo de mensagem desconhecido: {msg_type}")

        except Exception as e:
            logger.error(f"Erro ao processar mensagem: {e}")
            await websocket.send(json.dumps({
                'type': 'error',
                'message': f'Erro ao processar mensagem: {str(e)}'
            }))

    async def _handle_audio_data(self, websocket, client_id, audio_data):
        """Processa dados de áudio recebidos (arquivo completo)"""
        try:
            # Salva áudio temporariamente
            audio_file = f"/tmp/audio_{client_id}.wav"
            with open(audio_file, "wb") as f:
                f.write(audio_data)

            # Transcreve áudio
            transcription = self.stt_service.transcribe_from_file(audio_file)

            if transcription:
                # Envia transcrição
                await websocket.send(json.dumps({
                    'type': 'transcription',
                    'text': transcription
                }))

                # Gera resposta do agente usando RAG
                agent_response = self.agent_service.run_agent(transcription)

                # Envia resposta do agente (texto)
                await websocket.send(json.dumps({
                    'type': 'agent_response',
                    'text': agent_response
                }))

                # Gera e envia áudio da resposta (TTS)
                await self._generate_and_send_audio(websocket, agent_response, client_id)

                logger.info(f"Processado áudio para cliente {client_id}")
            else:
                await websocket.send(json.dumps({
                    'type': 'error',
                    'message': 'Não foi possível transcrever o áudio'
                }))

        except Exception as e:
            logger.error(f"Erro ao processar áudio: {e}")
            await websocket.send(json.dumps({
                'type': 'error',
                'message': f'Erro ao processar áudio: {str(e)}'
            }))

    async def unregister_client(self, websocket):
        self.clients.discard(websocket)
        client_id = id(websocket)
        result = self.conversation_service.stop_conversation(client_id)

        logger.info(f"Cliente desconectado. Total: {len(self.clients)}")
        if result:
            logger.info(f"Conversa finalizada: {result['conversation_id']}")
