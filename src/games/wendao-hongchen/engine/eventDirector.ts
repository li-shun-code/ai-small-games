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
  spiritStonesDelta?: number;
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

const CHARACTER_SIGNATURE_GIFTS: Record<CharacterId, string[]> = {
  shen_yanqiu: ['sword_rubbing', 'frost_lotus', 'ningqi_pill'],
  jiang_zhiwei: ['ningqi_pill', 'ningxing_tea', 'star_fruit'],
  xie_fuguang: ['mirage_jade', 'spirit_wine', 'huxin_pill'],
  pei_shuying: ['thunder_talisman', 'spirit_wine', 'phoenix_feather'],
  yun_qingluo: ['huxin_pill', 'ancient_star_scroll', 'ningxing_tea'],
  murong_fei: ['spirit_wine', 'star_fruit', 'ningxing_dew'],
  su_wanxing: ['thunder_talisman', 'ningqi_pill', 'star_fruit'],
  taisu_zhenren: ['ningqi_pill', 'huxin_pill', 'ancient_star_scroll'],
  gu_changfeng: ['huxin_pill', 'ningxing_tea', 'ningqi_pill'],
  lu_hanzhou: ['sword_rubbing', 'ningqi_pill', 'spirit_wine'],
  bai_zhi: ['ningxing_tea', 'ningqi_pill', 'frost_lotus'],
  pei_lie: ['spirit_wine', 'thunder_talisman', 'ningqi_pill'],
  xiao_chen: ['huxin_pill', 'mirage_jade', 'ningqi_pill'],
  jiu_niang: ['spirit_wine', 'ningxing_tea', 'star_fruit'],
  mo_xuanzi: ['ancient_star_scroll', 'thunder_talisman', 'huxin_pill'],
};

/**
 * 离线智能传音回复：支持聊天加好感、真实赠礼反应、以及向 NPC 讨要丹药/灵物/灵石并真实入包
 */
