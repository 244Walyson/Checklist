"use client";

import Lottie, { LottieRefCurrentProps } from "lottie-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface StateMarker {
  state: number;
  marker: string;
  time: number;
}

export default function LottieController() {
  const lottieRef = useRef<LottieRefCurrentProps>(null);
  const [currentState, setCurrentState] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [animationData, setAnimationData] = useState(null);

  // Carrega o arquivo Lottie JSON
  useEffect(() => {
    fetch("/anim.json")
      .then((response) => response.json())
      .then((data) => {
        setAnimationData(data);
      })
      .catch((error) => console.error("Erro ao carregar animação:", error));
  }, []);

  // Estados da máquina (0 a 8) com seus marcadores correspondentes
  const stateMarkers = useMemo<StateMarker[]>(
    () => [
      { state: 0, marker: "m", time: 11 },
      { state: 1, marker: "a", time: 1 },
      { state: 2, marker: "u", time: 2 },
      { state: 3, marker: "o", time: 3 },
      { state: 4, marker: "e", time: 4 },
      { state: 5, marker: "i", time: 5 },
      { state: 6, marker: "f", time: 6 },
      { state: 7, marker: "l", time: 7 },
      { state: 8, marker: "z", time: 8 },
      { state: 9, marker: "outro", time: 10 },
    ],
    []
  );

  const states = useMemo(() => Array.from({ length: 9 }, (_, i) => i), []);

  const handleStateChange = useCallback(
    (newState: number) => {
      if (lottieRef.current && animationData) {
        setCurrentState(newState);

        // Encontra o marcador correspondente ao estado
        const stateInfo = stateMarkers.find(
          (s: StateMarker) => s.state === newState
        );
        if (stateInfo) {
          // Para o estado 0 (m), usa frame 10, para outros usa o frame correspondente
          const targetFrame = stateInfo.time;

          // Para e vai para o frame específico
          lottieRef.current.stop();
          lottieRef.current.goToAndStop(targetFrame, true);

          console.log(
            `Indo para estado ${newState}, marcador ${stateInfo.marker}, frame ${targetFrame}`
          );
        }
      }
    },
    [animationData, stateMarkers]
  );

  // Vai para o estado inicial quando a animação carrega
  useEffect(() => {
    if (animationData && lottieRef.current) {
      // Pequeno delay para garantir que a animação foi inicializada
      setTimeout(() => {
        handleStateChange(0);
      }, 200);
    }
  }, [animationData, handleStateChange]);

  const handlePlay = useCallback(() => {
    if (lottieRef.current) {
      lottieRef.current.play();
      setIsPlaying(true);
    }
  }, []);

  const handlePause = useCallback(() => {
    if (lottieRef.current) {
      lottieRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  const handleStop = useCallback(() => {
    if (lottieRef.current) {
      lottieRef.current.stop();
      setIsPlaying(false);
      setCurrentState(0);
    }
  }, []);

  // Mostra loading enquanto carrega a animação
  if (!animationData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-gray-600 dark:text-gray-400">
          Carregando animação...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
        Controle de Animação Lottie - Máquina de Estados
      </h1>

      {/* Informação do estado atual */}
      <div className="text-center">
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Estado atual:{" "}
          <span className="font-bold text-blue-600 dark:text-blue-400">
            {currentState}
          </span>
          {stateMarkers.find((s: StateMarker) => s.state === currentState) && (
            <span className="ml-2 text-sm text-gray-500">
              (Marcador:{" "}
              {
                stateMarkers.find((s: StateMarker) => s.state === currentState)
                  ?.marker
              }
              )
            </span>
          )}
        </p>
      </div>

      {/* Container da animação */}
      <div className="w-96 h-96 border-2 border-gray-300 rounded-lg overflow-hidden bg-white">
        <Lottie
          lottieRef={lottieRef}
          animationData={animationData}
          loop={false}
          autoplay={false}
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      {/* Controles de estado */}
      <div className="flex flex-col gap-4 w-full max-w-md">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="state-input"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Estado atual: {currentState}
          </label>
          <input
            id="state-input"
            type="range"
            min="0"
            max="8"
            value={currentState}
            onChange={(e) => handleStateChange(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
          />
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
            {states.map((state) => (
              <span key={state}>{state}</span>
            ))}
          </div>
        </div>

        {/* Input numérico para estado */}
        <div className="flex gap-2 items-center">
          <label
            htmlFor="state-number"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Estado:
          </label>
          <input
            id="state-number"
            type="number"
            min="0"
            max="8"
            value={currentState}
            onChange={(e) => {
              const value = parseInt(e.target.value);
              if (value >= 0 && value <= 8) {
                handleStateChange(value);
              }
            }}
            className="w-16 px-2 py-1 border border-gray-300 rounded text-center dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>

        {/* Botões de controle */}
        <div className="flex gap-2 justify-center">
          <button
            onClick={handlePlay}
            disabled={isPlaying}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Play
          </button>
          <button
            onClick={handlePause}
            disabled={!isPlaying}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Pause
          </button>
          <button
            onClick={handleStop}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Stop
          </button>
        </div>

        {/* Botões rápidos para cada estado */}
        <div className="grid grid-cols-3 gap-2">
          {states.map((state) => {
            const stateInfo = stateMarkers.find(
              (s: StateMarker) => s.state === state
            );
            const stateLabel = stateInfo
              ? `${state} (${stateInfo.marker})`
              : `Estado ${state}`;

            return (
              <button
                key={state}
                onClick={() => handleStateChange(state)}
                className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                  currentState === state
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                {stateLabel}
              </button>
            );
          })}
        </div>

        {/* Debug info */}
        <div className="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded text-xs">
          <p className="font-semibold mb-1">Debug Info:</p>
          <p>
            Frame atual:{" "}
            {stateMarkers.find((s) => s.state === currentState)?.time || "N/A"}
          </p>
          <p>Animação carregada: {animationData ? "Sim" : "Não"}</p>
          <p>Lottie ref: Disponível</p>
        </div>
      </div>
    </div>
  );
}
