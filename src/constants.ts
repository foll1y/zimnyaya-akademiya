import {SpriteConfig} from './utils/helper';

/**
 * Thematic visual palette & typography for Зимняя Академия (Starlight Academy).
 */
export const THEME = {
  bgDeep: '#090e24',
  bgPanel: '#111938',
  bgPanelSoft: '#19244d',
  turquoise: '#2dd4bf',
  turquoiseBright: '#5eead4',
  frostBlue: '#38bdf8',
  amber: '#f59e0b',
  amberGlow: '#fcd34d',
  amethyst: '#7c3aed',
  rubyHint: '#fb7185',
  snowWhite: '#f8fafc',
  parchment: '#fef7e0',
  parchmentInk: '#271e3d',
  fontDisplay: "'Philosopher', Georgia, serif",
  fontBody: "'Nunito', system-ui, sans-serif",
} as const;

/**
 * Configuration for the game.
 */
export const CONFIG = {
  playerSprite: {
    value: undefined as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
  },
  title: {
    value: 'Зимняя Академия',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  baseCanvasWidth: {
    value: 1376,
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 768,
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },
  targetFPS: {
    value: 60,
    type: 'number',
    label: 'Target FPS',
    group: 'SYSTEM',
  },
  stepMs: {
    value: 1000 / 60,
    type: 'number',
    label: 'Step MS',
    group: 'SYSTEM',
  },
  maxSubSteps: {
    value: 5,
    type: 'number',
    label: 'Max Sub Steps',
    group: 'SYSTEM',
  },
  backgroundColor: {
    value: '#090e24',
    type: 'color',
    label: 'Background Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#2dd4bf',
    type: 'color',
    label: 'Primary Color',
    group: 'THEME',
  },
  fontFamily: {
    value: "'Nunito', system-ui, sans-serif",
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },
  defaultMusicVolume: {
    value: 0.25,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.65,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },

  // --- Rules & Gameplay Tunables ---
  startingLives: {
    value: 3,
    type: 'number',
    label: 'Starting Hearts',
    group: 'Rules',
  },
  bossShieldHp: {
    value: 6,
    type: 'number',
    label: 'Frostimp Shield HP',
    group: 'Rules',
  },
  gateApproachSpeed: {
    value: 0.145,
    type: 'number',
    label: 'Rail Gate Speed',
    group: 'Rules',
  },
  envelopeSpeed: {
    value: 82,
    type: 'number',
    label: 'Flying Envelope Speed',
    group: 'Rules',
  },
  speakingTimerSeconds: {
    value: 60,
    type: 'number',
    label: 'Speaking Timer (sec)',
    group: 'Rules',
  },
  pointsPerWord: {
    value: 50,
    type: 'number',
    label: 'Points Per Correct Answer',
    group: 'Rules',
  },
  pointsPerSpell: {
    value: 80,
    type: 'number',
    label: 'Points Per Boss Spell',
    group: 'Rules',
  },
  laneSwitchDurationSec: {
    value: 0.18,
    type: 'number',
    label: 'Sled Lane Switch (sec)',
    group: 'CONTROLS',
  },
  swipeThresholdPx: {
    value: 24,
    type: 'number',
    label: 'Touch Swipe Threshold (px)',
    group: 'CONTROLS',
  },
  assistGateSpeedMultiplier: {
    value: 0.72,
    type: 'number',
    label: 'Assist Gate Slowdown',
    group: 'CONTROLS',
  },
  assistEnvelopeSpeedMultiplier: {
    value: 0.7,
    type: 'number',
    label: 'Assist Envelope Slowdown',
    group: 'CONTROLS',
  },
  assistHitboxBonus: {
    value: 22,
    type: 'number',
    label: 'Assist Tap Radius Bonus',
    group: 'CONTROLS',
  },

  // --- Assets Metadata (exact proportions from read_assets_metadata) ---
  assetBgAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Background Aspect Ratio',
    group: 'ASSETS',
  },
  assetBgWidth: {
    value: 1376,
    type: 'number',
    label: 'Background Width',
    group: 'ASSETS',
  },
  assetBgHeight: {
    value: 768,
    type: 'number',
    label: 'Background Height',
    group: 'ASSETS',
  },
  assetEnvelopeAspectRatio: {
    value: 751 / 429,
    type: 'number',
    label: 'Envelope Aspect Ratio',
    group: 'ASSETS',
  },
  assetEnvelopeWidth: {
    value: 228,
    type: 'number',
    label: 'Envelope Draw Width',
    group: 'ASSETS',
  },
  assetEnvelopeHeight: {
    value: 130,
    type: 'number',
    label: 'Envelope Draw Height',
    group: 'ASSETS',
  },
  assetSledCartAspectRatio: {
    value: 679 / 633,
    type: 'number',
    label: 'Sled Cart Aspect Ratio',
    group: 'ASSETS',
  },
  assetSledCartWidth: {
    value: 168,
    type: 'number',
    label: 'Sled Cart Draw Width',
    group: 'ASSETS',
  },
  assetSledCartHeight: {
    value: 157,
    type: 'number',
    label: 'Sled Cart Draw Height',
    group: 'ASSETS',
  },
  assetCauldronAspectRatio: {
    value: 525 / 548,
    type: 'number',
    label: 'Cauldron Aspect Ratio',
    group: 'ASSETS',
  },
  assetCauldronWidth: {
    value: 230,
    type: 'number',
    label: 'Cauldron Draw Width',
    group: 'ASSETS',
  },
  assetCauldronHeight: {
    value: 240,
    type: 'number',
    label: 'Cauldron Draw Height',
    group: 'ASSETS',
  },
  assetBossFrostimpAspectRatio: {
    value: 449 / 727,
    type: 'number',
    label: 'Boss Frostimp Aspect Ratio',
    group: 'ASSETS',
  },
  assetBossFrostimpWidth: {
    value: 198,
    type: 'number',
    label: 'Boss Frostimp Draw Width',
    group: 'ASSETS',
  },
  assetBossFrostimpHeight: {
    value: 320,
    type: 'number',
    label: 'Boss Frostimp Draw Height',
    group: 'ASSETS',
  },
  assetGreenAppleAspectRatio: {
    value: 468 / 527,
    type: 'number',
    label: 'Green Apple Aspect Ratio',
    group: 'ASSETS',
  },
  assetRedSockAspectRatio: {
    value: 582 / 630,
    type: 'number',
    label: 'Red Sock Aspect Ratio',
    group: 'ASSETS',
  },
  assetBlueSnowflakeAspectRatio: {
    value: 575 / 680,
    type: 'number',
    label: 'Blue Snowflake Aspect Ratio',
    group: 'ASSETS',
  },
  assetChristmasStarAspectRatio: {
    value: 644 / 728,
    type: 'number',
    label: 'Christmas Star Aspect Ratio',
    group: 'ASSETS',
  },
  assetMagicWandAspectRatio: {
    value: 811 / 769,
    type: 'number',
    label: 'Magic Wand Aspect Ratio',
    group: 'ASSETS',
  },
  assetWizardHatAspectRatio: {
    value: 688 / 566,
    type: 'number',
    label: 'Wizard Hat Aspect Ratio',
    group: 'ASSETS',
  },
  assetSnowTreeAspectRatio: {
    value: 494 / 852,
    type: 'number',
    label: 'Snow Tree Aspect Ratio',
    group: 'ASSETS',
  },
  assetGiftBoxAspectRatio: {
    value: 620 / 635,
    type: 'number',
    label: 'Gift Box Aspect Ratio',
    group: 'ASSETS',
  },
  assetPortraitElvinAspectRatio: {
    value: 458 / 730,
    type: 'number',
    label: 'Elvin Portrait Aspect Ratio',
    group: 'ASSETS',
  },
  assetPortraitAlbinAspectRatio: {
    value: 639 / 724,
    type: 'number',
    label: 'Albin Portrait Aspect Ratio',
    group: 'ASSETS',
  },
  assetLeoFrameSize: {
    value: 512,
    type: 'number',
    label: 'Leo Sprite Frame Size',
    group: 'ASSETS',
  },
  assetLeoDrawSize: {
    value: 260,
    type: 'number',
    label: 'Leo Draw Size',
    group: 'ASSETS',
  },
  assetOwlFrameSize: {
    value: 512,
    type: 'number',
    label: 'Snowy Owl Frame Size',
    group: 'ASSETS',
  },
  assetOwlDrawSize: {
    value: 156,
    type: 'number',
    label: 'Snowy Owl Draw Size',
    group: 'ASSETS',
  },
};

