// tslint:disable
/* eslint-disable */
import {
  Heart,
  Menu,
  Play,
  RotateCw,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  DoorQuizOverlay,
  FinaleOverlay,
  PrologueOverlay,
  Scene3Overlay,
  Scene4BossOverlay,
} from './ChapterOverlays';
import {
  ASSETS_MANIFEST,
  BACKGROUND_MUSIC_PATH,
  getConfig,
  THEME,
  TOTAL_LEVELS,
} from './constants';
import {
  CHAPTERS,
  FINALE_TF_QUESTIONS,
  formatGapSentenceForSpeech,
  GapQuestion,
  loadLocalSave,
  PROLOGUE_LETTER,
  SCENE1_DOOR_QUIZ,
  SCENE1_WORDS,
  SCENE2_GATES,
  SCENE3_ANAGRAMS,
  SCENE3_INGREDIENTS,
  SCENE3_RECIPE_SENTENCES,
  SCENE4_SPELLS,
  speakEnglish,
  speakEnglishSentences,
  speakSpelledWord,
  STARLIGHT_GUILDS,
  stopSpeech,
  VocabWord,
  WizardProfile,
  writeLocalSave,
} from './gameData';
import {
  ChapterMapModal,
  GameMenuModal,
  HowToPlayModal,
  SpeakingModal,
  SpeakingWaveIcon,
  VoiceSettingsModal,
} from './Modals';
import {useDuckedMusicVolume, useVoiceState} from './voiceEngine';
import {
  SpriteActionConfig,
  SpriteAnimationState,
  SpriteRenderer,
} from './SpriteRenderer';
import {
  createTouchState,
  SwipeGesture,
  useSwipes,
  useTouchMode,
  useTouchReset,
} from './TouchControls';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  createFixedStepper,
  drawAsset,
  gameAudio,
  GameState,
  MenuOverlay,
  Overlay,
  prepareCanvas,
  shuffle,
  useAssets,
  useInput,
  useIsMobile,
  usePageVisibility,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
  useRpc,
} from './utils/usePlayground';

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  alpha: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FlyingEnvelope {
  id: string;
  wordObj: VocabWord;
  x: number;
  baseY: number;
  y: number;
  vx: number;
  phase: number;
  keyIndex: number;
  wobble: number;
}

interface ThrownIngredient {
  assetKey: string;
  aspectRatio: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  t: number;
  forbidden: boolean;
}

interface SpellBolt {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  t: number;
  isMega: boolean;
}

interface ActiveRailGate {
  questionIndex: number;
  laneOptions: [string, string, string];
  correctLane: number;
  depth: number; // 0 (horizon) -> 1 (player sled)
  resolved: boolean;
}

const LEO_ACTIONS: Record<string, SpriteActionConfig> = {
  IDLE: {
    imageUrl: 'player_leo_idle',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
  },
  WALK: {
    imageUrl: 'player_leo_walk',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
  },
  ATTACK: {
    imageUrl: 'player_leo_attack',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 16,
    loop: false,
  },
};

const OWL_ACTIONS: Record<string, SpriteActionConfig> = {
  AVIAN_IDLE: {
    imageUrl: 'owl_snowy_avian_idle',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
  },
  BIRD_FLY: {
    imageUrl: 'owl_snowy_bird_fly',
    totalFrames: 16,
    frameWidth: 512,
    frameHeight: 512,
    fps: 8,
    loop: true,
  },
};

function createSnowflakes(w: number, h: number): Snowflake[] {
  return Array.from({length: 52}, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.5 + Math.random() * 3.2,
    vy: 22 + Math.random() * 44,
    vx: -14 + Math.random() * 28,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.55,
  }));
}

