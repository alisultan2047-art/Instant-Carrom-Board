/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class CarromAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  public getMuted() {
    return this.isMuted;
  }

  public playClack(volume: number = 1) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    // Limit volume safety
    const clampedVol = Math.max(0, Math.min(1, volume));
    if (clampedVol < 0.05) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    // High pitch crisp clack of hard wood/acrylic carrom coins
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);

    // Short decay envelope
    gainNode.gain.setValueAtTime(clampedVol * 0.4, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.09);

    // Add a secondary subtle noise pop for realistic physical impact
    const noiseOsc = this.ctx.createOscillator();
    const noiseGain = this.ctx.createGain();
    noiseOsc.type = 'sine';
    noiseOsc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    noiseOsc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.03);

    noiseOsc.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    noiseGain.gain.setValueAtTime(clampedVol * 0.25, this.ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);

    noiseOsc.start();
    noiseOsc.stop(this.ctx.currentTime + 0.04);
  }

  public playThud(volume: number = 1) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const clampedVol = Math.max(0, Math.min(1, volume));
    if (clampedVol < 0.05) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    // Low-frequency cushion thud
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.15);

    gainNode.gain.setValueAtTime(clampedVol * 0.6, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.16);
  }

  public playPocket() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    // Drop down mechanical rattle + sliding net sound
    const now = this.ctx.currentTime;
    
    // Low whoosh / sliding sound
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(300, now);
    osc1.frequency.linearRampToValueAtTime(100, now + 0.2);
    
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc1.start();
    osc1.stop(now + 0.21);

    // Metallic rattle / coin clinking inside pocket
    setTimeout(() => {
      if (this.isMuted || !this.ctx) return;
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc2.frequency.setValueAtTime(600, this.ctx.currentTime + 0.04);
      
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      gain2.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
      
      osc2.start();
      osc2.stop(this.ctx.currentTime + 0.11);
    }, 80);
  }

  public playFoul() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.setValueAtTime(120, now + 0.12);

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.start();
    osc.stop(now + 0.31);
  }

  public playWin() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Play a nice cheerful arpeggio chord
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    notes.forEach((freq, index) => {
      setTimeout(() => {
        if (this.isMuted || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        
        osc.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        
        gainNode.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.41);
      }, index * 100);
    });
  }

  public playTick() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    // Tiny tick sound for slider sliding
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, this.ctx.currentTime);

    gainNode.gain.setValueAtTime(0.02, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.02);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.03);
  }
}

export const carromAudio = new CarromAudioEngine();
