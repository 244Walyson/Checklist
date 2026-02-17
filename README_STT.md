# Sistema de Transcrição em Tempo Real

Sistema simplificado para transcrição de áudio em tempo real usando Faster-Whisper.

## 🚀 Como usar

### 1. Instalar dependências do backend

```bash
cd backend
pip install -r requirements.txt
```

### 2. Iniciar o servidor

```bash
python start_server.py
```

### 3. Iniciar o frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Acessar a aplicação

Abra http://localhost:3000 no navegador e permita acesso ao microfone.

## ✨ Funcionalidades

- **Transcrição em tempo real**: O áudio é processado continuamente
- **Interface simples**: Botão para iniciar/parar gravação
- **Exibição de transcrições**: Texto aparece na tela conforme é transcrito
- **Arquivos salvos**: Conversas são salvas em `backend/conversations/`

## 🔧 Configurações

- **Modelo STT**: Faster-Whisper "base" (rápido e eficiente)
- **Idioma**: Português brasileiro
- **Taxa de processamento**: A cada 2 segundos
- **Formato de áudio**: PCM 16-bit mono

## 🐛 Solução de problemas

### Erro de microfone

- Verifique se o navegador tem permissão para acessar o microfone
- Teste em Chrome/Edge (melhor compatibilidade)

### Servidor não conecta

- Verifique se a porta 8765 está livre
- Certifique-se que o backend está rodando

### Transcrição não aparece

- Fale mais alto e claro
- Aguarde alguns segundos para o processamento
- Verifique os logs do servidor

## 📁 Estrutura

```
├── backend/
│   ├── services/
│   │   ├── stt_service.py      # Serviço de transcrição
│   │   └── audio_service.py    # Gerenciamento de áudio
│   ├── controllers/
│   │   └── audio_controller.py # Controlador WebSocket
│   ├── conversations/          # Arquivos de áudio salvos
│   └── app.py                  # Servidor principal
├── frontend/
│   └── app/components/
│       └── AudioRecorder.tsx   # Interface de gravação
└── start_server.py             # Script de inicialização
```
