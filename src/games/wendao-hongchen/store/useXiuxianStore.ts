import { create } from 'zustand';
import { extractStructuredBlock, streamChatCompletion } from '@/core/llm';
import { sfx } from '@/core/sfx';
import {
  deleteSaveSlot,
  getSaveSlot,
  isLLMConfigured,
  listGameSaveSlots,
  putSaveSlot,
  type SaveSlotRecord,
} from '@/core/storage';
import { CHARACTER_DEFS, CHARACTER_LIST } from '../data/characters';
import { COMBAT_ENCOUNTERS } from '../data/enemies';
import { ITEM_CATALOG } from '../data/items';
import {
  FUNNY_DATE_SCRIPTS,
  MAIN_QUEST_STEPS,
  MAP_SCENE_BY_ID,
  TEN_DAY_LETTERS,
  type TenDayLetterDef,
} from '../data/mainQuests';
import {
  getRealmDisplay,
  getStageMaxCultivation,
  ORIGINS,
  SPIRIT_ROOTS,
} from '../data/world';
import {
  createCombatBattle,
  executeCombatSkill,
  pickEnemySkill,
  type CombatBattleState,
} from '../engine/combatEngine';
import {
  advanceGameTime,
  appendFactLedger,
  attemptBreakthrough,
  clamp,
  evaluateChapterProgress,
  evaluateEnding,
  generateOfflineStoryFallback,
  grantInventoryItem,
  pickNextStoryEvent,
  sanitizeMood,
  type ParsedChatState,
  type ParsedStoryState,
} from '../engine/eventDirector';
import {
  buildCharacterChatMessages,
  buildStoryPromptMessages,
  CHAT_STATE_END,
  CHAT_STATE_START,
  STORY_STATE_END,
  STORY_STATE_START,
} from '../engine/prompts';
import type {
  CharacterId,
  CombatEncounterDef,
  CombatSkill,
  MoodType,
  OriginId,
  SceneId,
  SpiritRootId,
  StoryEventDef,
  XiuxianSaveState,
} from '../types';

const GAME_ID = 'wendao-hongchen';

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

function normalizeSave(raw: XiuxianSaveState): XiuxianSaveState {
  return {
    ...raw,
    player: {
      ...raw.player,
      ap: typeof raw.player.ap === 'number' ? raw.player.ap : 3,
      maxAp: typeof raw.player.maxAp === 'number' ? raw.player.maxAp : 3,
    },
    quest: raw.quest ?? { currentIndex: 0, stage: 'intro' },
  };
}

