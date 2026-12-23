import {
  speakEnglish,
  speakEnglishSentences,
  speakSpelledWord,
  stopSpeech,
  useVoiceState,
  voiceEngine,
} from './voiceEngine';

export {
  speakEnglish,
  speakEnglishSentences,
  speakSpelledWord,
  stopSpeech,
  useVoiceState,
  voiceEngine,
};

export interface GuildInfo {
  id: 'constellations' | 'amber_flame' | 'moon_crystal' | 'north_wind';
  nameRu: string;
  nameEn: string;
  color: string;
  badgeBg: string;
  symbol: string;
  mottoRu: string;
}

export const STARLIGHT_GUILDS: GuildInfo[] = [
  {
    id: 'constellations',
    nameRu: 'Орден Созвездий',
    nameEn: 'Order of Constellations',
    color: '#38bdf8',
    badgeBg: 'from-sky-900/90 to-indigo-950/90 border-sky-400/60',
    symbol: '✦',
    mottoRu: 'Мечтатели и звездочёты',
  },
  {
    id: 'amber_flame',
    nameRu: 'Орден Янтарного Пламени',
    nameEn: 'Order of Amber Flame',
    color: '#f59e0b',
    badgeBg: 'from-amber-900/90 to-slate-950/90 border-amber-400/60',
    symbol: '☀',
    mottoRu: 'Смелые и тёплые сердца',
  },
  {
    id: 'moon_crystal',
    nameRu: 'Орден Лунного Кристалла',
    nameEn: 'Order of Moon Crystal',
    color: '#c084fc',
    badgeBg: 'from-purple-900/90 to-indigo-950/90 border-purple-400/60',
    symbol: '☾',
    mottoRu: 'Мудрые мастера чар',
  },
  {
    id: 'north_wind',
    nameRu: 'Орден Северного Ветра',
    nameEn: 'Order of North Wind',
    color: '#2dd4bf',
    badgeBg: 'from-teal-900/90 to-slate-950/90 border-teal-400/60',
    symbol: '❄',
    mottoRu: 'Ловкие искатели чудес',
  },
];

export interface WizardProfile {
  name: string;
  age: string;
  color: string;
  guildId: GuildInfo['id'];
}

export const DEFAULT_PROFILE: WizardProfile = {
  name: 'Leo',
  age: '9',
  color: 'turquoise',
  guildId: 'constellations',
};

export const COLOUR_PRESETS = [
  {en: 'turquoise', ru: 'бирюзовый', hex: '#2dd4bf'},
  {en: 'blue', ru: 'синий', hex: '#38bdf8'},
  {en: 'gold', ru: 'золотой', hex: '#f59e0b'},
  {en: 'purple', ru: 'сиреневый', hex: '#a855f7'},
  {en: 'green', ru: 'зелёный', hex: '#34d399'},
  {en: 'pink', ru: 'розовый', hex: '#f472b6'},
];

export interface ChapterMeta {
  level: number;
  shortTitle: string;
  titleRu: string;
  subtitleRu: string;
  skillTag: string;
  bgKey: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    level: 1,
    shortTitle: 'Пролог',
    titleRu: 'Пролог: Конверт из Академии',
    subtitleRu: 'Анкета волшебника и бирюзовая печать Снежки',
    skillTag: 'About Me & Reading',
    bgKey: 'bg_snowdrop_cottage',
  },
  {
    level: 2,
    shortTitle: 'Сцена 1',
    titleRu: 'Сцена 1: Снежный переулок',
    subtitleRu: 'Поймай 6 зимних слов и открой дверь',
    skillTag: 'Vocabulary & Listening',
    bgKey: 'bg_snowdrop_cottage',
  },
  {
    level: 3,
    shortTitle: 'Сцена 2',
    titleRu: 'Сцена 2: Перрон №7',
    subtitleRu: 'Грамматика на звёздных рельсах',
    skillTag: 'have/has got • There is/are',
    bgKey: 'bg_gate_seven_station',
  },
  {
    level: 4,
    shortTitle: 'Сцена 3',
    titleRu: 'Сцена 3: Ярмарка Чудес',
    subtitleRu: 'Зелье Мастера Элвина и ремонт палочки',
    skillTag: 'Reading & Spelling',
    bgKey: 'bg_wonder_workshop',
  },
  {
    level: 5,
    shortTitle: 'Сцена 4',
    titleRu: 'Сцена 4: Хрустальный зал',
    subtitleRu: 'Битва с озорным Вьюжиком за Звезду',
    skillTag: "can/can't • Present Continuous",
    bgKey: 'bg_crystal_hall',
  },
  {
    level: 6,
    shortTitle: 'Финал',
    titleRu: 'Финал: Письмо Архимага Альбина',
    subtitleRu: 'Именное поздравление и викторина True/False',
    skillTag: 'Reading & True/False',
    bgKey: 'bg_crystal_hall',
  },
];

