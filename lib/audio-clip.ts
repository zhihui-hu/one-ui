export type AudioClip = {
  channels: Float32Array[];
  rate: number;
};

export function studyClip(seconds: number): AudioClip {
  const rate = 22050;
  const data = new Float32Array(rate * seconds);
  const notes = [261.63, 329.63, 392, 523.25, 493.88, 392, 329.63, 293.66];
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    const beat = Math.floor(t * 2);
    const age = t - beat * 0.5;
    const index = (beat + Math.floor(t / 4) * 3) % notes.length;
    const phase = 2 * Math.PI * notes[index] * age;
    const envelope = Math.min(1, age * 100, (0.5 - age) * 60) * Math.exp(-age * 5);
    data[i] = envelope * (0.15 * Math.sin(phase) + 0.05 * Math.sin(phase * 1.5));
  }
  return { channels: [data], rate };
}

export function peaksOf(clip: AudioClip, bars: number) {
  const data = clip.channels[0];
  const samples = data.length / bars;
  return Array.from({ length: bars }, (_, index) => {
    let peak = 0;
    const end = Math.floor((index + 1) * samples);
    for (let frame = Math.floor(index * samples); frame < end; frame++) {
      peak = Math.max(peak, Math.abs(data[frame]));
    }
    return Math.max(0.06, Math.min(1, Math.sqrt(peak) * 1.8));
  });
}

export function waveFile({ channels, rate }: AudioClip, from = 0, to = channels[0].length / rate) {
  const start = Math.max(0, Math.round(from * rate));
  const end = Math.min(channels[0].length, Math.round(to * rate));
  const width = channels.length * 2;
  const length = Math.max(0, end - start) * width;
  const view = new DataView(new ArrayBuffer(44 + length));
  const text = (at: number, value: string) => {
    for (let n = 0; n < value.length; n++) view.setUint8(at + n, value.charCodeAt(n));
  };
  text(0, "RIFF");
  view.setUint32(4, length + 36, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels.length, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * width, true);
  view.setUint16(32, width, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, length, true);
  let offset = 44;
  for (let frame = start; frame < end; frame++) {
    for (const channel of channels) {
      const sample = Math.max(-1, Math.min(1, channel[frame]));
      view.setInt16(offset, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
      offset += 2;
    }
  }
  return new Blob([view.buffer], { type: "audio/wav" });
}

export function timestamp(time: number) {
  const whole = Math.floor(time);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
