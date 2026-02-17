"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LipSyncDriver } from "../services/LipSyncDriver";
import AudioRecorder from "./AudioRecorder";

export default function LottieFullscreen() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [driverState, setDriverState] = useState<string>("idle");

  const lipSyncDriver = useRef(new LipSyncDriver());
  const videoRef = useRef<HTMLVideoElement>(null);

  // Gerencia a animação de vídeo baseada na fala
  useEffect(() => {
    if (isSpeaking) {
      if (videoRef.current) {
        videoRef.current.play().catch(e => console.error("Erro ao tocar vídeo:", e));
      }
    } else {
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
      setDriverState("idle");
    }
  }, [isSpeaking]);

  const handleAudioUpdate = useCallback((volume: number) => {
      const state = lipSyncDriver.current.update(volume);
      setDriverState(state);
      console.log(`🎤 [LipSync] Vol: ${volume.toFixed(3)} -> State: ${state}`);
  }, []);

  const handleSpeechStart = useCallback(() => setIsSpeaking(true), []);
  const handleSpeechEnd = useCallback(() => setIsSpeaking(false), []);

  return (
    <div className="relative w-screen h-screen overflow-hidden flex items-center justify-center">
      {/* Vídeo Centralizado */}
      <video
        ref={videoRef}
        src="/202512290030.mp4"
        className="max-w-full max-h-full object-contain"
        muted
        loop
        playsInline
      />

      {/* Indicador de Estado (Debug) */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-50 text-white px-3 py-2 rounded z-20">
        <span className="text-sm font-mono">
          State: {driverState}
          {isSpeaking && " 🗣️"}
        </span>
      </div>

      {/* Componente de áudio */}
      <AudioRecorder
        onSpeechStart={handleSpeechStart}
        onSpeechEnd={handleSpeechEnd}
        onAudioUpdate={handleAudioUpdate}
      />

      {/* Instruções discretas */}
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white px-3 py-2 rounded text-sm z-20">
        <p>
          <a
            href="/debug"
            className="text-blue-300 hover:text-blue-100 underline"
          >
            Ir para Debug
          </a>
        </p>
      </div>
    </div>
  );
}
