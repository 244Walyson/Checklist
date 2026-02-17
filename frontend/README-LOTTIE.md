# Controle de Animação Lottie com Máquina de Estados

Este projeto implementa um controle interativo para animações Lottie com suporte a máquina de estados em duas interfaces diferentes.

## 🎮 Interfaces Disponíveis

### Tela Cheia (Página Principal - `/`)

- **Animação em tela cheia**: Ocupa toda a viewport para experiência imersiva
- **Controle por teclado**: Pressione as teclas 0-8 para navegar entre estados
- **Indicador discreto**: Mostra o estado atual no canto superior esquerdo
- **Fundo preto**: Para melhor visualização da animação
- **Link para debug**: Acesso rápido aos controles manuais

### Debug (Página Debug - `/debug`)

- **Controles manuais completos**: Slider, input numérico e botões
- **Informações detalhadas**: Estado atual, marcador e frame
- **Controles de reprodução**: Play, Pause, Stop
- **Debug info**: Informações técnicas da animação
- **Botão de retorno**: Volta para a tela cheia

## 🎯 Estados da Máquina (0-8)

A animação possui 9 estados diferentes, cada um correspondendo a um marcador específico:

- **Estado 0 (m)**: Frame 10 - Estado inicial
- **Estado 1 (a)**: Frame 1 - Letra A
- **Estado 2 (u)**: Frame 2 - Letra U
- **Estado 3 (o)**: Frame 3 - Letra O
- **Estado 4 (e)**: Frame 4 - Letra E
- **Estado 5 (i)**: Frame 5 - Letra I
- **Estado 6 (f)**: Frame 6 - Letra F
- **Estado 7 (l)**: Frame 7 - Letra L
- **Estado 8 (z)**: Frame 8 - Letra Z

## 🚀 Como Usar

### Tela Cheia

1. Acesse `http://localhost:3000`
2. Use as teclas **0-8** para navegar entre estados
3. Clique em "Ir para Debug" para acessar controles manuais

### Debug

1. Acesse `http://localhost:3000/debug` ou clique no link da tela cheia
2. **Navegação por Estados**: Use o slider ou input numérico
3. **Reprodução**: Use os botões Play/Pause/Stop
4. **Acesso Rápido**: Clique nos botões numerados
5. **Voltar**: Use o botão "← Voltar para Tela Cheia"

## 🛠️ Tecnologias Utilizadas

- **Next.js 16**: Framework React com App Router
- **lottie-react**: Biblioteca para reprodução de animações Lottie
- **Tailwind CSS**: Estilização responsiva
- **TypeScript**: Tipagem estática e melhor DX

## 📁 Estrutura do Projeto

```
frontend/
├── app/
│   ├── components/
│   │   ├── LottieFullscreen.tsx    # Componente tela cheia
│   │   └── LottieController.tsx    # Componente debug
│   ├── debug/
│   │   └── page.tsx               # Página de debug
│   └── page.tsx                   # Página principal
├── public/
│   └── anim.json                  # Arquivo da animação Lottie
└── README-LOTTIE.md              # Esta documentação
```

## 🎮 Controles

### Teclado (Tela Cheia)

- **0-8**: Navegar diretamente para o estado correspondente

### Mouse/Touch (Debug)

- **Slider**: Arrastar para navegar entre estados
- **Input**: Digitar número do estado (0-8)
- **Botões**: Clicar para ir diretamente ao estado
- **Play/Pause/Stop**: Controlar reprodução da animação

## 🔧 Executar o Projeto

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev
```

A aplicação estará disponível em:

- **Tela Cheia**: `http://localhost:3000`
- **Debug**: `http://localhost:3000/debug`
