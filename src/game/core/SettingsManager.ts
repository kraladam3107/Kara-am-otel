import { GameSettings } from '../../types/game';

const SETTINGS_KEY = 'karacam17_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.8,
  musicVolume: 0.65,
  sfxVolume: 0.85,
  mouseSensitivity: 1.0,
  brightness: 1.05,
  renderQuality: 'retro',
  fullscreen: false,
};

export class SettingsManager {
  private settings: GameSettings;
  private listeners = new Set<(s: GameSettings) => void>();

  constructor() {
    this.settings = this.load();
  }

  private load(): GameSettings {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  public get(): GameSettings {
    return { ...this.settings };
  }

  public update(partial: Partial<GameSettings>): void {
    this.settings = { ...this.settings, ...partial };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch {
      // ignore storage errors
    }
    this.listeners.forEach((cb) => cb(this.get()));
  }

  public subscribe(cb: (s: GameSettings) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }
}
