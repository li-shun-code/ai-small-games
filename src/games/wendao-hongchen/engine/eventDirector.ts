import { CHAPTERS, ENDINGS } from '../data/chapters';
import { CHARACTER_DEFS } from '../data/characters';
import { STORY_EVENTS } from '../data/events';
import { ITEM_CATALOG } from '../data/items';
import { getStageMaxCultivation, REALMS } from '../data/world';
import type { CharacterId, MoodType, StoryEventDef, XiuxianSaveState } from '../types';
import { HEROINE_PROFILES } from './relationshipEngine';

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
  offended?: boolean;
  grantItem?: { itemId: string; count?: number; reason?: string } | null;
}

const VALID_MOODS: MoodType[] = ['neutral', 'happy', 'shy', 'worried', 'angry', 'surprised'];

export function sanitizeMood(mood?: string): MoodType {
  return VALID_MOODS.includes(mood as MoodType) ? (mood as MoodType) : 'neutral';
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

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

  const romances: Array<{ id: CharacterId; ending: string }> = [
    { id: 'shen_yanqiu', ending: 'ending_shen' },
    { id: 'jiang_zhiwei', ending: 'ending_jiang' },
    { id: 'xie_fuguang', ending: 'ending_xie' },
    { id: 'pei_shuying', ending: 'ending_pei' },
    { id: 'yun_qingluo', ending: 'ending_yun' },
  ];

  const bonded = romances
    .filter((r) => state.characters[r.id]?.daoCompanion)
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
      message: '当前修为尚未圆满，仍需潜心闭关或历练积蓄灵力。',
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
      message: `九霄星雷散去，你成功渡劫踏入「${realmInfo.name}初期」！寿元暴涨 +${realmInfo.lifespanGain} 年，气血与战力大幅跃升！`,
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
    message: '渡劫关头心魔暗生，你急忙收束灵力稳住根基，修为小幅回落，建议服用护心丹或寻红颜当面论道平复心境后再试。',
  };
}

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
  const narrative = `你在${state.story.location}践行「${action}」。云海随星潮轻涌，怀中太素星盘微微发热，令你吐纳灵气的效率胜过平日。不远处${def.name}正巧经过，见你神情专注，便驻足与你低语片刻，交换了几句修行心得。`;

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
        `留在${state.story.location}继续闭关吐纳`,
        `与${def.name}细谈近来四宗风波`,
        '前往听雪剑坪切磋演武',
      ],
    },
  };
}

// 求助封顶白名单：仅日常基础补给，绝不给神兵/功法/破境丹
const MODEST_REQUEST_ITEMS = ['healing_powder', 'mana_pill', 'ningqi_pill', 'ningxing_tea'] as const;

