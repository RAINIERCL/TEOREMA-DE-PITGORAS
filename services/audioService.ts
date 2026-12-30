
class AudioService {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private osc(freq: number, type: OscillatorType, start: number, duration: number, volume: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start(start);
    osc.stop(start + duration);
  }

  playSuccess() {
    this.init();
    const now = this.ctx!.currentTime;
    this.osc(523.25, 'sine', now, 0.2, 0.1); // C5
    this.osc(659.25, 'sine', now + 0.1, 0.2, 0.1); // E5
  }

  playError() {
    this.init();
    const now = this.ctx!.currentTime;
    this.osc(110, 'square', now, 0.3, 0.05); // A2
  }

  playFanfare() {
    this.init();
    const now = this.ctx!.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25]; // C4, E4, G4, C5, E5
    notes.forEach((note, i) => {
      this.osc(note, 'triangle', now + i * 0.12, 0.6, 0.08);
    });
  }

  playClick() {
    this.init();
    const now = this.ctx!.currentTime;
    this.osc(1200, 'sine', now, 0.05, 0.02);
  }

  playUniform() {
    this.init();
    const now = this.ctx!.currentTime;
    this.osc(220, 'sine', now, 0.1, 0.1);
    this.osc(440, 'sine', now + 0.05, 0.1, 0.08);
    this.osc(880, 'sine', now + 0.1, 0.3, 0.05);
  }
}

export const audioService = new AudioService();
