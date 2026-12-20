import {archipelago,scenery} from './archipelago.js?v=isles1';
import {makeGuide,landmark} from './guide.js?v=isles1';
let guide;
import {showCouncil, attachReasoning, localReply, dossier} from './council.js?v=50';
import {castSheet, walkFrame} from './cast.js?v=isles1';
let resumeDoor=null, sceneRun=0;
import { API_BASE } from "./assets/config.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const TILE_SIZE = 40;
const SHEET_TILE = 32;
const VIEW_W = Math.floor(canvas.width / TILE_SIZE);
const VIEW_H = Math.floor(canvas.height / TILE_SIZE);
const WORLD_DEFAULT_W = 56;
const WORLD_DEFAULT_H = 42;
const MOVE_SPEED = 5;
const CURRENT_MODEL = "gpt-6-luna";
const INSIGHTS_REQUIRED = 2;
const FORCE_DECISION_TURNS = 7;
const MINIGAME_INTRO_FRAMES = 105;
const MINIGAME_DEFAULT_MAX_FRAMES = 2400;
const AMBIENT_NPCS_PER_ZONE = 2;
const AMBIENT_NPC_ARCHETYPES = ["A-1", "B-2", "C-3"];
const LEVEL_TEST_ID = "level_0";
const LEVEL0_TERMINAL_MINIGAME = 12; // Math puzzle
const LEVEL0_MINIGAME_POOL = [12, 9, 8]; // puzzle, platform, combat
const DISABLED_MINIGAME_IDS = new Set([1]); // remove space-mash minigame from gameplay
const DEFAULT_TILE_ORDER = ["floor", "wall", "doorClosed", "doorOpen", "terminal", "altFloor", "liquidOrHazard", "panel"];
const AUDIO_DIR = "./assets/audio/";
const SFX = {
  click: "sfx_click.mp3",
  hover: "sfx_hover.mp3",
  error: "sfx_error.mp3",
  next: "sfx_dialog_next.mp3",
  move: "sfx_footstep.mp3",
  mg_start: "mg_start.mp3",
  mg_win: "mg_win.mp3",
  mg_lose: "mg_lose.mp3",
  mg_tick: "mg_tick.mp3",
  combat_swing: "sfx_combat_swing.mp3",
  combat_hit: "sfx_combat_hit.mp3",
  enemy_down: "sfx_enemy_down.mp3",
  player_hurt: "sfx_player_hurt.mp3",
  item_use: "sfx_item_use.mp3"
};

const MUSIC_DIR = "./assets/music/";
const MUSIC_TRACKS = [
  "contemplation.mp3",
  "cosmic.mp3",
  "drift.mp3",
  "grove.mp3",
  "L10_Action.mp3", "L10_Sad.mp3", "L10_T1.mp3", "L10_T2.mp3", "L10_T3.mp3",
  "L1_Action.mp3", "L1_Sad.mp3", "L1_T1.mp3", "L1_T2.mp3", "L1_T3.mp3",
  "L2_Action.mp3", "L2_Main.mp3", "L2_Sad.mp3", "L2_T1.mp3", "L2_T2.mp3", "L2_T3.mp3",
  "L3_Action.mp3", "L3_Main.mp3", "L3_Sad.mp3", "L3_T1.mp3", "L3_T2.mp3", "L3_T3.mp3",
  "L4_Action.mp3", "L4_Sad.mp3", "L4_T1.mp3", "L4_T2.mp3", "L4_T3.mp3",
  "L5_Action.mp3", "L5_Main.mp3", "L5_Sad.mp3", "L5_T1.mp3", "L5_T2.mp3", "L5_T3.mp3",
  "L6_Action.mp3", "L6_Sad.mp3", "L6_T1.mp3", "L6_T2.mp3", "L6_T3.mp3",
  "L7_Action.mp3", "L7_Sad.mp3", "L7_T1.mp3", "L7_T2.mp3", "L7_T3.mp3",
  "L8_Action.mp3", "L8_Main.mp3", "L8_Sad.mp3", "L8_T1.mp3", "L8_T2.mp3", "L8_T3.mp3",
  "L9_Action.mp3", "L9_Main.mp3", "L9_Sad.mp3", "L9_T1.mp3", "L9_T2.mp3", "L9_T3.mp3",
  "resolution.mp3",
  "sunlight.mp3",
  "tension.mp3",
  "thought.mp3",
  "uplifting.mp3",
  "Thème Bureaucratie (Zone Civique & Conseil).mp3",
  "Thème Espace (Station Orbitale).mp3",
  "Thème Laboratoire (Installations Technologiques).mp3",
  "Thème Nature (La Forêt Vivrière).mp3",
  "Thème Urbain (Cité & Ports Logistiques).mp3",
  "Thème d'Investissement  Dialogue Profond (Le Poète  Réflexion).mp3",
  "Thème de Tension (Situation de Crise  Anomalie).mp3",
  "Thème des Mini-jeux (Piratage  Surcharge).mp3",
  "Situation de Choix Éthique (L'Autel).mp3",
  "thème principal menu.mp3"
];
const MUSIC_GENERIC_FALLBACKS = ["contemplation.mp3", "thought.mp3", "tension.mp3", "uplifting.mp3", "resolution.mp3"];
const HYBRID_SPACE_BUILDINGS = [
  "building_space_observatory_01.png",
  "building_space_observatory_02.png",
  "building_space_gate_large.png",
  "building_space_blast_door_large_01.png",
  "building_space_solar_angled.png",
];
const HYBRID_MIXED_PROPS = [
  "vehicle_rustic_wagon_0_01.png",
  "vehicle_rustic_cart_9_01.png",
  "vehicle_scifi_heavy_15_01.png",
  "vehicle_urban_buggy_24_01.png",
  "vehicle_urban_transport_32_01.png",
  "prop_wind_turbine_40_01.png",
];

const TUTORIAL_STEPS = [
  "Suis les points dorés avec les flèches ou touche Y aller.",
  "Parle à Iris puis referme la conversation.",
  "Consulte le terminal turquoise au Belvédère.",
  "Ramasse un cristal lumineux pour obtenir un indice.",
  "Entraîne-toi à voter à l’autel du Belvédère.",
  "Franchis la porte nord pour rejoindre Kymal."
];

// --- LOCALIZATION ---
const LANG = {
  fr: {
    start_game: "COMMENCER LA SIMULATION",
    select_mediator: "CHOISISSEZ VOTRE MÉDIATEUR",
    level: "Niveau",
    objective: "Objectif",
    interact_prompt: "[E] Interagir",
    prompt_talk: "[E] Parler",
    prompt_enter: "[E] Franchir",
    prompt_vote: "[E] Voter",
    prompt_loot: "[E] Récupérer",
    prompt_read: "[E] Lire",
    tutorial_move: "Utilisez ZQSD ou les flèches pour bouger.",
    tutorial_interact: "Approchez un personnage et appuyez sur E pour discuter.",
    tutorial_chat: "Répondez aux questions pour gagner des points.",
    tutorial_skip: "Passer le tutoriel",
    intro_title: "INTRO NIVEAU",
    intro_continue: "[ESPACE] pour continuer",
    choice_title: "FAITES VOTRE CHOIX",
    choice_waiting: "En attente...",
    game_over: "FIN DE LA SIMULATION",
    thanks: "Merci d'avoir joué.",
  },
  en: {
    start_game: "START SIMULATION",
    select_mediator: "CHOOSE YOUR MEDIATOR",
    level: "Level",
    objective: "Objective",
    interact_prompt: "[E] Interact",
    prompt_talk: "[E] Talk",
    prompt_enter: "[E] Enter",
    prompt_vote: "[E] Vote",
    prompt_loot: "[E] Loot",
    prompt_read: "[E] Read",
    tutorial_move: "Use WASD or Arrows to move.",
    tutorial_interact: "Approach a character and press E to chat.",
    tutorial_chat: "Answer questions to earn points.",
    tutorial_skip: "Skip Tutorial",
    intro_title: "LEVEL INTRO",
    intro_continue: "[SPACE] to continue",
    choice_title: "MAKE YOUR CHOICE",
    choice_waiting: "Waiting...",
    game_over: "SIMULATION ENDED",
    thanks: "Thanks for playing.",
  },
  de: {
    start_game: "SIMULATION STARTEN",
    select_mediator: "WÄHLEN SIE IHREN VERMITTLER",
    level: "Ebene",
    objective: "Ziel",
    interact_prompt: "[E] Interagieren",
    prompt_talk: "[E] Reden",
    prompt_enter: "[E] Eintreten",
    prompt_vote: "[E] Abstimmen",
    prompt_loot: "[E] Plündern",
    prompt_read: "[E] Lesen",
    tutorial_move: "Benutzen Sie WASD oder Pfeile zum Bewegen.",
    tutorial_interact: "Gehen Sie zu einem Charakter und drücken Sie E.",
    tutorial_chat: "Beantworten Sie Fragen, um Punkte zu sammeln.",
    tutorial_skip: "Tutorial überspringen",
    intro_title: "LEVEL EINFÜHRUNG",
    intro_continue: "[LEERTASTE] zum Fortfahren",
    choice_title: "TREFFEN SIE IHRE WAHL",
    choice_waiting: "Warten...",
    game_over: "SIMULATION BEENDET",
    thanks: "Danke fürs Spielen.",
  }
};

const getText = (key) => {
  const lang = state.language || "fr";
  return LANG[lang][key] || key;
};

// --- AUDIO HELPERS ---
function playSound(key) {
  if (state.audio.muted) return;
  const file = SFX[key];
  if (!file) return;
  if (!state.audio.sfxCache[key]) {
    state.audio.sfxCache[key] = new Audio(`${AUDIO_DIR}${file}`);
  }
  const sfx = state.audio.sfxCache[key];
  sfx.currentTime = 0;
  sfx.play().catch(() => { });
}

function playLevelMusic(levelId) {
  if (state.audio.muted) return;

  const levelNum = parseLevelNumber(levelId);
  const trackNum = Math.floor(Math.random() * 3) + 1;
  const canonicalLevel = (Number.isFinite(levelNum) && levelNum >= 1 && levelNum <= 10)
    ? levelNum
    : ((((Number.isFinite(levelNum) ? levelNum : 1) - 1) % 10 + 10) % 10) + 1;
  const preferred = "L" + canonicalLevel + "_T" + trackNum + ".mp3";
  const fallbackLevel = "L1_T" + trackNum + ".mp3";
  const genericTrack = MUSIC_GENERIC_FALLBACKS[Math.floor(Math.random() * MUSIC_GENERIC_FALLBACKS.length)];
  const candidates = [
    { src: AUDIO_DIR + preferred, key: preferred },
    { src: AUDIO_DIR + fallbackLevel, key: fallbackLevel },
    { src: MUSIC_DIR + genericTrack, key: genericTrack },
  ];

  if (state.audio.currentTrack === preferred) return;

  if (state.audio.music) {
    state.audio.music.pause();
    state.audio.music = null;
  }

  const tryCandidate = (idx) => {
    if (idx >= candidates.length) {
      console.warn("[AUDIO] No music candidate playable for", levelId);
      return;
    }
    const candidate = candidates[idx];
    const audio = new Audio(candidate.src);
    audio.loop = true;
    audio.volume = 0.5;
    audio.onerror = () => {
      if (state.audio.music === audio) state.audio.music = null;
      tryCandidate(idx + 1);
    };
    state.audio.music = audio;
    state.audio.currentTrack = candidate.key;
    audio.play().catch(e => {
      console.warn("[AUDIO] Music play blocked until interaction:", e.message);
    });
  };

  tryCandidate(0);
}

function parseLevelNumber(sceneId) {
  if (!sceneId) return 1;
  const m = String(sceneId).match(/\d+/);
  return m ? parseInt(m[0], 10) : 1;
}


const uiLevel = document.getElementById("level-id");
const uiDialog = document.getElementById("dialog-box");
const uiDialogName = document.getElementById("dialog-name");
const uiDialogText = document.getElementById("dialog-text");
const uiChoice = document.getElementById("choice-overlay");
const uiChoiceContainer = document.getElementById("choice-container");
const uiPrompt = document.getElementById("interaction-prompt");

let uiChatContainer = null;
let uiChatTarget = null;
let uiChatAvatar = null;
let uiChatLog = null;
let uiChatInput = null;
let uiChatSend = null;
let uiChatHint = null;
let uiChatCollapse = null;
let uiChatMinimized = null;
let uiChatMiniAvatar = null;
let uiObjective = null;
let uiTutorialBox = null;
let uiTutorialStep = null;
let uiTutorialText = null;
let uiTutorialSkip = null;

const state = {
  scenario: null,
  personas: {},
  currentPersonas: {},
  currentSceneId: null,
  levelData: null,
  player: {
    x: 10,
    y: 12,
    pixelX: 10 * TILE_SIZE,
    pixelY: 12 * TILE_SIZE,
    dir: "down",
    isMoving: false,
  },
  entities: [],
  input: { keys: Object.create(null) },
  isLocked: false,
  isChatting: false,
  hasVoted: false,
  pendingDoorTarget: null,
  currentTheme: "nature",
  world: {
    w: WORLD_DEFAULT_W,
    h: WORLD_DEFAULT_H,
    tiles: [],
    deco: [],
    themes: [],
    zoneNames: [],
    zones: [],
  },
  camera: {
    x: 0,
    y: 0,
  },
  assets: {},
  stars: [],
  chatSessions: {},
  currentChatTarget: null,
  globalHistory: [],
  chatOpen: false,
  meta: {
    intelPoints: 0,
    fastTrackCharges: 0,
    modules: {
      minimap: false,
    },
  },
  sceneProgress: {
    userTurns: 0,
    insightsCollected: 0,
    insightsRequired: INSIGHTS_REQUIRED,
    forceDecisionTurns: FORCE_DECISION_TURNS,
    loopBreakerIndex: 0,
    lastPlayerInput: "",
    miniGamesWon: {},
    terminalPuzzleSolved: false,
  },
  tutorial: {
    active: false,
    completedLevel1: false,
    step: 0,
    movedTiles: 0,
    lastTileX: null,
    lastTileY: null,
    awaitingChatReopen: false,
    flags: {
      npcInteracted: false,
      chatSent: false,
      chatCollapsed: false,
      chatReopenedAfterCollapse: false,
      terminalUsed: false,
      insightUsed: false,
      altarVoted: false,
      doorUsed: false,
    },
  },
  choiceHistory: [], // Track decisions across levels
  audio: {
    music: null,
    currentTrack: null,
    muted: false,
    sfxCache: {}
  }
};

const BASE_SPRITES = {
  player: [
    "   444444   ", "  44444444  ", "  44222244  ", "  42232324  ",
    "  11111111  ", "  11311311  ", "  11111111  ", "  31111113  ",
    "   11  11   ", "   11  11   ", "   11  11   ", "  333  333  ",
  ],
  player_up: [
    "   444444   ", "  44444444  ", "  44444444  ", "  44444444  ",
    "  11111111  ", "  11311311  ", "  11111111  ", "  31111113  ",
    "   11  11   ", "   11  11   ", "   11  11   ", "  333  333  ",
  ],
  player_side: [
    "   444444   ", "  44444444  ", "  44422244  ", "  44232244  ",
    "  11111111  ", "  11311111  ", "  11111111  ", "  31111111  ",
    "   11  11   ", "   11  11   ", "   11  11   ", "  333  333  ",
  ],
  npc: [
    "   444444   ", "  44444444  ", "  22222222  ", "  23222232  ",
    "  11111111  ", "  11133111  ", "  11111111  ", "  11111111  ",
    "   11  11   ", "   11  11   ", "   11  11   ", "  222  222  ",
  ],
  floor: [
    "222222222222", "211111111112", "211111111112", "211111111112",
    "211112211112", "211112211112", "211111111112", "211111111112",
    "211111111112", "211111111112", "211111111112", "222222222222",
  ],
  wall: [
    "222222222222", "333333333333", "111111111111", "113311331111",
    "113311331111", "111111111111", "111133311111", "111111111111",
    "113311331111", "113311331111", "111111111111", "222222222222",
  ],
  computer: [
    "222222222222",
    "224444444422",
    "243333333342",
    "243666666342",
    "243611116342",
    "243666666342",
    "243333333342",
    "224444444422",
    "222222222222",
    "211111111112",
    "222222222222",
    "222222222222",
  ],
  door: [
    "222222222222", "211111111112", "211111111112", "211333333312",
    "211333333312", "211111111112", "211111221112", "211111111112",
    "211111111112", "211111111112", "211111111112", "211111111112",
  ],
  altar: [
    "  44444444  ",
    " 4333333334 ",
    " 4366666634 ",
    " 4361111634 ",
    " 4366666634 ",
    " 4333333334 ",
    "  44444444  ",
    "   222222   ",
    "   222222   ",
    "  22222222  ",
    " 2222222222 ",
    "222222222222",
  ]
};