function createInitialSave(name: string, origin: OriginId, spiritRoot: SpiritRootId): XiuxianSaveState {
  const originDef = ORIGINS[origin];
  const characters = {} as XiuxianSaveState['characters'];

  for (const def of CHARACTER_LIST) {
    let rel = def.initialRelation;
    if (origin === 'sect_servant' && (def.id === 'shen_yanqiu' || def.id === 'jiang_zhiwei')) {
      rel += 6;
    }
    if (origin === 'humble_rogue' && (def.id === 'xie_fuguang' || def.id === 'jiu_niang')) {
      rel += 6;
    }
    characters[def.id] = {
      id: def.id,
      relation: rel,
      mood: 'neutral',
      daoCompanion: false,
      unlockedEvents: [],
      impressionSummary: '刚从异界穿越来的奇人，说话句句带梗但莫名靠谱。',
      lastGiftTurn: -5,
      chatHistory: [
        {
          id: `welcome_${def.id}`,
          role: 'system',
          content: `折叠屏传音玉简已添加【${def.name}】为好友，随时可传音飙戏或赠礼。`,
          timestamp: Date.now(),
        },
      ],
    };
  }

  const initialInventory = [
    { itemId: 'ningqi_pill', count: 2 },
    { itemId: 'ningxing_tea', count: 1 },
  ];
  if (origin === 'clan_branch') {
    initialInventory.push({ itemId: 'huxin_pill', count: 2 });
  }

  const q0 = MAIN_QUEST_STEPS[0];

  return {
    meta: {
      schemaVersion: 1,
      slotId: 'autosave',
      updatedAt: Date.now(),
      turnCount: 0,
    },
    player: {
      name: name.trim() || '林清玄',
      origin,
      spiritRoot,
      realmIndex: 0,
      realmStage: 0,
      cultivation: 20,
      maxCultivation: getStageMaxCultivation(0, 0),
      lifespan: 78,
      spiritStones: originDef.spiritStones,
      mindset: originDef.mindset,
      ap: 3,
      maxAp: 3,
      year: 1,
      month: 3,
      phase: 'early',
      alignment: {
        righteous: origin === 'sect_servant' ? 5 : 0,
        cunning: origin === 'humble_rogue' ? 5 : 0,
        romantic: 0,
      },
    },
    characters,
    inventory: initialInventory,
    worldFlags: {},
    factLedger: [
      `${name.trim() || '林清玄'}是从现代穿越而来的「${originDef.name}」，怀揣类似折叠屏手机的传音玉简，身具${SPIRIT_ROOTS[spiritRoot].name}。`,
    ],
    branchTags: ['现代穿越者'],
    quest: {
      currentIndex: 0,
      stage: 'intro',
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
          speakerId: q0.introSpeaker,
          speakerName: `${q0.title} · ${CHARACTER_DEFS[q0.introSpeaker].name}`,
          mood: q0.introMood,
          content: q0.introNarrative,
          timestamp: Date.now(),
        },
      ],
      pendingChoices: q0.introChoices.map((c) => c.label),
      activeCharacterId: q0.introSpeaker,
      triggeredEvents: {},
    },
  };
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
  activeSceneId: SceneId | null; // null = 宗门实景大地图
  stageDialogue: StageDialogueBanner | null;
  activeLetter: TenDayLetterDef | null;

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
  enterScene: (sceneId: SceneId, focusCharId?: CharacterId) => void;
  returnToMap: () => void;
  jumpToCurrentQuestTarget: () => void;

  pickQuestIntroChoice: (choiceIndex: number) => void;
  turnInCurrentQuest: () => void;
  performSceneAction: (
    actionId: 'meditate' | 'gather_herb' | 'refine_pill' | 'investigate_market' | 'sword_practice' | 'date_chat' | 'banquet_oath',
    charId?: CharacterId,
  ) => void;
  buyShopItem: (itemId: string) => void;
  giftItemDirect: (charId: CharacterId, itemId: string) => void;
  endTenDayCycle: () => void;

  initGame: (name: string, origin: OriginId, spiritRoot: SpiritRootId) => Promise<void>;
  refreshSlots: () => Promise<void>;
  saveToSlot: (slotId: 'slot_1' | 'slot_2' | 'slot_3' | 'autosave') => Promise<void>;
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
  startCombatEncounter: (encounterId: string, assistIds?: CharacterId[]) => void;
  performCombatSkill: (skill: CombatSkill, targetUid?: string) => void;
  closeCombatAndClaimRewards: () => void;
}

