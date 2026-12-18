// The instruments of Beats, in the order of their rows.
export const INSTRUMENTS = ["Kick", "Snare", "Hat", "Bass", "Bell"];
export const STEPS = 8;

const pattern = (row: string) => Array.from(row).map((step) => step === "x");
// What Beats plays when you first open it.
export const TUNE = [
  "x...x...",
  "..x...x.",
  "x.xxx.xx",
  "x..x.x..",
  "..x..x.x",
].map(pattern);
export const SILENCE = INSTRUMENTS.map(() => pattern(".".repeat(STEPS)));

// The keys that play along, one note each.
export const NOTE_KEYS = "asdfghjkl;";
const SCALE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];

// What the bass and the bell play at each step, in hertz.
const BASS = [55, 55, 82.4, 65.4, 73.4, 73.4, 82.4, 49];
const BELL = [440, 523.3, 659.3, 784, 880, 784, 659.3, 587.3];

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

/** Everything you hear on the laptop. There are no recordings: it is all made up. */
class Sound {
  private context?: AudioContext;
  private out?: GainNode;
  private noise?: AudioBuffer;

  // How loud it is, from 0 to 1.
  constructor(private volume: () => number) {}

  // A browser only lets a page make sound once you press something.
  ready(): boolean {
    if (!this.context) {
      const Context =
        window.AudioContext || (window as AudioWindow).webkitAudioContext;
      if (!Context) return false;
      const context = new Context();
      this.context = context;
      this.out = context.createGain();
      this.out.connect(context.destination);
      const { sampleRate } = context;
      this.noise = context.createBuffer(1, sampleRate, sampleRate);
      const samples = this.noise.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (this.context.state === "suspended") this.context.resume();
    if (this.out) this.out.gain.value = this.volume() ** 2;
    return true;
  }

  get now() {
    return this.context?.currentTime || 0;
  }

  // One step of one instrument.
  hit(row: number, step: number, at = this.now) {
    if (!this.ready()) return;
    const time = at || this.now;
    switch (INSTRUMENTS[row]) {
      case "Kick":
        return this.tone("sine", 150, time, 0.26, 0.9, 44);
      case "Snare":
        this.hiss(time, 0.16, 0.4, 1400);
        return this.tone("triangle", 190, time, 0.1, 0.35, 120);
      case "Hat":
        return this.hiss(time, 0.05, 0.25, 7000);
      case "Bass":
        return this.tone("triangle", BASS[step], time, 0.3, 0.75);
      default:
        this.tone("sine", BELL[step], time, 0.5, 0.28);
        this.tone("sine", BELL[step] * 2, time, 0.25, 0.1);
    }
  }

  // One note of the scale.
  note(index: number) {
    if (!this.ready()) return;
    const pitch = 261.63 * 2 ** (SCALE[index] / 12);
    this.tone("triangle", pitch, this.now, 0.7, 0.4);
    this.tone("sine", pitch * 2, this.now, 0.35, 0.12);
  }

  // A key going down.
  click() {
    if (this.ready()) this.hiss(this.now, 0.018, 0.3, 2600);
  }

  // A notification. One that wants you rings three times.
  chime(loud: boolean) {
    if (!this.ready()) return;
    const at = this.now;
    (loud ? [0, 0.16, 0.55, 0.71, 1.1, 1.26] : [0, 0.16]).forEach((after, i) =>
      this.tone("sine", i % 2 ? 1318.5 : 987.8, at + after, 0.45, 0.2)
    );
  }

  // The Camera taking a photo.
  shutter() {
    if (this.ready()) this.hiss(this.now, 0.09, 0.5, 2400);
  }

  close() {
    this.context?.close();
    this.context = undefined;
  }

  private tone(
    type: OscillatorType,
    pitch: number,
    at: number,
    length: number,
    loudness: number,
    to?: number
  ) {
    if (!this.context || !this.out) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(pitch, at);
    if (to) oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(loudness, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    oscillator.connect(gain).connect(this.out);
    oscillator.start(at);
    oscillator.stop(at + length + 0.02);
  }

  // Noise without its low end.
  private hiss(at: number, length: number, loudness: number, above: number) {
    if (!this.context || !this.out || !this.noise) return;
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    source.buffer = this.noise;
    filter.type = "highpass";
    filter.frequency.value = above;
    gain.gain.setValueAtTime(loudness, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    source.connect(filter).connect(gain).connect(this.out);
    source.start(at, Math.random() * 0.5, length + 0.02);
  }
}

export default Sound;