export function generateOfflineChatReply(
  state: XiuxianSaveState,
  characterId: CharacterId,
  userMessage: string,
  giftItemId?: string,
): { replyText: string; parsed: ParsedChatState } {
  const def = CHARACTER_DEFS[characterId];
  const rt = state.characters[characterId];
  const msg = userMessage.trim();
  const canGiftBack = state.meta.turnCount - rt.lastGiftTurn >= 2 && rt.relation >= 10;

  // 1. 玩家从纳戒赠礼
  if (giftItemId && ITEM_CATALOG[giftItemId]) {
    const giftItem = ITEM_CATALOG[giftItemId];
    const isFav = def.favoriteItems.includes(giftItemId);
    const isDisliked = def.dislikedItems.includes(giftItemId);
    if (isFav) {
      const shouldReciprocate = canGiftBack && rt.relation >= 25;
      const backId = CHARACTER_SIGNATURE_GIFTS[characterId]?.[0] ?? 'ningqi_pill';
      const backDef = ITEM_CATALOG[backId];
      return {
        replyText: shouldReciprocate && backDef
          ? `“你竟特意把【${giftItem.name}】送我？……难为你费心了。这件【${backDef.name}】你也收进纳戒吧，算我回礼。”`
          : `“这件【${giftItem.name}】正合我心意！……你这家伙看着不着调，心思倒细得很。”`,
        parsed: {
          mood: 'shy',
          relationDelta: 10,
          innerThought: '他竟记得我喜欢这物件，心里有点暖。',
          grantItem: shouldReciprocate && backDef ? { itemId: backId, count: 1, reason: '红颜回礼' } : null,
        },
      };
    }
    if (isDisliked) {
      return {
        replyText: `“【${giftItem.name}】……虽然不是我平日惯用的东西，但既是你一片心意，我便姑且收下了。”`,
        parsed: {
          mood: 'worried',
          relationDelta: 2,
          innerThought: '送礼之前好歹打听下我的喜好啊……',
        },
      };
    }
    return {
      replyText: `“多谢你送来的【${giftItem.name}】，正好派得上用场。你也别总只顾着送我，自己修行也要留着些。”`,
      parsed: {
        mood: 'happy',
        relationDelta: 6,
        innerThought: '这份心意我记下了。',
      },
    };
  }

  // 2. 玩家通过聊天向 NPC 要东西 / 讨要灵石或丹药
  const askPattern = /(给点|给我|送我|要点|要个|要颗|要一|借点|借我|来点|来颗|讨要|讨点|赐我|赏点|赞助|打赏|见面礼|匀我|分我|有没有.*(丹|茶|莲|果|符|酒|石|宝|拓片|残卷|东西|礼物)|能.*给.*(丹|茶|莲|果|符|酒|石|宝|东西))/;
  if (askPattern.test(msg)) {
    if (rt.relation < 10) {
      return {
        replyText: `“咱俩才刚混个脸熟，开口就管我要东西？多陪我聊聊天或帮宗门办几件实事，好感到 10 以上再说吧！”`,
        parsed: {
          mood: 'surprised',
          relationDelta: 1,
          innerThought: '脸皮倒是不薄，不过挺有意思。',
        },
      };
    }
    if (!canGiftBack) {
      return {
        replyText: `“刚给过你东西没多久，纳戒都还没捂热呢！过两回合再找我讨吧，先把上次的用完。”`,
        parsed: {
          mood: 'happy',
          relationDelta: 2,
          innerThought: '这家伙真是把我的纳戒当自家库房了。',
        },
      };
    }

    // 明确讨要灵石
    if (/灵石|盘缠|钱|花销|经费/.test(msg)) {
      const stones = rt.relation >= 45 ? 55 : 35;
      return {
        replyText: `“手头紧了？拿去吧，这 ${stones} 枚灵石先应急，可别全拿去云崖夜市赌石挥霍了！”`,
        parsed: {
          mood: 'happy',
          relationDelta: 3,
          spiritStonesDelta: stones,
          innerThought: '能帮到他一点也是好事。',
        },
      };
    }

    // 优先匹配玩家明确点名的物品
    const catalogEntries = Object.values(ITEM_CATALOG);
    const explicitlyMentioned = catalogEntries.find(
      (it) =>
        msg.includes(it.name) ||
        (it.id === 'ningqi_pill' && /凝气丹|丹药|灵丹/.test(msg)) ||
        (it.id === 'huxin_pill' && /护心丹/.test(msg)) ||
        (it.id === 'ningxing_tea' && /灵茶|凝星茶/.test(msg)) ||
        (it.id === 'frost_lotus' && /冰莲/.test(msg)) ||
        (it.id === 'sword_rubbing' && /拓片|剑谱|剑意/.test(msg)) ||
        (it.id === 'spirit_wine' && /酒|醉仙酿/.test(msg)) ||
        (it.id === 'star_fruit' && /灵果/.test(msg)) ||
        (it.id === 'thunder_talisman' && /引雷符|雷符|符箓/.test(msg)) ||
        (it.id === 'ningxing_dew' && /凝星露/.test(msg)) ||
        (it.id === 'ancient_star_scroll' && /残卷|星轨/.test(msg)),
    );

    const sigList = CHARACTER_SIGNATURE_GIFTS[characterId] ?? ['ningqi_pill', 'ningxing_tea'];
    let chosenId = explicitlyMentioned?.id ?? sigList[state.meta.turnCount % sigList.length];
    const chosenDef = ITEM_CATALOG[chosenId];
    if (chosenDef && chosenDef.rarity === 'epic' && rt.relation < 40) {
      chosenId = sigList.find((id) => ITEM_CATALOG[id]?.rarity !== 'epic') ?? 'ningqi_pill';
    }
    const finalItem = ITEM_CATALOG[chosenId] ?? ITEM_CATALOG.ningqi_pill;

    return {
      replyText: `“真拿你没办法，谁让我正好随身带着呢？这件【${finalItem.name}】给你了，快收进纳戒别弄丢了！”`,
      parsed: {
        mood: rt.relation >= 35 ? 'shy' : 'happy',
        relationDelta: 3,
        innerThought: '看他开心的样子，送出去也值了。',
        grantItem: { itemId: finalItem.id, count: 1, reason: '传音讨要获赠' },
      },
    };
  }

  // 3. 冒犯 / 挑衅检测
  if (/(滚|讨厌|闭嘴|丑|废物|笨蛋|烦人|离我远点)/.test(msg)) {
    return {
      replyText: `“哼，说话如此不客气，你今日是不是修炼走火入魔了？自己冷静冷静再来传音吧。”`,
      parsed: {
        mood: 'angry',
        relationDelta: -4,
        innerThought: '真是气人！',
      },
    };
  }

  // 4. 夸赞 / 关心 / 撩拨检测
  if (/(喜欢|好看|漂亮|美|厉害|辛苦|想你|陪你|多谢|谢谢|保重|约会|道侣|一起|真棒|贴心|可爱|温柔)/.test(msg)) {
    return {
      replyText: def.isRomance
        ? `“……突然说这些做什么，叫人听了耳根都发烫。不过，能收到你的传音，我今日心情确实好了许多。”`
        : `“哈哈，${state.player.name}你这张嘴真是越来越会说话了！有空常来坐坐，咱们把酒论道。”`,
      parsed: {
        mood: def.isRomance ? 'shy' : 'happy',
        relationDelta: 6,
        innerThought: '听他这么说，心里竟有些雀跃。',
      },
    };
  }

  // 5. 常规日常传音（稳定加好感）
  const casualReplies = [
    `“刚收完剑势便见玉简亮了。${state.player.name}，你近来修行可有遇到瓶颈？若有需要，只管开口。”`,
    `“难得你主动传音来找我闲聊。九霄近来星潮涌动，你外出历练记得多备几颗丹药在纳戒里。”`,
    `“听你说话总带着几分奇思妙想，倒让枯燥的宗门日子有趣了不少。下次见面再细聊吧。”`,
  ];
  return {
    replyText: casualReplies[state.meta.turnCount % casualReplies.length],
    parsed: {
      mood: 'happy',
      relationDelta: 4,
      innerThought: '跟他聊天总觉得轻松自在。',
    },
  };
}
