import { CHARACTER_DEFS } from '../data/characters';
import { ITEM_CATALOG } from '../data/items';
import { MAP_SCENE_BY_ID } from '../data/mainQuests';
import type { CharacterId, CharacterRuntimeState, MoodType, SceneId, XiuxianSaveState } from '../types';

export type RelationshipStageId = 'stranger' | 'acquaintance' | 'trusted' | 'devoted' | 'dao_companion';

export interface RelationshipStageDef {
  id: RelationshipStageId;
  label: string;
  minRelation: number;
  desc: string;
}

export const RELATIONSHIP_STAGES: RelationshipStageDef[] = [
  { id: 'stranger', label: '初识', minRelation: 0, desc: '萍水相逢，尚存戒备' },
  { id: 'acquaintance', label: '相熟', minRelation: 25, desc: '同门论道，往来渐密' },
  { id: 'trusted', label: '信任', minRelation: 50, desc: '可托后背，共赴险地' },
  { id: 'devoted', label: '倾心', minRelation: 75, desc: '情愫暗生，心照不宣' },
  { id: 'dao_companion', label: '道侣', minRelation: 85, desc: '山海同契，共求长生' },
];

export interface HeroinePersonaProfile {
  domainLabel: string;
  preferredTopics: RegExp;
  stageGateFlag?: string;
  stageGateHint: string;
}

/** 关键红颜差异化定位与进阶门禁：高阶关系不仅看数值，也需经历对应玩法/剧情事件 */
export const HEROINE_PROFILES: Partial<Record<CharacterId, HeroinePersonaProfile>> = {
  shen_yanqiu: {
    domainLabel: '剑道与护法',
    preferredTopics: /(剑|剑意|切磋|宗门|正道|大比|星台)/,
    stageGateFlag: 'q8_done',
    stageGateHint: '需共历外门试炼并扬名太素（完成前八幕或山海誓约），方能由倾心进阶道侣',
  },
  jiang_zhiwei: {
    domainLabel: '丹道与医术',
    preferredTopics: /(丹|药|炉|草|火候|星露|解毒)/,
    stageGateFlag: 'q2_pill_refined',
    stageGateHint: '需在百草悬圃亲手依丹方开炉炼丹，方能解锁高阶丹道信赖',
  },
  xie_fuguang: {
    domainLabel: '商贸与奇珍',
    preferredTopics: /(商|灵石|拍卖|坊市|宝鼎|赌石|生意)/,
    stageGateFlag: 'q3_bought_item',
    stageGateHint: '需在云崖坊市或珍宝阁并肩交易识宝，方能赢得商盟大小姐托心',
  },
  pei_shuying: {
    domainLabel: '剑雪与探秘',
    preferredTopics: /(寒潭|秘境|剑雪|古阵|破局|黑蛟)/,
    stageGateFlag: 'slain_abyss_flood_dragon',
    stageGateHint: '需于寒潭秘境并肩斩蛟破局，方能令冷傲剑痴真正倾心',
  },
  yun_qingluo: {
    domainLabel: '星象与传承',
    preferredTopics: /(星盘|星象|修行|破境|大道|幽微)/,
    stageGateFlag: 'q3_done',
    stageGateHint: '需启封太素星盘第一重并同参星轨，方能步入深度共修',
  },
  murong_fei: {
    domainLabel: '魔宫与正邪',
    preferredTopics: /(魔宫|绯月|正邪|胆识|赌|妖火|竹林)/,
    stageGateFlag: 'subdued_nine_tail_fox',
    stageGateHint: '需于迷雾竹林正面交锋并展现过人胆魄，方能令魔宫圣女另眼相看',
  },
  shang_zhuohua: {
    domainLabel: '魔尊与道心',
    preferredTopics: /(魔尊|大道|金丹|星渊|苍生|长生)/,
    stageGateFlag: 'q10_feiyue_talked',
    stageGateHint: '需踏入金丹并孤身赴绯月大殿当面论道，方能获魔尊平等相待',
  },
};

export function evaluateRelationshipStage(
  charId: CharacterId,
  rt: CharacterRuntimeState | undefined,
  worldFlags: Record<string, boolean | number | string>,
): { stage: RelationshipStageDef; gateMet: boolean; nextHint: string } {
  const rel = rt?.relation ?? 0;
  const profile = HEROINE_PROFILES[charId];
  const gateMet = !profile?.stageGateFlag || Boolean(worldFlags[profile.stageGateFlag]);

  if (rt?.daoCompanion) {
    return { stage: RELATIONSHIP_STAGES[4], gateMet: true, nextHint: '已结山海道侣之契，双修与护道增益全开' };
  }
  if (rel >= 75) {
    return {
      stage: RELATIONSHIP_STAGES[3],
      gateMet,
      nextHint: gateMet ? '可在剑雪峰许下山海誓约结为道侣' : (profile?.stageGateHint ?? '需完成专属羁绊剧情'),
    };
  }
  if (rel >= 50) {
    return { stage: RELATIONSHIP_STAGES[2], gateMet, nextHint: `情缘达 75 步入「倾心」${profile ? `（擅长：${profile.domainLabel}）` : ''}` };
  }
  if (rel >= 25) {
    return { stage: RELATIONSHIP_STAGES[1], gateMet, nextHint: '情缘达 50 步入「信任」，可解锁更多当面论道与救急相助' };
  }
  return { stage: RELATIONSHIP_STAGES[0], gateMet, nextHint: '当面论道、赠礼或并肩完成剧情至情缘 25 步入「相熟」' };
}

/** 记录角色轻量长期记忆（上限 8 条，随存档持久化，无需向量库） */
export function appendCharacterMemory(
  memories: string[] | undefined,
  note: string,
): string[] {
  const clean = note.trim();
  if (!clean) return memories ?? [];
  const list = memories ?? [];
  if (list[list.length - 1] === clean) return list;
  return [...list.filter((m) => m !== clean), clean].slice(-8);
}

