/**
 * Lightweight Web Audio API Music Box synthesizer (no external MP3 needed).
 * Plays a warm, looping celesta/music-box arrangement of "Jingle Bells" & gentle chimes.
 */

const NOTE_FREQ = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

// [note, durationInBeats] — null is a rest
const MELODY = [
  // "Jingle bells, jingle bells, jingle all the way"
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 3.5], [null, 0.5],
  // "Oh what fun it is to ride in a one-horse open sleigh"
  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["E5", 1], ["D5", 1], ["D5", 1], ["E5", 1],
  ["D5", 2], ["G5", 2],
  // Second phrase
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 3.5], [null, 0.5],
  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1],
  ["C5", 3.5], [null, 0.5],
];

// Gentle bass/chime notes played every bar
const BASS_BY_STEP = {
  0: "C4",
  4: "C4",
  8: "C4",
  13: "C4",
  15: "F4",
  19: "C4",
  24: "G4",
  28: "G4",
  30: "C4",
  34: "C4",
  38: "C4",
  43: "C4",
  45: "F4",
  49: "C4",
  54: "G4",
  58: "C4",
};

const BEAT_MS = 275; // Relaxed, cozy music box tempo

class MusicBoxPlayer {
  constructor() {
    this.ctx = null;
    this.gainNode = null;
    this.timerId = null;
    this.step = 0;
    this.playing = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 0.22;
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  playTone(freq, durationSec, volume = 1) {
    if (!this.ctx || !this.gainNode) return;
    const now = this.ctx.currentTime;

    // Fundamental sine tone (pure bell quality)
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    // Subtle music-box tine metallic overtone
    const overtone = this.ctx.createOscillator();
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 3, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.55 * volume, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.55, durationSec * 1.65));

    const overEnv = this.ctx.createGain();
    overEnv.gain.setValueAtTime(0.0001, now);
    overEnv.gain.exponentialRampToValueAtTime(0.085 * volume, now + 0.006);
    overEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(env);
    overtone.connect(overEnv);
    env.connect(this.gainNode);
    overEnv.connect(this.gainNode);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.65, durationSec * 1.8));
    overtone.stop(now + 0.28);
  }

  scheduleNext() {
    if (!this.playing) return;
    const [note, beats] = MELODY[this.step];
    const durMs = beats * BEAT_MS;

    if (note && NOTE_FREQ[note]) {
      this.playTone(NOTE_FREQ[note], durMs / 1000, 1);
    }

    const bassNote = BASS_BY_STEP[this.step];
    if (bassNote && NOTE_FREQ[bassNote]) {
      this.playTone(NOTE_FREQ[bassNote], 1.1, 0.36);
    }

    this.step = (this.step + 1) % MELODY.length;
    this.timerId = setTimeout(() => this.scheduleNext(), durMs);
  }

  start() {
    if (this.playing) return;
    if (!this.ensureContext()) return;
    this.playing = true;
    this.scheduleNext();
  }

  stop() {
    this.playing = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  toggle() {
    if (this.playing) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  isPlaying() {
    return this.playing;
  }
}

export const musicBoxPlayer = new MusicBoxPlayer();
