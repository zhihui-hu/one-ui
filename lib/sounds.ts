export type SoundNote = {
  hz: number;
  to?: number;
  glide?: number;
  ms: number;
  gain?: number;
  wave?: OscillatorType;
  cut?: number;
  at?: number;
  atk?: number;
  noise?: "bandpass" | "lowpass";
  q?: number;
  lin?: true;
};

// 30 synthesised web audio presets adapted from bencho (mit); beacon and plop rebuilt from cuelume (mit)
export const SOUNDS = {
  glint: [
    { hz: 2270, to: 2080, ms: 30, gain: 0.04, atk: 1, glide: 10 },
    { hz: 3370, to: 3100, ms: 26, gain: 0.032, atk: 1 },
    { hz: 4200, ms: 18, gain: 0.04, noise: "bandpass", q: 1.2, atk: 1 },
    { hz: 520, to: 420, ms: 30, gain: 0.0096, atk: 1 },
  ],
  clack: [
    { hz: 2600, ms: 5, gain: 0.19, noise: "bandpass", q: 0.5, atk: 0.5 },
    { hz: 75, to: 48, ms: 48, gain: 0.071, at: 2, atk: 2, glide: 12 },
    { hz: 55, ms: 48, gain: 0.026, at: 3, atk: 3 },
    { hz: 2800, ms: 5, gain: 0.19, noise: "bandpass", q: 0.5, at: 106, atk: 0.5 },
    { hz: 75, to: 48, ms: 48, gain: 0.077, at: 108, atk: 2, glide: 12 },
    { hz: 55, ms: 48, gain: 0.03, at: 110, atk: 3 },
  ],
  dial: [
    { hz: 900, to: 1800, glide: 600, ms: 718, gain: 0.076, noise: "bandpass", q: 2, atk: 150, lin: true },
    { hz: 200, to: 500, glide: 600, ms: 744, gain: 0.057, noise: "lowpass", q: 0.7, atk: 150, lin: true },
    { hz: 2600, to: 3600, glide: 600, ms: 737, gain: 0.019, noise: "bandpass", q: 4, atk: 150, lin: true },
  ],
  crinkle: [
    { hz: 3400, ms: 22, gain: 0.05, at: 0, q: 2, noise: "bandpass", atk: 1 },
    { hz: 2600, ms: 18, gain: 0.04, at: 34, q: 2, noise: "bandpass", atk: 1 },
    { hz: 4200, ms: 16, gain: 0.035, at: 61, q: 2, noise: "bandpass", atk: 1 },
    { hz: 3000, ms: 24, gain: 0.045, at: 92, q: 2, noise: "bandpass", atk: 1 },
  ],
  toss: [
    { hz: 1100, to: 520, ms: 170, gain: 0.03, q: 0.8, noise: "bandpass", atk: 40, lin: true },
  ],
  till: [
    { hz: 45, to: 32, ms: 135, gain: 0.05, atk: 70, lin: true },
    { hz: 3200, ms: 110, gain: 0.04, noise: "bandpass", q: 0.6, at: 50, atk: 25, lin: true },
    { hz: 5000, ms: 600, gain: 0.012, noise: "bandpass", q: 2, at: 100, atk: 10 },
    { hz: 5300, ms: 1000, gain: 0.011, at: 95, atk: 4 },
    { hz: 5478, ms: 750, gain: 0.0084, at: 95, atk: 4 },
    { hz: 4160, ms: 1500, gain: 0.0096, at: 115, atk: 4 },
    { hz: 4370, ms: 1400, gain: 0.009, at: 115, atk: 4 },
    { hz: 3735, ms: 1200, gain: 0.0048, at: 300, atk: 40 },
    { hz: 3095, ms: 1200, gain: 0.0042, at: 400, atk: 40 },
  ],
  paid: [
    { hz: 587, ms: 170, gain: 0.05, wave: "sine", cut: 2600, atk: 5 },
    { hz: 880, ms: 460, gain: 0.046, wave: "sine", cut: 2800, atk: 6, at: 95 },
    { hz: 1760, ms: 300, gain: 0.009, wave: "sine", atk: 8, at: 100 },
  ],
  landed: [
    { hz: 330, to: 620, ms: 120, gain: 0.018, wave: "triangle", cut: 1400, atk: 30 },
    { hz: 784, ms: 120, gain: 0.04, wave: "sine", cut: 2600, atk: 4, at: 70 },
    { hz: 1047, ms: 130, gain: 0.04, wave: "sine", cut: 2800, atk: 4, at: 140 },
    { hz: 1319, ms: 520, gain: 0.044, wave: "sine", cut: 3000, atk: 5, at: 210 },
    { hz: 2638, ms: 320, gain: 0.007, wave: "sine", atk: 8, at: 215 },
  ],
  plop: [
    { hz: 480, to: 300, glide: 18, ms: 23, gain: 0.064, atk: 1 },
    { hz: 600, to: 900, glide: 40, ms: 61, gain: 0.015, atk: 12 },
    { hz: 960, to: 600, glide: 18, ms: 18, gain: 0.016, atk: 1 },
  ],
  beacon: [
    { hz: 2500, ms: 5, gain: 0.029, noise: "lowpass", q: -3, atk: 1 },
    { hz: 880, ms: 602, gain: 0.026, atk: 3 },
    { hz: 2428.8, ms: 283, gain: 0.0077, atk: 3 },
    { hz: 4752, ms: 172, gain: 0.0026, atk: 3 },
    { hz: 882, ms: 573, gain: 0.014, atk: 3 },
    { hz: 1318.51, ms: 562, gain: 0.02, atk: 3 },
    { hz: 3639.1, ms: 264, gain: 0.0059, atk: 3 },
  ],
  drift: [
    { hz: 174, to: 155, ms: 250, gain: 0.034, wave: "sine", cut: 640, atk: 28 },
  ],
  hush: [
    { hz: 330, to: 247, ms: 88, gain: 0.03, wave: "sine", cut: 720, atk: 8 },
  ],
  wisp: [
    { hz: 660, to: 720, ms: 38, gain: 0.028, wave: "sine" },
  ],
  sigh: [
    { hz: 262, to: 131, ms: 28, gain: 0.065, wave: "triangle", cut: 1700, atk: 8 },
  ],
  perk: [
    { hz: 330, ms: 360, gain: 0.053, wave: "sine", cut: 560, atk: 90 },
  ],
  purr: [
    { hz: 92, ms: 350, gain: 0.046, wave: "triangle", cut: 1100, atk: 32 },
  ],
  lull: [
    { hz: 234, ms: 214, gain: 0.054, wave: "sine", cut: 820, atk: 8 },
  ],
  whisk: [
    { hz: 124, to: 65, ms: 130, gain: 0.067, wave: "sine", cut: 560, atk: 50 },
  ],
  buzz: [
    { hz: 344, to: 239, ms: 24, gain: 0.048, wave: "triangle", cut: 1100, atk: 7 },
  ],
  bump: [
    { hz: 208, to: 165, ms: 120, gain: 0.03, wave: "sine", cut: 520, atk: 10 },
  ],
  float: [
    { hz: 262, ms: 322, gain: 0.052, wave: "sine", cut: 820, atk: 16 },
  ],
  glide: [
    { hz: 397, to: 276, ms: 205, gain: 0.065, wave: "sine", cut: 820, atk: 90 },
  ],
  step: [
    { hz: 227, to: 114, ms: 311, gain: 0.051, wave: "sine", cut: 820, atk: 90 },
  ],
  wander: [
    { hz: 315, ms: 326, gain: 0.061, wave: "sine", cut: 820, atk: 7 },
  ],
  tick: [
    { hz: 196, to: 130, ms: 150, gain: 0.07, wave: "sine", cut: 900 },
  ],
  latch: [
    { hz: 256, ms: 90, gain: 0.058, wave: "square", cut: 2400, atk: 10 },
  ],
  hail: [
    { hz: 392, ms: 360, gain: 0.051, wave: "sine", cut: 560, atk: 90 },
  ],
  drape: [
    { hz: 220, ms: 215, gain: 0.059, wave: "sine", cut: 560, atk: 8 },
  ],
  boot: [
    { hz: 291, ms: 360, gain: 0.043, wave: "sine", cut: 560, atk: 90 },
  ],
  drone: [
    { hz: 115, ms: 294, gain: 0.068, wave: "sine", cut: 560, atk: 72 },
  ],
} satisfies Record<string, SoundNote[]>;