/** 生成仅供当前对话角色使用的精准上下文记忆，控制 Token 消耗 */
export function buildCharacterMemoryContext(
  state: XiuxianSaveState,
  charId: CharacterId,
): string {
  const def = CHARACTER_DEFS[charId];
  const rt = state.characters[charId];
  if (!def || !rt) return '';
  const { stage, gateMet } = evaluateRelationshipStage(charId, rt, state.worldFlags);
  const profile = HEROINE_PROFILES[charId];
  const memories = (rt.memoryNotes ?? []).slice(-6);
  return [
    `【角色固定设定】${def.name}（${def.title}），性格：${def.personality}；底线：${def.bottomLine ?? '重诺守礼'}`,
    `【当前关系】阶段：${stage.label}（好感 ${rt.relation}/100，${rt.daoCompanion ? '已结道侣' : gateMet ? '专属机缘已成' : '专属机缘未成'}）${profile ? `；擅长领域：${profile.domainLabel}` : ''}`,
    `【近期印象】${rt.impressionSummary}`,
    memories.length > 0 ? `【共同经历记忆】${memories.join('；')}` : '【共同经历记忆】初入九霄，尚待共历风波。',
  ].join('\n');
}

export interface StructuredAiIntent {
  intent: 'chat' | 'request_item' | 'request_stones' | 'praise' | 'offend';
  itemId?: string;
  count?: number;
  stones?: number;
  emotion?: MoodType;
}

export interface ArbitratedIntentResult {
  allowed: boolean;
  reason?: string;
  grantItem?: { itemId: string; count: number; reason: string };
  spiritStonesDelta?: number;
  relationDelta?: number;
  offended?: boolean;
}

const AI_WHITELIST_ITEMS = new Set(['healing_powder', 'spirit_tea', 'star_herb', 'spirit_talisman', 'ningqi_pill']);

/**
 * 确定性游戏引擎裁决 AI 结构化意图：
 * AI 只负责表达与意图提取，引擎统一校验同场景、好感门槛、冷却、白名单与数量上限，杜绝数值失控。
 */
export function parseAndArbitrateAiIntent(
  rawText: string,
  state: XiuxianSaveState,
  charId: CharacterId,
  activeSceneId: SceneId | null,
): { cleanText: string; intent: StructuredAiIntent | null; arbitration: ArbitratedIntentResult } {
  const match = rawText.match(/\[INTENT\]([\s\S]*?)\[\/INTENT\]/);
  const cleanText = rawText.replace(/\[INTENT\][\s\S]*?\[\/INTENT\]/g, '').trim();
  if (!match) {
    return { cleanText, intent: null, arbitration: { allowed: true } };
  }

  let parsed: StructuredAiIntent | null = null;
  try {
    parsed = JSON.parse(match[1].trim()) as StructuredAiIntent;
  } catch {
    return { cleanText, intent: null, arbitration: { allowed: false, reason: '意图格式无效' } };
  }

  const def = CHARACTER_DEFS[charId];
  const rt = state.characters[charId];
  if (!def || !rt) {
    return { cleanText, intent: parsed, arbitration: { allowed: false, reason: '角色不存在' } };
  }

  // 1. 必须同场景当面交互
  const scene = activeSceneId ? MAP_SCENE_BY_ID[activeSceneId] : null;
  const inSameScene = Boolean(scene && (scene.residents.includes(charId) || def.homeScene === activeSceneId));
  if (!inSameScene && activeSceneId !== null) {
    return { cleanText, intent: parsed, arbitration: { allowed: false, reason: '未在同场景当面交谈，拒绝物品或灵石变动' } };
  }

  if (parsed.intent === 'request_item') {
    const canHelp = (rt.lastAskItemTurn ?? -99) + 3 <= state.meta.turnCount;
    if (rt.relation < 25 || !canHelp) {
      return { cleanText, intent: parsed, arbitration: { allowed: false, reason: '交情不足或求助冷却中' } };
    }
    const itemId = parsed.itemId && AI_WHITELIST_ITEMS.has(parsed.itemId) ? parsed.itemId : 'healing_powder';
    const count = Math.max(1, Math.min(2, Math.round(parsed.count ?? 1)));
    const item = ITEM_CATALOG[itemId];
    return {
      cleanText,
      intent: parsed,
      arbitration: {
        allowed: true,
        grantItem: item ? { itemId: item.id, count, reason: '当面应允救急相赠' } : undefined,
        relationDelta: 1,
      },
    };
  }

  if (parsed.intent === 'request_stones') {
    const canHelp = (rt.lastAskItemTurn ?? -99) + 3 <= state.meta.turnCount;
    if (rt.relation < 25 || !canHelp) {
      return { cleanText, intent: parsed, arbitration: { allowed: false, reason: '交情不足或求助冷却中' } };
    }
    const maxAllowed = rt.relation >= 60 ? 30 : 18;
    const stones = Math.max(5, Math.min(maxAllowed, Math.round(parsed.stones ?? 15)));
    return {
      cleanText,
      intent: parsed,
      arbitration: { allowed: true, spiritStonesDelta: stones, relationDelta: 1 },
    };
  }

  if (parsed.intent === 'offend') {
    return {
      cleanText,
      intent: parsed,
      arbitration: { allowed: true, relationDelta: -6, offended: true },
    };
  }

  if (parsed.intent === 'praise') {
    return {
      cleanText,
      intent: parsed,
      arbitration: { allowed: true, relationDelta: 3 },
    };
  }

  return { cleanText, intent: parsed, arbitration: { allowed: true } };
}
