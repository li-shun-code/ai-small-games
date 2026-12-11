import { create } from 'zustand';
import { extractStructuredBlock, streamChatCompletion } from '@/core/llm';
import { sfx } from '@/core/sfx';
import {
  deleteSaveSlot,
  getSaveSlot,
  isLLMConfigured,
  listGameSaveSlots,
  putSaveSlot,
  putSaveSlotSync,
  type SaveSlotRecord,
} from '@/core/storage';
import { CHARACTER_DEFS, CHARACTER_LIST, ROMANCE_IDS } from '../data/characters';
import {
  CAULDRON_CATALOG,
  CAULDRON_RANK,
  DUAL_CULTIVATION_THEMES,
  EQUIPMENT_CATALOG,
  MASTER_CATALOG,
  PILL_RECIPE_BY_ID,
  TECHNIQUE_CATALOG,
  type CauldronId,
  type EquipSlot,
  type MasterId,
} from '../data/cultivationSystems';
import type { CutsceneId } from '../data/cutscenes';
import { ENDING_CATALOG } from '../data/endings';
import { COMBAT_ENCOUNTERS } from '../data/enemies';
import {
  CAVE_FACILITIES,
  DESTINY_PERK_BY_ID,
  JIANGHU_NEWS_POOL,
  REGION_RANDOM_ENCOUNTERS,
  SECT_RANKS,
  loadNgPlusMeta,
  saveNgPlusMeta,
  type AuctionLotDef,
  type RegionEncounterDef,
} from '../data/expansions';
import { ITEM_CATALOG } from '../data/items';
import {
  MAIN_QUEST_STEPS,
  MAP_SCENE_BY_ID,
  WORLD_REGION_BY_ID,
  type DialogueBeat,
  type TenDayLetterDef,
} from '../data/mainQuests';
import { PET_BY_ID, PET_DEFS, type PetId } from '../data/petsAndPuzzles';
import { FACE_TO_FACE_SCRIPTS, STORY_PUZZLES_BY_ID } from '../engine/storyLoader';
import type { AlchemyResult } from '../components/AlchemyMiniGameModal';
import type { DebateResult } from '../components/DebateMiniGameModal';
import type { SecretRealmResult } from '../components/SecretRealmModal';
import type { SpiritScanResult } from '../components/SpiritScanModal';
import type { GamblingResult } from '../components/StoneGamblingModal';
import {
  REALMS,
  getRealmDisplay,
  getStageMaxCultivation,
  ORIGINS,
  SPIRIT_ROOTS,
} from '../data/world';
import {
  computePlayerCombatStats,
  createCombatBattle,
  executeCombatSkill,
  pickEnemySkill,
  type CombatBattleState,
  type CombatBuffOptions,
} from '../engine/combatEngine';
import {
  advanceGameTime,
  appendFactLedger,
  attemptBreakthrough,
  clamp,
  evaluateChapterProgress,
  generateOfflineChatReply,
  generateOfflineStoryFallback,
  grantInventoryItem,
  pickNextStoryEvent,
  sanitizeMood,
  type ParsedChatState,
  type ParsedStoryState,
} from '../engine/eventDirector';
import {
  appendCharacterMemory,
  parseAndArbitrateAiIntent,
} from '../engine/relationshipEngine';
import {
  buildCharacterChatMessages,
  buildStoryPromptMessages,
  CHAT_STATE_END,
  CHAT_STATE_START,
  STORY_STATE_END,
  STORY_STATE_START,
} from '../engine/prompts';
import type {
  CaveFacilitiesState,
  CharacterId,
  CombatEncounterDef,
  CombatSkill,
  MoodType,
  NatalArtifactState,
  OriginId,
  PetRuntimeState,
  RegionId,
  SceneId,
  SpiritRootId,
  StoryEventDef,
  XiuxianSaveState,
} from '../types';

const GAME_ID = 'wendao-hongchen';
const MAX_HISTORY_VERSIONS = 3;

function buildSaveSlotRecord(
  cur: XiuxianSaveState,
  slotId: string,
  note?: string,
): SaveSlotRecord<XiuxianSaveState> {
  const updatedAt = Date.now();
  const snapshot: XiuxianSaveState = {
    ...cur,
    meta: { ...cur.meta, slotId, updatedAt },
  };
  const baseSummary = `主线 ${Math.min((snapshot.quest?.currentIndex ?? 0) + 1, MAIN_QUEST_STEPS.length)}/${MAIN_QUEST_STEPS.length} · ${snapshot.story.location}`;
  return {
    id: `${GAME_ID}:${slotId}`,
    gameId: GAME_ID,
    slotId,
    title: `${snapshot.player.name} · ${getRealmDisplay(snapshot.player.realmIndex, snapshot.player.realmStage)}`,
    summary: note ? `${note} · ${baseSummary}` : baseSummary,
    updatedAt,
    data: snapshot,
  };
}

export interface ToastBanner {
  id: number;
  text: string;
  tone: 'gold' | 'jade' | 'rose';
}

export interface StageDialogueBanner {
  speakerId: CharacterId;
  speakerName: string;
  mood: MoodType;
  playerLine?: string;
  content: string;
  deltaSummary?: string[];
}

export type StoryBeatMode = 'none' | 'intro' | 'reply' | 'turnin';

function createDefaultPets(): Record<string, PetRuntimeState> {
  const rec: Record<string, PetRuntimeState> = {};
  for (const p of PET_DEFS) {
    rec[p.id] = {
      id: p.id,
      unlocked: false,
      intimacy: 0,
      evolutionStage: 1,
    };
  }
  return rec;
}

function createDefaultArtifact(): NatalArtifactState {
  return {
    name: '残破太素星盘',
    forgeLevel: 1,
    spiritLevel: 1,
    firmwareLevel: 1,
    equippedCores: [],
    unlockedCores: [],
  };
}

function createDefaultCave(): CaveFacilitiesState {
  return {
    spiritArray: 0,
    herbGreenhouse: 0,
    teaShop: 0,
  };
}

function pickTwoNewsIds(): string[] {
  const pool = [...JIANGHU_NEWS_POOL].sort(() => Math.random() - 0.5);
  return pool.slice(0, 2).map((n) => n.id);
}

function syncDerivedHpMp(save: XiuxianSaveState): XiuxianSaveState {
  const stats = computePlayerCombatStats(save);
  const curHp = typeof save.player.hp === 'number' ? save.player.hp : stats.maxHp;
  const curMp = typeof save.player.mp === 'number' ? save.player.mp : stats.maxMp;
  return {
    ...save,
    player: {
      ...save.player,
      maxHp: stats.maxHp,
      maxMp: stats.maxMp,
      hp: clamp(curHp, 0, stats.maxHp),
      mp: clamp(curMp, 0, stats.maxMp),
    },
  };
}

function normalizeSave(raw: XiuxianSaveState): XiuxianSaveState {
  const q = raw.quest ?? { currentIndex: 0, stage: 'intro' as const };
  const mergedChars = { ...raw.characters };
  for (const def of CHARACTER_LIST) {
    if (!mergedChars[def.id]) {
      mergedChars[def.id] = {
        id: def.id,
        relation: def.initialRelation,
        mood: 'neutral',
        daoCompanion: false,
        unlockedEvents: [],
        impressionSummary: '初识的外门弟子，言行举止尚待观察。',
        lastGiftTurn: -5,
        coldShoulderUntilTurn: 0,
        lastDualCultivationTurn: -5,
        chatHistory: [
          {
            id: `welcome_${def.id}`,
            role: 'system',
            content: `你已记下【${def.name}】常驻之地，亲赴当地即可当面论道、赠礼或切磋。`,
            timestamp: Date.now(),
          },
        ],
      };
    }
  }

  const defaultPets = createDefaultPets();
  const mergedPets: Record<string, PetRuntimeState> = { ...defaultPets, ...(raw.pets ?? {}) };

  const normalized: XiuxianSaveState = {
    ...raw,
    characters: mergedChars,
    natalArtifact: raw.natalArtifact ?? createDefaultArtifact(),
    pets: mergedPets,
    activePetId: raw.activePetId ?? null,
    caveFacilities: raw.caveFacilities ?? createDefaultCave(),
    activeNewsIds:
      Array.isArray(raw.activeNewsIds) && raw.activeNewsIds.length > 0
        ? raw.activeNewsIds
        : [JIANGHU_NEWS_POOL[0].id, JIANGHU_NEWS_POOL[4].id],
    player: {
      ...raw.player,
      ap: typeof raw.player.ap === 'number' ? raw.player.ap : 3,
      maxAp: typeof raw.player.maxAp === 'number' ? raw.player.maxAp : 3,
      hp: typeof raw.player.hp === 'number' ? raw.player.hp : 520,
      maxHp: typeof raw.player.maxHp === 'number' ? raw.player.maxHp : 520,
      mp: typeof raw.player.mp === 'number' ? raw.player.mp : 140,
      maxMp: typeof raw.player.maxMp === 'number' ? raw.player.maxMp : 140,
      spiritRootTier: raw.player.spiritRootTier ?? 'flawed',
      hasMeridianInjury: raw.player.hasMeridianInjury ?? false,
      cauldronId: raw.player.cauldronId ?? 'bronze_cracked',
      unlockedRecipeIds: Array.isArray(raw.player.unlockedRecipeIds)
        ? raw.player.unlockedRecipeIds
        : raw.worldFlags?.puzzle_herb_theft_solved || raw.worldFlags?.q2_pill_refined
          ? ['recipe_ningqi']
          : [],
      seenGuides: Array.isArray(raw.player.seenGuides) ? raw.player.seenGuides : [],
      ownedGearIds: Array.isArray(raw.player.ownedGearIds)
        ? raw.player.ownedGearIds
        : ['eq_rust_sword', 'eq_servant_robe', 'eq_cracked_jade', 'eq_star_disk_broken'],
      equippedGear: raw.player.equippedGear ?? {
        weapon: 'eq_rust_sword',
        armor: 'eq_servant_robe',
        talisman: 'eq_cracked_jade',
        relic: 'eq_star_disk_broken',
      },
      gearEnhanceLevels: raw.player.gearEnhanceLevels ?? {},
      learnedTechniqueIds: Array.isArray(raw.player.learnedTechniqueIds)
        ? raw.player.learnedTechniqueIds
        : ['tech_basic_qi', 'skill_split_stone'],
      mainMethodId: raw.player.mainMethodId ?? 'tech_basic_qi',
      battleSkillIds: Array.isArray(raw.player.battleSkillIds)
        ? raw.player.battleSkillIds
        : ['skill_split_stone'],
      techniqueLevels: raw.player.techniqueLevels ?? {
        tech_basic_qi: 1,
        skill_split_stone: 1,
      },
      masterId: raw.player.masterId ?? null,
      lastMasterImpartTurn: raw.player.lastMasterImpartTurn ?? -10,
      dualCultivationQiFloat: raw.player.dualCultivationQiFloat ?? 0,
      lastDualPartnerId: raw.player.lastDualPartnerId ?? null,
      sectRank: raw.player.sectRank ?? 0,
      tournamentWins: raw.player.tournamentWins ?? 0,
      destinyPerks: Array.isArray(raw.player.destinyPerks) ? raw.player.destinyPerks : [],
      reincarnationCount: raw.player.reincarnationCount ?? 0,
      reputation: raw.player.reputation ?? 0,
    },
    quest: {
      ...q,
      highestIndex: Math.max(q.highestIndex ?? 0, q.currentIndex),
      pickedChoices: q.pickedChoices ?? {},
      unlockedBranches: q.unlockedBranches ?? {},
      unlockedEndings: q.unlockedEndings ?? [],
    },
  };
  return syncDerivedHpMp(normalized);
}

function addUnlockedEnding(list: string[] | undefined, endingId: string): string[] {
  const prev = list ?? [];
  return prev.includes(endingId) ? prev : [...prev, endingId];
}

function checkShuraTrigger(save: XiuxianSaveState): [CharacterId, CharacterId] | null {
  if (save.worldFlags.shura_triggered) return null;
  const highHeroines = ROMANCE_IDS.filter((id) => (save.characters[id]?.relation ?? 0) >= 40).sort(
    (a, b) => (save.characters[b]?.relation ?? 0) - (save.characters[a]?.relation ?? 0),
  );
  if (highHeroines.length >= 2) {
    return [highHeroines[0], highHeroines[1]];
  }
  return null;
}

const QUEST_CLEAR_FLAGS_BY_STEP: Record<number, string[]> = {
  0: ['q1_herb_gathered', 'q1_done'],
  1: ['q2_pill_refined', 'q2_done'],
  2: ['q3_bought_item', 'q3_done'],
  3: ['defeated_cliff_wolf', 'q4_done'],
  4: ['q5_done'],
  5: ['q6_done'],
  6: ['subdued_nine_tail_fox', 'q7_done'],
  7: ['q8_intel_found', 'q8_done'],
  8: ['q9_banquet_done', 'q9_done'],
  9: ['slain_abyss_flood_dragon', 'q10_done'],
  10: ['q11_oath_done', 'q11_done'],
  11: ['passed_star_dragon_trial', 'main_story_cleared'],
};

function createInitialSave(
  name: string,
  origin: OriginId,
  spiritRoot: SpiritRootId,
  carriedPerkId?: string,
): XiuxianSaveState {
  const originDef = ORIGINS[origin];
  const characters = {} as XiuxianSaveState['characters'];

  for (const def of CHARACTER_LIST) {
    let rel = def.initialRelation;
    if (origin === 'sect_servant' && (def.id === 'shen_yanqiu' || def.id === 'jiang_zhiwei')) {
      rel += 4;
    }
    if (origin === 'humble_rogue' && (def.id === 'xie_fuguang' || def.id === 'qin_shuyu')) {
      rel += 4;
    }
    characters[def.id] = {
      id: def.id,
      relation: rel,
      mood: 'neutral',
      daoCompanion: false,
      unlockedEvents: [],
      impressionSummary: '经脉暗伤、资质平平的外门弟子，眼神却透着几分倔强。',
      lastGiftTurn: -5,
      coldShoulderUntilTurn: 0,
      lastDualCultivationTurn: -5,
      chatHistory: [
        {
          id: `welcome_${def.id}`,
          role: 'system',
          content: `你记下了【${def.name}】常驻之地，需亲赴当地才可当面论道、赠礼或切磋。`,
          timestamp: Date.now(),
        },
      ],
    };
  }

  // 开局清贫：仅少量基础补给与一株普通灵草
  const initialInventory = [
    { itemId: 'healing_powder', count: 2 },
    { itemId: 'star_herb', count: 1 },
  ];
  if (origin === 'clan_branch') {
    initialInventory.push({ itemId: 'mana_pill', count: 1 });
  }

  const q0 = MAIN_QUEST_STEPS[0];
  const firstBeat = q0.introBeats[0];
  const ngMeta = loadNgPlusMeta();
  const destinyPerks = carriedPerkId && DESTINY_PERK_BY_ID[carriedPerkId] ? [carriedPerkId] : [];
  const startMaxAp = destinyPerks.includes('perk_diligent_dao') ? 4 : 3;

  const baseSave: XiuxianSaveState = {
    meta: {
      schemaVersion: 2,
      slotId: 'autosave',
      updatedAt: Date.now(),
      turnCount: 0,
    },
    player: {
      name: name.trim() || '林清玄',
      origin,
      spiritRoot,
      spiritRootTier: 'flawed',
      hasMeridianInjury: true,
      cauldronId: 'bronze_cracked',
      unlockedRecipeIds: [],
      seenGuides: [],
      realmIndex: 0,
      realmStage: 0,
      cultivation: 10,
      maxCultivation: getStageMaxCultivation(0, 0),
      hp: 460,
      maxHp: 460,
      mp: 120,
      maxMp: 120,
      lifespan: 76,
      spiritStones: originDef.spiritStones,
      mindset: originDef.mindset,
      ap: startMaxAp,
      maxAp: startMaxAp,
      year: 1,
      month: 3,
      phase: 'early',
      alignment: {
        righteous: origin === 'sect_servant' ? 5 : 0,
        cunning: origin === 'humble_rogue' ? 5 : 0,
        romantic: 0,
      },
      ownedGearIds: ['eq_rust_sword', 'eq_servant_robe', 'eq_cracked_jade', 'eq_star_disk_broken'],
      equippedGear: {
        weapon: 'eq_rust_sword',
        armor: 'eq_servant_robe',
        talisman: 'eq_cracked_jade',
        relic: 'eq_star_disk_broken',
      },
      gearEnhanceLevels: {},
      learnedTechniqueIds: ['tech_basic_qi', 'skill_split_stone'],
      mainMethodId: 'tech_basic_qi',
      battleSkillIds: ['skill_split_stone'],
      techniqueLevels: {
        tech_basic_qi: 1,
        skill_split_stone: 1,
      },
      masterId: null,
      lastMasterImpartTurn: -10,
      dualCultivationQiFloat: 0,
      lastDualPartnerId: null,
      sectRank: 0,
      tournamentWins: 0,
      destinyPerks,
      reincarnationCount: ngMeta.reincarnationCount,
      reputation: 0,
    },
    characters,
    inventory: initialInventory,
    natalArtifact: createDefaultArtifact(),
    pets: createDefaultPets(),
    activePetId: null,
    caveFacilities: createDefaultCave(),
    activeNewsIds: [JIANGHU_NEWS_POOL[0].id, JIANGHU_NEWS_POOL[4].id],
    worldFlags: {},
    factLedger: [
      `${name.trim() || '林清玄'}出身「${originDef.name}」，身怀残缺伪灵根与经脉暗伤，携半枚残破星盘拜入太素观星阁外门。`,
    ],
    branchTags: ['外门苦修'],
    quest: {
      currentIndex: 0,
      stage: 'intro',
      highestIndex: 0,
      pickedChoices: {},
      unlockedBranches: {},
      unlockedEndings: [...ngMeta.unlockedEndingIds],
    },
    story: {
      chapter: 1,
      location: '太素星台',
      memorySummary: '',
      logs: [
        {
          id: 'prologue',
          turn: 0,
          chapter: 1,
          location: '太素星台',
          speakerId: firstBeat.speakerId,
          speakerName: firstBeat.speakerLabel || CHARACTER_DEFS[firstBeat.speakerId].name,
          mood: firstBeat.mood,
          content: firstBeat.text,
          timestamp: Date.now(),
        },
      ],
      pendingChoices: q0.introChoices.map((c) => c.label),
      activeCharacterId: firstBeat.speakerId,
      triggeredEvents: {},
    },
  };

  return syncDerivedHpMp(baseSave);
}

let storyAbort: AbortController | null = null;
let chatAbort: AbortController | null = null;
let combatTimer: number | null = null;

function clearCombatTimer() {
  if (combatTimer !== null) {
    window.clearTimeout(combatTimer);
    combatTimer = null;
  }
}

function checkAndSyncQuest(save: XiuxianSaveState): { next: XiuxianSaveState; justCompletedObjective: boolean } {
  const q = save.quest ?? { currentIndex: 0, stage: 'intro' as const };
  if (q.currentIndex >= MAIN_QUEST_STEPS.length || q.stage !== 'active') {
    return { next: save, justCompletedObjective: false };
  }
  const step = MAIN_QUEST_STEPS[q.currentIndex];
  if (step && step.checkCompleted(save)) {
    return {
      next: {
        ...save,
        quest: { ...q, stage: 'turnin' },
      },
      justCompletedObjective: true,
    };
  }
  return { next: save, justCompletedObjective: false };
}

interface XiuxianStore {
  save: XiuxianSaveState | null;
  saveSlots: SaveSlotRecord<XiuxianSaveState>[];
  userRequestedSetup: boolean;
  activeSceneId: SceneId | null;
  lastSceneId: SceneId;
  mapFocusedRegionId: RegionId | null;
  stageDialogue: StageDialogueBanner | null;
  activeLetter: TenDayLetterDef | null;
  activeEndingId: string | null;
  activeCutsceneId: CutsceneId | null;
  activeShuraPair: [CharacterId, CharacterId] | null;

  // 扩展玩法弹窗状态
  tribulationOpen: boolean;
  petPalaceOpen: boolean;
  caveOpen: boolean;
  tournamentOpen: boolean;
  auctionOpen: boolean;
  cultivationPanelOpen: boolean;
  activePuzzleId: string | null;
  activeDualCultivationCharId: CharacterId | null;
  activeRandomEncounter: RegionEncounterDef | null;
  pendingTournamentBet: { round: 1 | 2 | 3; betAmount: number; betOdds: number } | null;

