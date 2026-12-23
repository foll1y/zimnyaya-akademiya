import {
  Clock,
  HelpCircle,
  Home,
  Pause,
  Play,
  RotateCw,
  Shield,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {getConfig, THEME} from './constants';
import {
  CHAPTERS,
  SPEAKING_CARDS,
  speakEnglish,
  stopSpeech,
  useVoiceState,
  voiceEngine,
} from './gameData';
import {formatTime, gameAudio, MenuOverlay} from './utils/helper';

// ============================================================================
// SUBTLE ANIMATED SPEAKING SOUNDWAVE INDICATOR
// ============================================================================
export const SpeakingWaveIcon: React.FC<{active: boolean; className?: string}> = ({
  active,
  className = '',
}) => {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[2px] h-3.5 w-3.5 justify-center ${className}`}>
      <span
        className={`w-[3px] rounded-full bg-amber-300 transition-all ${
          active ? 'h-3 animate-pulse' : 'h-1.5 opacity-60'
        }`}
        style={active ? {animationDuration: '0.55s'} : undefined}
      />
      <span
        className={`w-[3px] rounded-full bg-teal-300 transition-all ${
          active ? 'h-3.5 animate-pulse' : 'h-2.5 opacity-80'
        }`}
        style={
          active
            ? {animationDuration: '0.45s', animationDelay: '0.12s'}
            : undefined
        }
      />
      <span
        className={`w-[3px] rounded-full bg-amber-300 transition-all ${
          active ? 'h-2.5 animate-pulse' : 'h-1.5 opacity-60'
        }`}
        style={
          active
            ? {animationDuration: '0.6s', animationDelay: '0.24s'}
            : undefined
        }
      />
    </span>
  );
};

// ============================================================================
// TEACHER & STUDENT VOICE SETTINGS POPOVER MODAL
// ============================================================================
export interface VoiceSettingsModalProps {
  musicVolume: number;
  musicMuted: boolean;
  sfxVolume: number;
  sfxMuted: boolean;
  onChangeMusicVolume: (v: number) => void;
  onToggleMusicMute: () => void;
  onChangeSfxVolume: (v: number) => void;
  onToggleSfxMute: () => void;
  onClose: () => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  musicVolume,
  musicMuted,
  sfxVolume,
  sfxMuted,
  onChangeMusicVolume,
  onToggleMusicMute,
  onChangeSfxVolume,
  onToggleSfxMute,
  onClose,
}) => {
  const voiceState = useVoiceState();
  const isTesting =
    voiceState.isSpeaking && voiceState.speakingGroupId === 'voice-test';

  const handleTestVoice = () => {
    gameAudio.playCrispClick();
    if (isTesting) {
      stopSpeech();
      return;
    }
    if (!voiceState.voiceEnabled) {
      voiceEngine.setVoiceEnabled(true);
    }
    speakEnglish('Hello! Welcome to Starlight Academy!', {
      groupId: 'voice-test',
    });
  };

  return (
    <MenuOverlay tone="neutral" zIndex={65} backdropClassName="bg-black/80">
      <div
        className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center rounded-2xl border-2 border-teal-400/60 bg-[#101734] text-slate-50 p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-2 shadow-[0_0_45px_rgba(45,212,191,0.28)]"
        style={{fontFamily: THEME.fontBody}}>
        {/* Header */}
        <div className="w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {voiceState.isSpeaking ? (
              <SpeakingWaveIcon active />
            ) : (
              <Volume2 className="text-teal-300 shrink-0" size={20} />
            )}
            <h2
              className="text-xl sm:text-2xl [@media(max-height:450px)]:text-lg font-bold text-amber-300 leading-tight truncate"
              style={{fontFamily: THEME.fontDisplay}}>
              Настройки озвучки
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onClose();
            }}
            aria-label="Закрыть настройки озвучки"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-100 shrink-0">
            <X size={20} />
          </button>
        </div>

        {/* Voiceover On/Off + Speech Speed Toggle */}
        <div className="w-full grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              voiceEngine.setVoiceEnabled(!voiceState.voiceEnabled);
            }}
            className={`min-h-[48px] px-3 py-2 rounded-xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors ${
              voiceState.voiceEnabled
                ? 'bg-teal-900/80 border-teal-300 text-teal-100'
                : 'bg-slate-900 border-rose-400/50 text-rose-200'
            }`}>
            {voiceState.voiceEnabled ? (
              <Volume2 size={16} className="text-teal-300 shrink-0" />
            ) : (
              <VolumeX size={16} className="text-rose-300 shrink-0" />
            )}
            <span>Озвучка: {voiceState.voiceEnabled ? 'Вкл' : 'Выкл'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              voiceEngine.setSpeedMode(
                voiceState.speedMode === 'normal' ? 'slow' : 'normal',
              );
            }}
            className={`min-h-[48px] px-3 py-2 rounded-xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors ${
              voiceState.speedMode === 'slow'
                ? 'bg-sky-900/80 border-sky-300 text-sky-100'
                : 'bg-[#1a254d] hover:bg-[#233266] border-teal-400/35 text-slate-100'
            }`}>
            <span>{voiceState.speedMode === 'slow' ? '🐢' : '⚡'}</span>
            <span>
              {voiceState.speedMode === 'slow'
                ? 'Медленно (0.75×)'
                : 'Обычный (1.0×)'}
            </span>
          </button>
        </div>

        {/* English Voice Selector */}
        <div className="w-full p-3 rounded-xl bg-[#162044] border border-sky-400/30 space-y-1.5">
          <label
            htmlFor="english-voice-select"
            className="text-xs font-extrabold text-sky-200 flex items-center justify-between gap-2">
            <span>Английский голос диктора:</span>
            <span className="text-[10px] font-bold text-teal-300">
              {voiceState.voices.length > 0
                ? `${voiceState.voices.length} доступно`
                : 'Системный'}
            </span>
          </label>
          <select
            id="english-voice-select"
            value={voiceState.selectedVoiceURI}
            onChange={(e) => {
              gameAudio.playCrispClick();
              voiceEngine.setSelectedVoiceURI(e.target.value);
            }}
            className="w-full min-h-[42px] px-3 py-1.5 rounded-lg bg-[#0b1128] border border-teal-400/50 text-white text-xs sm:text-sm font-bold focus:outline-none focus:border-amber-300">
            <option value="auto">
              Авто (лучший: {voiceState.resolvedVoiceName})
            </option>
            {voiceState.voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.displayName}
              </option>
            ))}
          </select>

          {voiceState.voicesChecked && !voiceState.hasVoices && (
            <p className="text-[11px] text-amber-200 bg-amber-950/60 border border-amber-400/40 rounded-lg px-2.5 py-1.5 leading-snug">
              В этом браузере не найдены системные голоса речи — весь текст,
              подсказки и волшебные звуки продолжают работать!
            </p>
          )}
        </div>

        {/* Independent Music & SFX Volume Sliders */}
        <div className="w-full p-3 rounded-xl bg-[#162044] border border-teal-400/25 space-y-2.5">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  onToggleMusicMute();
                }}
                className="flex items-center gap-1.5 text-amber-200 hover:text-amber-100">
                {musicMuted ? (
                  <VolumeX size={15} className="text-rose-300" />
                ) : (
                  <Volume2 size={15} className="text-amber-300" />
                )}
                <span>Музыка (приглушается при речи)</span>
              </button>
              <span className="text-slate-300 tabular-nums">
                {musicMuted ? 'Выкл' : `${Math.round(musicVolume * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={musicMuted ? 0 : Math.round(musicVolume * 100)}
              onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
              aria-label="Громкость музыки"
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <button
                type="button"
                onClick={onToggleSfxMute}
                className="flex items-center gap-1.5 text-teal-200 hover:text-teal-100">
                {sfxMuted ? (
                  <VolumeX size={15} className="text-rose-300" />
                ) : (
                  <Volume2 size={15} className="text-teal-300" />
                )}
                <span>Звуковые эффекты (SFX)</span>
              </button>
              <span className="text-slate-300 tabular-nums">
                {sfxMuted ? 'Выкл' : `${Math.round(sfxVolume * 100)}%`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={sfxMuted ? 0 : Math.round(sfxVolume * 100)}
              onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
              aria-label="Громкость эффектов"
              className="w-full accent-teal-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Test Voice & Close Actions */}
        <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2">
          <button
            type="button"
            autoFocus
            onClick={handleTestVoice}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 via-sky-400 to-amber-300 hover:brightness-110 text-slate-950 font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95">
            {isTesting ? (
              <SpeakingWaveIcon active />
            ) : (
              <Volume2 size={18} />
            )}
            <span>{isTesting ? 'Остановить пробу' : '🔊 Проверить голос'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onClose();
            }}
            className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-[#1a254d] hover:bg-[#233266] border border-slate-500 text-slate-100 font-bold text-sm">
            Готово
          </button>
        </div>
      </div>
    </MenuOverlay>
  );
};

// ============================================================================
// GAME MENU MODAL
// ============================================================================
export interface GameMenuModalProps {
  sfxMuted: boolean;
  musicMuted: boolean;
  assistOn: boolean;
  onResume: () => void;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onToggleAssist: () => void;
  onRetryLevel: () => void;
  onOpenChapterMap: () => void;
  onOpenSpeaking: () => void;
  onOpenHowToPlay: () => void;
  onQuitToMenu: () => void;
}

export const GameMenuModal: React.FC<GameMenuModalProps> = ({
  sfxMuted,
  musicMuted,
  assistOn,
  onResume,
  onToggleSfx,
  onToggleMusic,
  onToggleAssist,
  onRetryLevel,
  onOpenChapterMap,
  onOpenSpeaking,
  onOpenHowToPlay,
  onQuitToMenu,
}) => {
  return (
    <MenuOverlay tone="neutral" zIndex={45}>
      <div
        className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center rounded-2xl border-2 border-teal-400/50 bg-[#101734] text-slate-50 p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[0_0_40px_rgba(45,212,191,0.2)]"
        style={{fontFamily: THEME.fontBody}}>
        <div className="flex items-center gap-2">
          <Sparkles className="text-amber-300 shrink-0" size={22} />
          <h2
            className="text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl font-bold text-amber-300 text-center leading-tight"
            style={{fontFamily: THEME.fontDisplay}}>
            Меню Академии
          </h2>
        </div>

        {/* Primary CTA: full width Resume */}
        <button
          type="button"
          autoFocus
          onClick={() => {
            gameAudio.playCrispClick();
            onResume();
          }}
          className="w-full min-h-[48px] px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-xl bg-gradient-to-r from-teal-400 to-sky-400 hover:from-teal-300 hover:to-sky-300 text-slate-950 font-extrabold text-base sm:text-lg [@media(max-height:450px)]:text-sm flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95">
          <Play size={20} />
          Продолжить
        </button>

        {/* Secondary controls in strict 2-column compact grid */}
        <div className="w-full grid grid-cols-2 gap-2 [@media(max-height:450px)]:gap-1.5">
          <button
            type="button"
            onClick={() => {
              onToggleSfx();
            }}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-[#1a254d] hover:bg-[#233266] border border-teal-400/35 text-slate-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors">
            {sfxMuted ? (
              <VolumeX size={16} className="text-rose-300 shrink-0" />
            ) : (
              <Volume2 size={16} className="text-teal-300 shrink-0" />
            )}
            <span>SFX: {sfxMuted ? 'Выкл' : 'Вкл'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onToggleMusic();
            }}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-[#1a254d] hover:bg-[#233266] border border-teal-400/35 text-slate-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors">
            {musicMuted ? (
              <VolumeX size={16} className="text-rose-300 shrink-0" />
            ) : (
              <Volume2 size={16} className="text-amber-300 shrink-0" />
            )}
            <span>Музыка: {musicMuted ? 'Выкл' : 'Вкл'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onToggleAssist();
            }}
            className={`min-h-[48px] px-3 py-2 rounded-xl border font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors ${
              assistOn
                ? 'bg-emerald-900/80 border-emerald-400 text-emerald-100'
                : 'bg-[#1a254d] hover:bg-[#233266] border-teal-400/35 text-slate-100'
            }`}>
            <Shield size={16} className="shrink-0" />
            <span>Assist: {assistOn ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onRetryLevel();
            }}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-[#1a254d] hover:bg-[#233266] border border-amber-400/35 text-amber-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors">
            <RotateCw size={16} className="shrink-0" />
            <span>Повторить главу</span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onOpenChapterMap();
            }}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-[#1a254d] hover:bg-[#233266] border border-sky-400/35 text-sky-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors">
            <Star size={16} className="shrink-0 text-amber-300" />
            <span>Карта глав</span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onOpenSpeaking();
            }}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-indigo-900/90 hover:bg-indigo-800 border border-purple-400/45 text-purple-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors">
            <span>🎓 Speaking</span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onOpenHowToPlay();
            }}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-[#1a254d] hover:bg-[#233266] border border-teal-400/35 text-slate-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors">
            <HelpCircle size={16} className="shrink-0 text-teal-300" />
            <span>Как играть</span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onQuitToMenu();
            }}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-rose-950/90 hover:bg-rose-900 border border-rose-400/40 text-rose-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors">
            <Home size={16} className="shrink-0" />
            <span>В меню</span>
          </button>
        </div>
      </div>
    </MenuOverlay>
  );
};

