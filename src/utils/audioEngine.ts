export function downsampleTo16k(
  input: Float32Array,
  inputSampleRate: number,
): Float32Array {
  if (inputSampleRate === 16000) {
    return input;
  }
  const ratio = inputSampleRate / 16000;
  const outputLength = Math.floor(input.length / ratio);
  const output = new Float32Array(outputLength);
  for (let i = 0; i < outputLength; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const nextIdx = Math.min(idx + 1, input.length - 1);
    output[i] = input[idx] * (1 - frac) + input[nextIdx] * frac;
  }
  return output;
}

export function float32ToInt16Base64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function decodeRawPcm24kToBuffer(
  ctx: AudioContext,
  base64Pcm: string,
): AudioBuffer {
  const bytes = base64ToUint8Array(base64Pcm);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const dataView = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const buffer = ctx.createBuffer(1, sampleCount, 24000);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    channel[i] = dataView.getInt16(i * 2, true) / 32768;
  }
  return buffer;
}

export class PcmStreamPlayer {
  private ctx: AudioContext;
  private analyser: AnalyserNode;
  private nextStartTime = 0;
  private activeSources = new Set<AudioBufferSourceNode>();
  private onPlaybackChange?: (isPlaying: boolean) => void;

  constructor(onPlaybackChange?: (isPlaying: boolean) => void) {
    // Default device rate (most robust on iOS); 24 kHz buffers are resampled by the browser.
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctor();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.8;
    this.analyser.connect(this.ctx.destination);
    this.onPlaybackChange = onPlaybackChange;
  }

  /** Call synchronously inside the click handler so mobile browsers allow audio. */
  unlock(): Promise<void> {
    // Play one silent frame: required by some iOS versions to really unlock output.
    const silent = this.ctx.createBuffer(1, 1, 24000);
    const src = this.ctx.createBufferSource();
    src.buffer = silent;
    src.connect(this.ctx.destination);
    src.start();
    return this.resume();
  }

  getAnalyser(): AnalyserNode {
    return this.analyser;
  }

  async resume(): Promise<void> {
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
  }

  enqueuePcmChunk(base64Pcm: string): void {
    const audioBuffer = decodeRawPcm24kToBuffer(this.ctx, base64Pcm);
    if (audioBuffer.length === 0) return;

    const source = this.ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.analyser);

    const now = this.ctx.currentTime;
    const startAt = Math.max(now + 0.02, this.nextStartTime);
    this.nextStartTime = startAt + audioBuffer.duration;

    this.activeSources.add(source);
    this.onPlaybackChange?.(true);

    source.onended = () => {
      this.activeSources.delete(source);
      if (this.activeSources.size === 0) {
        this.onPlaybackChange?.(false);
      }
    };

    source.start(startAt);
  }

  clear(): void {
    for (const source of this.activeSources) {
      try {
        source.stop();
        source.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeSources.clear();
    this.nextStartTime = this.ctx.currentTime;
    this.onPlaybackChange?.(false);
  }

  async destroy(): Promise<void> {
    this.clear();
    try {
      await this.ctx.close();
    } catch {
      // Ignore close errors
    }
  }
}
