import * as THREE from 'three';
import { GameSettings } from '../../types/game';

export type SurfaceType = 'asphalt' | 'wood' | 'tile' | 'metal' | 'carpet';

export type SoundAssetKey =
  | 'menu_music'
  | 'ui_click'
  | 'dialogue_voice'
  | 'doorbell'
  | 'knock_door'
  | 'open_door'
  | 'door_key'
  | 'locked_door'
  | 'steps_indoor'
  | 'steps_outdoor'
  | 'phone_ring'
  | 'computer_open'
  | 'computer_close'
  | 'pause_menu'
  | 'flashlight'
  | 'pickup'
  | 'switch_on'
  | 'switch_off'
  | 'jumpscare'
  | 'death'
  | 'creak'
  | 'thunder'
  | 'breath'
  | 'heartbeat'
  | 'creepy_sfx_1'
  | 'creepy_sfx_2'
  | 'sweep'
  | 'mop'
  | 'trash'
  | 'wipe'
  | 'water_splash'
  | 'cook'
  | 'washer'
  | 'repair'
  | 'wind'
  | 'creepy_ambience_1'
  | 'creepy_ambience_2'
  | 'water_drip'
  | 'rain';

export const SOUND_ASSET_PATHS: Record<SoundAssetKey, string> = {
  menu_music: '/assets/aistudio/Main_Menu_Track_2_Master_8a8f7cd3.mp3',
  ui_click: '/assets/aistudio/ui_confirm_55f06cfb.ogg',
  dialogue_voice: '/assets/aistudio/diyalog_08133e7c.mp3',
  doorbell: '/assets/aistudio/kap_calma_d7aea1ce.wav',
  knock_door: '/assets/aistudio/knock_door_705eb140.wav',
  open_door: '/assets/aistudio/open_door_7ce4a2dc.wav',
  door_key: '/assets/aistudio/door_key_9aea9dcb.wav',
  locked_door: '/assets/aistudio/kilitlikapi_80c56d52.mp3',
  steps_indoor: '/assets/aistudio/mattress_steps_4bf10ec5.wav',
  steps_outdoor: '/assets/aistudio/tunnel_steps_8df1ee41.wav',
  phone_ring: '/assets/aistudio/CALLING_PHONE_SFX_5a395bee.wav',
  computer_open: '/assets/aistudio/OPEN_MENU_f7b1a02f.wav',
  computer_close: '/assets/aistudio/CLOSE_MENU_c31af93e.wav',
  pause_menu: '/assets/aistudio/SAVE_GAME_cd6cf7e0.wav',
  flashlight: '/assets/aistudio/elfeneri_821217e7.mp3',
  pickup: '/assets/aistudio/itempickup_ddbfcdac.mp3',
  switch_on: '/assets/aistudio/salterac_4d061ba0.mp3',
  switch_off: '/assets/aistudio/salterkapa_10a1dc8a.mp3',
  jumpscare: '/assets/aistudio/Jumpscare_Sfx_2_2cd1169f.mp3',
  death: '/assets/aistudio/Death_Sfx_2_9edc8c29.mp3',
  creak: '/assets/aistudio/gicirdama_473b9174.mp3',
  thunder: '/assets/aistudio/thunder_51b7b8fe.mp3',
  breath: '/assets/aistudio/Deep_breath_2f47be43.mp3',
  heartbeat: '/assets/aistudio/kalpatisi_4e9708e6.mp3',
  creepy_sfx_1: '/assets/aistudio/Creepy_Sound_Sfx_2_3085feec.mp3',
  creepy_sfx_2: '/assets/aistudio/Creepy_Sound_Sfx_4_7e436eb9.mp3',
  sweep: '/assets/aistudio/supur_d6fbc88b.mp3',
  mop: '/assets/aistudio/paspas_32e19a6e.mp3',
  trash: '/assets/aistudio/cop_6d51bb00.mp3',
  wipe: '/assets/aistudio/bez_bee5cfb3.mp3',
  water_splash: '/assets/aistudio/su_3f5617a0.mp3',
  cook: '/assets/aistudio/yemek_df7bcfe8.mp3',
  washer: '/assets/aistudio/makine_297d58c1.mp3',
  repair: '/assets/aistudio/basarili_aa6fff6b.ogg',
  wind: '/assets/aistudio/Wind_Sfx_2d5721f7.mp3',
  creepy_ambience_1: '/assets/aistudio/Creepy_Ambience_5_track_2043902e.mp3',
  creepy_ambience_2: '/assets/aistudio/Creepy_Ambience_2_Master_6a5aa846.mp3',
  water_drip: '/assets/aistudio/SFX_FS_WATER_WALK_125c91fb.wav',
  rain: '/assets/aistudio/AMB_RAINY_DAY_cdfae71c.wav',
};

const FAST_PRELOAD_KEYS: SoundAssetKey[] = [
  'menu_music',
  'ui_click',
  'dialogue_voice',
  'flashlight',
  'pickup',
  'switch_on',
  'switch_off',
  'doorbell',
  'knock_door',
  'open_door',
  'door_key',
  'locked_door',
  'computer_open',
  'computer_close',
  'pause_menu',
  'steps_indoor',
  'steps_outdoor',
  'phone_ring',
  'jumpscare',
  'death',
  'creak',
  'thunder',
  'breath',
  'heartbeat',
  'creepy_sfx_1',
  'creepy_sfx_2',
  'sweep',
  'mop',
  'trash',
  'wipe',
  'water_splash',
  'cook',
  'washer',
  'repair',
];

const HEAVY_AMBIENCE_KEYS: SoundAssetKey[] = [
  'rain',
  'wind',
  'creepy_ambience_1',
  'creepy_ambience_2',
  'water_drip',
];

export interface AudioSlice {
  offset: number;
  duration: number;
  gainScale: number;
}

interface LoadedAudioAsset {
  buffer: AudioBuffer;
  trimStart: number;
  trimEnd: number;
  normGain: number;
  rms: number;
  slices?: AudioSlice[];
}

export function analyzeAudioBounds(
  samples: Float32Array,
  sampleRate: number,
  targetPeak = 0.65,
): { trimStart: number; trimEnd: number; normGain: number; maxAbs: number; rms: number } {
  const dur = samples.length / sampleRate;
  let maxAbs = 0;
  let sqSum = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i];
    const a = Math.abs(v);
    if (a > maxAbs) maxAbs = a;
    sqSum += v * v;
  }
  const rms = Math.sqrt(sqSum / Math.max(1, samples.length));
  const thresh = Math.max(0.002, maxAbs * 0.04);
  let first = -1;
  let last = -1;
  for (let i = 0; i < samples.length; i++) {
    if (Math.abs(samples[i]) > thresh) {
      if (first === -1) first = i;
      last = i;
    }
  }
  const trimStart = first > 0 ? Math.max(0, first / sampleRate - 0.015) : 0;
  const trimEnd = last > first ? Math.min(dur, last / sampleRate + 0.08) : dur;
  const normGain = Math.min(8.5, Math.max(0.75, targetPeak / Math.max(0.03, maxAbs)));
  return { trimStart, trimEnd, normGain, maxAbs, rms };
}