function generateSprite(key, colorMap, flip = false) {
  const data = BASE_SPRITES[key] || BASE_SPRITES.player;
  const size = 32;
  const pixel = size / 12;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const cctx = c.getContext("2d");
  if (flip) {
    cctx.translate(size, 0);
    cctx.scale(-1, 1);
  }
  for (let y = 0; y < 12; y += 1) {
    for (let x = 0; x < 12; x += 1) {
      const ch = data[y][x];
      if (ch !== " " && colorMap[ch]) {
        cctx.fillStyle = colorMap[ch];
        cctx.fillRect(x * pixel, y * pixel, pixel, pixel);
      }
    }
  }
  return c;
}


function inferThemeFromScene(scene) {
  const txt = safeText(scene?.theme).toLowerCase();
  if (/(forest|foret|nature|eco|riv|village|faune|flore)/.test(txt)) return "nature";
  if (/(cyber|virtual|data|corp|city|urbain|prison|neon|ai)/.test(txt)) return "urbain";
  if (/(lab|medical|hopital|surgery|bio|clinique)/.test(txt)) return "laboratoire";
  if (/(space|mars|luna|orbital|station|cosmo|espace)/.test(txt)) return "espace";
  if (/(vote|government|council|senate|policy|bureau|parliament|state)/.test(txt)) return "bureaucratie";
  const n = parseLevelNumber(scene?.id);
  const fallback = ["nature", "urbain", "laboratoire", "espace", "bureaucratie"];
  return Number.isNaN(n) ? "nature" : fallback[(n - 1) % fallback.length];
}

function mapPersonas(list) {
  const map = {};
  for (const p of list || []) {
    if (p?.id) map[String(p.id)] = p;
  }
  return map;
}

