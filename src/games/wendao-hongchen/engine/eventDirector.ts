import { CHAPTERS, ENDINGS } from '../data/chapters';
import { CHARACTER_DEFS } from '../data/characters';
import { STORY_EVENTS } from '../data/events';
import { ITEM_CATALOG } from '../data/items';
import { getStageMaxCultivation, REALMS } from '../data/world';
import type { CharacterId, MoodType, StoryEventDef, XiuxianSaveState } from '../types';

export interface ParsedStoryState {
  deltas?: {
    cultivation?: number;
    spiritStones?: number;
    mindset?: number;
    relation?: Partial<Record<CharacterId, number>>;
  };
  alignmentDelta?: {
    righteous?: number;
    cunning?: number;
    romantic?: number;
  };
  activeCharacterId?: CharacterId;
  mood?: MoodType;
  location?: string;
  newFact?: string;
  impressionUpdate?: Partial<Record<CharacterId, string>>;
  branchTag?: string;
  grantItem?: { itemId: string; count?: number; reason?: string } | null;
  choices?: string[];
}

export interface ParsedChatState {
  mood?: MoodType;
  relationDelta?: number;
  innerThought?: string;
  impressionUpdate?: string;
  newFact?: string;
  grantItem?: { itemId: string; count?: number; reason?: string } | null;
}

const VALID_MOODS: MoodType[] = ['neutral', 'happy', 'shy', 'worried', 'angry', 'surprised'];

