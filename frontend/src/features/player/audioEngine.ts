import type { PlaybackProgress } from './player.types';

const IDLE: PlaybackProgress = { currentTime: 0, duration: 0 };

/**
 * Wraps the one HTMLAudioElement the app uses. Progress lives here instead of
 * Redux because it changes several times a second and only the seek bar needs it.
 */
class AudioEngine {
  private readonly audio = new Audio();
  private readonly listeners = new Set<() => void>();
  private progress = IDLE;

  constructor() {
    this.audio.preload = 'auto';
    for (const event of ['timeupdate', 'durationchange', 'seeked', 'emptied']) {
      this.audio.addEventListener(event, this.publishProgress);
    }
  }

  load(url: string) {
    this.audio.src = url;
    this.audio.load();
  }

  stop() {
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
    this.publishProgress();
  }

  play() {
    return this.audio.play();
  }

  pause() {
    this.audio.pause();
  }

  seek(seconds: number) {
    this.audio.currentTime = seconds;
    this.publishProgress();
  }

  setVolume(volume: number, isMuted: boolean) {
    this.audio.volume = volume;
    this.audio.muted = isMuted;
  }

  /** Returns a function that stops listening. */
  on(event: 'ended' | 'error', handler: () => void) {
    this.audio.addEventListener(event, handler);
    return () => this.audio.removeEventListener(event, handler);
  }

  get hasSource() {
    return this.audio.hasAttribute('src');
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getProgress = () => this.progress;

  private publishProgress = () => {
    const { currentTime, duration } = this.audio;
    this.progress = this.hasSource
      ? { currentTime, duration: Number.isFinite(duration) ? duration : 0 }
      : IDLE;
    this.listeners.forEach((listener) => listener());
  };
}

export const audioEngine = new AudioEngine();
