export type CharacterId =
  | 'shen_yanqiu'
  | 'jiang_zhiwei'
  | 'xie_fuguang'
  | 'pei_shuying'
  | 'yun_qingluo'
  | 'murong_fei'
  | 'su_wanxing'
  | 'taisu_zhenren'
  | 'gu_changfeng'
  | 'lu_hanzhou'
  | 'bai_zhi'
  | 'pei_lie'
  | 'xiao_chen'
  | 'jiu_niang'
  | 'mo_xuanzi';

export type RomanceId =
  | 'shen_yanqiu'
  | 'jiang_zhiwei'
  | 'xie_fuguang'
  | 'pei_shuying'
  | 'yun_qingluo'
  | 'murong_fei'
  | 'su_wanxing';
export type MoodType = 'neutral' | 'happy' | 'shy' | 'worried' | 'angry' | 'surprised';

export type OriginId = 'humble_rogue' | 'clan_branch' | 'sect_servant';
export type SpiritRootId = 'sword' | 'fire_wood' | 'thunder' | 'chaos';
export type PhaseType = 'early' | 'mid' | 'late';

export type RegionId =
  | 'taisu_sect'
  | 'cangming_market'
  | 'jinhuo_forge'
  | 'youwei_pavilion'
  | 'feiyue_palace'
  | 'outer_wilds';

export type SceneId =
  // 太素观星阁（6殿）
  | 'taisu_terrace'
  | 'taisu_main_hall'
  | 'herb_garden'
  | 'snow_sword_peak'
  | 'tianji_workshop'
  | 'battle_arena'
  // 沧溟蜃楼（3处）
  | 'mirage_market'
  | 'mirage_treasure_hall'
  | 'tingchao_teahouse'
  // 烬火锻庭（2殿）
  | 'jinhuo_forge_hall'
  | 'bailian_sword_stage'
  // 幽微斋（2殿）
  | 'youwei_star_pavilion'
  | 'moying_library'
  // 绯月魔宫（2殿）
  | 'feiyue_main_hall'
  | 'blood_moon_altar'
  // 九霄外域·妖地秘境（4处）
  | 'wild_cliff_slope'
  | 'wild_bamboo_forest'
  | 'wild_cold_abyss'
  | 'wild_star_abyss';

export type QuestStage = 'intro' | 'active' | 'turnin' | 'completed';

export interface NatalArtifactState {
  name: string;
  forgeLevel: number;
  firmwareLevel: number;
  equippedCores: string[];
  unlockedCores: string[];
}

export interface PetRuntimeState {
  id: string;
  unlocked: boolean;
  intimacy: number;
  evolutionStage: 1 | 2 | 3;
}

export interface CaveFacilitiesState {
  spiritArray: number;
  herbGreenhouse: number;
  teaShop: number;
}

export interface PlayerState {
  name: string;
  origin: OriginId;
  spiritRoot: SpiritRootId;
  realmIndex: number;        // 0 炼气, 1 筑基, 2 金丹, 3 元婴, 4 化神
  realmStage: number;        // 0 初期, 1 中期, 2 后期, 3 圆满
  cultivation: number;
  maxCultivation: number;
  lifespan: number;
  spiritStones: number;
  mindset: number;           // 0 ~ 100
  ap: number;                // 每旬精力值 (默认 3)
  maxAp: number;
  year: number;
  month: number;
  phase: PhaseType;
  alignment: {
    righteous: number;       // 正道守礼
    cunning: number;         // 机变权谋
    romantic: number;        // 痴情红尘
  };
  sectRank?: 0 | 1 | 2 | 3 | 4;
  tournamentWins?: number;
  destinyPerks?: string[];
  reincarnationCount?: number;
  reputation?: number;
}

export interface ChatMessage {
  id: string;
  role: 'player' | 'character' | 'system';
  content: string;
  mood?: MoodType;
  innerThought?: string;
  giftItemId?: string;
  relationDelta?: number;
  grantedItemText?: string;
  grantedStones?: number;
  timestamp: number;
}

export interface CharacterRuntimeState {
  id: CharacterId;
  relation: number;          // -100 ~ +100
  mood: MoodType;
  daoCompanion: boolean;     // 正式结契道侣
  unlockedEvents: string[];
  impressionSummary: string;
  lastGiftTurn: number;
  chatHistory: ChatMessage[];
}

export type CharacterRuntime = CharacterRuntimeState;

export interface InventoryItem {
  itemId: string;
  count: number;
}

export interface StoryEntry {
  id: string;
  turn: number;
  chapter: number;
  location: string;
  speakerId?: CharacterId;
  speakerName?: string;
  mood?: MoodType;
  playerAction?: string;
  content: string;
  deltaSummary?: string[];
  timestamp: number;
}