// --- Prologue Letter Keywords ---
export interface PrologueSentence {
  before: string;
  keyword: string;
  after: string;
  ruHint: string;
}

export const PROLOGUE_LETTER: PrologueSentence[] = [
  {
    before: 'Hello! Snowy brings you a magic ',
    keyword: 'letter',
    after: '.',
    ruHint: 'письмо',
  },
  {
    before: 'Welcome to the ',
    keyword: 'Starlight',
    after: ' Academy this winter!',
    ruHint: 'Звёздного Света',
  },
  {
    before: 'Are you ready for a ',
    keyword: 'New Year',
    after: ' adventure?',
    ruHint: 'Новогоднее',
  },
];

// --- Scene 1: Vocabulary Catch & Door Quiz ---
export interface VocabWord {
  id: string;
  word: string;
  ru: string;
  assetKey: string;
  aspectConfigKey:
    | 'assetOwlFrameSize'
    | 'assetBlueSnowflakeAspectRatio'
    | 'assetMagicWandAspectRatio'
    | 'assetWizardHatAspectRatio'
    | 'assetSnowTreeAspectRatio'
    | 'assetGiftBoxAspectRatio';
  isSpritesheet?: boolean;
}

export const SCENE1_WORDS: VocabWord[] = [
  {
    id: 'owl',
    word: 'owl',
    ru: 'сова',
    assetKey: 'owl_snowy_avian_idle',
    aspectConfigKey: 'assetOwlFrameSize',
    isSpritesheet: true,
  },
  {
    id: 'snow',
    word: 'snow',
    ru: 'снег',
    assetKey: 'item_blue_snowflake',
    aspectConfigKey: 'assetBlueSnowflakeAspectRatio',
  },
  {
    id: 'wand',
    word: 'wand',
    ru: 'палочка',
    assetKey: 'item_magic_wand',
    aspectConfigKey: 'assetMagicWandAspectRatio',
  },
  {
    id: 'hat',
    word: 'hat',
    ru: 'шляпа',
    assetKey: 'item_wizard_hat',
    aspectConfigKey: 'assetWizardHatAspectRatio',
  },
  {
    id: 'tree',
    word: 'tree',
    ru: 'ёлка',
    assetKey: 'item_snow_tree',
    aspectConfigKey: 'assetSnowTreeAspectRatio',
  },
  {
    id: 'gift',
    word: 'gift',
    ru: 'подарок',
    assetKey: 'item_gift_box',
    aspectConfigKey: 'assetGiftBoxAspectRatio',
  },
];

export interface GapQuestion {
  sentence: string;
  spokenFull: string;
  options: string[];
  correct: string;
  hintRu: string;
}

export const SCENE1_DOOR_QUIZ: GapQuestion[] = [
  {
    sentence: 'Snowy is a white ___.',
    spokenFull: 'Snowy is a white owl.',
    options: ['owl', 'hat', 'tree'],
    correct: 'owl',
    hintRu: 'Снежка — белая сова!',
  },
  {
    sentence: 'Put the star on the Christmas ___.',
    spokenFull: 'Put the star on the Christmas tree.',
    options: ['snow', 'tree', 'wand'],
    correct: 'tree',
    hintRu: 'Звезду вешают на ёлку!',
  },
  {
    sentence: 'Open your magic New Year ___.',
    spokenFull: 'Open your magic New Year gift.',
    options: ['gift', 'owl', 'hat'],
    correct: 'gift',
    hintRu: 'Открой волшебный новогодний подарок!',
  },
];

// --- Scene 2: Gate 7 Grammar Rail Gates ---
export interface RailGateQuestion {
  sentence: string;
  spokenFull: string;
  options: [string, string, string];
  correct: string;
  hintRu: string;
}