// ============================================================================
// HOW TO PLAY MODAL
// ============================================================================
export interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({onClose}) => {
  return (
    <MenuOverlay
      tone="neutral"
      zIndex={60}
      backdropClassName="bg-black/85">
      <div
        className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center rounded-2xl border-2 border-amber-400/50 bg-[#101734] text-slate-100 p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-2 shadow-2xl"
        style={{fontFamily: THEME.fontBody}}>
        <div className="w-full flex items-center justify-between gap-2">
          <h2
            className="text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl font-bold text-amber-300 leading-tight"
            style={{fontFamily: THEME.fontDisplay}}>
            Как играть
          </h2>
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onClose();
            }}
            aria-label="Закрыть"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-100">
            <X size={20} />
          </button>
        </div>

        <div className="w-full space-y-2 text-xs sm:text-sm text-slate-200">
          <div className="p-2.5 rounded-xl bg-[#18234b] border border-teal-400/25">
            <span className="font-extrabold text-teal-300">✦ Пролог и Сцена 1:</span>{' '}
            Заполни анкету волшебника, нажимай на ключевые слова в письме Снежки и лови летящие конверты с зимними словами (тап/клик или клавиши 1–3).
          </div>
          <div className="p-2.5 rounded-xl bg-[#18234b] border border-sky-400/25">
            <span className="font-extrabold text-sky-300">✦ Перрон №7 (Рельсы):</span>{' '}
            Перестраивай тележку между 3 дорожками свайпом влево/вправо, тапом по полосе или клавишами A/D, ←/→, 1–3, чтобы проехать в верную грамматическую арку.
          </div>
          <div className="p-2.5 rounded-xl bg-[#18234b] border border-amber-400/25">
            <span className="font-extrabold text-amber-300">✦ Ярмарка Чудес:</span>{' '}
            Читай рецепт Мастера Элвина и бросай нужные ингредиенты в котёл (но не красный носок!), а затем собери 3 анаграммы для ремонта палочки.
          </div>
          <div className="p-2.5 rounded-xl bg-[#18234b] border border-purple-400/25">
            <span className="font-extrabold text-purple-300">✦ Хрустальный зал и Финал:</span>{' '}
            Выпускай искры по щиту Вьюжика (тап по боссу или Пробел), отвечай на боевые заклинания, читай именное письмо Архимага Альбина и тренируй речь в 🎓 Speaking!
          </div>
        </div>

        <button
          type="button"
          autoFocus
          onClick={() => {
            gameAudio.playCrispClick();
            onClose();
          }}
          className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-300 hover:from-amber-300 hover:to-amber-200 text-slate-950 font-extrabold text-base shadow-lg">
          Понятно! Закрыть
        </button>
      </div>
    </MenuOverlay>
  );
};