function safeText(v) {
  return String(v || "").trim();
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hashStringSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createSeededRandom(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function normalizeText(s) {
  return safeText(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenSet(s) {
  const tokens = normalizeText(s).split(" ").filter((t) => t.length >= 3);
  return new Set(tokens);
}

function overlapScore(a, b) {
  const sa = tokenSet(a);
  const sb = tokenSet(b);
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  sa.forEach((t) => {
    if (sb.has(t)) inter += 1;
  });
  return inter / Math.max(sa.size, sb.size);
}

function worldInBounds(x, y) {
  return x >= 0 && x < state.world.w && y >= 0 && y < state.world.h;
}

function createMatrix(w, h, value) {
  return Array.from({ length: h }, () => Array(w).fill(value));
}

function clearRectInMatrix(matrix, x, y, w, h, value = 0) {
  for (let yy = y; yy < y + h; yy += 1) {
    for (let xx = x; xx < x + w; xx += 1) {
      if (yy >= 0 && yy < matrix.length && xx >= 0 && xx < matrix[0].length) {
        matrix[yy][xx] = value;
      }
    }
  }
}

function isBlockingEntityAt(x, y) {
  return state.entities.some((e) => !e.removed && e.blocking !== false && e.x === x && e.y === y);
}

function isTileWalkable(x, y) {
  if (!worldInBounds(x, y)) return false;
  if (state.world.tiles[y]?.[x] === 1) return false;
  if (isBlockingEntityAt(x, y)) return false;
  return true;
}

function placeIfWalkable(x, y, fallbackX, fallbackY) {
  const tx = clamp(Math.round(x), 1, state.world.w - 2);
  const ty = clamp(Math.round(y), 1, state.world.h - 2);
  if (state.world.tiles[ty]?.[tx] === 1) state.world.tiles[ty][tx] = 0;
  if (!isBlockingEntityAt(tx, ty)) return { x: tx, y: ty };
  const fx = clamp(Math.round(fallbackX), 1, state.world.w - 2);
  const fy = clamp(Math.round(fallbackY), 1, state.world.h - 2);
  return { x: fx, y: fy };
}

function updateCamera() {
  const worldPxW = state.world.w * TILE_SIZE;
  const worldPxH = state.world.h * TILE_SIZE;
  state.camera.x = clamp(
    state.player.pixelX - (canvas.width / 2) + (TILE_SIZE / 2),
    0,
    Math.max(0, worldPxW - canvas.width),
  );
  state.camera.y = clamp(
    state.player.pixelY - (canvas.height / 2) + (TILE_SIZE / 2),
    0,
    Math.max(0, worldPxH - canvas.height),
  );
}

function getAdjacentInteractable() {
  const p = state.player;
  const pTileX = Math.round(p.pixelX / TILE_SIZE);
  const pTileY = Math.round(p.pixelY / TILE_SIZE);
  // Check if player is directly adjacent (distance <= 1)
  return state.entities.find((e) => {
    if (e.removed || typeof e.interact !== "function") return false;
    const eTileX = Math.round((e.pixelX ?? (e.x * TILE_SIZE)) / TILE_SIZE);
    const eTileY = Math.round((e.pixelY ?? (e.y * TILE_SIZE)) / TILE_SIZE);
    return Math.abs(eTileX - pTileX) <= 1 && Math.abs(eTileY - pTileY) <= 1;
  });
}

// Mini-game state
const minigameState = {
  active: false,
  type: 0,
  progress: 0,
  target: 0,
  speed: 4,
  timer: 0,
  lives: 3,
  score: 0,
  sequence: [],
  playerSeq: [],
  keys: {},
  onComplete: null,
  onFail: null,
  frameCount: 0,
  maxFrames: 0,
  phase: "intro",
  introFrames: 0,
  contextTitle: "",
  contextHint: "",
  resumeLabel: "",
  allowSkipIntro: true,
};

// 8 Mini-Game Types
const MINIGAMES = [
  {
    name: "Timing (Barre)",
    desc: "Appuie sur [ESPACE] dans la zone verte.",
    init: (state) => {
      state.progress = 0; state.speed = 3 + Math.random() * 3; state.dir = 1;
      state.target = 70 + Math.random() * 60; // Zone start
      state.width = 60; // Zone width
    },
    update: (state, keys) => {
      state.progress += state.dir * state.speed;
      if (state.progress > 200 || state.progress < 0) state.dir *= -1;
      if (keys[" "]) {
        keys[" "] = false;
        if (state.progress >= state.target && state.progress <= state.target + state.width) return true;
        else state.speed = Math.max(2, state.speed - 0.5); // Penalty
      }
      return false;
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = "#333"; ctx.fillRect(cx - 100, cy + 5, 200, 20);
      ctx.fillStyle = "#4caf50"; ctx.fillRect(cx - 100 + state.target, cy + 5, state.width, 20);
      ctx.fillStyle = "#ffeb3b"; ctx.fillRect(cx - 100 + state.progress - 2, cy + 3, 4, 24);
    }
  },
  {
    name: "Spam (Mash)",
    desc: "Martèle [ESPACE] pour remplir la jauge !",
    init: (state) => { state.progress = 0; },
    update: (state, keys) => {
      if (state.progress > 0) state.progress -= 0.5; // Drain
      if (keys[" "]) { keys[" "] = false; state.progress += 8; }
      return state.progress >= 100;
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = "#333"; ctx.fillRect(cx - 50, cy + 5, 100, 20);
      ctx.fillStyle = "#f44336"; ctx.fillRect(cx - 50, cy + 5, state.progress, 20);
    }
  },
  {
    name: "Hold (Maintien)",
    desc: "Maintiens [ESPACE] pour stabiliser l'onde.",
    init: (state) => { state.progress = 50; state.target = 0; }, // Progress = position, Target = time held
    update: (state, keys) => {
      state.progress += (Math.random() - 0.5) * 8; // Noise
      if (keys[" "]) state.progress += (50 - state.progress) * 0.1; // Stabilize towards center
      else state.progress += (state.progress > 50 ? 2 : -2); // Drift

      state.progress = Math.max(0, Math.min(100, state.progress));

      if (state.progress > 40 && state.progress < 60) state.target += 1;
      else state.target = Math.max(0, state.target - 2);

      return state.target > 60; // Hold for 1 second approx
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = "#333"; ctx.fillRect(cx - 50, cy + 5, 100, 20);
      ctx.fillStyle = "#4caf50"; ctx.fillRect(cx - 10, cy + 5, 20, 20); // Safe zone
      ctx.fillStyle = "#fff"; ctx.fillRect(cx - 50 + state.progress - 2, cy + 3, 4, 24); // Cursor
      ctx.fillStyle = "#2196f3"; ctx.fillRect(cx - 50 + 50 - 2, cy + 30, (state.target / 60) * 100, 5); // Time bar
    }
  },
  {
    name: "Sequence (Simon)",
    desc: "Mémorise et répète (Haut, Bas, Gauche, Droite)",
    init: (state) => {
      const dirs = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
      state.sequence = Array.from({ length: 4 }, () => dirs[Math.floor(Math.random() * 4)]);
      state.playerSeq = [];
      state.timer = 60; // Show time
    },
    update: (state, keys) => {
      if (state.timer > 0) { state.timer--; return false; }

      const input = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].find(k => keys[k]);
      if (input) {
        keys[input] = false;
        if (input === state.sequence[state.playerSeq.length]) {
          state.playerSeq.push(input);
          if (state.playerSeq.length === state.sequence.length) return true;
        } else {
          state.playerSeq = []; // Mistake, start over
          state.timer = 30; // Brief pause to show error
        }
      }
      return false;
    },
    draw: (ctx, state, cx, cy) => {
      const map = { ArrowUp: "?", ArrowDown: "?", ArrowLeft: "?", ArrowRight: "?" };
      ctx.fillStyle = "white"; ctx.font = "20px Arial";
      if (state.timer > 0 && state.playerSeq.length === 0) {
        ctx.fillText(state.sequence.map(k => map[k]).join(" "), cx, cy + 20);
      } else if (state.timer > 0) {
        ctx.fillStyle = "red"; ctx.fillText("ERREUR", cx, cy + 20);
      } else {
        const display = state.sequence.map((k, i) => i < state.playerSeq.length ? map[k] : "_").join(" ");
        ctx.fillText(display, cx, cy + 20);
      }
    }
  },
  {
    name: "Catch (Attrape)",
    desc: "Attrape la cible avec [GAUCHE]/[DROITE] !",
    init: (state) => { state.progress = 50; state.target = Math.random() * 80 + 10; state.speed = 1; },
    update: (state, keys) => {
      // Target moves erratically
      state.target += (Math.random() - 0.5) * 6;
      state.target = Math.max(10, Math.min(90, state.target));

      if (keys["ArrowLeft"] || keys["a"]) state.progress -= 3;
      if (keys["ArrowRight"] || keys["d"]) state.progress += 3;
      state.progress = Math.max(0, Math.min(100, state.progress));

      if (Math.abs(state.progress - state.target) < 10) state.timer++;
      else state.timer = 0;

      return state.timer > 30;
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = "#333"; ctx.fillRect(cx - 50, cy + 5, 100, 20);
      ctx.fillStyle = "#ffeb3b"; ctx.fillRect(cx - 50 + state.target - 5, cy + 5, 10, 20); // Target
      ctx.fillStyle = "#2196f3"; ctx.fillRect(cx - 50 + state.progress - 5, cy + 10, 10, 10); // Player
    }
  },
  {
    name: "Dodge (Esquive)",
    desc: "Evite le mur rouge avec [HAUT]/[BAS] ! (Survis 3s)",
    init: (state) => { state.progress = 50; state.target = 50; state.timer = 0; },
    update: (state, keys) => {
      // Wall moves towards you
      state.target -= 2;
      let gapPos = state.speed; // We reuse speed for gap position

      if (state.target < 0) {
        state.target = 100; // Reset wall
        state.speed = Math.random() * 80 + 10; // New gap position
      }

      if (keys["ArrowUp"] || keys["w"]) state.progress -= 3;
      if (keys["ArrowDown"] || keys["s"]) state.progress += 3;
      state.progress = Math.max(0, Math.min(100, state.progress));

      if (state.target < 10 && state.target > 0) {
        if (Math.abs(state.progress - state.speed) > 15) state.timer = 0; // Hit wall, reset timer
      }

      state.timer++;
      return state.timer > 180; // Survived
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = "#333"; ctx.fillRect(cx - 50, cy - 20, 100, 40); // Arena
      ctx.fillStyle = "#2196f3"; ctx.beginPath(); ctx.arc(cx - 40, cy - 20 + state.progress * 0.4, 5, 0, Math.PI * 2); ctx.fill(); // Player

      ctx.fillStyle = "red";
      ctx.fillRect(cx - 50 + state.target, cy - 20, 5, state.speed * 0.4 - 10); // Top wall
      ctx.fillRect(cx - 50 + state.target, cy - 20 + state.speed * 0.4 + 10, 5, 40); // Bottom wall

      ctx.fillStyle = "white"; ctx.fillRect(cx - 50, cy + 25, (state.timer / 180) * 100, 4); // Time
    }
  },
  {
    name: "Stop (Reflexe)",
    desc: "Appuie sur [ESPACE] dès que le rond devient VERT.",
    init: (state) => { state.timer = 60 + Math.random() * 120; state.target = 0; },
    update: (state, keys) => {
      state.timer--;
      if (state.timer <= 0) state.target = 1; // Green

      if (keys[" "]) {
        keys[" "] = false;
        if (state.target === 1) return true; // Success
        else { state.timer = 60 + Math.random() * 120; } // Early punish
      }
      return false;
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = state.target === 1 ? "#4caf50" : "#f44336";
      ctx.beginPath(); ctx.arc(cx, cy + 15, 15, 0, Math.PI * 2); ctx.fill();
    }
  },
  {
    name: "Balance (Equilibre)",
    desc: "Maintiens la barre au centre avec [GAUCHE]/[DROITE]",
    init: (state) => { state.progress = 50; state.speed = (Math.random() < 0.5 ? -1 : 1); state.timer = 0; },
    update: (state, keys) => {
      state.speed += (Math.random() - 0.5) * 0.5; // Wind
      state.progress += state.speed;

      if (keys["ArrowLeft"] || keys["a"]) state.progress -= 2;
      if (keys["ArrowRight"] || keys["d"]) state.progress += 2;

      if (state.progress < 10 || state.progress > 90) { state.progress = 50; state.timer = 0; state.speed = 0; } // Fall off

      state.timer++;
      return state.timer > 120;
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = "#333"; ctx.fillRect(cx - 50, cy + 5, 100, 5); // Pivot
      ctx.fillStyle = "#ffeb3b"; ctx.fillRect(cx - 50 + state.progress - 5, cy, 10, 15); // Player
      ctx.fillStyle = "#fff"; ctx.fillRect(cx - 50, cy + 25, (state.timer / 120) * 100, 4); // Progress
    }
  },
  {
    name: "Combat (Duel tactique)",
    desc: "GAUCHE/DROITE: bouger | BAS: garde | ESPACE: frapper au bon timing",
    init: (state) => {
      state.p_hp = 120;
      state.e_hp = 120;
      state.x = 16;
      state.ex = 84;
      state.guard = 0;
      state.attackWindup = 0;
      state.attackCooldown = 0;
      state.enemyIntent = "advance";
      state.enemyIntentTimer = 0;
      state.enemyAttackTimer = 0;
      state.enemyHitDone = false;
      state.enemyDecisionCooldown = 28;
      state.hitFlash = 0;
      state.timer = 0;
      state.enemyDownSfxDone = false;
    },
    update: (state, keys) => {
      state.timer += 1;
      if (state.hitFlash > 0) state.hitFlash -= 1;

      const left = keys["ArrowLeft"] || keys["a"];
      const right = keys["ArrowRight"] || keys["d"];
      const guarding = keys["ArrowDown"] || keys["s"];
      if (left) state.x = Math.max(0, state.x - 1.45);
      if (right) state.x = Math.min(90, state.x + 1.45);
      state.guard = guarding ? Math.min(16, state.guard + 2) : Math.max(0, state.guard - 1);

      if (state.attackCooldown > 0) state.attackCooldown -= 1;
      if (state.attackWindup > 0) {
        state.attackWindup -= 1;
        if (state.attackWindup === 4 && Math.abs(state.x - state.ex) < 22) {
          state.e_hp = Math.max(0, state.e_hp - 16);
          state.hitFlash = 8;
          playSound("combat_hit");
        }
      }
      if (keys[" "] && state.attackCooldown === 0 && state.attackWindup === 0) {
        keys[" "] = false;
        playSound("combat_swing");
        state.attackWindup = 14;
        state.attackCooldown = 24;
      }

      const dist = state.ex - state.x;

      if (state.enemyIntentTimer > 0) {
        state.enemyIntentTimer -= 1;
        if (state.enemyIntentTimer === 0) {
          state.enemyAttackTimer = state.enemyIntent === "dash" ? 20 : 14;
          state.enemyHitDone = false;
        }
      } else if (state.enemyAttackTimer > 0) {
        state.enemyAttackTimer -= 1;
        if (state.enemyIntent === "dash") state.ex = Math.max(state.x + 8, state.ex - 1.25);
        if (!state.enemyHitDone && state.enemyAttackTimer <= 8 && Math.abs(state.ex - state.x) < 24) {
          const base = state.enemyIntent === "dash" ? 14 : 10;
          const mitigated = state.guard > 2 ? Math.floor(base * 0.45) : base;
          state.p_hp = Math.max(0, state.p_hp - mitigated);
          state.enemyHitDone = true;
          state.hitFlash = 8;
          playSound("player_hurt");
        }
        if (state.enemyAttackTimer === 0) {
          state.enemyDecisionCooldown = 28;
          state.enemyIntent = "advance";
        }
      } else {
        if (dist > 26) {
          state.ex -= 1.0;
        } else if (dist < 12) {
          state.ex += 0.45;
        }
        state.ex = Math.max(state.x + 8, Math.min(96, state.ex));

        state.enemyDecisionCooldown -= 1;
        if (state.enemyDecisionCooldown <= 0 && dist < 34) {
          state.enemyIntent = Math.random() < 0.35 ? "dash" : "jab";
          state.enemyIntentTimer = state.enemyIntent === "dash" ? 30 : 24;
          state.enemyDecisionCooldown = 30;
        }
      }

      if (state.e_hp <= 0 && !state.enemyDownSfxDone) {
        state.enemyDownSfxDone = true;
        playSound("enemy_down");
      }
      return state.e_hp <= 0;
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = "#141a24";
      ctx.fillRect(cx - 155, cy - 18, 310, 82);
      ctx.fillStyle = "#28384d";
      ctx.fillRect(cx - 155, cy + 52, 310, 8);

      ctx.fillStyle = "#991f2e";
      ctx.fillRect(cx - 148, cy - 56, Math.max(0, state.p_hp) * 1.1, 8);
      ctx.fillStyle = "#2f82d6";
      ctx.fillRect(cx + 16, cy - 56, Math.max(0, state.e_hp) * 1.1, 8);

      const playerX = cx - 140 + state.x * 2.5;
      const enemyX = cx - 140 + state.ex * 2.5;

      ctx.fillStyle = state.guard > 2 ? "#ffd166" : "#ff6b6b";
      ctx.fillRect(playerX, cy + 12, 18, 28);
      if (state.attackWindup > 2) {
        ctx.fillStyle = "#fff1a8";
        ctx.fillRect(playerX + 16, cy + 18, 14, 6);
      }

      if (state.enemyIntentTimer > 0) {
        ctx.fillStyle = "#f59e0b";
      } else if (state.enemyAttackTimer > 0) {
        ctx.fillStyle = "#67e8f9";
      } else {
        ctx.fillStyle = "#5fa8ff";
      }
      ctx.fillRect(enemyX, cy + 12, 18, 28);
      if (state.enemyAttackTimer > 4) {
        ctx.fillStyle = "#dff6ff";
        ctx.fillRect(enemyX - 12, cy + 18, 12, 6);
      }

      if (state.hitFlash > 0) {
        ctx.strokeStyle = "rgba(255,255,255,0.8)";
        ctx.strokeRect(cx - 155.5, cy - 18.5, 311, 83);
      }

      ctx.fillStyle = "#c6def5";
      ctx.font = "12px Segoe UI";
      const intentLabel = state.enemyIntentTimer > 0 ? `Adversaire prepare: ${state.enemyIntent}` : "";
      if (intentLabel) ctx.fillText(intentLabel, cx - 72, cy + 74);
    }
  },
  {
    name: "Plateforme (Parcours)",
    desc: "ESPACE: sauter | Traverse le secteur sans tomber dans les zones a risque.",
    init: (state) => {
      state.y = 0;
      state.vy = 0;
      state.runnerX = 26;
      state.playerW = 14;
      state.distance = 0;
      state.speed = 2.1;
      state.goal = 760;
      state.failFlash = 0;

      state.obstacles = [];
      let cursor = 120;
      while (cursor < state.goal - 80) {
        if (Math.random() < 0.55) {
          const w = 26 + Math.floor(Math.random() * 18);
          state.obstacles.push({ x: cursor, w, type: "gap" });
          cursor += 80 + Math.floor(Math.random() * 40);
        } else {
          const w = 18 + Math.floor(Math.random() * 12);
          state.obstacles.push({ x: cursor, w, type: "crate" });
          cursor += 70 + Math.floor(Math.random() * 36);
        }
      }
    },
    update: (state, keys) => {
      state.speed = Math.min(2.8, state.speed + 0.0008);
      if (state.failFlash > 0) state.failFlash -= 1;

      state.vy += 0.82;
      state.y += state.vy;
      if (state.y > 0) { state.y = 0; state.vy = 0; }

      if (keys[" "] && state.y === 0) {
        keys[" "] = false;
        state.vy = -9.8;
      }

      state.distance += state.speed;
      const front = state.distance + state.runnerX + state.playerW;
      const back = state.distance + state.runnerX;

      for (const obs of state.obstacles) {
        const overlaps = front > obs.x && back < obs.x + obs.w;
        if (!overlaps) continue;

        if (obs.type === "gap" && state.y === 0) {
          state.distance = Math.max(0, state.distance - 42);
          state.failFlash = 24;
          break;
        }
        if (obs.type === "crate" && state.y > -6) {
          state.distance = Math.max(0, state.distance - 34);
          state.y = -4;
          state.vy = -3;
          state.failFlash = 24;
          break;
        }
      }

      return state.distance >= state.goal;
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = "#10202a";
      ctx.fillRect(cx - 170, cy - 30, 340, 110);
      ctx.fillStyle = "#244458";
      ctx.fillRect(cx - 170, cy + 54, 340, 10);

      for (const obs of state.obstacles) {
        const ox = cx - 170 + obs.x - state.distance;
        if (ox < cx - 180 || ox > cx + 180) continue;
        if (obs.type === "gap") {
          ctx.fillStyle = "#04070b";
          ctx.fillRect(ox, cy + 54, obs.w, 10);
          ctx.strokeStyle = "#58a6c9";
          ctx.strokeRect(ox, cy + 54.5, obs.w, 9);
        } else {
          ctx.fillStyle = "#b08968";
          ctx.fillRect(ox, cy + 36, obs.w, 18);
        }
      }

      const px = cx - 170 + state.runnerX;
      const py = cy + 38 + state.y;
      ctx.fillStyle = "#75f79c";
      ctx.fillRect(px, py, state.playerW, 16);

      const finishX = cx - 170 + state.goal - state.distance;
      ctx.fillStyle = "#ffffff";
      if (finishX < cx + 180) ctx.fillRect(finishX, cy + 20, 6, 34);

      ctx.fillStyle = "#d7e7f6";
      ctx.fillRect(cx - 170, cy + 76, 340, 6);
      ctx.fillStyle = "#52d3a5";
      ctx.fillRect(cx - 170, cy + 76, Math.max(0, Math.min(340, (state.distance / state.goal) * 340)), 6);

      if (state.failFlash > 0) {
        ctx.fillStyle = "#ffd166";
        ctx.font = "12px Segoe UI";
        ctx.fillText("Observe les obstacles et garde ton rythme", cx - 92, cy - 8);
      }
    }
  },
  {
    name: "Precision (Sniper)",
    desc: "Vise les 3 cibles mouvantes et tire avec [ESPACE] !",
    init: (state) => {
      state.x = 50; state.y = 50; // Cursor
      state.cx = 70; state.cy = 30; // Target
      state.score = 0; state.tdx = 2; state.tdy = 2;
    },
    update: (state, keys) => {
      // Mouvement du curseur
      if (keys["ArrowLeft"] || keys["a"]) state.x = Math.max(0, state.x - 3);
      if (keys["ArrowRight"] || keys["d"]) state.x = Math.min(100, state.x + 3);
      if (keys["ArrowUp"] || keys["w"]) state.y = Math.max(0, state.y - 3);
      if (keys["ArrowDown"] || keys["s"]) state.y = Math.min(100, state.y + 3);

      // Mouvement cible
      state.cx += state.tdx; state.cy += state.tdy;
      if (state.cx < 10 || state.cx > 90) state.tdx *= -1;
      if (state.cy < 10 || state.cy > 90) state.tdy *= -1;

      // Tir
      if (keys[" "]) {
        keys[" "] = false;
        let dist = Math.hypot(state.x - state.cx, state.y - state.cy);
        if (dist < 15) {
          state.score++;
          state.cx = Math.random() * 80 + 10;
          state.cy = Math.random() * 80 + 10;
          state.tdx = (Math.random() < 0.5 ? 1 : -1) * (2 + state.score); // s'accélère
          state.tdy = (Math.random() < 0.5 ? 1 : -1) * (2 + state.score);
        }
      }
      return state.score >= 3;
    },
    draw: (ctx, state, cx, cy) => {
      ctx.fillStyle = "#222"; ctx.fillRect(cx - 50, cy - 50, 100, 100); // Area

      // Cible
      ctx.fillStyle = "red";
      ctx.beginPath(); ctx.arc(cx - 50 + state.cx, cy - 50 + state.cy, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "white";
      ctx.beginPath(); ctx.arc(cx - 50 + state.cx, cy - 50 + state.cy, 6, 0, Math.PI * 2); ctx.fill();

      // Curseur joueur (Croix)
      let px = cx - 50 + state.x; let py = cy - 50 + state.y;
      ctx.strokeStyle = "#0f0"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px - 10, py); ctx.lineTo(px + 10, py); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py - 10); ctx.lineTo(px, py + 10); ctx.stroke();

      // Score
      ctx.fillStyle = "yellow"; ctx.fillText(state.score + "/3", cx + 60, cy);
    }
  },
  {
    name: "Direction (DDR)",
    desc: "Appuie sur les directions qui apparaissent !",
    init: (state) => {
      const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
      state.target = keys[Math.floor(Math.random() * 4)];
      state.score = 0;
      state.timer = 60;
    },
    update: (state, keys) => {
      state.timer--;
      const dirs = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
      for (const k of dirs) {
        if (keys[k]) {
          keys[k] = false;
          if (k === state.target) {
            state.score++;
            state.target = dirs[Math.floor(Math.random() * dirs.length)];
            state.timer = 60; // Reset timer for next
          } else {
            state.timer = Math.max(0, state.timer - 20); // Penalty
          }
        }
      }
      if (state.timer <= 0) { state.score = 0; state.timer = 60; }
      return state.score >= 5;
    },
    draw: (ctx, state, cx, cy) => {
      const map = { ArrowUp: "?", ArrowDown: "?", ArrowLeft: "?", ArrowRight: "?" };
      ctx.fillStyle = "#2196f3";
      ctx.font = "bold 40px Arial";
      ctx.fillText(map[state.target], cx, cy + 20);
      ctx.fillStyle = "white";
      ctx.font = "14px Arial";
      ctx.fillText(`Score: ${state.score}/5 | Temps: ${Math.ceil(state.timer / 6)}`, cx, cy + 50);
    }
  },
  {
    name: "Math (Terminal multi-etapes)",
    desc: "GAUCHE/DROITE: choisir | ESPACE: valider | Reussis 3 etapes",
    init: (state) => {
      const buildRound = () => {
        const mode = Math.floor(Math.random() * 3);
        if (mode === 0) {
          const a = randomInt(() => Math.random(), 2, 9);
          const b = randomInt(() => Math.random(), 1, 9);
          return { expr: String(a) + " + " + String(b), ans: a + b };
        }
        if (mode === 1) {
          const a = randomInt(() => Math.random(), 5, 12);
          const b = randomInt(() => Math.random(), 1, 6);
          return { expr: String(a) + " - " + String(b), ans: a - b };
        }
        const a = randomInt(() => Math.random(), 2, 6);
        const b = randomInt(() => Math.random(), 2, 5);
        return { expr: String(a) + " x " + String(b), ans: a * b };
      };

      state.rounds = Array.from({ length: 3 }, () => buildRound());
      state.round = 0;
      state.score = 0;
      state.strikes = 0;
      state.selected = 0;
      state.flash = 0;

      const fillOptions = () => {
        const current = state.rounds[state.round];
        const wrong1 = current.ans + (Math.random() < 0.5 ? -1 : 1) * randomInt(() => Math.random(), 1, 3);
        const wrong2 = current.ans + (Math.random() < 0.5 ? -1 : 1) * randomInt(() => Math.random(), 2, 5);
        const wrong3 = current.ans + (Math.random() < 0.5 ? -1 : 1) * randomInt(() => Math.random(), 3, 6);
        state.options = [current.ans, wrong1, wrong2, wrong3]
          .map((v) => Math.max(0, v))
          .filter((v, i, arr) => arr.indexOf(v) === i);
        while (state.options.length < 4) state.options.push(current.ans + state.options.length + 2);
        state.options = state.options.sort(() => Math.random() - 0.5);
        state.selected = 0;
      };

      state.prepareRound = fillOptions;
      state.prepareRound();
    },
    update: (state, keys) => {
      if (state.flash > 0) state.flash -= 1;

      if (keys["ArrowLeft"] || keys["a"]) {
        keys["ArrowLeft"] = false;
        keys["a"] = false;
        state.selected = (state.selected + state.options.length - 1) % state.options.length;
      }
      if (keys["ArrowRight"] || keys["d"]) {
        keys["ArrowRight"] = false;
        keys["d"] = false;
        state.selected = (state.selected + 1) % state.options.length;
      }

      if (keys[" "]) {
        keys[" "] = false;
        const current = state.rounds[state.round];
        const chosen = state.options[state.selected];

        if (chosen === current.ans) {
          state.score += 1;
          state.round += 1;
          state.flash = 12;
          if (state.round >= state.rounds.length) return true;
          state.prepareRound();
        } else {
          state.strikes += 1;
          state.flash = 12;
          if (state.strikes >= 2) {
            state.strikes = 0;
            state.round = Math.max(0, state.round - 1);
          }
          state.prepareRound();
        }
      }
      return false;
    },
    draw: (ctx, state, cx, cy) => {
      const current = state.rounds[state.round] || state.rounds[state.rounds.length - 1];
      ctx.fillStyle = "#15283b";
      ctx.fillRect(cx - 155, cy - 38, 310, 118);
      ctx.strokeStyle = state.flash > 0 ? "#7fe6c0" : "#3f6688";
      ctx.strokeRect(cx - 154.5, cy - 37.5, 309, 117);

      ctx.fillStyle = "#d8ecff";
      ctx.font = "15px Segoe UI";
      ctx.fillText("Etape " + String(Math.min(state.round + 1, 3)) + " / 3", cx, cy - 16);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px Segoe UI";
      ctx.fillText(String(current.expr) + " = ?", cx, cy + 14);

      state.options.forEach((opt, idx) => {
        const bx = cx - 132 + idx * 66;
        const by = cy + 30;
        ctx.fillStyle = state.selected === idx ? "#4caf50" : "#2d4d66";
        ctx.fillRect(bx, by, 56, 28);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px Segoe UI";
        ctx.fillText(String(opt), bx + 28, by + 19);
      });

      ctx.fillStyle = "#f6d365";
      ctx.font = "13px Segoe UI";
      ctx.fillText("Erreurs: " + String(state.strikes) + "/2", cx - 98, cy + 74);
      ctx.fillText("Validation: " + String(state.score) + "/3", cx + 70, cy + 74);
    }
  }
];

function startNpcChat(personaId) {
  markTutorialEvent("npc_interact");
  setChatTarget(personaId);
  openChatPanel();
  if(!matchMedia("(pointer:coarse)").matches)uiChatInput?.focus();
  const p=state.currentPersonas[personaId];
  if(p?.bio&&!ensureSession(personaId).some(m=>m.role==="assistant"&&m.content===p.bio)){
    addMessage("assistant",p.bio,personaId,true);
  }else checkAutoGreeting(personaId);
}

function buildMiniGameBrief(type, options = {}) {
  const sceneText = normalizeText((safeText(state.levelData?.theme) + " " + safeText(state.levelData?.narrative?.context)).trim());
  const personaName = safeText(options.personaName) || "Conseiller";
  const zoneName = safeText(options.zoneName) || "secteur";
  const gameName = MINIGAMES[type]?.name || "Epreuve";

  let contextTitle = gameName;
  let contextHint = "Observe bien les consignes, puis agis calmement.";

  if (type === 8) {
    contextTitle = /justice|securite|police|crise/.test(sceneText) ? "Intervention de crise" : "Simulation de duel";
    contextHint = "Lis les controles, garde tes distances et frappe au bon moment.";
  } else if (type === 9) {
    contextTitle = /nature|foret|village|mine/.test(sceneText) ? "Traversee du terrain" : "Parcours de mobilite";
    contextHint = "Observe les obstacles avant de sauter. Le rythme est plus important que la vitesse.";
  } else if (type === 12) {
    contextTitle = /lab|tech|ia|data|terminal/.test(sceneText) ? "Calibration du terminal" : "Verification logique";
    contextHint = "Choisis calmement la bonne reponse pour valider le module.";
  } else if (type === 3 || type === 11) {
    contextTitle = "Synchronisation tactique";
    contextHint = "Mets le focus sur les signaux visuels et reponds sans te precipiter.";
  }

  const resumeLabel = personaName + " - " + zoneName;
  return { contextTitle, contextHint, resumeLabel };
}

function resetMiniGameSession() {
  minigameState.active = false;
  minigameState.onComplete = null;
  minigameState.onFail = null;
  minigameState.frameCount = 0;
  minigameState.maxFrames = 0;
  minigameState.phase = "intro";
  minigameState.introFrames = 0;
  minigameState.contextTitle = "";
  minigameState.contextHint = "";
  minigameState.resumeLabel = "";
}

function minigameLoseCondition() {
  // Combat arcade loss: player HP reached zero.
  if (minigameState.type === 8 && Number.isFinite(minigameState.p_hp)) {
    return minigameState.p_hp <= 0;
  }
  return false;
}

function failMiniGame(reason = "failed") {
  if (!minigameState.active) return;
  playSound("mg_lose");
  const onFail = minigameState.onFail;
  resetMiniGameSession();
  state.isLocked = false;
  if (typeof onFail === "function") {
    onFail(reason);
    return;
  }
  addMessage(
    "system",
    "[SYSTEME] Mini-jeu non valide. Reessaie en reparlant au personnage ou au terminal.",
    state.currentChatTarget,
    true,
  );
}

function startMiniGame(type, onSuccess, onFail = null, options = {}) {
  playSound("mg_start");
  state.isLocked = true;
  minigameState.active = true;
  const enabledIds = MINIGAMES
    .map((_, i) => i)
    .filter((i) => !DISABLED_MINIGAME_IDS.has(i));
  const randomType = enabledIds.length ? enabledIds[Math.floor(Math.random() * enabledIds.length)] : 0;
  minigameState.type = (type !== undefined ? type : randomType) % MINIGAMES.length;
  if (DISABLED_MINIGAME_IDS.has(minigameState.type)) minigameState.type = randomType;
  minigameState.frameCount = 0;
  minigameState.maxFrames = Number.isFinite(options.maxFrames) ? options.maxFrames : MINIGAME_DEFAULT_MAX_FRAMES;
  minigameState.onFail = onFail;
  minigameState.phase = "intro";
  minigameState.introFrames = Number.isFinite(options.introFrames) ? options.introFrames : MINIGAME_INTRO_FRAMES;
  minigameState.allowSkipIntro = options.allowSkipIntro !== false;

  const brief = buildMiniGameBrief(minigameState.type, options);
  minigameState.contextTitle = brief.contextTitle;
  minigameState.contextHint = brief.contextHint;
  minigameState.resumeLabel = brief.resumeLabel;

  if (!state.sceneProgress.miniGamesWon) state.sceneProgress.miniGamesWon = {};
  minigameState.onComplete = () => {
    playSound("mg_win");
    state.isLocked = false;
    const wonType = minigameState.type;
    resetMiniGameSession();
    state.sceneProgress.miniGamesWon[wonType] = true;
    if (onSuccess) onSuccess();
  };

  MINIGAMES[minigameState.type].init(minigameState);

  // Prevent the intro screen from being skipped instantly by key carry-over.
  state.input.keys[" "] = false;
  state.input.keys.Space = false;
}

function interactionLabel(entity) {
  if (!entity) return getText("interact_prompt");
  if (entity.type === "npc") return getText("prompt_talk");
  if (entity.type === "door") return getText("prompt_enter");
  if (entity.type === "altar") return getText("prompt_vote");
  if (entity.type === "insight") return getText("prompt_loot");
  if (entity.type === "computer") return getText("prompt_read");
  return getText("interact_prompt");
}

function setChatAvatar() {
  // Même portrait dans la discussion et sur la carte, même sans réseau.
  if(!state.assets.npc_sheet)return;
  const tile=document.createElement('canvas');
  tile.width=tile.height=32;
  const c=tile.getContext('2d');
  c.imageSmoothingEnabled=false;
  const idx=npcSheetIndex({personaId:state.currentChatTarget});
  c.drawImage(state.assets.npc_sheet,idx*96+4,0,24,24,0,0,32,32);
  const url=tile.toDataURL();
  for(const img of [uiChatAvatar,uiChatMiniAvatar])if(img)img.src=url;
}

function openChatPanel() {
  state.chatOpen = true;
  if (uiChatContainer) uiChatContainer.classList.remove("collapsed");
  if (uiChatMinimized) uiChatMinimized.classList.add("hidden");
}

function collapseChatPanel() {
  state.chatOpen = false;
  state.isChatting = false;
  if (uiChatInput && document.activeElement === uiChatInput) uiChatInput.blur();
  if (uiChatContainer) uiChatContainer.classList.add("collapsed");
  if (uiChatMinimized) uiChatMinimized.classList.remove("hidden");
  markTutorialEvent("chat_collapse");
}


function nextSceneFallback(fromSceneId = state.currentSceneId) {
  const n = parseLevelNumber(fromSceneId);
  if (!Number.isNaN(n)) {
    const candidate = `level_${n + 1}`;
    if (state.scenario?.scenes?.[candidate]) return candidate;
  }
  const keys = Object.keys(state.scenario?.scenes || {});
  if (!keys.length) return null;
  return keys.includes("level_1") ? "level_1" : keys[0];
}

function saveGame() {
  const saveData = {
    currentSceneId: state.currentSceneId,
    choiceHistory: state.choiceHistory,
    // We could save globalHistory too, but it might get large
    intelPoints: state.meta.intelPoints,
    fastTrackCharges: state.meta.fastTrackCharges,
    tutorialCompleted: state.tutorial.completedLevel1,
    door: state.hasVoted && !state.levelData?.isTutorialLevel ? state.pendingDoorTarget : null,
    heard: !state.levelData?.isTutorialLevel ? getDebateNpcs().filter(n=>n.talkedTo).map(n=>n.personaId) : [],
  };
  try { localStorage.setItem("rpg_save", JSON.stringify(saveData)); }
  catch { console.warn("Sauvegarde locale indisponible"); }
  console.log("Game Saved:", state.currentSceneId);
}

function loadSavedGame() {
  try {
    const raw = localStorage.getItem("rpg_save");
    if(!raw) return null;
    const data = JSON.parse(raw);
    state.currentSceneId = data.currentSceneId;
    state.choiceHistory = Array.isArray(data.choiceHistory) ? data.choiceHistory : [];
    state.meta.intelPoints = data.intelPoints || 0;
    state.meta.fastTrackCharges = data.fastTrackCharges || 0;
    state.tutorial.completedLevel1 = !!data.tutorialCompleted;
    resumeDoor=data;
    return data.currentSceneId;
  } catch (e) {
    console.error("Load error:", e);
    return null;
  }
}

function buildTutorialScene() {
  const nextId = "level_1";
  return {
    id: "level_1",
    isTutorialLevel: true,
    theme: "nature",
    narrative: {
      visual_cues: "Zone d'entrainement de l'Observatoire: balises lumineuses, modules tactiques, couloir nord securise.",
      context: "Ici, tu apprends les outils du RPG avant les dilemmes philosophiques des niveaux narratifs.",
    },
    exits: [
      {
        id: "READY",
        description: "Tutoriel valide, passage vers le premier niveau narratif.",
        target: nextId,
      },
    ],
  };
}

function buildTutorialPersonas() {
  const mentor = {
    id: "mentor_guide",
    archetype: "A-1",
    displayName: "Iris Kade (Guide de simulation)",
    name: "Iris Kade",
    role: "Guide",
    bio: "Bienvenue ! Tu peux questionner les témoins avant de te décider. Pour cet essai, ferme la conversation, puis suis le chemin vers le terminal.",
    avatar: "avatar_sibyl.png",
  };
  const tactician = {
    id: "tech_operateur",
    archetype: "B-2",
    displayName: "Noor Halim (Operateur tactique)",
    name: "Noor Halim",
    role: "Operateur",
    bio: "La carte indique les étapes et les indices du dossier. Touche une destination pour y aller.",
    avatar: "avatar_neo_hacktivist.png",
  };
  ensureSession(mentor.id);
  ensureSession(tactician.id);
  return {
    current: {
      [mentor.id]: mentor,
      [tactician.id]: tactician,
    },
    narratorId: mentor.id,
  };
}

function ensureChatUI() {
  uiChatContainer = document.getElementById("chat-container");
  if (!uiChatContainer) {
    const container = document.createElement("div");
    container.id = "chat-container";
    container.innerHTML = `
      <div id="chat-header">
        <div id="chat-target-wrap">
          <img id="chat-target-avatar" alt="">
          <div id="chat-target-meta">
            <div id="chat-target">Conseiller</div>
            <div id="chat-target-sub">Témoignage</div>
          </div>
        </div>
        <button id="chat-collapse" type="button" title="Fermer la conversation">Fermer</button>
      </div>
      <div id="chat-log"></div>
      <div id="chat-input-row">
        <input type="text" id="chat-input" placeholder="Pose une question…" autocomplete="off">
        <button id="chat-send" type="button">Envoyer</button>
      </div>
      <div id="chat-hint">Enter = envoyer | E (hors chat) = interagir</div>
    `;
    document.getElementById("game-container").appendChild(container);
    uiChatContainer = container;

    const mini = document.createElement("button");
    mini.id = "chat-minimized";
    mini.className = "hidden";
    mini.type = "button";
    mini.title = "Ouvrir le chat";
    mini.innerHTML = `<img id="chat-mini-avatar" alt="">`;
    document.getElementById("game-container").appendChild(mini);
    uiChatMinimized = mini;
  }

  uiChatTarget = document.getElementById("chat-target");
  uiChatAvatar = document.getElementById("chat-target-avatar");
  uiChatLog = document.getElementById("chat-log");
  uiChatInput = document.getElementById("chat-input");
  uiChatSend = document.getElementById("chat-send");
  uiChatHint = document.getElementById("chat-hint");
  uiChatCollapse = document.getElementById("chat-collapse");
  uiChatMinimized = document.getElementById("chat-minimized");
  uiChatMiniAvatar = document.getElementById("chat-mini-avatar");

  const stopKeyPropagation = (ev) => {
    ev.stopPropagation();
  };

  uiChatInput.addEventListener("keydown", (ev) => {
    stopKeyPropagation(ev);
    if (ev.key === "Enter") {
      ev.preventDefault();
      sendPlayerAction();
    }
  });
  uiChatInput.addEventListener("keyup", stopKeyPropagation);
  uiChatInput.addEventListener("focus", () => {
    state.isChatting = true;
  });
  uiChatInput.addEventListener("blur", () => {
    setTimeout(() => {
      state.isChatting = document.activeElement === uiChatInput;
    }, 0);
  });

  uiChatSend.addEventListener("click", () => {
    sendPlayerAction();
    uiChatInput.focus();
  });

  uiChatCollapse.addEventListener("click", () => {
    collapseChatPanel();
  });

  uiChatMinimized.addEventListener("click", () => {
    markTutorialEvent("chat_reopen");
    openChatPanel();
    uiChatInput.focus();
  });

  if (state.chatOpen) openChatPanel();
  else collapseChatPanel();
}

function ensureObjectiveUI() {
  uiObjective = document.getElementById("objective-info");
  if (!uiObjective) {
    const box = document.createElement("div");
    box.id = "objective-info";
    document.getElementById("ui-layer").appendChild(box);
    uiObjective = box;
  }

  // Ensure Quest Tracker UI
  let tracker = document.getElementById("quest-tracker");
  if (!tracker) {
    tracker = document.createElement("div");
    tracker.id = "quest-tracker";
    tracker.style.cssText = "position:absolute; top:50px; right:10px; background:rgba(0,0,0,0.7); color:#fff; padding:10px; border:1px solid #0f0; border-radius:4px; font-family:monospace; min-width:150px; pointer-events:none;";
    document.getElementById("ui-layer").appendChild(tracker);
  }
}

function ensureTutorialUI() {
  uiTutorialBox = document.getElementById("tutorial-box");
  if (!uiTutorialBox) {
    const box = document.createElement("div");
    box.id = "tutorial-box";
    box.className = "hidden";
    box.innerHTML = `
      <div id="tutorial-head">
        <span id="tutorial-step">Tutoriel</span>
        <button id="tutorial-skip" type="button">Passer</button>
      </div>
      <div id="tutorial-text"></div>
    `;
    document.getElementById("ui-layer").appendChild(box);
    uiTutorialBox = box;
  }
  uiTutorialStep = document.getElementById("tutorial-step");
  uiTutorialText = document.getElementById("tutorial-text");
  uiTutorialSkip = document.getElementById("tutorial-skip");
  if (uiTutorialSkip && !uiTutorialSkip.dataset.bound) {
    uiTutorialSkip.dataset.bound = "1";
    uiTutorialSkip.addEventListener("click", () => {
      enterValley();
    });
  }
}

function isTutorialActive() {
  return state.tutorial.active && state.currentSceneId === "level_1";
}

function tutorialCanUseAltar() {
  return !isTutorialActive() || state.tutorial.step >= 4;
}

function tutorialCanUseDoor() {
  return !isTutorialActive() || state.tutorial.step >= 5;
}

function resetTutorialFlags() {
  state.tutorial.step = 0;
  state.tutorial.movedTiles = 0;
  state.tutorial.lastTileX = state.player.x;
  state.tutorial.lastTileY = state.player.y;
  state.tutorial.awaitingChatReopen = false;
  state.tutorial.flags.npcInteracted = false;
  state.tutorial.flags.chatSent = false;
  state.tutorial.flags.chatCollapsed = false;
  state.tutorial.flags.chatReopenedAfterCollapse = false;
  state.tutorial.flags.terminalUsed = false;
  state.tutorial.flags.insightUsed = false;
  state.tutorial.flags.altarVoted = false;
  state.tutorial.flags.doorUsed = false;
}

function startTutorialLevel1() {
  state.tutorial.active = true;
  resetTutorialFlags();
  updateTutorialUI();
}

function enterValley(){
  completeTutorialLevel1(true);
  collapseChatPanel();
  loadLevel("level_1");
}
function completeTutorialLevel1(skipped = false) {
  state.tutorial.active = false;
  state.tutorial.completedLevel1 = true;
  if (uiTutorialBox) uiTutorialBox.classList.add("hidden");
  updateObjectiveInfo();
  if (!skipped) {
    addMessage("system", "[SYSTEME] Tutoriel termine. Jeu libre active.", state.currentChatTarget, true);
  }
}

function tutorialRequirementMet(step) {
  const t = state.tutorial;
  if (step === 0) return t.movedTiles >= 4;
  if (step === 1) return t.flags.npcInteracted;
  if (step === 2) return t.flags.terminalUsed;
  if (step === 3) return t.flags.insightUsed;
  if (step === 4) return t.flags.altarVoted;
  if (step === 5) return t.flags.doorUsed;
  return false;
}

function advanceTutorialIfNeeded() {
  if (!isTutorialActive()) return;
  let changed = false;
  while (state.tutorial.step < TUTORIAL_STEPS.length && tutorialRequirementMet(state.tutorial.step)) {
    state.tutorial.step += 1;
    changed = true;
  }
  if (state.tutorial.step >= TUTORIAL_STEPS.length) {
    completeTutorialLevel1(false);
    return;
  }
  if (changed) updateTutorialUI();
  updateObjectiveInfo();
}

function updateTutorialUI() {
  if (!uiTutorialBox || !uiTutorialStep || !uiTutorialText) return;
  if (!isTutorialActive()) {
    uiTutorialBox.classList.add("hidden");
    return;
  }
  const step = state.tutorial.step;
  const total = TUTORIAL_STEPS.length;
  uiTutorialStep.textContent = `Tutoriel ${step + 1}/${total}`;
  uiTutorialText.textContent = TUTORIAL_STEPS[step] || "Tutoriel termine.";
  uiTutorialBox.classList.remove("hidden");
}

function markTutorialEvent(eventName) {
  if (!isTutorialActive()) return;
  const t = state.tutorial;
  if (eventName === "move_tile") {
    t.movedTiles += 1;
  } else if (eventName === "npc_interact") {
    t.flags.npcInteracted = true;
  } else if (eventName === "chat_send") {
    t.flags.chatSent = true;
  } else if (eventName === "chat_collapse") {
    t.flags.chatCollapsed = true;
    t.awaitingChatReopen = true;
  } else if (eventName === "chat_reopen") {
    if (t.awaitingChatReopen) {
      t.flags.chatReopenedAfterCollapse = true;
      t.awaitingChatReopen = false;
    }
  } else if (eventName === "terminal_use") {
    t.flags.terminalUsed = true;
  } else if (eventName === "insight_use") {
    t.flags.insightUsed = true;
  } else if (eventName === "altar_vote") {
    t.flags.altarVoted = true;
  } else if (eventName === "door_use") {
    t.flags.doorUsed = true;
  }
  advanceTutorialIfNeeded();
}

function grantInsightReward() {
  state.meta.intelPoints += 1;
  const rewards = [];
  {
    state.meta.fastTrackCharges += 1;
    rewards.push(`/trancher +1 (total ${state.meta.fastTrackCharges})`);
  }
  return rewards.join(" | ");
}

function tryUseFastTrackCommand(inputText) {
  const normalized = normalizeText(inputText);
  const isFastTrack = normalized === "trancher" || normalized.startsWith("trancher ");
  if (!isFastTrack) return false;

  if (isTutorialActive()) {
    addMessage("system", "[SYSTEME] Tutoriel: commande /trancher desactivee jusqu'a la fin du niveau.", state.currentChatTarget, true);
    return true;
  }
  if (!allDebateNpcsTalked()) {
    const missing = listUntalkedDebateNpcNames().join(", ");
    addMessage("system", `[SYSTEME] /trancher bloque: consulte d'abord tous les conseillers (${missing}).`, state.currentChatTarget, true);
    return true;
  }
  if (sceneNeedsTerminalPuzzle() && !state.sceneProgress.terminalPuzzleSolved) {
    addMessage("system", "[SYSTEME] /trancher bloque: puzzle du terminal non resolu sur le level 0.", state.currentChatTarget, true);
    return true;
  }
  if (state.meta.fastTrackCharges <= 0) {
    addMessage("system", "[SYSTEME] Aucune charge disponible. Explore des modules pour gagner /trancher.", state.currentChatTarget, true);
    return true;
  }

  if (!state.hasVoted) openVotingTerminal(state.levelData,true);
  return true;
}
function updateObjectiveInfo() {
  if (!uiObjective) return;
  const p = state.sceneProgress;
  const npcs = getDebateNpcs();
  const talkedTotal = npcs.filter((e) => e.talkedTo).length;
  const targetTotal = npcs.length;

  const lockText = state.hasVoted ? "PORTE: OUVERTE" : "PORTE: VERROUILLEE";
  const turns = "Échanges · " + p.userTurns;
  const quest = "Conseillers: " + talkedTotal + "/" + targetTotal;
  const tutorialLabel = safeText(TUTORIAL_STEPS[state.tutorial.step]);
  const tutorialShort = tutorialLabel.length > 56 ? tutorialLabel.slice(0, 56) + "..." : tutorialLabel;
  const targetText = isTutorialActive()
    ? "Tutoriel " + (state.tutorial.step + 1) + "/" + TUTORIAL_STEPS.length + ": " + tutorialShort
    : state.hasVoted
      ? "Passe au nord"
      : sceneNeedsTerminalPuzzle() && !state.sceneProgress.terminalPuzzleSolved
        ? "Level 0: resols le puzzle du terminal avant le vote"
        : talkedTotal < targetTotal
          ? "Parle a tous (" + talkedTotal + "/" + targetTotal + ")"
          : "Vote au Conseil ou à l’autel";

  uiObjective.textContent = turns + " | " + quest + " | " + lockText + " | " + targetText;

  const tracker = document.getElementById("quest-tracker");
  if (tracker) {
    let html = "<b>CONSEILLERS:</b><br>";
    npcs.forEach((npc) => {
      const persona = state.currentPersonas[npc.personaId] || state.personas[npc.personaId];
      const name = persona?.name || npc.personaId;
      const check = npc.talkedTo ? "[OK]" : "[ ]";
      html += check + " " + name + "<br>";
    });
    tracker.innerHTML = html;
  }
}
function setChatTarget(personaId) {
  state.currentChatTarget = personaId;
  const persona = state.currentPersonas[personaId] || state.personas[personaId];
  uiChatTarget.textContent = persona?.displayName || persona?.name || personaId || "Conseiller";
  uiChatHint.textContent = "Enter = envoyer | E (hors chat) = interagir";
  setChatAvatar();
  restoreChatHistory(personaId);
}

function ensureSession(personaId) {
  if (!state.chatSessions[personaId]) state.chatSessions[personaId] = [];
  return state.chatSessions[personaId];
}

function renderChatLine(role, text) {
  const row = document.createElement("div");
  row.className = `chat-row ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble";
  bubble.textContent = text;
  row.appendChild(bubble);
  uiChatLog.appendChild(row);
  uiChatLog.scrollTop = uiChatLog.scrollHeight;
}

function restoreChatHistory(personaId) {
  uiChatLog.innerHTML = "";
  const history = ensureSession(personaId);
  for (const msg of history) {
    const role = msg.role === "user" ? "user" : msg.role === "system" ? "system" : "bot";
    renderChatLine(role, msg.content);
  }
}

function addMessage(role, text, personaId, save = true) {
  if (save && personaId) {
    ensureSession(personaId).push({ role, content: text });
  }
  if (personaId === state.currentChatTarget) {
    const visualRole = role === "assistant" ? "bot" : role;
    renderChatLine(visualRole, text);
  }
}

async function loadJson(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Missing file: ${path}`);
  return res.json();
}

function resolveSceneId(sceneId) {
  if (state.scenario.scenes[sceneId]) return sceneId;
  const fallback = `level_${sceneId}`;
  if (state.scenario.scenes[fallback]) return fallback;
  return null;
}

function buildScenePersonas(scene) {
  const current = {};
  const chars = scene?.narrative?.characters || [];
  const fallbackArchetypes = ["A-1", "B-2", "C-3"];
  if (chars.length) {
    chars.forEach((char, idx) => {
      if (!char) return;
      const archetype = safeText(char.archetype) || fallbackArchetypes[idx % fallbackArchetypes.length];
      const base = state.personas[archetype] || {};
      const id = safeText(char.id) || `${scene.id}_char_${idx + 1}`;
      const name = safeText(char.name) || base.displayName || `Intervenant ${idx + 1}`;
      const role = safeText(char.role);
      current[id] = {
        id,
        archetype,
        displayName: role ? `${name} (${role})` : name,
        name,
        role,
        bio: safeText(char.bio) || safeText(base.bio) || "Intervenant du dilemme.",
        avatar: safeText(char.avatar) || safeText(base.avatar),
      };
      ensureSession(id);
    });
  } else {
    for (const [id, p] of Object.entries(state.personas)) {
      current[id] = {
        id,
        archetype: id,
        displayName: p.displayName || id,
        name: p.displayName || id,
        role: "",
        bio: p.bio || "",
        avatar: p.avatar || "",
      };
      ensureSession(id);
    }
  }

  const narratorId = Object.keys(current)[0] || Object.keys(state.personas)[0] || "A-1";
  return { current, narratorId };
}

function personaAssetKey(persona) {
  const a = safeText(persona?.archetype);
  if (a === "A-1" || a === "B-2" || a === "C-3") return a;
  if (safeText(persona?.id) in state.assets) return safeText(persona.id);
  return "A-1";
}

function getDebateNpcs() {
  return state.entities.filter((e) => e.type === "npc" && !e.removed && !e.nonRequired);
}

function getUntalkedDebateNpcs() {
  return getDebateNpcs().filter((e) => !e.talkedTo);
}

function allDebateNpcsTalked() {
  if (isTutorialActive()) return true;
  const npcs = getDebateNpcs();
  return npcs.length > 0 && npcs.every((e) => !!e.talkedTo);
}

function listUntalkedDebateNpcNames() {
  return getUntalkedDebateNpcs().map((e) => state.currentPersonas[e.personaId]?.name || e.personaId);
}

function sceneNeedsTerminalPuzzle() {
  return state.currentSceneId === LEVEL_TEST_ID;
}

function hasMinimalJustification(text) {
  const cleaned = safeText(text).replace(/\s+/g, " ").trim();
  if (!cleaned) return false;
  const words = cleaned.split(" ").filter(Boolean);
  return cleaned.length >= 24 && words.length >= 5;
}

function getContextualMinigamePoolFromText(rawText) {
  const text = normalizeText(rawText);
  if (!text) return [];

  if (/(securite|justice|police|arme|weapon|prison|frontiere|conflit|crise)/.test(text)) {
    return [8, 5, 0];
  }
  if (/(nature|foret|climat|eolien|water|tourism|weather|vivant|ecolog)/.test(text)) {
    return [9, 7, 4];
  }
  if (/(ia|ai|robot|digital|data|genet|lab|automation|algorith|reseau|virtual)/.test(text)) {
    return [12, 3, 11];
  }
  if (/(education|langue|vote|societ|travail|econom|culture|egalit)/.test(text)) {
    return [2, 6, 3];
  }
  return [];
}

function getSceneMinigamePool(sceneId) {
  const sanitizePool = (pool) => {
    const cleaned = (Array.isArray(pool) ? pool : [])
      .filter((id, i, arr) => Number.isFinite(id) && id >= 0 && id < MINIGAMES.length && !DISABLED_MINIGAME_IDS.has(id) && arr.indexOf(id) === i);
    return cleaned.length ? cleaned : [12, 9, 8];
  };

  if (sceneId === LEVEL_TEST_ID) return sanitizePool([...LEVEL0_MINIGAME_POOL]);

  const scene = state.scenario?.scenes?.[sceneId];
  const sceneText = [
    safeText(scene?.theme),
    safeText(scene?.narrative?.context),
    safeText(scene?.narrative?.dilemma),
    safeText(scene?.narrative?.question),
    safeText(scene?.narrative?.visual_cues),
  ].join(" ");

  const contextual = getContextualMinigamePoolFromText(sceneText);
  if (contextual.length) return sanitizePool(contextual);

  const total = MINIGAMES.length;
  const parsed = parseLevelNumber(sceneId);
  const levelNum = Number.isFinite(parsed) ? parsed : 1;
  const base = ((Math.max(1, levelNum) - 1) * 2) % total;
  return sanitizePool([base % total, (base + 4) % total, (base + 8) % total]);
}

function pickNpcMinigame(sceneId, zoneTheme, idx, fallbackPool = null) {
  const zoneMap = {
    nature: [9, 7, 4],
    urbain: [8, 0, 5],
    laboratoire: [12, 3, 11],
    espace: [10, 3, 9],
    bureaucratie: [2, 6, 3],
  };
  const sanitizePool = (pool) => {
    const cleaned = (Array.isArray(pool) ? pool : [])
      .filter((id, i, arr) => Number.isFinite(id) && id >= 0 && id < MINIGAMES.length && !DISABLED_MINIGAME_IDS.has(id) && arr.indexOf(id) === i);
    return cleaned.length ? cleaned : [12, 9, 8];
  };
  const scenePool = sanitizePool(Array.isArray(fallbackPool) && fallbackPool.length ? fallbackPool : getSceneMinigamePool(sceneId));
  const zonePool = sanitizePool(zoneMap[zoneTheme] || []);
  const combined = sanitizePool([...zonePool, ...scenePool]);
  return combined[idx % combined.length];
}

function maybeUnlockDoorByProgress(reason) {
  if(reason==="PROGRESSION" && !state.hasVoted && state.sceneProgress.userTurns===state.sceneProgress.forceDecisionTurns && !isTutorialActive())
    addMessage("system","Tu peux poursuivre le débat ou préparer ton propre verdict dans le Conseil.",state.currentChatTarget,true);
}
function getLastAssistantMessage(personaId) {
  const history = ensureSession(personaId).filter((m) => m.role === "assistant");
  return history.length ? history[history.length - 1].content : "";
}

function buildFreshAngleReply(targetId) {
  const persona = state.currentPersonas[targetId] || {};
  const roleName = persona.displayName || persona.name || "Conseiller";
  const templates = [
    `${roleName}: impact humain direct, a court terme, puis cout moral a long terme.`,
    `${roleName}: pense aux externalites invisibles et a qui porte vraiment le risque.`,
    `${roleName}: une solution legitime doit etre defendable publiquement et reversible.`,
    `${roleName}: compare les consequences irreversibles contre les benefices immediats.`,
    `${roleName}: decide avec un critere clair, puis applique-le sans exception opportuniste.`,
  ];
  const idx = state.sceneProgress.loopBreakerIndex % templates.length;
  state.sceneProgress.loopBreakerIndex += 1;
  return templates[idx];
}

function sanitizeReplyChunk(text, turnCount) {
  let out = safeText(text);
  if (!out) return out;
  if (turnCount >= 3) {
    let seenQuestion = false;
    out = out.replace(/\?/g, () => {
      if (seenQuestion) return ".";
      seenQuestion = true;
      return "?";
    });
  }
  if (out.length > 260) out = `${out.slice(0, 257)}...`;
  return out;
}

function avoidLoopReply(targetId, chunk) {
  const last = getLastAssistantMessage(targetId);
  const nowNorm = normalizeText(chunk);
  const lastNorm = normalizeText(last);
  if (!nowNorm) return buildFreshAngleReply(targetId);
  const tooClose = (nowNorm && lastNorm && (nowNorm === lastNorm || nowNorm.includes(lastNorm) || lastNorm.includes(nowNorm)))
    || overlapScore(nowNorm, lastNorm) > 0.84;
  if (!tooClose) return chunk;
  return buildFreshAngleReply(targetId);
}

async function loadLevel(sceneId) {
  const targetId = resolveSceneId(sceneId);
  if (!targetId) return;
  const isTutorialLevel = targetId === "level_1" && !state.tutorial.completedLevel1;
  const scene = isTutorialLevel ? buildTutorialScene() : state.scenario.scenes[targetId];
  state.currentSceneId = targetId;
  state.levelData = scene;
  guide.stop();
  collapseChatPanel();
  uiDialog.classList.add('hidden');
  state.isLocked=false;
  state.currentTheme=inferThemeFromScene(scene);
  const world = archipelago(isTutorialLevel?0:parseLevelNumber(targetId));
  state.world=world;
  state.camera.x = 0;
  state.camera.y = 0;

  state.entities = [];
  state.input.keys=Object.create(null);
  state.hasVoted = false;
  state.pendingDoorTarget = null;
  state.sceneProgress.userTurns = 0;
  state.sceneProgress.insightsCollected = 0;
  state.sceneProgress.loopBreakerIndex = 0;
  state.sceneProgress.lastPlayerInput = "";
  state.sceneProgress.miniGamesWon = {};
  state.sceneProgress.terminalPuzzleSolved = false;
  state.player.x = world.spawnX;
  state.player.y = world.spawnY;
  state.player.pixelX = world.spawnX * TILE_SIZE;
  state.player.pixelY = world.spawnY * TILE_SIZE;

  const levelNum = parseLevelNumber(targetId);
  uiLevel.textContent = Number.isNaN(levelNum) ? targetId : `${levelNum} / 50`;

  ++sceneRun;

  const { current, narratorId } = isTutorialLevel ? buildTutorialPersonas() : buildScenePersonas(scene);
  state.currentPersonas = current;
  setChatTarget(narratorId);
  if (isTutorialLevel) {
    startTutorialLevel1();
    addMessage("assistant","Je suis Iris. Suis les points dorés. Après notre rencontre, ferme cette fenêtre et rejoins le terminal turquoise. Tu peux aussi ouvrir le Conseil pour passer à Kymal.",narratorId,true);
  } else {
    state.tutorial.active = false;
    updateTutorialUI();
  }
  playLevelMusic(targetId);

  document.getElementById('skip-intro').hidden=!isTutorialLevel;
  document.getElementById('chapter-title').title=isTutorialLevel?'':dossier(scene)[1];
  document.getElementById('case-question').textContent=isTutorialLevel?'':dossier(scene)[1];
  document.getElementById('chapter-title').textContent=isTutorialLevel?'L’île des guides':dossier(scene)[0];
  const personaList = Object.values(current);
  const worldZones = world.zones || [];
  const minigamePool = getSceneMinigamePool(targetId);

  personaList.forEach((persona, idx) => {
    const {x:nx,y:ny}=worldZones[idx];
    const pos = placeIfWalkable(nx, ny, world.spawnX, world.spawnY - 2);
    const zoneInfo = worldZones.length > 0 ? worldZones[idx % worldZones.length] : null;
    const zoneRect = zoneInfo?.rect || null;
    const zoneName = zoneInfo?.name || "Secteur central";
    const zoneTheme = zoneInfo?.theme || inferThemeFromScene(scene);
    const npcMiniGame = pickNpcMinigame(targetId, zoneTheme, idx, minigamePool);

    state.entities.push({
      type: "npc",
      x: pos.x,
      y: pos.y,
      pixelX: pos.x * TILE_SIZE,
      pixelY: pos.y * TILE_SIZE,
      personaId: persona.id,
      asset: personaAssetKey(persona),
      blocking: true,
      minigameType: npcMiniGame,
      talkedTo: false,
      zoneName,
      zoneTheme,
      allowedRect: zoneRect,
      interact: async () => {
        markTutorialEvent("npc_interact");
        const self = state.entities.find((e) => e.personaId === persona.id);
        if (!self) return;

        if (!self.talkedTo) {
          self.talkedTo = true;
          saveGame();
          const others = getDebateNpcs().filter((e) => !e.talkedTo && e.personaId !== persona.id);
          if(isTutorialLevel){
            addMessage("system","Ferme la conversation pour poursuivre ton itinéraire.",persona.id,true);
          }else if (others.length > 0) {
            const nextPersona = state.currentPersonas[others[0].personaId] || state.personas[others[0].personaId];
            addMessage("system", "[INFO] Premier contact etabli avec " + persona.name + ". Va aussi voir " + (nextPersona.name || nextPersona.id) + ".", persona.id, true);
          } else {
            addMessage("system", "[INFO] Tous les conseillers ont ete consultes. Le Gardien t'attend a l'autel.", persona.id, true);
          }
          updateObjectiveInfo();
        }

        startNpcChat(persona.id);
      },
    });
  });

  const computerPos = placeIfWalkable(world.spawnX - 4, world.spawnY - 1, world.spawnX - 3, world.spawnY);
  state.entities.push({
    type: "computer",
    x: computerPos.x,
    y: computerPos.y,
    asset: "computer",
    blocking: true,
    interact: () => {
      markTutorialEvent("terminal_use");
      const c = (safeText(scene?.narrative?.visual_cues) + " " + safeText(scene?.narrative?.context)).trim();
      if (sceneNeedsTerminalPuzzle() && !state.sceneProgress.terminalPuzzleSolved) {
        startDialog("TERMINAL", "Authentification requise: complete le puzzle pour deverrouiller le module de vote.");
        startMiniGame(LEVEL0_TERMINAL_MINIGAME, () => {
          state.sceneProgress.terminalPuzzleSolved = true;
          addMessage("system", "[SYSTEME] Puzzle terminal valide. Tu peux maintenant finaliser ton vote.", state.currentChatTarget, true);
          updateObjectiveInfo();
        }, null, {
          personaName: "Terminal central",
          zoneName: "Annexe technique",
          introFrames: 130,
          maxFrames: 3000,
        });
        return;
      }
      startDialog("Terminal",isTutorialActive()?"Repère le cristal turquoise dans la quatrième zone. Utilise la carte pour le rejoindre, ou touche Y aller.":dossier(scene)[1]+" "+c);
    },
  });

  const altarPos = placeIfWalkable(world.spawnX + 3, world.spawnY - 1, world.spawnX + 2, world.spawnY);
  state.entities.push({
    type: "altar",
    x: altarPos.x,
    y: altarPos.y,
    asset: "altar",
    blocking: true,
    interact: () => {
      if (!tutorialCanUseAltar()) {
        startDialog("TUTORIEL", TUTORIAL_STEPS[state.tutorial.step] || "Termine le tutoriel.");
        return;
      }
      openVotingTerminal(scene);
    },
  });

  const doorPos = placeIfWalkable(world.doorX, world.doorY, world.spawnX, world.spawnY - 12);
  state.entities.push({
    type: "door",
    x: doorPos.x,
    y: doorPos.y,
    asset: "door_closed",
    blocking: true,
    interact: () => {
      if (!tutorialCanUseDoor()) {
        startDialog("TUTORIEL", TUTORIAL_STEPS[state.tutorial.step] || "Termine le tutoriel.");
        return;
      }
      if (!state.hasVoted) {
        startDialog(
          "SYSTEM",
          "Consulte les témoins puis vote dans le Conseil ou à l’autel.",
        );
        return;
      }
      markTutorialEvent("door_use");
      if (state.pendingDoorTarget) {
        loadLevel(state.pendingDoorTarget);
      } else {
        const next = nextSceneFallback();
        if (next) loadLevel(next);
      }
    },
  });

  const insightSpots = world.points;
  insightSpots.forEach((pos, idx) => {
    state.entities.push({
      type: "insight",
      x: pos.x,
      y: pos.y,
      asset: idx % 2 === 0 ? "alt" : "computer",
      blocking: false,
      interact: () => {
        const self = state.entities.find((e) => e.type === "insight" && e.x === pos.x && e.y === pos.y && !e.removed);
        if (!self) return;
        self.removed = true;
        playSound("item_use");
        markTutorialEvent("insight_use");
        state.sceneProgress.insightsCollected += 1;
        const rewardText = grantInsightReward();
        addMessage(
          "system",
          `[SYSTEME] Module ${state.sceneProgress.insightsCollected}/${state.sceneProgress.insightsRequired} collecte. Recompense: ${rewardText}.`,
          state.currentChatTarget,
          true,
        );
        updateObjectiveInfo();
        startDialog("Indice",isTutorialActive()?"Un indice t’aide à examiner un choix. Rejoins maintenant l’autel pour voter.":dossier(scene)[idx===1?3:idx===0?2:1]);
        maybeUnlockDoorByProgress("INDICE");
      },
    });
  });


  if(!isTutorialLevel && resumeDoor?.currentSceneId===targetId) {
    if(Array.isArray(resumeDoor.heard)) for(const n of getDebateNpcs()) n.talkedTo=resumeDoor.heard.includes(n.personaId);
    if(resumeDoor.door && resolveSceneId(resumeDoor.door)) unlockDoor(resumeDoor.door);
  }
  resumeDoor=null;
  saveGame();

  // Removed fake props loop to avoid confusion with real interactable objects

  const narrativeText = `${safeText(scene?.narrative?.visual_cues)} ${safeText(scene?.narrative?.context)}`.trim();
  if (!isTutorialLevel && narrativeText && ensureSession(narratorId).length === 0) {
    addMessage("assistant", `*${narrativeText}*`, narratorId, true);
  }

  // Le contexte et les témoignages sont fournis par le scénario. L'IA attend un message.
  if (isTutorialLevel) {
    addMessage(
      "system",
      "[SYSTEME] Niveau tutoriel: maitrise commandes + modules, puis passe la porte nord.",
      narratorId,
      true,
    );
  } else {
    addMessage(
      "system",
      "[SYSTEME] Objectif: discuter, collecter des indices, puis trancher. Porte au nord.",
      narratorId,
      true,
    );
  }
  updateObjectiveInfo();
}

function startDialog(name, text) {
  state.isLocked = true;
  uiDialogName.textContent = name;
  uiDialogText.textContent = text;
  uiDialog.classList.remove("hidden");
}

function closeDialog() {
  playSound("next");
  uiDialog.classList.add("hidden");
  state.isLocked = false;
}

async function askWorker(system,messages) {
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),14000);
  try {
    for (const model of [CURRENT_MODEL,"gpt-4o-mini"]) {
      const res=await fetch(API_BASE+"/chat",{
        method:"POST", signal:ctrl.signal, headers:{"Content-Type":"application/json"},
        body:JSON.stringify({system,messages,model,temperature:1})
      });
      if(model===CURRENT_MODEL && [400,404,422].includes(res.status)) continue;
      if(!res.ok) break;
      const {reply}=await res.json();
      if(typeof reply==="string" && reply.trim()) return reply.trim();
      break;
    }
    throw new Error("IA indisponible");
  } finally {clearTimeout(timer);}
}