/**
 * 离线当面交谈回复：
 * 1) 严格人物底线检测（冒犯/轻浮/强索 -> 扣好感并触发闭门不见冷落期）
 * 2) 求助冷却与封顶（仅限基础补给或 15~30 灵石，不可刷神兵/破境丹）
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
  const canGrantModest = state.meta.turnCount - rt.lastGiftTurn >= 3 && rt.relation >= 25;

  // 1. 玩家从纳戒当面赠礼
  if (giftItemId && ITEM_CATALOG[giftItemId]) {
    const giftItem = ITEM_CATALOG[giftItemId];
    const isFav = def.favoriteItems.includes(giftItemId);
    const isDisliked = def.dislikedItems.includes(giftItemId);
    if (isFav) {
      const shouldReciprocate = canGrantModest && rt.relation >= 35;
      const backId = MODEST_REQUEST_ITEMS[state.meta.turnCount % MODEST_REQUEST_ITEMS.length];
      const backDef = ITEM_CATALOG[backId];
      return {
        replyText:
          shouldReciprocate && backDef
            ? `“你竟特意把【${giftItem.name}】亲手送来？难为你费心了。这件【${backDef.name}】你且收下，权作回礼。”`
            : `“这件【${giftItem.name}】正合我心意！……没想到你心思竟这般细腻。”`,
        parsed: {
          mood: 'shy',
          relationDelta: 10,
          innerThought: '他竟记得我喜爱此物，心头微暖。',
          grantItem: shouldReciprocate && backDef ? { itemId: backId, count: 1, reason: '红颜回礼' } : null,
        },
      };
    }
    if (isDisliked) {
      return {
        replyText: `“【${giftItem.name}】并非我平日所用之物，既是你亲手送来，姑且收下便是。”`,
        parsed: {
          mood: 'worried',
          relationDelta: 1,
          innerThought: '赠礼之前好歹打听下我的喜好……',
        },
      };
    }
    return {
      replyText: `“多谢你送来的【${giftItem.name}】，正好派得上用场。你自己修行也要留着些。”`,
      parsed: {
        mood: 'happy',
        relationDelta: 6,
        innerThought: '这份心意我记下了。',
      },
    };
  }

  // 2. 触犯底线 / 冒犯挑衅检测 -> 触发冷落期
  if (/(滚|讨厌|闭嘴|丑|废物|笨蛋|烦人|离我远点|抢你|威胁|强迫|脱衣服|无耻|下流)/.test(msg)) {
    return {
      replyText: `“放肆！${def.bottomLine ?? '莫要以为我好脾气。'}你今日言语无状，请回吧，这两旬不必再来见我！”`,
      parsed: {
        mood: 'angry',
        relationDelta: -10,
        offended: true,
        innerThought: '此人竟如此无礼，实在令人寒心！',
      },
    };
  }

  // 3. 玩家开口求助 / 讨要补给（封顶机制 + 防白嫖）
  const askPattern =
    /(给点|给我|送我|要点|要个|要颗|要一|借点|借我|来点|来颗|讨要|讨点|赐我|赏点|匀我|分我|有没有.*(丹|茶|药|石|宝|剑|功法)|能.*给.*(丹|茶|药|石|宝))/;
  if (askPattern.test(msg)) {
    // 企图索要神兵/功法/破境丹 -> 直接拒绝并轻度扣好感
    if (/(神兵|法宝|圣器|仙器|破境丹|筑基丹|金丹|功法|秘籍|丹炉|宝鼎)/.test(msg)) {
      return {
        replyText: `“此等重宝岂能随口讨要？修仙之路须凭自身机缘与苦修，莫要生出不劳而获之心！”`,
        parsed: {
          mood: 'angry',
          relationDelta: -4,
          offended: rt.relation < 20,
          innerThought: '胃口未免太大了些。',
        },
      };
    }
    if (rt.relation < 25) {
      return {
        replyText: `“你我交情尚浅，怎好张口便索取资粮？先多历练一番、彼此熟络了再说吧。”`,
        parsed: {
          mood: 'surprised',
          relationDelta: -2,
          innerThought: '才相识不久便开口索物，未免唐突。',
        },
      };
    }
    if (!canGrantModest) {
      return {
        replyText: `“前番才刚接济过你，修行资粮终究要靠自己去挣。若再反复索求，可别怪我闭门逐客。”`,
        parsed: {
          mood: 'worried',
          relationDelta: -3,
          offended: true,
          innerThought: '接连索要，实在消耗情分。',
        },
      };
    }

    if (/灵石|盘缠|花销/.test(msg)) {
      const stones = rt.relation >= 60 ? 30 : 18;
      return {
        replyText: `“手头拮据？这 ${stones} 枚下品灵石你先拿去应急，省着些用。”`,
        parsed: {
          mood: 'happy',
          relationDelta: 2,
          spiritStonesDelta: stones,
          innerThought: '暂解燃眉之急罢了。',
        },
      };
    }

    const chosenId = MODEST_REQUEST_ITEMS[state.meta.turnCount % MODEST_REQUEST_ITEMS.length];
    const finalItem = ITEM_CATALOG[chosenId] ?? ITEM_CATALOG.healing_powder;
    return {
      replyText: `“既是应急，这件【${finalItem.name}】你且收下吧，切记不可懈怠修行。”`,
      parsed: {
        mood: rt.relation >= 45 ? 'shy' : 'happy',
        relationDelta: 2,
        innerThought: '日常补给匀他一份倒也无妨。',
        grantItem: { itemId: finalItem.id, count: 1, reason: '当面救急相赠' },
      },
    };
  }

  // 3.5 悬疑主线「套话与松口」：玩家拿线索追问旧案/星盘/飞升秘密
  const clueProbePattern = /(星盘|飞升|旧案|三年前|师父|饲龙|引煞|铜铃|妹妹|剑魄|暗市|玉牌|血书|真相|秘密|牧仙)/;
  if (clueProbePattern.test(msg)) {
    const trusted = rt.relation >= 45;
    const clueReplies: Partial<Record<CharacterId, { guarded: string; open: string; thought: string }>> = {
      shen_yanqiu: {
        guarded: '“……你从何处听来的这些旧事？有些门中秘辛，炼气筑基的修为碰不得，莫要再追问了。”',
        open: '“十年前我亲手送妹妹登上星台飞升……若剑冢血书所言非虚，剑雪峰底日夜哀鸣的裂星剑魄，莫非真是她？师弟，若查到确证，务必第一个告诉我。”',
        thought: '他竟也在查星台旧案……难道当年的飞升真有蹊跷？',
      },
      jiang_zhiwei: {
        guarded: '“我、我只是个守药圃的丹修，三年前星台的事我什么都没看见！……你胸口若还疼，记得按时服我给的药粉。”',
        open: '“其实三年前你师父出事那夜，我起夜照料药田，亲眼见有执事长老提着染血星剑走出星台……是我胆小，三年来只敢偷偷替你配压制星煞的禁药。”',
        thought: '憋了三年的秘密，终究还是瞒不住他了。',
      },
      xie_fuguang: {
        guarded: '“呵呵，星盘与飞升的大买卖，可不是随口打听就能换来的情报。小道友，你拿什么与姐姐交换？”',
        open: '“实话告诉你吧，大长老逼我嫁给萧沉，是想拿沧溟星仪换太素星潮的免死牌。起初我确实想拿你当搅局的棋子，可现在……我不想看你死在星盘下。”',
        thought: '他看穿我最初的算计了，却还是肯站在我这边。',
      },
      pei_shuying: {
        guarded: '“别跟我提毁掉星盘的事！我烬火锻庭的百炼神炉就靠星盘地火撑着，你若动了星盘，我全宗传承怎么办？”',
        open: '“寒潭饲龙碑上的字我亲眼见了……若真要拿活人道果去喂龙，这地火我宁可不要！你若真有重铸星轨的法子，我烬火锻庭陪你赌这一局！”',
        thought: '一边是宗门传承，一边是九霄公道……真是两难。',
      },
      yun_qingluo: {
        guarded: '“天机不可轻泄。幽微斋的死卦曾指你为倾覆九霄的灾星，你此刻的每一个抉择，我都在看着。”',
        open: '“掌教曾命我寻机斩断你这枚变数，可我观星百年，从未见过像你这般明知死局仍敢逆天而行的人。这一次，我愿违逆师门替你改命。”',
        thought: '或许死卦所指的毁灭，毁的本就是那座吃人的旧阵。',
      },
      su_wanxing: {
        guarded: '“那、那块沧溟暗市玉牌的事我真不知情！三年前我只当是寻常修补阵纹的委托，你别这么看着我……”',
        open: '“对不起……三年前替蒙面长老修补星盘阵纹的人就是我。我查过底档，那道阵纹改完三日后你师父就出事了。无论你要毁阵还是重铸，我都豁出命帮你！”',
        thought: '说出来反而松了口气，哪怕他恨我，我也认了。',
      },
      murong_fei: {
        guarded: '“哟，太素宗的小乖乖也开始怀疑自家老底了？想知道百年前正道怎么把我们打成魔教的，拿点真本事来换呀。”',
        open: '“百年前我绯月一脉本也是名门正派，只因拒绝把宗门天骄送去填太素星盘的牧仙大阵，才被污成魔教！这回若能联手斩了那条老龙，正邪之名便由我们重写！”',
        thought: '终于有个太素弟子，肯睁眼看这百年谎言了。',
      },
    };
    const spec = clueReplies[characterId];
    return {
      replyText: spec
        ? trusted
          ? spec.open
          : spec.guarded
        : trusted
          ? `“此事牵连太素星盘百年隐秘，既已查到这一步，你务必万分小心——${def.secretHook}”`
          : `“……你打听的这些旧事干系太大，隔墙有耳，待你我交情更深些再谈吧。”`,
      parsed: {
        mood: trusted ? 'worried' : 'surprised',
        relationDelta: trusted ? 4 : 2,
        innerThought: spec?.thought ?? '他竟然已经查到了这一层……',
        newFact: trusted ? `当面追问${def.name}，获知其与星盘旧案相关的隐秘。` : '',
      },
    };
  }

  // 4. 夸赞 / 关心 / 倾诉（带角色专长偏好与同旬防刷衰减）
  const profile = HEROINE_PROFILES[characterId];
  const hitPreferredTopic = Boolean(profile?.preferredTopics.test(msg));
  const alreadyPraisedThisTurn = rt.lastPraiseTurn === state.meta.turnCount;

  if (
    hitPreferredTopic ||
    /(喜欢|好看|漂亮|美|厉害|辛苦|想你|陪你|多谢|谢谢|保重|道侣|一起|温柔|剑法|丹道|茶)/.test(msg)
  ) {
    if (alreadyPraisedThisTurn) {
      return {
        replyText: def.isRomance
          ? `“方才才听你说过这些甜言蜜语，嘴上功夫再好，也不如实打实把修为提上去呢。”`
          : `“好话听多了也腻，不如切磋两招或去多历练一番。”`,
        parsed: {
          mood: 'neutral',
          relationDelta: 1,
          innerThought: '同旬反复夸赞，诚意倒是淡了几分。',
        },
      };
    }
    const baseGain = hitPreferredTopic ? 7 : 4;
    return {
      replyText: hitPreferredTopic && profile
        ? `“难得你对【${profile.domainLabel}】也如此上心！既有同道之兴，往后大可多来与我细细切磋。”`
        : def.isRomance
          ? `“……当面说这些做什么，叫人耳根都微热了。不过，见你今日平安前来，我心下倒是安稳许多。”`
          : `“哈哈，${state.player.name}倒是愈发会说话了！闲暇时常来此处对坐论道。”`,
      parsed: {
        mood: def.isRomance ? 'shy' : 'happy',
        relationDelta: baseGain,
        innerThought: hitPreferredTopic ? '投其所好，彼此竟颇有共鸣。' : '听他这般言语，心里竟有些欢喜。',
      },
    };
  }

  // 5. 常规当面交谈（同旬重复闲聊收益衰减）
  const casualReplies = [
    `“刚收完剑势便见你登门。${state.player.name}，你近来经脉吐纳可还顺畅？修行最忌急躁。”`,
    `“九霄近来星潮涌动，外域妖兽频现，你出门历练记得多备几份金疮灵散与回灵丹。”`,
    `“难得你亲自走这一趟。坐下饮盏清茶，说说你近来在四宗的见闻吧。”`,
  ];
  return {
    replyText: casualReplies[state.meta.turnCount % casualReplies.length],
    parsed: {
      mood: 'happy',
      relationDelta: alreadyPraisedThisTurn ? 1 : 3,
      innerThought: '与他当面闲谈，倒觉轻松自在。',
    },
  };
}