export const useXiuxianStore = create<XiuxianStore>((set, get) => ({
  save: null,
  saveSlots: [],
  activeSceneId: null,
  stageDialogue: null,
  activeLetter: null,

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
    window.setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null });
    }, 3800);
  },

  dismissLetter: () => set({ activeLetter: null }),

  enterScene: (sceneId, focusCharId) => {
    const cur = get().save;
    if (!cur) return;
    const scene = MAP_SCENE_BY_ID[sceneId];
    if (!scene) return;
    sfx.pageTurn();

    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const step = MAIN_QUEST_STEPS[q.currentIndex];

    let speakerId: CharacterId = focusCharId ?? scene.defaultSpeaker;
    if (step) {
      if (q.stage === 'intro' && step.introScene === sceneId) {
        speakerId = step.introSpeaker;
      } else if (q.stage === 'turnin' && step.turnInScene === sceneId) {
        speakerId = step.turnInSpeaker;
      }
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

    set({
      save: updatedSave,
      activeSceneId: sceneId,
      selectedChatChar: speakerId,
      stageDialogue: {
        speakerId,
        speakerName: `${scene.name} · ${charDef.name}`,
        mood: rt?.mood ?? 'neutral',
        content: `你踏入【${scene.name}】，${charDef.name}正立于前方。可以推进主线、执行场景互动，或直接开启自由对话！`,
      },
    });
  },

  returnToMap: () => {
    sfx.click();
    set({ activeSceneId: null, stageDialogue: null });
  },

  jumpToCurrentQuestTarget: () => {
    const cur = get().save;
    if (!cur) return;
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const step = MAIN_QUEST_STEPS[q.currentIndex];
    if (!step) {
      get().enterScene('taisu_terrace');
      return;
    }
    if (q.stage === 'intro') {
      get().enterScene(step.introScene, step.introSpeaker);
    } else if (q.stage === 'turnin') {
      get().enterScene(step.turnInScene, step.turnInSpeaker);
    } else {
      get().enterScene(step.targetScene);
    }
  },

  pickQuestIntroChoice: (choiceIndex) => {
    const cur = get().save;
    if (!cur) return;
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const step = MAIN_QUEST_STEPS[q.currentIndex];
    if (!step || q.stage !== 'intro') return;

    const option = step.introChoices[choiceIndex] ?? step.introChoices[0];
    sfx.chimeReward();

    const speakerId = step.introSpeaker;
    const nextChars = { ...cur.characters };
    const bonus = option.relationBonus ?? 5;
    nextChars[speakerId] = {
      ...nextChars[speakerId],
      relation: clamp(nextChars[speakerId].relation + bonus, -100, 100),
      mood: option.mood,
    };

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
      mood: option.mood,
      playerAction: option.label,
      content: option.reply,
      deltaSummary: [`${CHARACTER_DEFS[speakerId].name} +${bonus}`, `接取主线：${step.title}`],
      timestamp: Date.now(),
    };

    let draft: XiuxianSaveState = {
      ...cur,
      meta: { ...cur.meta, turnCount: cur.meta.turnCount + 1, updatedAt: Date.now() },
      player: { ...cur.player, alignment: nextAlignment },
      characters: nextChars,
      quest: { currentIndex: q.currentIndex, stage: 'active' },
      story: {
        ...cur.story,
        chapter: step.act,
        activeCharacterId: speakerId,
        logs: [...cur.story.logs, logEntry],
      },
    };

    // 如果条件已经提前满足（例如境界已够/好感已够），直接推进到可交任务状态
    const synced = checkAndSyncQuest(draft);
    draft = synced.next;

    set({
      save: draft,
      stageDialogue: {
        speakerId,
        speakerName: `${CHARACTER_DEFS[speakerId].name}`,
        mood: option.mood,
        playerLine: option.label,
        content: option.reply,
        deltaSummary: [`${CHARACTER_DEFS[speakerId].name} +${bonus}`],
      },
    });

    if (synced.justCompletedObjective) {
      get().pushToast(`主线目标已提前达成！点击交付任务推进剧情！`, 'gold');
    } else {
      get().pushToast(`已接取主线：${step.objectiveSummary}`, 'gold');
    }
    get().saveToSlot('autosave');
  },

  turnInCurrentQuest: () => {
    const cur = get().save;
    if (!cur) return;
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const step = MAIN_QUEST_STEPS[q.currentIndex];
    if (!step || q.stage !== 'turnin') return;

    sfx.victory();

    const rew = step.rewards;
    const nextPlayer = {
      ...cur.player,
      cultivation: cur.player.cultivation + rew.cultivation,
      spiritStones: cur.player.spiritStones + rew.spiritStones,
      mindset: clamp(cur.player.mindset + 5, 0, 100),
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

    const logEntry = {
      id: `qturnin_${Date.now()}`,
      turn: cur.meta.turnCount + 1,
      chapter: nextStep ? nextStep.act : 4,
      location: MAP_SCENE_BY_ID[step.turnInScene].locationLabel,
      speakerId: step.turnInSpeaker,
      speakerName: `主线完成 · ${CHARACTER_DEFS[step.turnInSpeaker].name}`,
      mood: step.turnInMood,
      content: step.turnInNarrative,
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
        currentIndex: nextIndex,
        stage: isAllCleared ? 'completed' : 'intro',
      },
      story: {
        ...cur.story,
        chapter: nextStep ? nextStep.act : 4,
        activeCharacterId: step.turnInSpeaker,
        logs: [...cur.story.logs, logEntry],
        endingId: isAllCleared ? evaluateEnding({ ...cur, worldFlags: nextFlags }) || 'transmigrator_legend' : cur.story.endingId,
      },
    };

    set({
      save: nextSave,
      stageDialogue: {
        speakerId: step.turnInSpeaker,
        speakerName: `${step.title} · 完成`,
        mood: step.turnInMood,
        content: step.turnInNarrative,
        deltaSummary,
      },
    });

    get().pushToast(
      isAllCleared
        ? '恭喜通关《问道红尘》全部主线！你已笑傲九霄！'
        : `主线完成！修为 +${rew.cultivation}，灵石 +${rew.spiritStones}`,
      'gold',
    );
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
      get().pushToast('本旬精力已耗尽！请点击【结旬休整】回满精力并触发红颜奇遇飞书。', 'rose');
      return;
    }

    const rootBonus = SPIRIT_ROOTS[cur.player.spiritRoot].cultivationBonus;
    const originBonus = cur.player.origin === 'clan_branch' ? 1.15 : 1.0;

    let cultGain = 0;
    let stoneGain = 0;
    let mindsetGain = 0;
    let relGain = 0;
    let mood: MoodType = 'happy';
    let grantedItemId: string | undefined;
    let content = '';
    let playerLine = '';
    const nextFlags = { ...cur.worldFlags };
    const nextChars = { ...cur.characters };

    if (actionId === 'meditate') {
      cultGain = Math.round(38 * rootBonus * originBonus);
      mindsetGain = 6;
      mood = 'neutral';
      playerLine = '盘膝观星，启动“后台自动挂机吐纳脚本”';
      content = `你在【${scene.name}】引动星辉周天运转，仿佛开了多核多线程挂机修炼，灵力肉眼可见地暴涨！`;
    } else if (actionId === 'gather_herb') {
      cultGain = Math.round(22 * rootBonus);
      stoneGain = 28;
      grantedItemId = Math.random() > 0.4 ? 'ningxing_tea' : 'frost_lotus';
      nextFlags.q1_herb_gathered = true;
      mood = 'happy';
      playerLine = '提着药篮在百草悬圃疯狂薅星露草';
      content = `你眼疾手快采下一大把晶莹剔透的星露草，顺手还摸到几株稀罕灵植，姜知微在一旁直夸你手法比灵鹤还快！`;
    } else if (actionId === 'refine_pill') {
      cultGain = Math.round(28 * rootBonus * originBonus);
      grantedItemId = 'ningqi_pill';
      relGain = 5;
      nextFlags.q2_pill_refined = true;
      mood = 'surprised';
      playerLine = '按照“手冲咖啡控温法”精准控火开炉炼丹';
      content = `随着一声清脆炉鸣，金光四溢！你用现代精准控温理念一炉炼出极品【星露凝气丹】，姜知微捧着丹药惊呼“师弟你是丹道天才吧”！`;
    } else if (actionId === 'investigate_market') {
      cultGain = Math.round(26 * rootBonus);
      stoneGain = 52;
      relGain = 6;
      nextFlags.q8_intel_found = true;
      mood = 'happy';
      playerLine = '假装甲方大老板混进云崖夜市暗巷套话';
      content = `你靠一套“百亿灵石风投大饼”把黑市眼线忽悠得团团转，不仅白嫖了一袋灵石封口费，还把内鬼与妖兽勾结的实锤摸得一清二楚！`;
    } else if (actionId === 'sword_practice') {
      cultGain = Math.round(44 * rootBonus * originBonus);
      mindsetGain = 4;
      relGain = 5;
      mood = 'happy';
      playerLine = '在飞雪剑台舞剑破风，顺便跟师姐请教剑招';
      content = `雪落剑鸣，你把现代力学融进御剑术，剑光竟划出一道炫酷弧线！沈砚秋难得点头赞许，你的修为与战意同步飙升！`;
    } else if (actionId === 'date_chat') {
      const scripts = FUNNY_DATE_SCRIPTS[speakerId] ?? FUNNY_DATE_SCRIPTS.shen_yanqiu;
      const pick = scripts[cur.meta.turnCount % scripts.length];
      playerLine = pick.prompt;
      content = pick.reply;
      mood = pick.mood;
      relGain = 11;
      mindsetGain = 5;
      cultGain = 15;
    } else if (actionId === 'banquet_oath') {
      const qIdx = cur.quest?.currentIndex ?? 0;
      if (qIdx <= 8) {
        nextFlags.q9_banquet_done = true;
        cultGain = 65;
        stoneGain = 80;
        relGain = 8;
        mood = 'shy';
        playerLine = '出席太素星台盛装夜宴，全场整活稳住星潮';
        content = `万盏星灯齐亮！沈砚秋与云清洛盛装出席，你一番既燃又搞笑的“跨年演说”直接点燃全场士气，稳稳压制住了蠢蠢欲动的星潮异象！`;
      } else {
        // 找出好感最高的女主正式结为道侣！
        const heroines: CharacterId[] = ['shen_yanqiu', 'jiang_zhiwei', 'xie_fuguang', 'pei_shuying', 'yun_qingluo'];
        const topHeroine = heroines.sort(
          (a, b) => (nextChars[b]?.relation ?? 0) - (nextChars[a]?.relation ?? 0),
        )[0];
        nextChars[topHeroine] = {
          ...nextChars[topHeroine],
          relation: Math.max(80, clamp((nextChars[topHeroine]?.relation ?? 0) + 15, -100, 100)),
          daoCompanion: true,
          mood: 'shy',
        };
        nextFlags.q11_oath_done = true;
        cultGain = 80;
        mood = 'shy';
        playerLine = `在漫天飞雪与星辉下，向${CHARACTER_DEFS[topHeroine].name}许下山海誓约`;
        content = `双星交辉，山海为证！${CHARACTER_DEFS[topHeroine].name}正式与你结为【道侣】，穿起结契礼服与你并肩迎战终极太古星渊苍龙！`;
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
      },
      characters: nextChars,
      inventory: nextInv,
      worldFlags: nextFlags,
      story: {
        ...cur.story,
        activeCharacterId: speakerId,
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

    set({
      save: next,
      stageDialogue: {
        speakerId,
        speakerName: `${CHARACTER_DEFS[speakerId].name}`,
        mood,
        playerLine,
        content,
        deltaSummary,
      },
    });

    if (justCompletedObjective) {
      const step = MAIN_QUEST_STEPS[next.quest?.currentIndex ?? 0];
      get().pushToast(`✦ 主线目标达成！前往【${MAP_SCENE_BY_ID[step.turnInScene].name}】交任务推进剧情！`, 'gold');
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

    const discount = cur.player.origin === 'humble_rogue' ? 0.8 : 1.0;
    const finalPrice = Math.max(10, Math.round(item.price * discount));
    if (cur.player.spiritStones < finalPrice) {
      sfx.defeat();
      get().pushToast(`灵石不足！需要 ${finalPrice} 灵石，可去演武场讨妖或百草悬圃采药赚钱。`, 'rose');
      return;
    }

    sfx.chimeReward();
    const granted = grantInventoryItem(cur.inventory, itemId, 1);
    const draft: XiuxianSaveState = {
      ...cur,
      player: {
        ...cur.player,
        spiritStones: cur.player.spiritStones - finalPrice,
      },
      inventory: granted.inventory,
      worldFlags: {
        ...cur.worldFlags,
        q3_bought_item: true,
      },
    };

    const { next, justCompletedObjective } = checkAndSyncQuest(draft);
    set({ save: next });

    if (justCompletedObjective) {
      get().pushToast(`已购入【${item.name}】！主线目标已达成，快找谢扶光交任务！`, 'gold');
    } else {
      get().pushToast(
        discount < 1
          ? `砍价成功（8折）！花费 ${finalPrice} 灵石购入【${item.name}】`
          : `花费 ${finalPrice} 灵石购入【${item.name}】`,
        'jade',
      );
    }
    get().saveToSlot('autosave');
  },

  giftItemDirect: (charId, itemId) => {
    const cur = get().save;
    if (!cur) return;
    const slot = cur.inventory.find((i) => i.itemId === itemId && i.count > 0);
    const item = ITEM_CATALOG[itemId];
    const def = CHARACTER_DEFS[charId];
    if (!slot || !item || !def) return;

    const isFav = def.favoriteItems.includes(itemId);
    const delta = isFav ? 18 : 10;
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
      ? `“这件【${item.name}】正合我心意！……你这家伙，嘴上爱开玩笑，心倒是挺细的嘛。”`
      : `“送我的【${item.name}】？那我就不客气地收下啦，多谢！”`;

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
        playerLine: `向 ${def.name} 赠送了【${item.name}】`,
        content: reply,
        deltaSummary: [`${def.name}好感 +${delta}${isFav ? '（最爱！）' : ''}`],
      },
    });

    if (justCompletedObjective) {
      get().pushToast(`好感达标！主线目标已完成，快去交任务推进剧情！`, 'gold');
    } else {
      get().pushToast(`${def.name}收下【${item.name}】，好感 +${delta}！`, 'jade');
    }
    get().saveToSlot('autosave');
  },

  endTenDayCycle: () => {
    const cur = get().save;
    if (!cur) return;
    sfx.breakthrough();

    const nextTimePlayer = advanceGameTime(cur.player);
    const passiveCult = Math.round(22 * SPIRIT_ROOTS[cur.player.spiritRoot].cultivationBonus);
    const letter = TEN_DAY_LETTERS[cur.meta.turnCount % TEN_DAY_LETTERS.length];

    let nextInv = cur.inventory;
    if (letter.itemId) {
      nextInv = grantInventoryItem(nextInv, letter.itemId, 1).inventory;
    }

    const nextChars = { ...cur.characters };
    if (letter.relationDelta && nextChars[letter.senderId]) {
      nextChars[letter.senderId] = {
        ...nextChars[letter.senderId],
        relation: clamp(nextChars[letter.senderId].relation + letter.relationDelta, -100, 100),
        mood: 'happy',
      };
    }

    const draft: XiuxianSaveState = {
      ...cur,
      meta: { ...cur.meta, turnCount: cur.meta.turnCount + 1, updatedAt: Date.now() },
      player: {
        ...nextTimePlayer,
        ap: cur.player.maxAp,
        cultivation: nextTimePlayer.cultivation + passiveCult + (letter.cultivation ?? 0),
        spiritStones: nextTimePlayer.spiritStones + (letter.spiritStones ?? 0),
        mindset: clamp(nextTimePlayer.mindset + 6, 0, 100),
      },
      characters: nextChars,
      inventory: nextInv,
    };

    const { next } = checkAndSyncQuest(draft);
    set({
      save: next,
      activeLetter: letter,
    });
    get().saveToSlot('autosave');
  },

  initGame: async (name, origin, spiritRoot) => {
    const initial = createInitialSave(name, origin, spiritRoot);
    set({
      save: initial,
      activeSceneId: 'taisu_terrace', // 开局直接进入太素星台触发穿越序章！
      stageDialogue: null,
      activeLetter: null,
      selectedChatChar: 'shen_yanqiu',
      storyError: null,
      chatError: null,
      activeCombat: null,
    });
    await get().saveToSlot('autosave');
    sfx.breakthrough();
  },

  refreshSlots: async () => {
    const slots = await listGameSaveSlots<XiuxianSaveState>(GAME_ID);
    set({ saveSlots: slots });
  },

  saveToSlot: async (slotId) => {
    const cur = get().save;
    if (!cur) return;
    const updated: XiuxianSaveState = {
      ...cur,
      meta: { ...cur.meta, slotId, updatedAt: Date.now() },
    };
    await putSaveSlot<XiuxianSaveState>({
      id: `${GAME_ID}:${slotId}`,
      gameId: GAME_ID,
      slotId,
      title: `${updated.player.name} · ${getRealmDisplay(updated.player.realmIndex, updated.player.realmStage)}`,
      summary: `主线 ${Math.min((updated.quest?.currentIndex ?? 0) + 1, MAIN_QUEST_STEPS.length)}/${MAIN_QUEST_STEPS.length} · ${updated.story.location}`,
      updatedAt: updated.meta.updatedAt,
      data: updated,
    });
    set({ save: updated });
    await get().refreshSlots();
  },

  loadFromSlot: async (slotId) => {
    const rec = await getSaveSlot<XiuxianSaveState>(`${GAME_ID}:${slotId}`);
    if (!rec?.data) return false;
    const normalized = normalizeSave(rec.data);
    set({
      save: normalized,
      activeSceneId: null,
      stageDialogue: null,
      activeLetter: null,
      selectedChatChar: normalized.story.activeCharacterId || 'shen_yanqiu',
      storyError: null,
      chatError: null,
      activeCombat: null,
    });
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
      if (parsed?.meta?.schemaVersion !== 1 || !parsed.player || !parsed.characters || !parsed.story) {
        return { ok: false, message: '存档格式校验失败：缺少核心字段或版本不匹配。' };
      }
      const normalized = normalizeSave(parsed);
      set({
        save: normalized,
        activeSceneId: null,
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
    storyAbort?.abort();
    chatAbort?.abort();
    clearCombatTimer();
    set({ save: null, activeSceneId: null, activeCombat: null, storyLoading: false, chatLoading: false });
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
    const rootBonus = SPIRIT_ROOTS[cur.player.spiritRoot].cultivationBonus;
    const cultDelta = clamp(Math.round((parsed.deltas?.cultivation ?? 18) * rootBonus), -10, 80);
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

    let workingInventory = cur.inventory;
    let giftItemName: string | undefined;
    if (giftItemId) {
      const slot = workingInventory.find((i) => i.itemId === giftItemId && i.count > 0);
      if (!slot) return;
      giftItemName = ITEM_CATALOG[giftItemId]?.name;
      workingInventory = workingInventory
        .map((i) => (i.itemId === giftItemId ? { ...i, count: i.count - 1 } : i))
        .filter((i) => i.count > 0);
    }

    const playerMsg = {
      id: `p_${Date.now()}`,
      role: 'player' as const,
      content: giftItemName
        ? `【赠礼：${giftItemName}】${message || `一点心意，请收下这件${giftItemName}。`}`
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
        replyText = extracted.narrative || raw.trim();
        parsed = extracted.state ?? {};
      } else {
        const def = CHARACTER_DEFS[cid];
        const isFav = giftItemId ? def.favoriteItems.includes(giftItemId) : false;
        replyText = giftItemName
          ? isFav
            ? `“这件${giftItemName}你竟寻来了？……多谢，我很喜欢！”`
            : `“有心了，这件${giftItemName}我便收下了。”`
          : `“${def.name}收到你的折叠屏玉简消息啦！你这现代人说话真有意思，配好 AI 模型后我还能跟你无限畅聊哦！”`;
        parsed = {
          mood: giftItemName ? 'happy' : 'neutral',
          relationDelta: giftItemName ? (isFav ? 12 : 6) : 4,
          innerThought: '这个穿越来的家伙越来越有趣了。',
        };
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
    const def = CHARACTER_DEFS[cid];
    const rt = latest.characters[cid];

    let giftBonus = 0;
    if (giftItemId) {
      if (def.favoriteItems.includes(giftItemId)) giftBonus = 6;
      else if (def.dislikedItems.includes(giftItemId)) giftBonus = -4;
      else giftBonus = 2;
    }

    const relDelta = clamp((parsed.relationDelta ?? 3) + giftBonus, -12, 18);
    const nextRel = clamp(rt.relation + relDelta, -100, 100);
    const mood = sanitizeMood(parsed.mood);

    const replyMsg = {
      id: `c_${Date.now()}`,
      role: 'character' as const,
      content: replyText,
      mood,
      innerThought: parsed.innerThought?.trim() || undefined,
      timestamp: Date.now(),
    };

    const draft: XiuxianSaveState = {
      ...latest,
      factLedger: appendFactLedger(latest.factLedger, parsed.newFact),
      characters: {
        ...latest.characters,
        [cid]: {
          ...rt,
          relation: nextRel,
          mood,
          chatHistory: [...rt.chatHistory, replyMsg],
        },
      },
    };

    const { next } = checkAndSyncQuest(draft);
    set({ save: next, chatLoading: false, chatStreamingText: '' });
    await get().saveToSlot('autosave');
  },

  useInventoryItem: (itemId) => {
    const cur = get().save;
    if (!cur) return;
    const def = ITEM_CATALOG[itemId];
    if (!def?.usable || !def.effect) return;
    const slot = cur.inventory.find((i) => i.itemId === itemId && i.count > 0);
    if (!slot) return;

    const nextInv = cur.inventory
      .map((i) => (i.itemId === itemId ? { ...i, count: i.count - 1 } : i))
      .filter((i) => i.count > 0);

    const nextPlayer = {
      ...cur.player,
      cultivation: cur.player.cultivation + (def.effect.cultivation ?? 0),
      mindset: clamp(cur.player.mindset + (def.effect.mindset ?? 0), 0, 100),
      lifespan: cur.player.lifespan + (def.effect.lifespan ?? 0),
    };

    set({ save: { ...cur, player: nextPlayer, inventory: nextInv } });
    sfx.chimeReward();
    get().pushToast(`已服用【${def.name}】，灵力与心境大增！`, 'jade');
    get().saveToSlot('autosave');
  },

  triggerBreakthrough: () => {
    const cur = get().save;
    if (!cur) return;
    const res = attemptBreakthrough(cur.player);
    const draft: XiuxianSaveState = {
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
    };
    const { next, justCompletedObjective } = checkAndSyncQuest(draft);
    set({ save: next });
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

  startCombatEncounter: (encounterId, assistIds) => {
    const cur = get().save;
    const encounter: CombatEncounterDef | undefined = COMBAT_ENCOUNTERS[encounterId];
    if (!cur || !encounter) return;
    clearCombatTimer();

    const chosenAssists =
      assistIds ??
      CHARACTER_LIST.filter((c) => c.isRomance || cur.characters[c.id].relation >= 10)
        .sort((a, b) => cur.characters[b.id].relation - cur.characters[a.id].relation)
        .slice(0, 2)
        .map((c) => c.id);

    const battle = createCombatBattle(cur, encounter, chosenAssists);
    set({ activeCombat: battle });
    sfx.ultimateSkill();

    // 若已开启自动战斗且先手是我方，延迟执行自动出手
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
    if (!battle || !cur) {
      set({ activeCombat: null, pendingCombatEvent: null });
      return;
    }

    if (battle.status === 'victory') {
      const enc = battle.encounter;
      const nextPlayer = {
        ...cur.player,
        cultivation: cur.player.cultivation + enc.rewards.cultivation,
        spiritStones: cur.player.spiritStones + enc.rewards.spiritStones,
        mindset: clamp(cur.player.mindset + 5, 0, 100),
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

      const nextFlags = { ...cur.worldFlags };
      if (enc.victoryFlag) nextFlags[enc.victoryFlag] = true;

      const draft: XiuxianSaveState = {
        ...cur,
        player: nextPlayer,
        inventory: nextInv,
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
              content: `你率领同袍赢得【${enc.title}】！收获修为 +${enc.rewards.cultivation}、灵石 +${enc.rewards.spiritStones}${itemNote}。`,
              deltaSummary: [`修为 +${enc.rewards.cultivation}`, `灵石 +${enc.rewards.spiritStones}`],
              timestamp: Date.now(),
            },
          ],
        },
      };

      draft.story.chapter = evaluateChapterProgress(draft);
      const { next, justCompletedObjective } = checkAndSyncQuest(draft);

      set({ save: next, activeCombat: null, pendingCombatEvent: null });
      get().pushToast(
        justCompletedObjective
          ? `大胜【${enc.title}】！主线讨妖目标已达成，快去交任务推进剧情！`
          : `斗法大胜！修为 +${enc.rewards.cultivation}，灵石 +${enc.rewards.spiritStones}`,
        'gold',
      );
      get().saveToSlot('autosave');
    } else {
      const nextSave: XiuxianSaveState = {
        ...cur,
        player: { ...cur.player, mindset: clamp(cur.player.mindset - 4, 0, 100) },
      };
      set({ save: nextSave, activeCombat: null, pendingCombatEvent: null });
      get().pushToast('暂退回宗门调息！不妨吃丹药突破境界或换两位高好感红颜助战再来！', 'rose');
      get().saveToSlot('autosave');
    }
  },
}));