export type SoundName = keyof typeof SOUNDS;
export const SOUND_NAMES = Object.keys(SOUNDS) as SoundName[];

export type PlaySoundOptions = {
  volume?: number;
  pitch?: number;
};

let audioContext: AudioContext | null = null;
const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

function getNoiseBuffer(context: BaseAudioContext) {
  let buffer = noiseBuffers.get(context);
  if (!buffer) {
    buffer = context.createBuffer(
      1,
      Math.floor(context.sampleRate * 2),
      context.sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffers.set(context, buffer);
  }
  return buffer;
}

export function scheduleSound(
  context: BaseAudioContext,
  notes: readonly SoundNote[],
  when: number,
  volume = 1,
  pitch = 1,
) {
  for (const note of notes) {
    const start = when + (note.at ?? 0) / 1000;
    const end = start + note.ms / 1000;
    const glideEnd = note.glide ? start + note.glide / 1000 : end;

    let source: AudioScheduledSourceNode;
    let head: AudioNode;

    if (note.noise) {
      const bufferSource = context.createBufferSource();
      bufferSource.buffer = getNoiseBuffer(context);
      bufferSource.loop = true;
      const filter = context.createBiquadFilter();
      filter.type = note.noise;
      filter.frequency.setValueAtTime(note.hz * pitch, start);
      if (note.to) {
        filter.frequency.exponentialRampToValueAtTime(note.to * pitch, glideEnd);
      }
      if (note.q !== undefined) filter.Q.value = note.q;
      bufferSource.connect(filter);
      source = bufferSource;
      head = filter;
    } else {
      const osc = context.createOscillator();
      osc.type = note.wave ?? "sine";
      osc.frequency.setValueAtTime(note.hz * pitch, start);
      if (note.to) {
        osc.frequency.exponentialRampToValueAtTime(note.to * pitch, glideEnd);
      }
      source = osc;
      head = osc;
    }

    // ramp up from near zero to avoid an audible click at note onset
    const gain = context.createGain();
    const attack = Math.min((note.atk ?? 4) / 1000, (note.ms / 1000) * 0.6);
    const peak = Math.max(0.0002, (note.gain ?? 0.05) * volume);
    gain.gain.setValueAtTime(0.0001, start);
    if (note.lin) gain.gain.linearRampToValueAtTime(peak, start + attack);
    else gain.gain.exponentialRampToValueAtTime(peak, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    let tail: AudioNode = head;
    if (note.cut) {
      const lowpass = context.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = note.cut;
      head.connect(lowpass);
      tail = lowpass;
    }

    tail.connect(gain).connect(context.destination);

    if (note.noise) {
      (source as AudioBufferSourceNode).start(start, Math.random() * 1.5);
    } else {
      source.start(start);
    }
    source.stop(end + 0.02);
  }
}

export function playSound(name: SoundName, options: PlaySoundOptions = {}) {
  if (typeof window === "undefined") return;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return;
  try {
    audioContext ??= new Ctor();
    if (audioContext.state === "suspended") void audioContext.resume();
    scheduleSound(
      audioContext,
      SOUNDS[name],
      audioContext.currentTime + 0.005,
      options.volume ?? 1,
      options.pitch ?? 1,
    );
  } catch {
    // audio playback is optional and may be blocked before a user gesture
  }
}
