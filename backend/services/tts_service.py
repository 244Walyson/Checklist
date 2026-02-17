import os
import requests
from abc import ABC, abstractmethod
from typing import Optional

class TTSProvider(ABC):
    """Interface base para provedores de Text-to-Speech"""

    @abstractmethod
    def generate_audio(self, text: str, output_path: str) -> Optional[str]:
        """
        Gera áudio a partir de texto.

        Args:
            text: Texto para converter em fala
            output_path: Caminho onde o arquivo de áudio será salvo

        Returns:
            Caminho do arquivo gerado ou None em caso de erro
        """
        pass

class ElevenLabsTTSProvider(TTSProvider):
    """Implementação do provedor ElevenLabs"""

    def __init__(self):
        self.api_key = os.getenv("ELEVENLABS_API_KEY")
        self.voice_id = os.getenv("ELEVENLABS_VOICE_ID", "nPczCjzI2devNBz1zQrb")
        self.model_id = os.getenv("ELEVENLABS_MODEL", "eleven_multilingual_v2")

        # Configurações de voz
        try:
            self.stability = float(os.getenv("ELEVENLABS_STABILITY", "0.5"))
            self.similarity_boost = float(os.getenv("ELEVENLABS_SIMILARITY_BOOST", "0.8"))
            self.style = float(os.getenv("ELEVENLABS_STYLE", "0.0"))
            self.speaker_boost = os.getenv("ELEVENLABS_SPEAKER_BOOST", "true").lower() == "true"
        except ValueError:
            # Fallback para valores padrão se houver erro na conversão
            self.stability = 0.5
            self.similarity_boost = 0.8
            self.style = 0.0
            self.speaker_boost = True

        if not self.api_key:
            print("⚠️ AVISO: ELEVENLABS_API_KEY não encontrada nas variáveis de ambiente.")

    def generate_audio(self, text: str, output_path: str) -> Optional[str]:
        if not self.api_key:
            print("❌ Erro: API Key do ElevenLabs não configurada.")
            return None

        url = f"https://api.elevenlabs.io/v1/text-to-speech/{self.voice_id}"

        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": self.api_key
        }

        data = {
            "text": text,
            "model_id": self.model_id,
            "voice_settings": {
                "stability": self.stability,
                "similarity_boost": self.similarity_boost,
                "style": self.style,
                "use_speaker_boost": self.speaker_boost
            }
        }

        try:
            print(f"🗣️ Gerando áudio com ElevenLabs (Modelo: {self.model_id}, Voz: {self.voice_id})...")
            response = requests.post(url, json=data, headers=headers)

            if response.status_code != 200:
                print(f"❌ Erro na API ElevenLabs ({response.status_code}): {response.text}")
                return None

            response.raise_for_status()

            # Garantir que o diretório existe, se houver
            output_dir = os.path.dirname(output_path)
            if output_dir:
                os.makedirs(output_dir, exist_ok=True)

            with open(output_path, "wb") as f:
                for chunk in response.iter_content(chunk_size=1024):
                    if chunk:
                        f.write(chunk)

            print(f"✅ Áudio gerado com sucesso: {output_path}")
            return output_path

        except Exception as e:
            print(f"❌ Exceção ao gerar áudio: {e}")
            return None

class TTSService:
    """Service Factory para Text-to-Speech"""

    def __init__(self, provider: str = "elevenlabs"):
        self.provider_name = provider.lower()
        self.provider = self._get_provider(self.provider_name)

    def _get_provider(self, provider_name: str) -> TTSProvider:
        if provider_name == "elevenlabs":
            return ElevenLabsTTSProvider()
        # Futuros provedores:
        # elif provider_name == "kokoro":
        #     return KokoroTTSProvider()
        # elif provider_name == "coqui":
        #     return CoquiTTSProvider()
        else:
            raise ValueError(f"Provedor TTS '{provider_name}' não suportado.")

    def generate_audio(self, text: str, output_path: str) -> Optional[str]:
        """Delega a geração de áudio para o provedor configurado"""
        return self.provider.generate_audio(text, output_path)
