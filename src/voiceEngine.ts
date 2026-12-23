import {useEffect, useState} from 'react';
import {gameAudio} from './utils/helper';

export type SpeechSpeedMode = 'normal' | 'slow';

export interface VoiceOption {
  voiceURI: string;
  name: string;
  displayName: string;
  lang: string;
  regionLabel: string;
  score: number;
  voice: SpeechSynthesisVoice;
}

export interface VoicePreferences {
  voiceEnabled: boolean;
  speedMode: SpeechSpeedMode;
  selectedVoiceURI: string; // 'auto' or specific voiceURI
}

export interface VoiceStateSnapshot {
  isSpeaking: boolean;
  isDucked: boolean;
  speakingGroupId: string | null;
  activeSentenceIndex: number;
  voices: VoiceOption[];
  voicesChecked: boolean;
  hasVoices: boolean;
  voiceEnabled: boolean;
  speedMode: SpeechSpeedMode;
  selectedVoiceURI: string;
  resolvedVoiceName: string;
}

export interface SpeakOptions {
  slow?: boolean;
  rateOverride?: number;
  lang?: 'en' | 'ru';
  groupId?: string;
  onSentenceChange?: (index: number) => void;
  onDone?: () => void;
}

const PREFS_STORAGE_KEY = 'winter_academy_voice_prefs_v1';

// Natural/neural/warm voices strongly prioritized for kids learning English
const PREMIUM_NEURAL_RE = /\b(natural|neural|online|wavenet|studio|neural2)\b/i;
const GOOGLE_EN_RE = /google\s+(uk|us)\s+english/i;
const ENHANCED_RE = /\b(enhanced|premium|high[\s-]?quality)\b/i;
const WARM_NAMED_EN_RE =
  /\b(samantha|daniel|karen|moira|tessa|serena|martha|arthur|aria|jenny|guy|sonia|libby|oliver|kate|stephanie|emma|amy|brian|ava|allison|susan|zoe|evan|nora|ryan|clara|maisie|hazel|george|siri)\b/i;
const NOVELTY_ROBOTIC_RE =
  /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|espeak|festival|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|eloquence|compact)\b/i;
const WARM_NAMED_RU_RE = /\b(milena|yuri|katya|svetlana|dmitry|irina|pavel|google русский)\b/i;

const NORMAL_SPEECH_RATE = 0.9;
const SLOW_SPEECH_RATE = 0.72;
const WARM_PITCH = 1.02;
const CANCEL_DELAY_MS = 55;
const SENTENCE_PAUSE_MS = 220;
const DUCK_RELEASE_MS = 320;

function formatRegionLabel(lang: string): string {
  const norm = lang.replace('_', '-').toLowerCase();
  if (norm.startsWith('en-gb')) return 'UK';
  if (norm.startsWith('en-us')) return 'US';
  if (norm.startsWith('en-au')) return 'AU';
  if (norm.startsWith('en-ie')) return 'IE';
  if (norm.startsWith('en-ca')) return 'CA';
  if (norm.startsWith('en-nz')) return 'NZ';
  if (norm.startsWith('en-in')) return 'IN';
  if (norm.startsWith('en')) return 'EN';
  if (norm.startsWith('ru')) return 'RU';
  return lang.toUpperCase();
}

function cleanVoiceDisplayName(voice: SpeechSynthesisVoice): string {
  let label = voice.name.trim();
  // Clean verbose OS prefixes while keeping voice identity unmistakable
  label = label.replace(/^Microsoft\s+/i, '');
  label = label.replace(/\s+-\s+English\s*\([^)]*\)/i, '');
  label = label.replace(/\s+Online\s+\(Natural\)/i, ' (Natural)');
  label = label.replace(/\s+Desktop$/i, '');
  const region = formatRegionLabel(voice.lang);
  if (!label.toLowerCase().includes(region.toLowerCase())) {
    return `${label} (${region})`;
  }
  return label;
}

function scoreEnglishVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name || '';
  const lang = (voice.lang || '').replace('_', '-').toLowerCase();
  if (!lang.startsWith('en')) return -9999;

  let score = 10;

  if (NOVELTY_ROBOTIC_RE.test(name)) {
    score -= 220;
  }
  if (PREMIUM_NEURAL_RE.test(name)) {
    score += 130;
  }
  if (GOOGLE_EN_RE.test(name)) {
    score += 115;
  }
  if (ENHANCED_RE.test(name)) {
    score += 95;
  }
  if (WARM_NAMED_EN_RE.test(name)) {
    score += 82;
  }

  // Prefer clear UK & US English accents for Starlight Academy
  if (lang.startsWith('en-gb')) score += 28;
  else if (lang.startsWith('en-us')) score += 24;
  else if (
    lang.startsWith('en-au') ||
    lang.startsWith('en-ie') ||
    lang.startsWith('en-ca') ||
    lang.startsWith('en-nz')
  ) {
    score += 14;
  } else {
    score += 4;
  }

  // Slight boost for cloud/neural voices when not novelty
  if (!voice.localService && !NOVELTY_ROBOTIC_RE.test(name)) {
    score += 12;
  }

  // Slight preference for female/friendly storyteller tone on Google UK/US
  if (/google uk english female/i.test(name)) score += 6;
  if (/\b(sonia|libby|aria|jenny|samantha|serena|martha)\b/i.test(name)) {
    score += 5;
  }

  return score;
}

function scoreRussianVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name || '';
  const lang = (voice.lang || '').replace('_', '-').toLowerCase();
  if (!lang.startsWith('ru')) return -9999;
  let score = 10;
  if (NOVELTY_ROBOTIC_RE.test(name)) score -= 220;
  if (PREMIUM_NEURAL_RE.test(name)) score += 130;
  if (ENHANCED_RE.test(name)) score += 90;
  if (WARM_NAMED_RU_RE.test(name)) score += 80;
  if (!voice.localService && !NOVELTY_ROBOTIC_RE.test(name)) score += 12;
  return score;
}

function loadPreferences(): VoicePreferences {
  const fallback: VoicePreferences = {
    voiceEnabled: true,
    speedMode: 'normal',
    selectedVoiceURI: 'auto',
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<VoicePreferences>;
    return {
      voiceEnabled:
        typeof parsed.voiceEnabled === 'boolean' ? parsed.voiceEnabled : true,
      speedMode: parsed.speedMode === 'slow' ? 'slow' : 'normal',
      selectedVoiceURI:
        typeof parsed.selectedVoiceURI === 'string' && parsed.selectedVoiceURI
          ? parsed.selectedVoiceURI
          : 'auto',
    };
  } catch {
    return fallback;
  }
}

function savePreferences(prefs: VoicePreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Splits multi-sentence text into natural chunks so long passages never cut off
 * mid-sentence on Chrome/Safari and can pause naturally (~220ms) between sentences.
 */
export function splitIntoSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const matches = cleaned.match(/[^.!?]+[.!?…]*|[^.!?]+$/g);
  if (!matches) return [cleaned];
  return matches.map((s) => s.trim()).filter(Boolean);
}

class VoiceEngine {
  private prefs: VoicePreferences = loadPreferences();
  private enVoices: VoiceOption[] = [];
  private ruVoices: VoiceOption[] = [];
  private voicesChecked = false;
  private platformMuted = false;

  private isSpeaking = false;
  private isDucked = false;
  private speakingGroupId: string | null = null;
  private activeSentenceIndex = -1;

  private speakToken = 0;
  private startTimer: number | null = null;
  private nextChunkTimer: number | null = null;
  private duckReleaseTimer: number | null = null;
  private keepAliveInterval: number | null = null;
  private safetyTimeout: number | null = null;

  private initialized = false;
  private unlocked = false;
  private listeners = new Set<() => void>();
  private cachedSnapshot: VoiceStateSnapshot | null = null;