// ============================================================================
// CHAPTER MAP MODAL
// ============================================================================
export interface ChapterMapModalProps {
  currentLevel: number;
  completedChapters: number[];
  onSelectChapter: (level: number) => void;
  onClose: () => void;
}

export const ChapterMapModal: React.FC<ChapterMapModalProps> = ({
  currentLevel,
  completedChapters,
  onSelectChapter,
  onClose,
}) => {
  return (
    <MenuOverlay tone="neutral" zIndex={52} backdropClassName="bg-black/80">
      <div
        className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center rounded-2xl border-2 border-sky-400/50 bg-[#101734] text-slate-100 p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-2 shadow-2xl"
        style={{fontFamily: THEME.fontBody}}>
        <div className="w-full flex items-center justify-between gap-2">
          <h2
            className="text-2xl sm:text-3xl [@media(max-height:450px)]:text-xl font-bold text-amber-300 leading-tight"
            style={{fontFamily: THEME.fontDisplay}}>
            Карта глав
          </h2>
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              onClose();
            }}
            aria-label="Закрыть"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-100">
            <X size={20} />
          </button>
        </div>

        <p className="text-xs text-slate-300 text-center w-full">
          Выбери любую главу для повторения или урока с преподавателем:
        </p>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2">
          {CHAPTERS.map((ch) => {
            const done = completedChapters.includes(ch.level);
            const isCurrent = ch.level === currentLevel;
            return (
              <button
                key={ch.level}
                type="button"
                onClick={() => {
                  gameAudio.playConfirmSelect();
                  onSelectChapter(ch.level);
                }}
                className={`min-h-[56px] p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1 ${
                  isCurrent
                    ? 'bg-teal-900/70 border-teal-300 shadow-[0_0_15px_rgba(45,212,191,0.3)]'
                    : 'bg-[#18234b] hover:bg-[#223266] border-slate-600/60'
                }`}>
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className="font-extrabold text-xs sm:text-sm text-amber-200 truncate">
                    {ch.level}. {ch.shortTitle}
                  </span>
                  {done && (
                    <Star
                      size={14}
                      className="text-amber-400 fill-amber-400 shrink-0"
                    />
                  )}
                </div>
                <span className="text-[11px] text-slate-200 leading-snug line-clamp-2">
                  {ch.subtitleRu}
                </span>
                <span className="text-[10px] font-bold text-teal-300">
                  {ch.skillTag}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            gameAudio.playCrispClick();
            onClose();
          }}
          className="w-full min-h-[48px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-500 text-slate-100 font-bold text-sm">
          Назад
        </button>
      </div>
    </MenuOverlay>
  );
};

// ============================================================================
// SPEAKING MODAL (Teacher Mode)
// ============================================================================
export interface SpeakingModalProps {
  onClose: () => void;
}

export const SpeakingModal: React.FC<SpeakingModalProps> = ({onClose}) => {
  const voiceState = useVoiceState();
  const defaultSec = getConfig('speakingTimerSeconds') as number;
  const [cardIndex, setCardIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(defaultSec);
  const [timerRunning, setTimerRunning] = useState(false);

  const card = SPEAKING_CARDS[cardIndex] ?? SPEAKING_CARDS[0];
  const isSpeakingCard =
    voiceState.isSpeaking && voiceState.speakingGroupId === 'speaking-card';

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          gameAudio.playPowerupChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const switchCard = (delta: number) => {
    gameAudio.playCrispClick();
    stopSpeech();
    setCardIndex(
      (prev) => (prev + delta + SPEAKING_CARDS.length) % SPEAKING_CARDS.length,
    );
    setSecondsLeft(defaultSec);
    setTimerRunning(false);
  };

  const pct = Math.max(
    0,
    Math.min(100, (secondsLeft / Math.max(1, defaultSec)) * 100),
  );

  return (
    <MenuOverlay tone="neutral" zIndex={55} backdropClassName="bg-black/85">
      <div
        className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center rounded-2xl border-2 border-purple-400/60 bg-[#111838] text-slate-50 p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-2 shadow-[0_0_40px_rgba(168,85,247,0.28)]"
        style={{fontFamily: THEME.fontBody}}>
        <div className="w-full flex items-center justify-between gap-2">
          <div>
            <h2
              className="text-xl sm:text-2xl font-bold text-amber-300 leading-tight"
              style={{fontFamily: THEME.fontDisplay}}>
              🎓 Speaking Club
            </h2>
            <p className="text-[11px] text-purple-200">
              Карточка {cardIndex + 1} из {SPEAKING_CARDS.length} • Режим учителя
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              stopSpeech();
              onClose();
            }}
            aria-label="Закрыть"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 flex items-center justify-center text-slate-100">
            <X size={20} />
          </button>
        </div>

        {/* Question Card */}
        <div className="w-full rounded-xl bg-gradient-to-b from-[#1c2757] to-[#141c40] border border-teal-400/40 p-3.5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="text-base sm:text-lg font-extrabold text-white leading-snug">
              {card.questionEn}
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  if (isSpeakingCard) {
                    stopSpeech();
                  } else {
                    speakEnglish(card.questionEn, {groupId: 'speaking-card'});
                  }
                }}
                aria-label="Прослушать вопрос"
                className={`min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center transition-colors ${
                  isSpeakingCard
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-teal-500/25 hover:bg-teal-500/40 border-teal-300/60 text-teal-200'
                }`}>
                {isSpeakingCard ? (
                  <SpeakingWaveIcon active />
                ) : (
                  <Volume2 size={20} />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  speakEnglish(card.questionEn, {
                    slow: true,
                    groupId: 'speaking-card',
                  });
                }}
                aria-label="Прослушать медленно"
                title="Медленно"
                className="min-w-[40px] min-h-[44px] rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/60 flex items-center justify-center text-base">
                🐢
              </button>
            </div>
          </div>
          <p className="text-xs text-slate-300">{card.questionRu}</p>
          <div className="pt-1.5 border-t border-slate-600/50 space-y-1">
            <p className="text-xs font-bold text-amber-200">
              Начни ответ так:{' '}
              <span className="italic text-white">{card.starterEn}</span>
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {card.keywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    speakEnglish(kw, {groupId: 'speaking-kw'});
                  }}
                  className="px-2 py-0.5 rounded-full bg-indigo-950/90 border border-sky-400/40 text-[11px] font-bold text-sky-200 hover:bg-sky-900/60">
                  🔊 {kw}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 60-Second Timer */}
        <div className="w-full rounded-xl bg-[#0d132e] border border-slate-700 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-amber-300 font-extrabold text-base">
              <Clock size={18} />
              <span>{formatTime(secondsLeft)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  if (secondsLeft === 0) setSecondsLeft(defaultSec);
                  setTimerRunning((r) => !r);
                }}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-xs flex items-center gap-1">
                {timerRunning ? <Pause size={14} /> : <Play size={14} />}
                {timerRunning ? 'Пауза' : 'Старт'}
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setTimerRunning(false);
                  setSecondsLeft(defaultSec);
                }}
                className="min-h-[40px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-xs flex items-center gap-1">
                <RotateCw size={14} />
                Сброс
              </button>
            </div>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-400 via-sky-400 to-amber-300 transition-all duration-300"
              style={{width: `${pct}%`}}
            />
          </div>
        </div>

        {/* Card Navigation */}
        <div className="w-full grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => switchCard(-1)}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-[#1a254d] hover:bg-[#25356b] border border-sky-400/40 text-sky-100 font-bold text-sm">
            ← Предыдущая
          </button>
          <button
            type="button"
            onClick={() => switchCard(1)}
            className="min-h-[48px] px-3 py-2 rounded-xl bg-[#1a254d] hover:bg-[#25356b] border border-sky-400/40 text-sky-100 font-bold text-sm">
            Следующая →
          </button>
        </div>
      </div>
    </MenuOverlay>
  );
};