  // 多轮连贯剧场对话队列
  storyBeatQueue: DialogueBeat[];
  storyBeatIndex: number;
  storyBeatMode: StoryBeatMode;
  replayQuestIndex: number | null;

  selectedChatChar: CharacterId;
  storyStreamingText: string;
  storyLoading: boolean;
  storyError: string | null;
  chatStreamingText: string;
  chatLoading: boolean;
  chatError: string | null;

  activeCombat: CombatBattleState | null;
  pendingCombatEvent: StoryEventDef | null;
  combatAutoBattle: boolean;
  combatSpeed: 1 | 2;
  toast: ToastBanner | null;

  pushToast: (text: string, tone?: ToastBanner['tone']) => void;
  dismissLetter: () => void;
  dismissEnding: () => void;
  dismissCutscene: () => void;
  playCutscene: (id: CutsceneId) => void;
  unlockEnding: (endingId: string, showOverlay?: boolean) => void;
  resolveShuraEvent: (choice: 'left' | 'right' | 'both') => void;
  resolveAlchemyMiniGame: (res: AlchemyResult) => void;
  resolveGamblingMiniGame: (res: GamblingResult) => void;
  resolveSpiritScan: (res: SpiritScanResult) => void;
  resolveSecretRealm: (res: SecretRealmResult) => void;
  resolveDebateMiniGame: (res: DebateResult) => void;
  enterScene: (sceneId: SceneId, focusCharId?: CharacterId) => void;
  returnToMap: () => void;
  openWorldMap: (focusRegionId?: RegionId | null) => void;
  setMapFocusedRegion: (regionId: RegionId | null) => void;
  jumpToCurrentQuestTarget: () => void;

  // 扩展系统控制方法
  setTribulationOpen: (open: boolean) => void;
  setPetPalaceOpen: (open: boolean) => void;
  setCaveOpen: (open: boolean) => void;
  setTournamentOpen: (open: boolean) => void;
  setAuctionOpen: (open: boolean) => void;
  setCultivationPanelOpen: (open: boolean) => void;
  setActivePuzzleId: (puzzleId: string | null) => void;
  dismissDualCultivation: () => void;

  // 新增核心修仙系统
  solveStoryPuzzle: (puzzleId: string, optionIndex: number) => { correct: boolean; message: string };
  buyGear: (gearId: string) => void;
  equipGear: (gearId: string) => void;
  enhanceGear: (slot: EquipSlot) => void;
  learnTechnique: (techId: string) => void;
  equipTechnique: (techId: string) => void;
  upgradeTechnique: (techId: string) => void;
  apprenticeMaster: (masterId: MasterId) => void;
  receiveMasterImpart: () => void;
  impartToCharacter: (charId: CharacterId) => void;
  upgradeCauldron: (cauldronId: CauldronId) => void;
  unlockPillRecipe: (recipeId: string) => void;
  markGuideSeen: (guideId: string) => void;
  triggerCheatAwakening: (cheatId: 'cheat_astrolabe_blood' | 'cheat_cold_pool' | 'cheat_ancient_cauldron' | 'cheat_sword_tomb_body') => void;
  tamePet: (petId: PetId) => void;
  canInteractFaceToFace: (charId: CharacterId) => boolean;

  completeTribulationBreakthrough: (payload: {
    protectorId: CharacterId;
    bonusMindset: number;
    perkId: string;
  }) => void;
  unlockPet: (petId: PetId) => void;
  setActivePet: (petId: PetId | null) => void;
  feedPet: (petId: PetId, itemId?: string) => void;
  upgradeCaveFacility: (key: keyof CaveFacilitiesState) => void;
  upgradeArtifact: (mode: 'forge' | 'firmware') => void;
  toggleArtifactCore: (coreId: string) => void;
  promoteSectRank: () => void;
  dualCultivate: (charId: CharacterId) => void;
  startTournamentRoundBattle: (payload: {
    round: 1 | 2 | 3;
    encounterId: string;
    atkBonusPct: number;
    enemyDefDown?: boolean;
    betAmount: number;
    betOdds: number;
  }) => void;
  winAuctionLot: (lot: AuctionLotDef, paidStones: number) => void;
  resolveAuctionAmbush: (mode: 'fight' | 'rescue' | 'frame') => void;
  triggerExploreEncounter: (regionId?: RegionId) => void;
  resolveRandomEncounter: (choiceIndex: number) => void;
  dismissRandomEncounter: () => void;

  advanceStoryBeat: () => void;
  pickQuestIntroChoice: (choiceIndex: number) => void;
  turnInCurrentQuest: () => void;
  replayFromQuestNode: (questIndex: number, mode: 'rewatch' | 'rewind') => void;
  performSceneAction: (
    actionId: 'meditate' | 'gather_herb' | 'refine_pill' | 'investigate_market' | 'sword_practice' | 'date_chat' | 'banquet_oath',
    charId?: CharacterId,
  ) => void;
  buyShopItem: (itemId: string) => void;
  giftItemDirect: (charId: CharacterId, itemId: string) => void;
  endTenDayCycle: () => void;

  initGame: (name: string, origin: OriginId, spiritRoot: SpiritRootId, carriedPerkId?: string) => Promise<void>;
  autoResumeSave: () => Promise<boolean>;
  persistCurrentSaveSync: () => void;
  createVersionSnapshot: (reason: string, sourceSave?: XiuxianSaveState) => Promise<void>;
  refreshSlots: () => Promise<void>;
  saveToSlot: (slotId: string, note?: string) => Promise<void>;
  loadFromSlot: (slotId: string) => Promise<boolean>;
  removeSlot: (slotId: string) => Promise<void>;
  importSaveJson: (jsonText: string) => Promise<{ ok: boolean; message: string }>;
  resetToSetup: () => void;

  setSelectedChatChar: (id: CharacterId) => void;
  submitStoryAction: (action: string) => Promise<void>;
  abortStory: () => void;
  sendCharacterChat: (message: string, giftItemId?: string) => Promise<void>;
  abortChat: () => void;
  useInventoryItem: (itemId: string) => void;
  triggerBreakthrough: () => void;

  setCombatAutoBattle: (on: boolean) => void;
  setCombatSpeed: (speed: 1 | 2) => void;
  startCombatEncounter: (
    encounterId: string,
    assistIds?: CharacterId[],
    buffOptions?: CombatBuffOptions,
  ) => void;
  performCombatSkill: (skill: CombatSkill, targetUid?: string) => void;
  closeCombatAndClaimRewards: () => void;
}

