
import os
import sys

# Adiciona o diretório atual ao path para importar services
sys.path.append(os.getcwd())

from dotenv import load_dotenv
load_dotenv()

from services.tts_service import TTSService

def test_tts():
    print("🧪 Iniciando teste do TTSService (ElevenLabs)...")

    # Instancia o serviço
    try:
        tts = TTSService(provider="elevenlabs")
    except Exception as e:
        print(f"❌ Erro ao instanciar TTSService: {e}")
        return

    text = "Olá! Este é um teste do sistema de geração de voz utilizando Eleven Labs."
    output_path = "test_audio.mp3"

    print(f"📝 Texto: '{text}'")

    # Gera o áudio
    result = tts.generate_audio(text, output_path)

    if result and os.path.exists(result):
        print(f"✅ Sucesso! arquivo criado em: {result}")
        print(f"📊 Tamanho do arquivo: {os.path.getsize(result)} bytes")
    else:
        print("❌ Falha na geração do áudio.")

if __name__ == "__main__":
    test_tts()