export const SCENE2_GATES: RailGateQuestion[] = [
  {
    sentence: 'Leo ___ a white owl.',
    spokenFull: 'Leo has got a white owl.',
    options: ['has got', 'have got', 'is'],
    correct: 'has got',
    hintRu: 'С he / she / Leo используем «has got»!',
  },
  {
    sentence: 'There ___ three gifts in the trunk.',
    spokenFull: 'There are three gifts in the trunk.',
    options: ['are', 'is', 'am'],
    correct: 'are',
    hintRu: 'Три подарка (много) → «There are»!',
  },
  {
    sentence: 'We ___ got our Academy tickets!',
    spokenFull: 'We have got our Academy tickets!',
    options: ['have', 'has', 'are'],
    correct: 'have',
    hintRu: 'С I / we / you / they используем «have got»!',
  },
  {
    sentence: 'There ___ a snowy tree on Gate 7.',
    spokenFull: 'There is a snowy tree on Gate 7.',
    options: ['is', 'are', 'has'],
    correct: 'is',
    hintRu: 'Одна снежная ёлка → «There is»!',
  },
  {
    sentence: 'Max ___ got a magic candy.',
    spokenFull: 'Max has got a magic candy.',
    options: ['has', 'have', 'is'],
    correct: 'has',
    hintRu: 'Макс (он) → «Max has got»!',
  },
];

// --- Scene 3: Potion Recipe & Wand Anagrams ---
export interface PotionIngredient {
  id: 'green_apple' | 'golden_star' | 'blue_snowflake' | 'red_sock';
  labelEn: string;
  labelRu: string;
  assetKey: string;
  needed: number;
  forbidden?: boolean;
}

export const SCENE3_INGREDIENTS: PotionIngredient[] = [
  {
    id: 'green_apple',
    labelEn: 'Green Apple',
    labelRu: 'Зелёное яблоко',
    assetKey: 'item_green_apple',
    needed: 1,
  },
  {
    id: 'golden_star',
    labelEn: 'Golden Star',
    labelRu: 'Золотая звезда',
    assetKey: 'item_christmas_star',
    needed: 2,
  },
  {
    id: 'blue_snowflake',
    labelEn: 'Blue Snowflake',
    labelRu: 'Голубая снежинка',
    assetKey: 'item_blue_snowflake',
    needed: 1,
  },
  {
    id: 'red_sock',
    labelEn: 'Red Sock',
    labelRu: 'Красный носок',
    assetKey: 'item_red_sock',
    needed: 0,
    forbidden: true,
  },
];

export interface RecipeSentencePart {
  text: string;
  highlightClass?: string;
}

export const SCENE3_RECIPE_SENTENCES: string[] = [
  'Welcome to my magic workshop!',
  'Put a green apple into the cauldron.',
  'Add two golden stars and a blue snowflake.',
  "Don't add a red sock!",
];

export const SCENE3_RECIPE_TEXT = SCENE3_RECIPE_SENTENCES.join(' ');

export function formatGapSentenceForSpeech(sentence: string): string {
  return sentence.replace('___', ', ... ');
}

export function buildAlbinLetterSentences(
  profile: WizardProfile,
  guild: GuildInfo,
): string[] {
  const studentName = profile.name.trim() || 'Leo';
  const studentAge = profile.age.trim() || '9';
  const studentColour = profile.color.trim() || 'turquoise';
  return [
    `Dear ${studentName}! Congratulations!`,
    `You are ${studentAge} years old, and your favourite colour ${studentColour} shines brightly in the ${guild.nameEn}!`,
    'Today you caught winter words on Snowdrop Lane and crossed Gate 7.',
    'You brewed a starlight potion at Wonder Market and saved the Golden New Year Star from Frostimp.',
    'Happy New Year at Starlight Academy! From Archmage Albin.',
  ];
}

export interface AnagramPuzzle {
  word: string;
  scrambled: string[];
  ruHint: string;
  assetKey: string;
}

export const SCENE3_ANAGRAMS: AnagramPuzzle[] = [
  {
    word: 'WAND',
    scrambled: ['D', 'N', 'A', 'W'],
    ruHint: 'Волшебная палочка',
    assetKey: 'item_magic_wand',
  },
  {
    word: 'SNOW',
    scrambled: ['W', 'O', 'N', 'S'],
    ruHint: 'Зимний снег',
    assetKey: 'item_blue_snowflake',
  },
  {
    word: 'GIFT',
    scrambled: ['T', 'F', 'I', 'G'],
    ruHint: 'Новогодний подарок',
    assetKey: 'item_gift_box',
  },
];