async function callBot(systemPrompt, targetId, isIntro = false) {
  const history = ensureSession(targetId);
  const recentHistory = history
    .filter((m) => m.role === "user" || m.role === "assistant")
    .slice(-6);
  const messagesToSend = isIntro ? [] : recentHistory;
  const turnCount = state.sceneProgress.userTurns;

  const loadingId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  if (targetId === state.currentChatTarget) {
    renderChatLine("bot", "...");
    if (uiChatLog.lastElementChild) uiChatLog.lastElementChild.dataset.loadingId = loadingId;
  }

  const run=sceneRun;
  try {
    const reply=await askWorker(systemPrompt,messagesToSend);
    if(run!==sceneRun) return;
    const chunks = reply
      .split("###")
      .map((x) => x.trim())
      .filter((x) => x.replace(/[\s*]/g, "").length > 0)
      .slice(0, 2);

    if (targetId === state.currentChatTarget) {
      const loadingNode = [...uiChatLog.children].find((el) => el.dataset && el.dataset.loadingId === loadingId);
      if (loadingNode) loadingNode.remove();
    }

    if (!chunks.length) {
      addMessage("assistant", "Je reformule: precise ton choix moral et ses consequences.", targetId, true);
      return;
    }

    for (const rawChunk of chunks) {
      const cleaned = sanitizeReplyChunk(rawChunk, turnCount);
      const noLoop = avoidLoopReply(targetId, cleaned);
      addMessage("assistant", noLoop, targetId, true);
    }
  } catch (e) {
    if (targetId === state.currentChatTarget) {
      const loadingNode = [...uiChatLog.children].find((el) => el.dataset && el.dataset.loadingId === loadingId);
      if (loadingNode) loadingNode.remove();
    }
    if(run!==sceneRun) return;
    addMessage("system", "Sans IA · "+localReply(state.levelData,state.currentPersonas[targetId],turnCount),targetId,true);
  }
}