function projectRail(lanePos: number, depth: number): {x: number; y: number; scale: number} {
  // Aligns 3 lanes visually onto bg_gate_seven_station perspective tracks
  const clampedDepth = Math.max(0, Math.min(1.15, depth));
  const eased = Math.pow(clampedDepth, 1.38);
  const topY = 418;
  const bottomY = 670;
  const y = topY + (bottomY - topY) * eased;

  const topSpread = 122;
  const bottomSpread = 385;
  const spread = topSpread + (bottomSpread - topSpread) * eased;
  const centerX = 688;
  const x = centerX + (lanePos - 1) * spread;
  const scale = 0.32 + 0.72 * eased;
  return {x, y, scale};
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepperRef = useRef<ReturnType<typeof createFixedStepper>>();
  const isTransitioningRef = useRef(false);

  // --- PLAYGROUND SDK INTEGRATION ---
  const {sdk, isReady} = usePlayground();
  const [exitChat] = useRpc<Record<string, unknown>, void>('ExitChat');

  // --- ASSETS ---
  const {assets, isReady: assetsReady} = useAssets(ASSETS_MANIFEST);
  const isPageVisible = usePageVisibility();
  const isMobile = useIsMobile();

  const canvasWidth = getConfig('baseCanvasWidth') as number;
  const canvasHeight = getConfig('baseCanvasHeight') as number;

  // Touch modality tracking
  const touchRef = useRef(createTouchState());
  const showTouchControls = useTouchMode(touchRef);
  const swipeRef = useRef<SwipeGesture | null>(null);

  // Saved profile & progress from localStorage
  const initialLocal = useRef(loadLocalSave());
  const [profile, setProfile] = useState<WizardProfile>(initialLocal.current.profile);
  const [bestScore, setBestScore] = useState<number>(initialLocal.current.bestScore);
  const [completedChapters, setCompletedChapters] = useState<number[]>(
    initialLocal.current.completedChapters,
  );

  // Audio, Voiceover & Assist states
  const voiceState = useVoiceState();
  const [sfxMuted, setSfxMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [musicVolume, setMusicVolume] = useState<number>(
    () => getConfig('defaultMusicVolume') as number,
  );
  const [sfxVolume, setSfxVolume] = useState<number>(
    () => getConfig('defaultSfxVolume') as number,
  );
  const effectiveMusicVolume = useDuckedMusicVolume(
    musicVolume,
    voiceState.isDucked,
  );
  const [assistOn, setAssistOn] = useState(false);
  const assistOnRef = useRef(assistOn);
  assistOnRef.current = assistOn;

  // Modals & Overlays
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isChapterMapOpen, setIsChapterMapOpen] = useState(false);
  const [isSpeakingOpen, setIsSpeakingOpen] = useState(false);
  const [isVoiceSettingsOpen, setIsVoiceSettingsOpen] = useState(false);

  // Chapter-specific reactive UI states
  const [prologueSubPhase, setPrologueSubPhase] = useState<'profile' | 'letter'>('profile');
  const [prologueFoundKeywords, setPrologueFoundKeywords] = useState<string[]>([]);

  const [scene1SubPhase, setScene1SubPhase] = useState<'catch' | 'door'>('catch');
  const [scene1WordIdx, setScene1WordIdx] = useState(0);
  const [scene1DoorIdx, setScene1DoorIdx] = useState(0);
  const [scene1Feedback, setScene1Feedback] = useState<string | null>(null);

  const [scene2GateIdx, setScene2GateIdx] = useState(0);
  const [scene2Feedback, setScene2Feedback] = useState<string | null>(null);
  const [scene2LaunchText, setScene2LaunchText] = useState<string | null>(null);

  const [scene3SubPhase, setScene3SubPhase] = useState<'potion' | 'anagram'>('potion');
  const [scene3Collected, setScene3Collected] = useState<Record<string, number>>({
    green_apple: 0,
    golden_star: 0,
    blue_snowflake: 0,
  });
  const [scene3Feedback, setScene3Feedback] = useState<string | null>(null);
  const [scene3AnagramIdx, setScene3AnagramIdx] = useState(0);
  const [scene3BuiltLetters, setScene3BuiltLetters] = useState<number[]>([]);

  const [scene4ShieldHp, setScene4ShieldHp] = useState<number>(
    getConfig('bossShieldHp') as number,
  );
  const [scene4SpellIdx, setScene4SpellIdx] = useState(0);
  const [scene4ActiveSpell, setScene4ActiveSpell] = useState<GapQuestion | null>(null);
  const [scene4Feedback, setScene4Feedback] = useState<string | null>(null);

  const [finaleQIdx, setFinaleQIdx] = useState(0);
  const [finaleFeedback, setFinaleFeedback] = useState<string | null>(null);

  const [softRetryPrompt, setSoftRetryPrompt] = useState<string | null>(null);
  const [chapterToast, setChapterToast] = useState<string | null>(null);

  // Do not remove: Playground save/resume
  const {initialLevel, initialScore, persistenceEnabled, autoStartPending} =
    usePlaygroundResume({
      isReady,
      assetsReady,
      onAutoStart: () => {
        if (gameStateRef.current.status === 'START') {
          initGame();
        }
      },
    });

  const startLevel = Math.min(Math.max(1, initialLevel), TOTAL_LEVELS);
  const startScore = initialScore;

  const levelStartScoreRef = useRef(startScore);
  const prevLevelRef = useRef(startLevel);
  const runWonRef = useRef(false);

  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    score: startScore,
    level: startLevel,
    lives: getConfig('startingLives') as number,
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  // Touch reset strictly after gameState & isGameMenuOpen declarations
  useTouchReset(touchRef, gameState.status, showTouchControls, isGameMenuOpen);

  // Keep SFX master volume synchronized with slider state
  useEffect(() => {
    gameAudio.setVolume(sfxVolume);
  }, [sfxVolume]);

  // Persist local save
  useEffect(() => {
    const nextBest = Math.max(bestScore, gameState.score);
    if (nextBest > bestScore) {
      setBestScore(nextBest);
    }
    writeLocalSave({
      profile,
      bestScore: nextBest,
      completedChapters,
    });
  }, [profile, bestScore, completedChapters, gameState.score]);

  useEffect(() => {
    if (gameState.level !== prevLevelRef.current) {
      prevLevelRef.current = gameState.level;
      levelStartScoreRef.current = gameStateRef.current.score;
    }
  }, [gameState.level]);

  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      runWonRef.current = true;
      gameAudio.playVictoryFanfare();
    }
  }, [gameState.status]);

  useEffect(() => {
    const canHandleBackKey = gameState.status !== 'START';
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY',
          value: canHandleBackKey,
        },
        '*',
      );
    }
  }, [gameState.status]);

  const inputRef = useInput(canvasRef, true, {
    width: canvasWidth,
    height: canvasHeight,
  });

  // Enable fast swipe steering on Scene 2 Gate 7
  const swipesActive =
    gameState.status === 'PLAYING' &&
    gameState.level === 3 &&
    !isGameMenuOpen &&
    !isHowToPlayOpen &&
    !isChapterMapOpen &&
    !isSpeakingOpen &&
    !isVoiceSettingsOpen &&
    !softRetryPrompt;
  useSwipes(swipeRef, swipesActive);

  // --- High-Frequency Canvas Simulation Refs ---
  const leoSpriteRef = useRef<SpriteRenderer | null>(null);
  const owlSpriteRef = useRef<SpriteRenderer | null>(null);
  if (!leoSpriteRef.current) leoSpriteRef.current = new SpriteRenderer(LEO_ACTIONS);
  if (!owlSpriteRef.current) owlSpriteRef.current = new SpriteRenderer(OWL_ACTIONS);

  const leoAnimRef = useRef<SpriteAnimationState>({
    currentAction: 'IDLE',
    currentFrame: 0,
    timer: 0,
  });
  const owlAnimRef = useRef<SpriteAnimationState>({
    currentAction: 'BIRD_FLY',
    currentFrame: 0,
    timer: 0,
  });

  const simTimeRef = useRef(0);
  const snowflakesRef = useRef<Snowflake[]>(createSnowflakes(canvasWidth, canvasHeight));
  const particlesRef = useRef<SparkParticle[]>([]);
  const shakeTimeRef = useRef(0);
  const shakeMagRef = useRef(0);

  // Scene 1 canvas entities
  const envelopesRef = useRef<FlyingEnvelope[]>([]);
  const scene1SubPhaseRef = useRef<'catch' | 'door'>('catch');
  scene1SubPhaseRef.current = scene1SubPhase;
  const scene1WordIdxRef = useRef(0);
  scene1WordIdxRef.current = scene1WordIdx;

  // Scene 2 rail simulation
  const sledTargetLaneRef = useRef(1);
  const sledLanePosRef = useRef(1);
  const railScrollRef = useRef(0);
  const activeGateRef = useRef<ActiveRailGate | null>(null);
  const scene2LaunchTimerRef = useRef(0);
  const prevLeftKeyRef = useRef(false);
  const prevRightKeyRef = useRef(false);

  // Scene 3 cauldron animation
  const thrownItemsRef = useRef<ThrownIngredient[]>([]);
  const scene3SubPhaseRef = useRef<'potion' | 'anagram'>('potion');
  scene3SubPhaseRef.current = scene3SubPhase;

  // Scene 4 boss arena simulation
  const spellBoltsRef = useRef<SpellBolt[]>([]);
  const bossHitFlashRef = useRef(0);
  const bossDefeatedAnimRef = useRef(0);
  const scene4ShieldHpRef = useRef<number>(getConfig('bossShieldHp') as number);
  scene4ShieldHpRef.current = scene4ShieldHp;
  const scene4HitsSinceSpellRef = useRef(0);
  const scene4SpellIdxRef = useRef(0);
  scene4SpellIdxRef.current = scene4SpellIdx;
  const scene4ActiveSpellRef = useRef<GapQuestion | null>(null);
  scene4ActiveSpellRef.current = scene4ActiveSpell;
  const attackResetTimerRef = useRef(0);
  const softRetryRef = useRef<string | null>(null);
  softRetryRef.current = softRetryPrompt;

  const isOverlayPausedRef = useRef(false);
  isOverlayPausedRef.current =
    isGameMenuOpen ||
    isHowToPlayOpen ||
    isChapterMapOpen ||
    isSpeakingOpen ||
    isVoiceSettingsOpen;

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setChapterToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setChapterToast(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      stopSpeech();
    };
  }, []);

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 18) => {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 190;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        size: 3 + Math.random() * 4.5,
        color,
      });
    }
  }, []);

  const triggerShake = useCallback((mag = 8, duration = 0.22) => {
    shakeMagRef.current = mag;
    shakeTimeRef.current = duration;
  }, []);

  const addScore = useCallback((pts: number) => {
    setGameState((prev) => ({...prev, score: prev.score + pts}));
  }, []);

  const markChapterDone = useCallback((lvl: number) => {
    setCompletedChapters((prev) => (prev.includes(lvl) ? prev : [...prev, lvl]));
  }, []);

  // --- Scene 1 Envelope Spawner ---
  const spawnEnvelopesForWord = useCallback((wordIdx: number) => {
    const target = SCENE1_WORDS[wordIdx] ?? SCENE1_WORDS[0];
    const distractors = shuffle(SCENE1_WORDS.filter((w) => w.id !== target.id)).slice(0, 2);
    const choices = shuffle([target, ...distractors]);
    const baseSpeed = getConfig('envelopeSpeed') as number;
    const laneYs = [225, 405, 580];

    envelopesRef.current = choices.map((w, i) => ({
      id: `${wordIdx}-${w.id}`,
      wordObj: w,
      x: 260 + i * 330 + (Math.random() * 70 - 35),
      baseY: laneYs[i],
      y: laneYs[i],
      vx: (i % 2 === 0 ? 1 : -1) * (baseSpeed * (0.85 + Math.random() * 0.3)),
      phase: i * 2.1,
      keyIndex: i + 1,
      wobble: 0,
    }));

    speakEnglish(target.word, {groupId: 'scene1-word'});
  }, []);

  // --- Scene 2 Rail Gate Spawner ---
  const spawnRailGate = useCallback((gateIdx: number, autoSpeak = true) => {
    const q = SCENE2_GATES[gateIdx];
    if (!q) return;
    const shuffled = shuffle([...q.options]) as [string, string, string];
    const correctLane = Math.max(0, shuffled.indexOf(q.correct));
    activeGateRef.current = {
      questionIndex: gateIdx,
      laneOptions: shuffled,
      correctLane,
      depth: 0,
      resolved: false,
    };
    setScene2GateIdx(gateIdx);
    if (autoSpeak) {
      speakEnglish(formatGapSentenceForSpeech(q.sentence), {
        groupId: 'scene2-prompt',
      });
    }
  }, []);

  // --- Centralized Chapter Reset ---
  const setupChapter = useCallback(
    (level: number) => {
      stopSpeech();
      isTransitioningRef.current = false;
      particlesRef.current = [];
      thrownItemsRef.current = [];
      spellBoltsRef.current = [];
      setSoftRetryPrompt(null);
      bossDefeatedAnimRef.current = 0;
      bossHitFlashRef.current = 0;
      leoAnimRef.current = {currentAction: 'IDLE', currentFrame: 0, timer: 0};
      owlAnimRef.current = {currentAction: 'BIRD_FLY', currentFrame: 0, timer: 0};

      const startLives = getConfig('startingLives') as number;
      setGameState((prev) => ({...prev, lives: startLives}));

      if (level === 1) {
        setPrologueSubPhase('profile');
        setPrologueFoundKeywords([]);
      } else if (level === 2) {
        setScene1SubPhase('catch');
        setScene1WordIdx(0);
        setScene1DoorIdx(0);
        setScene1Feedback(null);
        spawnEnvelopesForWord(0);
      } else if (level === 3) {
        sledTargetLaneRef.current = 1;
        sledLanePosRef.current = 1;
        setScene2Feedback(null);
        scene2LaunchTimerRef.current = 1.65;
        setScene2LaunchText('ГОТОВЫ? · 3 · 2 · 1');
        spawnRailGate(0);
      } else if (level === 4) {
        setScene3SubPhase('potion');
        setScene3Collected({green_apple: 0, golden_star: 0, blue_snowflake: 0});
        setScene3Feedback(null);
        setScene3AnagramIdx(0);
        setScene3BuiltLetters([]);
        speakEnglishSentences(SCENE3_RECIPE_SENTENCES, {
          groupId: 'scene3-recipe',
        });
      } else if (level === 5) {
        const hp = getConfig('bossShieldHp') as number;
        setScene4ShieldHp(hp);
        scene4ShieldHpRef.current = hp;
        scene4HitsSinceSpellRef.current = 0;
        setScene4SpellIdx(0);
        setScene4ActiveSpell(null);
        setScene4Feedback('Нажимай на Вьюжика или Пробел, чтобы бить палочкой!');
      } else if (level === 6) {
        setFinaleQIdx(0);
        setFinaleFeedback(null);
      }
    },
    [spawnEnvelopesForWord, spawnRailGate],
  );

  // --- Core Run Lifecycle ---
  const startRun = useCallback(
    (level: number, score: number) => {
      const clampedLevel = Math.min(Math.max(1, level), TOTAL_LEVELS);
      levelStartScoreRef.current = score;
      prevLevelRef.current = clampedLevel;
      runWonRef.current = false;
      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);
      setIsChapterMapOpen(false);
      setIsSpeakingOpen(false);
      setIsVoiceSettingsOpen(false);

      setGameState({
        status: 'PLAYING',
        level: clampedLevel,
        score,
        lives: getConfig('startingLives') as number,
      });

      setupChapter(clampedLevel);

      if (sdk) {
        sdk.startGame();
      }
    },
    [sdk, setupChapter],
  );

  const advanceToChapter = useCallback(
    (nextLevel: number) => {
      const clamped = Math.min(TOTAL_LEVELS, nextLevel);
      markChapterDone(gameStateRef.current.level);
      gameAudio.playLevelUpStinger();
      setGameState((prev) => ({
        ...prev,
        level: clamped,
        lives: getConfig('startingLives') as number,
      }));
      setupChapter(clamped);
      const meta = CHAPTERS.find((c) => c.level === clamped);
      if (meta) {
        showToast(`✦ ${meta.titleRu}`);
      }
    },
    [markChapterDone, setupChapter, showToast],
  );

  const initGame = useCallback(() => {
    if (persistenceEnabled && !runWonRef.current) {
      startRun(gameStateRef.current.level, levelStartScoreRef.current);
    } else {
      startRun(1, 0);
    }
  }, [startRun, persistenceEnabled]);

  const resetGame = useCallback(() => {
    startRun(1, 0);
  }, [startRun]);

  // --- PLAYGROUND SDK SCORE & LIFECYCLE REPORTING ---
  usePlaygroundGameLifecycle(gameState, sdk);

  // Auto-start when ?autoplay is in the URL
  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      assetsReady &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      initGame();
    }
  }, [initGame, assetsReady]);

  // --- Chapter Interaction Handlers ---

  // Prologue keyword click
  const handlePrologueKeyword = useCallback(
    (kw: string) => {
      speakEnglish(kw, {groupId: 'prologue-kw'});
      setPrologueFoundKeywords((prev) => {
        if (prev.includes(kw)) return prev;
        gameAudio.playConfirmSelect();
        addScore(getConfig('pointsPerWord') as number);
        spawnBurst(canvasWidth * 0.5, canvasHeight * 0.5, THEME.turquoise, 22);
        const next = [...prev, kw];
        if (next.length >= PROLOGUE_LETTER.length) {
          gameAudio.playPowerupChime();
          spawnBurst(canvasWidth * 0.5, canvasHeight * 0.45, THEME.amberGlow, 34);
        }
        return next;
      });
    },
    [addScore, canvasWidth, canvasHeight, spawnBurst],
  );

  // Scene 1: Catch an envelope
  const handleCatchEnvelope = useCallback(
    (env: FlyingEnvelope) => {
      if (scene1SubPhaseRef.current !== 'catch') return;
      const target = SCENE1_WORDS[scene1WordIdxRef.current];
      if (!target) return;

      if (env.wordObj.id === target.id) {
        gameAudio.playCoinPickup();
        addScore(getConfig('pointsPerWord') as number);
        spawnBurst(env.x, env.y, THEME.amberGlow, 24);
        setScene1Feedback(`Молодец! ${target.word} — ${target.ru}! ✦`);

        const nextIdx = scene1WordIdxRef.current + 1;
        if (nextIdx >= SCENE1_WORDS.length) {
          gameAudio.playPowerupChime();
          setScene1SubPhase('door');
          setScene1DoorIdx(0);
          setScene1Feedback(null);
          envelopesRef.current = [];
          speakEnglish(
            formatGapSentenceForSpeech(SCENE1_DOOR_QUIZ[0].sentence),
            {groupId: 'scene1-door'},
          );
        } else {
          setScene1WordIdx(nextIdx);
          spawnEnvelopesForWord(nextIdx);
        }
      } else {
        gameAudio.playErrorBuzz();
        env.wobble = 0.4;
        setScene1Feedback(`Это «${env.wordObj.word}» (${env.wordObj.ru}). Найди «${target.word}»!`);
        speakEnglish(target.word, {groupId: 'scene1-word'});
      }
    },
    [addScore, spawnBurst, spawnEnvelopesForWord],
  );

  // Scene 1: Door Quiz answer
  const handleDoorAnswer = useCallback(
    (opt: string) => {
      if (isTransitioningRef.current) return;
      const q = SCENE1_DOOR_QUIZ[scene1DoorIdx];
      if (!q) return;
      if (opt === q.correct) {
        gameAudio.playConfirmSelect();
        addScore(getConfig('pointsPerWord') as number);
        spawnBurst(canvasWidth * 0.72, canvasHeight * 0.5, THEME.amberGlow, 26);
        speakEnglish(q.spokenFull, {groupId: 'scene1-door-answer'});
        const next = scene1DoorIdx + 1;
        if (next >= SCENE1_DOOR_QUIZ.length) {
          isTransitioningRef.current = true;
          setScene1Feedback(`Верно! «${q.spokenFull}» • Едем на Перрон №7! ✦`);
          window.setTimeout(() => {
            if (gameStateRef.current.level === 2 && gameStateRef.current.status === 'PLAYING') {
              advanceToChapter(3);
            }
          }, 1600);
        } else {
          setScene1DoorIdx(next);
          setScene1Feedback(`Отлично! «${q.spokenFull}» ✦`);
        }
      } else {
        gameAudio.playErrorBuzz();
        setScene1Feedback(`Подсказка: ${q.hintRu}`);
      }
    },
    [scene1DoorIdx, addScore, canvasWidth, canvasHeight, spawnBurst, advanceToChapter],
  );

  // Scene 3: Toss ingredient into cauldron
  const handleTossIngredient = useCallback(
    (id: 'green_apple' | 'golden_star' | 'blue_snowflake' | 'red_sock') => {
      const item = SCENE3_INGREDIENTS.find((i) => i.id === id);
      if (!item) return;

      const idx = SCENE3_INGREDIENTS.findIndex((i) => i.id === id);
      const startX = 340 + idx * 230;
      const startY = 665;
      const aspectMap: Record<string, number> = {
        item_green_apple: getConfig('assetGreenAppleAspectRatio') as number,
        item_christmas_star: getConfig('assetChristmasStarAspectRatio') as number,
        item_blue_snowflake: getConfig('assetBlueSnowflakeAspectRatio') as number,
        item_red_sock: getConfig('assetRedSockAspectRatio') as number,
      };

      thrownItemsRef.current.push({
        assetKey: item.assetKey,
        aspectRatio: aspectMap[item.assetKey] ?? 1,
        startX,
        startY,
        endX: 688,
        endY: 425,
        t: 0,
        forbidden: Boolean(item.forbidden),
      });

      if (item.forbidden) {
        gameAudio.playErrorBuzz();
        triggerShake(7, 0.22);
        speakEnglish("Red sock! Oops! Don't add a red sock!", {
          groupId: 'scene3-ing',
        });
        setScene3Feedback("Ой! Красный носок не нужен! «Don't add a red sock!»");
        return;
      }

      gameAudio.playPotionGulp();
      speakEnglish(item.labelEn.toLowerCase(), {groupId: 'scene3-ing'});

      setScene3Collected((prev) => {
        const cur = prev[id] ?? 0;
        if (cur >= item.needed) return prev;
        const next = {...prev, [id]: cur + 1};
        addScore(getConfig('pointsPerWord') as number);
        spawnBurst(688, 415, THEME.turquoiseBright, 22);
        setScene3Feedback(`Отлично! Добавлено: ${item.labelRu} ✦`);

        const allReady = SCENE3_INGREDIENTS.filter((ing) => !ing.forbidden).every(
          (ing) => (next[ing.id] ?? 0) >= ing.needed,
        );
        if (allReady) {
          gameAudio.playPowerupChime();
          spawnBurst(688, 390, THEME.amberGlow, 38);
          setScene3Feedback('Зелье готово! Теперь починим волшебную палочку!');
          window.setTimeout(() => {
            if (gameStateRef.current.level === 4 && gameStateRef.current.status === 'PLAYING') {
              setScene3SubPhase('anagram');
              setScene3AnagramIdx(0);
              setScene3BuiltLetters([]);
              setScene3Feedback(null);
              speakEnglish(SCENE3_ANAGRAMS[0].word.toLowerCase(), {
                groupId: 'scene3-anagram',
              });
            }
          }, 1350);
        }
        return next;
      });
    },
    [addScore, spawnBurst, triggerShake],
  );

  // Scene 3: Anagram letter click
  const handlePickAnagramLetter = useCallback(
    (tileIdx: number) => {
      if (isTransitioningRef.current) return;
      const puzzle = SCENE3_ANAGRAMS[scene3AnagramIdx];
      if (!puzzle) return;
      if (scene3BuiltLetters.includes(tileIdx)) return;

      gameAudio.playCrispClick();
      const nextBuilt = [...scene3BuiltLetters, tileIdx];
      setScene3BuiltLetters(nextBuilt);

      if (nextBuilt.length === puzzle.word.length) {
        const attempt = nextBuilt.map((i) => puzzle.scrambled[i]).join('');
        if (attempt === puzzle.word) {
          isTransitioningRef.current = true;
          gameAudio.playConfirmSelect();
          addScore(getConfig('pointsPerWord') as number);
          spawnBurst(688, 250, THEME.amberGlow, 28);
          speakSpelledWord(puzzle.word, {groupId: 'scene3-spell'});
          setScene3Feedback(
            `Супер! ${puzzle.word.split('').join('-')} — ${puzzle.word.toLowerCase()} (${puzzle.ruHint})! ✦`,
          );

          const nextIdx = scene3AnagramIdx + 1;
          window.setTimeout(() => {
            if (gameStateRef.current.level !== 4 || gameStateRef.current.status !== 'PLAYING') return;
            if (nextIdx >= SCENE3_ANAGRAMS.length) {
              advanceToChapter(5);
            } else {
              isTransitioningRef.current = false;
              setScene3AnagramIdx(nextIdx);
              setScene3BuiltLetters([]);
              setScene3Feedback(null);
              speakEnglish(SCENE3_ANAGRAMS[nextIdx].word.toLowerCase(), {
                groupId: 'scene3-anagram',
              });
            }
          }, 2100);
        } else {
          gameAudio.playErrorBuzz();
          setScene3Feedback(`Получилось «${attempt}». Попробуй другой порядок букв!`);
          window.setTimeout(() => {
            setScene3BuiltLetters([]);
          }, 550);
        }
      }
    },
    [scene3AnagramIdx, scene3BuiltLetters, addScore, spawnBurst, advanceToChapter],
  );

  // Scene 4: Cast wand spark at Boss Frostimp
  const handleCastBossSpark = useCallback(() => {
    if (
      gameStateRef.current.level !== 5 ||
      gameStateRef.current.status !== 'PLAYING' ||
      scene4ActiveSpellRef.current ||
      softRetryRef.current ||
      bossDefeatedAnimRef.current > 0
    ) {
      return;
    }

    gameAudio.playArcadeLaser();
    leoAnimRef.current = {currentAction: 'ATTACK', currentFrame: 0, timer: 0};
    attackResetTimerRef.current = 0.65;

    spellBoltsRef.current.push({
      x: 365,
      y: 470,
      targetX: 1020,
      targetY: 360,
      t: 0,
      isMega: false,
    });
  }, []);

  // Scene 4: Answer Grammar Spell Blitz
  const handleAnswerBossSpell = useCallback(
    (opt: string) => {
      const spell = scene4ActiveSpellRef.current;
      if (!spell) return;

      if (opt === spell.correct) {
        gameAudio.playChiptuneExplosion();
        addScore(getConfig('pointsPerSpell') as number);
        speakEnglish(spell.spokenFull, {groupId: 'scene4-spell-full'});
        leoAnimRef.current = {currentAction: 'ATTACK', currentFrame: 0, timer: 0};
        attackResetTimerRef.current = 0.8;

        spellBoltsRef.current.push({
          x: 365,
          y: 460,
          targetX: 1020,
          targetY: 350,
          t: 0,
          isMega: true,
        });

        setScene4ActiveSpell(null);
        setScene4Feedback(`✦ «${spell.spokenFull}»`);
        const nextSpellIdx = scene4SpellIdxRef.current + 1;
        setScene4SpellIdx(nextSpellIdx);
        scene4HitsSinceSpellRef.current = 0;

        const remainingHp = Math.max(0, scene4ShieldHpRef.current - 1);
        setScene4ShieldHp(remainingHp);
        scene4ShieldHpRef.current = remainingHp;
        triggerShake(12, 0.35);
        spawnBurst(1020, 350, THEME.amberGlow, 36);

        if (remainingHp <= 0 || nextSpellIdx >= SCENE4_SPELLS.length) {
          setScene4ShieldHp(0);
          scene4ShieldHpRef.current = 0;
          bossDefeatedAnimRef.current = 0.01;
          gameAudio.playVictoryFanfare();
          setScene4Feedback('Победа! Звезда Нового года спасена! ✦');
          window.setTimeout(() => {
            if (gameStateRef.current.level === 5 && gameStateRef.current.status === 'PLAYING') {
              advanceToChapter(6);
            }
          }, 2200);
        }
      } else {
        gameAudio.playErrorBuzz();
        triggerShake(9, 0.28);
        setScene4Feedback(`Подсказка: ${spell.hintRu}`);
        setGameState((prev) => {
          const nextLives = Math.max(0, (prev.lives ?? 3) - 1);
          if (nextLives <= 0) {
            setSoftRetryPrompt(
              'Вьюжик оказался хитрым! Не переживай — твои баллы сохранены. Попробуем пробить щит ещё раз?',
            );
          }
          return {...prev, lives: nextLives};
        });
      }
    },
    [addScore, triggerShake, spawnBurst, advanceToChapter],
  );

  // Finale: True / False Answer
  const handleFinaleTF = useCallback(
    (choice: boolean) => {
      if (isTransitioningRef.current) return;
      const q = FINALE_TF_QUESTIONS[finaleQIdx];
      if (!q) return;
      if (choice === q.answer) {
        gameAudio.playConfirmSelect();
        addScore(getConfig('pointsPerWord') as number);
        spawnBurst(canvasWidth * 0.5, canvasHeight * 0.35, THEME.amberGlow, 30);
        const nextIdx = finaleQIdx + 1;
        if (nextIdx >= FINALE_TF_QUESTIONS.length) {
          isTransitioningRef.current = true;
          markChapterDone(6);
          setFinaleFeedback('Блестяще! Все испытания пройдены! ✦');
          window.setTimeout(() => {
            setGameState((prev) => ({
              ...prev,
              status: 'VICTORY',
              level: TOTAL_LEVELS,
            }));
          }, 650);
        } else {
          setFinaleQIdx(nextIdx);
          setFinaleFeedback('Верно! ✦');
        }
      } else {
        gameAudio.playErrorBuzz();
        setFinaleFeedback(`Подумай ещё: ${q.hintRu}`);
      }
    },
    [finaleQIdx, addScore, canvasWidth, canvasHeight, spawnBurst, markChapterDone],
  );

  // --- Keyboard Shortcuts (1/2/3, Space, Anagram typing, Esc Menu) ---
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest?.('input, textarea, select')) return;
      if (e.repeat) return;

      // Escape toggles overlays / Game Menu
      if (e.key === 'Escape' || e.code === 'Escape') {
        if (isVoiceSettingsOpen) {
          e.preventDefault();
          setIsVoiceSettingsOpen(false);
          return;
        }
        if (gameStateRef.current.status === 'START') {
          if (isSpeakingOpen) setIsSpeakingOpen(false);
          else if (isChapterMapOpen) setIsChapterMapOpen(false);
          else if (isHowToPlayOpen) setIsHowToPlayOpen(false);
          else exitChat({}).catch(() => {});
          return;
        }
        if (gameStateRef.current.status === 'PLAYING') {
          e.preventDefault();
          if (isHowToPlayOpen) setIsHowToPlayOpen(false);
          else if (isSpeakingOpen) setIsSpeakingOpen(false);
          else if (isChapterMapOpen) setIsChapterMapOpen(false);
          else setIsGameMenuOpen((open) => !open);
          return;
        }
        if (gameStateRef.current.status === 'PAUSED') {
          setGameState((prev) => ({...prev, status: 'PLAYING'}));
          return;
        }
      }

      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isOverlayPausedRef.current ||
        softRetryRef.current
      ) {
        return;
      }

      const lvl = gameStateRef.current.level;

      // Number keys 1 / 2 / 3
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        if (lvl === 2) {
          if (scene1SubPhaseRef.current === 'catch') {
            const env = envelopesRef.current[idx];
            if (env) handleCatchEnvelope(env);
          } else {
            const q = SCENE1_DOOR_QUIZ[scene1DoorIdx];
            if (q && q.options[idx]) handleDoorAnswer(q.options[idx]);
          }
        } else if (lvl === 3) {
          sledTargetLaneRef.current = idx;
          gameAudio.playRetroJump();
        } else if (lvl === 5 && scene4ActiveSpellRef.current) {
          const opt = scene4ActiveSpellRef.current.options[idx];
          if (opt) handleAnswerBossSpell(opt);
        } else if (lvl === 6) {
          if (idx === 0) handleFinaleTF(true);
          else if (idx === 1) handleFinaleTF(false);
        }
      }

      // Space fires wand spark in Scene 4
      if ((e.key === ' ' || e.code === 'Space') && lvl === 5 && !scene4ActiveSpellRef.current) {
        e.preventDefault();
        handleCastBossSpark();
      }

      // Typing letters for Scene 3 Anagrams
      if (lvl === 4 && scene3SubPhaseRef.current === 'anagram') {
        if (e.key === 'Backspace') {
          setScene3BuiltLetters((prev) => prev.slice(0, -1));
          return;
        }
        const upper = e.key.toUpperCase();
        if (/^[A-Z]$/.test(upper)) {
          const puzzle = SCENE3_ANAGRAMS[scene3AnagramIdx];
          if (!puzzle) return;
          const availIdx = puzzle.scrambled.findIndex(
            (ch, idx) => ch === upper && !scene3BuiltLetters.includes(idx),
          );
          if (availIdx >= 0) {
            handlePickAnagramLetter(availIdx);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    exitChat,
    isVoiceSettingsOpen,
    isSpeakingOpen,
    isChapterMapOpen,
    isHowToPlayOpen,
    scene1DoorIdx,
    scene3AnagramIdx,
    scene3BuiltLetters,
    handleCatchEnvelope,
    handleDoorAnswer,
    handleAnswerBossSpell,
    handleCastBossSpark,
    handlePickAnagramLetter,
    handleFinaleTF,
  ]);

  // --- Direct Canvas Pointer Tap Handler (Scene 1 envelopes, Scene 2 lanes, Scene 4 boss) ---
  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isOverlayPausedRef.current ||
        softRetryRef.current
      ) {
        return;
      }
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * canvasWidth;
      const y = ((e.clientY - rect.top) / rect.height) * canvasHeight;

      const lvl = gameStateRef.current.level;

      // Scene 1: tap flying envelopes directly
      if (lvl === 2 && scene1SubPhaseRef.current === 'catch') {
        const envW = getConfig('assetEnvelopeWidth') as number;
        const envH = getConfig('assetEnvelopeHeight') as number;
        const bonus =
          assistOnRef.current || touchRef.current.usingTouch
            ? (getConfig('assistHitboxBonus') as number)
            : 10;

        for (const env of envelopesRef.current) {
          if (
            Math.abs(x - env.x) <= envW * 0.55 + bonus &&
            Math.abs(y - env.y) <= envH * 0.65 + bonus
          ) {
            handleCatchEnvelope(env);
            return;
          }
        }
      }

      // Scene 2: tap left / center / right third of rails to steer cart directly
      if (lvl === 3) {
        const nextLane = x < canvasWidth * 0.35 ? 0 : x > canvasWidth * 0.65 ? 2 : 1;
        if (nextLane !== sledTargetLaneRef.current) {
          sledTargetLaneRef.current = nextLane;
          gameAudio.playRetroJump();
        }
      }

      // Scene 4: tap anywhere on Frostimp / arena to fire wand sparks
      if (lvl === 5 && !scene4ActiveSpellRef.current) {
        handleCastBossSpark();
      }
    },
    [canvasWidth, canvasHeight, handleCatchEnvelope, handleCastBossSpark],
  );

  // --- Main Fixed-Step Update Loop ---
  const update = (dt: number) => {
    simTimeRef.current += dt;

    // Ambient snowfall always falls softly
    for (const flake of snowflakesRef.current) {
      flake.y += flake.vy * dt;
      flake.x += (flake.vx + Math.sin(simTimeRef.current * 1.4 + flake.phase) * 18) * dt;
      if (flake.y > canvasHeight + 10) {
        flake.y = -10;
        flake.x = Math.random() * canvasWidth;
      }
      if (flake.x < -10) flake.x = canvasWidth + 10;
      if (flake.x > canvasWidth + 10) flake.x = -10;
    }

    // Update particles
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i];
      p.life -= dt;
      if (p.life <= 0) {
        particlesRef.current.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 180 * dt;
      }
    }

    if (shakeTimeRef.current > 0) {
      shakeTimeRef.current = Math.max(0, shakeTimeRef.current - dt);
    }

    // Fireworks on Finale & Victory
    if (
      (gameStateRef.current.status === 'VICTORY' || gameStateRef.current.level === 6) &&
      Math.random() < dt * 1.4
    ) {
      const colors = [THEME.turquoiseBright, THEME.amberGlow, THEME.frostBlue, '#f472b6'];
      spawnBurst(
        180 + Math.random() * (canvasWidth - 360),
        120 + Math.random() * 240,
        colors[Math.floor(Math.random() * colors.length)],
        16,
      );
    }

    // Pause gameplay simulation when menu/modals open or not PLAYING
    if (
      gameStateRef.current.status !== 'PLAYING' ||
      isOverlayPausedRef.current ||
      softRetryRef.current
    ) {
      return;
    }

    // Advance sprite animations
    if (leoSpriteRef.current) {
      leoAnimRef.current = leoSpriteRef.current.getNextState(leoAnimRef.current, dt);
    }
    if (owlSpriteRef.current) {
      owlAnimRef.current = owlSpriteRef.current.getNextState(owlAnimRef.current, dt);
    }

    if (attackResetTimerRef.current > 0) {
      attackResetTimerRef.current -= dt;
      if (attackResetTimerRef.current <= 0 && leoAnimRef.current.currentAction === 'ATTACK') {
        leoAnimRef.current = {currentAction: 'IDLE', currentFrame: 0, timer: 0};
      }
    }

    const lvl = gameStateRef.current.level;
    const input = inputRef.current;

    // --- Scene 1: Flying Envelopes ---
    if (lvl === 2 && scene1SubPhaseRef.current === 'catch') {
      const speedMult = assistOnRef.current
        ? (getConfig('assistEnvelopeSpeedMultiplier') as number)
        : 1;
      for (const env of envelopesRef.current) {
        env.x += env.vx * speedMult * dt;
        if (env.x < 190) {
          env.x = 190;
          env.vx = Math.abs(env.vx);
        } else if (env.x > canvasWidth - 190) {
          env.x = canvasWidth - 190;
          env.vx = -Math.abs(env.vx);
        }
        env.y = env.baseY + Math.sin(simTimeRef.current * 2.3 + env.phase) * 20;
        if (env.wobble > 0) env.wobble = Math.max(0, env.wobble - dt);
      }
    }

    // --- Scene 2: Gate 7 Three-Lane Rail Runner ---
    if (lvl === 3) {
      // Handle keyboard left/right edge-triggered lane switching
      const leftNow = input.actions.left;
      const rightNow = input.actions.right;
      if (leftNow && !prevLeftKeyRef.current) {
        sledTargetLaneRef.current = Math.max(0, sledTargetLaneRef.current - 1);
        gameAudio.playRetroJump();
      }
      if (rightNow && !prevRightKeyRef.current) {
        sledTargetLaneRef.current = Math.min(2, sledTargetLaneRef.current + 1);
        gameAudio.playRetroJump();
      }
      prevLeftKeyRef.current = leftNow;
      prevRightKeyRef.current = rightNow;

      // Handle touch swipe left/right
      const sw = swipeRef.current;
      if (sw) {
        if (performance.now() - sw.at <= 180) {
          if (sw.dir === 'left') {
            sledTargetLaneRef.current = Math.max(0, sledTargetLaneRef.current - 1);
            gameAudio.playRetroJump();
          } else if (sw.dir === 'right') {
            sledTargetLaneRef.current = Math.min(2, sledTargetLaneRef.current + 1);
            gameAudio.playRetroJump();
          }
        }
        swipeRef.current = null;
      }

      // Smooth 180ms lane interpolation
      const switchDur = Math.max(0.05, getConfig('laneSwitchDurationSec') as number);
      const rate = 1 / switchDur;
      sledLanePosRef.current +=
        (sledTargetLaneRef.current - sledLanePosRef.current) *
        (1 - Math.exp(-rate * 2.8 * dt));

      // Post-start launch beat (1.65s) so mobile thumbs settle
      if (scene2LaunchTimerRef.current > 0) {
        scene2LaunchTimerRef.current = Math.max(0, scene2LaunchTimerRef.current - dt);
        if (scene2LaunchTimerRef.current > 0.45) {
          const sec = Math.ceil(scene2LaunchTimerRef.current - 0.3);
          setScene2LaunchText(`ГОТОВЫ? · ${sec}`);
        } else if (scene2LaunchTimerRef.current > 0) {
          setScene2LaunchText('ПОЕХАЛИ! ✦');
        } else {
          setScene2LaunchText(null);
        }
        return;
      }

      railScrollRef.current = (railScrollRef.current + dt * 1.35) % 1;

      const gate = activeGateRef.current;
      if (gate && !gate.resolved) {
        const baseGateSpd = getConfig('gateApproachSpeed') as number;
        const speedMult = assistOnRef.current
          ? (getConfig('assistGateSpeedMultiplier') as number)
          : 1;
        gate.depth += baseGateSpd * speedMult * dt;

        if (gate.depth >= 0.94) {
          gate.resolved = true;
          const playerLane = Math.round(sledTargetLaneRef.current);
          const q = SCENE2_GATES[gate.questionIndex];
          const sledPt = projectRail(playerLane, 0.94);

          if (playerLane === gate.correctLane) {
            gameAudio.playConfirmSelect();
            addScore(getConfig('pointsPerWord') as number + 10);
            spawnBurst(sledPt.x, sledPt.y - 40, THEME.amberGlow, 28);
            speakEnglish(q.spokenFull, {groupId: 'scene2-correct'});
            setScene2Feedback(`Верно! «${q.spokenFull}» ✦`);

            const nextGateIdx = gate.questionIndex + 1;
            if (nextGateIdx >= SCENE2_GATES.length) {
              activeGateRef.current = null;
              window.setTimeout(() => {
                if (gameStateRef.current.level === 3 && gameStateRef.current.status === 'PLAYING') {
                  advanceToChapter(4);
                }
              }, 1750);
            } else {
              window.setTimeout(() => {
                if (gameStateRef.current.level === 3 && gameStateRef.current.status === 'PLAYING') {
                  spawnRailGate(nextGateIdx, false);
                }
              }, 1700);
            }
          } else {
            gameAudio.playErrorBuzz();
            triggerShake(9, 0.25);
            spawnBurst(sledPt.x, sledPt.y - 40, THEME.rubyHint, 18);
            setScene2Feedback(`Почти! ${q.hintRu}`);

            setGameState((prev) => {
              const nextLives = Math.max(0, (prev.lives ?? 3) - 1);
              if (nextLives <= 0) {
                setSoftRetryPrompt(
                  'Тележка сбилась с пути! Не беда — твои баллы сохранены. Проедем Перрон №7 ещё раз?',
                );
              } else {
                // Repeat the same gate with fresh timing so the student learns!
                window.setTimeout(() => {
                  if (
                    gameStateRef.current.level === 3 &&
                    gameStateRef.current.status === 'PLAYING' &&
                    !softRetryRef.current
                  ) {
                    spawnRailGate(gate.questionIndex);
                  }
                }, 900);
              }
              return {...prev, lives: nextLives};
            });
          }
        }
      }
    }

    // --- Scene 3: Parabolic Thrown Ingredients ---
    if (lvl === 4) {
      for (let i = thrownItemsRef.current.length - 1; i >= 0; i--) {
        const item = thrownItemsRef.current[i];
        item.t += dt * 2.1;
        if (item.t >= 1) {
          spawnBurst(
            item.endX,
            item.endY,
            item.forbidden ? THEME.rubyHint : THEME.turquoiseBright,
            16,
          );
          thrownItemsRef.current.splice(i, 1);
        }
      }
    }

    // --- Scene 4: Boss Spell Bolts ---
    if (lvl === 5) {
      if (bossHitFlashRef.current > 0) {
        bossHitFlashRef.current = Math.max(0, bossHitFlashRef.current - dt);
      }
      if (bossDefeatedAnimRef.current > 0) {
        bossDefeatedAnimRef.current += dt;
      }

      for (let i = spellBoltsRef.current.length - 1; i >= 0; i--) {
        const bolt = spellBoltsRef.current[i];
        bolt.t += dt * (bolt.isMega ? 2.4 : 3.2);
        if (bolt.t >= 1) {
          spellBoltsRef.current.splice(i, 1);
          bossHitFlashRef.current = 0.28;
          triggerShake(bolt.isMega ? 11 : 6, 0.22);
          spawnBurst(
            bolt.targetX,
            bolt.targetY,
            bolt.isMega ? THEME.amberGlow : THEME.turquoiseBright,
            bolt.isMega ? 32 : 16,
          );

          if (!bolt.isMega && !scene4ActiveSpellRef.current && bossDefeatedAnimRef.current === 0) {
            gameAudio.playShieldBlock();
            scene4HitsSinceSpellRef.current += 1;

            if (scene4HitsSinceSpellRef.current >= 2) {
              // Trigger Grammar Spell Blitz every 2 wand hits
              const spell = SCENE4_SPELLS[scene4SpellIdxRef.current];
              if (spell) {
                setScene4ActiveSpell(spell);
                setScene4Feedback(null);
                speakEnglish(formatGapSentenceForSpeech(spell.sentence), {
                  groupId: 'scene4-spell',
                });
              }
            } else {
              const nextHp = Math.max(1, scene4ShieldHpRef.current - 1);
              setScene4ShieldHp(nextHp);
              scene4ShieldHpRef.current = nextHp;
              setScene4Feedback('Ещё удар палочкой, чтобы открыть боевое заклинание!');
            }
          }
        }
      }
    }
  };

  // --- Main Canvas Render Function ---
  const draw = (ctx: CanvasRenderingContext2D) => {
    prepareCanvas(ctx, canvasWidth, canvasHeight);
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    ctx.save();
    if (shakeTimeRef.current > 0) {
      const dx = (Math.random() * 2 - 1) * shakeMagRef.current;
      const dy = (Math.random() * 2 - 1) * shakeMagRef.current;
      ctx.translate(dx, dy);
    }

    // 1. Background image for current chapter
    const lvl = gameStateRef.current.level;
    const chapter = CHAPTERS.find((c) => c.level === lvl) ?? CHAPTERS[0];
    const bgKey = gameStateRef.current.status === 'START' ? 'bg_crystal_hall' : chapter.bgKey;
    const bgImg = assets[bgKey];

    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      if (bgKey === 'bg_snowdrop_cottage') {
        // Crop tiny bottom seam observed during asset inspection
        ctx.drawImage(
          bgImg,
          0,
          0,
          bgImg.naturalWidth,
          bgImg.naturalHeight * 0.9,
          0,
          0,
          canvasWidth,
          canvasHeight,
        );
      } else {
        ctx.drawImage(bgImg, 0, 0, canvasWidth, canvasHeight);
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
      grad.addColorStop(0, '#090e24');
      grad.addColorStop(1, '#1a2757');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    // Soft atmospheric moonlight vignette for text/object readability
    const vig = ctx.createRadialGradient(
      canvasWidth * 0.5,
      canvasHeight * 0.45,
      180,
      canvasWidth * 0.5,
      canvasHeight * 0.5,
      canvasWidth * 0.72,
    );
    vig.addColorStop(0, 'rgba(9, 14, 36, 0.08)');
    vig.addColorStop(1, 'rgba(9, 14, 36, 0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 2. Scene-specific Canvas Entities
    const leoSize = getConfig('assetLeoDrawSize') as number;
    const owlSize = getConfig('assetOwlDrawSize') as number;

    if (gameStateRef.current.status === 'PLAYING') {
      // --- LEVEL 1: Prologue (Leo & Snowy in cozy Snowdrop Cottage) ---
      if (lvl === 1) {
        leoSpriteRef.current?.draw(
          ctx,
          leoAnimRef.current,
          72,
          canvasHeight - leoSize - 24,
          leoSize,
          leoSize,
          assets,
        );
        const owlY = 120 + Math.sin(simTimeRef.current * 2.2) * 14;
        owlSpriteRef.current?.draw(
          ctx,
          owlAnimRef.current,
          canvasWidth - owlSize - 70,
          owlY,
          owlSize,
          owlSize,
          assets,
        );
      }

      // --- LEVEL 2: Scene 1 (Snowdrop Lane — Flying Envelopes + Snowy + Leo) ---
      if (lvl === 2) {
        // Snowy flying by the arched frosted window
        const owlX = canvasWidth * 0.44 + Math.sin(simTimeRef.current * 1.1) * 55;
        const owlY = 128 + Math.cos(simTimeRef.current * 2.0) * 12;
        owlSpriteRef.current?.draw(
          ctx,
          owlAnimRef.current,
          owlX,
          owlY,
          owlSize * 0.85,
          owlSize * 0.85,
          assets,
        );

        // Leo standing warmly on the left
        leoSpriteRef.current?.draw(
          ctx,
          leoAnimRef.current,
          36,
          canvasHeight - leoSize * 0.9 - 18,
          leoSize * 0.9,
          leoSize * 0.9,
          assets,
        );

        // Draw Flying Envelopes in Catch phase
        if (scene1SubPhaseRef.current === 'catch') {
          const envW = getConfig('assetEnvelopeWidth') as number;
          const envH = getConfig('assetEnvelopeHeight') as number;

          for (const env of envelopesRef.current) {
            ctx.save();
            const wobbleX = env.wobble > 0 ? Math.sin(env.wobble * 48) * 10 : 0;
            ctx.translate(env.x + wobbleX, env.y);

            // Warm golden aura around flying envelope
            const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, envW * 0.68);
            aura.addColorStop(0, 'rgba(252, 211, 77, 0.42)');
            aura.addColorStop(1, 'rgba(45, 212, 191, 0)');
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(0, envW * 0.68), 0, Math.PI * 2);
            ctx.fill();

            drawAsset(
              ctx,
              assets.item_envelope,
              -envW / 2,
              -envH / 2,
              envW,
              envH,
              (c) => {
                c.fillStyle = THEME.parchment;
                c.beginPath();
                c.roundRect(-envW / 2, -envH / 2, envW, envH, 14);
                c.fill();
              },
            );

            // Draw item visual badge on left half of envelope
            const iconH = 74;
            if (env.wordObj.isSpritesheet) {
              owlSpriteRef.current?.draw(
                ctx,
                {currentAction: 'AVIAN_IDLE', currentFrame: 0, timer: 0},
                -envW * 0.42,
                -iconH / 2,
                iconH,
                iconH,
                assets,
              );
            } else {
              const ar = getConfig(env.wordObj.aspectConfigKey) as number;
              const iconW = iconH * ar;
              drawAsset(
                ctx,
                assets[env.wordObj.assetKey],
                -envW * 0.25 - iconW / 2,
                -iconH / 2,
                iconW,
                iconH,
                (c) => {
                  c.fillStyle = THEME.turquoise;
                  c.beginPath();
                  c.arc(-envW * 0.25, 0, 26, 0, Math.PI * 2);
                  c.fill();
                },
              );
            }

            // Crisp readable word pill on right half of envelope
            ctx.fillStyle = 'rgba(15, 23, 56, 0.92)';
            ctx.strokeStyle = THEME.amberGlow;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(-6, -24, envW * 0.48, 48, 12);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = `900 24px ${THEME.fontBody}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(env.wordObj.word, -6 + envW * 0.24, 1);

            // Key number badge (1 / 2 / 3)
            ctx.fillStyle = THEME.amber;
            ctx.beginPath();
            ctx.arc(-envW * 0.42, -envH * 0.38, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#090e24';
            ctx.font = `900 17px ${THEME.fontBody}`;
            ctx.fillText(String(env.keyIndex), -envW * 0.42, -envH * 0.38 + 1);

            ctx.restore();
          }
        }
      }

      // --- LEVEL 3: Scene 2 (Gate 7 — 3 Glowing Perspective Rails + Sled + Grammar Arches) ---
      if (lvl === 3) {
        // Glowing rail highlight strips & moving sleepers
        for (let lane = 0; lane < 3; lane++) {
          const isSelected = lane === sledTargetLaneRef.current;
          const pTop = projectRail(lane, 0);
          const pBot = projectRail(lane, 1.08);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(pTop.x - 16, pTop.y);
          ctx.lineTo(pTop.x + 16, pTop.y);
          ctx.lineTo(pBot.x + 95, pBot.y);
          ctx.lineTo(pBot.x - 95, pBot.y);
          ctx.closePath();
          ctx.fillStyle = isSelected
            ? 'rgba(45, 212, 191, 0.22)'
            : 'rgba(15, 23, 56, 0.12)';
          ctx.fill();

          if (isSelected) {
            ctx.strokeStyle = 'rgba(94, 234, 212, 0.72)';
            ctx.lineWidth = 3;
            ctx.stroke();
          }

          // Animated glowing rail ties
          for (let step = 0; step < 7; step++) {
            const d = (step / 7 + railScrollRef.current / 7) % 1;
            const pt = projectRail(lane, d);
            const halfW = 24 * pt.scale;
            ctx.strokeStyle = isSelected
              ? 'rgba(252, 211, 77, 0.6)'
              : 'rgba(56, 189, 248, 0.28)';
            ctx.lineWidth = Math.max(1.5, 4 * pt.scale);
            ctx.beginPath();
            ctx.moveTo(pt.x - halfW, pt.y);
            ctx.lineTo(pt.x + halfW, pt.y);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Approaching 3-option Grammar Arch Gate
        const gate = activeGateRef.current;
        if (gate) {
          for (let lane = 0; lane < 3; lane++) {
            const pt = projectRail(lane, gate.depth);
            const archW = 230 * pt.scale;
            const archH = 148 * pt.scale;
            const isTargetLane = lane === sledTargetLaneRef.current;

            ctx.save();
            ctx.translate(pt.x, pt.y - archH * 0.45);

            // Arch pillars & glowing frame
            ctx.strokeStyle = isTargetLane ? THEME.amberGlow : THEME.turquoise;
            ctx.lineWidth = Math.max(2, 6 * pt.scale);
            ctx.fillStyle = isTargetLane
              ? 'rgba(25, 38, 86, 0.88)'
              : 'rgba(13, 21, 51, 0.84)';

            ctx.beginPath();
            ctx.roundRect(-archW / 2, -archH / 2, archW, archH * 0.62, 18 * pt.scale);
            ctx.fill();
            ctx.stroke();

            // Arch legs
            ctx.beginPath();
            ctx.moveTo(-archW * 0.44, archH * 0.12);
            ctx.lineTo(-archW * 0.44, archH * 0.55);
            ctx.moveTo(archW * 0.44, archH * 0.12);
            ctx.lineTo(archW * 0.44, archH * 0.55);
            ctx.stroke();

            // Crisp Grammar Option Label
            const label = gate.laneOptions[lane];
            ctx.fillStyle = '#ffffff';
            ctx.font = `900 ${Math.max(12, Math.round(30 * pt.scale))}px ${THEME.fontBody}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, 0, -archH * 0.19);

            ctx.restore();
          }
        }

        // Player Star Express Sled Cart
        const sledPt = projectRail(sledLanePosRef.current, 0.96);
        const sledW = getConfig('assetSledCartWidth') as number;
        const sledH = getConfig('assetSledCartHeight') as number;
        const tilt = (sledTargetLaneRef.current - sledLanePosRef.current) * 0.22;

        ctx.save();
        ctx.translate(sledPt.x, sledPt.y - 36);
        ctx.rotate(tilt);

        // Soft glow underneath sled runners
        const glow = ctx.createRadialGradient(0, 48, 12, 0, 48, 95);
        glow.addColorStop(0, 'rgba(45, 212, 191, 0.55)');
        glow.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.ellipse(0, 48, 92, 26, 0, 0, Math.PI * 2);
        ctx.fill();

        drawAsset(
          ctx,
          assets.item_sled_cart,
          -sledW / 2,
          -sledH / 2,
          sledW,
          sledH,
          (c) => {
            c.fillStyle = THEME.turquoise;
            c.beginPath();
            c.roundRect(-sledW / 2, -sledH / 2, sledW, sledH, 16);
            c.fill();
          },
        );
        ctx.restore();
      }

      // --- LEVEL 4: Scene 3 (Wonder Market — Bubbling Cauldron & Levitating Wand) ---
      if (lvl === 4) {
        if (scene3SubPhaseRef.current === 'potion') {
          const cauldW = getConfig('assetCauldronWidth') as number;
          const cauldH = getConfig('assetCauldronHeight') as number;
          const bob = Math.sin(simTimeRef.current * 3.1) * 4;

          // Swirling turquoise magic aura behind cauldron
          const glow = ctx.createRadialGradient(688, 420, 20, 688, 420, 175);
          glow.addColorStop(0, 'rgba(45, 212, 191, 0.45)');
          glow.addColorStop(1, 'rgba(45, 212, 191, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(688, 420, 175, 0, Math.PI * 2);
          ctx.fill();

          drawAsset(
            ctx,
            assets.item_cauldron,
            688 - cauldW / 2,
            435 - cauldH / 2 + bob,
            cauldW,
            cauldH,
            (c) => {
              c.fillStyle = THEME.amethyst;
              c.beginPath();
              c.arc(688, 435, 95, 0, Math.PI * 2);
              c.fill();
            },
          );

          // Rising bubbling potion bubbles
          for (let b = 0; b < 6; b++) {
            const bt = (simTimeRef.current * 0.7 + b * 0.19) % 1;
            const bx = 635 + ((b * 23) % 106) + Math.sin(simTimeRef.current * 3 + b) * 10;
            const by = 365 - bt * 115;
            const br = Math.max(0, (1 - bt) * 11 + 3);
            ctx.fillStyle = `rgba(94, 234, 212, ${(1 - bt) * 0.7})`;
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
          }

          // Parabolic thrown ingredients
          for (const item of thrownItemsRef.current) {
            const x = item.startX + (item.endX - item.startX) * item.t;
            const arcY = -210 * Math.sin(item.t * Math.PI);
            const y = item.startY + (item.endY - item.startY) * item.t + arcY;
            const h = 92 * (1 - item.t * 0.35);
            const w = h * item.aspectRatio;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(item.t * Math.PI * 2);
            drawAsset(ctx, assets[item.assetKey], -w / 2, -h / 2, w, h, (c) => {
              c.fillStyle = THEME.amberGlow;
              c.beginPath();
              c.arc(0, 0, 24, 0, Math.PI * 2);
              c.fill();
            });
            ctx.restore();
          }
        } else {
          // Levitating Magic Wand with rotating crystal starlight ring
          const wandH = 220;
          const wandW = wandH * (getConfig('assetMagicWandAspectRatio') as number);
          const floatY = 215 + Math.sin(simTimeRef.current * 2.4) * 14;

          ctx.save();
          ctx.translate(688, floatY);
          const halo = ctx.createRadialGradient(0, 0, 14, 0, 0, 155);
          halo.addColorStop(0, 'rgba(252, 211, 77, 0.5)');
          halo.addColorStop(0.6, 'rgba(45, 212, 191, 0.22)');
          halo.addColorStop(1, 'rgba(45, 212, 191, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, 155, 0, Math.PI * 2);
          ctx.fill();

          // Orbiting stars
          for (let s = 0; s < 6; s++) {
            const a = simTimeRef.current * 1.4 + (s * Math.PI * 2) / 6;
            ctx.fillStyle = s % 2 === 0 ? THEME.amberGlow : THEME.turquoiseBright;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * 118, Math.sin(a) * 52, 5.5, 0, Math.PI * 2);
            ctx.fill();
          }

          drawAsset(
            ctx,
            assets.item_magic_wand,
            -wandW / 2,
            -wandH / 2,
            wandW,
            wandH,
            (c) => {
              c.strokeStyle = THEME.turquoiseBright;
              c.lineWidth = 10;
              c.beginPath();
              c.moveTo(-60, 60);
              c.lineTo(60, -60);
              c.stroke();
            },
          );
          ctx.restore();
        }
      }

      // --- LEVEL 5: Scene 4 (Crystal Hall — Leo vs. Boss Frostimp) ---
      if (lvl === 5) {
        // Leo on the left
        leoSpriteRef.current?.draw(
          ctx,
          leoAnimRef.current,
          140,
          canvasHeight - leoSize - 42,
          leoSize * 1.05,
          leoSize * 1.05,
          assets,
        );

        // Snowy fluttering behind Leo
        owlSpriteRef.current?.draw(
          ctx,
          owlAnimRef.current,
          82,
          230 + Math.sin(simTimeRef.current * 2.6) * 14,
          owlSize * 0.85,
          owlSize * 0.85,
          assets,
        );

        // Boss Frostimp on the right (horizontally flipped to face LEFT toward Leo!)
        const bossW = getConfig('assetBossFrostimpWidth') as number;
        const bossH = getConfig('assetBossFrostimpHeight') as number;
        const defeatT = bossDefeatedAnimRef.current;
        const bossX = 1020 + defeatT * 180;
        const bossY = 395 + Math.sin(simTimeRef.current * 2.8) * 18 - defeatT * 240;

        ctx.save();
        ctx.translate(bossX, bossY);
        if (defeatT > 0) {
          ctx.rotate(defeatT * 5);
          ctx.globalAlpha = Math.max(0, 1 - defeatT * 0.75);
        }

        // Hexagonal Ice Shield around Frostimp
        if (scene4ShieldHpRef.current > 0) {
          const shieldR = 165;
          const hpRatio =
            scene4ShieldHpRef.current / Math.max(1, getConfig('bossShieldHp') as number);
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            const px = Math.cos(a) * shieldR;
            const py = Math.sin(a) * shieldR;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle =
            bossHitFlashRef.current > 0
              ? 'rgba(252, 211, 77, 0.38)'
              : `rgba(56, 189, 248, ${0.14 + hpRatio * 0.16})`;
          ctx.fill();
          ctx.strokeStyle =
            bossHitFlashRef.current > 0 ? '#ffffff' : THEME.turquoiseBright;
          ctx.lineWidth = 4.5;
          ctx.stroke();
          ctx.restore();
        }

        // Flip Frostimp horizontally so it faces Leo on the left
        ctx.save();
        ctx.scale(-1, 1);
        drawAsset(
          ctx,
          assets.boss_frostimp,
          -bossW / 2,
          -bossH / 2,
          bossW,
          bossH,
          (c) => {
            c.fillStyle = THEME.amethyst;
            c.beginPath();
            c.arc(0, 0, 88, 0, Math.PI * 2);
            c.fill();
          },
        );
        ctx.restore();

        // Stolen Golden New Year Star hovering above Frostimp
        const starH = 88;
        const starW = starH * (getConfig('assetChristmasStarAspectRatio') as number);
        drawAsset(
          ctx,
          assets.item_christmas_star,
          -starW / 2,
          -bossH / 2 - 68 + Math.sin(simTimeRef.current * 4) * 6,
          starW,
          starH,
          (c) => {
            c.fillStyle = THEME.amberGlow;
            c.beginPath();
            c.arc(0, -bossH / 2 - 30, 30, 0, Math.PI * 2);
            c.fill();
          },
        );
        ctx.restore();

        // Active Wand Spell Bolts flying across Crystal Hall
        for (const bolt of spellBoltsRef.current) {
          const bx = bolt.x + (bolt.targetX - bolt.x) * bolt.t;
          const by =
            bolt.y +
            (bolt.targetY - bolt.y) * bolt.t -
            Math.sin(bolt.t * Math.PI) * (bolt.isMega ? 35 : 55);
          const radius = bolt.isMega ? 34 : 18;

          if (bolt.isMega) {
            ctx.save();
            ctx.strokeStyle = 'rgba(252, 211, 77, 0.85)';
            ctx.lineWidth = 14;
            ctx.beginPath();
            ctx.moveTo(bolt.x, bolt.y);
            ctx.lineTo(bx, by);
            ctx.stroke();
            ctx.restore();
          }

          const g = ctx.createRadialGradient(bx, by, 2, bx, by, radius);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.5, bolt.isMega ? THEME.amberGlow : THEME.turquoiseBright);
          g.addColorStop(1, 'rgba(45, 212, 191, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, Math.max(0, radius), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // --- LEVEL 6: Finale (Festive New Year Trees & Leo celebrating in Crystal Hall) ---
      if (lvl === 6) {
        const treeH = 310;
        const treeW = treeH * (getConfig('assetSnowTreeAspectRatio') as number);
        drawAsset(
          ctx,
          assets.item_snow_tree,
          46,
          canvasHeight - treeH - 22,
          treeW,
          treeH,
          () => {},
        );
        drawAsset(
          ctx,
          assets.item_snow_tree,
          canvasWidth - treeW - 46,
          canvasHeight - treeH - 22,
          treeW,
          treeH,
          () => {},
        );
      }
    } else {
      // START / VICTORY lively background characters
      leoSpriteRef.current?.draw(
        ctx,
        leoAnimRef.current,
        92,
        canvasHeight - leoSize - 32,
        leoSize,
        leoSize,
        assets,
      );
      owlSpriteRef.current?.draw(
        ctx,
        owlAnimRef.current,
        canvasWidth - owlSize - 90,
        155 + Math.sin(simTimeRef.current * 2) * 16,
        owlSize,
        owlSize,
        assets,
      );
    }

    // 3. Spark Particles
    for (const p of particlesRef.current) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0, p.size * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Gentle Snowfall foreground
    ctx.fillStyle = '#ffffff';
    for (const flake of snowflakesRef.current) {
      ctx.globalAlpha = flake.alpha;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, Math.max(0, flake.r), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  };

  // --- Ref-Cached Game Loop ---
  const updateRef = useRef(update);
  const drawRef = useRef(draw);
  updateRef.current = update;
  drawRef.current = draw;

  const drawCanvasFrame = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) drawRef.current(ctx);
  }, []);

  useEffect(() => {
    if (!isPageVisible) return;

    stepperRef.current = createFixedStepper(
      getConfig('stepMs') as number,
      getConfig('maxSubSteps') as number,
    );
    let raf = 0;
    const loop = (time: number) => {
      stepperRef.current?.(time, (dt) => updateRef.current(dt));
      drawCanvasFrame();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [assetsReady, drawCanvasFrame, isPageVisible]);

  // Derived HUD/Scene values
  const currentChapter = CHAPTERS.find((c) => c.level === gameState.level) ?? CHAPTERS[0];
  const currentGuild =
    STARLIGHT_GUILDS.find((g) => g.id === profile.guildId) ?? STARLIGHT_GUILDS[0];
  const currentScene1Word = SCENE1_WORDS[scene1WordIdx] ?? SCENE1_WORDS[0];
  const currentScene2Gate = SCENE2_GATES[scene2GateIdx] ?? SCENE2_GATES[0];

  const isMusicPlaying = !['START', 'GAME_OVER'].includes(gameState.status);
  const showHearts = gameState.status === 'PLAYING' && (gameState.level === 3 || gameState.level === 5);

  return (
    <div
      className="fixed inset-0 w-screen h-screen overflow-hidden touch-none flex flex-col bg-[#090e24] text-slate-50 select-none"
      style={{fontFamily: THEME.fontBody}}>
      {/* Distinctive Storybook Fonts (Cyrillic + Latin) */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&family=Philosopher:wght@700&display=swap');`}</style>

      {!assetsReady && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#090e24] text-amber-200 gap-3">
          <Sparkles className="animate-spin text-teal-300" size={36} />
          <div
            className="text-xl font-bold"
            style={{fontFamily: THEME.fontDisplay}}>
            Открываем ворота Зимней Академии...
          </div>
        </div>
      )}

      <BackgroundMusic
        url={BACKGROUND_MUSIC_PATH}
        isPlaying={isMusicPlaying}
        isMuted={musicMuted}
        volume={effectiveMusicVolume}
      />

      {/* COMPACT TOP HUD BAR (Fits 360px portrait without overflow) */}
      <header className="w-full max-w-full overflow-x-hidden flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 px-2 sm:px-3 py-1.5 bg-[#0c1330]/95 border-b border-teal-400/30 z-20 shrink-0">
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 min-w-0">
          <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-indigo-950/90 border border-teal-400/40 text-[10px] sm:text-xs font-extrabold text-teal-200 whitespace-nowrap">
            {currentChapter.level}/{TOTAL_LEVELS} {currentChapter.shortTitle}
          </span>

          <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-amber-950/70 border border-amber-400/45 text-[10px] sm:text-xs font-extrabold text-amber-300 flex items-center gap-1 whitespace-nowrap">
            <Star size={12} className="fill-amber-300 shrink-0" />
            <span>{gameState.score}</span>
          </span>

          {showHearts && (
            <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-rose-950/70 border border-rose-400/45 text-[10px] sm:text-xs font-extrabold text-rose-200 flex items-center gap-0.5 whitespace-nowrap">
              {Array.from({length: getConfig('startingLives') as number}).map((_, idx) => (
                <Heart
                  key={idx}
                  size={12}
                  className={
                    idx < (gameState.lives ?? 0)
                      ? 'text-rose-400 fill-rose-400'
                      : 'text-slate-600'
                  }
                />
              ))}
            </span>
          )}

          {gameState.status === 'PLAYING' && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playCrispClick();
                setIsSpeakingOpen(true);
              }}
              className="px-1.5 sm:px-2 py-0.5 rounded-full bg-purple-900/80 hover:bg-purple-800 border border-purple-400/50 text-[10px] sm:text-xs font-extrabold text-purple-100 whitespace-nowrap transition-colors">
              🎓 Speaking
            </button>
          )}
        </div>

        {/* Compact Voice Settings + Menu cluster */}
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              setIsVoiceSettingsOpen(true);
            }}
            aria-label="Настройки озвучки"
            title="Настройки озвучки"
            className={`shrink-0 px-2 py-1 rounded-lg border text-[10px] sm:text-xs font-extrabold flex items-center gap-1 whitespace-nowrap transition-all ${
              voiceState.isSpeaking
                ? 'bg-teal-900/90 border-amber-300 text-amber-200 shadow-[0_0_12px_rgba(252,211,77,0.45)]'
                : voiceState.voiceEnabled
                  ? 'bg-[#1a254d] hover:bg-[#24346b] border-sky-400/50 text-sky-100'
                  : 'bg-slate-900 hover:bg-slate-800 border-rose-400/50 text-rose-200'
            }`}>
            {voiceState.isSpeaking ? (
              <SpeakingWaveIcon active />
            ) : voiceState.voiceEnabled ? (
              <Volume2 size={14} className="text-teal-300 shrink-0" />
            ) : (
              <VolumeX size={14} className="text-rose-300 shrink-0" />
            )}
            <span className="max-[400px]:hidden">
              {voiceState.isSpeaking
                ? 'Говорит...'
                : voiceState.speedMode === 'slow'
                  ? '🐢 Озвучка'
                  : 'Озвучка'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              if (gameState.status === 'PLAYING') {
                setIsGameMenuOpen((open) => !open);
              } else {
                setIsHowToPlayOpen(true);
              }
            }}
            aria-label="Меню"
            className="shrink-0 px-2 sm:px-2.5 py-1 rounded-lg bg-[#1a254d] hover:bg-[#24346b] border border-teal-300/50 text-slate-50 text-[10px] sm:text-xs font-extrabold flex items-center gap-1 whitespace-nowrap transition-colors">
            <Menu size={15} />
            <span className="max-[400px]:hidden">Меню</span>
          </button>
        </div>
      </header>

      {/* PLAYFIELD AREA */}
      {assetsReady && (
        <div className="flex-1 w-full min-h-0 flex items-center justify-center bg-[#090e24] relative overflow-hidden">
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            onPointerDown={handleCanvasPointerDown}
            style={{
              aspectRatio: `${canvasWidth} / ${canvasHeight}`,
              width: `min(100%, calc(100vh * ${canvasWidth} / ${canvasHeight}))`,
            }}
            className={`h-auto max-w-full max-h-full block shadow-2xl ${isMobile ? '' : 'cursor-pointer'}`}
          />

          {/* Chapter Transition Toast */}
          {chapterToast && gameState.status === 'PLAYING' && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-[#101738]/92 border-2 border-amber-300 text-amber-200 font-extrabold text-xs sm:text-sm shadow-xl whitespace-nowrap">
              {chapterToast}
            </div>
          )}

          {/* SCENE-SPECIFIC INTERACTIVE OVERLAYS */}
          {gameState.status === 'PLAYING' && !softRetryPrompt && (
            <>
              {/* Level 1: Prologue */}
              {gameState.level === 1 && (
                <PrologueOverlay
                  subPhase={prologueSubPhase}
                  profile={profile}
                  onChangeProfile={setProfile}
                  onGoToLetter={() => {
                    setPrologueSubPhase('letter');
                    speakEnglishSentences(
                      PROLOGUE_LETTER.map(
                        (s) => `${s.before}${s.keyword}${s.after}`,
                      ),
                      {groupId: 'prologue-letter'},
                    );
                  }}
                  foundKeywords={prologueFoundKeywords}
                  onClickKeyword={handlePrologueKeyword}
                  onCompletePrologue={() => advanceToChapter(2)}
                />
              )}

              {/* Level 2: Scene 1 — Catch Prompt Strip OR Door Quiz */}
              {gameState.level === 2 && scene1SubPhase === 'catch' && (
                <div className="pointer-events-none absolute top-2 inset-x-0 z-20 flex flex-col items-center gap-1 px-2">
                  <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full bg-[#0e1636]/92 border-2 border-amber-300/70 shadow-xl">
                    <span className="text-xs sm:text-sm font-extrabold text-white">
                      Поймай ({scene1WordIdx + 1}/{SCENE1_WORDS.length}):{' '}
                      <span className="text-amber-300 text-sm sm:text-base uppercase">
                        {currentScene1Word.word}
                      </span>
                      {assistOn && (
                        <span className="text-teal-300 ml-1">
                          ({currentScene1Word.ru})
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        speakEnglish(currentScene1Word.word, {
                          groupId: 'scene1-word',
                        });
                      }}
                      aria-label="Повторить слово"
                      title="Повторить слово"
                      className="min-w-[36px] min-h-[36px] rounded-full bg-teal-400 hover:bg-teal-300 text-slate-950 flex items-center justify-center shadow">
                      <Volume2 size={17} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playCrispClick();
                        speakEnglish(currentScene1Word.word, {
                          slow: true,
                          groupId: 'scene1-word',
                        });
                      }}
                      aria-label="Произнести слово медленно"
                      title="Медленно"
                      className="min-w-[36px] min-h-[36px] rounded-full bg-sky-500/35 hover:bg-sky-500/55 border border-sky-300/70 text-white text-sm flex items-center justify-center shadow">
                      🐢
                    </button>
                  </div>
                  {scene1Feedback && (
                    <div className="px-3 py-0.5 rounded-full bg-[#131d45]/90 border border-teal-300/50 text-teal-200 text-xs font-bold">
                      {scene1Feedback}
                    </div>
                  )}
                </div>
              )}

              {gameState.level === 2 && scene1SubPhase === 'door' && (
                <DoorQuizOverlay
                  questionIndex={scene1DoorIdx}
                  totalQuestions={SCENE1_DOOR_QUIZ.length}
                  question={SCENE1_DOOR_QUIZ[scene1DoorIdx] ?? SCENE1_DOOR_QUIZ[0]}
                  feedback={scene1Feedback}
                  onAnswer={handleDoorAnswer}
                />
              )}

              {/* Level 3: Scene 2 — Gate 7 Grammar Banner + Launch Countdown */}
              {gameState.level === 3 && (
                <>
                  <div className="pointer-events-none absolute top-2 inset-x-0 z-20 flex flex-col items-center gap-1 px-2">
                    <div className="pointer-events-auto max-w-xl w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-[#0d1536]/92 border-2 border-teal-300/70 shadow-xl">
                      <div className="min-w-0">
                        <span className="text-[10px] font-extrabold text-teal-300 uppercase block">
                          Перрон №7 • Ворота {scene2GateIdx + 1} / {SCENE2_GATES.length}{' '}
                          {!showTouchControls && '• ← / → или 1–3'}
                          {showTouchControls && '• Свайп или тап по полосе'}
                        </span>
                        <span className="text-sm sm:text-lg font-extrabold text-amber-200">
                          {currentScene2Gate.sentence}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            speakEnglish(
                              formatGapSentenceForSpeech(
                                currentScene2Gate.sentence,
                              ),
                              {groupId: 'scene2-prompt'},
                            );
                          }}
                          aria-label="Слушать фразу"
                          className="min-w-[40px] min-h-[40px] rounded-xl bg-teal-500/30 hover:bg-teal-500/45 border border-teal-300/60 flex items-center justify-center text-teal-100">
                          <Volume2 size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playCrispClick();
                            speakEnglish(
                              formatGapSentenceForSpeech(
                                currentScene2Gate.sentence,
                              ),
                              {slow: true, groupId: 'scene2-prompt'},
                            );
                          }}
                          aria-label="Слушать фразу медленно"
                          title="Медленно"
                          className="min-w-[38px] min-h-[40px] rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/60 flex items-center justify-center text-sm">
                          🐢
                        </button>
                      </div>
                    </div>
                    {scene2Feedback && (
                      <div className="px-3 py-1 rounded-full bg-[#141e4a]/92 border border-amber-300/60 text-amber-200 text-xs font-extrabold">
                        {scene2Feedback}
                      </div>
                    )}
                  </div>

                  {scene2LaunchText && (
                    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                      <div
                        className="px-6 py-3 rounded-2xl bg-[#0c1330]/92 border-2 border-amber-300 text-amber-300 text-xl sm:text-3xl font-black shadow-2xl"
                        style={{fontFamily: THEME.fontDisplay}}>
                        {scene2LaunchText}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Level 4: Scene 3 — Wonder Market */}
              {gameState.level === 4 && (
                <Scene3Overlay
                  subPhase={scene3SubPhase}
                  collected={scene3Collected}
                  feedback={scene3Feedback}
                  assistOn={assistOn}
                  onTossIngredient={handleTossIngredient}
                  anagramIndex={scene3AnagramIdx}
                  builtLetters={scene3BuiltLetters}
                  onPickLetterIndex={handlePickAnagramLetter}
                  onClearLetters={() => {
                    gameAudio.playCrispClick();
                    setScene3BuiltLetters([]);
                  }}
                />
              )}

              {/* Level 5: Scene 4 — Boss Frostimp */}
              {gameState.level === 5 && (
                <Scene4BossOverlay
                  shieldHp={scene4ShieldHp}
                  maxShieldHp={getConfig('bossShieldHp') as number}
                  activeSpell={scene4ActiveSpell}
                  spellIndex={scene4SpellIdx}
                  feedback={scene4Feedback}
                  onCastSpark={handleCastBossSpark}
                  onAnswerSpell={handleAnswerBossSpell}
                />
              )}

              {/* Level 6: Finale — Archmage Albin's Personalized Letter */}
              {gameState.level === 6 && (
                <FinaleOverlay
                  profile={profile}
                  guild={currentGuild}
                  questionIndex={finaleQIdx}
                  feedback={finaleFeedback}
                  onAnswerTF={handleFinaleTF}
                />
              )}
            </>
          )}

          {/* Kid-Friendly Soft Retry Card (Zero-stress chapter retry on 0 hearts) */}
          {gameState.status === 'PLAYING' && softRetryPrompt && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
              <div className="w-full max-w-md rounded-2xl border-2 border-amber-300/70 bg-[#121a3d] p-5 text-center space-y-3 shadow-2xl">
                <h3
                  className="text-2xl font-bold text-amber-300"
                  style={{fontFamily: THEME.fontDisplay}}>
                  Попробуем ещё раз! ✦
                </h3>
                <p className="text-sm text-slate-200">{softRetryPrompt}</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    gameAudio.playConfirmSelect();
                    setupChapter(gameState.level);
                  }}
                  className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-amber-300 text-slate-950 font-extrabold text-base flex items-center justify-center gap-2 shadow-lg">
                  <RotateCw size={18} />
                  Повторить эту сцену
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* ROOT-MOUNTED FULL-VIEWPORT OVERLAYS & MENUS                         */}
      {/* =================================================================== */}

      {/* START MENU */}
      {gameState.status === 'START' && !autoStartPending && assetsReady && (
        <MenuOverlay tone="neutral" zIndex={40} backdropClassName="bg-[#070b1d]/80">
          <div
            className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center rounded-2xl border-2 border-teal-300/60 bg-gradient-to-b from-[#131d45] to-[#0b1026] text-slate-50 p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[0_0_50px_rgba(45,212,191,0.3)]"
            style={{fontFamily: THEME.fontBody}}>
            <div className="flex items-center gap-2 [@media(max-height:450px)]:hidden">
              <img
                src={ASSETS_MANIFEST.item_christmas_star}
                alt="Starlight Emblem"
                className="w-10 h-auto object-contain drop-shadow"
              />
              <img
                src={ASSETS_MANIFEST.item_envelope}
                alt="Starlight Letter"
                className="w-12 h-auto object-contain drop-shadow"
              />
            </div>

            <div className="text-center">
              <h1
                className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold text-amber-300 leading-tight drop-shadow"
                style={{fontFamily: THEME.fontDisplay}}>
                Зимняя Академия
              </h1>
              <p className="text-xs sm:text-sm text-teal-200 font-bold mt-0.5 line-clamp-2">
                Новогодний квест по английскому: 6 глав, озвучка и режим Speaking
              </p>
            </div>

            {/* Primary CTA placed ABOVE secondary items so it never sits below fold */}
            <button
              type="button"
              onClick={() => {
                gameAudio.playPowerupChime();
                initGame();
              }}
              autoFocus
              data-testid="start-button"
              className="w-full min-h-[48px] px-6 py-2.5 [@media(max-height:450px)]:py-2 rounded-xl bg-gradient-to-r from-teal-400 via-sky-400 to-amber-300 hover:brightness-110 text-slate-950 font-black text-base sm:text-lg [@media(max-height:450px)]:text-sm flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95">
              <Play size={20} />
              Начать приключение
            </button>

            <div className="w-full grid grid-cols-2 gap-2 [@media(max-height:450px)]:gap-1.5">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsChapterMapOpen(true);
                }}
                className="min-h-[48px] px-3 py-2 rounded-xl bg-[#1a2654] hover:bg-[#233470] border border-sky-400/45 text-sky-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5">
                <Star size={16} className="text-amber-300 shrink-0" />
                <span>Карта глав</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsSpeakingOpen(true);
                }}
                className="min-h-[48px] px-3 py-2 rounded-xl bg-indigo-900/90 hover:bg-indigo-800 border border-purple-400/50 text-purple-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5">
                <span>🎓 Speaking</span>
              </button>
            </div>

            <div className="w-full flex items-center justify-between text-[11px] text-slate-300 pt-1 border-t border-slate-700/60 [@media(max-height:450px)]:hidden">
              <span>
                Лучший счёт: <strong className="text-amber-300">{bestScore} ★</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className="text-teal-300 hover:text-teal-200 font-bold underline">
                Как играть?
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* GAME MENU OVERLAY (Paused while status stays PLAYING) */}
      {isGameMenuOpen && gameState.status === 'PLAYING' && (
        <GameMenuModal
          sfxMuted={sfxMuted}
          musicMuted={musicMuted}
          assistOn={assistOn}
          onResume={() => setIsGameMenuOpen(false)}
          onToggleSfx={() => {
            const nextMuted = gameAudio.toggleMute();
            setSfxMuted(nextMuted);
            if (!nextMuted) gameAudio.playCrispClick();
          }}
          onToggleMusic={() => setMusicMuted((m) => !m)}
          onToggleAssist={() => setAssistOn((a) => !a)}
          onRetryLevel={() => {
            setIsGameMenuOpen(false);
            startRun(gameStateRef.current.level, levelStartScoreRef.current);
          }}
          onOpenChapterMap={() => setIsChapterMapOpen(true)}
          onOpenSpeaking={() => setIsSpeakingOpen(true)}
          onOpenHowToPlay={() => setIsHowToPlayOpen(true)}
          onQuitToMenu={() => {
            stopSpeech();
            setIsGameMenuOpen(false);
            setIsHowToPlayOpen(false);
            setIsChapterMapOpen(false);
            setIsSpeakingOpen(false);
            setIsVoiceSettingsOpen(false);
            setGameState((prev) => ({...prev, status: 'START'}));
          }}
        />
      )}

      {/* CHAPTER MAP MODAL */}
      {isChapterMapOpen && (
        <ChapterMapModal
          currentLevel={gameState.level}
          completedChapters={completedChapters}
          onSelectChapter={(lvl) => {
            setIsChapterMapOpen(false);
            setIsGameMenuOpen(false);
            startRun(lvl, gameStateRef.current.score);
          }}
          onClose={() => setIsChapterMapOpen(false)}
        />
      )}

      {/* SPEAKING TEACHER MODULE */}
      {isSpeakingOpen && (
        <SpeakingModal onClose={() => setIsSpeakingOpen(false)} />
      )}

      {/* HOW TO PLAY MODAL (Stacks above Game Menu with zIndex 60) */}
      {isHowToPlayOpen && (
        <HowToPlayModal onClose={() => setIsHowToPlayOpen(false)} />
      )}

      {/* VOICE & AUDIO SETTINGS POPOVER (Stacks above all modals with zIndex 65) */}
      {isVoiceSettingsOpen && (
        <VoiceSettingsModal
          musicVolume={musicVolume}
          musicMuted={musicMuted}
          sfxVolume={sfxVolume}
          sfxMuted={sfxMuted}
          onChangeMusicVolume={(v) => {
            setMusicVolume(v);
            if (v > 0 && musicMuted) setMusicMuted(false);
            if (v === 0 && !musicMuted) setMusicMuted(true);
          }}
          onToggleMusicMute={() => setMusicMuted((m) => !m)}
          onChangeSfxVolume={(v) => {
            setSfxVolume(v);
            if (v > 0 && sfxMuted) {
              gameAudio.setMuted(false);
              setSfxMuted(false);
            }
            if (v === 0 && !sfxMuted) {
              gameAudio.setMuted(true);
              setSfxMuted(true);
            }
          }}
          onToggleSfxMute={() => {
            const nextMuted = gameAudio.toggleMute();
            setSfxMuted(nextMuted);
            if (!nextMuted) gameAudio.playCrispClick();
          }}
          onClose={() => setIsVoiceSettingsOpen(false)}
        />
      )}

      {/* LEGACY PAUSED FALLBACK */}
      {gameState.status === 'PAUSED' && (
        <Overlay
          title="ПАУЗА"
          description="Нажми Esc или Продолжить, чтобы вернуться в игру"
          actionLabel="ПРОДОЛЖИТЬ"
          onAction={() =>
            setGameState((prev) => ({...prev, status: 'PLAYING'}))
          }
          icon={<Play size={22} />}
          tone="neutral"
        />
      )}

      {/* GAME OVER FALLBACK */}
      {gameState.status === 'GAME_OVER' && (
        <Overlay
          title="ПОПРОБУЕМ ЕЩЁ РАЗ"
          description={`Звёздные баллы: ${gameState.score}`}
          actionLabel="ПОВТОРИТЬ"
          onAction={initGame}
          icon={<RotateCw size={22} />}
          tone="danger"
        />
      )}

      {/* VICTORY SCREEN */}
      {gameState.status === 'VICTORY' && (
        <MenuOverlay tone="victory" zIndex={45} backdropClassName="bg-[#081526]/85">
          <div
            className="w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center rounded-2xl border-2 border-amber-300/80 bg-gradient-to-b from-[#14204b] to-[#0b112b] text-slate-50 p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 shadow-[0_0_50px_rgba(252,211,77,0.35)]"
            style={{fontFamily: THEME.fontBody}}>
            <Trophy className="text-amber-300 [@media(max-height:450px)]:hidden" size={40} />
            <h2
              className="text-3xl sm:text-4xl [@media(max-height:450px)]:text-2xl font-bold text-amber-300 text-center leading-tight"
              style={{fontFamily: THEME.fontDisplay}}>
              С Новым годом, {profile.name || 'Leo'}!
            </h2>
            <p className="text-xs sm:text-sm text-teal-200 text-center font-bold">
              {currentGuild.symbol} {currentGuild.nameRu} • Ты прошёл все 6 глав Зимней Академии!
            </p>
            <div className="px-4 py-2 rounded-xl bg-amber-950/70 border border-amber-400/50 text-amber-200 font-black text-lg">
              Звёздные баллы: {gameState.score} ★
            </div>

            <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => {
                  gameAudio.playPowerupChime();
                  resetGame();
                }}
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-amber-300 hover:brightness-110 text-slate-950 font-black text-base flex items-center justify-center gap-2 shadow-lg">
                <RotateCw size={18} />
                Играть снова
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsSpeakingOpen(true);
                }}
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-purple-800 hover:bg-purple-700 border border-purple-300/60 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2">
                <span>🎓 Открыть Speaking</span>
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}
    </div>
  );
}
