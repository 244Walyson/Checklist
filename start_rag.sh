#!/bin/bash

echo "🚀 Iniciando Sistema RAG com STT..."

# Verifica se o Docker está rodando
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker não está rodando. Por favor, inicie o Docker primeiro."
    exit 1
fi

# Inicia os serviços
echo "📦 Iniciando Qdrant e Aplicação..."
docker-compose -f docker-compose.rag.yml up -d --build

# Aguarda os serviços ficarem prontos
echo "⏳ Aguardando serviços ficarem prontos..."
sleep 15

# Verifica se os serviços estão rodando
if docker ps | grep -q "qdrant"; then
    echo "✅ Qdrant está rodando em http://localhost:6333"
else
    echo "❌ Erro ao iniciar Qdrant"
fi

if docker ps | grep -q "rag_app"; then
    echo "✅ Aplicação está rodando"
    echo "   • Interface Web: http://localhost:8000"
    echo "   • WebSocket: ws://localhost:8765"
else
    echo "❌ Erro ao iniciar aplicação"
fi

echo ""
echo "🎉 Sistema RAG com STT iniciado com sucesso!"
echo ""
echo "📋 Serviços disponíveis:"
echo "   • Interface Principal: http://localhost:8000"
echo "   • API Docs: http://localhost:8000/docs"
echo "   • Qdrant Dashboard: http://localhost:6333/dashboard"
echo "   • WebSocket (áudio): ws://localhost:8765"
echo ""
echo "🎤 Funcionalidades:"
echo "   • Upload e busca de documentos"
echo "   • Conversa por voz com STT"
echo "   • RAG integrado com Qdrant"
echo ""
echo "Para parar os serviços: docker-compose -f docker-compose.rag.yml down"