function escapeMarkup(value) {
  const span=document.createElement('span');
  span.textContent=safeText(value);
  return span.innerHTML;
}

function showVoteSummaryOverlay(summary, title = "SYNTHESE DE TON CHOIX") {
  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.id = "vote-summary-overlay";
    overlay.style.cssText = "position:absolute; inset:0; background:rgba(4,8,14,0.93); z-index:9100; display:flex; align-items:center; justify-content:center; padding:18px; box-sizing:border-box;";
    overlay.innerHTML = `<section>
      <small>VERDICT ENREGISTRÉ · ${escapeMarkup(summary.lens)}</small>
      <h2>${escapeMarkup(summary.decision)}</h2>
      <p>${escapeMarkup(summary.justification)}</p>
      <h3>À reconsidérer</h3>
      <p class="challenge">${escapeMarkup(summary.question)}</p>
      <p>${escapeMarkup(summary.response)}</p>
      <p>La porte nord est ouverte. Tu peux aussi passer par le Conseil.</p>
      <button id="vote-summary-close">Continuer</button>
    </section>`;
    document.body.appendChild(overlay);
    state.isLocked = true;
    const btn = document.getElementById("vote-summary-close");
    const close = () => {
      overlay.remove();
      state.isLocked = false;
      resolve();
    };
    if (btn) btn.addEventListener("click", close);
    else close();
  });
}

