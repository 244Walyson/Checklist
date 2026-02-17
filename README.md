# Sistema de Animação Lottie com Áudio WebSocket

Sistema completo que combina animação Lottie interativa com gravação de áudio em tempo real via WebSocket.

## 🎯 Funcionalidades

### 🎬 Frontend (Next.js + React)

- **Animação Lottie em tela cheia** com máquina de estados (0-8)
- **Controle por teclado** (teclas 0-8) para navegação entre estados
- **Botão de áudio central** intuitivo para gravação
- **Interface de debug** completa com controles manuais
- **WebSocket client** para envio de áudio em tempo real

### 🎵 Backend (Python WebSocket)

- **Servidor WebSocket** na porta 8765
- **Recepção de chunks de áudio** em tempo real
- **Salvamento automático** em arquivos WAV
- **Logs detalhados** de cada chunk recebido
- **Reconexão automática** em caso de desconexão

## 🚀 Como Executar

### 1. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

**Acesso:** `http://localhost:3000`

### 2. Backend (Python WebSocket)

```bash
cd backend
python3 start.py
```

**Servidor:** `ws://localhost:8765`

## 🎮 Interfaces Disponíveis

### Tela Cheia (`/`)

- **Animação em tela cheia** com fundo preto
- **Botão de áudio central** (azul = pronto, vermelho = gravando)
- **Controle por teclado:** Teclas 0-8 para mudar estados
- **Status discreto** no canto superior direito
- **Instruções animadas** quando pronto para gravar
- **Ondas sonoras** durante gravação

### Debug (`/debug`)

- **Controles manuais completos**
- **Slider e input numérico** para estados
- **Botões Play/Pause/Stop**
- **Informações técnicas** em tempo real
- **Botão de retorno** para tela cheia

## 🎯 Estados da Máquina

| Estado | Marcador | Frame | Descrição      |
| ------ | -------- | ----- | -------------- |
| 0      | m        | 10    | Estado inicial |
| 1      | a        | 1     | Letra A        |
| 2      | u        | 2     | Letra U        |
| 3      | o        | 3     | Letra O        |
| 4      | e        | 4     | Letra E        |
| 5      | i        | 5     | Letra I        |
| 6      | f        | 6     | Letra F        |
| 7      | l        | 7     | Letra L        |
| 8      | z        | 8     | Letra Z        |

## 🔧 Tecnologias

### Frontend

- **Next.js 16** - Framework React
- **lottie-react** - Reprodução de animações Lottie
- **Tailwind CSS** - Estilização responsiva
- **TypeScript** - Tipagem estática
- **WebSocket API** - Comunicação em tempo real

### Backend

- **Python 3.7+** - Linguagem principal
- **websockets** - Biblioteca WebSocket assíncrona
- **asyncio** - Programação assíncrona
- **base64** - Decodificação de áudio

## 📡 Protocolo WebSocket

### Cliente → Servidor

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

### Servidor → Cliente

**Confirmação:**

```json
{
  "type": "chunk_received",
  "chunk_id": 123,
  "size": 4096,
  "status": "success"
}
```

## 📁 Estrutura do Projeto

```
├── frontend/                    # Aplicação Next.js
│   ├── app/
│   │   ├── components/
│   │   │   ├── LottieFullscreen.tsx    # Tela cheia
│   │   │   ├── LottieController.tsx    # Debug
│   │   │   └── AudioRecorder.tsx       # Gravação de áudio
│   │   ├── debug/
│   │   │   └── page.tsx               # Página de debug
│   │   └── page.tsx                   # Página principal
│   ├── public/
│   │   └── anim.json                  # Animação Lottie
│   └── package.json
├── backend/                     # Servidor WebSocket
│   ├── websocket_server.py            # Servidor principal
│   ├── start.py                       # Script de inicialização
│   ├── requirements.txt               # Dependências Python
│   ├── audio_chunks/                  # Arquivos de áudio (auto-criado)
│   └── README.md
└── README.md                    # Esta documentação
```

## 🎵 Fluxo de Áudio

1. **Usuário clica** no botão central de áudio
2. **Permissão de microfone** é solicitada
3. **WebSocket conecta** ao servidor Python
4. **MediaRecorder inicia** captura de áudio (chunks de 100ms)
5. **Chunks são convertidos** para base64
6. **Enviados via WebSocket** em tempo real
7. **Servidor recebe e salva** como arquivos WAV
8. **Logs mostram** progresso no console

## 🔍 Monitoramento

### Frontend (Console do Navegador)

```
🔌 Conectado ao servidor WebSocket
🎤 Gravação iniciada
✅ Chunk #1 processado (4096 bytes)
✅ Chunk #2 processado (4096 bytes)
⏹️ Gravação parada
```

### Backend (Terminal)

```
🚀 Iniciando servidor WebSocket para áudio...
📡 Servidor rodando em ws://localhost:8765
Cliente conectado. Total de clientes: 1
🎤 Iniciando gravação...
📡 Chunk #1 recebido - 4096 bytes - Salvo em: audio_chunks/chunk_000001_20231227_143022.wav
📡 Chunk #2 recebido - 4096 bytes - Salvo em: audio_chunks/chunk_000002_20231227_143022.wav
⏹️ Parando gravação...
```

## 🛠️ Configuração

### Porta do WebSocket

Para alterar a porta, edite:

- **Backend:** `websocket_server.py` linha com `8765`
- **Frontend:** `AudioRecorder.tsx` linha com `ws://localhost:8765`

### Qualidade do Áudio

No `AudioRecorder.tsx`:

```javascript
audio: {
  sampleRate: 16000,    // Taxa de amostragem
  channelCount: 1,      // Mono/Stereo
  echoCancellation: true,
  noiseSuppression: true
}
```

## 🚨 Troubleshooting

**Erro de conexão WebSocket:**

- Verifique se o backend está rodando
- Confirme a porta 8765 está livre
- Teste com `telnet localhost 8765`

**Erro de microfone:**

- Permita acesso ao microfone no navegador
- Teste em HTTPS (necessário para produção)
- Verifique se outro app não está usando o microfone

**Animação não carrega:**

- Confirme que `anim.json` existe em `/public/`
- Verifique o console para erros de carregamento
- Teste a URL diretamente: `http://localhost:3000/anim.json`

## 📝 Próximos Passos

- [ ] Integração com IA para processamento de áudio
- [ ] Controle da animação baseado no áudio
- [ ] Suporte a múltiplos usuários simultâneos
- [ ] Compressão de áudio antes do envio
- [ ] Interface para reproduzir áudios gravados
