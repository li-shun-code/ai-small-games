/**
 * 零外部体积的 Web Audio API 古风音效引擎（五声音阶合成，不含人物语音）
 */
class XianxiaSfxEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private bgmPlaying = false;
  private bgmTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    if (!val) this.stopBgm();
  }

  public isBgmPlaying(): boolean {
    return this.bgmPlaying;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideTo?: number,
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** 清脆玉石点击音 */
  public click() {
    this.playTone(659.25, 0.09, 'triangle', 0.055, 0, 587.33);
  }

  /** 书卷翻页/剧情推进音 */
  public pageTurn() {
    this.playTone(392, 0.14, 'sine', 0.04, 0, 523.25);
    this.playTone(587.33, 0.16, 'triangle', 0.035, 0.06);
  }

  /** 传音玉简双音提示 */
  public jadeMessage() {
    this.playTone(783.99, 0.18, 'sine', 0.06, 0);
    this.playTone(1046.5, 0.28, 'sine', 0.055, 0.09);
  }

  /** 获赠物品 / 好感提升五声琶音 */
  public chimeReward() {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.24, 'triangle', 0.06, i * 0.06));
  }

  /** 境界突破 / 渡劫成功古钟仙韵 */
  public breakthrough() {
    this.playTone(196, 1.1, 'sine', 0.11, 0);
    this.playTone(293.66, 0.9, 'triangle', 0.08, 0.05);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
      this.playTone(n, 0.5, 'sine', 0.06, 0.12 + i * 0.08);
    });
  }

  /** 战斗：剑气普攻 */
  public swordSlash() {
    this.playTone(880, 0.12, 'sawtooth', 0.05, 0, 220);
    this.playTone(440, 0.1, 'triangle', 0.06, 0.03, 140);
  }

  /** 战斗：星火奥义大招 */
  public ultimateSkill() {
    this.playTone(220, 0.45, 'sawtooth', 0.07, 0, 660);
    this.playTone(523.25, 0.35, 'triangle', 0.08, 0.1, 1046.5);
    this.playTone(146.83, 0.5, 'sine', 0.1, 0.18, 98);
  }

  /** 战斗：治疗 / 护盾 / 拉条 */
  public healBuff() {
    this.playTone(523.25, 0.22, 'sine', 0.06, 0);
    this.playTone(659.25, 0.25, 'sine', 0.06, 0.07);
    this.playTone(783.99, 0.32, 'sine', 0.06, 0.14);
  }

  /** 战斗：烈焰/妖火爆裂 */
  public flameBurst() {
    this.playTone(180, 0.28, 'sawtooth', 0.065, 0, 520);
    this.playTone(340, 0.24, 'triangle', 0.06, 0.06, 120);
    this.playTone(110, 0.32, 'sine', 0.08, 0.1, 65);
  }

  /** 战斗：太古真龙吟啸与雷霆震荡 */
  public dragonRoar() {
    this.playTone(130.81, 0.72, 'sawtooth', 0.085, 0, 73.42);
    this.playTone(196, 0.55, 'triangle', 0.075, 0.05, 98);
    this.playTone(587.33, 0.38, 'sine', 0.055, 0.14, 293.66);
  }

  /** 战斗：破防 / 推条 / 妖术诅咒 */
  public debuffHex() {
    this.playTone(466.16, 0.18, 'triangle', 0.06, 0, 311.13);
    this.playTone(369.99, 0.24, 'sawtooth', 0.045, 0.08, 207.65);
  }

  /** 战斗：受击闷响 */
  public hitImpact() {
    this.playTone(150, 0.16, 'square', 0.06, 0, 55);
  }

  /** 战斗胜利 */
  public victory() {
    const seq = [523.25, 659.25, 783.99, 1046.5];
    seq.forEach((f, idx) => this.playTone(f, 0.36, 'triangle', 0.08, idx * 0.1));
  }

  /** 战斗失败 / 负面事件 */
  public defeat() {
    const seq = [392, 349.23, 293.66, 220];
    seq.forEach((f, idx) => this.playTone(f, 0.32, 'sine', 0.07, idx * 0.12));
  }

  /** 柔和古风五声氛围循环 BGM（程序化拨弦，零 MP3 体积） */
  public toggleBgm(): boolean {
    if (this.bgmPlaying) {
      this.stopBgm();
      return false;
    }
    if (!this.enabled) this.enabled = true;
    this.ensureContext();
    this.bgmPlaying = true;
    // D 宫调五声音阶：D4, E4, F#4, A4, B4, D5, E5
    const scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25];
    let step = 0;
    const pattern = [0, 3, 4, 5, 3, 2, 1, 3, 5, 6, 4, 3, 2, 0, 1, 3];
    const playStep = () => {
      if (!this.bgmPlaying || !this.enabled) return;
      const note = scale[pattern[step % pattern.length]];
      this.playTone(note, 1.35, 'sine', 0.024, 0);
      if (step % 4 === 0) {
        this.playTone(scale[0] / 2, 2.2, 'triangle', 0.018, 0.02);
      }
      step++;
    };
    playStep();
    this.bgmTimer = window.setInterval(playStep, 1150);
    return true;
  }

  public stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sfx = new XianxiaSfxEngine();