function recordVerdict(decision,justification,reason) {
  if(state.hasVoted) return;
  const scene=state.levelData;
  const route=scene.exits?.find(x=>x.id===reason.route);
  if(!scene.isTutorialLevel) state.choiceHistory.push({
    level:state.currentSceneId, decision:route?.id||"VOTE",
    label:[route?.description,reason.lens].filter(Boolean).join(' · '),
    context:dossier(scene)[1],question:reason.question,
    ...(reason.keep?{argument:decision+' — '+justification,response:reason.response}:{})
  });
  markTutorialEvent("altar_vote");
  unlockDoor(route?.target || nextSceneFallback());
}

function unlockDoor(targetSceneId) {
  state.hasVoted = true;
  state.pendingDoorTarget = targetSceneId || nextSceneFallback();
  const door = state.entities.find((e) => e.type === "door");
  if (door) door.asset = "door_open";
  updateObjectiveInfo();
  saveGame(); // Persist the unlocked state
}

async function checkAutoGreeting(personaId) {
  const session = ensureSession(personaId);
  if (session.length > 0) return;
  if (isTutorialActive()) {
    const scripted = personaId === "mentor_guide"
      ? "Rejoins le terminal turquoise au Belvédère."
      : "Modules concrets: le 1er debloque la minimap, les suivants donnent des charges /trancher.";
    addMessage("assistant", scripted, personaId, true);
    return;
  }
  const p = state.currentPersonas[personaId] || state.personas[personaId];
  const greetingPrompt = `
ROLE: ${p?.displayName}. ${p?.bio}. SCENE: ${state.levelData?.narrative?.context}.
CONTEXT: The mediator just turned to you in "${safeText(state.levelData?.theme)}".
ACTION: Introduce yourself briefly and give your first stance.
FORMAT: French, short (max 40 words).
`;
  await callBot(greetingPrompt, personaId, true);
}