export function sanitizeMood(mood?: string): MoodType {
  return VALID_MOODS.includes(mood as MoodType) ? (mood as MoodType) : 'neutral';
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

/**
 * 声明式事件导演调度器：按优先级筛选当前最契合的剧情事件
 */
export function pickNextStoryEvent(state: XiuxianSaveState): StoryEventDef | null {
  const { meta, player, characters, worldFlags, story } = state;

  const candidates = STORY_EVENTS.filter((ev) => {
    if (ev.chapter > story.chapter + 1) return false;
    const lastTurn = story.triggeredEvents[ev.id];
    if (!ev.repeatable && lastTurn !== undefined) return false;
    if (ev.repeatable && lastTurn !== undefined && ev.cooldownTurns) {
      if (meta.turnCount - lastTurn < ev.cooldownTurns) return false;
    }

    const c = ev.conditions;
    if (c.minTurn !== undefined && meta.turnCount < c.minTurn) return false;
    if (c.minRealm !== undefined && player.realmIndex < c.minRealm) return false;
    if (c.requiredFlags?.some((f) => !worldFlags[f])) return false;
    if (c.forbiddenFlags?.some((f) => Boolean(worldFlags[f]))) return false;

    if (c.minRelation) {
      for (const [cid, minVal] of Object.entries(c.minRelation)) {
        const cur = characters[cid as CharacterId]?.relation ?? 0;
        if (cur < (minVal ?? 0)) return false;
      }
    }
    if (c.maxRelation) {
      for (const [cid, maxVal] of Object.entries(c.maxRelation)) {
        const cur = characters[cid as CharacterId]?.relation ?? 0;
        if (cur > (maxVal ?? 0)) return false;
      }
    }
    return true;
  });

  if (!candidates.length) return null;
  candidates.sort((a, b) => b.priority - a.priority);
  return candidates[0];
}

export function advanceGameTime(player: XiuxianSaveState['player']): XiuxianSaveState['player'] {
  const next = { ...player };
  if (next.phase === 'early') {
    next.phase = 'mid';
  } else if (next.phase === 'mid') {
    next.phase = 'late';
  } else {
    next.phase = 'early';
    next.month += 1;
    if (next.month > 12) {
      next.month = 1;
      next.year += 1;
      next.lifespan = Math.max(0, next.lifespan - 1);
    }
  }
  return next;
}

export function appendFactLedger(ledger: string[], newFact?: string): string[] {
  const trimmed = newFact?.trim();
  if (!trimmed) return ledger;
  if (ledger.includes(trimmed)) return ledger;
  const next = [...ledger, trimmed];
  return next.slice(-15);
}

export function evaluateChapterProgress(state: XiuxianSaveState): number {
  const cur = CHAPTERS.find((c) => c.chapter === state.story.chapter);
  if (!cur || state.story.chapter >= CHAPTERS.length) return state.story.chapter;
  const flagsOk = cur.requiredFlagsToAdvance.every((f) => Boolean(state.worldFlags[f]));
  if (flagsOk && state.meta.turnCount >= cur.minTurnToAdvance) {
    return state.story.chapter + 1;
  }
  return state.story.chapter;
}

export function evaluateEnding(state: XiuxianSaveState): string | undefined {
  if (state.player.lifespan <= 0) return ENDINGS.ending_fallen.id;
  if (!state.worldFlags.defeated_mirage_elder) return undefined;

  // 优先匹配已结契且关系最高的道侣结局
  const romances: Array<{ id: CharacterId; ending: string }> = [
    { id: 'shen_yanqiu', ending: 'ending_shen' },
    { id: 'jiang_zhiwei', ending: 'ending_jiang' },
    { id: 'xie_fuguang', ending: 'ending_xie' },
    { id: 'pei_shuying', ending: 'ending_pei' },
    { id: 'yun_qingluo', ending: 'ending_yun' },
  ];

  const bonded = romances
    .filter((r) => state.characters[r.id].daoCompanion)
    .sort((a, b) => state.characters[b.id].relation - state.characters[a.id].relation);

  if (bonded.length > 0) return bonded[0].ending;
  return ENDINGS.ending_ascension.id;
}

export function grantInventoryItem(
  inventory: XiuxianSaveState['inventory'],
  itemId: string,
  count = 1,
): { inventory: XiuxianSaveState['inventory']; addedName: string | null } {
  const def = ITEM_CATALOG[itemId];
  if (!def) return { inventory, addedName: null };
  const safeCount = clamp(count, 1, 3);
  const existing = inventory.find((i) => i.itemId === itemId);
  const next = existing
    ? inventory.map((i) => (i.itemId === itemId ? { ...i, count: i.count + safeCount } : i))
    : [...inventory, { itemId, count: safeCount }];
  return { inventory: next, addedName: `${def.name} ×${safeCount}` };
}

export function attemptBreakthrough(player: XiuxianSaveState['player']): {
  player: XiuxianSaveState['player'];
  success: boolean;
  isMajor: boolean;
  message: string;
} {
  if (player.cultivation < player.maxCultivation) {
    return {
      player,
      success: false,
      isMajor: false,
      message: '当前修为尚未圆满，仍需潜心吐纳积蓄灵力。',
    };
  }

  // 小阶突破
  if (player.realmStage < 3) {
    const nextStage = player.realmStage + 1;
    const overflow = Math.max(0, player.cultivation - player.maxCultivation);
    const nextMax = getStageMaxCultivation(player.realmIndex, nextStage);
    const nextPlayer = {
      ...player,
      realmStage: nextStage,
      cultivation: Math.min(overflow, Math.floor(nextMax * 0.4)),
      maxCultivation: nextMax,
      lifespan: player.lifespan + 4,
      mindset: clamp(player.mindset + 4, 0, 100),
    };
    return {
      player: nextPlayer,
      success: true,
      isMajor: false,
      message: `灵台澄明，水到渠成晋入「${REALMS[nextPlayer.realmIndex].name}${['初期', '中期', '后期', '圆满'][nextStage]}」，寿元 +4 年！`,
    };
  }

  // 大境界渡劫
  if (player.realmIndex >= REALMS.length - 1) {
    return {
      player,
      success: false,
      isMajor: true,
      message: '你已登临化神圆满，只待太素星台终局之日破界飞升！',
    };
  }

  const chance = Math.min(0.95, 0.45 + player.mindset * 0.0055);
  const rolled = Math.random();
  if (rolled <= chance) {
    const nextRealm = player.realmIndex + 1;
    const realmInfo = REALMS[nextRealm];
    const nextMax = getStageMaxCultivation(nextRealm, 0);
    const nextPlayer = {
      ...player,
      realmIndex: nextRealm,
      realmStage: 0,
      cultivation: 0,
      maxCultivation: nextMax,
      lifespan: player.lifespan + realmInfo.lifespanGain,
      mindset: clamp(player.mindset + 8, 0, 100),
    };
    return {
      player: nextPlayer,
      success: true,
      isMajor: true,
      message: `九霄星雷散去，你成功渡劫踏入「${realmInfo.name}初期」！寿元暴涨 +${realmInfo.lifespanGain} 年，神识与战力大幅跃升！`,
    };
  }

  const nextPlayer = {
    ...player,
    cultivation: Math.floor(player.maxCultivation * 0.78),
    mindset: clamp(player.mindset - 12, 0, 100),
    lifespan: Math.max(1, player.lifespan - 1),
  };
  return {
    player: nextPlayer,
    success: false,
    isMajor: true,
    message: '渡劫关头心魔暗生，你急忙收束灵力稳住根基，修为小幅回落，建议服用护心丹或与道侣传音平复心境后再试。',
  };
}

/**
 * 离线兜底剧情演绎（未配置 API Key 时也可流畅推进四幕主线与红颜剧情）
 */
export function generateOfflineStoryFallback(
  state: XiuxianSaveState,
  action: string,
  event: StoryEventDef | null,
): { narrative: string; parsed: ParsedStoryState } {
  if (event) {
    const cid = event.characterId ?? state.story.activeCharacterId;
    return {
      narrative: event.offlineNarrative,
      parsed: {
        deltas: {
          cultivation: 18,
          spiritStones: 8,
          mindset: 3,
          relation: { [cid]: 6 },
        },
        activeCharacterId: cid,
        mood: event.type === 'romance' ? 'shy' : 'neutral',
        location: event.location,
        newFact: event.factToRecord ?? '',
        choices: event.offlineChoices,
      },
    };
  }

  const cid = state.story.activeCharacterId;
  const def = CHARACTER_DEFS[cid];
  const narrative = `你在${state.story.location}践行「${action}」。云海随星潮轻涌，识海中的太素星屑微微发热，令你吐纳灵气的效率胜过平日。不远处${def.name}正巧经过，见你神情专注，便驻足与你低语片刻，交换了几句修行心得。（提示：右上角配置本地大模型后，AI 将根据你的自由回答生成千人千面的动态剧情与对话。）`;

  return {
    narrative,
    parsed: {
      deltas: {
        cultivation: 22,
        spiritStones: 10,
        mindset: 3,
        relation: { [cid]: 4 },
      },
      activeCharacterId: cid,
      mood: 'happy',
      location: state.story.location,
      choices: [
        `留在${state.story.location}继续吐纳打坐`,
        `约${def.name}同去云崖夜市逛逛`,
        '前往听雪剑坪切磋演武',
      ],
    },
  };
}
