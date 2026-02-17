"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AudioAnalysisService } from "../services/AudioAnalysisService";

interface AudioRecorderProps {
  onSpeechStart?: () => void;
  onSpeechEnd?: () => void;
  onAudioUpdate?: (volume: number) => void;
}

export default function AudioRecorder({ onSpeechStart, onSpeechEnd, onAudioUpdate }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [status, setStatus] = useState("Conectando...");
  const [lastTranscription, setLastTranscription] = useState<string>("");

  // Gerar ID da conversa uma única vez
  const [conversationId] = useState(
    () => `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  );

  const websocketRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const workletNodeRef = useRef<ScriptProcessorNode | null>(null);
  const isRecordingRef = useRef(false);

  const analysisServiceRef = useRef<AudioAnalysisService | null>(null);

  // Inicializar serviço de análise de áudio
  useEffect(() => {
    if (typeof window !== 'undefined') {
      analysisServiceRef.current = new AudioAnalysisService();
    }
  }, []);

  const playAndAnalyzeAudio = useCallback((base64Audio: string) => {
    const service = analysisServiceRef.current;
    if (!service) return;

    try {
      const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
      // CrossOrigin necessário para MediaElementSource funcionar corretamente com alguns tipos de source,
      // embora data URI geralmente seja ok.
      audio.crossOrigin = "anonymous";

      // Conectar analise
      service.attachToElement(audio);
      service.resumeContext();

      if (onSpeechStart) onSpeechStart();

      let animationFrameId: number;

      const analyzeLoop = () => {
          const features = service.getAnalysis();
          // Printando resultado da análise como solicitado
          // if (!features.isSilent) {
          //    console.log(`📊 [AudioAnalysis] Vol: ${features.volume.toFixed(3)} | Energy: ${features.energy.toFixed(1)}`);
          // }

          if (onAudioUpdate) {
             onAudioUpdate(features.volume);
          }

          if (!audio.paused && !audio.ended) {
              animationFrameId = requestAnimationFrame(analyzeLoop);
          }
      };

      audio.onplay = () => {
          analyzeLoop();
      };

      audio.onended = () => {
         if (onSpeechEnd) onSpeechEnd();
         cancelAnimationFrame(animationFrameId);
      };

      audio.onerror = (e) => {
        console.error("Erro no áudio:", e);
        if (onSpeechEnd) onSpeechEnd();
        cancelAnimationFrame(animationFrameId);
      };

      audio.play().catch(e => {
        console.error("Erro playback:", e);
        if (onSpeechEnd) onSpeechEnd();
      });
    } catch (e) {
      console.error("Erro ao preparar áudio:", e);
      if (onSpeechEnd) onSpeechEnd();
    }
  }, [onSpeechStart, onSpeechEnd]);

  const connectWebSocket = useCallback(() => {
    try {
      const ws = new WebSocket("ws://localhost:8765");

      ws.onopen = () => {
        console.log("🔌 Conectado ao servidor WebSocket");
        setIsConnected(true);
        setStatus("Pronto para gravar");
        websocketRef.current = ws;

        // Inicializar conversa com ID gerado
        if (conversationId) {
          ws.send(
            JSON.stringify({
              type: "init_conversation",
              conversation_id: conversationId,
            })
          );
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === "conversation_initialized") {
            console.log(`📁 Conversa inicializada: ${data.conversation_id}`);
            console.log(`📂 Pasta: ${data.conversation_dir}`);
          } else if (data.type === "recording_started") {
            console.log(`🎤 Gravação iniciada - Sessão: ${data.session_id}`);
          } else if (data.type === "recording_stopped") {
            console.log(`⏹️ Gravação parada - Sessão: ${data.session_id}`);
            if (data.transcription && data.transcription.trim()) {
              console.log("🎯 Transcrição final:", data.transcription);
              setLastTranscription(data.transcription);
            }
          } else if (data.type === "chunk_received") {
            // Log silencioso dos chunks (sem transcrição parcial)
          } else if (data.type === "transcription") {
            console.log("📝 Transcrição recebida:", data.text);
            setLastTranscription(data.text);
          } else if (data.type === "agent_response") {
            console.log("🤖 Resposta do agente:", data.text);
            setLastTranscription(`🤖 ${data.text}`);
          } else if (data.type === "audio_response") {
            console.log("🔊 Recebendo áudio de resposta...");
            if (data.audio) {
                playAndAnalyzeAudio(data.audio);
            }
            // O texto já deve ter sido exibido pelo agent_response, mas garantimos aqui
            if (data.text) {
              setLastTranscription(`🤖 ${data.text}`);
            }
          } else if (data.type === "error") {
            console.error("❌ Erro do servidor:", data.message);
            setStatus(`Erro: ${data.message}`);
          }
        } catch (error) {
          console.error("❌ Erro ao processar mensagem:", error);
        }
      };

      ws.onclose = () => {
        console.log("🔌 Conexão WebSocket fechada");
        setIsConnected(false);
        setStatus("Servidor desconectado");
        websocketRef.current = null;
      };

      ws.onerror = () => {
        setStatus("Erro de conexão");
      };
    } catch {
      setStatus("Servidor indisponível");
    }
  }, [conversationId, playAndAnalyzeAudio]);

  // Função para criar buffer WAV com header correto
  const createWAVBuffer = (
    audioData: Float32Array,
    sampleRate: number
  ): ArrayBuffer => {
    const length = audioData.length;
    const buffer = new ArrayBuffer(44 + length * 2);
    const view = new DataView(buffer);

    // WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    // RIFF header
    writeString(0, "RIFF");
    view.setUint32(4, 36 + length * 2, true); // file size - 8
    writeString(8, "WAVE");

    // fmt chunk
    writeString(12, "fmt ");
    view.setUint32(16, 16, true); // fmt chunk size
    view.setUint16(20, 1, true); // audio format (PCM)
    view.setUint16(22, 1, true); // number of channels
    view.setUint32(24, sampleRate, true); // sample rate
    view.setUint32(28, sampleRate * 2, true); // byte rate
    view.setUint16(32, 2, true); // block align
    view.setUint16(34, 16, true); // bits per sample

    // data chunk
    writeString(36, "data");
    view.setUint32(40, length * 2, true); // data size

    // Convert float32 to int16 PCM
    let offset = 44;
    for (let i = 0; i < length; i++) {
      // Clamp and convert to 16-bit signed integer
      const sample = Math.max(-1, Math.min(1, audioData[i]));
      const intSample = Math.floor(sample * 32767);
      view.setInt16(offset, intSample, true);
      offset += 2;
    }

    return buffer;
  };

  const startRecording = useCallback(async () => {
    try {
      if (!isConnected || isRecordingRef.current) {
        return;
      }

      console.log("🎤 Iniciando gravação...");

      // Notificar servidor que está iniciando gravação
      if (websocketRef.current?.readyState === WebSocket.OPEN) {
        websocketRef.current.send(
          JSON.stringify({
            type: "start_recording",
          })
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      console.log("✅ Microfone acessado com sucesso");
      streamRef.current = stream;
      isRecordingRef.current = true;

      // Cria AudioContext com taxa padrão do sistema
      const audioContext = new AudioContext();
      console.log(`📊 Taxa de amostragem: ${audioContext.sampleRate}Hz`);

      const source = audioContext.createMediaStreamSource(stream);

      // Usa ScriptProcessorNode (mais compatível que AudioWorklet)
      const processor = audioContext.createScriptProcessor(4096, 1, 1);

      processor.addEventListener("audioprocess", (event) => {
        if (
          websocketRef.current?.readyState === WebSocket.OPEN &&
          isRecordingRef.current
        ) {
          const inputBuffer = event.inputBuffer;
          const inputData = inputBuffer.getChannelData(0);

          // Verificar se há dados de áudio válidos
          const hasAudio = inputData.some((sample) => Math.abs(sample) > 0.001);

          if (hasAudio) {
            // Converte para WAV format diretamente
            const wavBuffer = createWAVBuffer(
              inputData,
              audioContext.sampleRate
            );
            const base64Audio = btoa(
              String.fromCharCode(...new Uint8Array(wavBuffer))
            );

            console.log(
              `🎵 Enviando chunk: ${wavBuffer.byteLength} bytes, base64: ${base64Audio.length} chars`
            );

            websocketRef.current?.send(
              JSON.stringify({
                type: "audio_chunk",
                audio: base64Audio,
                timestamp: Date.now(),
                format: "wav",
                sampleRate: audioContext.sampleRate,
              })
            );
          }
        }
      });

      source.connect(processor);
      processor.connect(audioContext.destination);

      // Guardar referências para cleanup
      audioContextRef.current = audioContext;
      workletNodeRef.current = processor;

      setIsRecording(true);
      setStatus("Gravando...");
      setLastTranscription(""); // Limpar transcrição anterior
    } catch (error) {
      console.error("❌ Erro ao acessar microfone:", error);
      setStatus("Erro no microfone");

      let errorMessage = "Erro ao acessar microfone. ";

      if (error instanceof DOMException) {
        if (error.name === "NotAllowedError") {
          errorMessage +=
            "Permissão negada. Clique no ícone do microfone na barra de endereços e permita o acesso.";
        } else if (error.name === "NotFoundError") {
          errorMessage += "Nenhum microfone encontrado.";
        } else if (error.name === "NotReadableError") {
          errorMessage += "Microfone está sendo usado por outro aplicativo.";
        } else {
          errorMessage += `Erro: ${error.message}`;
        }
      } else {
        errorMessage += `Erro: ${error}`;
      }

      alert(errorMessage);
    }
  }, [isConnected]);

  const stopRecording = useCallback(() => {
    if (streamRef.current && isRecordingRef.current) {
      console.log("⏹️ Parando gravação...");

      // Notificar servidor que está parando gravação
      if (websocketRef.current?.readyState === WebSocket.OPEN) {
        websocketRef.current.send(
          JSON.stringify({
            type: "stop_recording",
          })
        );
      }

      // Cleanup AudioContext
      if (workletNodeRef.current) {
        workletNodeRef.current.disconnect();
        workletNodeRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }

      isRecordingRef.current = false;
      setIsRecording(false);
      setStatus("Processando transcrição...");

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      // Resetar status após um tempo
      setTimeout(() => {
        setStatus("Pronto para gravar");
      }, 2000);
    }
  }, []);

  // Handlers para mouse e touch
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      startRecording();
    },
    [startRecording]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      stopRecording();
    },
    [stopRecording]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      startRecording();
    },
    [startRecording]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      stopRecording();
    },
    [stopRecording]
  );

  // Cleanup quando componente desmonta
  useEffect(() => {
    return () => {
      if (isRecordingRef.current) {
        stopRecording();
      }
    };
  }, [stopRecording]);

  useEffect(() => {
    const timer = setTimeout(connectWebSocket, 100);
    return () => clearTimeout(timer);
  }, [connectWebSocket]);

  return (
    <>
      {/* Botão na parte inferior da tela */}
      <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 pointer-events-none z-10">
        <button
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          disabled={!isConnected}
          className={`
            pointer-events-auto w-20 h-20 rounded-full
            flex items-center justify-center text-white text-xl
            transition-all duration-200 transform active:scale-95
            shadow-2xl border-4 border-white border-opacity-30
            select-none touch-none
            ${
              isRecording
                ? "bg-red-500 hover:bg-red-600 animate-pulse shadow-red-500/50 scale-110"
                : isConnected
                ? "bg-blue-500 hover:bg-blue-600 shadow-blue-500/50"
                : "bg-gray-500 cursor-not-allowed opacity-50"
            }
          `}
        >
          {isRecording ? (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="2" />
            </svg>
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4z" />
              <path d="M19 10v1a7 7 0 0 1-14 0v-1a1 1 0 0 1 2 0v1a5 5 0 0 0 10 0v-1a1 1 0 0 1 2 0z" />
              <path d="M10 21h4a1 1 0 0 1 0 2h-4a1 1 0 0 1 0-2z" />
              <path d="M12 17a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0v-1a1 1 0 0 1 1-1z" />
            </svg>
          )}
        </button>
      </div>

      {/* Status */}
      <div className="fixed top-4 right-4 bg-black bg-opacity-60 text-white px-3 py-2 rounded-lg text-sm z-20">
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-green-400 animate-pulse" : "bg-red-400"
            }`}
          ></span>
          {status}
        </div>
        {conversationId && (
          <div className="text-xs text-gray-300 mt-1">
            ID: {conversationId.split("_")[1]}
          </div>
        )}
      </div>

      {/* Instruções */}
      {!isRecording && isConnected && (
        <div className="fixed bottom-32 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white px-6 py-3 rounded-full text-sm z-20 animate-bounce">
          Segure para falar
        </div>
      )}

      {/* Gravando */}
      {isRecording && (
        <div className="fixed bottom-32 left-1/2 transform -translate-x-1/2 bg-red-500 bg-opacity-90 text-white px-6 py-3 rounded-full text-sm z-20">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
            Gravando... Solte para parar
          </div>
        </div>
      )}

      {/* Transcrição
      {lastTranscription && !isRecording && (
        <div className="fixed top-20 left-4 right-4 bg-white bg-opacity-95 text-gray-800 p-4 rounded-lg shadow-lg z-20 max-h-32 overflow-y-auto">
          <div className="text-xs text-gray-500 mb-2">Última transcrição:</div>
          <div className="text-sm">{lastTranscription}</div>
        </div>
      )} */}

      {/* Ondas sonoras */}
      {isRecording && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 pointer-events-none z-5">
          <div className="absolute w-28 h-28 border-2 border-red-400 rounded-full animate-ping opacity-20"></div>
          <div
            className="absolute w-36 h-36 border-2 border-red-400 rounded-full animate-ping opacity-10"
            style={{ animationDelay: "0.5s" }}
          ></div>
          <div
            className="absolute w-44 h-44 border-2 border-red-400 rounded-full animate-ping opacity-5"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>
      )}

      {/* DEBUG: Botão para testar áudio recebido */}
      {process.env.NEXT_PUBLIC_DEVELOPMENT_MODE === "true" && (
        <div className="fixed bottom-32 right-8 z-30">
          <button
            onClick={async () => {
              console.log("🐛 Debug: Simulando recebimento de áudio...");
              try {
                const response = await fetch("/mock_agent_audio.mp3");
                const blob = await response.blob();

                // Converter para base64
                const reader = new FileReader();
                reader.readAsDataURL(blob);
                reader.onloadend = () => {
                  const base64data = reader.result?.toString().split(",")[1];

                  if (base64data) {
                     console.log("🔊 Debug: Reproduzindo áudio simulado via playAndAnalyzeAudio...");
                     playAndAnalyzeAudio(base64data);
                     setLastTranscription("🤖 [DEBUG] Esta é uma mensagem de teste simulada para análise de áudio.");
                  }
                };
              } catch (e) {
                console.error("Erro no debug audio:", e);
              }
            }}
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded-full shadow-lg text-xs"
          >
            🐛 Test Audio
          </button>
        </div>
      )}
    </>
  );
}