  private init(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    window.addEventListener('playground-mute', (e: Event) => {
      const customEvent = e as CustomEvent<{muted?: boolean}>;
      if (typeof customEvent.detail?.muted === 'boolean') {
        this.platformMuted = customEvent.detail.muted;
        if (this.platformMuted) {
          this.stop();
        }
        this.emit();
      }
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.isSpeaking) {
          this.stop();
        }
      });
    }

    this.attachFirstGestureUnlock();
    this.loadVoicesWithPolling();
  }

  private attachFirstGestureUnlock(): void {
    if (typeof window === 'undefined' || this.unlocked) return;
    const events = ['pointerdown', 'keydown', 'touchstart', 'click'] as const;
    const unlock = () => {
      if (this.unlocked) return;
      this.unlocked = true;
      gameAudio.resume();
      this.refreshVoices();
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.resume();
        }
      } catch {
        // Ignore unlock errors
      }
      for (const ev of events) {
        window.removeEventListener(ev, unlock);
      }
    };
    for (const ev of events) {
      window.addEventListener(ev, unlock, {passive: true});
    }
  }

  private loadVoicesWithPolling(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.voicesChecked = true;
      this.emit();
      return;
    }

    const synth = window.speechSynthesis;
    const update = () => {
      this.refreshVoices();
    };

    try {
      synth.addEventListener?.('voiceschanged', update);
    } catch {
      // Older Safari fallback
      synth.onvoiceschanged = update;
    }

    update();

    // Polling fallback up to ~2.1s for browsers where voiceschanged is unreliable
    let attempts = 0;
    const maxAttempts = 14;
    const poll = window.setInterval(() => {
      attempts += 1;
      const found = this.refreshVoices();
      if (found || attempts >= maxAttempts) {
        window.clearInterval(poll);
        this.voicesChecked = true;
        this.emit();
      }
    }, 150);
  }

  private refreshVoices(): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    let raw: SpeechSynthesisVoice[] = [];
    try {
      raw = window.speechSynthesis.getVoices?.() ?? [];
    } catch {
      return false;
    }
    if (!raw.length) return false;

    const seenEn = new Set<string>();
    const enList: VoiceOption[] = [];
    const ruList: VoiceOption[] = [];

    for (const v of raw) {
      const lang = (v.lang || '').replace('_', '-').toLowerCase();
      if (lang.startsWith('en')) {
        const key = v.voiceURI || `${v.name}-${v.lang}`;
        if (seenEn.has(key)) continue;
        seenEn.add(key);
        const score = scoreEnglishVoice(v);
        enList.push({
          voiceURI: v.voiceURI || key,
          name: v.name,
          displayName: cleanVoiceDisplayName(v),
          lang: v.lang || 'en-GB',
          regionLabel: formatRegionLabel(v.lang || 'en-GB'),
          score,
          voice: v,
        });
      } else if (lang.startsWith('ru')) {
        const score = scoreRussianVoice(v);
        ruList.push({
          voiceURI: v.voiceURI || `${v.name}-${v.lang}`,
          name: v.name,
          displayName: cleanVoiceDisplayName(v),
          lang: v.lang || 'ru-RU',
          regionLabel: 'RU',
          score,
          voice: v,
        });
      }
    }

    enList.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    ruList.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

    // Filter out clearly novelty voices from UI picker when decent voices exist
    const nonNovelty = enList.filter((v) => v.score > -100);
    this.enVoices = nonNovelty.length > 0 ? nonNovelty : enList;
    this.ruVoices = ruList;
    this.voicesChecked = true;
    this.emit();
    return true;
  }

  private resolveEnglishVoice(): VoiceOption | null {
    if (!this.enVoices.length) {
      this.refreshVoices();
    }
    if (!this.enVoices.length) return null;
    if (this.prefs.selectedVoiceURI !== 'auto') {
      const chosen = this.enVoices.find(
        (v) => v.voiceURI === this.prefs.selectedVoiceURI,
      );
      if (chosen) return chosen;
    }
    return this.enVoices[0] ?? null;
  }

  private resolveRussianVoice(): VoiceOption | null {
    if (!this.ruVoices.length) {
      this.refreshVoices();
    }
    return this.ruVoices[0] ?? null;
  }

  private clearTimers(): void {
    if (this.startTimer !== null) {
      window.clearTimeout(this.startTimer);
      this.startTimer = null;
    }
    if (this.nextChunkTimer !== null) {
      window.clearTimeout(this.nextChunkTimer);
      this.nextChunkTimer = null;
    }
    if (this.keepAliveInterval !== null) {
      window.clearInterval(this.keepAliveInterval);
      this.keepAliveInterval = null;
    }
    if (this.safetyTimeout !== null) {
      window.clearTimeout(this.safetyTimeout);
      this.safetyTimeout = null;
    }
  }

  private engageDucking(): void {
    if (this.duckReleaseTimer !== null) {
      window.clearTimeout(this.duckReleaseTimer);
      this.duckReleaseTimer = null;
    }
    if (!this.isDucked) {
      this.isDucked = true;
      this.emit();
    }
  }

  private scheduleReleaseDucking(): void {
    if (this.duckReleaseTimer !== null) {
      window.clearTimeout(this.duckReleaseTimer);
    }
    this.duckReleaseTimer = window.setTimeout(() => {
      this.duckReleaseTimer = null;
      if (!this.isSpeaking && this.isDucked) {
        this.isDucked = false;
        this.emit();
      }
    }, DUCK_RELEASE_MS);
  }

  private startChromeKeepAlive(): void {
    if (this.keepAliveInterval !== null || typeof window === 'undefined') return;
    // Prevent Chromium 15s utterance hang without disturbing Safari/iOS
    const ua = navigator.userAgent || '';
    const isChromium = /Chrome|Chromium|Edg/i.test(ua) && !/Safari/i.test(ua.replace(/Chrome|Chromium|Edg/gi, ''));
    if (!isChromium) return;
    this.keepAliveInterval = window.setInterval(() => {
      try {
        if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        }
      } catch {
        // Ignore keepalive errors
      }
    }, 9500);
  }

  public stop(): void {
    this.init();
    this.speakToken += 1;
    this.clearTimers();

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }

    const wasSpeaking = this.isSpeaking || this.speakingGroupId !== null || this.activeSentenceIndex !== -1;
    this.isSpeaking = false;
    this.speakingGroupId = null;
    this.activeSentenceIndex = -1;
    this.scheduleReleaseDucking();
    if (wasSpeaking) {
      this.emit();
    }
  }

  public speakSentences(sentences: string[], options: SpeakOptions = {}): void {
    this.init();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!this.prefs.voiceEnabled || this.platformMuted) return;

    const cleanChunks = sentences
      .map((s) => s.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (!cleanChunks.length) return;

    this.speakToken += 1;
    const token = this.speakToken;
    this.clearTimers();

    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }

    const isSlow = options.slow ?? this.prefs.speedMode === 'slow';
    const rate =
      typeof options.rateOverride === 'number'
        ? Math.max(0.55, Math.min(1.25, options.rateOverride))
        : isSlow
          ? SLOW_SPEECH_RATE
          : NORMAL_SPEECH_RATE;

    const langMode = options.lang ?? 'en';
    const chosenVoice =
      langMode === 'ru' ? this.resolveRussianVoice() : this.resolveEnglishVoice();

    this.isSpeaking = true;
    this.speakingGroupId = options.groupId ?? null;
    this.activeSentenceIndex = 0;
    this.engageDucking();
    this.emit();

    const finishQueue = () => {
      if (token !== this.speakToken) return;
      this.clearTimers();
      this.isSpeaking = false;
      this.speakingGroupId = null;
      this.activeSentenceIndex = -1;
      options.onSentenceChange?.(-1);
      options.onDone?.();
      this.scheduleReleaseDucking();
      this.emit();
    };

    const speakChunk = (idx: number) => {
      if (token !== this.speakToken) return;
      if (idx >= cleanChunks.length) {
        finishQueue();
        return;
      }

      this.activeSentenceIndex = idx;
      options.onSentenceChange?.(idx);
      this.emit();

      try {
        const utter = new SpeechSynthesisUtterance(cleanChunks[idx]);
        if (chosenVoice) {
          utter.voice = chosenVoice.voice;
          utter.lang = chosenVoice.lang || (langMode === 'ru' ? 'ru-RU' : 'en-GB');
        } else {
          utter.lang = langMode === 'ru' ? 'ru-RU' : 'en-GB';
        }
        utter.rate = rate;
        utter.pitch = WARM_PITCH;
        utter.volume = 1;

        let settled = false;
        const advance = () => {
          if (settled || token !== this.speakToken) return;
          settled = true;
          if (this.safetyTimeout !== null) {
            window.clearTimeout(this.safetyTimeout);
            this.safetyTimeout = null;
          }
          if (idx + 1 < cleanChunks.length) {
            this.nextChunkTimer = window.setTimeout(() => {
              this.nextChunkTimer = null;
              speakChunk(idx + 1);
            }, SENTENCE_PAUSE_MS);
          } else {
            finishQueue();
          }
        };

        utter.onend = advance;
        utter.onerror = (ev) => {
          // 'interrupted' / 'canceled' happens when a new utterance supersedes us
          if (ev.error === 'interrupted' || ev.error === 'canceled') {
            if (token === this.speakToken) {
              finishQueue();
            }
            return;
          }
          advance();
        };

        // Generous safety timeout so UI never stays stuck speaking if a browser drops onend
        const estMs = Math.max(4500, (cleanChunks[idx].length / Math.max(0.5, rate)) * 165 + 3500);
        this.safetyTimeout = window.setTimeout(() => {
          advance();
        }, estMs);

        window.speechSynthesis.resume();
        window.speechSynthesis.speak(utter);
        this.startChromeKeepAlive();
      } catch {
        finishQueue();
      }
    };

    // Short ~55ms delay after cancel() avoids Chrome/Safari silently swallowing speak()
    this.startTimer = window.setTimeout(() => {
      this.startTimer = null;
      if (token !== this.speakToken) return;
      speakChunk(0);
    }, CANCEL_DELAY_MS);
  }

  public speakText(text: string, options: SpeakOptions = {}): void {
    const chunks = splitIntoSentences(text);
    if (!chunks.length) return;
    this.speakSentences(chunks, options);
  }

  public setVoiceEnabled(enabled: boolean): void {
    this.init();
    this.prefs = {...this.prefs, voiceEnabled: enabled};
    savePreferences(this.prefs);
    if (!enabled) {
      this.stop();
    }
    this.emit();
  }

  public setSpeedMode(mode: SpeechSpeedMode): void {
    this.init();
    this.prefs = {...this.prefs, speedMode: mode};
    savePreferences(this.prefs);
    this.emit();
  }

  public setSelectedVoiceURI(voiceURI: string): void {
    this.init();
    this.prefs = {...this.prefs, selectedVoiceURI: voiceURI || 'auto'};
    savePreferences(this.prefs);
    this.emit();
  }

  public getSnapshot(): VoiceStateSnapshot {
    this.init();
    if (!this.cachedSnapshot) {
      const resolved = this.resolveEnglishVoice();
      this.cachedSnapshot = {
        isSpeaking: this.isSpeaking,
        isDucked: this.isDucked,
        speakingGroupId: this.speakingGroupId,
        activeSentenceIndex: this.activeSentenceIndex,
        voices: this.enVoices,
        voicesChecked: this.voicesChecked,
        hasVoices: this.enVoices.length > 0,
        voiceEnabled: this.prefs.voiceEnabled,
        speedMode: this.prefs.speedMode,
        selectedVoiceURI: this.prefs.selectedVoiceURI,
        resolvedVoiceName: resolved?.displayName ?? 'Системный английский',
      };
    }
    return this.cachedSnapshot;
  }

  public subscribe(listener: () => void): () => void {
    this.init();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    this.cachedSnapshot = null;
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const voiceEngine = new VoiceEngine();

export function speakEnglish(
  text: string,
  rateOrOptions?: number | SpeakOptions,
): void {
  if (typeof rateOrOptions === 'number') {
    const isSlow = rateOrOptions <= 0.78;
    voiceEngine.speakText(text, {slow: isSlow});
  } else {
    voiceEngine.speakText(text, rateOrOptions);
  }
}

export function speakEnglishSentences(
  sentences: string[],
  options?: SpeakOptions,
): void {
  voiceEngine.speakSentences(sentences, options);
}

export function speakSpelledWord(word: string, options?: SpeakOptions): void {
  const letters = word
    .toUpperCase()
    .split('')
    .filter((ch) => /[A-Z]/.test(ch))
    .join(', ');
  const cleanWord = word.toLowerCase();
  voiceEngine.speakSentences([`${letters}.`, `${cleanWord}!`], options);
}

export function stopSpeech(): void {
  voiceEngine.stop();
}

export function useVoiceState(): VoiceStateSnapshot {
  const [snap, setSnap] = useState<VoiceStateSnapshot>(() =>
    voiceEngine.getSnapshot(),
  );
  useEffect(() => {
    setSnap(voiceEngine.getSnapshot());
    return voiceEngine.subscribe(() => {
      setSnap(voiceEngine.getSnapshot());
    });
  }, []);
  return snap;
}

/**
 * Smoothly ducks background music volume down to ~15% while voiceover is active,
 * and glides it back up once speech finishes (after DUCK_RELEASE_MS).
 */
export function useDuckedMusicVolume(
  baseVolume: number,
  isDucked: boolean,
): number {
  const target = isDucked ? baseVolume * 0.15 : baseVolume;
  const [current, setCurrent] = useState(target);

  useEffect(() => {
    let rafId = 0;
    let startTime = 0;
    const durationMs = isDucked ? 180 : 300;
    let startVal = current;

    const step = (ts: number) => {
      if (startTime === 0) {
        startTime = ts;
      }
      const progress = Math.min(1, (ts - startTime) / durationMs);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - progress, 2);
      const next = startVal + (target - startVal) * eased;
      setCurrent(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    if (Math.abs(target - current) < 0.002) {
      setCurrent(target);
      return;
    }

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, isDucked]);

  return Math.max(0, Math.min(1, current));
}