// --- Scene 4: Boss Frostimp Grammar Spells ---
export const SCENE4_SPELLS: GapQuestion[] = [
  {
    sentence: 'Leo ___ fly on a magic broom!',
    spokenFull: 'Leo can fly on a magic broom!',
    options: ['can', 'is', 'has'],
    correct: 'can',
    hintRu: 'Умеет что-то делать → «can»!',
  },
  {
    sentence: 'Look! It is ___ in the Crystal Hall!',
    spokenFull: 'Look! It is snowing in the Crystal Hall!',
    options: ['snowing', 'snow', 'snows'],
    correct: 'snowing',
    hintRu: 'Look! Прямо сейчас → «is snowing»!',
  },
  {
    sentence: 'Frostimp ___ stealing the Christmas star!',
    spokenFull: 'Frostimp is stealing the Christmas star!',
    options: ['is', 'are', 'am'],
    correct: 'is',
    hintRu: 'Вьюжик (он, один) → «Frostimp is stealing»!',
  },
];

// --- Finale: True / False Questions ---
export interface TrueFalseQuestion {
  getStatement: (profile: WizardProfile, guild: GuildInfo) => string;
  answer: boolean;
  hintRu: string;
}

export const FINALE_TF_QUESTIONS: TrueFalseQuestion[] = [
  {
    getStatement: (p) =>
      `Archmage Albin sends a New Year letter to ${p.name || 'Leo'}.`,
    answer: true,
    hintRu: 'Посмотри на приветствие в начале письма!',
  },
  {
    getStatement: () =>
      "You put a red sock into Master Elvin's starlight cauldron.",
    answer: false,
    hintRu: 'Вспомни рецепт: «Don’t add a red sock!»',
  },
  {
    getStatement: () =>
      'Leo and Snowy saved the Golden New Year Star from Frostimp!',
    answer: true,
    hintRu: 'Мы победили Вьюжика и вернули Звезду в Хрустальный зал!',
  },
];

// --- Speaking Mode Cards (Teacher Tool) ---
export interface SpeakingCard {
  id: number;
  questionEn: string;
  questionRu: string;
  starterEn: string;
  keywords: string[];
}

export const SPEAKING_CARDS: SpeakingCard[] = [
  {
    id: 1,
    questionEn: 'What magic gift do you want for New Year?',
    questionRu: 'Какой волшебный подарок ты хочешь на Новый год?',
    starterEn: 'For New Year, I want a magic ... because ...',
    keywords: ['wand', 'owl', 'star', 'candy', 'snow'],
  },
  {
    id: 2,
    questionEn: 'Which Starlight guild is best for you and why?',
    questionRu: 'Какой орден Звёздного Света подходит тебе лучше всего и почему?',
    starterEn: 'I like the Order of ... because I am ...',
    keywords: ['brave', 'kind', 'clever', 'magic', 'stars'],
  },
  {
    id: 3,
    questionEn: 'What can you do in winter?',
    questionRu: 'Что ты умеешь делать зимой?',
    starterEn: 'In winter, I can ... and I can ...',
    keywords: ['ski', 'skate', 'make a snowman', 'play snowballs'],
  },
  {
    id: 4,
    questionEn: 'What is your favourite magic animal and why?',
    questionRu: 'Какое твоё любимое волшебное животное и почему?',
    starterEn: 'My favourite magic animal is ... It has got ...',
    keywords: ['white owl', 'wings', 'friendly', 'fly', 'fast'],
  },
  {
    id: 5,
    questionEn: 'Describe a snowy New Year evening!',
    questionRu: 'Опиши снежный новогодний вечер!',
    starterEn: 'Look! It is snowing. There is a ... There are ...',
    keywords: ['snowing', 'Christmas tree', 'gifts', 'lanterns', 'happy'],
  },
];

// --- LocalStorage Save / Load Helper ---
const STORAGE_KEY = 'winter_academy_quest_save_v1';

export interface LocalSaveData {
  profile: WizardProfile;
  bestScore: number;
  completedChapters: number[];
}

export function loadLocalSave(): LocalSaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {profile: DEFAULT_PROFILE, bestScore: 0, completedChapters: []};
    }
    const parsed = JSON.parse(raw) as Partial<LocalSaveData>;
    return {
      profile: {
        name: parsed.profile?.name || DEFAULT_PROFILE.name,
        age: parsed.profile?.age || DEFAULT_PROFILE.age,
        color: parsed.profile?.color || DEFAULT_PROFILE.color,
        guildId: parsed.profile?.guildId || DEFAULT_PROFILE.guildId,
      },
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      completedChapters: Array.isArray(parsed.completedChapters)
        ? parsed.completedChapters
        : [],
    };
  } catch {
    return {profile: DEFAULT_PROFILE, bestScore: 0, completedChapters: []};
  }
}

export function writeLocalSave(data: LocalSaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / privacy errors
  }
}
