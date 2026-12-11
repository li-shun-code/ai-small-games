export type CharacterId =
  // 15 位高颜值女性角色（正道 6 + 中立 4 + 魔教 5）
  | 'shen_yanqiu'
  | 'jiang_zhiwei'
  | 'xie_fuguang'
  | 'pei_shuying'
  | 'yun_qingluo'
  | 'murong_fei'
  | 'su_wanxing'
  | 'wen_qingci'
  | 'nangong_qingtan'
  | 'qin_shuyu'
  | 'rong_zhaohua'
  | 'ji_xuanyin'
  | 'qu_youtan'
  | 'chu_hanyi'
  | 'shang_zhuohua'
  // 重要男性与宗门 NPC（保留兼容旧存档 ID）
  | 'taisu_zhenren'
  | 'gu_changfeng'
  | 'lu_hanzhou'
  | 'pei_lie'
  | 'xiao_chen'
  | 'mo_xuanzi'
  | 'bai_zhi'
  | 'jiu_niang';

export type RomanceId =
  | 'shen_yanqiu'
  | 'jiang_zhiwei'
  | 'xie_fuguang'
  | 'pei_shuying'
  | 'yun_qingluo'
  | 'murong_fei'
  | 'su_wanxing'
  | 'wen_qingci'
  | 'nangong_qingtan'
  | 'qin_shuyu'
  | 'rong_zhaohua'
  | 'ji_xuanyin'
  | 'qu_youtan'
  | 'chu_hanyi'
  | 'shang_zhuohua';

export type MoodType = 'neutral' | 'happy' | 'shy' | 'worried' | 'angry' | 'surprised';
export type FactionType = 'orthodox' | 'neutral' | 'demonic';

export type OriginId = 'humble_rogue' | 'clan_branch' | 'sect_servant';
export type SpiritRootId = 'sword' | 'fire_wood' | 'thunder' | 'chaos';
export type ElementType = 'metal' | 'wood' | 'water' | 'fire' | 'earth' | 'thunder' | 'ice' | 'star';
export type SpiritRootTier = 'flawed' | 'mixed' | 'true' | 'earth' | 'celestial_star';
export type QualityTier = 'mortal' | 'spirit' | 'xuan' | 'earth' | 'heaven';
export type EquipmentSlot = 'weapon' | 'armor' | 'talisman' | 'relic';
export type CauldronTier = 'bronze_cracked' | 'crimson_xuan' | 'taisu_ancient';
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
  spiritLevel?: number;
  /** 兼容旧存档字段 */
  firmwareLevel?: number;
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

export interface EquippedGearState {
  weapon: string;
  armor: string;
  talisman: string;
  relic: string;
  enhanceLevels: Record<EquipmentSlot, number>;
  ownedEquipmentIds: string[];
}

export interface TechniqueRuntimeState {
  equippedHeartMethod: string;
  equippedSkills: string[];
  learnedIds: string[];
  levels: Record<string, number>;
  comprehension: number;
}

export interface MentorshipState {
  masterId: string | null;
  faction: FactionType | null;
  trust: number;
  lastImpartTurn: number;
  impartCount: number;
}

export interface PlayerState {
  name: string;
  origin: OriginId;
  spiritRoot: SpiritRootId;
  element?: ElementType;
  spiritRootTier: SpiritRootTier;
  realmIndex: number;        // 0 炼气, 1 筑基, 2 金丹, 3 元婴, 4 化神
  realmStage: number;        // 0 初期, 1 中期, 2 后期, 3 圆满
  cultivation: number;       // 当前修为经验 EXP
  maxCultivation: number;    // 破境所需经验上限
  hp: number;                // 当前气血（血条）
  maxHp: number;
  mp: number;                // 当前灵力（蓝条）
  maxMp: number;
  atk?: number;              // 攻击力
  def?: number;              // 防御力
  critRate?: number;         // 暴击率 %
  spd?: number;              // 身法速度
  hasMeridianInjury: boolean;// 开局经脉暗伤（中期洗髓奇遇根除）
  cauldronTier?: CauldronTier;// 当前炼丹炉品阶
  cauldronId?: CauldronTier; // 当前炼丹炉 ID
  unlockedRecipeIds?: string[]; // 已习得的炼丹丹方 ID 列表
  seenGuides?: string[];     // 已阅的新手与玩法引导 ID 列表
  ownedGearIds?: string[];
  equippedGear?: Partial<Record<EquipmentSlot, string>>;
  gearEnhanceLevels?: Partial<Record<EquipmentSlot, number>>;
  learnedTechniqueIds?: string[];
  mainMethodId?: string;
  battleSkillIds?: string[];
  techniqueLevels?: Record<string, number>;
  masterId?: string | null;
  lastMasterImpartTurn?: number;
  dualCultivationQiFloat: number; // 双修灵气虚浮层数（防无限刷）
  lastDualCultivationTurn?: number;
  lastDualPartnerId?: CharacterId | null;
  lifespan: number;
  spiritStones: number;
  mindset: number;           // 0 ~ 100
  ap: number;                // 每旬精力值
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
  coldShoulderUntilTurn?: number;  // 触犯底线后的“闭门不见”截止旬
  offenseCount?: number;           // 触犯底线次数
  lastAskItemTurn?: number;        // 上次开口求助回合
  lastPraiseTurn?: number;         // 上次夸赞获益回合（防无限刷好感）
  lastDualCultivationTurn?: number;// 上次双修回合
  impartedByPlayer?: boolean;      // 是否接受过主角反向传功
  memoryNotes?: string[];          // 角色轻量长期记忆（上限 8 条）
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
  stage: QuestStage;         // intro -> active -> turnin -> completed
  highestIndex?: number;
  pickedChoices?: Record<number, number>;
  unlockedBranches?: Record<number, number[]>;
  unlockedEndings?: string[];
  /** 已取消时间上限，仅保留字段兼容旧存档 */
  cyclesRemaining?: number | null;
}

export interface XiuxianSaveState {
  meta: {
    schemaVersion: number;
    slotId: string;
    updatedAt: number;
    turnCount: number;
  };
  player: PlayerState;
  characters: Record<CharacterId, CharacterRuntimeState>;
  inventory: InventoryItem[];
  equipment?: EquippedGearState;
  techniques?: TechniqueRuntimeState;
  mentorship?: MentorshipState;
  worldFlags: Record<string, boolean | number | string>;
  factLedger: string[];
  branchTags: string[];
  quest?: QuestProgressState;
  natalArtifact?: NatalArtifactState;
  pets?: Record<string, PetRuntimeState>;
  activePetId?: string | null;
  caveFacilities?: CaveFacilitiesState;
  activeNewsIds?: string[];
  solvedPuzzleIds?: string[];
  story: {
    chapter: number;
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
  fireCost: number;
  mpCost?: number;
  element?: ElementType;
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
  faction: FactionType;
  homeScene: SceneId;
  isRomance: boolean;
  romanceable?: boolean;
  canDualCultivate?: boolean;
  archetype: 'heroine' | 'sect_male' | 'merchant' | 'elder' | 'sect_female' | 'demonic_female';
  portraitUrl: string;
  animatedPortraitUrl?: string;
  exprSheetUrl?: string;
  themeColor: string;
  accentGradient: string;
  bio: string;
  personality: string;
  bottomLine: string;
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
  unlockRecipeId?: string;
  effect?: {
    cultivation?: number;
    hpRestore?: number;
    mpRestore?: number;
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
  element?: ElementType;
  realmIndex?: number;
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
