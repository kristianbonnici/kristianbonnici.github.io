/**
 * Page sounds: small, quiet, synthesized in the browser (no audio files). On by
 * default; the switch in the header turns them off, and that choice is kept.
 * Browsers allow sound only after the visitor's first click, tap or key press,
 * so nothing plays (or queues up) before that.
 *
 * Elements name their sound in markup and one listener plays it:
 *   data-sound-hover="pop:1"   on pointer hover, or keyboard focus
 *   data-sound-click="press"   on click
 * The value is a sound's name, optionally followed by ":" and an argument.
 * Scripts with sounds tied to their own timing call `play()` directly.
 *
 * The sounds borrow from the page's pencil-and-paper look: pencil strokes for
 * the doodles, soft taps and pops for buttons, and plucked notes from one
 * pentatonic scale, so anything played together stays in tune.
 */

const KEY = 'sound';
const root = document.documentElement;

let ctx: AudioContext | undefined;
let out: GainNode;
let noiseBuf: AudioBuffer;

export const soundOn = () => root.dataset.sound === 'on';

/** Sounds are on and the browser will play them: the visitor has clicked, tapped or typed. */
const audible = () => soundOn() && (navigator.userActivation?.hasBeenActive ?? true);

/** The audio graph, made on first use: everything goes through one gain and a gentle limiter. */
function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.8;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -18;
    limit.ratio.value = 6;
    out.connect(limit).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** C major pentatonic, two octaves from C5. */
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
const note = (i: number) => SCALE[Math.max(0, Math.min(SCALE.length - 1, Math.round(i)))];