export interface QuestProgressState {
  currentIndex: number;      // 0 ~ 11 (12 步主线), 12 表示已通关自由游玩
  stage: QuestStage;         // intro(待看开场剧情) -> active(去执行行动) -> turnin(已达标待交任务) -> completed
  highestIndex?: number;     // 历史到达过的最远节点索引，用于故事线图鉴回溯与重温
  pickedChoices?: Record<number, number>; // 记录每一幕玩家最近选过的分支索引 (0/1/2)
  unlockedBranches?: Record<number, number[]>; // 记录每一幕玩家探索过的所有分支索引
  unlockedEndings?: string[]; // 已收集的结局 ID 列表（含搞笑 BE 与正式结局）
  cyclesRemaining?: number;  // 距离九霄星潮决战剩余旬数（默认 12 旬倒计时压力）
}

export interface XiuxianSaveState {
  meta: {
    schemaVersion: 1;
    slotId: string;
    updatedAt: number;
    turnCount: number;
  };
  player: PlayerState;
  characters: Record<CharacterId, CharacterRuntimeState>;
  inventory: InventoryItem[];
  worldFlags: Record<string, boolean | number | string>;
  factLedger: string[];      // 硬事实账本（最多 15 条，防 AI 吃书）
  branchTags: string[];
  quest?: QuestProgressState;
  natalArtifact?: NatalArtifactState;
  pets?: Record<string, PetRuntimeState>;
  activePetId?: string | null;
  caveFacilities?: CaveFacilitiesState;
  activeNewsIds?: string[];
  story: {
    chapter: number;         // 1 ~ 4 幕
    location: string;
    memorySummary: string;
    logs: StoryEntry[];
    pendingChoices: string[];
    activeCharacterId: CharacterId;
    triggeredEvents: Record<string, number>;
    endingId?: string;
  };
}

export interface CombatSkill {
  id: string;
  name: string;
  fireCost: number;          // 0 普攻, 1-2 特色技, 3 奥义
  targetType: 'enemy_single' | 'enemy_all' | 'ally_single' | 'ally_all' | 'self';
  powerRatio: number;
  desc: string;
  pullBar?: number;
  pushBar?: number;
  shieldRatio?: number;
  applyDebuff?: 'def_down' | 'slow' | 'bleed';
  applyBuff?: 'atk_up' | 'spd_up';
  gainFire?: number;
  vfx?: 'slash' | 'flame' | 'dragon' | 'heal' | 'debuff' | 'ultimate';
}

export interface CharacterStaticDef {
  id: CharacterId;
  name: string;
  title: string;
  sect: string;
  isRomance: boolean;
  archetype: 'heroine' | 'sect_male' | 'merchant' | 'elder' | 'sect_female';
  portraitUrl: string;
  exprSheetUrl?: string;
  themeColor: string;
  accentGradient: string;
  bio: string;
  personality: string;
  secretHook: string;
  favoriteItems: string[];
  dislikedItems: string[];
  initialRelation: number;
  combatProfile: {
    baseHp: number;
    baseAtk: number;
    baseDef: number;
    baseSpd: number;
    critRate: number;
    skills: [CombatSkill, CombatSkill, CombatSkill];
  };
}

export interface ItemDef {
  id: string;
  name: string;
  category: 'pill' | 'herb' | 'token' | 'manual' | 'treasure';
  rarity: 'common' | 'rare' | 'epic';
  desc: string;
  usable: boolean;
  giftValue: number;
  price: number;
  effect?: {
    cultivation?: number;
    mindset?: number;
    lifespan?: number;
    breakthroughBonus?: number;
  };
}

export interface StoryEventDef {
  id: string;
  type: 'main' | 'sect' | 'adventure' | 'romance' | 'combat' | 'breakthrough';
  chapter: number;
  title: string;
  location: string;
  characterId?: CharacterId;
  priority: number;
  repeatable: boolean;
  cooldownTurns?: number;
  conditions: {
    minTurn?: number;
    minRealm?: number;
    minRelation?: Partial<Record<CharacterId, number>>;
    maxRelation?: Partial<Record<CharacterId, number>>;
    requiredFlags?: string[];
    forbiddenFlags?: string[];
  };
  directorBrief: string;
  offlineNarrative: string;
  offlineChoices: string[];
  combatEncounterId?: string;
  onTriggerFlags?: Record<string, boolean | number | string>;
  factToRecord?: string;
}

export interface CombatEnemyTemplate {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  avatarLabel: string;
  avatarUrl?: string;
  skills: [CombatSkill, CombatSkill];
}

export interface CombatEncounterDef {
  id: string;
  title: string;
  subtitle: string;
  recommendedRealm: number;
  enemies: CombatEnemyTemplate[];
  rewards: {
    cultivation: number;
    spiritStones: number;
    itemId?: string;
  };
  victoryFlag?: string;
  victoryFact?: string;
  characterRelationBonus?: Partial<Record<CharacterId, number>>;
}
