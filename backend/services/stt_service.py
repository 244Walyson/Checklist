import os
import tempfile
from faster_whisper import WhisperModel

class STTService:
    """Serviço otimizado de Speech-to-Text usando Faster-Whisper para CPU"""

    def __init__(self, model_size="small"):
        print(f"🔄 Carregando modelo Faster-Whisper '{model_size}'...")

        self.model = WhisperModel(model_size, device="cpu", compute_type="int8")
        print(f"✅ STT Service inicializado (modelo: {model_size})")

    def transcribe_from_file(self, file_path: str) -> str:
        """Transcreve áudio a partir de arquivo com parâmetros otimizados"""
        try:
            print(f"🎵 Transcrevendo arquivo: {file_path}")


            if not os.path.exists(file_path) or os.path.getsize(file_path) < 1000:
                print(f"⚠️ Arquivo inválido ou muito pequeno")
                return ""


            segments, info = self.model.transcribe(
                file_path,
                language="pt",
                beam_size=5,
                best_of=5,
                temperature=0.0,
                vad_filter=True,
                condition_on_previous_text=True,
                initial_prompt="Transcrição em português brasileiro."
            )


            transcription = " ".join([segment.text.strip() for segment in segments])
            result = transcription.strip()

            print(f"✅ Transcrição: '{result}'")
            return result

        except Exception as e:
            print(f"❌ Erro na transcrição: {e}")
            return ""

    def transcribe_from_bytes(self, audio_bytes: bytes) -> str:
        """Transcreve áudio a partir de bytes"""
        if len(audio_bytes) == 0:
            return ""

        with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_file:
            temp_file.write(audio_bytes)
            temp_path = temp_file.name

        try:
            return self.transcribe_from_file(temp_path)
        finally:
            try:
                os.unlink(temp_path)
            except:
                pass