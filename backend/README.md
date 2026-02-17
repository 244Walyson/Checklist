# Backend WebSocket para Áudio

Servidor WebSocket simples em Python que recebe chunks de áudio em tempo real do frontend e os salva em arquivos.

## 🚀 Funcionalidades

- **WebSocket Server**: Recebe conexões na porta 8765
- **Processamento de Áudio**: Recebe chunks em base64 e salva como arquivos WAV
- **Logs em Tempo Real**: Mostra no console cada chunk recebido
- **Armazenamento**: Salva chunks na pasta `audio_chunks/`
- **Controle de Sessão**: Gerencia início/fim de gravação

## 📦 Instalação

### Opção 1: Script Automático

```bash
cd backend
./run_server.sh
```

### Opção 2: Manual

```bash
cd backend

# Criar ambiente virtual
python3 -m venv venv
source venv/bin/activate

# Instalar dependências
pip install -r requirements.txt

# Executar servidor
python3 websocket_server.py
```

## 🎵 Como Usar

1. **Inicie o servidor**:

   ```bash
   ./run_server.sh
   ```

2. **Servidor rodando em**: `ws://localhost:8765`

3. **No frontend**: Clique em "Conectar" e depois "Gravar"

4. **Arquivos salvos em**: `./audio_chunks/`

## 📡 Protocolo WebSocket

### Mensagens do Cliente para Servidor

**Iniciar Gravação:**

```json
{
  "type": "start_recording",
  "timestamp": 1234567890
}
```

**Chunk de Áudio:**

```json
{
  "type": "audio_chunk",
  "audio": "base64_encoded_audio_data",
  "timestamp": 1234567890
}
```

**Parar Gravação:**

```json
{
  "type": "stop_recording",
  "timestamp": 1234567890
}
```

### Mensagens do Servidor para Cliente

**Confirmação de Chunk:**

```json
{
  "type": "chunk_received",
  "chunk_id": 123,
  "size": 4096,
  "status": "success"
}
```

**Erro:**

```json
{
  "type": "error",
  "message": "Descrição do erro"
}
```

## 📁 Estrutura de Arquivos

```
backend/
├── websocket_server.py    # Servidor principal
├── requirements.txt       # Dependências Python
├── run_server.sh         # Script de execução
├── audio_chunks/         # Pasta para arquivos de áudio (criada automaticamente)
└── README.md            # Esta documentação
```

## 🔧 Configuração

### Porta do Servidor

Para alterar a porta, edite `websocket_server.py`:

```python
start_server = websockets.serve(
    server.handle_client,
    "localhost",
    8765,  # <- Altere aqui
    # ...
)
```

### Formato dos Arquivos

Os chunks são salvos como:

- **Nome**: `chunk_XXXXXX_YYYYMMDD_HHMMSS.wav`
- **Formato**: WAV (conforme enviado pelo frontend)
- **Localização**: `./audio_chunks/`

## 📊 Logs

O servidor mostra logs detalhados:

```
🚀 Iniciando servidor WebSocket para áudio...
📡 Servidor rodando em ws://localhost:8765
Cliente conectado. Total de clientes: 1
🎤 Iniciando gravação...
📡 Chunk #1 recebido - 4096 bytes - Salvo em: audio_chunks/chunk_000001_20231227_143022.wav
📡 Chunk #2 recebido - 4096 bytes - Salvo em: audio_chunks/chunk_000002_20231227_143022.wav
⏹️ Parando gravação...
```

## 🛠️ Dependências

- **Python 3.7+**
- **websockets**: Biblioteca WebSocket assíncrona
- **asyncio**: Programação assíncrona (built-in)
- **base64**: Decodificação de áudio (built-in)

## 🔍 Troubleshooting

**Erro de porta ocupada:**

```bash
# Verificar se a porta está em uso
lsof -i :8765

# Matar processo se necessário
kill -9 <PID>
```

**Permissões do script:**

```bash
chmod +x run_server.sh
```

**Erro de dependências:**

```bash
pip install --upgrade pip
pip install -r requirements.txt
```