// Merge customized config values if present (injected by Playground)
const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

export type ConfigKey = keyof typeof CONFIG;

export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

export const PRESETS = {};

export const TOTAL_LEVELS = 6;
export const BACKGROUND_MUSIC_PATH = 'assets/audio/bgm_winter_academy.mp3';

export const ASSETS_MANIFEST: Record<string, string> = {
  bg_snowdrop_cottage: 'assets/images/bg_snowdrop_cottage.png',
  bg_gate_seven_station: 'assets/images/bg_gate_seven_station.png',
  bg_wonder_workshop: 'assets/images/bg_wonder_workshop.png',
  bg_crystal_hall: 'assets/images/bg_crystal_hall.png',
  player_leo_idle: 'assets/images/player_leo_idle.png',
  player_leo_walk: 'assets/images/player_leo_walk.png',
  player_leo_attack: 'assets/images/player_leo_attack.png',
  owl_snowy_avian_idle: 'assets/images/owl_snowy_avian_idle.png',
  owl_snowy_bird_fly: 'assets/images/owl_snowy_bird_fly.png',
  boss_frostimp: 'assets/images/boss_frostimp.png',
  portrait_elvin: 'assets/images/portrait_elvin.png',
  portrait_albin: 'assets/images/portrait_albin.png',
  item_envelope: 'assets/images/item_envelope.png',
  item_sled_cart: 'assets/images/item_sled_cart.png',
  item_cauldron: 'assets/images/item_cauldron.png',
  item_green_apple: 'assets/images/item_green_apple.png',
  item_red_sock: 'assets/images/item_red_sock.png',
  item_blue_snowflake: 'assets/images/item_blue_snowflake.png',
  item_christmas_star: 'assets/images/item_christmas_star.png',
  item_magic_wand: 'assets/images/item_magic_wand.png',
  item_wizard_hat: 'assets/images/item_wizard_hat.png',
  item_snow_tree: 'assets/images/item_snow_tree.png',
  item_gift_box: 'assets/images/item_gift_box.png',
};
