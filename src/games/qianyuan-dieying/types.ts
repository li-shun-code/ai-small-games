import type { CharacterId, MoodType } from '@/games/wendao-hongchen/types';

export type SpyFaction = 'orthodox' | 'neutral' | 'demonic';

export type SpyPhase = 'prologue' | 'night_mission' | 'day_action' | 'interrogation' | 'case_summary' | 'ending';

export type SpyLocationId =
  | 'taisu_terrace'
  | 'herb_garden'
  | 'moying_library'
  | 'snow_sword_peak'
  | 'mirage_market'
  | 'feiyue_main_hall';

export interface SpyCharacterRole {
  id: CharacterId;
  faction: SpyFaction;
  locationId: SpyLocationId;
  spyTitle: string;
  spyAbility: string;
  initialTrust: number;
  /** 该角色在白昼可提供的特殊谍战协助类型 */
  assistType: 'alibi' | 'destroy_trace' | 'frame_rival' | 'intel' | 'poison_tool' | 'confide_ally' | 'interrogator';
  assistCost: number;
  assistLabel: string;
  assistDesc: string;
}

export interface EvidenceTrace {
  id: string;
  name: string;
  desc: string;
  /** 'trace' = 你留下的破绽（会被查案者拿来审你）；'alibi' = 你的脱罪/嫁祸证据 */
  kind: 'trace' | 'alibi' | 'frame' | 'secret';
  locationId: SpyLocationId;
  /** 若已被销毁或成功嫁祸给他人，则不再对你构成威胁 */
  neutralized?: boolean;
  framedTargetId?: CharacterId;
}

export interface NightApproachOption {
  id: string;
  title: string;
  styleLabel: string;
  desc: string;
  outcomeText: string;
  speakerId: CharacterId;
  speakerMood: MoodType;
  spiritStonesDelta: number;
  orthodoxCoverDelta: number;
  demonicTrustDelta: number;
  /** 产生的现场破绽 */
  generatedTraces: Omit<EvidenceTrace, 'neutralized'>[];
  /** 直接获得的有利证据或把柄 */
  gainedEvidence?: Omit<EvidenceTrace, 'neutralized'>[];
  /** 涉及角色信任变化 */
  trustDeltas?: Partial<Record<CharacterId, number>>;
  /** 是否触发暗中反水标记 */
  isDoubleCross?: boolean;
}

export interface SpyCaseDef {
  index: number;
  id: string;
  title: string;
  subtitle: string;
  bgUrl: string;
  briefingSpeakerId: CharacterId;
  briefingText: string;
  approaches: NightApproachOption[];
  interrogatorId: CharacterId;
  interrogationBgUrl: string;
  interrogationOpening: string;
  /** 本案审讯的关键弱点提示（用于引导玩家思考话术） */
  interrogationHint: string;
  /** 离线兜底策略话术选项 */
  offlineTactics: Array<{
    id: string;
    label: string;
    speech: string;
    tacticType: 'bluff' | 'frame' | 'emotion' | 'confess';
  }>;
}

export interface InterrogationMessage {
  id: string;
  role: 'interrogator' | 'player' | 'system';
  text: string;
  mood?: MoodType;
  innerThought?: string;
  evidenceUsedName?: string;
}

export interface InterrogationState {
  caseIndex: number;
  interrogatorId: CharacterId;
  round: number;
  maxRounds: number;
  suspicion: number; // 0-100，达到 100 当场暴露
  persuasion: number; // 0-100，达到 100 当场过关
  mood: MoodType;
  messages: InterrogationMessage[];
  activeTraceIds: string[];
  usedEvidenceIds: string[];
  resolved?: 'passed' | 'exposed' | 'defected';
}

export interface SpyEndingDef {
  id: string;
  title: string;
  subtitle: string;
  grade: 'S' | 'A' | 'B' | 'BE';
  speakerId: CharacterId;
  bgUrl: string;
  epilogue: string;
}

export interface SpyGameState {
  phase: SpyPhase;
  caseIndex: number;
  day: number;
  ap: number;
  maxAp: number;
  spiritStones: number;
  /** 正道清白度（0-100，越低越容易被盯上） */
  orthodoxCover: number;
  /** 魔宫信任度（0-100，过低会被魔宫怀疑叛变） */
  demonicTrust: number;
  /** 是否已向正道暗中反水交底 */
  hasDefectedToOrthodox: boolean;
  /** 当前选中的白昼地点 */
  activeLocation: SpyLocationId;
  /** 全部 21 位角色的信任度 */
  trustMap: Record<CharacterId, number>;
  /** 破绽与证据袋 */
  evidences: EvidenceTrace[];
  /** 已买通/可作证的角色 ID */
  alibiWitnessIds: CharacterId[];
  /** 已被成功嫁祸的替罪羊 ID */
  framedCharacterIds: CharacterId[];
  /** 本局关键行为日志（注入 AI 审讯上下文） */
  actionLedger: string[];
  /** 当前案件选择的潜伏手法 */
  currentApproachId: string | null;
  /** 当前潜伏行动结果播报 */
  nightOutcome: {
    speakerId: CharacterId;
    mood: MoodType;
    text: string;
  } | null;
  /** 当前审讯状态 */
  interrogation: InterrogationState | null;
  /** 案件阶段小结 */
  caseSummaryText: string | null;
  /** 最终结局 */
  endingId: string | null;
}
