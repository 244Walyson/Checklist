import os
import uuid
import base64
import tempfile
from datetime import datetime
from services.stt_service import STTService

os.makedirs('conversations', exist_ok=True)
stt_service = STTService(model_size="small")

class ConversationService:
    def __init__(self):
        self.conversations = {}

    def start_conversation(self, client_id):
        conversation_id = str(uuid.uuid4())[:8]
        conversation_dir = f"conversations/{conversation_id}"
        os.makedirs(conversation_dir, exist_ok=True)

        self.conversations[client_id] = {
            'conversation_id': conversation_id,
            'conversation_dir': conversation_dir,
            'audio_chunks': [],
            'is_recording': False
        }
        return self.conversations[client_id]

    def start_recording(self, client_id):
        conversation = self.conversations.get(client_id)
        if not conversation:
            return None

        conversation['is_recording'] = True
        conversation['audio_chunks'] = []

        return {
            'conversation_id': conversation['conversation_id'],
            'status': 'recording'
        }

    def write_chunk(self, client_id, audio_base64):
        conversation = self.conversations.get(client_id)
        if not conversation or not conversation.get('is_recording'):
            return None

        try:
            audio_data = base64.b64decode(audio_base64)
            if len(audio_data) > 44:  # Verificar se tem dados além do header WAV
                # Extrair apenas os dados de áudio (pular header WAV de 44 bytes)
                audio_only_data = audio_data[44:]
                conversation['audio_chunks'].append(audio_only_data)
                print(f"✅ Chunk recebido: {len(audio_only_data)} bytes de áudio puro")
                return {'chunk_count': len(conversation['audio_chunks'])}
            else:
                print(f"⚠️ Chunk muito pequeno: {len(audio_data)} bytes")
        except Exception as e:
            print(f"❌ Erro ao processar chunk: {e}")

        return None

    def create_wav_header(self, data_size, sample_rate=44100, channels=1, bits_per_sample=16):
        """Cria header WAV válido com tamanho correto"""
        import struct

        file_size = data_size + 36  # Tamanho total - 8 bytes
        byte_rate = sample_rate * channels * bits_per_sample // 8
        block_align = channels * bits_per_sample // 8

        header = struct.pack('<4sI4s4sIHHIIHH4sI',
            b'RIFF',           # Chunk ID
            file_size,         # Chunk size
            b'WAVE',           # Format
            b'fmt ',           # Subchunk1 ID
            16,                # Subchunk1 size (PCM)
            1,                 # Audio format (PCM)
            channels,          # Number of channels
            sample_rate,       # Sample rate
            byte_rate,         # Byte rate
            block_align,       # Block align
            bits_per_sample,   # Bits per sample
            b'data',           # Subchunk2 ID
            data_size          # Subchunk2 size
        )
        return header

    def stop_recording(self, client_id):
        conversation = self.conversations.get(client_id)
        if not conversation or not conversation.get('is_recording'):
            return None

        conversation['is_recording'] = False

        # Verificar se há chunks de áudio
        if not conversation['audio_chunks']:
            print("⚠️ Nenhum chunk de áudio recebido")
            return {'transcription': ''}

        # Combinar todos os chunks de áudio puro
        combined_audio_data = b''.join(conversation['audio_chunks'])
        data_size = len(combined_audio_data)

        print(f"📊 Total de áudio combinado: {data_size} bytes de {len(conversation['audio_chunks'])} chunks")

        if data_size == 0:
            print("⚠️ Dados de áudio vazios")
            return {'transcription': ''}

        # Criar header WAV correto
        wav_header = self.create_wav_header(data_size)

        # Criar arquivo WAV temporário completo
        with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_file:
            temp_file.write(wav_header)
            temp_file.write(combined_audio_data)
            temp_path = temp_file.name

        try:
            # Transcrever o arquivo
            print(f"🎯 Transcrevendo arquivo temporário: {temp_path}")
            transcription = stt_service.transcribe_from_file(temp_path)

            # Salvar arquivo final na pasta da conversa
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            final_path = f"{conversation['conversation_dir']}/audio_{timestamp}.wav"

            # Salvar arquivo final com header correto
            with open(final_path, 'wb') as final_file:
                final_file.write(wav_header)
                final_file.write(combined_audio_data)

            file_size = os.path.getsize(final_path)
            print(f"✅ Arquivo salvo: {final_path} ({file_size} bytes)")

            # Salvar transcrição
            if transcription:
                transcription_file = final_path.replace('.wav', '_transcription.txt')
                with open(transcription_file, 'w', encoding='utf-8') as f:
                    f.write(transcription)
                print(f"📝 Transcrição salva: {transcription}")

            return {
                'conversation_id': conversation['conversation_id'],
                'transcription': transcription,
                'audio_file': final_path,
                'file_size': file_size,
                'chunks_processed': len(conversation['audio_chunks'])
            }

        finally:
            # Limpar arquivo temporário
            try:
                os.unlink(temp_path)
            except:
                pass

    def stop_conversation(self, client_id):
        if client_id in self.conversations:
            conversation = self.conversations.pop(client_id)
            return {
                'conversation_id': conversation['conversation_id'],
                'conversation_dir': conversation['conversation_dir']
            }
        return None
