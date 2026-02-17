export interface AudioFeatures {
  volume: number;      // 0.0 to 1.0 (approximated)
  energy: number;      // Raw average energy (0-255)
  isSilent: boolean;   // True if volume is below threshold
  frequencyData: Uint8Array; // Raw frequency data
}

export class AudioAnalysisService {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private silenceThreshold = 0.01;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      // fftSize 256 = 128 bins. Good balance for performance vs detail for animation
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    }
  }

  /**
   * Conecta o analisador a um elemento de áudio HTML.
   * Importante: Isso roteia o áudio através do AudioContext.
   * Você deve garantir que o contexto seja retomado (resume) após interação do usuário.
   */
  public attachToElement(element: HTMLAudioElement): void {
    if (!this.audioContext || !this.analyser) {
        console.warn("AudioContext não inicializado");
        return;
    }

    try {
      // Evita criar múltiplas sources para o mesmo elemento se chamado repetidamente
      // Nota: MediaElementAudioSourceNode só pode ser criado uma vez por elemento.
      // Se reutilizarmos o serviço para múltiplos áudios, o ideal é criar uma source nova apenas se o elemento mudar,
      // mas createMediaElementSource lança erro se já existir.
      // Uma abordagem segura é tentar criar, se falhar, assumir que já existe (mas não temos acesso fácil à source antiga associada ao elemento).
      // Porém, para este caso de uso simples (tocar respostas), vamos assumir que criamos um novo Audio() a cada vez.

      this.source = this.audioContext.createMediaElementSource(element);
      this.source.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination); // Necessário para ouvir o som
    } catch (e) {
      console.warn("Erro ao conectar MediaElementSource (provavelmente já conectado):", e);
    }
  }

  public getAnalysis(): AudioFeatures {
    if (!this.analyser || !this.dataArray) {
      return { volume: 0, energy: 0, isSilent: true, frequencyData: new Uint8Array(0) };
    }

    this.analyser.getByteFrequencyData(this.dataArray as any);

    let sum = 0;
    // Calcular média das amplitudes (energia)
    for (let i = 0; i < this.dataArray.length; i++) {
      sum += this.dataArray[i];
    }

    const energy = sum / this.dataArray.length;
    const volume = energy / 255; // Normalizando grosseiramente para 0-1

    return {
      volume,
      energy,
      isSilent: volume < this.silenceThreshold,
      frequencyData: this.dataArray
    };
  }

  public async resumeContext(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }
}