export const useXiuxianStore = create<XiuxianStore>((set, get) => ({
  save: null,
  saveSlots: [],
  userRequestedSetup: false,
  activeSceneId: null,
  lastSceneId: 'taisu_terrace',
  mapFocusedRegionId: null,
  stageDialogue: null,
  activeLetter: null,
  activeEndingId: null,
  activeCutsceneId: null,
  activeShuraPair: null,

  tribulationOpen: false,
  petPalaceOpen: false,
  caveOpen: false,
  tournamentOpen: false,
  auctionOpen: false,
  cultivationPanelOpen: false,
  activePuzzleId: null,
  activeDualCultivationCharId: null,
  activeRandomEncounter: null,
  pendingTournamentBet: null,

  storyBeatQueue: [],
  storyBeatIndex: 0,
  storyBeatMode: 'none',
  replayQuestIndex: null,

  selectedChatChar: 'shen_yanqiu',
  storyStreamingText: '',
  storyLoading: false,
  storyError: null,
  chatStreamingText: '',
  chatLoading: false,
  chatError: null,

  activeCombat: null,
  pendingCombatEvent: null,
  combatAutoBattle: false,
  combatSpeed: 1,
  toast: null,

  pushToast: (text, tone = 'gold') => {
    const id = Date.now();
    set({ toast: { id, text, tone } });
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        if (get().toast?.id === id) set({ toast: null });
      }, 3800);
    }
  },

  dismissLetter: () => set({ activeLetter: null }),
  setTribulationOpen: (open) => set({ tribulationOpen: open }),
  setPetPalaceOpen: (open) => set({ petPalaceOpen: open }),
  setCaveOpen: (open) => set({ caveOpen: open }),
  setTournamentOpen: (open) => set({ tournamentOpen: open }),
  setAuctionOpen: (open) => set({ auctionOpen: open }),
  setCultivationPanelOpen: (open) => set({ cultivationPanelOpen: open }),
  setActivePuzzleId: (puzzleId) => set({ activePuzzleId: puzzleId }),
  dismissDualCultivation: () => set({ activeDualCultivationCharId: null }),
  dismissRandomEncounter: () => set({ activeRandomEncounter: null }),

  canInteractFaceToFace: (charId) => {
    const sceneId = get().activeSceneId;
    if (!sceneId) return false;
    const scene = MAP_SCENE_BY_ID[sceneId];
    const def = CHARACTER_DEFS[charId];
    if (!scene || !def) return false;
    return scene.residents.includes(charId) || def.homeScene === sceneId;
  },

  solveStoryPuzzle: (puzzleId, optionIndex) => {
    const cur = get().save;
    const puzzle = STORY_PUZZLES_BY_ID[puzzleId];
    if (!cur || !puzzle) return { correct: false, message: '未找到对应解谜卷宗。' };

    const pickedOption = puzzle.options[optionIndex];
    const isCorrect = pickedOption?.id === puzzle.correctOptionId;
    if (isCorrect) {
      sfx.victory();
      const nextFlags = { ...cur.worldFlags, [puzzle.flagOnSolved]: true };
      const prevSolved = cur.solvedPuzzleIds ?? [];
      const nextSolved = prevSolved.includes(puzzle.id) ? prevSolved : [...prevSolved, puzzle.id];
      const prevRecipes = cur.player.unlockedRecipeIds ?? [];
      const nextRecipes = [...prevRecipes];
      let nextInv = cur.inventory;
      let extraRewardNote = '';

      if (puzzle.id === 'puzzle_herb_theft') {
        if (!nextRecipes.includes('recipe_ningqi')) {
          nextRecipes.push('recipe_ningqi');
          extraRewardNote = ' · 获南宫丹圣亲授【《星露凝气丹方》】';
        }
        const herbCount = nextInv.find((i) => i.itemId === 'star_herb')?.count ?? 0;
        if (herbCount < 1) {
          nextInv = grantInventoryItem(nextInv, 'star_herb', 1).inventory;
        }
      } else if (puzzle.id === 'puzzle_elixir_balance') {
        if (!nextRecipes.includes('recipe_chiyang')) {
          nextRecipes.push('recipe_chiyang');
          extraRewardNote = ' · 领悟【《赤阳护脉丹方》】';
        }
      }

      const draft: XiuxianSaveState = {
        ...cur,
        player: {
          ...cur.player,
          cultivation: cur.player.cultivation + puzzle.reward.cultivation,
          spiritStones: cur.player.spiritStones + puzzle.reward.spiritStones,
          mindset: clamp(cur.player.mindset + 6, 0, 100),
          reputation: (cur.player.reputation ?? 0) + 6,
          unlockedRecipeIds: nextRecipes,
        },
        inventory: nextInv,
        worldFlags: nextFlags,
        solvedPuzzleIds: nextSolved,
        factLedger: appendFactLedger(cur.factLedger, `破译了【${puzzle.title}】${extraRewardNote}`),
      };
      const { next, justCompletedObjective } = checkAndSyncQuest(draft);
      set({ save: next });
      get().pushToast(
        justCompletedObjective
          ? `✦ 破阵成功！修为 +${puzzle.reward.cultivation}${extraRewardNote}，主线已达成！`
          : `破译【${puzzle.title}】成功！修为 +${puzzle.reward.cultivation} · 灵石 +${puzzle.reward.spiritStones}${extraRewardNote}`,
        'gold',
      );
      get().saveToSlot('autosave');
      return {
        correct: true,
        message: extraRewardNote
          ? `${puzzle.successText}\n\n✦ ${extraRewardNote.slice(3)}`
          : puzzle.successText,
      };
    }

    sfx.defeat();
    const hpLoss = puzzle.penalty.hp ?? 45;
    const stoneLoss = puzzle.penalty.spiritStones ?? 0;
    const nextSave: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        hp: Math.max(20, (cur.player.hp ?? 200) - hpLoss),
        spiritStones: Math.max(0, cur.player.spiritStones - stoneLoss),
        mindset: clamp(cur.player.mindset - 4, 0, 100),
      },
    };
    set({ save: nextSave });
    get().pushToast(`推演失误！气血 -${hpLoss}${stoneLoss > 0 ? ` · 灵石 -${stoneLoss}` : ''}`, 'rose');
    get().saveToSlot('autosave');
    return { correct: false, message: `${puzzle.failText}（提示：${puzzle.clues[0] ?? '请细观阵纹'}）` };
  },

  buyGear: (gearId) => {
    const cur = get().save;
    const gear = EQUIPMENT_CATALOG[gearId];
    if (!cur || !gear) return;
    const owned = cur.player.ownedGearIds ?? [];
    if (owned.includes(gearId)) {
      get().pushToast(`你已拥有【${gear.name}】！`, 'jade');
      return;
    }
    if (cur.player.spiritStones < gear.price) {
      sfx.defeat();
      get().pushToast(`灵石不足！购置【${gear.name}】需 ${gear.price} 灵石。`, 'rose');
      return;
    }
    sfx.chimeReward();
    const next = syncDerivedHpMp({
      ...cur,
      player: {
        ...cur.player,
        spiritStones: cur.player.spiritStones - gear.price,
        ownedGearIds: [...owned, gearId],
        equippedGear: { ...(cur.player.equippedGear ?? {}), [gear.slot]: gearId },
      },
    });
    set({ save: next });
    get().pushToast(`购入并装备了【${gear.name}】！战力大涨！`, 'gold');
    get().saveToSlot('autosave');
  },

  equipGear: (gearId) => {
    const cur = get().save;
    const gear = EQUIPMENT_CATALOG[gearId];
    if (!cur || !gear) return;
    if (!(cur.player.ownedGearIds ?? []).includes(gearId)) return;
    sfx.click();
    const next = syncDerivedHpMp({
      ...cur,
      player: {
        ...cur.player,
        equippedGear: { ...(cur.player.equippedGear ?? {}), [gear.slot]: gearId },
      },
    });
    set({ save: next });
    get().pushToast(`已换装【${gear.name}】！`, 'jade');
    get().saveToSlot('autosave');
  },

  enhanceGear: (slot) => {
    const cur = get().save;
    if (!cur) return;
    const gearId = cur.player.equippedGear?.[slot];
    if (!gearId) {
      get().pushToast('该部位尚未装备法器，无法锻造强化！', 'rose');
      return;
    }
    const curLv = cur.player.gearEnhanceLevels?.[slot] ?? 0;
    if (curLv >= 9) {
      get().pushToast('该部位已强化至 +9 圆满！', 'gold');
      return;
    }
    const cost = 35 + curLv * 30;
    if (cur.player.spiritStones < cost) {
      sfx.defeat();
      get().pushToast(`灵石不足 ${cost}，无法锻造强化！`, 'rose');
      return;
    }
    sfx.breakthrough();
    const next = syncDerivedHpMp({
      ...cur,
      player: {
        ...cur.player,
        spiritStones: cur.player.spiritStones - cost,
        gearEnhanceLevels: { ...(cur.player.gearEnhanceLevels ?? {}), [slot]: curLv + 1 },
      },
    });
    set({ save: next });
    get().pushToast(`强化成功！【${EQUIPMENT_CATALOG[gearId]?.name}】已升至 +${curLv + 1}！`, 'gold');
    get().saveToSlot('autosave');
  },

  learnTechnique: (techId) => {
    const cur = get().save;
    const tech = TECHNIQUE_CATALOG[techId];
    if (!cur || !tech) return;
    const learned = cur.player.learnedTechniqueIds ?? [];
    if (learned.includes(techId)) return;
    if (cur.player.realmIndex < tech.minRealm) {
      sfx.defeat();
      get().pushToast(`修为不足！参悟【${tech.name}】需达【${REALMS[tech.minRealm].name}】！`, 'rose');
      return;
    }
    if (cur.player.spiritStones < tech.costStones) {
      sfx.defeat();
      get().pushToast(`灵石不足 ${tech.costStones}，无法兑换功法玉简！`, 'rose');
      return;
    }
    sfx.breakthrough();
    const nextBattle = [...(cur.player.battleSkillIds ?? [])];
    let nextMain = cur.player.mainMethodId;
    if (tech.kind === 'main_method') {
      nextMain = techId;
    } else if (nextBattle.length < 3 && !nextBattle.includes(techId)) {
      nextBattle.push(techId);
    }
    const next = syncDerivedHpMp({
      ...cur,
      player: {
        ...cur.player,
        spiritStones: cur.player.spiritStones - tech.costStones,
        learnedTechniqueIds: [...learned, techId],
        mainMethodId: nextMain,
        battleSkillIds: nextBattle,
        techniqueLevels: { ...(cur.player.techniqueLevels ?? {}), [techId]: 1 },
      },
    });
    set({ save: next });
    get().pushToast(`成功参悟功法【${tech.name}】！`, 'gold');
    get().saveToSlot('autosave');
  },

  equipTechnique: (techId) => {
    const cur = get().save;
    const tech = TECHNIQUE_CATALOG[techId];
    if (!cur || !tech || !(cur.player.learnedTechniqueIds ?? []).includes(techId)) return;
    sfx.click();
    let nextMain = cur.player.mainMethodId;
    let nextBattle = [...(cur.player.battleSkillIds ?? [])];
    if (tech.kind === 'main_method') {
      nextMain = techId;
    } else if (nextBattle.includes(techId)) {
      nextBattle = nextBattle.filter((id) => id !== techId);
    } else {
      if (nextBattle.length >= 3) nextBattle.shift();
      nextBattle.push(techId);
    }
    const next = syncDerivedHpMp({
      ...cur,
      player: { ...cur.player, mainMethodId: nextMain, battleSkillIds: nextBattle },
    });
    set({ save: next });
    get().pushToast(`已调整功法配置：【${tech.name}】`, 'jade');
    get().saveToSlot('autosave');
  },

  upgradeTechnique: (techId) => {
    const cur = get().save;
    const tech = TECHNIQUE_CATALOG[techId];
    if (!cur || !tech) return;
    const lv = cur.player.techniqueLevels?.[techId] ?? 1;
    if (lv >= 5) {
      get().pushToast(`【${tech.name}】已臻第五重圆满！`, 'gold');
      return;
    }
    const cost = 40 * lv;
    if (cur.player.spiritStones < cost) {
      sfx.defeat();
      get().pushToast(`灵石不足 ${cost}，无法研习精进！`, 'rose');
      return;
    }
    sfx.breakthrough();
    const next = syncDerivedHpMp({
      ...cur,
      player: {
        ...cur.player,
        spiritStones: cur.player.spiritStones - cost,
        techniqueLevels: { ...(cur.player.techniqueLevels ?? {}), [techId]: lv + 1 },
      },
    });
    set({ save: next });
    get().pushToast(`【${tech.name}】精进至第 ${lv + 1} 重！`, 'gold');
    get().saveToSlot('autosave');
  },

  apprenticeMaster: (masterId) => {
    const cur = get().save;
    const master = MASTER_CATALOG[masterId];
    if (!cur || !master) return;
    if (cur.player.realmIndex < master.minRealm) {
      sfx.defeat();
      get().pushToast(`拜师【${master.name}】需达【${REALMS[master.minRealm].name}】！`, 'rose');
      return;
    }
    if (master.costStones > 0 && cur.player.spiritStones < master.costStones) {
      sfx.defeat();
      get().pushToast(`拜师礼需 ${master.costStones} 灵石！`, 'rose');
      return;
    }
    sfx.victory();
    const learned = cur.player.learnedTechniqueIds ?? [];
    const nextLearned = learned.includes(master.giftTechniqueId)
      ? learned
      : [...learned, master.giftTechniqueId];
    const prevRecipes = cur.player.unlockedRecipeIds ?? [];
    const nextRecipes =
      masterId === 'master_nangong' && !prevRecipes.includes('recipe_huichun')
        ? [...prevRecipes, 'recipe_huichun']
        : prevRecipes;
    const next = syncDerivedHpMp({
      ...cur,
      player: {
        ...cur.player,
        spiritStones: cur.player.spiritStones - master.costStones,
        masterId,
        unlockedRecipeIds: nextRecipes,
        learnedTechniqueIds: nextLearned,
        techniqueLevels: {
          ...(cur.player.techniqueLevels ?? {}),
          [master.giftTechniqueId]: cur.player.techniqueLevels?.[master.giftTechniqueId] ?? 1,
        },
      },
      factLedger: appendFactLedger(cur.factLedger, `行拜师礼投入【${master.name}】门下，获传镇派秘诀`),
    });
    set({ save: next });
    get().pushToast(
      `拜师成功！【${master.name}】收你为徒，亲传【${TECHNIQUE_CATALOG[master.giftTechniqueId]?.name}】！`,
      'gold',
    );
    get().saveToSlot('autosave');
  },

  receiveMasterImpart: () => {
    const cur = get().save;
    if (!cur || !cur.player.masterId) {
      get().pushToast('你尚未拜师，请先择一明师行拜师礼！', 'rose');
      return;
    }
    const master = MASTER_CATALOG[cur.player.masterId];
    const lastTurn = cur.player.lastMasterImpartTurn ?? -10;
    if (cur.meta.turnCount - lastTurn < 3) {
      sfx.defeat();
      get().pushToast('师尊刚刚替你灌顶疏脉，须间隔 3 旬稳固根基后再求传功！', 'rose');
      return;
    }
    sfx.breakthrough();
    const gain = 75 + cur.player.realmIndex * 35;
    const next: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        cultivation: cur.player.cultivation + gain,
        mindset: clamp(cur.player.mindset + 8, 0, 100),
        lastMasterImpartTurn: cur.meta.turnCount,
      },
    };
    set({ save: next });
    get().pushToast(`【${master.name}】亲手灌顶传功！修为 +${gain} · 心境 +8`, 'gold');
    get().saveToSlot('autosave');
  },

  impartToCharacter: (charId) => {
    const cur = get().save;
    if (!cur) return;
    if (!get().canInteractFaceToFace(charId)) {
      const def = CHARACTER_DEFS[charId];
      get().pushToast(`需亲赴【${MAP_SCENE_BY_ID[def.homeScene]?.name ?? '其居所'}】才可当面传功！`, 'rose');
      return;
    }
    if (cur.player.cultivation < 45 || cur.player.ap < 1) {
      sfx.defeat();
      get().pushToast('传功需消耗 45 点自身修为与 1 点精力！', 'rose');
      return;
    }
    const rt = cur.characters[charId];
    if (!rt) return;
    sfx.chimeReward();
    const def = CHARACTER_DEFS[charId];
    set({
      save: {
        ...cur,
        player: {
          ...cur.player,
          ap: cur.player.ap - 1,
          cultivation: cur.player.cultivation - 45,
        },
        characters: {
          ...cur.characters,
          [charId]: {
            ...rt,
            relation: clamp(rt.relation + 14, -100, 100),
            mood: 'shy',
          },
        },
      },
    });
    get().pushToast(`你消耗 45 点修为替【${def.name}】温养经脉，好感暴涨 +14！`, 'gold');
    get().saveToSlot('autosave');
  },

  upgradeCauldron: (cauldronId) => {
    const cur = get().save;
    const caul = CAULDRON_CATALOG[cauldronId];
    if (!cur || !caul) return;
    if (cur.player.cauldronId === cauldronId) return;
    if (caul.price > 0 && cur.player.spiritStones < caul.price) {
      sfx.defeat();
      get().pushToast(`灵石不足 ${caul.price}，无法换购【${caul.name}】！`, 'rose');
      return;
    }
    sfx.breakthrough();
    set({
      save: {
        ...cur,
        player: {
          ...cur.player,
          spiritStones: Math.max(0, cur.player.spiritStones - caul.price),
          cauldronId,
        },
      },
    });
    get().pushToast(`已启用新丹炉【${caul.name}】！成丹率与极品率大增！`, 'gold');
    get().saveToSlot('autosave');
  },

  unlockPillRecipe: (recipeId) => {
    const cur = get().save;
    const recipe = PILL_RECIPE_BY_ID[recipeId];
    if (!cur || !recipe) return;
    const prev = cur.player.unlockedRecipeIds ?? [];
    if (prev.includes(recipeId)) return;
    sfx.chimeReward();
    set({
      save: {
        ...cur,
        player: { ...cur.player, unlockedRecipeIds: [...prev, recipeId] },
      },
    });
    get().pushToast(`习得新丹方【${recipe.name}】！可在百草悬圃依方开炉炼丹！`, 'gold');
    get().saveToSlot('autosave');
  },

  markGuideSeen: (guideId) => {
    const cur = get().save;
    if (!cur) return;
    const prev = cur.player.seenGuides ?? [];
    if (prev.includes(guideId)) return;
    set({
      save: {
        ...cur,
        player: { ...cur.player, seenGuides: [...prev, guideId] },
      },
    });
    get().saveToSlot('autosave');
  },

  triggerCheatAwakening: (cheatId) => {
    const cur = get().save;
    if (!cur || cur.worldFlags[cheatId]) return;
    sfx.victory();
    const nextFlags = { ...cur.worldFlags, [cheatId]: true };
    const nextPlayer = { ...cur.player };
    const ownedGear = [...(nextPlayer.ownedGearIds ?? [])];
    const equippedGear = { ...(nextPlayer.equippedGear ?? {}) };
    const recipes = [...(nextPlayer.unlockedRecipeIds ?? [])];
    let msg = '';

    if (cheatId === 'cheat_astrolabe_blood') {
      nextPlayer.hasMeridianInjury = false;
      nextPlayer.cultivation += 65;
      if (!ownedGear.includes('eq_star_disk_awake')) ownedGear.push('eq_star_disk_awake');
      equippedGear.relic = 'eq_star_disk_awake';
      nextPlayer.ownedGearIds = ownedGear;
      nextPlayer.equippedGear = equippedGear;
      msg = '【奇遇觉醒】太素星盘饮血启封！经脉暗伤痊愈，异宝晋阶【启封太素星盘】，修为 +65！';
    } else if (cheatId === 'cheat_cold_pool') {
      nextPlayer.spiritRootTier = 'earth';
      nextPlayer.cultivation += 90;
      msg = '【奇遇觉醒】寒潭洗髓改命成功！灵根蜕变为【双系地灵根】，修炼速度翻倍！';
    } else if (cheatId === 'cheat_ancient_cauldron') {
      nextPlayer.cauldronId = 'taisu_ancient';
      msg = '【奇遇觉醒】云崖捡漏地品神鼎【上古太素宝鼎】！丹道成丹率与极品率飙升！';
    } else if (cheatId === 'cheat_sword_tomb_body') {
      nextPlayer.spiritRootTier = 'celestial_star';
      nextPlayer.cultivation += 140;
      if (!ownedGear.includes('eq_star_meteor_sword')) ownedGear.push('eq_star_meteor_sword');
      equippedGear.weapon = 'eq_star_meteor_sword';
      if (!recipes.includes('recipe_xingyuan')) recipes.push('recipe_xingyuan');
      nextPlayer.ownedGearIds = ownedGear;
      nextPlayer.equippedGear = equippedGear;
      nextPlayer.unlockedRecipeIds = recipes;
      msg = '【奇遇觉醒】剑冢遗刻共鸣，蜕变为【变异星辰灵体】，获地品神兵【太素星陨剑】与《太素九纹星元丹方》！';
    }

    const next = syncDerivedHpMp({
      ...cur,
      player: nextPlayer,
      worldFlags: nextFlags,
      factLedger: appendFactLedger(cur.factLedger, msg),
    });
    set({ save: next });
    get().pushToast(msg, 'gold');
    get().saveToSlot('autosave');
  },

  tamePet: (petId) => {
    const cur = get().save;
    const def = PET_BY_ID[petId];
    if (!cur || !def) return;
    const prevPets = cur.pets ?? createDefaultPets();
    if (prevPets[petId]?.unlocked) return;

    const req = def.taming;
    if (req.minRealm !== undefined && cur.player.realmIndex < req.minRealm) {
      sfx.defeat();
      get().pushToast(`结契【${def.name}】需达到【${REALMS[req.minRealm].name}】！`, 'rose');
      return;
    }
    if (req.requiredFlag && !cur.worldFlags[req.requiredFlag]) {
      sfx.defeat();
      get().pushToast(`尚未达成结契机缘：${req.conditionLabel}`, 'rose');
      return;
    }
    if (req.requiredCharId && req.requiredRelation !== undefined) {
      const rel = cur.characters[req.requiredCharId]?.relation ?? 0;
      if (rel < req.requiredRelation) {
        sfx.defeat();
        get().pushToast(`需要与【${CHARACTER_DEFS[req.requiredCharId].name}】好感达到 ${req.requiredRelation}！`, 'rose');
        return;
      }
    }
    let nextInv = cur.inventory;
    let stonesToPay = req.costStones;
    if (req.preferredItemId) {
      const slot = nextInv.find((i) => i.itemId === req.preferredItemId && i.count > 0);
      if (slot) {
        nextInv = nextInv
          .map((i) => (i.itemId === req.preferredItemId ? { ...i, count: i.count - 1 } : i))
          .filter((i) => i.count > 0);
        stonesToPay = 0;
      }
    }
    if (stonesToPay > 0 && cur.player.spiritStones < stonesToPay) {
      sfx.defeat();
      get().pushToast(`结契【${def.name}】需消耗 ${stonesToPay} 灵石！`, 'rose');
      return;
    }

    const nextSave = syncDerivedHpMp({
      ...cur,
      player: { ...cur.player, spiritStones: cur.player.spiritStones - stonesToPay },
      inventory: nextInv,
      pets: {
        ...prevPets,
        [petId]: {
          id: petId,
          unlocked: true,
          intimacy: 15,
          evolutionStage: 1,
        },
      },
      activePetId: cur.activePetId ?? petId,
    });
    set({ save: nextSave });
    const ngMeta = loadNgPlusMeta();
    if (!ngMeta.unlockedPets.includes(petId)) {
      saveNgPlusMeta({ ...ngMeta, unlockedPets: [...ngMeta.unlockedPets, petId] });
    }
    sfx.victory();
    get().pushToast(`成功结契灵宠【${def.name}】！已随行出战！`, 'gold');
    get().saveToSlot('autosave');
  },

  enterScene: (sceneId, focusCharId) => {
    const cur = get().save;
    if (!cur) return;
    const scene = MAP_SCENE_BY_ID[sceneId];
    if (!scene) return;
    sfx.pageTurn();

    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const step = MAIN_QUEST_STEPS[q.currentIndex];

    if (step && q.stage === 'intro' && step.introScene === sceneId && !focusCharId) {
      const first = step.introBeats[0];
      const updatedSave: XiuxianSaveState = {
        ...cur,
        story: {
          ...cur.story,
          location: scene.locationLabel,
          activeCharacterId: first.speakerId,
        },
      };
      set({
        save: updatedSave,
        activeSceneId: sceneId,
        lastSceneId: sceneId,
        mapFocusedRegionId: scene.regionId,
        selectedChatChar: first.speakerId,
        storyBeatQueue: step.introBeats,
        storyBeatIndex: 0,
        storyBeatMode: 'intro',
        replayQuestIndex: null,
        stageDialogue: null,
      });
      get().saveToSlot('autosave');
      return;
    }

    let speakerId: CharacterId = focusCharId ?? scene.defaultSpeaker;
    if (step && q.stage === 'turnin' && step.turnInScene === sceneId && !focusCharId) {
      speakerId = step.turnInBeats[0]?.speakerId ?? scene.defaultSpeaker;
    }

    const updatedSave: XiuxianSaveState = {
      ...cur,
      story: {
        ...cur.story,
        location: scene.locationLabel,
        activeCharacterId: speakerId,
      },
    };

    const charDef = CHARACTER_DEFS[speakerId];
    const rt = updatedSave.characters[speakerId];
    const region = WORLD_REGION_BY_ID[scene.regionId];

    let randomEnc: RegionEncounterDef | null = null;
    if (!focusCharId && Math.random() < 0.22 && REGION_RANDOM_ENCOUNTERS.length > 0) {
      const regionPool = REGION_RANDOM_ENCOUNTERS.filter(
        (e) => !e.regionHint || e.regionHint === scene.regionId,
      );
      const pool = regionPool.length > 0 ? regionPool : REGION_RANDOM_ENCOUNTERS;
      randomEnc = pool[Math.floor(Math.random() * pool.length)];
    }

    set({
      save: updatedSave,
      activeSceneId: sceneId,
      lastSceneId: sceneId,
      mapFocusedRegionId: scene.regionId,
      selectedChatChar: speakerId,
      storyBeatQueue: [],
      storyBeatIndex: 0,
      storyBeatMode: 'none',
      replayQuestIndex: null,
      activeRandomEncounter: randomEnc ?? get().activeRandomEncounter,
      stageDialogue: {
        speakerId,
        speakerName: charDef.name,
        mood: rt?.mood ?? 'neutral',
        content:
          step && q.stage === 'active' && step.targetScene === sceneId
            ? `御剑抵达【${region.name} · ${scene.name}】！点击下方发光按钮即可执行：${step.objectiveSummary}。`
            : step && q.stage === 'turnin' && step.turnInScene === sceneId
              ? `已抵达【${region.name} · ${scene.name}】，点击下方绿色按钮交付主线任务吧！`
              : `你来到【${region.name} · ${scene.name}】，${charDef.name}正立于前方。`,
      },
    });
    get().saveToSlot('autosave');
  },

  returnToMap: () => {
    get().openWorldMap(null);
  },

  openWorldMap: (focusRegionId = null) => {
    sfx.click();
    set({
      activeSceneId: null,
      mapFocusedRegionId: focusRegionId,
      stageDialogue: null,
      storyBeatQueue: [],
      storyBeatIndex: 0,
      storyBeatMode: 'none',
      replayQuestIndex: null,
    });
  },

  setMapFocusedRegion: (regionId) => {
    sfx.click();
    set({ mapFocusedRegionId: regionId });
  },

  jumpToCurrentQuestTarget: () => {
    const cur = get().save;
    if (!cur) return;
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const step = MAIN_QUEST_STEPS[q.currentIndex];
    if (!step) {
      get().openWorldMap(null);
      return;
    }
    const targetSceneId =
      q.stage === 'intro'
        ? step.introScene
        : q.stage === 'turnin'
          ? step.turnInScene
          : step.targetScene;
    const targetScene = MAP_SCENE_BY_ID[targetSceneId];
    const targetRegion = WORLD_REGION_BY_ID[targetScene.regionId];

    if (get().activeSceneId !== targetSceneId) {
      get().openWorldMap(null);
      get().pushToast(
        `请从世界舆图前往【${targetRegion.name} · ${targetScene.name}】推进主线！`,
        'gold',
      );
      return;
    }
    get().pushToast(`你已身处【${targetScene.name}】，点击下方高亮行动即可推进！`, 'jade');
  },

  completeTribulationBreakthrough: ({ protectorId, bonusMindset, perkId }) => {
    const cur = get().save;
    if (!cur) return;
    const nextMindset = clamp(cur.player.mindset + bonusMindset, 0, 100);
    const prevPerks = cur.player.destinyPerks ?? [];
    const nextPerks = prevPerks.includes(perkId) ? prevPerks : [...prevPerks, perkId];
    const apGain = perkId === 'perk_diligent_dao' && !prevPerks.includes('perk_diligent_dao') ? 1 : 0;

    const preparedPlayer = {
      ...cur.player,
      mindset: nextMindset,
      destinyPerks: nextPerks,
      maxAp: cur.player.maxAp + apGain,
      ap: cur.player.ap + apGain,
    };

    const res = attemptBreakthrough(preparedPlayer);
    const nextChars = { ...cur.characters };
    if (nextChars[protectorId]) {
      nextChars[protectorId] = {
        ...nextChars[protectorId],
        relation: clamp(nextChars[protectorId].relation + 10, -100, 100),
        mood: 'happy',
      };
    }

    const perkName = DESTINY_PERK_BY_ID[perkId]?.name ?? perkId;
    const draft = syncDerivedHpMp({
      ...cur,
      player: res.player,
      characters: nextChars,
      factLedger: appendFactLedger(
        cur.factLedger,
        `${cur.player.name}在${CHARACTER_DEFS[protectorId].name}护法下渡劫突破至${getRealmDisplay(res.player.realmIndex, res.player.realmStage)}，觉醒【${perkName}】`,
      ),
      story: {
        ...cur.story,
        logs: [
          ...cur.story.logs,
          {
            id: `bt_trib_${Date.now()}`,
            turn: cur.meta.turnCount,
            chapter: cur.story.chapter,
            location: '渡劫灵台',
            speakerName: '天劫破境',
            content: `${res.message} ${CHARACTER_DEFS[protectorId].name}护法有功（好感 +10），你觉醒先天道果【${perkName}】！`,
            deltaSummary: [`先天道果：${perkName}`, `${CHARACTER_DEFS[protectorId].name} +10`],
            timestamp: Date.now(),
          },
        ],
      },
    });
    // 突破后恢复满血满蓝
    draft.player.hp = draft.player.maxHp;
    draft.player.mp = draft.player.maxMp;

    const { next, justCompletedObjective } = checkAndSyncQuest(draft);
    set({
      save: next,
      tribulationOpen: false,
      activeCutsceneId: res.success ? 'breakthrough_tribulation' : get().activeCutsceneId,
    });
    sfx.breakthrough();
    get().pushToast(
      justCompletedObjective
        ? `${res.message} 觉醒【${perkName}】，主线破境已达成！`
        : `${res.message} 觉醒【${perkName}】！`,
      'gold',
    );
    get().saveToSlot('autosave');
  },

  unlockPet: (petId) => {
    get().tamePet(petId);
  },

  setActivePet: (petId) => {
    const cur = get().save;
    if (!cur) return;
    sfx.click();
    set({ save: syncDerivedHpMp({ ...cur, activePetId: petId }) });
    get().pushToast(
      petId ? `已派出灵宠【${PET_BY_ID[petId].name}】随行出战！` : '已收回当前出战灵宠。',
      'jade',
    );
    get().saveToSlot('autosave');
  },

  feedPet: (petId, itemId) => {
    const cur = get().save;
    if (!cur) return;
    const prevPets = cur.pets ?? createDefaultPets();
    const rt = prevPets[petId];
    if (!rt?.unlocked) return;

    let nextInv = cur.inventory;
    let nextStones = cur.player.spiritStones;
    let gain = 15;

    if (itemId) {
      const slot = nextInv.find((i) => i.itemId === itemId && i.count > 0);
      if (!slot) {
        sfx.defeat();
        get().pushToast('纳戒中已无该灵物！', 'rose');
        return;
      }
      nextInv = nextInv
        .map((i) => (i.itemId === itemId ? { ...i, count: i.count - 1 } : i))
        .filter((i) => i.count > 0);
      gain = itemId === 'star_fruit' ? 28 : 18;
    } else {
      if (nextStones < 25) {
        sfx.defeat();
        get().pushToast('灵石不足 25，亦可使用纳戒中的灵草或灵果喂养！', 'rose');
        return;
      }
      nextStones -= 25;
    }

    const nextIntimacy = Math.min(100, rt.intimacy + gain);
    const nextStage: 1 | 2 | 3 = nextIntimacy >= 80 ? 3 : nextIntimacy >= 40 ? 2 : 1;
    const evolved = nextStage > rt.evolutionStage;

    sfx.chimeReward();
    set({
      save: syncDerivedHpMp({
        ...cur,
        player: { ...cur.player, spiritStones: nextStones },
        inventory: nextInv,
        pets: {
          ...prevPets,
          [petId]: { ...rt, intimacy: nextIntimacy, evolutionStage: nextStage },
        },
      }),
    });
    const def = PET_BY_ID[petId];
    get().pushToast(
      evolved
        ? `✦ 【${def.name}】亲密度达到 ${nextIntimacy}，成功进化为【${def.stageNames[nextStage - 1]}】！`
        : `投喂成功！【${def.name}】亲密度 +${gain}（当前 ${nextIntimacy}/100）`,
      evolved ? 'gold' : 'jade',
    );
    get().saveToSlot('autosave');
  },

  upgradeCaveFacility: (key) => {
    const cur = get().save;
    if (!cur) return;
    const facDef = CAVE_FACILITIES.find((f) => f.key === key);
    if (!facDef) return;
    const facilities = cur.caveFacilities ?? createDefaultCave();
    const lv = facilities[key] ?? 0;
    if (lv >= 3) return;
    const cost = facDef.upgradeCosts[lv];
    if (cur.player.spiritStones < cost) {
      sfx.defeat();
      get().pushToast(`灵石不足 ${cost}，无法升级【${facDef.name}】！`, 'rose');
      return;
    }
    sfx.breakthrough();
    set({
      save: {
        ...cur,
        player: { ...cur.player, spiritStones: cur.player.spiritStones - cost },
        caveFacilities: { ...facilities, [key]: lv + 1 },
      },
    });
    get().pushToast(`【${facDef.name}】成功升至 Lv.${lv + 1}！`, 'gold');
    get().saveToSlot('autosave');
  },

  upgradeArtifact: (mode) => {
    const cur = get().save;
    if (!cur) return;
    const art = cur.natalArtifact ?? createDefaultArtifact();
    const runeLv = art.firmwareLevel ?? art.spiritLevel ?? 1;
    const currentLv = mode === 'forge' ? art.forgeLevel : runeLv;
    if (currentLv >= 5) return;
    const cost = currentLv * 90;
    if (cur.player.spiritStones < cost) {
      sfx.defeat();
      get().pushToast(`灵石不足 ${cost}！`, 'rose');
      return;
    }
    sfx.breakthrough();
    const nextArt: NatalArtifactState =
      mode === 'forge'
        ? { ...art, forgeLevel: art.forgeLevel + 1 }
        : { ...art, firmwareLevel: runeLv + 1, spiritLevel: runeLv + 1 };
    set({
      save: syncDerivedHpMp({
        ...cur,
        player: { ...cur.player, spiritStones: cur.player.spiritStones - cost },
        natalArtifact: nextArt,
      }),
    });
    get().pushToast(
      mode === 'forge'
        ? `裴疏影重铸成功！本命星盘淬炼升至 Lv.${nextArt.forgeLevel}`
        : `苏晚星刻纹成功！星盘阵纹升至 Lv.${nextArt.firmwareLevel}`,
      'gold',
    );
    get().saveToSlot('autosave');
  },

  toggleArtifactCore: (coreId) => {
    const cur = get().save;
    if (!cur) return;
    const art = cur.natalArtifact ?? createDefaultArtifact();
    if (!art.unlockedCores.includes(coreId)) return;

    const equipped = art.equippedCores.includes(coreId);
    let nextEquipped: string[];
    if (equipped) {
      nextEquipped = art.equippedCores.filter((id) => id !== coreId);
    } else {
      if (art.equippedCores.length >= 3) {
        get().pushToast('最多同时镶嵌 3 枚妖兽核心，请先卸下一枚！', 'rose');
        return;
      }
      nextEquipped = [...art.equippedCores, coreId];
    }
    sfx.click();
    set({
      save: syncDerivedHpMp({
        ...cur,
        natalArtifact: { ...art, equippedCores: nextEquipped },
      }),
    });
    get().saveToSlot('autosave');
  },

  promoteSectRank: () => {
    const cur = get().save;
    if (!cur) return;
    const currentRank = cur.player.sectRank ?? 0;
    const nextRankDef = SECT_RANKS.find((r) => r.rank === currentRank + 1);
    if (!nextRankDef || !nextRankDef.checkEligible(cur)) {
      sfx.defeat();
      get().pushToast('尚未满足下一宗门阶位晋升条件！', 'rose');
      return;
    }
    sfx.victory();
    set({
      save: {
        ...cur,
        player: { ...cur.player, sectRank: nextRankDef.rank },
        factLedger: appendFactLedger(cur.factLedger, `晋升为太素观星阁【${nextRankDef.title}】`),
      },
    });
    get().pushToast(`恭喜晋升为【${nextRankDef.title}】！每旬俸禄提升至 ${nextRankDef.stipendStones} 灵石！`, 'gold');
    get().saveToSlot('autosave');
  },

  dualCultivate: (charId) => {
    const cur = get().save;
    if (!cur) return;
    const def = CHARACTER_DEFS[charId];
    const rt = cur.characters[charId];
    if (!def || !rt || !def.canDualCultivate) {
      get().pushToast('该人物不可双修！', 'rose');
      return;
    }
    if (!get().canInteractFaceToFace(charId)) {
      get().pushToast(`需亲赴【${MAP_SCENE_BY_ID[def.homeScene]?.name ?? '其常驻之地'}】才可邀【${def.name}】双修！`, 'rose');
      return;
    }
    if ((rt.coldShoulderUntilTurn ?? 0) > cur.meta.turnCount) {
      sfx.defeat();
      get().pushToast(`【${def.name}】正在冷落闭门（还需 ${rt.coldShoulderUntilTurn! - cur.meta.turnCount} 旬），暂不愿与你双修！`, 'rose');
      return;
    }
    if (rt.relation < 40 && !rt.daoCompanion) {
      sfx.defeat();
      get().pushToast(`与【${def.name}】好感需达到 40（当前 ${rt.relation}）方可共参双修！`, 'rose');
      return;
    }
    if (cur.player.ap < 1) {
      sfx.defeat();
      get().pushToast('精力不足 1 点，请先结旬休整！', 'rose');
      return;
    }
    // 防刷冷却：同一角色需间隔 2 旬
    if (cur.meta.turnCount - (rt.lastDualCultivationTurn ?? -10) < 2) {
      sfx.defeat();
      get().pushToast(`与【${def.name}】方才双修不久，阴阳灵气尚需温养（冷却 2 旬）！`, 'rose');
      return;
    }

    // 换人连刷限制：短期频繁更换双修对象会累积「灵气虚浮」debuff
    const prevFloat = cur.player.dualCultivationQiFloat ?? 0;
    const isSwitchingFast =
      cur.player.lastDualPartnerId &&
      cur.player.lastDualPartnerId !== charId &&
      prevFloat < 3;
    const nextFloat = isSwitchingFast ? Math.min(3, prevFloat + 1) : prevFloat;
    const floatPenalty = Math.max(0.25, 1 - nextFloat * 0.25);

    const theme = DUAL_CULTIVATION_THEMES[charId];
    const rawGain = Math.round((58 + cur.player.realmIndex * 24) * floatPenalty);
    // 瓶颈锁：双修修为不可直接突破大境界圆满上限（realmStage === 3 时卡在 maxCultivation）
    let nextCult = cur.player.cultivation + rawGain;
    let bottleneckHit = false;
    if (cur.player.realmStage === 3 && nextCult > cur.player.maxCultivation) {
      nextCult = cur.player.maxCultivation;
      bottleneckHit = true;
    }

    sfx.chimeReward();
    const nextSave = syncDerivedHpMp({
      ...cur,
      player: {
        ...cur.player,
        ap: cur.player.ap - 1,
        cultivation: nextCult,
        hp: cur.player.maxHp,
        mp: cur.player.maxMp,
        mindset: clamp(cur.player.mindset + 12, 0, 100),
        dualCultivationQiFloat: nextFloat,
        lastDualPartnerId: charId,
      },
      characters: {
        ...cur.characters,
        [charId]: {
          ...rt,
          relation: clamp(rt.relation + 8, -100, 100),
          mood: 'shy',
          lastDualCultivationTurn: cur.meta.turnCount,
        },
      },
    });
    set({
      save: nextSave,
      activeDualCultivationCharId: charId,
    });
    const extraNote = bottleneckHit
      ? '（已至大境界瓶颈，需闭关渡劫方可破境）'
      : nextFloat > 0
        ? `（灵气虚浮 ${nextFloat} 层，收益衰减）`
        : '';
    get().pushToast(
      `与【${def.name}】共修「${theme?.title ?? '阴阳合鸣'}」！修为 +${rawGain} · 气血灵力回满 · 好感 +8${extraNote}`,
      'gold',
    );
    get().saveToSlot('autosave');
  },

  startTournamentRoundBattle: ({
    round,
    encounterId,
    atkBonusPct,
    enemyDefDown,
    betAmount,
    betOdds,
  }) => {
    const cur = get().save;
    if (!cur) return;
    const paidBet = Math.min(betAmount, cur.player.spiritStones);
    const nextSave: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        spiritStones: Math.max(0, cur.player.spiritStones - paidBet),
      },
    };
    set({
      save: nextSave,
      tournamentOpen: false,
      pendingTournamentBet: { round, betAmount: paidBet, betOdds },
    });
    get().startCombatEncounter(encounterId, undefined, { atkBonusPct, enemyDefDown });
  },

  winAuctionLot: (lot, paidStones) => {
    const cur = get().save;
    if (!cur) return;
    let nextInv = cur.inventory;
    let nextArt = cur.natalArtifact ?? createDefaultArtifact();
    const nextChars = { ...cur.characters };
    const cultGain = lot.cultivationBonus ?? 0;

    if (lot.rewardType === 'item' && lot.itemId) {
      nextInv = grantInventoryItem(nextInv, lot.itemId, 2).inventory;
    }
    if (lot.coreId && !nextArt.unlockedCores.includes(lot.coreId)) {
      nextArt = { ...nextArt, unlockedCores: [...nextArt.unlockedCores, lot.coreId] };
    }
    if (lot.relationCharId && lot.relationDelta && nextChars[lot.relationCharId]) {
      nextChars[lot.relationCharId] = {
        ...nextChars[lot.relationCharId],
        relation: clamp(nextChars[lot.relationCharId].relation + lot.relationDelta, -100, 100),
        mood: 'happy',
      };
    }

    set({
      save: {
        ...cur,
        player: {
          ...cur.player,
          spiritStones: Math.max(0, cur.player.spiritStones - paidStones),
          cultivation: cur.player.cultivation + cultGain,
          reputation: (cur.player.reputation ?? 0) + 5,
        },
        inventory: nextInv,
        natalArtifact: nextArt,
        characters: nextChars,
      },
    });
    get().pushToast(`拍下【${lot.name}】！声望 +5`, 'gold');
    get().saveToSlot('autosave');
  },

  resolveAuctionAmbush: (mode) => {
    const cur = get().save;
    if (!cur) return;
    let stonesGain = 0;
    let nextInv = cur.inventory;
    let repGain = 8;
    let msg = '';

    if (mode === 'fight') {
      stonesGain = 180;
      nextInv = grantInventoryItem(nextInv, 'huxin_pill', 2).inventory;
      msg = '正面击溃黑帆劫修！夺回 180 灵石 + 护心丹×2！';
    } else if (mode === 'rescue') {
      stonesGain = 150;
      msg = '谢扶光暗卫及时现身护驾！无伤获赔 150 灵石！';
    } else {
      stonesGain = 120;
      repGain = 12;
      msg = '一招祸水东引！黑帆劫修转头围堵萧沉，你趁机脱身并顺走 120 灵石！';
    }

    sfx.victory();
    set({
      save: {
        ...cur,
        player: {
          ...cur.player,
          spiritStones: cur.player.spiritStones + stonesGain,
          reputation: (cur.player.reputation ?? 0) + repGain,
        },
        inventory: nextInv,
      },
    });
    get().pushToast(msg, 'gold');
    get().saveToSlot('autosave');
  },

  triggerExploreEncounter: (regionId) => {
    const cur = get().save;
    if (!cur) return;
    if (cur.player.ap <= 0) {
      sfx.defeat();
      get().pushToast('本旬精力已用完！请先点击【结旬休整】恢复精力再云游寻奇。', 'rose');
      return;
    }
    const regionPool = regionId
      ? REGION_RANDOM_ENCOUNTERS.filter((e) => !e.regionHint || e.regionHint === regionId)
      : REGION_RANDOM_ENCOUNTERS;
    const pool = regionPool.length > 0 ? regionPool : REGION_RANDOM_ENCOUNTERS;
    const lastId = typeof cur.worldFlags.last_encounter_id === 'string' ? cur.worldFlags.last_encounter_id : '';
    const filtered = pool.length > 1 ? pool.filter((e) => e.id !== lastId) : pool;
    const picked = filtered[Math.floor(Math.random() * filtered.length)] ?? pool[0];
    if (!picked) return;

    sfx.pageTurn();
    set({
      save: {
        ...cur,
        player: { ...cur.player, ap: Math.max(0, cur.player.ap - 1) },
        worldFlags: { ...cur.worldFlags, last_encounter_id: picked.id },
      },
      activeRandomEncounter: picked,
    });
    get().saveToSlot('autosave');
  },

  resolveRandomEncounter: (choiceIndex) => {
    const cur = get().save;
    const enc = get().activeRandomEncounter;
    if (!cur || !enc) return;
    const ch = enc.choices[choiceIndex] ?? enc.choices[0];
    const nextChars = { ...cur.characters };

    if (ch.charId && ch.relationDelta && nextChars[ch.charId]) {
      nextChars[ch.charId] = {
        ...nextChars[ch.charId],
        relation: clamp(nextChars[ch.charId].relation + ch.relationDelta, -100, 100),
        mood: 'happy',
      };
    }

    let nextInv = cur.inventory;
    let addedItemLabel: string | null = null;
    if (ch.itemId) {
      const granted = grantInventoryItem(nextInv, ch.itemId, ch.itemCount ?? 1);
      nextInv = granted.inventory;
      addedItemLabel = granted.addedName;
    }

    sfx.chimeReward();
    const draft: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        spiritStones: Math.max(0, cur.player.spiritStones + (ch.stonesDelta ?? 0)),
        cultivation: cur.player.cultivation + (ch.cultDelta ?? 0),
        mindset: clamp(cur.player.mindset + (ch.mindsetDelta ?? 0), 0, 100),
      },
      inventory: nextInv,
      characters: nextChars,
      worldFlags: { ...cur.worldFlags, last_encounter_id: enc.id },
    };

    const { next } = checkAndSyncQuest(draft);
    set({ save: next, activeRandomEncounter: null });
    get().pushToast(
      addedItemLabel ? `${ch.resultText}（已收入纳戒：${addedItemLabel}）` : ch.resultText,
      addedItemLabel ? 'gold' : 'jade',
    );
    get().saveToSlot('autosave');
  },

  advanceStoryBeat: () => {
    const { storyBeatQueue, storyBeatIndex, storyBeatMode, save } = get();
    if (!save || storyBeatMode === 'none') return;
    sfx.click();

    if (storyBeatIndex < storyBeatQueue.length - 1) {
      const nextIdx = storyBeatIndex + 1;
      const nextBeat = storyBeatQueue[nextIdx];
      set({
        storyBeatIndex: nextIdx,
        save: {
          ...save,
          story: { ...save.story, activeCharacterId: nextBeat.speakerId },
        },
      });
      return;
    }

    if (storyBeatMode === 'reply') {
      const last = storyBeatQueue[storyBeatQueue.length - 1];
      set({
        storyBeatQueue: [],
        storyBeatIndex: 0,
        storyBeatMode: 'none',
        replayQuestIndex: null,
        stageDialogue: last
          ? {
              speakerId: last.speakerId,
              speakerName: last.speakerLabel || CHARACTER_DEFS[last.speakerId].name,
              mood: last.mood,
              content: last.text,
            }
          : null,
      });
      return;
    }

    if (storyBeatMode === 'turnin') {
      const q = save.quest ?? { currentIndex: 0, stage: 'intro' as const };
      const nextStep = MAIN_QUEST_STEPS[q.currentIndex];
      if (nextStep && q.stage === 'intro' && nextStep.introScene === get().activeSceneId) {
        set({
          storyBeatQueue: nextStep.introBeats,
          storyBeatIndex: 0,
          storyBeatMode: 'intro',
          replayQuestIndex: null,
          save: {
            ...save,
            story: { ...save.story, activeCharacterId: nextStep.introBeats[0].speakerId },
          },
        });
      } else {
        const last = storyBeatQueue[storyBeatQueue.length - 1];
        set({
          storyBeatQueue: [],
          storyBeatIndex: 0,
          storyBeatMode: 'none',
          replayQuestIndex: null,
          stageDialogue: last
            ? {
                speakerId: last.speakerId,
                speakerName: last.speakerLabel || CHARACTER_DEFS[last.speakerId].name,
                mood: last.mood,
                content: last.text,
              }
            : null,
        });
      }
    }
  },

  pickQuestIntroChoice: (choiceIndex) => {
    const cur = get().save;
    if (!cur) return;
    const replayIdx = get().replayQuestIndex;

    if (replayIdx !== null) {
      const step = MAIN_QUEST_STEPS[replayIdx];
      if (!step) return;
      const option = step.introChoices[choiceIndex] ?? step.introChoices[0];
      sfx.chimeReward();
      set({
        storyBeatQueue: option.replyBeats,
        storyBeatIndex: 0,
        storyBeatMode: 'reply',
        stageDialogue: null,
        save: {
          ...cur,
          story: {
            ...cur.story,
            activeCharacterId: option.replyBeats[0].speakerId,
          },
        },
      });
      get().pushToast(`重温分支剧情：${step.title}`, 'jade');
      return;
    }

    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const step = MAIN_QUEST_STEPS[q.currentIndex];
    if (!step || q.stage !== 'intro') return;

    const option = step.introChoices[choiceIndex] ?? step.introChoices[0];
    sfx.chimeReward();

    const firstReply = option.replyBeats[0];
    const speakerId = firstReply.speakerId;
    const nextChars = { ...cur.characters };
    const bonus = option.relationBonus ?? 5;
    if (nextChars[speakerId]) {
      nextChars[speakerId] = {
        ...nextChars[speakerId],
        relation: clamp(nextChars[speakerId].relation + bonus, -100, 100),
        mood: firstReply.mood,
      };
    }

    const nextAlignment = { ...cur.player.alignment };
    if (option.alignmentKey) {
      nextAlignment[option.alignmentKey] += 5;
    }

    const logEntry = {
      id: `qintro_${Date.now()}`,
      turn: cur.meta.turnCount + 1,
      chapter: step.act,
      location: MAP_SCENE_BY_ID[step.introScene].locationLabel,
      speakerId,
      speakerName: `${step.title} · ${CHARACTER_DEFS[speakerId].name}`,
      mood: firstReply.mood,
      playerAction: option.label,
      content: option.replyBeats.map((b) => b.text).join('\n'),
      deltaSummary: [`${CHARACTER_DEFS[speakerId].name} +${bonus}`],
      timestamp: Date.now(),
    };

    const prevBranches = q.unlockedBranches?.[q.currentIndex] ?? [];
    const nextBranches = prevBranches.includes(choiceIndex)
      ? prevBranches
      : [...prevBranches, choiceIndex];

    if (option.endingId && ENDING_CATALOG[option.endingId]) {
      sfx.defeat();
      const updatedEndings = addUnlockedEnding(q.unlockedEndings, option.endingId);
      const ngMeta = loadNgPlusMeta();
      if (!ngMeta.unlockedEndingIds.includes(option.endingId)) {
        saveNgPlusMeta({
          ...ngMeta,
          unlockedEndingIds: [...ngMeta.unlockedEndingIds, option.endingId],
        });
      }
      const beSave: XiuxianSaveState = {
        ...cur,
        meta: { ...cur.meta, turnCount: cur.meta.turnCount + 1, updatedAt: Date.now() },
        quest: {
          ...q,
          highestIndex: Math.max(q.highestIndex ?? 0, q.currentIndex),
          pickedChoices: { ...(q.pickedChoices ?? {}), [q.currentIndex]: choiceIndex },
          unlockedBranches: { ...(q.unlockedBranches ?? {}), [q.currentIndex]: nextBranches },
          unlockedEndings: updatedEndings,
        },
        story: {
          ...cur.story,
          chapter: step.act,
          activeCharacterId: speakerId,
          logs: [...cur.story.logs, logEntry],
        },
      };
      set({
        save: beSave,
        activeEndingId: option.endingId,
        storyBeatQueue: option.replyBeats,
        storyBeatIndex: 0,
        storyBeatMode: 'reply',
        replayQuestIndex: null,
        stageDialogue: null,
      });
      get().saveToSlot('autosave');
      return;
    }

    let draft: XiuxianSaveState = {
      ...cur,
      meta: { ...cur.meta, turnCount: cur.meta.turnCount + 1, updatedAt: Date.now() },
      player: {
        ...cur.player,
        alignment: nextAlignment,
        reputation: (cur.player.reputation ?? 0) + 3,
      },
      characters: nextChars,
      quest: {
        ...q,
        currentIndex: q.currentIndex,
        stage: 'active',
        highestIndex: Math.max(q.highestIndex ?? 0, q.currentIndex),
        pickedChoices: { ...(q.pickedChoices ?? {}), [q.currentIndex]: choiceIndex },
        unlockedBranches: { ...(q.unlockedBranches ?? {}), [q.currentIndex]: nextBranches },
      },
      story: {
        ...cur.story,
        chapter: step.act,
        activeCharacterId: speakerId,
        logs: [...cur.story.logs, logEntry],
      },
    };

    const synced = checkAndSyncQuest(draft);
    draft = synced.next;

    set({
      save: draft,
      storyBeatQueue: option.replyBeats,
      storyBeatIndex: 0,
      storyBeatMode: 'reply',
      replayQuestIndex: null,
      stageDialogue: null,
    });

    get().pushToast(`${CHARACTER_DEFS[speakerId].name}好感 +${bonus}`, 'jade');
    get().saveToSlot('autosave');
  },

  turnInCurrentQuest: () => {
    const cur = get().save;
    if (!cur) return;
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const step = MAIN_QUEST_STEPS[q.currentIndex];
    if (!step || q.stage !== 'turnin') return;

    if (get().activeSceneId !== step.turnInScene) {
      const targetScene = MAP_SCENE_BY_ID[step.turnInScene];
      const targetRegion = WORLD_REGION_BY_ID[targetScene.regionId];
      get().openWorldMap(null);
      get().pushToast(
        `请经由世界舆图前往【${targetRegion.name} · ${targetScene.name}】交付任务！`,
        'gold',
      );
      return;
    }

    sfx.victory();

    const rew = step.rewards;
    const nextPlayer = {
      ...cur.player,
      cultivation: cur.player.cultivation + rew.cultivation,
      spiritStones: cur.player.spiritStones + rew.spiritStones,
      mindset: clamp(cur.player.mindset + 5, 0, 100),
      reputation: (cur.player.reputation ?? 0) + 10,
    };

    let nextInv = cur.inventory;
    const deltaSummary = [`修为 +${rew.cultivation}`, `灵石 +${rew.spiritStones}`];
    if (rew.itemId) {
      const granted = grantInventoryItem(nextInv, rew.itemId, 1);
      nextInv = granted.inventory;
      if (granted.addedName) deltaSummary.push(`获赠 ${granted.addedName}`);
    }

    const nextChars = { ...cur.characters };
    if (rew.relationBonus) {
      for (const [cid, delta] of Object.entries(rew.relationBonus)) {
        const key = cid as CharacterId;
        if (nextChars[key] && delta) {
          nextChars[key] = {
            ...nextChars[key],
            relation: clamp(nextChars[key].relation + delta, -100, 100),
            mood: 'happy',
          };
          deltaSummary.push(`${CHARACTER_DEFS[key].name} +${delta}`);
        }
      }
    }

    const nextFlags = { ...cur.worldFlags };
    if (rew.flag) nextFlags[rew.flag] = true;

    const nextIndex = q.currentIndex + 1;
    const isAllCleared = nextIndex >= MAIN_QUEST_STEPS.length;
    const nextStep = MAIN_QUEST_STEPS[nextIndex];
    const firstTurnInBeat = step.turnInBeats[0];

    let finalEndingId: string | undefined = cur.story.endingId;
    if (isAllCleared) {
      const topDao = [...ROMANCE_IDS]
        .filter((id) => nextChars[id]?.daoCompanion)
        .sort((a, b) => (nextChars[b]?.relation ?? 0) - (nextChars[a]?.relation ?? 0))[0];
      if (topDao && ENDING_CATALOG[`he_${topDao}`]) {
        finalEndingId = `he_${topDao}`;
      } else if ((nextChars.yun_qingluo?.relation ?? 0) >= 60 && nextPlayer.alignment.righteous >= 15) {
        finalEndingId = 'he_capital_master';
      } else if ((nextChars.murong_fei?.relation ?? 0) >= 60 && nextPlayer.alignment.cunning >= 15) {
        finalEndingId = 'he_feiyue_lord';
      } else if (nextPlayer.spiritStones >= 900) {
        finalEndingId = 'he_tycoon';
      } else {
        finalEndingId = 'transmigrator_legend';
      }

      if (finalEndingId) {
        const ngMeta = loadNgPlusMeta();
        const nextUnlocked = ngMeta.unlockedEndingIds.includes(finalEndingId)
          ? ngMeta.unlockedEndingIds
          : [...ngMeta.unlockedEndingIds, finalEndingId];
        saveNgPlusMeta({
          ...ngMeta,
          reincarnationCount: ngMeta.reincarnationCount + 1,
          unlockedEndingIds: nextUnlocked,
        });
      }
    }

    const logEntry = {
      id: `qturnin_${Date.now()}`,
      turn: cur.meta.turnCount + 1,
      chapter: nextStep ? nextStep.act : 4,
      location: MAP_SCENE_BY_ID[step.turnInScene].locationLabel,
      speakerId: firstTurnInBeat.speakerId,
      speakerName: `主线完成 · ${CHARACTER_DEFS[firstTurnInBeat.speakerId].name}`,
      mood: firstTurnInBeat.mood,
      content: step.turnInBeats.map((b) => b.text).join('\n'),
      deltaSummary,
      timestamp: Date.now(),
    };

    const nextSave: XiuxianSaveState = {
      ...cur,
      meta: { ...cur.meta, turnCount: cur.meta.turnCount + 1, updatedAt: Date.now() },
      player: nextPlayer,
      characters: nextChars,
      inventory: nextInv,
      worldFlags: nextFlags,
      factLedger: appendFactLedger(cur.factLedger, `完成了主线「${step.title}」`),
      quest: {
        ...q,
        currentIndex: nextIndex,
        stage: isAllCleared ? 'completed' : 'intro',
        highestIndex: Math.max(q.highestIndex ?? 0, nextIndex),
        pickedChoices: q.pickedChoices ?? {},
        unlockedEndings:
          isAllCleared && finalEndingId
            ? addUnlockedEnding(q.unlockedEndings, finalEndingId)
            : q.unlockedEndings,
      },
      story: {
        ...cur.story,
        chapter: nextStep ? nextStep.act : 4,
        location: MAP_SCENE_BY_ID[step.turnInScene].locationLabel,
        activeCharacterId: firstTurnInBeat.speakerId,
        logs: [...cur.story.logs, logEntry],
        endingId: finalEndingId,
      },
    };

    set({
      save: nextSave,
      activeSceneId: step.turnInScene,
      storyBeatQueue: step.turnInBeats,
      storyBeatIndex: 0,
      storyBeatMode: 'turnin',
      replayQuestIndex: null,
      stageDialogue: null,
      activeEndingId: isAllCleared && finalEndingId ? finalEndingId : get().activeEndingId,
    });

    get().pushToast(
      isAllCleared
        ? '恭喜通关《问道红尘》全部主线！你已笑傲九霄！'
        : `主线达成！修为 +${rew.cultivation} · 灵石 +${rew.spiritStones}`,
      'gold',
    );
    if (q.currentIndex === 2) get().triggerCheatAwakening('cheat_astrolabe_blood');
    if (q.currentIndex === 4) get().triggerCheatAwakening('cheat_ancient_cauldron');
    if (q.currentIndex === 6) get().triggerCheatAwakening('cheat_cold_pool');
    if (q.currentIndex === 8) get().triggerCheatAwakening('cheat_sword_tomb_body');
    get().saveToSlot('autosave');
  },

  replayFromQuestNode: (questIndex, mode) => {
    const cur = get().save;
    if (!cur) return;
    const step = MAIN_QUEST_STEPS[questIndex];
    if (!step) return;
    const scene = MAP_SCENE_BY_ID[step.introScene];
    if (!scene) return;
    sfx.pageTurn();

    const firstBeat = step.introBeats[0];

    if (mode === 'rewatch') {
      set({
        activeSceneId: step.introScene,
        selectedChatChar: firstBeat.speakerId,
        storyBeatQueue: step.introBeats,
        storyBeatIndex: 0,
        storyBeatMode: 'intro',
        replayQuestIndex: questIndex,
        stageDialogue: null,
        save: {
          ...cur,
          story: {
            ...cur.story,
            location: scene.locationLabel,
            activeCharacterId: firstBeat.speakerId,
          },
        },
      });
      get().pushToast(`正在重温第 ${questIndex + 1} 幕：${step.title}`, 'jade');
      return;
    }

    const nextFlags = { ...cur.worldFlags };
    for (let i = questIndex; i < MAIN_QUEST_STEPS.length; i += 1) {
      for (const flag of QUEST_CLEAR_FLAGS_BY_STEP[i] ?? []) {
        delete nextFlags[flag];
      }
    }

    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const highestIndex = Math.max(q.highestIndex ?? 0, q.currentIndex, questIndex);

    const nextSave: XiuxianSaveState = {
      ...cur,
      worldFlags: nextFlags,
      quest: {
        ...q,
        currentIndex: questIndex,
        stage: 'intro',
        highestIndex,
        pickedChoices: q.pickedChoices ?? {},
      },
      story: {
        ...cur.story,
        chapter: step.act,
        location: scene.locationLabel,
        activeCharacterId: firstBeat.speakerId,
        endingId: undefined,
      },
    };

    set({
      save: nextSave,
      activeSceneId: step.introScene,
      selectedChatChar: firstBeat.speakerId,
      storyBeatQueue: step.introBeats,
      storyBeatIndex: 0,
      storyBeatMode: 'intro',
      replayQuestIndex: null,
      stageDialogue: null,
    });
    get().pushToast(`已回溯至第 ${questIndex + 1} 幕【${step.title}】，重新抉择吧！`, 'gold');
    get().saveToSlot('autosave');
  },

  performSceneAction: (actionId, charId) => {
    const cur = get().save;
    if (!cur) return;

    const sceneId = get().activeSceneId ?? 'taisu_terrace';
    const scene = MAP_SCENE_BY_ID[sceneId];
    const speakerId: CharacterId = charId ?? cur.story.activeCharacterId ?? scene.defaultSpeaker;
    const needsAp = actionId !== 'banquet_oath';

    if (needsAp && cur.player.ap <= 0) {
      sfx.defeat();
      get().pushToast('本旬精力已用完！点击【结旬休整】调息回满精力与气血。', 'rose');
      return;
    }

    const perks = cur.player.destinyPerks ?? [];
    const newsIds = cur.activeNewsIds ?? [];
    const derived = computePlayerCombatStats(cur);
    const originBonus = cur.player.origin === 'clan_branch' ? 1.15 : 1.0;
    const workKingBonus = perks.includes('perk_diligent_dao') ? 1.25 : 1.0;

    let cultGain = 0;
    let stoneGain = 0;
    let mindsetGain = 0;
    let relGain = 0;
    let mood: MoodType = 'happy';
    let grantedItemId: string | undefined;
    let content = '';
    let playerLine = '';
    let clearQiFloat = false;
    const nextFlags = { ...cur.worldFlags };
    const nextChars = { ...cur.characters };
    let customOathQueue: DialogueBeat[] | null = null;

    if (actionId === 'meditate') {
      const suBoost = newsIds.includes('news_su_overclock') ? 1.35 : 1.0;
      cultGain = Math.round(45 * derived.cultSpeedMult * originBonus * workKingBonus * suBoost);
      mindsetGain = 8;
      clearQiFloat = true;
      mood = 'neutral';
      playerLine = '盘膝闭关，引星辉入脉运转周天';
      content = `你在【${scene.name}】静心闭关吐纳，星灵之气顺着奇经八脉奔涌流转，不仅修为大进，气血与灵力也恢复充盈！`;
    } else if (actionId === 'gather_herb') {
      cultGain = Math.round(24 * derived.cultSpeedMult);
      stoneGain = 26 + (newsIds.includes('news_herb_bloom') ? 20 : 0);
      grantedItemId = Math.random() > 0.35 ? 'star_herb' : 'frost_lotus';
      nextFlags.q1_herb_gathered = true;
      mood = 'happy';
      playerLine = '提着竹药篓在百草悬圃采撷星露灵草';
      content = `你细心采下一把晨露未干的星露草，连根带叶收入纳戒，药香沁人心脾。`;
    } else if (actionId === 'refine_pill') {
      cultGain = Math.round(30 * derived.cultSpeedMult * originBonus);
      grantedItemId = 'ningqi_pill';
      relGain = 5;
      nextFlags.q2_pill_refined = true;
      mood = 'surprised';
      playerLine = '以文武三段炉火凝丹成丸';
      content = `随着一声清脆炉鸣，丹香四溢！一炉圆润饱满的【星露凝气丹】破炉而出，姜知微欣喜赞叹你丹道天赋过人。`;
    } else if (actionId === 'investigate_market') {
      cultGain = Math.round(28 * derived.cultSpeedMult);
      stoneGain = 48;
      relGain = 6;
      nextFlags.q8_intel_found = true;
      mood = 'happy';
      playerLine = '乔装豪客步入云崖夜市暗巷探听风声';
      content = `你沉稳周旋于暗市茶肆之间，不仅套出黑帆劫修与内鬼勾结的实锤，还顺势赢回一袋灵石！`;
    } else if (actionId === 'sword_practice') {
      const peiBoost = newsIds.includes('news_pei_forge_bonus') ? 15 : 0;
      cultGain = Math.round(46 * derived.cultSpeedMult * originBonus * workKingBonus) + peiBoost;
      mindsetGain = 5;
      relGain = 5;
      if (newsIds.includes('news_pei_forge_bonus') && nextChars.pei_shuying) {
        nextChars.pei_shuying = {
          ...nextChars.pei_shuying,
          relation: clamp(nextChars.pei_shuying.relation + 6, -100, 100),
        };
      }
      mood = 'happy';
      playerLine = '在飞雪剑台演练剑诀，向同门请教剑意';
      content = `雪落剑鸣，剑势如虹！你在寒风中反复演练剑招，对体内灵力运转领悟愈深。`;
    } else if (actionId === 'date_chat') {
      const rt = nextChars[speakerId];
      if (rt && (rt.coldShoulderUntilTurn ?? 0) > cur.meta.turnCount) {
        sfx.defeat();
        get().pushToast(`【${CHARACTER_DEFS[speakerId].name}】正在冷落闭门，暂不见客！`, 'rose');
        return;
      }
      const scripts = FACE_TO_FACE_SCRIPTS[speakerId] ??
        FACE_TO_FACE_SCRIPTS.shen_yanqiu ?? [
          {
            prompt: '与同门对坐论道，交流修行心得',
            reply: '“修行一途如逆水行舟，今日与你对谈，倒也颇有启发。”',
            mood: 'happy' as MoodType,
          },
        ];
      const pick = scripts[cur.meta.turnCount % scripts.length];
      playerLine = pick.prompt;
      content = pick.reply;
      mood = pick.mood;
      relGain = 10;
      if (speakerId === 'lu_hanzhou' && newsIds.includes('news_lu_tanghulu')) {
        relGain *= 2;
      }
      if (speakerId === 'murong_fei' && newsIds.includes('news_murong_candy')) {
        relGain += 5;
      }
      if (sceneId === 'feiyue_main_hall' || speakerId === 'shang_zhuohua' || speakerId === 'murong_fei') {
        nextFlags.q10_feiyue_talked = true;
      }
      mindsetGain = 5;
      cultGain = 15;
    } else if (actionId === 'banquet_oath') {
      const qIdx = cur.quest?.currentIndex ?? 0;
      if (qIdx <= 8) {
        nextFlags.q9_banquet_done = true;
        cultGain = 70;
        stoneGain = 85;
        relGain = 8;
        mood = 'shy';
        playerLine = '出席太素星台盛装夜宴，共议星潮大局';
        content = `万盏星灯齐亮！沈砚秋与云清洛盛装出席，你一番肺腑之言振奋四宗士气，稳稳压制住了蠢蠢欲动的星潮异象！`;
      } else {
        const topHeroine = [...ROMANCE_IDS].sort(
          (a, b) => (nextChars[b]?.relation ?? 0) - (nextChars[a]?.relation ?? 0),
        )[0];
        nextChars[topHeroine] = {
          ...nextChars[topHeroine],
          relation: Math.max(80, clamp((nextChars[topHeroine]?.relation ?? 0) + 15, -100, 100)),
          daoCompanion: true,
          mood: 'shy',
        };
        nextFlags.q11_oath_done = true;
        cultGain = 85;
        mood = 'shy';
        playerLine = `在漫天飞雪与星辉下，向${CHARACTER_DEFS[topHeroine].name}许下山海誓约`;
        content = `双星交辉，山海为证！${CHARACTER_DEFS[topHeroine].name}正式与你结为【道侣】，与你并肩迎战终极太古星渊苍龙！`;
        const customBeats = MAIN_QUEST_STEPS[10]?.customOathBeatsByChar?.[topHeroine];
        if (customBeats && customBeats.length > 0) {
          customOathQueue = customBeats;
        }
      }
    }

    sfx.chimeReward();

    let nextInv = cur.inventory;
    const deltaSummary: string[] = [];
    if (cultGain > 0) deltaSummary.push(`修为 +${cultGain}`);
    if (stoneGain > 0) deltaSummary.push(`灵石 +${stoneGain}`);
    if (mindsetGain > 0) deltaSummary.push(`心境 +${mindsetGain}`);

    if (grantedItemId) {
      const granted = grantInventoryItem(nextInv, grantedItemId, 1);
      nextInv = granted.inventory;
      if (granted.addedName) deltaSummary.push(`获得 ${granted.addedName}`);
    }

    if (relGain !== 0 && nextChars[speakerId]) {
      nextChars[speakerId] = {
        ...nextChars[speakerId],
        relation: clamp(nextChars[speakerId].relation + relGain, -100, 100),
        mood,
      };
      deltaSummary.push(`${CHARACTER_DEFS[speakerId].name} +${relGain}`);
    }

    const draft: XiuxianSaveState = {
      ...cur,
      meta: { ...cur.meta, turnCount: cur.meta.turnCount + 1, updatedAt: Date.now() },
      player: {
        ...cur.player,
        ap: needsAp ? Math.max(0, cur.player.ap - 1) : cur.player.ap,
        cultivation: cur.player.cultivation + cultGain,
        spiritStones: cur.player.spiritStones + stoneGain,
        mindset: clamp(cur.player.mindset + mindsetGain, 0, 100),
        hp: clearQiFloat ? cur.player.maxHp : cur.player.hp,
        mp: clearQiFloat ? cur.player.maxMp : cur.player.mp,
        dualCultivationQiFloat: clearQiFloat ? 0 : cur.player.dualCultivationQiFloat,
      },
      characters: nextChars,
      inventory: nextInv,
      worldFlags: nextFlags,
      story: {
        ...cur.story,
        activeCharacterId: customOathQueue ? customOathQueue[0].speakerId : speakerId,
        logs: [
          ...cur.story.logs,
          {
            id: `act_${Date.now()}`,
            turn: cur.meta.turnCount + 1,
            chapter: cur.story.chapter,
            location: scene.locationLabel,
            speakerId,
            speakerName: `${scene.name} · ${CHARACTER_DEFS[speakerId].name}`,
            mood,
            playerAction: playerLine,
            content,
            deltaSummary,
            timestamp: Date.now(),
          },
        ],
      },
    };

    const { next, justCompletedObjective } = checkAndSyncQuest(draft);
    const triggeredOathCutscene = actionId === 'banquet_oath' && (cur.quest?.currentIndex ?? 0) > 8;
    const shuraPair = actionId === 'date_chat' ? checkShuraTrigger(next) : null;

    set({
      save: next,
      storyBeatQueue: customOathQueue ?? [],
      storyBeatIndex: 0,
      storyBeatMode: customOathQueue ? 'reply' : 'none',
      activeCutsceneId: triggeredOathCutscene ? 'dao_oath_snow' : get().activeCutsceneId,
      activeShuraPair: shuraPair ?? get().activeShuraPair,
      stageDialogue: customOathQueue
        ? null
        : {
            speakerId,
            speakerName: CHARACTER_DEFS[speakerId].name,
            mood,
            playerLine,
            content,
            deltaSummary,
          },
    });

    if (justCompletedObjective) {
      get().pushToast(`✦ 主线目标已达成！点击下方绿色按钮立刻推进下一幕剧情！`, 'gold');
    } else if (deltaSummary.length > 0) {
      get().pushToast(deltaSummary.join(' · '), 'jade');
    }
    get().saveToSlot('autosave');
  },

  buyShopItem: (itemId) => {
    const cur = get().save;
    if (!cur) return;
    const item = ITEM_CATALOG[itemId];
    if (!item || item.price <= 0) return;

    if (item.unlockRecipeId) {
      const unlocked = cur.player.unlockedRecipeIds ?? [];
      if (unlocked.includes(item.unlockRecipeId)) {
        get().pushToast('你已习得此丹方，无需重复购买！', 'gold');
        return;
      }
    }

    const perks = cur.player.destinyPerks ?? [];
    const newsIds = cur.activeNewsIds ?? [];
    let discount = cur.player.origin === 'humble_rogue' ? 0.8 : 1.0;
    if (perks.includes('perk_merchant_favor')) discount = Math.min(discount, 0.75);
    if (newsIds.includes('news_market_sale')) discount *= 0.85;

    const finalPrice = Math.max(10, Math.round(item.price * discount));
    if (cur.player.spiritStones < finalPrice) {
      sfx.defeat();
      get().pushToast(`灵石不足！需要 ${finalPrice} 灵石。`, 'rose');
      return;
    }

    sfx.chimeReward();
    let nextInv = cur.inventory;
    let nextUnlockedRecipes = cur.player.unlockedRecipeIds ?? [];
    if (item.unlockRecipeId) {
      nextUnlockedRecipes = [...nextUnlockedRecipes, item.unlockRecipeId];
    } else {
      nextInv = grantInventoryItem(cur.inventory, itemId, 1).inventory;
    }

    const draft: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        spiritStones: cur.player.spiritStones - finalPrice,
        unlockedRecipeIds: nextUnlockedRecipes,
      },
      inventory: nextInv,
      worldFlags: {
        ...cur.worldFlags,
        q3_bought_item: true,
      },
    };

    const { next, justCompletedObjective } = checkAndSyncQuest(draft);
    set({ save: next });

    const learnedRecipe = item.unlockRecipeId ? PILL_RECIPE_BY_ID[item.unlockRecipeId] : undefined;
    if (justCompletedObjective) {
      get().pushToast(
        learnedRecipe
          ? `习得新丹方【${learnedRecipe.name}】！关闭坊市后点击绿色按钮推进剧情！`
          : `已购入【${item.name}】！关闭坊市后点击绿色按钮推进剧情！`,
        'gold',
      );
    } else if (learnedRecipe) {
      get().pushToast(`花费 ${finalPrice} 灵石购得古卷，习得新丹方【${learnedRecipe.name}】！`, 'gold');
    } else {
      get().pushToast(
        discount < 1
          ? `贵客折扣生效（${Math.round(discount * 100)}%）！花费 ${finalPrice} 灵石购入【${item.name}】`
          : `花费 ${finalPrice} 灵石购入【${item.name}】`,
        'jade',
      );
    }
    get().saveToSlot('autosave');
  },

  giftItemDirect: (charId, itemId) => {
    const cur = get().save;
    if (!cur) return;
    const def = CHARACTER_DEFS[charId];
    if (!def) return;
    if (!get().canInteractFaceToFace(charId)) {
      sfx.defeat();
      get().pushToast(`【${def.name}】不在当前地点，请前往【${MAP_SCENE_BY_ID[def.homeScene]?.name ?? '其居所'}】当面赠礼！`, 'rose');
      return;
    }
    const rt = cur.characters[charId];
    if ((rt?.coldShoulderUntilTurn ?? 0) > cur.meta.turnCount) {
      sfx.defeat();
      get().pushToast(`【${def.name}】此刻闭门不见（还需 ${rt.coldShoulderUntilTurn! - cur.meta.turnCount} 旬），拒收赠礼！`, 'rose');
      return;
    }
    const slot = cur.inventory.find((i) => i.itemId === itemId && i.count > 0);
    const item = ITEM_CATALOG[itemId];
    if (!slot || !item) return;

    const perks = cur.player.destinyPerks ?? [];
    const newsIds = cur.activeNewsIds ?? [];
    const isFav = def.favoriteItems.includes(itemId);
    let delta = isFav ? 18 : 10;
    if (perks.includes('perk_tanghulu')) delta = Math.round(delta * 1.3);
    if (charId === 'lu_hanzhou' && newsIds.includes('news_lu_tanghulu')) delta *= 2;
    const mood: MoodType = isFav ? 'shy' : 'happy';

    const nextInv = cur.inventory
      .map((i) => (i.itemId === itemId ? { ...i, count: i.count - 1 } : i))
      .filter((i) => i.count > 0);

    const nextChars = {
      ...cur.characters,
      [charId]: {
        ...cur.characters[charId],
        relation: clamp(cur.characters[charId].relation + delta, -100, 100),
        mood,
      },
    };

    sfx.chimeReward();
    const reply = isFav
      ? `“这件【${item.name}】正合我心意！……你平日看着疏朗，心思倒细得很。”`
      : `“送我的【${item.name}】？那我便收下了，多谢。”`;

    const draft: XiuxianSaveState = {
      ...cur,
      inventory: nextInv,
      characters: nextChars,
    };

    const { next, justCompletedObjective } = checkAndSyncQuest(draft);
    set({
      save: next,
      stageDialogue: {
        speakerId: charId,
        speakerName: def.name,
        mood,
        playerLine: `当面向 ${def.name} 赠送了【${item.name}】`,
        content: reply,
        deltaSummary: [`${def.name}好感 +${delta}${isFav ? '（最爱！）' : ''}`],
      },
    });

    if (justCompletedObjective) {
      get().pushToast(`好感达标！点击绿色按钮推进下一幕剧情！`, 'gold');
    } else {
      get().pushToast(`${def.name}收下【${item.name}】，好感 +${delta}！`, 'jade');
    }
    get().saveToSlot('autosave');
  },

  // 结旬休整：无时间上限，仅推进自然时令、恢复 AP/HP/MP、结算洞府与俸禄、衰减双修虚浮
  endTenDayCycle: () => {
    const cur = get().save;
    if (!cur) return;
    sfx.breakthrough();

    const nextTimePlayer = advanceGameTime(cur.player);
    const derived = computePlayerCombatStats(cur);
    const passiveCult = Math.round(22 * derived.cultSpeedMult);

    const facilities = cur.caveFacilities ?? createDefaultCave();
    const arrayCult = facilities.spiritArray * 25;
    const herbCult = facilities.herbGreenhouse * 18;
    const herbStones = facilities.herbGreenhouse * 15;
    const teaStones = facilities.teaShop * 35;

    const rankDef = SECT_RANKS[cur.player.sectRank ?? 0] ?? SECT_RANKS[0];
    const perks = cur.player.destinyPerks ?? [];
    const calmStones = perks.includes('perk_calm_mind') ? 25 : 0;
    const calmMindset = perks.includes('perk_calm_mind') ? 10 : 0;

    let petStones = 0;
    let petDiaryText = '';
    if (cur.activePetId) {
      const petDef = PET_BY_ID[cur.activePetId as PetId];
      if (petDef) {
        petStones = petDef.combatBonus.stonesPerCycle ?? 0;
        const diaries = petDef.travelDiaries;
        if (diaries.length > 0) {
          petDiaryText = `🐾 ${diaries[cur.meta.turnCount % diaries.length]}`;
        }
      }
    }

    let nextInv = cur.inventory;
    if (facilities.herbGreenhouse >= 3) {
      nextInv = grantInventoryItem(nextInv, 'ningqi_pill', 1).inventory;
    }

    const nextChars = { ...cur.characters };
    if (facilities.teaShop > 0) {
      for (const rid of ROMANCE_IDS) {
        if (nextChars[rid]) {
          nextChars[rid] = {
            ...nextChars[rid],
            relation: clamp(nextChars[rid].relation + facilities.teaShop, -100, 100),
          };
        }
      }
    }

    const totalCult = passiveCult + arrayCult + herbCult;
    const totalStones = rankDef.stipendStones + herbStones + teaStones + calmStones + petStones;

    const draft = syncDerivedHpMp({
      ...cur,
      meta: { ...cur.meta, turnCount: cur.meta.turnCount + 1, updatedAt: Date.now() },
      player: {
        ...nextTimePlayer,
        ap: cur.player.maxAp,
        hp: derived.maxHp,
        mp: derived.maxMp,
        cultivation: nextTimePlayer.cultivation + totalCult,
        spiritStones: nextTimePlayer.spiritStones + totalStones,
        mindset: clamp(nextTimePlayer.mindset + 8 + calmMindset, 0, 100),
        dualCultivationQiFloat: Math.max(0, (cur.player.dualCultivationQiFloat ?? 0) - 1),
      },
      characters: nextChars,
      inventory: nextInv,
      activeNewsIds: pickTwoNewsIds(),
    });

    const { next } = checkAndSyncQuest(draft);
    const shuraPair = checkShuraTrigger(next);
    set({
      save: next,
      activeLetter: null,
      activeShuraPair: shuraPair ?? get().activeShuraPair,
    });
    get().pushToast(
      petDiaryText ||
        `结旬休整完毕！气血灵力全满 · 修为 +${totalCult} · 俸禄与洞府收益 +${totalStones} 灵石`,
      'jade',
    );
    get().saveToSlot('autosave');
  },

  dismissEnding: () => set({ activeEndingId: null }),
  dismissCutscene: () => set({ activeCutsceneId: null }),
  playCutscene: (id) => set({ activeCutsceneId: id }),

  unlockEnding: (endingId, showOverlay = true) => {
    const cur = get().save;
    if (!cur || !ENDING_CATALOG[endingId]) return;
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const ngMeta = loadNgPlusMeta();
    if (!ngMeta.unlockedEndingIds.includes(endingId)) {
      saveNgPlusMeta({
        ...ngMeta,
        unlockedEndingIds: [...ngMeta.unlockedEndingIds, endingId],
      });
    }
    const nextSave: XiuxianSaveState = {
      ...cur,
      quest: {
        ...q,
        unlockedEndings: addUnlockedEnding(q.unlockedEndings, endingId),
      },
    };
    set({
      save: nextSave,
      activeEndingId: showOverlay ? endingId : get().activeEndingId,
    });
    get().saveToSlot('autosave');
  },

  resolveShuraEvent: (choice) => {
    const cur = get().save;
    const pair = get().activeShuraPair;
    if (!cur || !pair) return;
    const [leftId, rightId] = pair;
    const nextChars = { ...cur.characters };
    const nextFlags = { ...cur.worldFlags, shura_triggered: true };
    const hasShield = cur.player.destinyPerks?.includes('perk_harem_shield');

    if (choice === 'both') {
      if (hasShield) {
        sfx.chimeReward();
        nextChars[leftId] = {
          ...nextChars[leftId],
          relation: clamp((nextChars[leftId]?.relation ?? 0) + 6, -100, 100),
          mood: 'happy',
        };
        nextChars[rightId] = {
          ...nextChars[rightId],
          relation: clamp((nextChars[rightId]?.relation ?? 0) + 6, -100, 100),
          mood: 'happy',
        };
        set({
          save: { ...cur, characters: nextChars, worldFlags: nextFlags },
          activeShuraPair: null,
        });
        get().pushToast('八面玲珑心生效！两位红颜尽释前嫌，好感各 +6！', 'gold');
        get().saveToSlot('autosave');
        return;
      }

      sfx.defeat();
      const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
      const ngMeta = loadNgPlusMeta();
      if (!ngMeta.unlockedEndingIds.includes('be_shura_collapse')) {
        saveNgPlusMeta({
          ...ngMeta,
          unlockedEndingIds: [...ngMeta.unlockedEndingIds, 'be_shura_collapse'],
        });
      }
      const nextSave: XiuxianSaveState = {
        ...cur,
        worldFlags: nextFlags,
        quest: {
          ...q,
          unlockedEndings: addUnlockedEnding(q.unlockedEndings, 'be_shura_collapse'),
        },
      };
      set({
        save: nextSave,
        activeShuraPair: null,
        activeEndingId: 'be_shura_collapse',
      });
      get().saveToSlot('autosave');
      return;
    }

    const winnerId = choice === 'left' ? leftId : rightId;
    const loserId = choice === 'left' ? rightId : leftId;
    nextChars[winnerId] = {
      ...nextChars[winnerId],
      relation: clamp((nextChars[winnerId]?.relation ?? 0) + 16, -100, 100),
      mood: 'shy',
    };
    nextChars[loserId] = {
      ...nextChars[loserId],
      relation: clamp((nextChars[loserId]?.relation ?? 0) + (hasShield ? 3 : -6), -100, 100),
      mood: hasShield ? 'happy' : 'angry',
    };

    sfx.chimeReward();
    const nextSave: XiuxianSaveState = {
      ...cur,
      characters: nextChars,
      worldFlags: nextFlags,
    };
    set({ save: nextSave, activeShuraPair: null });
    get().pushToast(
      hasShield
        ? `${CHARACTER_DEFS[winnerId].name} +16 · 八面玲珑心护体，${CHARACTER_DEFS[loserId].name} +3`
        : `${CHARACTER_DEFS[winnerId].name}好感 +16 · ${CHARACTER_DEFS[loserId].name}略有醋意 (-6)`,
      'gold',
    );
    get().saveToSlot('autosave');
  },

  resolveAlchemyMiniGame: (res) => {
    const cur = get().save;
    if (!cur) return;
    const perks = cur.player.destinyPerks ?? [];
    const newsIds = cur.activeNewsIds ?? [];
    const derived = computePlayerCombatStats(cur);
    const cauldron = CAULDRON_CATALOG[cur.player.cauldronId ?? 'bronze_cracked'] ?? CAULDRON_CATALOG.bronze_cracked;
    const recipe = PILL_RECIPE_BY_ID[res.recipeId] ?? PILL_RECIPE_BY_ID.recipe_ningqi;
    const outputItem = ITEM_CATALOG[recipe.outputItemId];
    const outputName = outputItem?.name ?? recipe.name;
    const nextFlags = { ...cur.worldFlags, q2_pill_refined: true };
    let nextInv = cur.inventory;
    // 按丹方消耗对应灵草（若数量不足则仅扣除现有，避免卡死主线）
    const herbSlot = nextInv.find((i) => i.itemId === 'star_herb' && i.count > 0);
    if (herbSlot && recipe.herbCost > 0) {
      const deduct = Math.min(herbSlot.count, recipe.herbCost);
      nextInv = nextInv
        .map((i) => (i.itemId === 'star_herb' ? { ...i, count: i.count - deduct } : i))
        .filter((i) => i.count > 0);
    }
    const nextStones = Math.max(0, cur.player.spiritStones - recipe.stoneCost);

    const nextChars = { ...cur.characters };
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };

    if (res.grade === 'exploded') {
      const nextSave: XiuxianSaveState = {
        ...cur,
        player: {
          ...cur.player,
          ap: Math.max(0, cur.player.ap - 1),
          hp: Math.max(20, (cur.player.hp ?? 200) - 55),
          spiritStones: nextStones,
          cultivation: cur.player.cultivation + 12,
        },
        inventory: nextInv,
        worldFlags: nextFlags,
        quest: {
          ...q,
          unlockedEndings: addUnlockedEnding(q.unlockedEndings, 'be_pill_explosion'),
        },
      };
      const { next } = checkAndSyncQuest(nextSave);
      set({
        save: next,
        activeEndingId: 'be_pill_explosion',
        stageDialogue: {
          speakerId: 'jiang_zhiwei',
          speakerName: '姜知微',
          mood: 'surprised',
          playerLine: `依【${recipe.name}】以【${cauldron.name}】控火失衡，轰然炸炉`,
          content: '姜知微顶着一头炉灰轻咳两声：“师弟……下回控火莫要太急，险些把药圃屋顶掀翻了！”',
          deltaSummary: ['炸炉气血 -55', '修为 +12'],
        },
      });
      get().saveToSlot('autosave');
      return;
    }

    const isLegendary = res.grade === 'legendary' || perks.includes('perk_pill_master');
    const cultGain =
      Math.round((isLegendary ? recipe.cultivationReward * 1.6 : recipe.cultivationReward) * derived.cultSpeedMult) +
      (newsIds.includes('news_herb_bloom') ? 15 : 0);
    const relGain = isLegendary ? 10 : 5;
    const pillCount =
      recipe.baseOutputCount +
      (isLegendary ? 1 : 0) +
      (perks.includes('perk_pill_master') ? 1 : 0) +
      (cauldron.id === 'taisu_ancient' ? 1 : 0);
    nextInv = grantInventoryItem(nextInv, recipe.outputItemId, pillCount).inventory;
    nextChars.jiang_zhiwei = {
      ...nextChars.jiang_zhiwei,
      relation: clamp((nextChars.jiang_zhiwei?.relation ?? 0) + relGain, -100, 100),
      mood: isLegendary ? 'shy' : 'happy',
    };

    const draft: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        ap: Math.max(0, cur.player.ap - 1),
        spiritStones: nextStones,
        cultivation: cur.player.cultivation + cultGain,
      },
      characters: nextChars,
      inventory: nextInv,
      worldFlags: nextFlags,
    };
    const { next, justCompletedObjective } = checkAndSyncQuest(draft);
    const summary = [`修为 +${cultGain}`, `${outputName} ×${pillCount}`, `姜知微 +${relGain}`];
    set({
      save: next,
      stageDialogue: {
        speakerId: 'jiang_zhiwei',
        speakerName: '姜知微',
        mood: isLegendary ? 'shy' : 'happy',
        playerLine: isLegendary
          ? `依【${recipe.name}】以【${cauldron.name}】三火完美凝丹，炼出九纹极品仙丹！`
          : `依【${recipe.name}】以【${cauldron.name}】稳健控火，顺利成丹`,
        content: isLegendary
          ? `丹香飘满整座百草悬圃！姜知微欣喜地拉住你衣袖：“九纹极品【${outputName}】！师弟果然有丹道奇才！”`
          : `随着炉盖轻启，温润饱满的【${outputName}】跃入瓷瓶，药香清冽！`,
        deltaSummary: summary,
      },
    });
    get().pushToast(
      justCompletedObjective ? '✦ 炼丹主线达成！点击绿色按钮推进下一幕！' : summary.join(' · '),
      'gold',
    );
    get().saveToSlot('autosave');
  },

  resolveGamblingMiniGame: (res) => {
    const cur = get().save;
    if (!cur) return;
    let nextInv = cur.inventory;
    if (res.itemId) {
      nextInv = grantInventoryItem(nextInv, res.itemId, 1).inventory;
    }
    const luckyMult = cur.player.destinyPerks?.includes('perk_lucky_star') ? 1.3 : 1;
    const adjustedWon = Math.round(res.stonesWon * luckyMult);
    const netStones = adjustedWon - res.cost;
    const nextSave: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        spiritStones: Math.max(0, cur.player.spiritStones + netStones),
        cultivation: cur.player.cultivation + res.cultivationWon,
      },
      inventory: nextInv,
    };
    const summary = [
      `灵石 ${netStones >= 0 ? '+' : ''}${netStones}`,
      `修为 +${res.cultivationWon}`,
    ];
    if (res.itemId && ITEM_CATALOG[res.itemId]) {
      summary.push(`切出 ${ITEM_CATALOG[res.itemId].name}`);
    }
    set({
      save: nextSave,
      stageDialogue: {
        speakerId: 'xie_fuguang',
        speakerName: '谢扶光',
        mood: netStones >= 0 ? 'happy' : 'surprised',
        playerLine: `在云崖赌石坊开出一块原石：${res.tierName}`,
        content: res.summary,
        deltaSummary: summary,
      },
    });
    get().pushToast(`云崖赌石：${res.tierName}（${summary.join(' · ')}）`, netStones >= 0 ? 'gold' : 'rose');
    get().saveToSlot('autosave');
  },

  resolveSpiritScan: (res) => {
    const cur = get().save;
    if (!cur) return;
    const cultGain = res.success ? 45 : 10;
    const stoneGain = res.success ? 95 : 0;
    const nextSave: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        ap: Math.max(0, cur.player.ap - 1),
        cultivation: cur.player.cultivation + cultGain,
        spiritStones: cur.player.spiritStones + stoneGain,
        mindset: clamp(cur.player.mindset + (res.success ? 6 : -3), 0, 100),
        reputation: (cur.player.reputation ?? 0) + (res.success ? 8 : 0),
      },
    };
    const summary = res.success ? [`识破画皮妖！修为 +${cultGain}`, `悬赏灵石 +${stoneGain}`] : [`误认同门，修为 +${cultGain}`];
    set({
      save: nextSave,
      stageDialogue: {
        speakerId: 'yun_qingluo',
        speakerName: '云清洛',
        mood: res.success ? 'happy' : 'worried',
        playerLine: `开启神识辨妖，指认【${res.suspectName}】`,
        content: res.success
          ? `好一双慧眼！【${res.suspectName}】画皮当场碎裂仓皇逃遁，观星司立刻赐下双倍赏金！`
          : `误认了同门……真正的画皮妖趁乱遁入云海，下回须细察灵脉与影迹破绽！`,
        deltaSummary: summary,
      },
    });
    get().pushToast(summary.join(' · '), res.success ? 'jade' : 'rose');
    get().saveToSlot('autosave');
  },

  resolveSecretRealm: (res) => {
    const cur = get().save;
    if (!cur) return;
    let nextInv = cur.inventory;
    if (res.extracted && res.itemId) {
      nextInv = grantInventoryItem(nextInv, res.itemId, 1).inventory;
    }
    const nextSave: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        ap: Math.max(0, cur.player.ap - 1),
        spiritStones: cur.player.spiritStones + (res.extracted ? res.stones : 0),
        cultivation: cur.player.cultivation + res.cultivation,
      },
      inventory: nextInv,
    };
    const summary = res.extracted
      ? [`安全撤离第 ${res.depthReached} 层`, `灵石 +${res.stones}`, `修为 +${res.cultivation}`]
      : [`第 ${res.depthReached} 层撤离失利`, `修为 +${res.cultivation}`];
    set({
      save: nextSave,
      stageDialogue: {
        speakerId: 'murong_fei',
        speakerName: '慕容绯',
        mood: res.extracted ? 'happy' : 'surprised',
        playerLine: `深入星渊秘境至第 ${res.depthReached} 层`,
        content: res.extracted
          ? `满载而归！你见好就收带着满满一纳戒灵石和秘宝安全撤出星渊，慕容绯拍手称赞：“够机敏！”`
          : `贪深遇险！星煞暴动将你震出秘境，战利品散落一空，幸好人无大碍！`,
        deltaSummary: summary,
      },
    });
    get().pushToast(summary.join(' · '), res.extracted ? 'gold' : 'rose');
    get().saveToSlot('autosave');
  },

  resolveDebateMiniGame: (res) => {
    const cur = get().save;
    if (!cur) return;
    const nextFlags = { ...cur.worldFlags };
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const hasEloquence = cur.player.destinyPerks?.includes('perk_eloquence');

    if (res.success) {
      nextFlags.q8_intel_found = true;
      const nextChars = { ...cur.characters };
      nextChars.xie_fuguang = {
        ...nextChars.xie_fuguang,
        relation: clamp((nextChars.xie_fuguang?.relation ?? 0) + 8, -100, 100),
        mood: 'happy',
      };
      const draft: XiuxianSaveState = {
        ...cur,
        player: {
          ...cur.player,
          ap: Math.max(0, cur.player.ap - 1),
          spiritStones: cur.player.spiritStones + 80,
          cultivation: cur.player.cultivation + 35,
          reputation: (cur.player.reputation ?? 0) + (hasEloquence ? 10 : 5),
          alignment: {
            ...cur.player.alignment,
            cunning: cur.player.alignment.cunning + (hasEloquence ? 6 : 2),
          },
        },
        characters: nextChars,
        worldFlags: nextFlags,
      };
      const { next, justCompletedObjective } = checkAndSyncQuest(draft);
      const summary = ['话术完胜！灵石 +80', '修为 +35', '谢扶光 +8'];
      set({
        save: next,
        stageDialogue: {
          speakerId: 'xie_fuguang',
          speakerName: '谢扶光',
          mood: 'happy',
          playerLine: '妙语连珠击穿黑市眼线防线',
          content: '黑市眼线被你套出内鬼实锤，还赔了一袋灵石！谢扶光掩唇轻笑：“小道友这张嘴真是厉害！”',
          deltaSummary: summary,
        },
      });
      get().pushToast(
        justCompletedObjective ? '✦ 黑市暗访主线达成！点击绿色按钮推进下一幕！' : summary.join(' · '),
        'gold',
      );
      get().saveToSlot('autosave');
      return;
    }

    const nextSave: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        ap: Math.max(0, cur.player.ap - 1),
        cultivation: cur.player.cultivation + 10,
      },
      quest: {
        ...q,
        unlockedEndings: res.triggeredBe
          ? addUnlockedEnding(q.unlockedEndings, 'be_market_dishwasher')
          : q.unlockedEndings,
      },
    };
    set({
      save: nextSave,
      activeEndingId: res.triggeredBe ? 'be_market_dishwasher' : get().activeEndingId,
      stageDialogue: {
        speakerId: 'xie_fuguang',
        speakerName: '谢扶光',
        mood: 'surprised',
        playerLine: '言语谈崩，被暗市掌柜请出门外',
        content: '对方耐心耗尽把你请了出来！谢扶光忍笑拍拍你肩膀：“莫急，换套说辞再来便是。”',
        deltaSummary: ['谈崩 · 修为 +10'],
      },
    });
    get().saveToSlot('autosave');
  },

  initGame: async (name, origin, spiritRoot, carriedPerkId) => {
    try {
      const prevAuto = await getSaveSlot<XiuxianSaveState>(`${GAME_ID}:autosave`);
      if (prevAuto?.data) {
        await get().createVersionSnapshot('新开周目前自动保留', prevAuto.data);
      }
    } catch {
      // ignore backup error
    }

    const initial = createInitialSave(name, origin, spiritRoot, carriedPerkId);
    const q0 = MAIN_QUEST_STEPS[0];
    set({
      save: initial,
      userRequestedSetup: false,
      activeSceneId: 'taisu_terrace',
      storyBeatQueue: q0.introBeats,
      storyBeatIndex: 0,
      storyBeatMode: 'intro',
      stageDialogue: null,
      activeLetter: null,
      activeEndingId: null,
      activeShuraPair: null,
      activeCutsceneId: 'opening_transmigrate',
      selectedChatChar: q0.introBeats[0].speakerId,
      storyError: null,
      chatError: null,
      activeCombat: null,
      tribulationOpen: false,
      petPalaceOpen: false,
      caveOpen: false,
      tournamentOpen: false,
      auctionOpen: false,
      cultivationPanelOpen: false,
      activePuzzleId: null,
      activeDualCultivationCharId: null,
      activeRandomEncounter: null,
    });
    await get().saveToSlot('autosave');
    sfx.breakthrough();
  },

  autoResumeSave: async () => {
    if (get().save || get().userRequestedSetup) return false;
    try {
      const slots = await listGameSaveSlots<XiuxianSaveState>(GAME_ID);
      set({ saveSlots: slots });
      const preferred = slots.find((s) => s.slotId === 'autosave') ?? slots[0];
      if (!preferred?.data) return false;
      return await get().loadFromSlot(preferred.slotId);
    } catch {
      return false;
    }
  },

  persistCurrentSaveSync: () => {
    const cur = get().save;
    if (!cur) return;
    putSaveSlotSync(buildSaveSlotRecord(cur, 'autosave'));
  },

  createVersionSnapshot: async (reason, sourceSave) => {
    const target = sourceSave ?? get().save;
    if (!target) return;
    try {
      const verSlotId = `ver_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const record = buildSaveSlotRecord(target, verSlotId, reason);
      await putSaveSlot<XiuxianSaveState>(record);
      const allSlots = await listGameSaveSlots<XiuxianSaveState>(GAME_ID);
      const historySlots = allSlots.filter((s) => s.slotId.startsWith('ver_'));
      if (historySlots.length > MAX_HISTORY_VERSIONS) {
        const stale = historySlots.slice(MAX_HISTORY_VERSIONS);
        await Promise.all(stale.map((s) => deleteSaveSlot(s.id)));
      }
      await get().refreshSlots();
    } catch {
      // ignore snapshot failure
    }
  },

  refreshSlots: async () => {
    try {
      const slots = await listGameSaveSlots<XiuxianSaveState>(GAME_ID);
      set({ saveSlots: slots });
    } catch {
      // ignore
    }
  },

  saveToSlot: async (slotId, note) => {
    const cur = get().save;
    if (!cur) return;
    try {
      const record = buildSaveSlotRecord(cur, slotId, note);
      await putSaveSlot<XiuxianSaveState>(record);
      // 自动存档不再每次全量拉取全部槽位进内存，仅手动存盘或打开存档面板时刷新列表
      if (slotId !== 'autosave') {
        await get().refreshSlots();
      }
    } catch {
      // ignore
    }
  },

  loadFromSlot: async (slotId) => {
    const rec = await getSaveSlot<XiuxianSaveState>(`${GAME_ID}:${slotId}`);
    if (!rec?.data) return false;
    const normalized = normalizeSave(rec.data);
    set({
      save: normalized,
      userRequestedSetup: false,
      activeSceneId: null,
      storyBeatQueue: [],
      storyBeatIndex: 0,
      storyBeatMode: 'none',
      stageDialogue: null,
      activeLetter: null,
      selectedChatChar: normalized.story.activeCharacterId || 'shen_yanqiu',
      storyError: null,
      chatError: null,
      activeCombat: null,
    });
    await get().saveToSlot('autosave');
    sfx.pageTurn();
    return true;
  },

  removeSlot: async (slotId) => {
    await deleteSaveSlot(`${GAME_ID}:${slotId}`);
    await get().refreshSlots();
  },

  importSaveJson: async (jsonText) => {
    try {
      const parsed = JSON.parse(jsonText) as XiuxianSaveState;
      if (!parsed || !parsed.player || !parsed.characters || !parsed.story) {
        return { ok: false, message: '存档格式校验失败：缺少核心字段。' };
      }
      const normalized = normalizeSave({
        ...parsed,
        meta: {
          schemaVersion: 2,
          slotId: 'autosave',
          updatedAt: Date.now(),
          turnCount: parsed.meta?.turnCount ?? 0,
        },
      });
      set({
        save: normalized,
        userRequestedSetup: false,
        activeSceneId: null,
        storyBeatQueue: [],
        storyBeatIndex: 0,
        storyBeatMode: 'none',
        selectedChatChar: normalized.story.activeCharacterId || 'shen_yanqiu',
      });
      await get().saveToSlot('autosave');
      sfx.chimeReward();
      return { ok: true, message: `已成功导入【${normalized.player.name}】的存档！` };
    } catch {
      return { ok: false, message: 'JSON 解析失败，请确认文件内容完整。' };
    }
  },

  resetToSetup: () => {
    get().persistCurrentSaveSync();
    storyAbort?.abort();
    chatAbort?.abort();
    clearCombatTimer();
    set({
      save: null,
      userRequestedSetup: true,
      activeSceneId: null,
      storyBeatQueue: [],
      storyBeatIndex: 0,
      storyBeatMode: 'none',
      activeCombat: null,
      storyLoading: false,
      chatLoading: false,
    });
    get().refreshSlots();
  },

  setSelectedChatChar: (id) => {
    chatAbort?.abort();
    set({ selectedChatChar: id, chatLoading: false, chatStreamingText: '', chatError: null });
    sfx.click();
  },

  abortStory: () => {
    storyAbort?.abort();
    set({ storyLoading: false, storyStreamingText: '' });
  },

  abortChat: () => {
    chatAbort?.abort();
    set({ chatLoading: false, chatStreamingText: '' });
  },

  submitStoryAction: async (actionRaw) => {
    const action = actionRaw.trim();
    const cur = get().save;
    if (!cur || !action || get().storyLoading) return;

    const pendingEvent = pickNextStoryEvent({
      ...cur,
      meta: { ...cur.meta, turnCount: cur.meta.turnCount + 1 },
    });

    storyAbort?.abort();
    storyAbort = new AbortController();
    sfx.pageTurn();
    set({ storyLoading: true, storyStreamingText: '', storyError: null });

    let narrative = '';
    let parsed: ParsedStoryState = {};

    try {
      if (isLLMConfigured()) {
        const messages = buildStoryPromptMessages(cur, action, pendingEvent);
        const raw = await streamChatCompletion({
          messages,
          signal: storyAbort.signal,
          hideAfterMarker: STORY_STATE_START,
          onToken: (visible) => set({ storyStreamingText: visible }),
        });
        const extracted = extractStructuredBlock<ParsedStoryState>(
          raw,
          STORY_STATE_START,
          STORY_STATE_END,
        );
        narrative = extracted.narrative || raw.trim();
        parsed = extracted.state ?? {};
      } else {
        const offline = generateOfflineStoryFallback(cur, action, pendingEvent);
        narrative = offline.narrative;
        parsed = offline.parsed;
      }
    } catch (err) {
      const msg = (err as Error).message || '剧情推演失败';
      if ((err as { code?: string })?.code === 'LLM_ABORTED') {
        set({ storyLoading: false, storyStreamingText: '' });
        return;
      }
      set({ storyLoading: false, storyStreamingText: '', storyError: msg });
      sfx.defeat();
      return;
    }

    const nextTurn = cur.meta.turnCount + 1;
    const derived = computePlayerCombatStats(cur);
    const cultDelta = clamp(Math.round((parsed.deltas?.cultivation ?? 18) * derived.cultSpeedMult), -10, 80);
    const stoneDelta = clamp(parsed.deltas?.spiritStones ?? 10, -50, 80);
    const mindsetDelta = clamp(parsed.deltas?.mindset ?? 2, -15, 15);

    const nextPlayer = {
      ...cur.player,
      cultivation: Math.max(0, cur.player.cultivation + cultDelta),
      spiritStones: Math.max(0, cur.player.spiritStones + stoneDelta),
      mindset: clamp(cur.player.mindset + mindsetDelta, 0, 100),
    };

    const deltaSummary: string[] = [];
    if (cultDelta !== 0) deltaSummary.push(`修为 ${cultDelta > 0 ? '+' : ''}${cultDelta}`);
    if (stoneDelta !== 0) deltaSummary.push(`灵石 ${stoneDelta > 0 ? '+' : ''}${stoneDelta}`);

    const nextChars = { ...cur.characters };
    const activeCharId: CharacterId =
      parsed.activeCharacterId && nextChars[parsed.activeCharacterId]
        ? parsed.activeCharacterId
        : cur.story.activeCharacterId;
    const mood = sanitizeMood(parsed.mood);
    nextChars[activeCharId] = {
      ...nextChars[activeCharId],
      relation: clamp(nextChars[activeCharId].relation + 4, -100, 100),
      mood,
    };
    deltaSummary.push(`${CHARACTER_DEFS[activeCharId].name} +4`);

    const draftState: XiuxianSaveState = {
      ...cur,
      meta: { ...cur.meta, turnCount: nextTurn, updatedAt: Date.now() },
      player: nextPlayer,
      characters: nextChars,
      factLedger: appendFactLedger(cur.factLedger, parsed.newFact),
      story: {
        ...cur.story,
        activeCharacterId: activeCharId,
        logs: [
          ...cur.story.logs,
          {
            id: `log_${Date.now()}`,
            turn: nextTurn,
            chapter: cur.story.chapter,
            location: cur.story.location,
            speakerId: activeCharId,
            speakerName: CHARACTER_DEFS[activeCharId].name,
            mood,
            playerAction: action,
            content: narrative,
            deltaSummary,
            timestamp: Date.now(),
          },
        ],
      },
    };

    const { next } = checkAndSyncQuest(draftState);

    set({
      save: next,
      selectedChatChar: activeCharId,
      storyLoading: false,
      storyStreamingText: '',
      storyBeatQueue: [],
      storyBeatIndex: 0,
      storyBeatMode: 'none',
      stageDialogue: {
        speakerId: activeCharId,
        speakerName: CHARACTER_DEFS[activeCharId].name,
        mood,
        playerLine: action,
        content: narrative,
        deltaSummary,
      },
    });
    await get().saveToSlot('autosave');
  },

  sendCharacterChat: async (messageRaw, giftItemId) => {
    const cur = get().save;
    const cid = get().selectedChatChar;
    const message = messageRaw.trim();
    if (!cur || get().chatLoading || (!message && !giftItemId)) return;

    const def = CHARACTER_DEFS[cid];
    const rtCheck = cur.characters[cid];

    // 强制当面交互校验（严禁远程隔空联络）
    if (!get().canInteractFaceToFace(cid)) {
      sfx.defeat();
      const homeName = MAP_SCENE_BY_ID[def.homeScene]?.name ?? '其常驻之地';
      get().pushToast(`【${def.name}】此刻正在【${homeName}】，需亲赴当地才可当面交谈！`, 'rose');
      return;
    }

    // 闭门不见冷落期校验
    if ((rtCheck?.coldShoulderUntilTurn ?? 0) > cur.meta.turnCount) {
      sfx.defeat();
      get().pushToast(
        `【${def.name}】正值冷落闭门（还需 ${rtCheck.coldShoulderUntilTurn! - cur.meta.turnCount} 旬），暂不愿见你！`,
        'rose',
      );
      return;
    }

    let workingInventory = cur.inventory;
    let giftItemName: string | undefined;
    if (giftItemId) {
      const slot = workingInventory.find((i) => i.itemId === giftItemId && i.count > 0);
      if (!slot) {
        sfx.defeat();
        get().pushToast('纳戒中已没有这件物品，无法赠予！', 'rose');
        return;
      }
      giftItemName = ITEM_CATALOG[giftItemId]?.name;
      workingInventory = workingInventory
        .map((i) => (i.itemId === giftItemId ? { ...i, count: i.count - 1 } : i))
        .filter((i) => i.count > 0);
    }

    const playerMsg = {
      id: `p_${Date.now()}`,
      role: 'player' as const,
      content: giftItemName
        ? `【当面赠礼：${giftItemName}】${message || `一点心意，请收下这件${giftItemName}。`}`
        : message,
      giftItemId,
      timestamp: Date.now(),
    };

    const withPlayerMsg: XiuxianSaveState = {
      ...cur,
      inventory: workingInventory,
      characters: {
        ...cur.characters,
        [cid]: {
          ...cur.characters[cid],
          chatHistory: [...cur.characters[cid].chatHistory, playerMsg],
        },
      },
    };

    set({ save: withPlayerMsg, chatLoading: true, chatStreamingText: '', chatError: null });
    sfx.jadeMessage();

    chatAbort?.abort();
    chatAbort = new AbortController();

    let replyText = '';
    let parsed: ParsedChatState = {};

    try {
      if (isLLMConfigured()) {
        const msgs = buildCharacterChatMessages(withPlayerMsg, cid, message, giftItemId);
        const raw = await streamChatCompletion({
          messages: msgs,
          signal: chatAbort.signal,
          hideAfterMarker: CHAT_STATE_START,
          onToken: (visible) => set({ chatStreamingText: visible }),
        });
        const extracted = extractStructuredBlock<ParsedChatState>(raw, CHAT_STATE_START, CHAT_STATE_END);
        const arbitrated = parseAndArbitrateAiIntent(
          extracted.narrative || raw.trim(),
          withPlayerMsg,
          cid,
          get().activeSceneId,
        );
        replyText = arbitrated.cleanText;
        parsed = { ...(extracted.state ?? {}) };
        if (arbitrated.intent && arbitrated.arbitration.allowed) {
          if (arbitrated.arbitration.grantItem) parsed.grantItem = arbitrated.arbitration.grantItem;
          if (arbitrated.arbitration.spiritStonesDelta) {
            parsed.spiritStonesDelta = arbitrated.arbitration.spiritStonesDelta;
          }
          if (arbitrated.arbitration.offended) parsed.offended = true;
          if (typeof arbitrated.arbitration.relationDelta === 'number') {
            parsed.relationDelta = (parsed.relationDelta ?? 0) + arbitrated.arbitration.relationDelta;
          }
        }
      } else {
        const offline = generateOfflineChatReply(withPlayerMsg, cid, message, giftItemId);
        replyText = offline.replyText;
        parsed = offline.parsed;
      }
    } catch (err) {
      if ((err as { code?: string })?.code === 'LLM_ABORTED') {
        set({ chatLoading: false, chatStreamingText: '' });
        return;
      }
      set({ chatLoading: false, chatStreamingText: '', chatError: (err as Error).message });
      sfx.defeat();
      return;
    }

    const latest = get().save;
    if (!latest) return;
    const rt = latest.characters[cid];
    const nextTurn = latest.meta.turnCount + 1;

    let giftBonus = 0;
    if (giftItemId) {
      if (def.favoriteItems.includes(giftItemId)) giftBonus = 6;
      else if (def.dislikedItems.includes(giftItemId)) giftBonus = -2;
      else giftBonus = 2;
    }

    const perks = latest.player.destinyPerks ?? [];
    const rawRelDelta = (parsed.relationDelta ?? 3) + giftBonus;
    const boostedDelta =
      giftItemId && rawRelDelta > 0 && perks.includes('perk_tanghulu')
        ? Math.round(rawRelDelta * 1.3)
        : rawRelDelta;
    const relDelta = clamp(boostedDelta, -12, 20);
    const nextRel = clamp(rt.relation + relDelta, -100, 100);
    const mood = sanitizeMood(parsed.mood);

    // 触犯底线或大幅掉好感 -> 进入 2~3 旬闭门不见冷落期
    const triggeredColdShoulder = parsed.offended || relDelta <= -8;
    const nextColdUntil = triggeredColdShoulder
      ? nextTurn + 2
      : rt.coldShoulderUntilTurn ?? 0;

    // 有限求助封顶：仅限日常补给与 1~30 灵石
    const canGrant = latest.meta.turnCount - rt.lastGiftTurn >= 3 && (rt.relation >= 25 || nextRel >= 25);
    let nextInventory = latest.inventory;
    let nextStones = latest.player.spiritStones;
    let nextLastGiftTurn = rt.lastGiftTurn;
    let grantedItemText: string | undefined;
    let grantedStones: number | undefined;

    const allowedModestIds = new Set(['healing_powder', 'mana_pill', 'ningqi_pill', 'ningxing_tea']);
    if (canGrant && parsed.grantItem?.itemId && allowedModestIds.has(parsed.grantItem.itemId)) {
      const granted = grantInventoryItem(nextInventory, parsed.grantItem.itemId, 1);
      if (granted.addedName) {
        nextInventory = granted.inventory;
        grantedItemText = granted.addedName;
        nextLastGiftTurn = nextTurn;
      }
    }

    if (canGrant && typeof parsed.spiritStonesDelta === 'number' && parsed.spiritStonesDelta > 0) {
      const safeStones = clamp(parsed.spiritStonesDelta, 1, 30);
      nextStones += safeStones;
      grantedStones = safeStones;
      nextLastGiftTurn = nextTurn;
    }

    const replyMsg = {
      id: `c_${Date.now()}`,
      role: 'character' as const,
      content: replyText,
      mood,
      innerThought: parsed.innerThought?.trim() || undefined,
      relationDelta: relDelta,
      grantedItemText,
      grantedStones,
      timestamp: Date.now(),
    };

    const memoryNote = triggeredColdShoulder
      ? `第${nextTurn}旬因言语冒犯而闭门不见`
      : grantedItemText
        ? `第${nextTurn}旬当面相赠【${grantedItemText}】`
        : giftItemId
          ? `第${nextTurn}旬获赠心意之礼`
          : parsed.newFact?.trim() || undefined;

    const draft: XiuxianSaveState = {
      ...latest,
      meta: { ...latest.meta, turnCount: nextTurn, updatedAt: Date.now() },
      player: {
        ...latest.player,
        spiritStones: nextStones,
      },
      inventory: nextInventory,
      factLedger: appendFactLedger(latest.factLedger, parsed.newFact),
      characters: {
        ...latest.characters,
        [cid]: {
          ...rt,
          relation: nextRel,
          mood,
          lastGiftTurn: nextLastGiftTurn,
          lastPraiseTurn: relDelta > 0 ? latest.meta.turnCount : rt.lastPraiseTurn,
          coldShoulderUntilTurn: nextColdUntil,
          memoryNotes: memoryNote ? appendCharacterMemory(rt.memoryNotes, memoryNote) : rt.memoryNotes,
          impressionSummary: parsed.impressionUpdate?.trim() || rt.impressionSummary,
          chatHistory: [...rt.chatHistory, replyMsg],
        },
      },
    };

    const { next } = checkAndSyncQuest(draft);
    set({ save: next, chatLoading: false, chatStreamingText: '' });

    const toastParts: string[] = [];
    if (relDelta !== 0) toastParts.push(`${def.name}好感 ${relDelta > 0 ? '+' : ''}${relDelta}`);
    if (triggeredColdShoulder) toastParts.push('触发闭门不见（2旬）');
    if (grantedItemText) toastParts.push(`获得【${grantedItemText}】已收入纳戒`);
    if (grantedStones) toastParts.push(`获得灵石 +${grantedStones}`);
    if (toastParts.length > 0) {
      if (relDelta > 0 || grantedItemText || grantedStones) sfx.chimeReward();
      else sfx.defeat();
      get().pushToast(
        toastParts.join(' · '),
        triggeredColdShoulder ? 'rose' : grantedItemText || grantedStones ? 'gold' : relDelta > 0 ? 'jade' : 'rose',
      );
    }

    await get().saveToSlot('autosave');
  },

  useInventoryItem: (itemId) => {
    const cur = get().save;
    if (!cur) return;
    const def = ITEM_CATALOG[itemId];
    const slot = cur.inventory.find((i) => i.itemId === itemId && i.count > 0);
    if (!slot) return;

    if (def?.unlockRecipeId) {
      const unlocked = cur.player.unlockedRecipeIds ?? [];
      const recipe = PILL_RECIPE_BY_ID[def.unlockRecipeId];
      if (unlocked.includes(def.unlockRecipeId)) {
        get().pushToast(`你早已参透【${recipe?.name ?? def.name}】，无需重复研读！`, 'gold');
        return;
      }
      const nextInv = cur.inventory
        .map((i) => (i.itemId === itemId ? { ...i, count: i.count - 1 } : i))
        .filter((i) => i.count > 0);
      set({
        save: {
          ...cur,
          player: {
            ...cur.player,
            unlockedRecipeIds: [...unlocked, def.unlockRecipeId],
          },
          inventory: nextInv,
        },
      });
      sfx.chimeReward();
      get().pushToast(`研读丹方卷轴，成功习得【${recipe?.name ?? def.name}】！`, 'gold');
      get().saveToSlot('autosave');
      return;
    }

    if (!def?.usable || !def.effect) return;

    const elixirMult = cur.player.destinyPerks?.includes('perk_elixir_body') ? 1.35 : 1.0;

    const nextInv = cur.inventory
      .map((i) => (i.itemId === itemId ? { ...i, count: i.count - 1 } : i))
      .filter((i) => i.count > 0);

    const nextPlayer = {
      ...cur.player,
      cultivation: cur.player.cultivation + Math.round((def.effect.cultivation ?? 0) * elixirMult),
      mindset: clamp(cur.player.mindset + Math.round((def.effect.mindset ?? 0) * elixirMult), 0, 100),
      lifespan: cur.player.lifespan + (def.effect.lifespan ?? 0),
      hp: clamp(
        (cur.player.hp ?? cur.player.maxHp) + Math.round((def.effect.hpRestore ?? 0) * elixirMult),
        0,
        cur.player.maxHp,
      ),
      mp: clamp(
        (cur.player.mp ?? cur.player.maxMp) + Math.round((def.effect.mpRestore ?? 0) * elixirMult),
        0,
        cur.player.maxMp,
      ),
    };

    set({ save: { ...cur, player: nextPlayer, inventory: nextInv } });
    sfx.chimeReward();
    get().pushToast(`已服用【${def.name}】，灵力与气血大增！`, 'jade');
    get().saveToSlot('autosave');
  },

  triggerBreakthrough: () => {
    const cur = get().save;
    if (!cur) return;

    if (
      cur.player.realmStage === 3 &&
      cur.player.cultivation >= cur.player.maxCultivation &&
      cur.player.realmIndex < REALMS.length - 1
    ) {
      sfx.pageTurn();
      set({ tribulationOpen: true });
      return;
    }

    const res = attemptBreakthrough(cur.player);
    const draft = syncDerivedHpMp({
      ...cur,
      player: res.player,
      factLedger:
        res.success && res.isMajor
          ? appendFactLedger(cur.factLedger, `${cur.player.name}渡劫突破至${getRealmDisplay(res.player.realmIndex, res.player.realmStage)}`)
          : cur.factLedger,
      story: {
        ...cur.story,
        logs: [
          ...cur.story.logs,
          {
            id: `bt_${Date.now()}`,
            turn: cur.meta.turnCount,
            chapter: cur.story.chapter,
            location: cur.story.location,
            speakerName: res.isMajor ? '天劫破境' : '修为晋升',
            content: res.message,
            timestamp: Date.now(),
          },
        ],
      },
    });
    if (res.success) {
      draft.player.hp = draft.player.maxHp;
      draft.player.mp = draft.player.maxMp;
    }
    const { next, justCompletedObjective } = checkAndSyncQuest(draft);
    set({
      save: next,
      activeCutsceneId:
        res.success && res.isMajor ? 'breakthrough_tribulation' : get().activeCutsceneId,
    });
    if (res.success) {
      sfx.breakthrough();
      get().pushToast(
        justCompletedObjective ? `${res.message} 主线破境目标已达成！` : res.message,
        'gold',
      );
    } else {
      sfx.defeat();
      get().pushToast(res.message, 'rose');
    }
    get().saveToSlot('autosave');
  },

  setCombatAutoBattle: (on) => {
    set({ combatAutoBattle: on });
    if (on) {
      const battle = get().activeCombat;
      if (battle && battle.status === 'ongoing') {
        const active = battle.units.find((u) => u.uid === battle.activeUnitUid);
        if (active?.side === 'ally') {
          const aliveEnemies = battle.units.filter((u) => u.side === 'enemy' && u.alive);
          const target = aliveEnemies.sort((a, b) => a.hp - b.hp)[0];
          const affordable = active.skills.filter((s) => battle.spiritFire >= s.fireCost);
          const bestSkill = affordable[affordable.length - 1] ?? active.skills[0];
          get().performCombatSkill(bestSkill, target?.uid);
        }
      }
    }
  },

  setCombatSpeed: (speed) => set({ combatSpeed: speed }),

  startCombatEncounter: (encounterId, assistIds, buffOptions) => {
    const cur = get().save;
    const encounter: CombatEncounterDef | undefined = COMBAT_ENCOUNTERS[encounterId];
    if (!cur || !encounter) return;
    clearCombatTimer();

    const chosenAssists =
      assistIds ??
      CHARACTER_LIST.filter((c) => (c.isRomance || cur.characters[c.id]?.relation >= 15) && cur.characters[c.id])
        .sort((a, b) => (cur.characters[b.id]?.relation ?? 0) - (cur.characters[a.id]?.relation ?? 0))
        .slice(0, 2)
        .map((c) => c.id);

    const battle = createCombatBattle(cur, encounter, chosenAssists, buffOptions);
    set({
      activeCombat: battle,
      activeCutsceneId:
        encounterId === 'celestial_star_dragon' ? 'star_dragon_awakening' : get().activeCutsceneId,
    });
    sfx.ultimateSkill();

    const firstActive = battle.units.find((u) => u.uid === battle.activeUnitUid);
    if (firstActive?.side === 'enemy' || get().combatAutoBattle) {
      const delay = get().combatSpeed === 2 ? 360 : 680;
      combatTimer = window.setTimeout(() => {
        const latest = get().activeCombat;
        if (!latest || latest.status !== 'ongoing') return;
        const actor = latest.units.find((u) => u.uid === latest.activeUnitUid);
        if (!actor) return;
        if (actor.side === 'enemy') {
          const enemySkill = pickEnemySkill(actor);
          const allies = latest.units.filter((u) => u.side === 'ally' && u.alive);
          const randomTarget = allies[Math.floor(Math.random() * allies.length)]?.uid;
          get().performCombatSkill(enemySkill, randomTarget);
        } else if (get().combatAutoBattle) {
          const aliveEnemies = latest.units.filter((u) => u.side === 'enemy' && u.alive);
          const target = aliveEnemies.sort((a, b) => a.hp - b.hp)[0];
          const affordable = actor.skills.filter((s) => latest.spiritFire >= s.fireCost);
          const bestSkill = affordable[affordable.length - 1] ?? actor.skills[0];
          get().performCombatSkill(bestSkill, target?.uid);
        }
      }, delay);
    }
  },

  performCombatSkill: (skill, targetUid) => {
    const battle = get().activeCombat;
    if (!battle || battle.status !== 'ongoing') return;
    clearCombatTimer();

    const { next, vfx } = executeCombatSkill(battle, skill, targetUid);
    if (vfx === 'dragon') sfx.dragonRoar();
    else if (vfx === 'flame') sfx.flameBurst();
    else if (vfx === 'debuff') sfx.debuffHex();
    else if (vfx === 'ultimate') sfx.ultimateSkill();
    else if (vfx === 'heal') sfx.healBuff();
    else sfx.swordSlash();

    set({ activeCombat: next });

    if (next.status === 'victory') {
      sfx.victory();
      return;
    }
    if (next.status === 'defeat') {
      sfx.defeat();
      return;
    }

    const active = next.units.find((u) => u.uid === next.activeUnitUid);
    const delay = get().combatSpeed === 2 ? 320 : 650;

    if (active?.side === 'enemy') {
      combatTimer = window.setTimeout(() => {
        const latestBattle = get().activeCombat;
        if (!latestBattle || latestBattle.status !== 'ongoing') return;
        const curActor = latestBattle.units.find((u) => u.uid === latestBattle.activeUnitUid);
        if (!curActor || curActor.side !== 'enemy') return;
        const enemySkill = pickEnemySkill(curActor);
        const allies = latestBattle.units.filter((u) => u.side === 'ally' && u.alive);
        const randomTarget = allies[Math.floor(Math.random() * allies.length)]?.uid;
        sfx.hitImpact();
        get().performCombatSkill(enemySkill, randomTarget);
      }, delay);
    } else if (active?.side === 'ally' && get().combatAutoBattle) {
      combatTimer = window.setTimeout(() => {
        const latestBattle = get().activeCombat;
        if (!latestBattle || latestBattle.status !== 'ongoing' || !get().combatAutoBattle) return;
        const curActor = latestBattle.units.find((u) => u.uid === latestBattle.activeUnitUid);
        if (!curActor || curActor.side !== 'ally') return;
        const aliveEnemies = latestBattle.units.filter((u) => u.side === 'enemy' && u.alive);
        const target = aliveEnemies.sort((a, b) => a.hp - b.hp)[0];
        const affordable = curActor.skills.filter((s) => latestBattle.spiritFire >= s.fireCost);
        const bestSkill = affordable[affordable.length - 1] ?? curActor.skills[0];
        get().performCombatSkill(bestSkill, target?.uid);
      }, delay);
    }
  },

  closeCombatAndClaimRewards: () => {
    clearCombatTimer();
    const battle = get().activeCombat;
    const cur = get().save;
    const pendingBet = get().pendingTournamentBet;
    if (!battle || !cur) {
      set({ activeCombat: null, pendingCombatEvent: null, pendingTournamentBet: null });
      return;
    }

    const playerUnit = battle.units.find((u) => u.uid === 'ally_player');

    if (battle.status === 'victory') {
      const enc = battle.encounter;
      let betPayout = 0;
      const nextFlags = { ...cur.worldFlags };
      if (enc.victoryFlag) nextFlags[enc.victoryFlag] = true;

      let nextTournamentWins = cur.player.tournamentWins ?? 0;
      if (pendingBet) {
        if (pendingBet.round === 1) nextFlags.tournament_round_1_won = true;
        if (pendingBet.round === 2) nextFlags.tournament_round_2_won = true;
        if (pendingBet.round === 3) nextFlags.won_jiuxiao_tournament = true;
        nextFlags.q9_tournament_won = true;
        nextTournamentWins += 1;
        betPayout = Math.round(pendingBet.betAmount * pendingBet.betOdds);
      } else if (get().activeSceneId === 'battle_arena' && (cur.quest?.currentIndex ?? 0) === 8) {
        nextFlags.q9_tournament_won = true;
      }

      const nextArt = { ...(cur.natalArtifact ?? createDefaultArtifact()) };
      const coreDropMap: Record<string, string> = {
        cliff_wolf: 'core_wolf',
        bamboo_fox_demon: 'core_fox',
        abyss_flood_dragon: 'core_dragon',
        celestial_star_dragon: 'core_celestial',
      };
      const droppedCoreId = coreDropMap[enc.id];
      if (droppedCoreId && !nextArt.unlockedCores.includes(droppedCoreId)) {
        nextArt.unlockedCores = [...nextArt.unlockedCores, droppedCoreId];
      }

      const newsBonusRep = cur.activeNewsIds?.includes('news_tournament_hype') ? 5 : 0;

      const nextPlayer = {
        ...cur.player,
        hp: Math.max(30, playerUnit?.hp ?? cur.player.maxHp),
        cultivation: cur.player.cultivation + enc.rewards.cultivation,
        spiritStones: cur.player.spiritStones + enc.rewards.spiritStones + betPayout,
        mindset: clamp(cur.player.mindset + 5, 0, 100),
        reputation: (cur.player.reputation ?? 0) + 5 + newsBonusRep,
        tournamentWins: nextTournamentWins,
      };
      let nextInv = cur.inventory;
      let itemNote = '';
      if (enc.rewards.itemId) {
        const granted = grantInventoryItem(nextInv, enc.rewards.itemId, 1);
        nextInv = granted.inventory;
        if (granted.addedName) itemNote = `、战利品【${granted.addedName}】`;
      }

      const nextChars = { ...cur.characters };
      if (enc.characterRelationBonus) {
        for (const [cid, bonus] of Object.entries(enc.characterRelationBonus)) {
          const k = cid as CharacterId;
          if (nextChars[k]) {
            nextChars[k] = {
              ...nextChars[k],
              relation: clamp(nextChars[k].relation + (bonus ?? 0), -100, 100),
              mood: 'happy',
            };
          }
        }
      }

      const draft: XiuxianSaveState = {
        ...cur,
        player: nextPlayer,
        inventory: nextInv,
        natalArtifact: nextArt,
        characters: nextChars,
        worldFlags: nextFlags,
        factLedger: appendFactLedger(cur.factLedger, enc.victoryFact),
        story: {
          ...cur.story,
          logs: [
            ...cur.story.logs,
            {
              id: `combat_win_${Date.now()}`,
              turn: cur.meta.turnCount,
              chapter: cur.story.chapter,
              location: cur.story.location,
              speakerName: `斗法凯旋 · ${enc.title}`,
              content: `你率领同袍赢得【${enc.title}】！收获修为 +${enc.rewards.cultivation}、灵石 +${enc.rewards.spiritStones + betPayout}${itemNote}。`,
              deltaSummary: [
                `修为 +${enc.rewards.cultivation}`,
                `灵石 +${enc.rewards.spiritStones + betPayout}`,
              ],
              timestamp: Date.now(),
            },
          ],
        },
      };

      draft.story.chapter = evaluateChapterProgress(draft);
      const { next, justCompletedObjective } = checkAndSyncQuest(draft);

      set({
        save: next,
        activeCombat: null,
        pendingCombatEvent: null,
        pendingTournamentBet: null,
      });
      get().pushToast(
        justCompletedObjective
          ? `大胜【${enc.title}】！点击下方绿色按钮推进下一幕剧情！`
          : `斗法大胜！修为 +${enc.rewards.cultivation}，灵石 +${enc.rewards.spiritStones + betPayout}`,
        'gold',
      );
      get().saveToSlot('autosave');
    } else {
      // 战败重伤撤退：扣气血与心境，提示先刷低阶怪、闭关破境或强化装备功法
      const injuredHp = Math.max(25, Math.round(cur.player.maxHp * 0.25));
      const stoneLoss = cur.player.spiritStones > 20 ? 10 : 0;
      const nextSave: XiuxianSaveState = {
        ...cur,
        player: {
          ...cur.player,
          hp: injuredHp,
          spiritStones: Math.max(0, cur.player.spiritStones - stoneLoss),
          mindset: clamp(cur.player.mindset - 6, 0, 100),
        },
      };
      set({
        save: nextSave,
        activeCombat: null,
        pendingCombatEvent: null,
        pendingTournamentBet: null,
      });
      get().pushToast(
        battle.realmSuppressionGap > 0
          ? '修为不足遭高阶强敌重创败退！请先闭关破境、刷低阶妖兽或强化法宝功法再战！'
          : '重伤暂退回宗门调息！请服用疗伤灵散或闭关恢复气血后再战！',
        'rose',
      );
      get().saveToSlot('autosave');
    }
  },
}));
