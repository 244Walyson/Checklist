"use client";

import { clsx, type ClassValue } from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  File as FileIcon,
  FileText,
  HelpCircle,
  Info,
  Loader2,
  Upload,
  X
} from "lucide-react";
import React, { useRef, useState } from "react";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
const UPLOAD_ENDPOINT = `${BACKEND_URL}/api/documents/upload`;

export default function Backoffice() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error" | "partial_error">("idle");
  const [message, setMessage] = useState<string>("");
  const [logs, setLogs] = useState<string[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, `> ${msg}`]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelect(Array.from(e.dataTransfer.files));
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFilesSelect(Array.from(e.target.files));
    }
  };

  const handleFilesSelect = (selectedFiles: File[]) => {
    setFiles((prev) => [...prev, ...selectedFiles]);
    setStatus("idle");
    setMessage("");
    setLogs([]);
    setProgress(null);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    if (files.length <= 1) {
      setStatus("idle");
      setMessage("");
      setLogs([]);
      setProgress(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const clearAll = () => {
    setFiles([]);
    setStatus("idle");
    setMessage("");
    setLogs([]);
    setProgress(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const upload = async () => {
    if (files.length === 0) {
      setMessage("Por favor, selecione pelo menos um arquivo.");
      return;
    }

    setStatus("uploading");
    setProgress(0);
    setLogs([]);
    addLog(`Iniciando envio de ${files.length} arquivo(s)...`);

    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      addLog(`Enviando ${i + 1}/${files.length}: ${file.name}...`);

      const form = new FormData();
      form.append("file", file, file.name);

      try {
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open("POST", UPLOAD_ENDPOINT, true);

          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
              const singleFileProgress = (e.loaded / e.total) * 100;
              const totalProgress = Math.round(((i * 100) + singleFileProgress) / files.length);
              setProgress(totalProgress);
            }
          };

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              addLog(`✔ Arquivo processado: ${file.name}`);
              resolve();
            } else {
              addLog(`✖ Erro ao processar ${file.name}`);
              reject(new Error(`Erro ${xhr.status}`));
            }
          };

          xhr.onerror = () => {
             addLog(`✖ Falha ao conectar: ${file.name}`);
             reject(new Error("Falha na conexão"));
          };

          xhr.send(form);
        });
        successCount++;
      } catch (error) {
        errorCount++;
      }
    }

    setProgress(100);

    if (errorCount === 0) {
      setStatus("success");
      setMessage("Documentos processados com sucesso!");
      addLog("✨ Concluído. Documentos disponíveis para consulta.");
    } else if (successCount > 0) {
      setStatus("partial_error");
      setMessage(`${successCount} arquivo(s) processado(s), mas ${errorCount} apresentou(aram) erro.`);
      addLog(`⚠ Atenção: ${errorCount} arquivo(s) não puderam ser processados.`);
    } else {
      setStatus("error");
      setMessage("Não foi possível processar os arquivos. Tente novamente.");
      addLog("❌ Erro: Nenhum arquivo foi processado.");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 text-gray-900 font-sans">
      {/* Decorative Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-lime-200/20 to-lime-400/20 blur-3xl opacity-60" />
        <div className="absolute top-[20%] -left-[10%] w-[40%] h-[40%] rounded-full bg-gradient-to-tr from-red-200/20 to-red-500/10 blur-3xl opacity-60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-6 md:py-10">
        {/* Header */}
        <header className="flex items-center justify-between mb-8 md:mb-12">
          <div className="flex items-center gap-4">
            <div className="relative w-auto h-14 md:h-16">
              <img
                src="/moura-logo.png"
                alt="Moura & Silva Logo"
                className="h-full w-auto object-contain drop-shadow-sm"
              />
            </div>
            <div className="hidden md:block h-8 w-px bg-gray-300 mx-2" />
            <span className="hidden md:block text-gray-500 font-medium tracking-wide text-sm uppercase">
              Backoffice - Gestão de Documentos
            </span>
          </div>
          <div className="flex items-center gap-3 bg-white px-3 md:px-4 py-2 rounded-full shadow-sm border border-gray-100">
             <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-lime-100 flex items-center justify-center text-lime-700">
                <CheckCircle2 size={16} />
             </div>
             <div className="text-xs text-right hidden sm:block">
                <div className="font-semibold text-gray-800">Sistema Ativo</div>
                <div className="text-gray-500">Conectado</div>
             </div>
          </div>
        </header>

        {/* Hero Section with Explanation */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 md:mb-10"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                Upload de <span className="text-red-600">Documentos</span>
              </h1>
              <p className="text-gray-600 text-base md:text-lg leading-relaxed max-w-3xl">
                Adicione documentos para que o assistente possa consultá-los ao responder perguntas.
                Os arquivos serão processados e indexados automaticamente.
              </p>
            </div>
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="shrink-0 p-2 hover:bg-gray-100 rounded-full transition-colors"
              title="Como funciona?"
            >
              <HelpCircle size={24} className="text-gray-400 hover:text-red-500" />
            </button>
          </div>

          {/* Help Panel */}
          <AnimatePresence>
            {showHelp && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-blue-50 rounded-xl p-6 border border-blue-100 mb-6">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
                      <Info size={20} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg mb-3">Como funciona o processamento</h3>

                      <div className="space-y-3 text-sm text-gray-700">
                        <div className="flex gap-3">
                          <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0 text-xs font-bold">1</div>
                          <div>
                            <strong>Upload:</strong> Os arquivos são enviados para o servidor
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0 text-xs font-bold">2</div>
                          <div>
                            <strong>Extração:</strong> O texto é extraído dos documentos (PDF, Word, etc)
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0 text-xs font-bold">3</div>
                          <div>
                            <strong>Indexação:</strong> O conteúdo é dividido em chunks e armazenado no banco vetorial
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0 text-xs font-bold">4</div>
                          <div>
                            <strong>Disponibilização:</strong> O assistente pode buscar e referenciar o conteúdo nas respostas
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-blue-200">
                        <p className="text-sm text-gray-600">
                          <strong>Formatos aceitos:</strong> PDF, DOCX (Word) e TXT
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
          {/* Left Column: Upload Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2"
          >
            {/* Upload Card */}
            <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 overflow-hidden border border-gray-100">
              <div className="p-1">
                <div
                  className={cn(
                    "relative border-2 border-dashed rounded-xl p-6 md:p-8 transition-all duration-300 ease-in-out flex flex-col items-center justify-center text-center min-h-[400px] group cursor-pointer overflow-y-auto custom-scrollbar",
                    isDragOver
                      ? "border-lime-500 bg-lime-50/50 scale-[0.99]"
                      : files.length > 0
                        ? "border-gray-200 bg-gray-50/50"
                        : "border-gray-200 hover:border-red-400 hover:bg-gray-50"
                  )}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => files.length === 0 && fileInputRef.current?.click()}
                >
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    ref={fileInputRef}
                    onChange={onFileChange}
                    accept=".pdf,.docx,.txt"
                  />

                  <AnimatePresence mode="wait">
                    {files.length > 0 ? (
                      <motion.div
                        key="files-list"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="w-full flex flex-col h-full"
                      >
                         <div className="w-full space-y-2 mb-4 flex-1 overflow-y-auto pr-2">
                            {files.map((file, index) => (
                              <motion.div
                                key={`${file.name}-${index}`}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border border-gray-200 text-left hover:border-red-200 transition-colors"
                              >
                                <div className="flex items-center gap-3 overflow-hidden flex-1">
                                  <div className="w-10 h-10 bg-red-50 text-red-500 rounded-lg flex items-center justify-center shrink-0">
                                    <FileText size={18} />
                                  </div>
                                  <div className="truncate flex-1 min-w-0">
                                    <div className="text-sm font-medium text-gray-700 truncate">
                                      {file.name}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      {formatFileSize(file.size)}
                                    </div>
                                  </div>
                                </div>
                                <button
                                  onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                                  className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors shrink-0"
                                  title="Remover arquivo"
                                >
                                  <X size={18} />
                                </button>
                              </motion.div>
                            ))}
                         </div>

                         <div className="w-full bg-white/90 backdrop-blur-sm p-4 rounded-xl border border-gray-200 mt-auto">
                            <div className="text-sm text-gray-600 mb-3 font-medium flex items-center justify-center gap-2">
                              <FileIcon size={16} />
                              {files.length} arquivo(s) selecionado(s)
                            </div>
                            <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                               <button
                                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                                className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 border border-gray-300"
                              >
                                + Adicionar Mais
                              </button>
                              <button
                                 onClick={(e) => { e.stopPropagation(); upload(); }}
                                 disabled={status === "uploading"}
                                 className="w-full sm:flex-1 px-6 py-2.5 rounded-lg bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold shadow-lg shadow-red-600/30 hover:shadow-red-700/40 hover:from-red-700 hover:to-red-800 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                               >
                                  {status === "uploading" ? (
                                    <>
                                      <Loader2 size={18} className="animate-spin" />
                                      Processando...
                                    </>
                                  ) : (
                                    <>
                                      <Upload size={18} />
                                      Processar Arquivos
                                      <ArrowRight size={16} />
                                    </>
                                  )}
                               </button>
                            </div>
                         </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="upload-prompt"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center my-auto"
                      >
                        <div className="w-24 h-24 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-inner">
                           <Upload size={40} className="text-gray-400 group-hover:text-red-500 transition-colors" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                          Arraste os arquivos aqui
                        </h3>
                        <p className="text-sm text-gray-500 mb-4 max-w-xs mx-auto">
                          ou clique para selecionar do seu computador
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-gray-400">
                          <span className="px-3 py-1 bg-gray-100 rounded-full font-medium">PDF</span>
                          <span className="px-3 py-1 bg-gray-100 rounded-full font-medium">DOCX</span>
                          <span className="px-3 py-1 bg-gray-100 rounded-full font-medium">TXT</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Progress Bar */}
              {status === "uploading" && progress !== null && (
                <div className="px-6 md:px-8 pb-6 pt-2">
                   <div className="flex justify-between text-xs text-gray-600 mb-2 font-medium">
                      <span>Processando arquivos...</span>
                      <span className="text-red-600 font-semibold">{progress}%</span>
                   </div>
                   <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden shadow-inner">
                      <motion.div
                        className="h-full bg-gradient-to-r from-red-500 via-red-600 to-red-700 shadow-lg"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ ease: "easeOut" }}
                      />
                   </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Column: Activity Log */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-1"
          >
            {/* Activity Log Console */}
            <div className="bg-gray-900 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[500px] border border-gray-800 sticky top-6">
               <div className="bg-gray-800 px-4 py-3 flex items-center justify-between border-b border-gray-700">
                  <span className="text-xs font-semibold text-gray-300 flex items-center gap-2">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      status === "uploading" ? "bg-yellow-400 animate-pulse" :
                      status === "success" ? "bg-green-400" :
                      status === "error" || status === "partial_error" ? "bg-red-400" :
                      "bg-gray-500"
                    )} />
                    Log de Atividade
                  </span>
                  <div className="flex gap-1.5">
                     <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                     <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                     <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                  </div>
               </div>
               <div className="p-4 font-mono text-xs md:text-sm overflow-auto flex-1 custom-scrollbar">
                  {files.length === 0 && logs.length === 0 ? (
                     <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-3">
                        <div className="w-12 h-12 border-2 border-dashed border-gray-700 rounded-lg flex items-center justify-center">
                          <Loader2 size={20} className="text-gray-600" />
                        </div>
                        <p className="text-sm">Aguardando arquivos...</p>
                        <p className="text-xs text-gray-600 text-center max-w-[200px]">
                          Os logs de processamento aparecerão aqui
                        </p>
                     </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-1.5"
                    >
                      {logs.map((log, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={cn(
                            "break-words",
                            log.includes("✖") || log.includes("❌") ? "text-red-400" : "",
                            log.includes("✔") || log.includes("✨") ? "text-green-400" : "",
                            log.includes("⚠") ? "text-yellow-400" : "",
                            !log.includes("✖") && !log.includes("✔") && !log.includes("⚠") && !log.includes("✨") && !log.includes("❌") ? "text-gray-300" : ""
                        )}>
                          {log}
                        </motion.div>
                      ))}

                      {(status === "success" || status === "partial_error" || status === "error") && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="mt-6 pt-4 border-t border-gray-800"
                        >
                           <button
                             onClick={clearAll}
                             className="w-full px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm font-medium transition-colors border border-gray-700"
                           >
                             Limpar e Reiniciar
                           </button>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
               </div>
            </div>
          </motion.div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #374151;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #4b5563;
        }
      `}</style>
    </div>
  );
}