import {
  RotateCw,
  Shield,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import React from 'react';
import {ASSETS_MANIFEST, THEME} from './constants';
import {
  buildAlbinLetterSentences,
  COLOUR_PRESETS,
  FINALE_TF_QUESTIONS,
  formatGapSentenceForSpeech,
  GapQuestion,
  GuildInfo,
  PROLOGUE_LETTER,
  SCENE3_ANAGRAMS,
  SCENE3_INGREDIENTS,
  SCENE3_RECIPE_SENTENCES,
  speakEnglish,
  speakEnglishSentences,
  STARLIGHT_GUILDS,
  stopSpeech,
  useVoiceState,
  WizardProfile,
} from './gameData';
import {gameAudio} from './utils/helper';

// Helper to render styled recipe sentence with inline ingredient colors
function renderRecipeSentence(sentence: string, idx: number): React.ReactNode {
  if (idx === 1) {
    return (
      <>
        Put a <span className="text-emerald-300 font-black">green apple</span>{' '}
        into the cauldron.
      </>
    );
  }
  if (idx === 2) {
    return (
      <>
        Add <span className="text-amber-300 font-black">two golden stars</span>{' '}
        and a <span className="text-sky-300 font-black">blue snowflake</span>.
      </>
    );
  }
  if (idx === 3) {
    return (
      <span className="text-rose-300 underline font-black">{sentence}</span>
    );
  }
  return sentence;
}

// ============================================================================
// PROLOGUE OVERLAY (Level 1: Wizard Profile + Snowy's Letter & Turquoise Seal)
// ============================================================================
export interface PrologueOverlayProps {
  subPhase: 'profile' | 'letter';
  profile: WizardProfile;
  onChangeProfile: (next: WizardProfile) => void;
  onGoToLetter: () => void;
  foundKeywords: string[];
  onClickKeyword: (kw: string) => void;
  onCompletePrologue: () => void;
}

export const PrologueOverlay: React.FC<PrologueOverlayProps> = ({
  subPhase,
  profile,
  onChangeProfile,
  onGoToLetter,
  foundKeywords,
  onClickKeyword,
  onCompletePrologue,
}) => {
  const voiceState = useVoiceState();
  const selectedGuild =
    STARLIGHT_GUILDS.find((g) => g.id === profile.guildId) ??
    STARLIGHT_GUILDS[0];

  const safeName = profile.name.trim() || 'Leo';
  const safeAge = profile.age.trim() || '9';
  const safeColour = profile.color.trim() || 'turquoise';

  const profileSentences = [
    `My name is ${safeName}.`,
    `I am ${safeAge} years old.`,
    `My favourite colour is ${safeColour}.`,
  ];

  const isReadingProfile =
    voiceState.isSpeaking && voiceState.speakingGroupId === 'prologue-profile';
  const activeProfileIdx = isReadingProfile
    ? voiceState.activeSentenceIndex
    : -1;

  const speakFullProfile = (slow = false) => {
    gameAudio.playCrispClick();
    if (isReadingProfile && !slow) {
      stopSpeech();
      return;
    }
    speakEnglishSentences(profileSentences, {
      slow,
      groupId: 'prologue-profile',
    });
  };

  if (subPhase === 'profile') {
    return (
      <div className="absolute inset-0 z-20 flex items-center justify-center p-2 sm:p-4 pointer-events-none">
        <div
          className="pointer-events-auto w-full max-w-2xl max-h-full overflow-y-auto touch-auto rounded-2xl border-2 border-teal-300/60 bg-[#0f1735]/94 backdrop-blur-md text-slate-50 p-3 sm:p-5 shadow-[0_0_40px_rgba(14,22,56,0.9)] space-y-2.5 sm:space-y-3"
          style={{fontFamily: THEME.fontBody}}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-400/25 pb-2">
            <div>
              <h2
                className="text-lg sm:text-2xl font-bold text-amber-300 leading-tight"
                style={{fontFamily: THEME.fontDisplay}}>
                Пролог: Анкета волшебника
              </h2>
              <p className="text-[11px] sm:text-xs text-teal-200">
                Представься на английском и выбери свой Орден Академии!
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => speakFullProfile(false)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 transition-colors ${
                  isReadingProfile
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-teal-500/25 hover:bg-teal-500/40 border-teal-300/60 text-teal-100'
                }`}>
                <Volume2 size={15} />
                <span>{isReadingProfile ? 'Стоп' : 'Все 3 фразы'}</span>
              </button>
              <button
                type="button"
                onClick={() => speakFullProfile(true)}
                aria-label="Слушать медленно"
                title="Медленно"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-300/50 text-sky-100 text-sm flex items-center justify-center">
                🐢
              </button>
            </div>
          </div>

          {/* 3 English introduction sentences */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div
              className={`p-2.5 rounded-xl border space-y-1.5 transition-all ${
                activeProfileIdx === 0
                  ? 'bg-teal-950/90 border-amber-300 ring-2 ring-amber-300/60'
                  : 'bg-[#17234b] border-sky-400/30'
              }`}>
              <div className="flex items-center justify-between gap-1">
                <label className="text-xs font-extrabold text-sky-200">
                  1. My name is...
                </label>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    speakEnglish(profileSentences[0], {
                      groupId: 'prologue-s1',
                    });
                  }}
                  aria-label="Озвучить имя"
                  className="px-2 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/45 border border-sky-300/40 text-sky-100 text-[11px] font-bold flex items-center gap-1">
                  <Volume2 size={13} />
                  <span>Озвучить</span>
                </button>
              </div>
              <input
                type="text"
                maxLength={18}
                value={profile.name}
                onChange={(e) =>
                  onChangeProfile({...profile, name: e.target.value})
                }
                placeholder="Leo"
                className="w-full px-3 py-1.5 rounded-lg bg-[#0c132d] border border-teal-400/40 text-white font-bold text-sm focus:outline-none focus:border-amber-300"
              />
            </div>

            <div
              className={`p-2.5 rounded-xl border space-y-1.5 transition-all ${
                activeProfileIdx === 1
                  ? 'bg-teal-950/90 border-amber-300 ring-2 ring-amber-300/60'
                  : 'bg-[#17234b] border-sky-400/30'
              }`}>
              <div className="flex items-center justify-between gap-1">
                <label className="text-xs font-extrabold text-sky-200">
                  2. I am ... years old.
                </label>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    speakEnglish(profileSentences[1], {
                      groupId: 'prologue-s2',
                    });
                  }}
                  aria-label="Озвучить возраст"
                  className="px-2 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/45 border border-sky-300/40 text-sky-100 text-[11px] font-bold flex items-center gap-1">
                  <Volume2 size={13} />
                  <span>Озвучить</span>
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                {['7', '8', '9', '10', '11'].map((ageVal) => (
                  <button
                    key={ageVal}
                    type="button"
                    onClick={() => {
                      gameAudio.playCrispClick();
                      onChangeProfile({...profile, age: ageVal});
                      speakEnglish(`I am ${ageVal} years old.`, {
                        groupId: 'prologue-s2',
                      });
                    }}
                    className={`flex-1 min-h-[34px] rounded-lg font-extrabold text-xs border transition-colors ${
                      profile.age === ageVal
                        ? 'bg-amber-400 text-slate-950 border-amber-200'
                        : 'bg-[#0c132d] text-slate-200 border-slate-600 hover:border-teal-300'
                    }`}>
                    {ageVal}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Favourite colour */}
          <div
            className={`p-2.5 rounded-xl border space-y-1.5 transition-all ${
              activeProfileIdx === 2
                ? 'bg-teal-950/90 border-amber-300 ring-2 ring-amber-300/60'
                : 'bg-[#17234b] border-sky-400/30'
            }`}>
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-extrabold text-sky-200">
                3. My favourite colour is{' '}
                <span className="text-amber-300">{profile.color}</span>.
              </span>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  speakEnglish(profileSentences[2], {
                    groupId: 'prologue-s3',
                  });
                }}
                aria-label="Озвучить любимый цвет"
                className="px-2 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/45 border border-sky-300/40 text-sky-100 text-[11px] font-bold flex items-center gap-1">
                <Volume2 size={13} />
                <span>Озвучить</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COLOUR_PRESETS.map((c) => (
                <button
                  key={c.en}
                  type="button"
                  onClick={() => {
                    gameAudio.playCrispClick();
                    onChangeProfile({...profile, color: c.en});
                    speakEnglish(`My favourite colour is ${c.en}.`, {
                      groupId: 'prologue-s3',
                    });
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-transform active:scale-95 ${
                    profile.color === c.en
                      ? 'bg-white text-slate-950 border-amber-300 shadow'
                      : 'bg-[#0c132d] text-slate-200 border-slate-600 hover:border-slate-400'
                  }`}>
                  <span
                    className="w-3 h-3 rounded-full inline-block border border-white/50"
                    style={{backgroundColor: c.hex}}
                  />
                  <span>{c.en}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 4 Starlight Guilds */}
          <div className="space-y-1.5">
            <span className="text-xs font-extrabold text-amber-200">
              Выбери свой Орден Академии Звёздного Света:
            </span>
            <div className="grid grid-cols-2 gap-2">
              {STARLIGHT_GUILDS.map((g) => {
                const active = g.id === selectedGuild.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      gameAudio.playConfirmSelect();
                      onChangeProfile({...profile, guildId: g.id});
                    }}
                    className={`p-2 rounded-xl border-2 text-left bg-gradient-to-br transition-all ${g.badgeBg} ${
                      active
                        ? 'ring-2 ring-amber-300 scale-[1.01] shadow-lg'
                        : 'opacity-80 hover:opacity-100'
                    }`}>
                    <div className="flex items-center gap-1.5">
                      <span className="text-base" style={{color: g.color}}>
                        {g.symbol}
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-white leading-tight">
                        {g.nameRu}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300 mt-0.5">
                      {g.mottoRu}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              gameAudio.playPowerupChime();
              onGoToLetter();
            }}
            className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 via-sky-400 to-amber-300 hover:brightness-110 text-slate-950 font-extrabold text-sm sm:text-base shadow-xl transition-transform active:scale-95">
            Открыть конверт от совы Снежки →
          </button>
        </div>
      </div>
    );
  }

  // Phase 1B: Snowy's Letter + Turquoise Star-Compass Wax Seal
  const allFound = foundKeywords.length >= PROLOGUE_LETTER.length;
  const letterSentences = PROLOGUE_LETTER.map(
    (s) => `${s.before}${s.keyword}${s.after}`,
  );
  const isReadingLetter =
    voiceState.isSpeaking && voiceState.speakingGroupId === 'prologue-letter';
  const activeLetterIdx = isReadingLetter ? voiceState.activeSentenceIndex : -1;

  const speakLetter = (slow = false) => {
    gameAudio.playCrispClick();
    if (isReadingLetter && !slow) {
      stopSpeech();
      return;
    }
    speakEnglishSentences(letterSentences, {
      slow,
      groupId: 'prologue-letter',
    });
  };

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-2 sm:p-4 pointer-events-none">
      <div
        className="pointer-events-auto w-full max-w-xl max-h-full overflow-y-auto touch-auto rounded-2xl border-2 border-amber-400/70 bg-[#fef7e0] text-[#271e3d] p-4 sm:p-6 shadow-[0_0_45px_rgba(45,212,191,0.35)] space-y-3"
        style={{fontFamily: THEME.fontBody}}>
        <div className="flex items-center justify-between gap-2 border-b border-amber-700/20 pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={ASSETS_MANIFEST.item_envelope}
              alt="Starlight Letter"
              className="w-11 h-auto object-contain drop-shadow shrink-0"
            />
            <div className="min-w-0">
              <h2
                className="text-lg sm:text-2xl font-bold text-[#1b2b59] leading-tight"
                style={{fontFamily: THEME.fontDisplay}}>
                Письмо от совы Снежки
              </h2>
              <p className="text-[11px] sm:text-xs font-bold text-teal-800">
                Нажми на 3 волшебных слова, чтобы открыть бирюзовую печать!
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => speakLetter(false)}
              className={`min-h-[42px] px-3 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow transition-colors ${
                isReadingLetter
                  ? 'bg-amber-600 text-white'
                  : 'bg-teal-700 hover:bg-teal-600 text-white'
              }`}
              aria-label="Слушать письмо">
              <Volume2 size={17} />
              <span className="hidden sm:inline">
                {isReadingLetter ? 'Стоп' : 'Слушать'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => speakLetter(true)}
              aria-label="Слушать письмо медленно"
              title="Медленно"
              className="min-w-[40px] min-h-[42px] rounded-xl bg-amber-200 hover:bg-amber-300 border border-amber-500/60 text-slate-900 text-sm flex items-center justify-center shadow">
              🐢
            </button>
          </div>
        </div>

        {/* 3 interactive sentences with active narration highlight */}
        <div className="space-y-2.5 text-sm sm:text-lg leading-relaxed font-semibold">
          {PROLOGUE_LETTER.map((item, idx) => {
            const isFound = foundKeywords.includes(item.keyword);
            const isSpokenNow = activeLetterIdx === idx;
            return (
              <p
                key={item.keyword}
                className={`p-2.5 rounded-xl border-2 transition-all ${
                  isSpokenNow
                    ? 'bg-teal-100 border-teal-500 shadow-md ring-2 ring-amber-400/70'
                    : 'bg-amber-100/70 border-amber-300/70'
                }`}>
                <span>{item.before}</span>
                <button
                  type="button"
                  onClick={() => onClickKeyword(item.keyword)}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 mx-0.5 rounded-lg font-extrabold border-2 transition-all ${
                    isFound
                      ? 'bg-teal-600 text-white border-teal-300 shadow-inner'
                      : 'bg-amber-300 hover:bg-amber-200 text-[#1b2b59] border-teal-600 animate-pulse shadow-md'
                  }`}>
                  <span>{item.keyword}</span>
                  {isFound && <span>✦</span>}
                </button>
                <span>{item.after}</span>
                <span className="ml-2 text-xs text-slate-600 font-bold">
                  ({item.ruHint})
                </span>
              </p>
            );
          })}
        </div>

        {/* Turquoise Eight-Pointed Star-Compass Wax Seal Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center border-2 shadow-lg transition-all ${
                allFound
                  ? 'bg-gradient-to-br from-amber-300 to-teal-400 border-white scale-110'
                  : 'bg-gradient-to-br from-teal-500 to-cyan-700 border-teal-200'
              }`}>
              {/* Custom 8-pointed turquoise star-compass emblem */}
              <svg viewBox="0 0 40 40" className="w-8 h-8">
                <polygon
                  points="20,2 24,14 36,10 26,20 38,20 26,24 30,36 20,26 10,36 14,24 2,20 14,16 10,4 20,14"
                  fill={allFound ? '#fffbeb' : '#fcd34d'}
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
                <circle cx="20" cy="20" r="3.5" fill="#14b8a6" />
              </svg>
            </div>
            <div>
              <div className="text-xs sm:text-sm font-extrabold text-[#1b2b59]">
                Бирюзовая печать: {foundKeywords.length} / {PROLOGUE_LETTER.length}
              </div>
              <div className="text-[11px] text-teal-800 font-bold">
                {allFound
                  ? 'Печать открыта! Добро пожаловать в Академию!'
                  : 'Нажимай на подсвеченные слова в письме'}
              </div>
            </div>
          </div>

          {allFound && (
            <button
              type="button"
              autoFocus
              onClick={() => {
                stopSpeech();
                onCompletePrologue();
              }}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-indigo-700 hover:brightness-110 text-white font-extrabold text-sm sm:text-base shadow-lg">
              В Снежный переулок →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SCENE 1 DOOR MINI-TEST OVERLAY (Level 2, Phase B)
// ============================================================================
export interface DoorQuizOverlayProps {
  questionIndex: number;
  totalQuestions: number;
  question: GapQuestion;
  feedback: string | null;
  onAnswer: (option: string) => void;
}

export const DoorQuizOverlay: React.FC<DoorQuizOverlayProps> = ({
  questionIndex,
  totalQuestions,
  question,
  feedback,
  onAnswer,
}) => {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-2 sm:p-4 pointer-events-none">
      <div
        className="pointer-events-auto w-full max-w-lg max-h-full overflow-y-auto touch-auto rounded-2xl border-2 border-amber-400/70 bg-[#10183a]/94 backdrop-blur-md text-white p-4 sm:p-5 shadow-2xl space-y-3"
        style={{fontFamily: THEME.fontBody}}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-extrabold text-teal-300">
              Волшебная дверь • Вопрос {questionIndex + 1} / {totalQuestions}
            </span>
            <h3
              className="text-lg sm:text-2xl font-bold text-amber-300"
              style={{fontFamily: THEME.fontDisplay}}>
              Вставь нужное слово!
            </h3>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                speakEnglish(formatGapSentenceForSpeech(question.sentence), {
                  groupId: 'scene1-door',
                });
              }}
              aria-label="Повторить предложение"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-teal-500/25 hover:bg-teal-500/40 border border-teal-300/60 flex items-center justify-center text-teal-200">
              <Volume2 size={20} />
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                speakEnglish(formatGapSentenceForSpeech(question.sentence), {
                  slow: true,
                  groupId: 'scene1-door',
                });
              }}
              aria-label="Медленно"
              title="Медленно"
              className="min-w-[42px] min-h-[44px] rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/60 flex items-center justify-center text-base">
              🐢
            </button>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#1b2759] border border-sky-400/40 text-center text-base sm:text-xl font-extrabold text-white">
          {question.sentence}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {question.options.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              onClick={() => onAnswer(opt)}
              className="min-h-[52px] px-3 py-2.5 rounded-xl bg-gradient-to-b from-teal-400 to-sky-500 hover:from-teal-300 hover:to-sky-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-1">
              <span className="text-xs opacity-70">{idx + 1}.</span>
              <span>{opt}</span>
            </button>
          ))}
        </div>

        {feedback && (
          <div className="p-2 rounded-xl bg-amber-950/90 border border-amber-400/60 text-amber-200 text-xs sm:text-sm font-bold text-center">
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// SCENE 3 WONDER MARKET OVERLAY (Level 4: Potion Brewing + Wand Anagrams)
// ============================================================================
export interface Scene3OverlayProps {
  subPhase: 'potion' | 'anagram';
  collected: Record<string, number>;
  feedback: string | null;
  assistOn: boolean;
  onTossIngredient: (
    id: 'green_apple' | 'golden_star' | 'blue_snowflake' | 'red_sock',
  ) => void;
  anagramIndex: number;
  builtLetters: number[];
  onPickLetterIndex: (idx: number) => void;
  onClearLetters: () => void;
}

export const Scene3Overlay: React.FC<Scene3OverlayProps> = ({
  subPhase,
  collected,
  feedback,
  assistOn,
  onTossIngredient,
  anagramIndex,
  builtLetters,
  onPickLetterIndex,
  onClearLetters,
}) => {
  const voiceState = useVoiceState();
  const isReadingRecipe =
    voiceState.isSpeaking && voiceState.speakingGroupId === 'scene3-recipe';
  const activeRecipeIdx = isReadingRecipe ? voiceState.activeSentenceIndex : -1;

  const speakRecipe = (slow = false) => {
    gameAudio.playCrispClick();
    if (isReadingRecipe && !slow) {
      stopSpeech();
      return;
    }
    speakEnglishSentences(SCENE3_RECIPE_SENTENCES, {
      slow,
      groupId: 'scene3-recipe',
    });
  };

  if (subPhase === 'potion') {
    return (
      <div className="absolute inset-0 z-20 flex flex-col justify-between p-2 sm:p-3 pointer-events-none">
        {/* Top Recipe Card with Master Elvin & 4-sentence live highlight */}
        <div
          className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border-2 border-amber-400/60 bg-[#13193b]/92 backdrop-blur-md text-white px-3 py-2 sm:px-4 sm:py-2.5 shadow-xl flex items-center gap-2.5 sm:gap-3"
          style={{fontFamily: THEME.fontBody}}>
          <img
            src={ASSETS_MANIFEST.portrait_elvin}
            alt="Master Elvin"
            className="w-11 sm:w-14 h-auto object-contain shrink-0 drop-shadow"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[11px] font-extrabold text-amber-300">
                Мастер Элвин • Рецепт звёздного зелья:
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => speakRecipe(false)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors ${
                    isReadingRecipe
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-teal-500/25 hover:bg-teal-500/40 border-teal-300/60 text-teal-100'
                  }`}>
                  <Volume2 size={14} />
                  <span>{isReadingRecipe ? 'Стоп' : 'Слушать'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakRecipe(true)}
                  aria-label="Слушать рецепт медленно"
                  title="Медленно"
                  className="px-2 py-1 rounded-lg bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/60 text-xs">
                  🐢
                </button>
              </div>
            </div>
            <p className="text-xs sm:text-sm font-bold text-slate-100 leading-snug mt-1">
              {SCENE3_RECIPE_SENTENCES.map((sentence, idx) => (
                <span
                  key={idx}
                  className={`inline transition-all rounded px-0.5 ${
                    activeRecipeIdx === idx
                      ? 'bg-amber-400/30 ring-1 ring-amber-300 text-white'
                      : ''
                  }`}>
                  {renderRecipeSentence(sentence, idx)}{' '}
                </span>
              ))}
            </p>
            {feedback && (
              <p className="text-[11px] sm:text-xs font-extrabold text-amber-300 mt-1">
                {feedback}
              </p>
            )}
          </div>
        </div>

        {/* Bottom Ingredient Tray (leaves center cauldron completely visible!) */}
        <div
          className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border border-teal-400/45 bg-[#0e1533]/90 backdrop-blur-md p-2 sm:p-2.5 shadow-2xl"
          style={{fontFamily: THEME.fontBody}}>
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
            {SCENE3_INGREDIENTS.map((ing) => {
              const count = collected[ing.id] ?? 0;
              const isDone = !ing.forbidden && count >= ing.needed;
              return (
                <button
                  key={ing.id}
                  type="button"
                  disabled={isDone}
                  onClick={() => onTossIngredient(ing.id)}
                  className={`min-h-[68px] sm:min-h-[82px] p-1.5 sm:p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 ${
                    isDone
                      ? 'bg-emerald-950/80 border-emerald-400/70 opacity-70'
                      : ing.forbidden && assistOn
                        ? 'bg-rose-950/60 border-rose-400/70 hover:bg-rose-900/70'
                        : 'bg-[#1a2550] hover:bg-[#24346e] border-teal-300/45 hover:border-amber-300'
                  }`}>
                  <img
                    src={ASSETS_MANIFEST[ing.assetKey]}
                    alt={ing.labelEn}
                    className="h-9 sm:h-11 w-auto object-contain drop-shadow"
                  />
                  <span className="text-[10px] sm:text-xs font-extrabold text-white leading-tight text-center">
                    {ing.labelEn}
                  </span>
                  {!ing.forbidden ? (
                    <span className="text-[10px] font-bold text-teal-300">
                      {count} / {ing.needed} {isDone ? '✓' : ''}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-rose-300">
                      {assistOn ? 'Осторожно!' : 'Добавить?'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Phase 4B: Wand Repair — 3 Anagrams
  const puzzle = SCENE3_ANAGRAMS[anagramIndex] ?? SCENE3_ANAGRAMS[0];
  const currentWord = builtLetters.map((i) => puzzle.scrambled[i]).join('');

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end p-2 sm:p-4 pointer-events-none">
      <div
        className="pointer-events-auto mx-auto w-full max-w-lg rounded-2xl border-2 border-teal-300/60 bg-[#101737]/93 backdrop-blur-md text-white p-3.5 sm:p-5 shadow-2xl space-y-3"
        style={{fontFamily: THEME.fontBody}}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={ASSETS_MANIFEST[puzzle.assetKey]}
              alt={puzzle.word}
              className="h-11 w-auto object-contain drop-shadow shrink-0"
            />
            <div className="min-w-0">
              <span className="text-[11px] font-extrabold text-teal-300 uppercase">
                Ремонт палочки • Слово {anagramIndex + 1} /{' '}
                {SCENE3_ANAGRAMS.length}
              </span>
              <h3
                className="text-lg sm:text-xl font-bold text-amber-300 leading-tight"
                style={{fontFamily: THEME.fontDisplay}}>
                Собери слово ({puzzle.ruHint})
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                speakEnglish(puzzle.word.toLowerCase(), {
                  groupId: 'scene3-anagram',
                });
              }}
              aria-label="Произнести слово"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-teal-500/25 hover:bg-teal-500/40 border border-teal-300/60 flex items-center justify-center text-teal-200">
              <Volume2 size={20} />
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                speakEnglish(puzzle.word.toLowerCase(), {
                  slow: true,
                  groupId: 'scene3-anagram',
                });
              }}
              aria-label="Произнести медленно"
              title="Медленно"
              className="min-w-[42px] min-h-[44px] rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/60 flex items-center justify-center text-base">
              🐢
            </button>
          </div>
        </div>

        {/* Built Slots */}
        <div className="flex items-center justify-center gap-2">
          {puzzle.word.split('').map((_, slotIdx) => {
            const char = currentWord[slotIdx] ?? '';
            return (
              <div
                key={slotIdx}
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-black transition-all ${
                  char
                    ? 'bg-teal-500/30 border-amber-300 text-amber-200 shadow'
                    : 'bg-[#0b1129] border-slate-600 text-slate-500'
                }`}>
                {char || '_'}
              </div>
            );
          })}
          <button
            type="button"
            onClick={onClearLetters}
            aria-label="Очистить"
            className="min-w-[44px] min-h-[48px] px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-500 text-slate-200 flex items-center justify-center">
            <RotateCw size={18} />
          </button>
        </div>

        {/* Scrambled Letter Tiles */}
        <div className="flex items-center justify-center gap-2.5">
          {puzzle.scrambled.map((letter, idx) => {
            const used = builtLetters.includes(idx);
            return (
              <button
                key={`${letter}-${idx}`}
                type="button"
                disabled={used}
                onClick={() => onPickLetterIndex(idx)}
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl font-black text-2xl border-2 transition-all active:scale-95 ${
                  used
                    ? 'bg-slate-900/60 border-slate-700 text-slate-600 scale-90'
                    : 'bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 border-white shadow-lg'
                }`}>
                {letter}
              </button>
            );
          })}
        </div>

        {feedback && (
          <p className="text-xs sm:text-sm font-bold text-center text-amber-300">
            {feedback}
          </p>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// SCENE 4 BOSS OVERLAY (Level 5: Frostimp Shield Bar, Cast Button & Spell Blitz)
// ============================================================================
export interface Scene4BossOverlayProps {
  shieldHp: number;
  maxShieldHp: number;
  activeSpell: GapQuestion | null;
  spellIndex: number;
  feedback: string | null;
  onCastSpark: () => void;
  onAnswerSpell: (opt: string) => void;
}

export const Scene4BossOverlay: React.FC<Scene4BossOverlayProps> = ({
  shieldHp,
  maxShieldHp,
  activeSpell,
  spellIndex,
  feedback,
  onCastSpark,
  onAnswerSpell,
}) => {
  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between p-2 sm:p-3 pointer-events-none">
      {/* Top Boss Ice Shield Bar */}
      <div
        className="pointer-events-none mx-auto w-full max-w-md rounded-xl border border-cyan-300/50 bg-[#0d1533]/88 px-3 py-1.5 shadow-lg"
        style={{fontFamily: THEME.fontBody}}>
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span className="text-cyan-200 flex items-center gap-1">
            <Shield size={14} className="text-cyan-300" />
            Ледяной щит Вьюжика
          </span>
          <span className="text-amber-300">
            {shieldHp} / {maxShieldHp} HP
          </span>
        </div>
        <div
          className="mt-1 grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, maxShieldHp)}, minmax(0, 1fr))`,
          }}>
          {Array.from({length: maxShieldHp}).map((_, i) => (
            <div
              key={i}
              className={`h-2.5 rounded-full transition-all ${
                i < shieldHp
                  ? 'bg-gradient-to-r from-cyan-400 to-purple-400 shadow-[0_0_8px_rgba(56,189,248,0.7)]'
                  : 'bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Spell Blitz Modal (triggers every 2 wand hits) */}
      {activeSpell ? (
        <div className="pointer-events-auto mx-auto w-full max-w-lg rounded-2xl border-2 border-amber-300/80 bg-[#12193d]/95 backdrop-blur-md text-white p-4 shadow-[0_0_35px_rgba(252,211,77,0.35)] space-y-3 my-auto">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-extrabold text-teal-300 uppercase">
                ⚡ Боевое заклинание {spellIndex + 1} / 3
              </span>
              <h3
                className="text-lg sm:text-xl font-bold text-amber-300"
                style={{fontFamily: THEME.fontDisplay}}>
                Пробей ледяной щит Вьюжика!
              </h3>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  speakEnglish(
                    formatGapSentenceForSpeech(activeSpell.sentence),
                    {groupId: 'scene4-spell'},
                  );
                }}
                aria-label="Слушать заклинание"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-teal-500/25 hover:bg-teal-500/40 border border-teal-300/60 flex items-center justify-center text-teal-200">
                <Volume2 size={20} />
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  speakEnglish(
                    formatGapSentenceForSpeech(activeSpell.sentence),
                    {slow: true, groupId: 'scene4-spell'},
                  );
                }}
                aria-label="Медленно"
                title="Медленно"
                className="min-w-[42px] min-h-[44px] rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/60 flex items-center justify-center text-base">
                🐢
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#1d2a61] border border-sky-400/40 text-center text-base sm:text-xl font-extrabold">
            {activeSpell.sentence}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {activeSpell.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => onAnswerSpell(opt)}
                className="min-h-[52px] px-3 py-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-lg active:scale-95">
                {idx + 1}. {opt}
              </button>
            ))}
          </div>

          {feedback && (
            <p className="text-xs sm:text-sm font-bold text-center text-rose-200 bg-rose-950/80 rounded-lg py-1.5 px-2 border border-rose-400/50">
              {feedback}
            </p>
          )}
        </div>
      ) : (
        <div className="mx-auto flex flex-col items-center gap-1.5 mb-1">
          {feedback && (
            <div className="px-3 py-1 rounded-full bg-[#0f1738]/90 border border-amber-300/60 text-amber-200 text-xs font-extrabold shadow">
              {feedback}
            </div>
          )}
          <button
            type="button"
            onClick={onCastSpark}
            className="pointer-events-auto min-h-[50px] px-6 py-2.5 rounded-full bg-gradient-to-r from-teal-400 via-sky-400 to-amber-300 hover:brightness-110 text-slate-950 font-extrabold text-sm sm:text-base shadow-[0_0_25px_rgba(45,212,191,0.5)] flex items-center gap-2 active:scale-95 transition-transform">
            <Zap size={18} />
            Выпустить искру!
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// FINALE OVERLAY (Level 6: Archmage Albin's Personalized Letter + 3 True/False)
// ============================================================================
export interface FinaleOverlayProps {
  profile: WizardProfile;
  guild: GuildInfo;
  questionIndex: number;
  feedback: string | null;
  onAnswerTF: (choice: boolean) => void;
}

export const FinaleOverlay: React.FC<FinaleOverlayProps> = ({
  profile,
  guild,
  questionIndex,
  feedback,
  onAnswerTF,
}) => {
  const voiceState = useVoiceState();
  const studentName = profile.name.trim() || 'Leo';
  const studentAge = profile.age.trim() || '9';
  const studentColour = profile.color.trim() || 'turquoise';

  const letterSentences = buildAlbinLetterSentences(profile, guild);
  const isReadingLetter =
    voiceState.isSpeaking && voiceState.speakingGroupId === 'finale-letter';
  const activeLetterIdx = isReadingLetter ? voiceState.activeSentenceIndex : -1;

  const speakAlbinLetter = (slow = false) => {
    gameAudio.playCrispClick();
    if (isReadingLetter && !slow) {
      stopSpeech();
      return;
    }
    speakEnglishSentences(letterSentences, {
      slow,
      groupId: 'finale-letter',
    });
  };

  const currentQ = FINALE_TF_QUESTIONS[questionIndex] ?? FINALE_TF_QUESTIONS[0];
  const statement = currentQ.getStatement(profile, guild);

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-2 sm:p-4 pointer-events-none">
      <div
        className="pointer-events-auto w-full max-w-2xl max-h-full overflow-y-auto touch-auto rounded-2xl border-2 border-amber-400/80 bg-[#fef7e0] text-[#271e3d] p-3.5 sm:p-5 shadow-[0_0_50px_rgba(252,211,77,0.4)] space-y-3"
        style={{fontFamily: THEME.fontBody}}>
        {/* Header with Archmage Albin portrait */}
        <div className="flex items-center gap-2.5 sm:gap-3 border-b border-amber-800/20 pb-2.5">
          <img
            src={ASSETS_MANIFEST.portrait_albin}
            alt="Archmage Albin"
            className="w-12 sm:w-20 h-auto object-contain rounded-xl drop-shadow shrink-0"
          />
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-extrabold text-teal-800 uppercase">
              Финал • Именное письмо Архимага Альбина
            </span>
            <h2
              className="text-lg sm:text-2xl font-bold text-[#192654] leading-tight"
              style={{fontFamily: THEME.fontDisplay}}>
              Поздравление для {studentName}!
            </h2>
            <p className="text-xs font-bold text-amber-800">
              {guild.symbol} {guild.nameRu}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => speakAlbinLetter(false)}
              className={`min-w-[44px] min-h-[44px] px-3 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow transition-colors ${
                isReadingLetter
                  ? 'bg-amber-600 text-white'
                  : 'bg-indigo-900 hover:bg-indigo-800 text-amber-200'
              }`}>
              <Volume2 size={17} />
              <span className="hidden sm:inline">
                {isReadingLetter ? 'Стоп' : 'Слушать'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => speakAlbinLetter(true)}
              aria-label="Слушать письмо медленно"
              title="Медленно"
              className="min-w-[40px] min-h-[44px] rounded-xl bg-amber-200 hover:bg-amber-300 border border-amber-500/60 text-slate-900 text-sm flex items-center justify-center shadow">
              🐢
            </button>
          </div>
        </div>

        {/* Personalized Letter Body with live sentence-by-sentence highlight */}
        <div className="p-3 rounded-xl bg-amber-100/75 border border-amber-400/60 text-xs sm:text-sm leading-relaxed font-semibold text-[#1e1b3a] space-y-1">
          <p>
            <span
              className={`rounded px-0.5 transition-all ${
                activeLetterIdx === 0
                  ? 'bg-teal-300/60 ring-1 ring-teal-700'
                  : ''
              }`}>
              Dear{' '}
              <span className="font-black text-teal-800">{studentName}</span>!
              Congratulations!
            </span>{' '}
            <span
              className={`rounded px-0.5 transition-all ${
                activeLetterIdx === 1
                  ? 'bg-teal-300/60 ring-1 ring-teal-700'
                  : ''
              }`}>
              You are{' '}
              <span className="font-black text-indigo-800">{studentAge}</span>{' '}
              years old, and your favourite colour{' '}
              <span className="font-black text-amber-800">{studentColour}</span>{' '}
              shines brightly in the{' '}
              <span className="font-black text-purple-800">{guild.nameEn}</span>
              !
            </span>{' '}
            <span
              className={`rounded px-0.5 transition-all ${
                activeLetterIdx === 2
                  ? 'bg-teal-300/60 ring-1 ring-teal-700'
                  : ''
              }`}>
              {letterSentences[2]}
            </span>{' '}
            <span
              className={`rounded px-0.5 transition-all ${
                activeLetterIdx === 3
                  ? 'bg-teal-300/60 ring-1 ring-teal-700'
                  : ''
              }`}>
              {letterSentences[3]}
            </span>{' '}
            <span
              className={`rounded px-0.5 transition-all ${
                activeLetterIdx === 4
                  ? 'bg-teal-300/60 ring-1 ring-teal-700'
                  : ''
              }`}>
              Happy New Year at Starlight Academy!
            </span>
          </p>
          <div className="text-right font-extrabold text-[#192654] mt-1">
            — Archmage Albin ✦
          </div>
        </div>

        {/* True / False Quiz */}
        <div className="p-3 rounded-xl bg-[#131b3d] text-white border-2 border-teal-400/50 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-teal-300 uppercase flex items-center gap-1">
              <Sparkles size={14} />
              True or False • Вопрос {questionIndex + 1} /{' '}
              {FINALE_TF_QUESTIONS.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  speakEnglish(statement, {groupId: 'finale-tf'});
                }}
                aria-label="Слушать утверждение"
                className="px-2 py-1 rounded-lg bg-teal-500/25 text-teal-200 hover:bg-teal-500/40 border border-teal-300/40 flex items-center gap-1 text-[11px] font-bold">
                <Volume2 size={14} />
                <span>Слушать</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  speakEnglish(statement, {slow: true, groupId: 'finale-tf'});
                }}
                aria-label="Слушать медленно"
                title="Медленно"
                className="px-2 py-1 rounded-lg bg-sky-500/25 text-sky-200 hover:bg-sky-500/40 border border-sky-300/40 text-xs">
                🐢
              </button>
            </div>
          </div>

          <p className="text-sm sm:text-lg font-extrabold text-amber-200 text-center">
            “{statement}”
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onAnswerTF(true)}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 text-slate-950 font-black text-sm sm:text-base shadow-lg active:scale-95">
              1. TRUE (Правда) ✓
            </button>
            <button
              type="button"
              onClick={() => onAnswerTF(false)}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-gradient-to-r from-rose-400 to-amber-400 hover:brightness-110 text-slate-950 font-black text-sm sm:text-base shadow-lg active:scale-95">
              2. FALSE (Ложь) ✗
            </button>
          </div>

          {feedback && (
            <p className="text-xs font-bold text-center text-amber-300">
              {feedback}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