async function sendPlayerAction(text) {
  if (!text) text = safeText(uiChatInput.value);
  if (!text) return;
  if (!state.currentChatTarget) {
    const first = Object.keys(state.currentPersonas)[0];
    if (!first) return;
    setChatTarget(first);
  }

  uiChatInput.value = "";
  addMessage("user", text, state.currentChatTarget, true);
  const normalizedInput = normalizeText(text);
  if (normalizedInput === "aide" || normalizedInput === "/aide") {
    addMessage(
      "system",
      "[SYSTEME] Commandes: /trancher (si charge dispo), E pour interagir, '-' pour reduire le chat.",
      state.currentChatTarget,
      true,
    );
    return;
  }
  if (normalizedInput === "trancher" || normalizedInput.startsWith("trancher ") || normalizedInput === "/trancher") {
    if (tryUseFastTrackCommand(normalizedInput.replace(/^\//, ""))) return;
  }
  markTutorialEvent("chat_send");
  state.globalHistory.push({
    sceneId: state.currentSceneId,
    role: "user",
    speakerName: "Joueur",
    content: text,
  });
  state.sceneProgress.userTurns += 1;
  state.sceneProgress.lastPlayerInput = text;
  updateObjectiveInfo();

  const turnCount = state.sceneProgress.userTurns;
  const activePersonas = state.currentPersonas;

  if(state.hasVoted) {
    addMessage("system","Ton verdict est enregistré. Rejoins la porte nord ou ouvre le Conseil.",state.currentChatTarget,true);
    return;
  }
  const p = activePersonas[state.currentChatTarget];
  const debatePrompt = `
SCENE: ${safeText(state.levelData?.narrative?.context)}
SCENE THEME: "${safeText(state.levelData?.theme)}"
CURRENT ROLE: ${p?.displayName || state.currentChatTarget}
BIO: ${safeText(p?.bio)}
OTHER ACTORS: ${Object.values(activePersonas).map((x) => x.name || x.displayName).join(", ")}
TURN: ${turnCount}

INSTRUCTIONS:
- Stay fully in character.
- If player digresses, refocus once, then provide a concrete argument.
- Add one NEW ethical angle (never repeat your previous framing).
- Prefer assertions over questions. At most one question every 3 turns.
- Address a specific point of the latest message. Distinguish assumptions from facts. Never decide for the student. Give one concrete counterexample or ask about a trade-off.
- French language.
FORMAT: Single compact block, max 60 words.
`;
  await callBot(debatePrompt, state.currentChatTarget, false);
  maybeUnlockDoorByProgress("PROGRESSION");
  updateObjectiveInfo();
}

function openVotingTerminal(scene,fast=false) {
  if (!tutorialCanUseAltar()) {
    startDialog("TUTORIEL", TUTORIAL_STEPS[state.tutorial.step] || "Termine le tutoriel.");
    return;
  }

  if (state.hasVoted) {
    startDialog("SYSTEM", "Vote deja enregistre.");
    return;
  }

  if (!isTutorialActive()) {
    const missing = listUntalkedDebateNpcNames();
    if (missing.length > 0) {
      startDialog("LE GARDIEN", "Verdict impossible. Tu dois encore consulter: " + missing.join(", "));
      return;
    }
  }

  if (sceneNeedsTerminalPuzzle() && !state.sceneProgress.terminalPuzzleSolved) {
    startDialog("LE GARDIEN", "Level 0: termine d'abord le puzzle du terminal.");
    return;
  }

  const existing = document.getElementById("voting-terminal-overlay");
  if (existing) existing.remove();

  const overlay = document.createElement("div");
  overlay.id = "voting-terminal-overlay";
  overlay.style.cssText = "position:absolute; inset:0; background:rgba(5,10,16,0.94); z-index:9000; display:flex; align-items:center; justify-content:center; padding:18px; box-sizing:border-box;";

  if(scene.isTutorialLevel){
    recordVerdict("Entraînement","",{route:"READY"});
    startDialog("Entraînement terminé","Passe la porte nord pour découvrir le dilemme de Kymal.");
    return;
  }
  closeDialog();collapseChatPanel();
  state.input.keys=Object.create(null);
  overlay.innerHTML=`<section>
    <small>CONSEIL · VERDICT SUR CET APPAREIL</small>
    <h2>${escapeMarkup(dossier(scene)[1])}</h2>
    <details><summary>Relire les témoignages</summary>${scene.narrative.characters.map(c=>'<p>'+escapeMarkup(c.name)+' — '+escapeMarkup(c.bio)+'</p>').join('')}</details>
    <label for="vt-decision">1. Que décides-tu ?</label>
    <textarea id="vt-decision" rows="2" maxlength="350"></textarea>
    <label for="vt-justification">2. Explique pourquoi en cinq mots ou plus.</label>
    <textarea id="vt-justification" rows="3" maxlength="800"></textarea>
    <p role="status" id="vt-status"></p>
    <button id="vt-cancel">Annuler</button>
    <button id="vt-validate">${fast?"Trancher avec une charge":"Valider mon vote"}</button>
  </section>`;
  const reasoning=attachReasoning(overlay,scene);
  document.body.appendChild(overlay);
  state.isLocked = true;

  const decisionEl = document.getElementById("vt-decision");
  const justifEl = document.getElementById("vt-justification");
  const statusEl = document.getElementById("vt-status");
  const cancelEl = document.getElementById("vt-cancel");
  const validateEl = document.getElementById("vt-validate");

  const closeOverlay = () => {
    overlay.remove();
    state.isLocked = false;
  };

  if (cancelEl) cancelEl.addEventListener("click", closeOverlay);
  validateEl.onclick=()=>{
    const decision=decisionEl.value.trim(), justification=justifEl.value.trim(), reason=reasoning();
    if(reason.requiresRoute&&!reason.route) return statusEl.textContent="Sélectionne une issue pour choisir ta route.";
    if(!decision) return statusEl.textContent="Écris ta décision.";
    if(!hasMinimalJustification(justification)) return statusEl.textContent="Développe ta raison en cinq mots et 24 caractères au minimum.";
    if(!fast&&reason.response.split(/\s+/).length<3) return statusEl.textContent="Réponds à une question en trois mots ou plus.";
    if(state.hasVoted||scene!==state.levelData) return closeOverlay();
    if(fast) state.meta.fastTrackCharges--;
    recordVerdict(decision,justification,reason);
    closeOverlay();
    showVoteSummaryOverlay({...reason,decision,justification});
  };
}

function setupTouch() {
  const root = document.documentElement;
  const screenButton = document.getElementById("rpg-screen");
  const pad = document.getElementById("rpg-pad");
  const journal = document.getElementById("rpg-log");
  guide=makeGuide(state,{
    title:()=>isTutorialActive()?"L’île des guides":dossier(state.levelData)[0],
    reset,hideChat:collapseChatPanel,closeDialog,tutorial:isTutorialActive,
    locked:()=>minigameState.active||logDialog.open||!!document.querySelector("#voting-terminal-overlay,#vote-summary-overlay"),
    openCouncil:()=>document.getElementById("open-decisions").click()
  });
  document.getElementById("skip-intro").onclick=()=>{if(isTutorialActive())enterValley()};

  document.getElementById("open-decisions").onclick=()=>{
    if(minigameState.active || document.querySelector("#voting-terminal-overlay,#vote-summary-overlay")) return;
    guide.stop();
    showCouncil({state,reset,people:getDebateNpcs(),skip:enterValley,
      save(){updateObjectiveInfo();saveGame();},
      choose(){openVotingTerminal(state.levelData);},
      next(){collapseChatPanel();loadLevel(state.pendingDoorTarget);},
      travel(id){collapseChatPanel();loadLevel(id);},
      avatar(i){state.assets.playerPresetIndex=i;try{localStorage.setItem("rpg_cast",String(i));}catch{}}
    });
  };
  journal.onclick = () => {
    const open = root.classList.toggle("show-log");
    journal.setAttribute("aria-expanded", String(open));
    journal.textContent = open ? "Fermer" : "Objectifs";
  };
  function displayMode(active) {
    root.classList.toggle("rpg-expanded", active);
    screenButton.setAttribute("aria-pressed", String(active));
    screenButton.textContent = active ? "Quitter ⤢" : "Plein écran";
  }
  screenButton.onclick = async () => {
    if (document.fullscreenElement) {try{await document.exitFullscreen()}finally{displayMode(false)}return;}
    if (root.classList.contains("rpg-expanded")) return displayMode(false);
    displayMode(true);
    // Keep the viewport-sized layout if native fullscreen is unavailable.
    try { await root.requestFullscreen?.(); } catch {}
  };
  document.addEventListener("fullscreenchange", () => displayMode(!!document.fullscreenElement));
  window.addEventListener("keydown", ev => {
    if (ev.key === "Escape" && !document.fullscreenElement) displayMode(false);
  });

  const held = new Map();
  const timers = new Map();
  function release(key) {
    clearTimeout(timers.get(key));
    timers.delete(key);
    state.input.keys[key] = false;
  }
  function press(key) {
    clearTimeout(timers.get(key));
    state.input.keys[key] = true;
  }
  function reset() {
    state.input.keys=Object.create(null);
    for (const {key} of held.values()) release(key);
    for (const key of timers.keys()) release(key);
    held.clear();
    pad.querySelectorAll(".held").forEach(b => b.classList.remove("held"));
  }
  function stop(ev) {
    const current = held.get(ev.pointerId);
    if (!current) return;
    held.delete(ev.pointerId);
    const {key, button, start} = current;
    if ([...held.values()].some(item => item.key === key)) return;
    button.classList.remove("held");
    if (ev.type !== "pointerup") return release(key);
    const delay = Math.max(0, 52 - (performance.now() - start));
    timers.set(key, setTimeout(() => release(key), delay));
  }
  pad.querySelectorAll("button").forEach(button => {
    const key = button.dataset.key === "Space" ? " " : button.dataset.key;
    button.addEventListener("pointerdown", ev => {
      if (ev.button !== 0) return;
      ev.preventDefault();
      if (root.classList.contains("show-log")) journal.click();
      button.setPointerCapture(ev.pointerId);
      held.set(ev.pointerId, {key, button, start: performance.now()});
      button.classList.add("held");
      press(key);
    });
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(event, stop);
    }
    button.addEventListener("click", ev => {
      if (ev.detail !== 0) return;
      press(key);
      timers.set(key, setTimeout(() => release(key), 80));
    });
  });
  window.addEventListener("blur", ()=>{reset();guide.stop();state.input.keys=Object.create(null)});
  window.addEventListener("orientationchange", reset);
  document.addEventListener("visibilitychange", reset);
}

function setupInput() {
  setupTouch();
  window.addEventListener("keydown", (ev) => {
    if (document.querySelector("#voting-terminal-overlay,#vote-summary-overlay")) {
      if(ev.key==="Escape") document.querySelector("#vt-cancel,#vote-summary-close")?.click();
      return;
    }
    if (document.getElementById("atlas").open||logDialog.open || (ev.code==="Space" && document.activeElement?.tagName==="BUTTON")) return;
    if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA")) return;
    if (document.activeElement === uiChatInput) return;
    if(ev.code==="KeyM"&&!ev.repeat){document.getElementById("open-atlas").click();return}
    if(ev.code==="Escape"&&state.chatOpen){collapseChatPanel();return}
    state.input.keys[ev.key] = true;
    state.input.keys[ev.code] = true;
    if (ev.code === "Space" || ev.code === "KeyE") ev.preventDefault();
  });
  window.addEventListener("keyup", (ev) => {
    if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA")) return;
    if (document.activeElement === uiChatInput) return;
    state.input.keys[ev.key] = false;
    state.input.keys[ev.code] = false;
  });
}

function tryInteract() {
  const target = getAdjacentInteractable();
  if (target?.interact){guide.stop();target.interact()}
}

const logDialog = document.getElementById("decision-log");
function update() {
  if(logDialog.open || document.querySelector("#voting-terminal-overlay,#vote-summary-overlay")) return;
  if(document.getElementById("atlas").open)return;
  if (state.isLocked && !minigameState.active) {
    if (state.input.keys[" "]||state.input.keys.Space) {
      state.input.keys.Space=false;
      state.input.keys[" "] = false;
      closeDialog();
    }
    return;
  }

  if (minigameState.active) {
    minigameState.frameCount += 1;

    // Intro phase: pause action briefly so the player can read context + controls.
    if (minigameState.phase === "intro") {
      if (minigameState.allowSkipIntro && (state.input.keys[" "] || state.input.keys.Space)) {
        state.input.keys[" "] = false;
        state.input.keys.Space = false;
        minigameState.introFrames = 0;
      }
      minigameState.introFrames = Math.max(0, minigameState.introFrames - 1);
      if (minigameState.introFrames <= 0) {
        minigameState.phase = "play";
      }
      return;
    }

    const game = MINIGAMES[minigameState.type];
    let won = false;
    try {
      won = game.update(minigameState, state.input.keys);
    } catch (_e) {
      failMiniGame("exception");
      return;
    }

    if (won) {
      if (minigameState.onComplete) minigameState.onComplete();
      return;
    }

    const lost = minigameLoseCondition();
    const timedOut = minigameState.maxFrames > 0 && minigameState.frameCount >= minigameState.maxFrames;
    if (lost || timedOut) {
      failMiniGame(lost ? "defeat" : "timeout");
    }
    return;
  }

  if (state.isChatting||state.chatOpen) return;

  const p = state.player;
  const targetX = p.x * TILE_SIZE;
  const targetY = p.y * TILE_SIZE;

  if (p.pixelX !== targetX || p.pixelY !== targetY) {
    p.isMoving = true;
    if (p.pixelX < targetX) p.pixelX = Math.min(p.pixelX + MOVE_SPEED, targetX);
    if (p.pixelX > targetX) p.pixelX = Math.max(p.pixelX - MOVE_SPEED, targetX);
    if (p.pixelY < targetY) p.pixelY = Math.min(p.pixelY + MOVE_SPEED, targetY);
    if (p.pixelY > targetY) p.pixelY = Math.max(p.pixelY - MOVE_SPEED, targetY);
  } else {
    p.isMoving = false;
    let dx = 0;
    let dy = 0;
    if (state.input.keys.ArrowUp || state.input.keys.w || state.input.keys.z) dy -= 1;
    if (state.input.keys.ArrowDown || state.input.keys.s) dy += 1;
    if (state.input.keys.ArrowLeft || state.input.keys.a || state.input.keys.q) dx -= 1;
    if (state.input.keys.ArrowRight || state.input.keys.d) dx += 1;

    const guided=guide.step(dx||dy||state.input.keys.KeyE);
    if(guided)[dx,dy]=guided;
    if (dx !== 0 || dy !== 0) {
      if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) p.dir = dx < 0 ? "left" : "right";
      else if (dy !== 0) p.dir = dy < 0 ? "up" : "down";
    }

    if (dx !== 0 || dy !== 0) {
      let moved = false;
      if (dx !== 0 && dy !== 0) {
        const nx = p.x + dx;
        const ny = p.y + dy;
        const canDiag = worldInBounds(nx, ny)
          && isTileWalkable(nx, ny)
          && isTileWalkable(p.x + dx, p.y)
          && isTileWalkable(p.x, p.y + dy);

        if (canDiag) {
          p.x = nx;
          p.y = ny;
          moved = true;
        } else if (worldInBounds(p.x + dx, p.y) && isTileWalkable(p.x + dx, p.y)) {
          p.x += dx;
          moved = true;
        } else if (worldInBounds(p.x, p.y + dy) && isTileWalkable(p.x, p.y + dy)) {
          p.y += dy;
          moved = true;
        }
      } else {
        const nx = p.x + dx;
        const ny = p.y + dy;
        if (worldInBounds(nx, ny) && isTileWalkable(nx, ny)) {
          p.x = nx;
          p.y = ny;
          moved = true;
        }
      }

      if (moved) {
        markTutorialEvent("move_tile");
      }
    }
  }

  if ((state.input.keys.KeyE || state.input.keys.e || state.input.keys.E) && !p.isMoving) {
    state.input.keys.KeyE = false;
    state.input.keys.e = false;
    state.input.keys.E = false;
    playSound("click");
    tryInteract();
  }
}

function npcSheetIndex(entity) {
  const persona = state.currentPersonas[entity.personaId] || {};
  const archetype = safeText(persona.archetype).toUpperCase();
  const merged = normalizeText(`${persona.id || ""} ${persona.name || ""} ${persona.displayName || ""} ${persona.role || ""}`);

  let npcId = "";
  if (archetype === "A-1") npcId = "architecte";
  else if (archetype === "B-2") npcId = "poete";
  else if (archetype === "C-3") npcId = "sceptique";
  else if (merged.includes("architecte") || merged.includes("strateg")) npcId = "architecte";
  else if (merged.includes("poete") || merged.includes("idealiste")) npcId = "poete";
  else if (merged.includes("sceptique") || merged.includes("skeptic")) npcId = "sceptique";
  else npcId = "architecte";

  const npcList = Array.isArray(state.assets.npcManifest?.npcs) ? state.assets.npcManifest.npcs : [];
  if (npcList.length) {
    const idx = npcList.findIndex((n) => normalizeText(n.id) === normalizeText(npcId));
    if (idx >= 0) return idx;
  }
  if (npcId === "poete") return 1;
  if (npcId === "sceptique") return 2;
  return 0;
}

function drawNpcEntity(entity, camX, camY) {
  const bob = 0;
  const dx = (entity.pixelX ?? entity.x * TILE_SIZE) - camX;
  const dy = (entity.pixelY ?? entity.y * TILE_SIZE) - camY + bob;

  if (entity.isAmbient) {
    if (!state.assets.npc_ambient) {
      state.assets.npc_ambient = generateSprite("npc", { "1": "#37474f", "2": "#607d8b", "3": "#b0bec5", "4": "#1f2a30" });
    }
    const ambient = state.assets.npc_ambient;
    if (ambient) {
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.drawImage(ambient, dx + 3, dy + 3, TILE_SIZE - 6, TILE_SIZE - 6);
      ctx.restore();
      return;
    }
  }

  if (!state.assets.npc_sheet) {
    const fallback = state.assets[entity.asset];
    if (fallback) ctx.drawImage(fallback, dx, dy, TILE_SIZE, TILE_SIZE);
    return;
  }

  const idx = npcSheetIndex(entity);
  const sx=(idx*3+walkFrame(entity,TILE_SIZE))*SHEET_TILE;
  const sy=({left:1,right:2,up:3}[entity.dir]||0)*SHEET_TILE;
  ctx.drawImage(
    state.assets.npc_sheet,
    sx,
    sy,
    SHEET_TILE,
    SHEET_TILE,
    dx,
    dy,
    TILE_SIZE,
    TILE_SIZE,
  );
}

function drawClassEquipmentOverlay(drawX, drawY, bob = 0) {
  const classId = state.rpg?.classId || "warrior";
  const x = drawX;
  const y = drawY + bob;

  ctx.save();
  if (classId === "warrior") {
    ctx.fillStyle = "#d9e0e6";
    ctx.fillRect(x + 30, y + 1, 3, 7);
    ctx.fillStyle = "#617585";
    ctx.fillRect(x + 6, y + 12, 6, 8);
  } else if (classId === "mage") {
    ctx.strokeStyle = "#9fd6ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 29, y + 8);
    ctx.lineTo(x + 33, y + 22);
    ctx.stroke();
    ctx.fillStyle = "rgba(173, 232, 244, 0.9)";
    ctx.beginPath();
    ctx.arc(x + 28, y + 7, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#f6d365";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 7, y + 11);
    ctx.quadraticCurveTo(x + 11, y + 2, x + 16, y + 11);
    ctx.stroke();
    ctx.fillStyle = "#d2a54c";
    ctx.fillRect(x + 24, y + 15, 3, 7);
  }
  ctx.restore();
}

function drawPlayer(camX, camY) {
  const p = state.player;
  const drawX = p.pixelX - camX;
  const drawY = p.pixelY - camY;
  const bob = 0;

  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  ctx.ellipse(drawX + 20, drawY + 35, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (state.assets.player_sheet) {
    const row = p.dir === "left" ? 1 : p.dir === "right" ? 2 : p.dir === "up" ? 3 : 0;
    const frame = walkFrame(p,TILE_SIZE);
    const preset = state.assets.playerPresetIndex || 0;
    const sx = (preset * 3 + frame) * SHEET_TILE;
    const sy = row * SHEET_TILE;
    ctx.drawImage(
      state.assets.player_sheet,
      sx,
      sy,
      SHEET_TILE,
      SHEET_TILE,
      drawX,
      drawY + bob,
      TILE_SIZE,
      TILE_SIZE,
    );
  } else {
    const pAsset = state.assets[`player_${p.dir}`] || state.assets.player_down;
    if (pAsset) ctx.drawImage(pAsset, drawX, drawY + bob, TILE_SIZE, TILE_SIZE);
  }

  if(state.rpg?.classId) drawClassEquipmentOverlay(drawX, drawY, bob);
}

function draw() {
  const mobile=matchMedia("(pointer:coarse),(max-width:900px)").matches&&!minigameState.active;
  const w=mobile?480:800;
  const h=mobile&&matchMedia("(orientation:portrait)").matches&&document.documentElement.classList.contains("rpg-expanded")?Math.max(360,Math.min(850,Math.round(480*(innerHeight-208-Math.max(54,parseFloat(getComputedStyle(document.body).paddingTop)))/innerWidth))):w*.75;
  if(canvas.width!==w||canvas.height!==h){
    canvas.width=w;canvas.height=h;
    canvas.parentElement.style.aspectRatio=w+'/'+h;
    canvas.parentElement.style.setProperty("--ratio",w/h);
    ctx.imageSmoothingEnabled=false;
  }
  updateCamera();
  const camX=state.camera.x,camY=state.camera.y;
  const time=matchMedia("(prefers-reduced-motion: reduce)").matches?0:performance.now()/1000;
  scenery(ctx,state.world,camX,camY,time);

  const drawables = state.entities
    .filter((e) => !e.removed)
    .sort((a, b) => a.y - b.y);

  drawables.forEach((e) => {
    const ex = e.x * TILE_SIZE - camX;
    const ey = e.y * TILE_SIZE - camY;
    if (ex < -TILE_SIZE || ey < -TILE_SIZE || ex > canvas.width || ey > canvas.height) return;

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(ex + 20, ey + 35, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (e.type === "npc") {
      drawNpcEntity(e, camX, camY);
      if (!e.isAmbient) {
        ctx.fillStyle = "#7fe6c0";
        ctx.beginPath();
        ctx.moveTo(ex + 20, ey - 6);
        ctx.lineTo(ex + 26, ey + 2);
        ctx.lineTo(ex + 14, ey + 2);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(173, 188, 201, 0.65)";
        ctx.fillRect(ex + 17, ey - 2, 6, 3);
      }
    } else {
      landmark(ctx,e,ex,ey,state.hasVoted,time);
    }
  });
  guide.hud(ctx,time);
  drawPlayer(camX,camY);

  const target = getAdjacentInteractable();
  if (target && !state.chatOpen && !state.isLocked && !state.isChatting && !minigameState.active) {
    uiPrompt.textContent = interactionLabel(target);
    uiPrompt.classList.remove("hidden");
    // Position bubble directly over the entity
    const px = Math.floor((target.pixelX !== undefined ? target.pixelX : (target.x * TILE_SIZE)) - camX + (TILE_SIZE / 2));
    const py = Math.floor((target.pixelY !== undefined ? target.pixelY : (target.y * TILE_SIZE)) - camY - 20); // 20px above object

    // Convert to canvas screen proportion (0 to 1) 
    const propX = px / canvas.width;
    const propY = py / canvas.height;

    uiPrompt.style.left = `${propX * 100}%`;
    uiPrompt.style.top = `${propY * 100}%`;
  } else {
    uiPrompt.classList.add("hidden");
  }

  // Draw dynamic Minigames
  if (minigameState.active) {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const game = MINIGAMES[minigameState.type];

    // Background panel to dim everything
    ctx.fillStyle = "rgba(0,0,0,0.86)";
    ctx.fillRect(cx - 230, cy - 130, 460, 260);

    ctx.textAlign = "center";

    if (minigameState.phase === "intro") {
      const countdown = Math.max(1, Math.ceil(minigameState.introFrames / 60));
      ctx.strokeStyle = "rgba(126, 213, 255, 0.6)";
      ctx.strokeRect(cx - 220.5, cy - 120.5, 441, 241);

      ctx.fillStyle = "#9ad8ff";
      ctx.font = "bold 15px Segoe UI";
      ctx.fillText("PREPARATION", cx, cy - 86);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px Segoe UI";
      ctx.fillText(minigameState.contextTitle || game.name, cx, cy - 58);

      ctx.fillStyle = "#c9def0";
      ctx.font = "14px Segoe UI";
      ctx.fillText(game.desc, cx, cy - 28);
      ctx.fillText(minigameState.contextHint || "Observe les consignes puis lance l'epreuve.", cx, cy - 6);
      if (minigameState.resumeLabel) {
        ctx.fillStyle = "#8db6d6";
        ctx.fillText(minigameState.resumeLabel, cx, cy + 18);
      }

      ctx.fillStyle = "#7fe6c0";
      ctx.font = "bold 26px Segoe UI";
      ctx.fillText(String(countdown), cx, cy + 56);

      ctx.fillStyle = "#d7f5ff";
      ctx.font = "13px Segoe UI";
      ctx.fillText("Attends un instant pour lire ou appuie sur [ESPACE] pour commencer", cx, cy + 88);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.font = "18px Segoe UI";
      ctx.fillText(game.name, cx, cy - 82);

      ctx.fillStyle = "#ccc";
      ctx.font = "14px Segoe UI";
      ctx.fillText(game.desc, cx, cy - 58);

      // Draw the individual minigame content
      game.draw(ctx, minigameState, cx, cy);
    }

    ctx.textAlign = "left"; // Reset default
  }
}

function initAudioUI() {
  const btnPrev = document.getElementById("btn-audio-prev");
  const btnPlay = document.getElementById("btn-audio-play");
  const btnNext = document.getElementById("btn-audio-next");
  const btnMute = document.getElementById("btn-audio-mute");
  const volRange = document.getElementById("audio-volume");

  if (!btnPlay) return;

  state.audio.trackIndex = MUSIC_TRACKS.findIndex((t) => normalizeText(t).includes("menu"));
  if (state.audio.trackIndex === -1) state.audio.trackIndex = 0;

  if (btnPrev) btnPrev.textContent = "PREV";
  if (btnNext) btnNext.textContent = "NEXT";

  const updatePlayBtn = () => {
    if (btnPlay) btnPlay.textContent = (state.audio.music && !state.audio.music.paused) ? "PAUSE" : "PLAY";
  };

  const playMusic = () => {
    if (state.audio.muted) return;
    if (state.audio.music) {
      state.audio.music.pause();
    }
    const track = MUSIC_TRACKS[state.audio.trackIndex];
    const musicFolder = new Set(["contemplation.mp3", "cosmic.mp3", "drift.mp3", "grove.mp3", "resolution.mp3", "sunlight.mp3", "tension.mp3", "thought.mp3", "uplifting.mp3"]);
    state.audio.music = new Audio((musicFolder.has(track) ? MUSIC_DIR : AUDIO_DIR) + track);
    state.audio.music.loop = true;
    state.audio.music.volume = volRange ? parseFloat(volRange.value) : 0.5;
    state.audio.currentTrack = track;
    state.audio.music.play().then(updatePlayBtn).catch(e => console.warn("[AUDIO] Auto-play prevented", e));
  };

  if (btnMute) btnMute.textContent = state.audio.muted ? "UNMUTE" : "MUTE";
  updatePlayBtn();

  btnPlay.addEventListener("click", () => {
    if (!state.audio.music) { playMusic(); return; }
    if (state.audio.music.paused) state.audio.music.play().then(updatePlayBtn);
    else { state.audio.music.pause(); updatePlayBtn(); }
  });

  if (btnNext) {
    btnNext.addEventListener("click", () => {
      state.audio.trackIndex = (state.audio.trackIndex + 1) % MUSIC_TRACKS.length;
      playMusic();
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener("click", () => {
      state.audio.trackIndex = (state.audio.trackIndex - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
      playMusic();
    });
  }

  if (btnMute) {
    btnMute.addEventListener("click", () => {
      state.audio.muted = !state.audio.muted;
      btnMute.textContent = state.audio.muted ? "UNMUTE" : "MUTE";
      if (state.audio.muted && state.audio.music) {
        state.audio.music.pause();
        updatePlayBtn();
      } else if (!state.audio.muted && state.audio.music) {
        state.audio.music.play().then(updatePlayBtn);
      }
    });
  }

  if (volRange) {
    volRange.addEventListener("input", (e) => {
      if (state.audio.music) state.audio.music.volume = parseFloat(e.target.value);
    });
  }

  const startAudioOnInteract = () => {
    if (!state.audio.music && !state.audio.muted) playMusic();
    document.removeEventListener("click", startAudioOnInteract);
    document.removeEventListener("keydown", startAudioOnInteract);
  };
  document.addEventListener("click", startAudioOnInteract);
  document.addEventListener("keydown", startAudioOnInteract);
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

async function init() {
  ensureChatUI();
  ensureObjectiveUI();
  ensureTutorialUI();
  setupInput();
  initAudioUI();
  if (typeof collapseChatPanel === 'function') collapseChatPanel();

  // Load Language
  state.language = localStorage.getItem("rpg_lang") || "fr";
  const langSel = document.getElementById("language-select");
  if (langSel) langSel.value = state.language;
  // Apply language
  if (typeof window.changeLanguage === 'function') window.changeLanguage(state.language);


  state.assets.player_sheet=castSheet();
  state.assets.npc_sheet=castSheet([1,3,9]);
  ctx.imageSmoothingEnabled=false;
  if(!state.assets.playerManifest) state.assets.playerManifest={presets:Array.from({length:10},(_,i)=>({label:"Avatar "+(i+1)}))};
  try{state.assets.playerPresetIndex=clamp(parseInt(localStorage.getItem("rpg_cast"),10)||0,0,9);}catch{}

  for (let i = 0; i < 60; i += 1) {
    state.stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      speed: Math.random() * 0.5 + 0.1,
    });
  }

  try {
    const [scenario, personas] = await Promise.all([
      loadJson("./data/scenario.json?v=50"),
      loadJson("./data/personas.json"),
    ]);
    for(const scene of Object.values(scenario.scenes)){
      if(!scene.exits?.length && scene.narrative?.exits?.length)scene.exits=scene.narrative.exits;
    }
    state.scenario = scenario;
    state.personas = mapPersonas(personas);
    Object.keys(state.personas).forEach((id) => ensureSession(id));

    const savedScene = loadSavedGame();
    const params = new URLSearchParams(window.location.search);
    const forcedSceneRaw = safeText(params.get("scene"));
    const forcedScene = forcedSceneRaw ? resolveSceneId(forcedSceneRaw) : null;
    const resumedScene = savedScene ? resolveSceneId(savedScene) : null;
    const bootScene = forcedScene || resumedScene || state.scenario.start || "level_1";
    await loadLevel(bootScene);
    loop();
  } catch (e) {
    console.error("Init error:", e);
    uiChatLog.innerHTML = "";
    renderChatLine("system", `Erreur de chargement: ${String(e.message || e)}`);
  }
}

window.sendPlayerAction = sendPlayerAction;
window.sendUserMessage = sendPlayerAction;
window.loadScene = loadLevel;

// --- LANGUAGE ---
window.changeLanguage = (lang) => {
  state.language = lang;
  localStorage.setItem("rpg_lang", lang);

  // Refresh UI
  if (uiLevel) uiLevel.innerHTML = `${getText("level")}: ${state.levelData?.id || 1}`;

  // Refresh Tutorial if active
  if (state.tutorial.active) {
    if (uiTutorialText) uiTutorialText.textContent = TUTORIAL_STEPS[state.tutorial.step] || "...";
  }

  // Refresh Intro if visible
  const intro = document.getElementById("intro-overlay");
  if (intro && intro.style.display !== "none") {
    intro.querySelector("h1").textContent = getText("intro_title");
    intro.querySelector("p").innerText = getText("intro_continue");
  }

  // Refresh Player Selection if visible
  const selBtn = document.getElementById("start-game-btn");
  if (selBtn) selBtn.textContent = getText("start_game");

  const selTitle = document.querySelector(".selection-modal h2");
  if (selTitle) selTitle.textContent = getText("select_mediator");
};

// Expose state for debugging
window.state = state;

init();


