export type LipSyncState = 'idle' | 'soft' | 'normal' | 'emphasis';

export class LipSyncDriver {
  private state: LipSyncState = 'idle';
  private lastChange = performance.now();
  private smoothVol = 0;

  /**
   * Processa o volume bruto e retorna o estado de animação sugerido.
   * @param volRaw Volume bruto (amplitude) entre 0.0 e 1.0 (aprox)
   */
  public update(volRaw: number): LipSyncState {
    const now = performance.now();

    // 1) Smooth: Filtro passa-baixa para evitar picos erráticos
    // smoothVol = 0.15 * volRaw + 0.85 * smoothVol;
    this.smoothVol = 0.15 * volRaw + 0.85 * this.smoothVol;

    // 2) Decisão com histerese
    let next: LipSyncState = this.state;

    if (this.state === 'idle') {
      // Sai do idle se tiver volume mínimo
      if (this.smoothVol > 0.025) next = 'soft';
    } else if (this.state === 'soft') {
      // Sobe para normal ou volta para idle
      if (this.smoothVol > 0.07) next = 'normal';
      else if (this.smoothVol < 0.015) next = 'idle';
    } else if (this.state === 'normal') {
       // Sobe para emphasis ou desce para soft
      if (this.smoothVol > 0.16) next = 'emphasis';
      else if (this.smoothVol < 0.05) next = 'soft';
    } else if (this.state === 'emphasis') {
       // Só desce se cair bastante
      if (this.smoothVol < 0.12) next = 'normal';
    }

    // 3) Hold time: impede mudanças frenéticas de estado
    if (next !== this.state && now - this.lastChange > 150) {
        // Usei 150ms para ser um pouco mais reativo que 200ms, mas seguro
        // Ajuste conforme necessário
      this.state = next;
      this.lastChange = now;
    }

    return this.state;
  }
}
