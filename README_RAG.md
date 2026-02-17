# Sistema RAG com STT Integrado

Sistema completo que combina Speech-to-Text (STT), Retrieval-Augmented Generation (RAG) e interface web em uma única aplicação.

## 🚀 Funcionalidades

- **Conversa por Voz**: Grave áudio e receba respostas baseadas nos documentos
- **Upload de Documentos**: Faça upload de PDFs, DOCX e TXT para a base de conhecimento
- **Chunking Inteligente**: Usa RecursiveCharacterTextSplitter do LangChain para divisão otimizada
- **Configuração Dinâmica**: Ajuste tamanho de chunks e sobreposição em tempo real
- **Busca Inteligente**: Busque documentos por similaridade semântica
- **RAG Integrado**: Respostas contextualizadas baseadas nos documentos carregados
- **Interface Única**: Tudo em uma única página web

## 🏗️ Arquitetura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Qdrant        │
│   (Web UI)      │◄──►│   FastAPI +     │◄──►│   Vector DB     │
│                 │    │   WebSocket     │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   Services      │
                       │   • STT         │
                       │   • Agent       │
                       │   • Document    │
                       └─────────────────┘
```

## 📦 Instalação e Execução

### Opção 1: Docker (Recomendado)

```bash
# Torna o script executável
chmod +x start_rag.sh

# Inicia todo o sistema
./start_rag.sh
```

### Opção 2: Manual

```bash
# 1. Inicia o Qdrant
docker run -p 6333:6333 -p 6334:6334 \
    -v $(pwd)/qdrant_storage:/qdrant/storage:z \
    qdrant/qdrant

# 2. Instala dependências
cd backend
pip install -r requirements.txt

# 3. Inicia a aplicação
python app.py
```

## 🌐 Acesso

Após iniciar o sistema:

- **Interface Principal**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Qdrant Dashboard**: http://localhost:6333/dashboard

## 📋 Como Usar

### 1. Upload de Documentos

1. Acesse http://localhost:8000
2. Na seção "Upload de Documentos", arraste arquivos ou clique para selecionar
3. Clique em "Upload" para processar os documentos
4. Os documentos serão divididos em chunks e indexados no Qdrant

### 2. Busca de Documentos

1. Na seção "Buscar Documentos", digite sua consulta
2. Clique em "Buscar" para encontrar documentos similares
3. Veja os resultados com scores de similaridade

### 3. Conversa por Voz

1. Na seção "Conversa por Voz", clique em "Iniciar Gravação"
2. Fale sua pergunta
3. Clique em "Parar Gravação"
4. Veja a transcrição e a resposta baseada nos documentos

## 🔧 Configuração

### Variáveis de Ambiente

Copie `.env.example` para `.env` e configure:

```bash
# Qdrant
QDRANT_HOST=localhost
QDRANT_PORT=6333

# Whisper STT
WHISPER_MODEL=base

# Upload
MAX_FILE_SIZE=50MB
CHUNK_SIZE=1000
CHUNK_OVERLAP=200
```

### Tipos de Arquivo Suportados

- **PDF**: Extração de texto completa
- **DOCX**: Documentos Word
- **TXT**: Arquivos de texto simples

## 🛠️ Desenvolvimento

### Estrutura do Projeto

```
backend/
├── app.py                 # Aplicação principal (FastAPI + WebSocket)
├── controllers/
│   ├── audio_controller.py    # Controla WebSocket e áudio
│   └── document_controller.py # API REST para documentos
├── services/
│   ├── qdrant_service.py     # Interface com Qdrant
│   ├── document_service.py   # Processamento de documentos
│   ├── agent_service.py      # RAG e geração de respostas
│   ├── stt_service.py        # Speech-to-Text
│   └── audio_service.py      # Gerenciamento de áudio
└── requirements.txt
```

### API Endpoints

- `GET /` - Interface web principal
- `POST /api/documents/upload` - Upload de documentos
- `GET /api/documents/search` - Busca por similaridade
- `DELETE /api/documents/{id}` - Remove documento
- `GET /api/documents/collection/info` - Info da coleção
- `GET /health` - Health check

### WebSocket

- **Endpoint**: `ws://localhost:8765`
- **Protocolo**: Envia áudio binário, recebe JSON com transcrição e resposta

## 🔍 Monitoramento

### Logs

```bash
# Logs da aplicação
docker logs rag_app

# Logs do Qdrant
docker logs qdrant
```

### Qdrant Dashboard

Acesse http://localhost:6333/dashboard para:

- Ver coleções e pontos
- Monitorar performance
- Fazer consultas manuais

## 🚨 Troubleshooting

### Problemas Comuns

1. **Erro de conexão com Qdrant**

   ```bash
   # Verifica se o Qdrant está rodando
   curl http://localhost:6333/health
   ```

2. **Erro no upload de arquivos**

   - Verifique se o arquivo não excede 50MB
   - Confirme que o tipo de arquivo é suportado

3. **Áudio não funciona**
   - Verifique permissões do microfone no navegador
   - Confirme que o WebSocket está conectado

### Reset do Sistema

```bash
# Para todos os serviços
docker-compose -f docker-compose.rag.yml down

# Remove volumes (apaga dados)
docker-compose -f docker-compose.rag.yml down -v

# Reinicia tudo
./start_rag.sh
```

## 📈 Próximos Passos

- [ ] Integração com LLMs (OpenAI, Ollama)
- [ ] Suporte a mais tipos de arquivo
- [ ] Interface de administração avançada
- [ ] Métricas e analytics
- [ ] Autenticação e autorização