type Tone = { freq: number; to?: number; type?: OscillatorType; at?: number; dur?: number; gain?: number; attack?: number };
function tone({ freq, to, type = 'sine', at = 0, dur = 0.12, gain = 0.06, attack = 0.004 }: Tone) {
  const a = audio();
  const t = a.currentTime + at;
  const osc = a.createOscillator();
  const env = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain, t + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

type Noise = { at?: number; dur?: number; gain?: number; freq?: number; to?: number; q?: number; attack?: number };
function noise({ at = 0, dur = 0.04, gain = 0.05, freq = 3000, to, q = 1.2, attack = 0.002 }: Noise) {
  const a = audio();
  const t = a.currentTime + at;
  const src = a.createBufferSource();
  src.buffer = noiseBuf;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const band = a.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = q;
  band.frequency.setValueAtTime(freq, t);
  if (to) band.frequency.exponentialRampToValueAtTime(to, t + dur);
  const env = a.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain, t + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(band).connect(env).connect(out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}

/** A pencil line: a few quick strokes of soft, papery noise. */
function pencil(dur: number, at = 0, strokes = Math.max(2, Math.round(dur / 0.09))) {
  for (let i = 0; i < strokes; i++) {
    const len = (dur / strokes) * (0.7 + Math.random() * 0.5);
    noise({ at: at + (i * dur) / strokes, dur: len, gain: 0.035, freq: 2200 + Math.random() * 1600, q: 0.9, attack: len * 0.35 });
  }
}

/** A plucked note: a quick, soft triangle tone with a faint octave above. */
function pluck(freq: number, at = 0, gain = 0.035, dur = 0.22) {
  tone({ freq, type: 'triangle', at, dur, gain });
  tone({ freq: freq * 2, at, dur: dur * 0.6, gain: gain * 0.3 });
}

const sounds: Record<string, (arg?: string) => void> = {
  /** A light tap, for links and small controls. */
  tick: () => noise({ dur: 0.025, gain: 0.05, freq: 3800, q: 2.5 }),
  /** A key press, for clicks. */
  press: () => {
    noise({ dur: 0.03, gain: 0.06, freq: 2600, q: 2 });
    tone({ freq: 180, to: 120, dur: 0.05, gain: 0.05 });
  },
  /** A soft bubble pop, a little higher for each hero button. */
  pop: (i = '0') => tone({ freq: 480 + Number(i) * 110, to: 260 + Number(i) * 60, dur: 0.09, gain: 0.07 }),
  /** A section title redrawing its doodle and underline. */
  pencil: () => pencil(0.38),
  /** The pencil loop drawn around a phrase. */
  loop: () => pencil(0.66, 0, 6),
  /** Letters hopping one after another, rising, then the spark. */
  letters: (n = '10') => {
    const count = Math.min(Number(n), 20);
    for (let i = 0; i < count; i++) pluck(note(i * 0.45), i * 0.028, 0.018, 0.14);
    sounds.sparkle();
  },
  sparkle: () => {
    tone({ freq: 2093, at: 0.56, dur: 0.5, gain: 0.025 });
    tone({ freq: 3136, at: 0.6, dur: 0.4, gain: 0.015 });
  },
  /** Viewfinder corners: a camera's two-part shutter. */
  shutter: () => {
    noise({ dur: 0.025, gain: 0.07, freq: 4200, q: 3 });
    noise({ at: 0.07, dur: 0.035, gain: 0.05, freq: 2400, q: 2 });
  },
  /** The light bulb: an idea. */
  ding: () => {
    tone({ freq: 1318.51, dur: 0.7, gain: 0.03 });
    tone({ freq: 2637, dur: 0.4, gain: 0.01 });
  },
  /** The brain: a short, thoughtful hum that rises. */
  hum: () => {
    tone({ freq: 330, to: 392, dur: 0.32, gain: 0.03, attack: 0.08 });
    tone({ freq: 332, to: 394, dur: 0.32, gain: 0.02, attack: 0.08 });
  },
  /** A role's doodle character saying hi: a little higher the earlier the stage. */
  boop: (stage = 'regular') => {
    const f = { trainee: 520, regular: 420, senior: 340 }[stage] ?? 420;
    tone({ freq: f, to: f * 1.5, dur: 0.12, gain: 0.05, attack: 0.01 });
    tone({ freq: f * 1.5, to: f * 1.25, at: 0.1, dur: 0.1, gain: 0.04 });
  },
  /** Sounds turned on. */
  on: () => {
    pluck(note(2), 0, 0.04);
    pluck(note(4), 0.09, 0.04);
  },
};

/** Plays a named sound, if sounds are on. */
export function play(name: string, arg?: string) {
  if (!audible() || !sounds[name]) return;
  try {
    sounds[name](arg);
  } catch {
    // Audio isn't available here; the page works the same without it.
  }
}

/** The theme switch's ruled lines: one pencil stroke per band, matching the animation's timing. */
export function playLines(bands: number, lag: number, ms: number, dark: boolean) {
  if (!audible()) return;
  for (let i = 0; i < bands; i++) {
    const at = (i * lag * ms) / 1000;
    const f = dark ? 3400 - i * 140 : 1900 + i * 140;
    noise({ at, dur: 0.16, gain: 0.03, freq: f, to: f * 1.3, q: 1.1, attack: 0.05 });
  }
}

/** A cascade of notes for a change of view: rising, or falling. */
export function playCascade(up: boolean) {
  if (!audible()) return;
  for (let i = 0; i < 6; i++) pluck(note(up ? 2 + i : 7 - i), i * 0.04, 0.025, 0.18);
}

/** One reading of a value from 0 to 1, as a pitch: busier is higher. */
let lastCell = 0;
export function playValue(v: number) {
  const now = performance.now();
  if (!audible() || now - lastCell < 35) return;
  lastCell = now;
  if (v <= 0) noise({ dur: 0.02, gain: 0.02, freq: 1800, q: 2 });
  else pluck(note(v * (SCALE.length - 1)), 0, 0.02, 0.12);
}

/** Wires the header switch and the markup's sound attributes. Runs once per page. */
export function initSound() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-sound-toggle]');
  const sync = () => toggle?.setAttribute('aria-pressed', String(soundOn()));
  sync();
  toggle?.addEventListener('click', () => {
    const on = !soundOn();
    root.dataset.sound = on ? 'on' : 'off';
    try {
      if (on) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, 'off');
    } catch {}
    sync();
    if (on) play('on');
  });

  // Browsers start audio only after a click or key press; wake it on the first one.
  const wake = () => soundOn() && audio();
  addEventListener('pointerdown', wake, { once: true });
  addEventListener('keydown', wake, { once: true });

  const parse = (value: string) => value.split(':') as [string, string?];
  let hovered: Element | null = null;
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = (e.target as Element).closest('[data-sound-hover]');
    if (el === hovered) return;
    hovered = el;
    if (el) play(...parse(el.getAttribute('data-sound-hover')!));
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target as Element;
    if (el.matches(':focus-visible') && el.hasAttribute('data-sound-hover')) play(...parse(el.getAttribute('data-sound-hover')!));
  });
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest('[data-sound-click]');
    if (el) play(...parse(el.getAttribute('data-sound-click')!));
  });
}