export function extractStepSlicesFromChannel(
  samples: Float32Array,
  sampleRate: number,
  targetPeak = 0.52,
): AudioSlice[] {
  const totalDur = samples.length / sampleRate;
  const win = Math.max(1, Math.floor(sampleRate * 0.015)); // 15ms RMS window
  const rms: number[] = [];
  let maxRms = 0;
  for (let i = 0; i < samples.length; i += win) {
    let sum = 0;
    const cnt = Math.min(win, samples.length - i);
    for (let j = 0; j < cnt; j++) {
      const v = samples[i + j];
      sum += v * v;
    }
    const r = Math.sqrt(sum / cnt);
    rms.push(r);
    if (r > maxRms) maxRms = r;
  }

  const slices: AudioSlice[] = [];
  if (maxRms > 0.002) {
    const thr = maxRms * 0.14;
    const minGapWindows = Math.floor(0.28 / 0.015);
    let lastWindow = -999;

    for (let i = 1; i < rms.length; i++) {
      if (rms[i] > thr && rms[i] >= rms[i - 1] && i - lastWindow >= minGapWindows) {
        let startWin = i;
        while (startWin > 0 && rms[startWin - 1] > thr * 0.25 && i - startWin < 4) {
          startWin--;
        }
        lastWindow = i;
        const offset = Math.max(0, startWin * 0.015 - 0.01);
        const startSample = Math.floor(offset * sampleRate);
        const endSample = Math.min(samples.length, startSample + Math.floor(0.36 * sampleRate));
        let slicePeak = 0;
        for (let s = startSample; s < endSample; s++) {
          const a = Math.abs(samples[s]);
          if (a > slicePeak) slicePeak = a;
        }
        const duration = Math.min(0.34, Math.max(0.16, totalDur - offset));
        if (duration >= 0.14 && slicePeak > 0.01) {
          const gainScale = Math.min(2.6, Math.max(0.65, targetPeak / slicePeak));
          slices.push({ offset, duration, gainScale });
        }
      }
    }
  }

  if (slices.length === 0 && totalDur >= 0.25) {
    const count = Math.max(1, Math.min(8, Math.floor(totalDur / 0.5)));
    for (let k = 0; k < count; k++) {
      slices.push({
        offset: (k * totalDur) / count,
        duration: Math.min(0.34, totalDur / count),
        gainScale: 1.0,
      });
    }
  }
  return slices;
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainFallbackSource: AudioBufferSourceNode | null = null;
  private rainCustomSource: AudioBufferSourceNode | null = null;

  private windGain: GainNode | null = null;
  private windFallbackSource: AudioBufferSourceNode | null = null;
  private windCustomSource: AudioBufferSourceNode | null = null;

  private humGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneSub: OscillatorNode | null = null;

  private creepyAmb1Gain: GainNode | null = null;
  private creepyAmb2Gain: GainNode | null = null;
  private creepyAmb1Source: AudioBufferSourceNode | null = null;
  private creepyAmb2Source: AudioBufferSourceNode | null = null;

  private menuMusicWanted = true;
  private menuMusicSource: AudioBufferSourceNode | null = null;
  private menuMusicGain: GainNode | null = null;

  private assets = new Map<SoundAssetKey, LoadedAudioAsset>();
  private preloadStarted = false;
  private stepCursorIndoor = 0;
  private stepCursorOutdoor = 0;
  private waterDripCursor = 0;
  private creepySfxCursor = 0;
  private currentIsIndoors = false;

  private activePhoneSource: AudioBufferSourceNode | null = null;
  private activePhoneGain: GainNode | null = null;
  private activeDoorbellSource: AudioBufferSourceNode | null = null;
  private activePauseSource: AudioBufferSourceNode | null = null;
  private activePauseGain: GainNode | null = null;
  private activeComputerSource: AudioBufferSourceNode | null = null;
  private activeDialogueVoiceSource: AudioBufferSourceNode | null = null;
  private activeDialogueVoiceGain: GainNode | null = null;
  private activeBreathSource: AudioBufferSourceNode | null = null;
  private activeHeartbeatSource: AudioBufferSourceNode | null = null;
  private activeMopSource: AudioBufferSourceNode | null = null;
  private activeWasherSource: AudioBufferSourceNode | null = null;
  private activeCreepySfxSource: AudioBufferSourceNode | null = null;
  private activeLockedDoorSource: AudioBufferSourceNode | null = null;
  private activeDoorKeySource: AudioBufferSourceNode | null = null;
  private activePlayerDoorSource: AudioBufferSourceNode | null = null;
  private activeNpcDoorSource: AudioBufferSourceNode | null = null;
  private activeUiClickSource: AudioBufferSourceNode | null = null;

  private phoneTimer = 0;
  private creakTimer = 7;
  private dripTimer = 3.5;
  private breathTimer = 0;
  private heartTimer = 0.9;
  private eerieTimer = 26;
  private npcDoorCreakCooldown = 0;
  private esrefRattleCooldown = 0;
  private unlockOpenTimer: number | null = null;
  private isInitialized = false;
  private settings: GameSettings;

  constructor(settings: GameSettings) {
    this.settings = settings;
  }

  public init(): void {
    if (typeof window === 'undefined') return;
    if (this.isInitialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.preloadStarted) {
        this.preloadAllBuffers();
      }
      if (this.menuMusicWanted) {
        this.ensureMenuMusicPlaying();
      }
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();

    this.musicGain.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.applyVolumes(this.settings);
    this.startAmbience();
    this.isInitialized = true;
    this.preloadAllBuffers();
    if (this.menuMusicWanted) {
      this.ensureMenuMusicPlaying();
    }
  }

  private ensureReady(): boolean {
    if (!this.isInitialized) {
      this.init();
    } else if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return Boolean(this.ctx && this.sfxGain);
  }

  private preloadAllBuffers(): void {
    if (this.preloadStarted || !this.ctx || typeof fetch !== 'function') return;
    this.preloadStarted = true;
    void (async () => {
      await Promise.all(FAST_PRELOAD_KEYS.map((key) => this.loadAudioAsset(key, SOUND_ASSET_PATHS[key])));
      for (const key of HEAVY_AMBIENCE_KEYS) {
        if (!this.ctx) break;
        await this.loadAudioAsset(key, SOUND_ASSET_PATHS[key]);
      }
    })();
  }

  private async loadAudioAsset(key: SoundAssetKey, url: string): Promise<void> {
    if (!this.ctx) return;
    try {
      const resp = await fetch(url);
      if (!resp.ok) return;
      const arr = await resp.arrayBuffer();
      if (!this.ctx) return;
      const buffer = await this.ctx.decodeAudioData(arr);
      const channel = buffer.getChannelData(0);
      const bounds = analyzeAudioBounds(channel, buffer.sampleRate);
      const asset: LoadedAudioAsset = {
        buffer,
        trimStart: bounds.trimStart,
        trimEnd: bounds.trimEnd,
        normGain: bounds.normGain,
        rms: bounds.rms,
      };
      if (key === 'steps_indoor' || key === 'steps_outdoor' || key === 'water_drip') {
        asset.slices = extractStepSlicesFromChannel(channel, buffer.sampleRate);
      }
      this.assets.set(key, asset);

      if (key === 'menu_music' && this.menuMusicWanted) {
        this.ensureMenuMusicPlaying();
      } else if (key === 'rain') {
        this.upgradeRainLoop();
      } else if (key === 'wind') {
        this.upgradeWindLoop();
      } else if (key === 'creepy_ambience_1' || key === 'creepy_ambience_2') {
        this.upgradeCreepyAmbienceLoop(key);
      }
    } catch {
      // Keep procedural synthesizer fallback when offline or audio unavailable
    }
  }

  private stopSource(src: AudioBufferSourceNode | null): void {
    if (!src) return;
    try {
      src.stop();
      src.disconnect();
    } catch {
      // already stopped
    }
  }

  private playBufferSlice(
    key: SoundAssetKey,
    options: {
      gain?: number;
      rate?: number;
      offset?: number;
      duration?: number;
      maxDuration?: number;
      target?: AudioNode | null;
      fadeIn?: number;
      fadeOut?: number;
    } = {},
  ): AudioBufferSourceNode | null {
    if (!this.ctx || !this.sfxGain) return null;
    const asset = this.assets.get(key);
    if (!asset) return null;

    const target = options.target ?? this.sfxGain;
    const now = this.ctx.currentTime;
    const rate = options.rate ?? 1.0;
    const offset = options.offset ?? asset.trimStart;
    const maxClipDur = Math.max(0.05, asset.buffer.duration - offset);
    let clipDur = Math.min(
      maxClipDur,
      options.duration ?? Math.max(0.08, asset.trimEnd - offset),
    );
    if (options.maxDuration !== undefined) {
      clipDur = Math.min(clipDur, options.maxDuration);
    }
    const wallDur = Math.max(0.04, clipDur / Math.max(0.25, rate));
    const finalGain = Math.min(2.2, (options.gain ?? 0.5) * asset.normGain);

    const src = this.ctx.createBufferSource();
    src.buffer = asset.buffer;
    src.playbackRate.setValueAtTime(rate, now);

    const gainNode = this.ctx.createGain();
    const fadeIn = Math.min(options.fadeIn ?? 0.008, wallDur * 0.25);
    const fadeOut = Math.min(options.fadeOut ?? 0.045, wallDur * 0.35);

    if (fadeIn > 0.001) {
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.linearRampToValueAtTime(finalGain, now + fadeIn);
    } else {
      gainNode.gain.setValueAtTime(finalGain, now);
    }

    const fadeStart = Math.max(now + fadeIn + 0.005, now + wallDur - fadeOut);
    gainNode.gain.setValueAtTime(finalGain, fadeStart);
    gainNode.gain.exponentialRampToValueAtTime(0.0008, now + wallDur);

    src.connect(gainNode);
    gainNode.connect(target);
    src.start(now, offset, clipDur);
    src.stop(now + wallDur + 0.02);
    return src;
  }

  public applyVolumes(settings: GameSettings): void {
    this.settings = settings;
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(settings.masterVolume, now, 0.05);
    this.musicGain.gain.setTargetAtTime(settings.musicVolume, now, 0.05);
    this.sfxGain.gain.setTargetAtTime(settings.sfxVolume, now, 0.05);
  }

  private createNoiseBuffer(seconds: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const bufferSize = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.06 * white) / 1.06;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    return buf;
  }

  private startAmbience(): void {
    if (!this.ctx || !this.musicGain || !this.sfxGain) return;
    const noiseBuffer = this.createNoiseBuffer(2.5);
    if (!noiseBuffer) return;

    // 1. Rain Loop (starts procedural, upgrades seamlessly once AMB_RAINY_DAY decodes)
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.24;
    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'lowpass';
    this.rainFilter.frequency.value = 18000;
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.sfxGain);

    const rainSource = this.ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;
    const rainBand = this.ctx.createBiquadFilter();
    rainBand.type = 'bandpass';
    rainBand.frequency.value = 1150;
    rainBand.Q.value = 0.65;
    rainSource.connect(rainBand);
    rainBand.connect(this.rainFilter);
    rainSource.start();
    this.rainFallbackSource = rainSource;

    // 2. Forest Wind Loop (upgrades seamlessly once Wind_Sfx decodes)
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.04;
    this.windGain.connect(this.sfxGain);

    const windSource = this.ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 2.4;
    windSource.connect(windFilter);
    windFilter.connect(this.windGain);
    windSource.start();
    this.windFallbackSource = windSource;

    // 3. Fluorescent Electrical Hum (subtle indoor 120Hz buzz)
    const humOsc = this.ctx.createOscillator();
    humOsc.type = 'sawtooth';
    humOsc.frequency.value = 118;
    const humFilter = this.ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 240;
    this.humGain = this.ctx.createGain();
    this.humGain.gain.value = 0.001;
    humOsc.connect(humFilter);
    humFilter.connect(this.humGain);
    this.humGain.connect(this.sfxGain);
    humOsc.start();

    // 4. Tension Horror Ambience (Creepy_Ambience_5 & Creepy_Ambience_2, with quiet synth fallback)
    this.droneOsc = this.ctx.createOscillator();
    this.droneOsc.type = 'sawtooth';
    this.droneOsc.frequency.value = 46;

    this.droneSub = this.ctx.createOscillator();
    this.droneSub.type = 'sine';
    this.droneSub.frequency.value = 34;

    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 145;

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0.0001;

    this.droneOsc.connect(droneFilter);
    this.droneSub.connect(droneFilter);
    droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.musicGain);

    this.droneOsc.start();
    this.droneSub.start();

    this.creepyAmb1Gain = this.ctx.createGain();
    this.creepyAmb1Gain.gain.value = 0.0001;
    this.creepyAmb1Gain.connect(this.musicGain);

    this.creepyAmb2Gain = this.ctx.createGain();
    this.creepyAmb2Gain.gain.value = 0.0001;
    this.creepyAmb2Gain.connect(this.musicGain);

    if (this.assets.has('rain')) this.upgradeRainLoop();
    if (this.assets.has('wind')) this.upgradeWindLoop();
    if (this.assets.has('creepy_ambience_1')) this.upgradeCreepyAmbienceLoop('creepy_ambience_1');
    if (this.assets.has('creepy_ambience_2')) this.upgradeCreepyAmbienceLoop('creepy_ambience_2');
  }

  private upgradeRainLoop(): void {
    if (!this.ctx || !this.rainFilter || this.rainCustomSource) return;
    const asset = this.assets.get('rain');
    if (!asset) return;

    this.stopSource(this.rainFallbackSource);
    this.rainFallbackSource = null;

    const src = this.ctx.createBufferSource();
    src.buffer = asset.buffer;
    src.loop = true;
    src.loopStart = Math.max(0.05, asset.trimStart);
    src.loopEnd = Math.max(src.loopStart + 1.0, asset.trimEnd - 0.15);

    const rms = Math.max(0.0008, asset.rms ?? 0.005);
    const norm = this.ctx.createGain();
    norm.gain.value = THREE.MathUtils.clamp(0.16 / rms, 1.5, 42);
    src.connect(norm);
    if (typeof this.ctx.createDynamicsCompressor === 'function') {
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 6;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.15;
      norm.connect(limiter);
      limiter.connect(this.rainFilter);
    } else {
      norm.connect(this.rainFilter);
    }
    src.start(this.ctx.currentTime, src.loopStart);
    this.rainCustomSource = src;
  }

  private upgradeWindLoop(): void {
    if (!this.ctx || !this.windGain || this.windCustomSource) return;
    const asset = this.assets.get('wind');
    if (!asset) return;

    this.stopSource(this.windFallbackSource);
    this.windFallbackSource = null;

    const src = this.ctx.createBufferSource();
    src.buffer = asset.buffer;
    src.loop = true;
    src.loopStart = Math.max(0.05, asset.trimStart);
    src.loopEnd = Math.max(src.loopStart + 0.8, asset.trimEnd - 0.12);

    const rms = Math.max(0.002, asset.rms ?? 0.02);
    const norm = this.ctx.createGain();
    norm.gain.value = THREE.MathUtils.clamp(0.11 / rms, 1.0, 12);
    src.connect(norm);
    norm.connect(this.windGain);
    src.start(this.ctx.currentTime, src.loopStart);
    this.windCustomSource = src;
  }

  private upgradeCreepyAmbienceLoop(key: 'creepy_ambience_1' | 'creepy_ambience_2'): void {
    if (!this.ctx) return;
    const asset = this.assets.get(key);
    if (!asset) return;
    const targetGain = key === 'creepy_ambience_1' ? this.creepyAmb1Gain : this.creepyAmb2Gain;
    const existing = key === 'creepy_ambience_1' ? this.creepyAmb1Source : this.creepyAmb2Source;
    if (!targetGain || existing) return;

    const src = this.ctx.createBufferSource();
    src.buffer = asset.buffer;
    src.loop = true;
    src.loopStart = Math.max(0.1, asset.trimStart);
    src.loopEnd = Math.max(src.loopStart + 1.0, asset.trimEnd - 0.25);

    const norm = this.ctx.createGain();
    norm.gain.value = Math.min(2.0, asset.normGain * 0.72);
    src.connect(norm);
    norm.connect(targetGain);
    src.start(this.ctx.currentTime, src.loopStart);

    if (key === 'creepy_ambience_1') {
      this.creepyAmb1Source = src;
    } else {
      this.creepyAmb2Source = src;
    }
    if (this.droneGain) {
      this.droneGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    }
  }

  private ensureMenuMusicPlaying(): void {
    if (!this.menuMusicWanted || !this.ctx || !this.musicGain || this.menuMusicSource) return;
    const asset = this.assets.get('menu_music');
    if (!asset) return;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = asset.buffer;
    src.loop = true;
    src.loopStart = Math.max(0.05, asset.trimStart);
    src.loopEnd = Math.max(src.loopStart + 1.0, asset.trimEnd - 0.1);

    const gain = this.ctx.createGain();
    const vol = Math.min(1.4, 0.44 * asset.normGain);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.35);

    src.connect(gain);
    gain.connect(this.musicGain);
    src.onended = () => {
      if (this.menuMusicSource === src) {
        this.menuMusicSource = null;
        this.menuMusicGain = null;
      }
    };
    src.start(now, src.loopStart);
    this.menuMusicSource = src;
    this.menuMusicGain = gain;
  }

  public setMenuMusicWanted(wanted: boolean): void {
    this.menuMusicWanted = wanted;
    if (wanted) {
      this.ensureReady();
      this.ensureMenuMusicPlaying();
      if (this.ctx) {
        const now = this.ctx.currentTime;
        this.rainGain?.gain.setTargetAtTime(this.assets.has('rain') ? 0.24 : 0.1, now, 0.25);
        this.rainFilter?.frequency.setTargetAtTime(18000, now, 0.25);
        this.windGain?.gain.setTargetAtTime(0.06, now, 0.25);
        this.humGain?.gain.setTargetAtTime(0.0001, now, 0.2);
        this.droneGain?.gain.setTargetAtTime(0.0001, now, 0.2);
        this.creepyAmb1Gain?.gain.setTargetAtTime(0.0001, now, 0.2);
        this.creepyAmb2Gain?.gain.setTargetAtTime(0.0001, now, 0.2);
      }
    } else {
      this.stopMenuMusic();
    }
  }

  public stopMenuMusic(): void {
    this.menuMusicWanted = false;
    if (this.menuMusicSource) {
      this.stopSource(this.menuMusicSource);
      this.menuMusicSource = null;
    }
    if (this.menuMusicGain) {
      try {
        this.menuMusicGain.disconnect();
      } catch {
        // ignore
      }
      this.menuMusicGain = null;
    }
  }

  private computeSpatial(
    sourcePos: THREE.Vector3,
    listenerPos: THREE.Vector3,
    listenerYaw: number,
    maxDist = 26,
  ): { pan: number; atten: number } {
    const dx = sourcePos.x - listenerPos.x;
    const dy = sourcePos.y - listenerPos.y;
    const dz = sourcePos.z - listenerPos.z;
    const dist = Math.sqrt(dx * dx + dy * dy * 2.1 + dz * dz);
    if (dist >= maxDist) return { pan: 0, atten: 0 };

    const atten = Math.pow(1 - dist / maxDist, 1.55);
    const rightX = Math.cos(listenerYaw);
    const rightZ = -Math.sin(listenerYaw);
    const horizDist = Math.max(0.01, Math.hypot(dx, dz));
    const pan = THREE.MathUtils.clamp((dx * rightX + dz * rightZ) / horizDist, -0.95, 0.95);
    return { pan, atten };
  }

  private connectSpatialTarget(pan: number): AudioNode | null {
    if (!this.ctx || !this.sfxGain) return null;
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = pan;
      panner.connect(this.sfxGain);
      return panner;
    }
    return this.sfxGain;
  }

  public setEnvironmentMix(isIndoors: boolean, tension: number): void {
    this.currentIsIndoors = isIndoors;
    if (!this.ctx || !this.rainGain || !this.droneGain || !this.windGain || !this.humGain) return;
    if (this.menuMusicWanted) return;

    const now = this.ctx.currentTime;
    const hasCustomRain = this.assets.has('rain');
    const hasCustomWind = this.assets.has('wind');

    this.rainGain.gain.setTargetAtTime(
      isIndoors ? (hasCustomRain ? 0.13 : 0.085) : (hasCustomRain ? 0.56 : 0.28),
      now,
      0.35,
    );
    if (this.rainFilter) {
      this.rainFilter.frequency.setTargetAtTime(isIndoors ? 2100 : 18000, now, 0.35);
    }
    this.windGain.gain.setTargetAtTime(
      isIndoors ? (hasCustomWind ? 0.04 : 0.025) : (hasCustomWind ? 0.18 : 0.12),
      now,
      0.45,
    );
    this.humGain.gain.setTargetAtTime(isIndoors ? 0.014 : 0.001, now, 0.3);

    const hasAmb1 = Boolean(this.creepyAmb1Source);
    const hasAmb2 = Boolean(this.creepyAmb2Source);

    if (hasAmb1 || hasAmb2) {
      this.droneGain.gain.setTargetAtTime(0.0001, now, 0.3);
      if (this.creepyAmb1Gain) {
        const amb1Target = hasAmb1
          ? tension < 0.12
            ? 0.055
            : 0.075 + tension * 0.22
          : 0.0001;
        this.creepyAmb1Gain.gain.setTargetAtTime(amb1Target, now, 0.45);
      }
      if (this.creepyAmb2Gain) {
        const dangerBlend = THREE.MathUtils.clamp((tension - 0.18) / 0.82, 0, 1);
        const amb2Target = hasAmb2 ? 0.025 + dangerBlend * 0.28 : 0.0001;
        this.creepyAmb2Gain.gain.setTargetAtTime(amb2Target, now, 0.4);
      }
    } else {
      const droneTarget = tension < 0.12 ? 0.012 : 0.03 + tension * 0.24;
      this.droneGain.gain.setTargetAtTime(droneTarget, now, 0.35);
      if (this.droneOsc) {
        this.droneOsc.frequency.setTargetAtTime(46 + tension * 9, now, 0.5);
      }
    }
  }

  public updateAmbienceTick(
    dt: number,
    playerPos: THREE.Vector3,
    playerYaw: number,
    isIndoors: boolean,
    tension: number,
    stamina: number,
    _isMoving: boolean,
    exhaustedRecovering = false,
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    this.npcDoorCreakCooldown = Math.max(0, this.npcDoorCreakCooldown - dt);
    this.esrefRattleCooldown = Math.max(0, this.esrefRattleCooldown - dt);

    // 1. Old timber creaks indoors
    this.creakTimer -= dt;
    if (this.creakTimer <= 0) {
      this.creakTimer = 10 + Math.random() * 14;
      if (isIndoors) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 5 + Math.random() * 8;
        const srcPos = new THREE.Vector3(
          playerPos.x + Math.cos(angle) * dist,
          playerPos.y + (Math.random() > 0.5 ? 3.2 : 0),
          playerPos.z + Math.sin(angle) * dist,
        );
        this.playSpatialCreak(srcPos, playerPos, playerYaw);
      }
    }

    // 2. Water pipe drip in Basement / Bathrooms / Kitchen
    this.dripTimer -= dt;
    if (this.dripTimer <= 0) {
      this.dripTimer = 2.6 + Math.random() * 4.0;
      const pipePos =
        playerPos.y < -1.5
          ? new THREE.Vector3(5.2, -2.5, -13.0)
          : new THREE.Vector3(-15.5, 1.0, -9.2);
      this.playSpatialDrip(pipePos, playerPos, playerYaw);
    }

    // 3. Occasional sudden creepy hotel sound indoors
    this.eerieTimer -= dt;
    if (this.eerieTimer <= 0) {
      this.eerieTimer = 30 + Math.random() * 26;
      if (isIndoors) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 7 + Math.random() * 9;
        const srcPos = new THREE.Vector3(
          playerPos.x + Math.cos(angle) * dist,
          playerPos.y,
          playerPos.z + Math.sin(angle) * dist,
        );
        this.playCreepySfx(srcPos, playerPos, playerYaw);
      }
    }

    // 4. Semih's breathing ONLY when stamina ran out and is recovering
    if (exhaustedRecovering) {
      this.breathTimer -= dt;
      const recoveryProgress = THREE.MathUtils.clamp((stamina - 5) / 45, 0, 1);
      const breathIntensity = THREE.MathUtils.lerp(0.85, 0.36, recoveryProgress);
      if (this.breathTimer <= 0) {
        this.breathTimer = 1.15;
        this.playBreathing(breathIntensity);
      }
    } else {
      this.breathTimer = 0;
      if (this.activeBreathSource) {
        this.stopSource(this.activeBreathSource);
        this.activeBreathSource = null;
      }
    }

    // 5. Heartbeat thump when Eşref is nearby / high tension
    if (tension > 0.38) {
      this.heartTimer -= dt;
      const hbInterval = THREE.MathUtils.lerp(1.0, 0.45, (tension - 0.38) / 0.62);
      if (this.heartTimer <= 0) {
        this.heartTimer = hbInterval;
        this.playHeartbeat(tension);
      }
    }
  }

  private playSpatialCreak(srcPos: THREE.Vector3, listenerPos: THREE.Vector3, yaw: number): void {
    if (!this.ctx) return;
    const { pan, atten } = this.computeSpatial(srcPos, listenerPos, yaw, 22);
    if (atten <= 0.02) return;
    const target = this.connectSpatialTarget(pan);
    if (!target) return;

    if (
      this.playBufferSlice('creak', {
        gain: 0.32 * atten,
        rate: 0.92 + Math.random() * 0.16,
        maxDuration: 2.2,
        target,
      })
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    const base = 78 + Math.random() * 45;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.linearRampToValueAtTime(base * 0.72, now + 0.55);
    filter.type = 'bandpass';
    filter.frequency.value = 260;
    filter.Q.value = 6;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08 * atten, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  private playSpatialDrip(srcPos: THREE.Vector3, listenerPos: THREE.Vector3, yaw: number): void {
    if (!this.ctx) return;
    const { pan, atten } = this.computeSpatial(srcPos, listenerPos, yaw, 16);
    if (atten <= 0.03) return;
    const target = this.connectSpatialTarget(pan);
    if (!target) return;

    const asset = this.assets.get('water_drip');
    if (asset && asset.slices && asset.slices.length > 0 && this.sfxGain) {
      const slice = asset.slices[this.waterDripCursor++ % asset.slices.length];
      const now = this.ctx.currentTime;
      const dur = Math.min(0.28, slice.duration);
      const rate = 1.08 + Math.random() * 0.25;
      const wallDur = dur / rate;
      const vol = Math.min(0.95, 0.22 * atten * slice.gainScale);

      const src = this.ctx.createBufferSource();
      src.buffer = asset.buffer;
      src.playbackRate.setValueAtTime(rate, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + wallDur);

      src.connect(gain);
      gain.connect(target);
      src.start(now, slice.offset, dur);
      src.stop(now + wallDur + 0.02);
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const f = 920 + Math.random() * 260;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.45, now + 0.045);
    gain.gain.setValueAtTime(0.075 * atten, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  private playBreathing(intensity: number): void {
    if (!this.ctx || !this.sfxGain) return;
    if (this.assets.has('breath')) {
      if (this.activeBreathSource) return;
      const src = this.playBufferSlice('breath', {
        gain: 0.28 * intensity,
        rate: 0.96 + intensity * 0.12,
        maxDuration: 1.05,
        fadeOut: 0.15,
      });
      if (src) {
        this.activeBreathSource = src;
        src.onended = () => {
          if (this.activeBreathSource === src) this.activeBreathSource = null;
        };
        return;
      }
    }

    const now = this.ctx.currentTime;
    const buf = this.createNoiseBuffer(0.32);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650;
    filter.Q.value = 1.6;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065 * intensity, now + 0.11);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.31);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  private playHeartbeat(tension: number): void {
    if (!this.ctx || !this.sfxGain) return;
    if (this.assets.has('heartbeat')) {
      if (this.activeHeartbeatSource) return;
      const src = this.playBufferSlice('heartbeat', {
        gain: Math.min(0.75, 0.34 + tension * 0.35),
        rate: 0.95 + tension * 0.24,
        maxDuration: 0.72,
      });
      if (src) {
        this.activeHeartbeatSource = src;
        src.onended = () => {
          if (this.activeHeartbeatSource === src) this.activeHeartbeatSource = null;
        };
        return;
      }
    }

    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.16;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 64 : 52, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.11);
      gain.gain.setValueAtTime(0.24 * tension, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.13);
    }
  }

  private isPositionOutdoors(pos: THREE.Vector3): boolean {
    return pos.z > 8.05 || pos.z < -23.1 || Math.abs(pos.x) > 22.0;
  }

  private playStepSlice(
    key: 'steps_indoor' | 'steps_outdoor',
    gain: number,
    rate: number,
    target: AudioNode | null,
  ): boolean {
    const asset = this.assets.get(key);
    if (!asset || !asset.slices || asset.slices.length === 0) return false;
    const idx =
      key === 'steps_indoor'
        ? this.stepCursorIndoor++ % asset.slices.length
        : this.stepCursorOutdoor++ % asset.slices.length;
    const slice = asset.slices[idx];
    const playDur = Math.min(slice.duration, key === 'steps_outdoor' ? 0.31 : 0.28);
    if (!this.ctx || !this.sfxGain) return false;
    const dest = target ?? this.sfxGain;
    const now = this.ctx.currentTime;
    const wallDur = Math.max(0.05, playDur / Math.max(0.3, rate));
    const vol = Math.min(1.15, gain * slice.gainScale);

    const src = this.ctx.createBufferSource();
    src.buffer = asset.buffer;
    src.playbackRate.setValueAtTime(rate, now);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(vol, now + 0.01);
    const fadeStart = Math.max(now + 0.02, now + wallDur - 0.045);
    gainNode.gain.setValueAtTime(vol, fadeStart);
    gainNode.gain.exponentialRampToValueAtTime(0.0008, now + wallDur);

    src.connect(gainNode);
    gainNode.connect(dest);
    src.start(now, slice.offset, playDur);
    src.stop(now + wallDur + 0.02);
    return true;
  }

  public playEsrefFootstep(
    sourcePos: THREE.Vector3,
    listenerPos: THREE.Vector3,
    listenerYaw: number,
    running: boolean,
  ): void {
    if (!this.ctx) return;
    const { pan, atten } = this.computeSpatial(sourcePos, listenerPos, listenerYaw, 24);
    if (atten <= 0.02) return;
    const target = this.connectSpatialTarget(pan);
    if (!target) return;

    const key: 'steps_indoor' | 'steps_outdoor' = this.isPositionOutdoors(sourcePos)
      ? 'steps_outdoor'
      : 'steps_indoor';
    const gain = (running ? 0.42 : 0.29) * atten;
    const rate = (running ? 1.04 : 0.9) + (Math.random() - 0.5) * 0.06;
    if (this.playStepSlice(key, gain, rate, target)) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(running ? 115 : 86, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.09);
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    const vol = (running ? 0.3 : 0.2) * atten;
    gainNode.gain.setValueAtTime(vol, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(target);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playDoorRattle(
    sourcePos: THREE.Vector3,
    listenerPos: THREE.Vector3,
    listenerYaw: number,
  ): void {
    if (!this.ctx || this.esrefRattleCooldown > 0) return;
    const { pan, atten } = this.computeSpatial(sourcePos, listenerPos, listenerYaw, 14);
    if (atten <= 0.04) return;
    const target = this.connectSpatialTarget(pan);
    if (!target) return;

    this.esrefRattleCooldown = 3.2;
    this.stopSource(this.activeLockedDoorSource);
    this.activeLockedDoorSource = null;

    const src = this.playBufferSlice('locked_door', {
      gain: 0.44 * atten,
      rate: 0.96,
      maxDuration: 0.95,
      fadeOut: 0.18,
      target,
    });
    if (src) {
      this.activeLockedDoorSource = src;
      src.onended = () => {
        if (this.activeLockedDoorSource === src) this.activeLockedDoorSource = null;
      };
      return;
    }

    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.11;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(240 + i * 35, t);
      osc.frequency.exponentialRampToValueAtTime(85, t + 0.06);
      gain.gain.setValueAtTime(0.18 * atten, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain);
      gain.connect(target);
      osc.start(t);
      osc.stop(t + 0.075);
    }
  }

  public playDistractionClatter(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980 - i * 160, t);
      osc.frequency.exponentialRampToValueAtTime(340, t + 0.05);
      gain.gain.setValueAtTime(0.22 / (i + 1), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.065);
    }
  }

  public stopDialogueVoice(): void {
    if (this.activeDialogueVoiceSource) {
      const src = this.activeDialogueVoiceSource;
      const gain = this.activeDialogueVoiceGain;
      this.activeDialogueVoiceSource = null;
      this.activeDialogueVoiceGain = null;
      if (this.ctx && gain) {
        const now = this.ctx.currentTime;
        try {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), now);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.035);
          src.stop(now + 0.04);
        } catch {
          this.stopSource(src);
        }
      } else {
        this.stopSource(src);
      }
    } else if (this.activeDialogueVoiceGain) {
      try {
        this.activeDialogueVoiceGain.disconnect();
      } catch {
        // ignore
      }
      this.activeDialogueVoiceGain = null;
    }
  }

  public playCharacterVoiceCue(speakerName: string, charCount = 48): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    this.stopDialogueVoice();

    const lower = speakerName.toLowerCase();
    let voiceRate = 1.0;
    if (lower.includes('adav') || lower.includes('aysel')) voiceRate = 1.08;
    else if (lower.includes('eşref')) voiceRate = 0.88;
    else if (lower.includes('berk') || lower.includes('emre')) voiceRate = 1.02;
    else if (lower.includes('muyitdin') || lower.includes('memud')) voiceRate = 0.94;

    const asset = this.assets.get('dialogue_voice');
    if (asset) {
      const now = this.ctx.currentTime;
      const loopStart = Math.max(0.03, asset.trimStart);
      const loopEnd = Math.max(loopStart + 0.8, asset.trimEnd - 0.15);
      const expectedWallDur = Math.max(0.32, charCount / 40 + 0.08);
      const vol = Math.min(1.5, 0.36 * asset.normGain);

      const src = this.ctx.createBufferSource();
      src.buffer = asset.buffer;
      src.playbackRate.setValueAtTime(voiceRate, now);
      src.loop = true;
      src.loopStart = loopStart;
      src.loopEnd = loopEnd;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.setValueAtTime(vol, Math.max(now + 0.03, now + expectedWallDur - 0.05));
      gain.gain.exponentialRampToValueAtTime(0.0008, now + expectedWallDur);

      src.connect(gain);
      gain.connect(this.sfxGain);
      src.onended = () => {
        if (this.activeDialogueVoiceSource === src) {
          this.activeDialogueVoiceSource = null;
          this.activeDialogueVoiceGain = null;
        }
      };
      src.start(now, loopStart);
      src.stop(now + expectedWallDur + 0.02);
      this.activeDialogueVoiceSource = src;
      this.activeDialogueVoiceGain = gain;
      return;
    }

    const now = this.ctx.currentTime;
    let baseFreq = 145;
    if (lower.includes('adav') || lower.includes('aysel')) baseFreq = 225;
    else if (lower.includes('eşref')) baseFreq = 112;
    else if (lower.includes('berk') || lower.includes('emre')) baseFreq = 165;
    else if (lower.includes('muyitdin') || lower.includes('memud')) baseFreq = 128;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.linearRampToValueAtTime(baseFreq * 0.92, now + 0.14);
    filter.type = 'lowpass';
    filter.frequency.value = 480;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playFootstep(surface: SurfaceType, running: boolean, isIndoors?: boolean): void {
    if (!this.ctx || !this.sfxGain) return;
    const indoors = isIndoors ?? this.currentIsIndoors;
    const key: 'steps_indoor' | 'steps_outdoor' = indoors ? 'steps_indoor' : 'steps_outdoor';
    const baseGain = running ? 0.38 : 0.25;
    const rateJitter = (Math.random() - 0.5) * 0.07;
    const rate = (running ? 1.07 : 0.97) + rateJitter;
    if (this.playStepSlice(key, baseGain, rate, this.sfxGain)) {
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    let freq = 95;
    let q = 2;
    if (surface === 'wood') {
      freq = 120 + Math.random() * 25;
      osc.type = 'triangle';
    } else if (surface === 'tile') {
      freq = 240 + Math.random() * 40;
      osc.type = 'sine';
    } else if (surface === 'metal') {
      freq = 320 + Math.random() * 50;
      osc.type = 'square';
      q = 4;
    } else if (surface === 'carpet') {
      freq = 75 + Math.random() * 15;
      osc.type = 'sine';
    } else {
      freq = 155 + Math.random() * 35;
      osc.type = 'triangle';
    }

    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.08);

    filter.type = 'lowpass';
    filter.frequency.value = surface === 'carpet' ? 300 : 900;
    filter.Q.value = q;

    const vol = running ? 0.22 : 0.13;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playFlashlightClick(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('flashlight', { gain: 0.48, rate: 1.0 })) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.035);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  private clearUnlockOpenTimer(): void {
    if (this.unlockOpenTimer !== null) {
      window.clearTimeout(this.unlockOpenTimer);
      this.unlockOpenTimer = null;
    }
  }

  public playDoorCreak(opening: boolean): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    this.clearUnlockOpenTimer();
    this.stopSource(this.activeLockedDoorSource);
    this.activeLockedDoorSource = null;
    this.stopSource(this.activeDoorKeySource);
    this.activeDoorKeySource = null;
    this.stopSource(this.activePlayerDoorSource);
    this.activePlayerDoorSource = null;

    const src = this.playBufferSlice('open_door', {
      gain: opening ? 0.48 : 0.40,
      rate: opening ? 1.0 : 1.12,
      maxDuration: 1.35,
      fadeOut: 0.22,
    });
    if (src) {
      this.activePlayerDoorSource = src;
      src.onended = () => {
        if (this.activePlayerDoorSource === src) this.activePlayerDoorSource = null;
      };
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(opening ? 140 : 210, now);
    osc.frequency.linearRampToValueAtTime(opening ? 230 : 120, now + 0.35);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 380;
    filter.Q.value = 5;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  public playNpcDoorCreak(
    opening: boolean,
    sourcePos: THREE.Vector3,
    listenerPos: THREE.Vector3,
    listenerYaw: number,
  ): void {
    if (!this.ctx || !this.sfxGain || this.npcDoorCreakCooldown > 0) return;
    const { pan, atten } = this.computeSpatial(sourcePos, listenerPos, listenerYaw, 15);
    if (atten <= 0.04) return;
    const target = this.connectSpatialTarget(pan);
    if (!target) return;

    this.npcDoorCreakCooldown = 0.65;
    this.stopSource(this.activeNpcDoorSource);
    this.activeNpcDoorSource = null;

    const src = this.playBufferSlice('open_door', {
      gain: (opening ? 0.34 : 0.26) * atten,
      rate: opening ? 0.98 + Math.random() * 0.06 : 1.1 + Math.random() * 0.06,
      maxDuration: 0.88,
      fadeOut: 0.18,
      target,
    });
    if (src) {
      this.activeNpcDoorSource = src;
      src.onended = () => {
        if (this.activeNpcDoorSource === src) this.activeNpcDoorSource = null;
      };
    }
  }

  public playLockedDoor(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    this.clearUnlockOpenTimer();
    this.stopSource(this.activeLockedDoorSource);
    this.activeLockedDoorSource = null;

    const src = this.playBufferSlice('locked_door', {
      gain: 0.48,
      rate: 1.0,
      maxDuration: 0.95,
      fadeOut: 0.18,
    });
    if (src) {
      this.activeLockedDoorSource = src;
      src.onended = () => {
        if (this.activeLockedDoorSource === src) this.activeLockedDoorSource = null;
      };
      return;
    }

    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(65, t + 0.05);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.065);
    }
  }

  public playActionBlocked(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    this.stopSource(this.activeUiClickSource);
    const src = this.playBufferSlice('ui_click', {
      gain: 0.28,
      rate: 0.78,
      maxDuration: 0.22,
      fadeOut: 0.06,
    });
    if (src) {
      this.activeUiClickSource = src;
      src.onended = () => {
        if (this.activeUiClickSource === src) this.activeUiClickSource = null;
      };
    }
  }

  public playPickup(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('pickup', { gain: 0.48, rate: 1.0 })) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playSwitchClick(turnedOn = true): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    const key: SoundAssetKey = turnedOn ? 'switch_on' : 'switch_off';
    if (this.playBufferSlice(key, { gain: 0.5, rate: 1.0 })) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.12);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playSweep(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('sweep', { gain: 0.48, maxDuration: 1.15 })) return;

    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.32);
    const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.25;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  public stopPhoneRing(): void {
    if (this.activePhoneSource) {
      this.stopSource(this.activePhoneSource);
      this.activePhoneSource = null;
    }
    if (this.activePhoneGain) {
      try {
        this.activePhoneGain.disconnect();
      } catch {
        // ignore
      }
      this.activePhoneGain = null;
    }
  }

  public playPhoneRingTick(dt: number, ringing: boolean): void {
    if (!ringing || !this.ctx || !this.sfxGain) {
      this.phoneTimer = 0;
      this.stopPhoneRing();
      return;
    }

    const phoneAsset = this.assets.get('phone_ring');
    if (phoneAsset) {
      if (!this.activePhoneSource) {
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = phoneAsset.buffer;
        src.loop = true;
        src.loopStart = phoneAsset.trimStart;
        src.loopEnd = Math.max(phoneAsset.trimStart + 0.5, phoneAsset.trimEnd);

        const gain = this.ctx.createGain();
        const vol = Math.min(1.6, 0.38 * phoneAsset.normGain);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.03);

        src.connect(gain);
        gain.connect(this.sfxGain);
        src.onended = () => {
          if (this.activePhoneSource === src) {
            this.activePhoneSource = null;
            this.activePhoneGain = null;
          }
        };
        src.start(now, phoneAsset.trimStart);
        this.activePhoneSource = src;
        this.activePhoneGain = gain;
        this.phoneTimer = 0;
      }
      return;
    }

    this.phoneTimer += dt;
    if (this.phoneTimer >= 2.8) {
      this.phoneTimer = 0;
      const now = this.ctx.currentTime;
      for (let burst = 0; burst < 2; burst++) {
        const start = now + burst * 0.32;
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc2.type = 'sine';
        osc.frequency.value = 880;
        osc2.frequency.value = 960;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
        gain.gain.setValueAtTime(0.14, start + 0.22);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(start);
        osc2.start(start);
        osc.stop(start + 0.26);
        osc2.stop(start + 0.26);
      }
    }
  }

  public playThunder(): void {
    if (!this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('thunder', { gain: 0.58, rate: 0.96 + Math.random() * 0.08 })) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(70, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 1.6);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 2.0);
  }

  public playHorrorStinger(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('jumpscare', { gain: 0.56, rate: 1.0 })) return;

    const now = this.ctx.currentTime;
    const freqs = [110, 116.5, 233.1, 466.2];
    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 0.94, now + 1.3);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 1.45);
    }
  }

  public playCreepySfx(
    sourcePos?: THREE.Vector3,
    listenerPos?: THREE.Vector3,
    listenerYaw?: number,
  ): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.activeCreepySfxSource) {
      this.stopSource(this.activeCreepySfxSource);
      this.activeCreepySfxSource = null;
    }

    let target: AudioNode = this.sfxGain;
    let gain = 0.44;
    if (sourcePos && listenerPos && listenerYaw !== undefined) {
      const { pan, atten } = this.computeSpatial(sourcePos, listenerPos, listenerYaw, 26);
      if (atten <= 0.02) return;
      const panner = this.connectSpatialTarget(pan);
      if (!panner) return;
      target = panner;
      gain = 0.42 * atten;
    }

    const key: SoundAssetKey = this.creepySfxCursor++ % 2 === 0 ? 'creepy_sfx_1' : 'creepy_sfx_2';
    const src = this.playBufferSlice(key, {
      gain,
      rate: 0.96 + Math.random() * 0.08,
      maxDuration: 4.5,
      target,
    });
    if (src) {
      this.activeCreepySfxSource = src;
      src.onended = () => {
        if (this.activeCreepySfxSource === src) this.activeCreepySfxSource = null;
      };
      return;
    }
    this.playHorrorStinger();
  }

  public playDeathSfx(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    this.stopDialogueVoice();
    this.stopPhoneRing();
    this.stopSource(this.activeBreathSource);
    this.activeBreathSource = null;
    this.stopSource(this.activeHeartbeatSource);
    this.activeHeartbeatSource = null;

    if (this.playBufferSlice('death', { gain: 0.62, rate: 1.0 })) return;
    this.playHorrorStinger();
  }

  public playUiClick(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    this.stopSource(this.activeUiClickSource);
    const src = this.playBufferSlice('ui_click', {
      gain: 0.34,
      rate: 1.0,
      maxDuration: 0.26,
      fadeOut: 0.06,
    });
    if (src) {
      this.activeUiClickSource = src;
      src.onended = () => {
        if (this.activeUiClickSource === src) this.activeUiClickSource = null;
      };
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.05);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playMenuMove(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    const src = this.playBufferSlice('ui_click', {
      gain: 0.14,
      rate: 0.78,
      maxDuration: 0.08,
      fadeOut: 0.03,
    });
    if (src) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(175, now + 0.035);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playMopSquish(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.assets.has('mop')) {
      this.stopSource(this.activeMopSource);
      const src = this.playBufferSlice('mop', { gain: 0.46, maxDuration: 1.15 });
      if (src) {
        this.activeMopSource = src;
        src.onended = () => {
          if (this.activeMopSource === src) this.activeMopSource = null;
        };
        return;
      }
    }

    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.28);
    const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(480, now);
    filter.frequency.linearRampToValueAtTime(860, now + 0.14);
    filter.Q.value = 3.2;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.24;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  public playTrashRustle(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('trash', { gain: 0.48, maxDuration: 1.4 })) return;

    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.24);
    const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1900;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.2;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  public playWipeSqueak(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('wipe', { gain: 0.46, maxDuration: 1.2 })) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.linearRampToValueAtTime(1320, now + 0.09);
    osc.frequency.linearRampToValueAtTime(840, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playDoorKnock(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('knock_door', { gain: 0.56, rate: 1.0 })) return;

    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.19;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.07);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.085);
    }
  }

  public playSpatialDoorKnock(
    sourcePos: THREE.Vector3,
    listenerPos: THREE.Vector3,
    listenerYaw: number,
    style: 'normal' | 'eerie' | 'impatient' | 'gentle' = 'normal',
  ): void {
    if (!this.ctx) return;
    const { pan, atten } = this.computeSpatial(sourcePos, listenerPos, listenerYaw, 34);
    if (atten <= 0.015) return;
    const target = this.connectSpatialTarget(pan);
    if (!target) return;

    const styleGain = style === 'gentle' ? 0.42 : style === 'impatient' ? 0.72 : 0.58;
    const styleRate = style === 'eerie' ? 0.86 : style === 'impatient' ? 1.12 : style === 'gentle' ? 0.95 : 1.0;
    if (
      this.playBufferSlice('knock_door', {
        gain: styleGain * atten,
        rate: styleRate,
        target,
      })
    ) {
      return;
    }

    const offsets =
      style === 'eerie'
        ? [0, 0.56]
        : style === 'impatient'
          ? [0, 0.13, 0.26, 0.44]
          : style === 'gentle'
            ? [0, 0.28]
            : [0, 0.2, 0.41];
    const baseGain = style === 'gentle' ? 0.24 : style === 'impatient' ? 0.38 : 0.33;

    const now = this.ctx.currentTime;
    offsets.forEach((off, idx) => {
      if (!this.ctx) return;
      const t = now + off;
      const thud = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(style === 'eerie' ? 128 : 172 - idx * 8, t);
      thud.frequency.exponentialRampToValueAtTime(46, t + 0.085);
      thudGain.gain.setValueAtTime(baseGain * atten, t);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      thud.connect(thudGain);
      thudGain.connect(target);
      thud.start(t);
      thud.stop(t + 0.1);

      const tap = this.ctx.createOscillator();
      const tapGain = this.ctx.createGain();
      tap.type = 'sine';
      tap.frequency.setValueAtTime(520, t);
      tap.frequency.exponentialRampToValueAtTime(140, t + 0.03);
      tapGain.gain.setValueAtTime(baseGain * 0.45 * atten, t);
      tapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
      tap.connect(tapGain);
      tapGain.connect(target);
      tap.start(t);
      tap.stop(t + 0.04);
    });
  }

  public playSpatialDoorbell(
    sourcePos: THREE.Vector3,
    listenerPos: THREE.Vector3,
    listenerYaw: number,
  ): void {
    if (!this.ensureReady() || !this.ctx) return;
    const { pan, atten } = this.computeSpatial(sourcePos, listenerPos, listenerYaw, 36);
    if (atten <= 0.015) return;
    const target = this.connectSpatialTarget(pan);
    if (!target) return;

    if (this.activeDoorbellSource) {
      this.stopSource(this.activeDoorbellSource);
      this.activeDoorbellSource = null;
    }

    const src = this.playBufferSlice('doorbell', {
      gain: 0.56 * atten,
      rate: 1.0,
      target,
    });
    if (src) {
      this.activeDoorbellSource = src;
      src.onended = () => {
        if (this.activeDoorbellSource === src) {
          this.activeDoorbellSource = null;
        }
      };
      return;
    }

    const now = this.ctx.currentTime;
    const tones = [
      { f: 880, offset: 0, dur: 0.34 },
      { f: 659.25, offset: 0.25, dur: 0.52 },
    ];
    for (const tone of tones) {
      const t = now + tone.offset;
      const osc = this.ctx.createOscillator();
      const over = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      over.type = 'triangle';
      osc.frequency.setValueAtTime(tone.f, t);
      over.frequency.setValueAtTime(tone.f * 2, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24 * atten, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + tone.dur);
      osc.connect(gain);
      over.connect(gain);
      gain.connect(target);
      osc.start(t);
      over.start(t);
      osc.stop(t + tone.dur + 0.02);
      over.stop(t + tone.dur + 0.02);
    }
  }

  public playDoorHandleAndUnlock(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    this.clearUnlockOpenTimer();
    this.stopSource(this.activeLockedDoorSource);
    this.activeLockedDoorSource = null;
    this.stopSource(this.activeDoorKeySource);
    this.activeDoorKeySource = null;

    const src = this.playBufferSlice('door_key', {
      gain: 0.52,
      rate: 1.0,
      maxDuration: 1.35,
      fadeOut: 0.18,
    });
    if (src) {
      this.activeDoorKeySource = src;
      src.onended = () => {
        if (this.activeDoorKeySource === src) this.activeDoorKeySource = null;
      };
      return;
    }

    const now = this.ctx.currentTime;
    const latch = this.ctx.createOscillator();
    const latchGain = this.ctx.createGain();
    latch.type = 'square';
    latch.frequency.setValueAtTime(620, now);
    latch.frequency.exponentialRampToValueAtTime(190, now + 0.045);
    latchGain.gain.setValueAtTime(0.18, now);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    latch.connect(latchGain);
    latchGain.connect(this.sfxGain);
    latch.start(now);
    latch.stop(now + 0.06);

    const bolt = this.ctx.createOscillator();
    const boltGain = this.ctx.createGain();
    bolt.type = 'triangle';
    bolt.frequency.setValueAtTime(340, now + 0.07);
    bolt.frequency.exponentialRampToValueAtTime(540, now + 0.14);
    boltGain.gain.setValueAtTime(0.16, now + 0.07);
    boltGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    bolt.connect(boltGain);
    boltGain.connect(this.sfxGain);
    bolt.start(now + 0.07);
    bolt.stop(now + 0.16);
  }

  public playDoorUnlockThenOpen(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    this.clearUnlockOpenTimer();
    this.stopSource(this.activeLockedDoorSource);
    this.activeLockedDoorSource = null;
    this.stopSource(this.activeDoorKeySource);
    this.activeDoorKeySource = null;
    this.stopSource(this.activePlayerDoorSource);
    this.activePlayerDoorSource = null;

    const keySrc = this.playBufferSlice('door_key', {
      gain: 0.52,
      rate: 1.0,
      maxDuration: 0.85,
      fadeOut: 0.14,
    });
    if (keySrc) {
      this.activeDoorKeySource = keySrc;
      keySrc.onended = () => {
        if (this.activeDoorKeySource === keySrc) this.activeDoorKeySource = null;
      };
    }

    if (typeof window !== 'undefined') {
      this.unlockOpenTimer = window.setTimeout(() => {
        this.unlockOpenTimer = null;
        this.playDoorCreak(true);
      }, 360);
    }
  }

  public playNpcFootstep(
    sourcePos: THREE.Vector3,
    listenerPos: THREE.Vector3,
    listenerYaw: number,
  ): void {
    if (!this.ctx) return;
    const { pan, atten } = this.computeSpatial(sourcePos, listenerPos, listenerYaw, 18);
    if (atten <= 0.02) return;
    const target = this.connectSpatialTarget(pan);
    if (!target) return;

    const key: 'steps_indoor' | 'steps_outdoor' = this.isPositionOutdoors(sourcePos)
      ? 'steps_outdoor'
      : 'steps_indoor';
    if (this.playStepSlice(key, 0.24 * atten, 0.96 + (Math.random() - 0.5) * 0.08, target)) {
      return;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(98 + Math.random() * 22, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.07);
    gain.gain.setValueAtTime(0.11 * atten, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(target);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  public playComputerOpen(): void {
    if (!this.ensureReady()) return;
    if (this.activeComputerSource) {
      this.stopSource(this.activeComputerSource);
      this.activeComputerSource = null;
    }
    const src = this.playBufferSlice('computer_open', { gain: 0.48, rate: 1.0 });
    if (src) {
      this.activeComputerSource = src;
      src.onended = () => {
        if (this.activeComputerSource === src) this.activeComputerSource = null;
      };
      return;
    }
    this.playUiClick();
  }

  public playComputerClose(): void {
    if (!this.ensureReady()) return;
    if (this.activeComputerSource) {
      this.stopSource(this.activeComputerSource);
      this.activeComputerSource = null;
    }
    const src = this.playBufferSlice('computer_close', { gain: 0.48, rate: 1.0 });
    if (src) {
      this.activeComputerSource = src;
      src.onended = () => {
        if (this.activeComputerSource === src) this.activeComputerSource = null;
      };
      return;
    }
    this.playUiClick();
  }

  public stopPauseMenuAudio(): void {
    if (this.activePauseSource) {
      this.stopSource(this.activePauseSource);
      this.activePauseSource = null;
    }
    if (this.activePauseGain) {
      try {
        this.activePauseGain.disconnect();
      } catch {
        // ignore
      }
      this.activePauseGain = null;
    }
  }

  public playPauseMenuOpen(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    this.stopPauseMenuAudio();
    const asset = this.assets.get('pause_menu');
    if (asset) {
      const now = this.ctx.currentTime;
      const offset = asset.trimStart;
      const dur = Math.max(0.2, asset.trimEnd - offset);
      const src = this.ctx.createBufferSource();
      src.buffer = asset.buffer;
      const gain = this.ctx.createGain();
      const vol = Math.min(1.8, 0.46 * asset.normGain);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.setValueAtTime(vol, Math.max(now + 0.03, now + dur - 0.12));
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      src.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now, offset, dur);
      src.stop(now + dur + 0.03);
      this.activePauseSource = src;
      this.activePauseGain = gain;
      src.onended = () => {
        if (this.activePauseSource === src) {
          this.activePauseSource = null;
          this.activePauseGain = null;
        }
      };
      return;
    }
    this.playUiClick();
  }

  public playCookPrep(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('cook', { gain: 0.48, maxDuration: 2.2 })) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.14);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playWasherHum(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.assets.has('washer')) {
      this.stopSource(this.activeWasherSource);
      const src = this.playBufferSlice('washer', {
        gain: 0.48,
        maxDuration: 3.4,
        fadeOut: 0.35,
      });
      if (src) {
        this.activeWasherSource = src;
        src.onended = () => {
          if (this.activeWasherSource === src) this.activeWasherSource = null;
        };
        return;
      }
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.linearRampToValueAtTime(135, now + 0.45);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.66);
  }

  public playWaterSplash(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('water_splash', { gain: 0.5, maxDuration: 1.5 })) return;

    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.35);
    const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(450, now + 0.35);
    const gain = this.ctx.createGain();
    gain.gain.value = 0.22;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  public playRepairSuccess(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    if (this.playBufferSlice('repair', { gain: 0.5, rate: 1.0 })) return;

    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const t = now + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.19);
    });
  }

  public playChop(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.13;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.045);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.065);
    }
  }

  public playPourLiquid(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.48);
    const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(680, now);
    filter.frequency.linearRampToValueAtTime(1450, now + 0.45);
    filter.Q.value = 3.2;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.2;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  public playKettleBoil(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1680, now);
    osc.frequency.linearRampToValueAtTime(1920, now + 0.32);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  public playToasterDone(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.14);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playPlateClink(): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2150, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.08);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playFridgeDoor(open: boolean): void {
    if (!this.ensureReady() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(open ? 140 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(open ? 220 : 90, now + 0.11);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public dispose(): void {
    this.clearUnlockOpenTimer();
    this.stopMenuMusic();
    this.stopDialogueVoice();
    this.stopPhoneRing();
    this.stopPauseMenuAudio();
    this.stopSource(this.rainFallbackSource);
    this.stopSource(this.rainCustomSource);
    this.stopSource(this.windFallbackSource);
    this.stopSource(this.windCustomSource);
    this.stopSource(this.creepyAmb1Source);
    this.stopSource(this.creepyAmb2Source);
    this.stopSource(this.activeDoorbellSource);
    this.stopSource(this.activeComputerSource);
    this.stopSource(this.activeBreathSource);
    this.stopSource(this.activeHeartbeatSource);
    this.stopSource(this.activeMopSource);
    this.stopSource(this.activeWasherSource);
    this.stopSource(this.activeCreepySfxSource);
    this.stopSource(this.activeLockedDoorSource);
    this.stopSource(this.activeDoorKeySource);
    this.stopSource(this.activePlayerDoorSource);
    this.stopSource(this.activeNpcDoorSource);
    this.stopSource(this.activeUiClickSource);
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
