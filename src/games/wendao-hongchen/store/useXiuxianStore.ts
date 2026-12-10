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
import { CHARACTER_DEFS, CHARACTER_LIST, ROMANCE_IDS } from '../data/characters';
import type { CutsceneId } from '../data/cutscenes';
import { ENDING_CATALOG } from '../data/endings';
import { COMBAT_ENCOUNTERS } from '../data/enemies';
import { ITEM_CATALOG } from '../data/items';
import {
  FUNNY_DATE_SCRIPTS,
  MAIN_QUEST_STEPS,
  MAP_SCENE_BY_ID,
  TEN_DAY_LETTERS,
  type DialogueBeat,
  type TenDayLetterDef,
} from '../data/mainQuests';
import type { AlchemyResult } from '../components/AlchemyMiniGameModal';
import type { DebateResult } from '../components/DebateMiniGameModal';
import type { SecretRealmResult } from '../components/SecretRealmModal';
import type { SpiritScanResult } from '../components/SpiritScanModal';
import type { GamblingResult } from '../components/StoneGamblingModal';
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

export type StoryBeatMode = 'none' | 'intro' | 'reply' | 'turnin';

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
  }
  return {
    ...raw,
    characters: mergedChars,
    player: {
      ...raw.player,
      ap: typeof raw.player.ap === 'number' ? raw.player.ap : 3,
      maxAp: typeof raw.player.maxAp === 'number' ? raw.player.maxAp : 3,
    },
    quest: {
      ...q,
      highestIndex: Math.max(q.highestIndex ?? 0, q.currentIndex),
      pickedChoices: q.pickedChoices ?? {},
      unlockedBranches: q.unlockedBranches ?? {},
      unlockedEndings: q.unlockedEndings ?? [],
      cyclesRemaining: typeof q.cyclesRemaining === 'number' ? q.cyclesRemaining : 12,
    },
  };
}

function addUnlockedEnding(list: string[] | undefined, endingId: string): string[] {
  const prev = list ?? [];
  return prev.includes(endingId) ? prev : [...prev, endingId];
}

function checkShuraTrigger(save: XiuxianSaveState): [CharacterId, CharacterId] | null {
  if (save.worldFlags.shura_triggered) return null;
  const highHeroines = ROMANCE_IDS.filter((id) => (save.characters[id]?.relation ?? 0) >= 35).sort(
    (a, b) => (save.characters[b]?.relation ?? 0) - (save.characters[a]?.relation ?? 0),
  );
  if (highHeroines.length >= 2) {
    return [highHeroines[0], highHeroines[1]];
  }
  return null;
}

// 每一幕主线在回溯重玩时需要清理的节点专属标志，确保可以完整重新过剧情而不卡关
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
  const firstBeat = q0.introBeats[0];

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
      highestIndex: 0,
      pickedChoices: {},
      unlockedBranches: {},
      unlockedEndings: [],
      cyclesRemaining: 12,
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
  activeSceneId: SceneId | null;
  stageDialogue: StageDialogueBanner | null;
  activeLetter: TenDayLetterDef | null;
  activeEndingId: string | null;
  activeCutsceneId: CutsceneId | null;
  activeShuraPair: [CharacterId, CharacterId] | null;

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
  jumpToCurrentQuestTarget: () => void;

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
  activeEndingId: null,
  activeCutsceneId: null,
  activeShuraPair: null,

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

    // 若该场景正好有待播放的主线开场剧场，自动载入多轮对白队列！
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
        selectedChatChar: first.speakerId,
        storyBeatQueue: step.introBeats,
        storyBeatIndex: 0,
        storyBeatMode: 'intro',
        replayQuestIndex: null,
        stageDialogue: null,
      });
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

    set({
      save: updatedSave,
      activeSceneId: sceneId,
      selectedChatChar: speakerId,
      storyBeatQueue: [],
      storyBeatIndex: 0,
      storyBeatMode: 'none',
      replayQuestIndex: null,
      stageDialogue: {
        speakerId,
        speakerName: charDef.name,
        mood: rt?.mood ?? 'neutral',
        content:
          step && q.stage === 'active' && step.targetScene === sceneId
            ? `已抵达【${scene.name}】！点击下方发光按钮即可完成当前主线：${step.objectiveSummary}。`
            : `你来到【${scene.name}】，${charDef.name}正立于前方。`,
      },
    });
  },

  returnToMap: () => {
    sfx.click();
    set({
      activeSceneId: null,
      stageDialogue: null,
      storyBeatQueue: [],
      storyBeatIndex: 0,
      storyBeatMode: 'none',
      replayQuestIndex: null,
    });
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
      get().enterScene(step.introScene);
    } else if (q.stage === 'turnin') {
      get().enterScene(step.turnInScene);
    } else {
      get().enterScene(step.targetScene);
    }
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

    // 已经到达当前队列最后一句
    if (storyBeatMode === 'reply') {
      // 回复剧情播完，保留最后一句在对话栏，立刻切出“下一步行动指引按钮”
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
      // 交任务剧情播完 → 无缝衔接下一幕主线！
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

    // 仅重温模式：播放对应分支回复，不修改当前主线进度与奖励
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
    nextChars[speakerId] = {
      ...nextChars[speakerId],
      relation: clamp(nextChars[speakerId].relation + bonus, -100, 100),
      mood: firstReply.mood,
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

    // 若选择了触发爆笑 BE 的高危分支：点亮结局图鉴并弹出 BE 结算卡，同时保留本幕在 intro 阶段方便一键重选
    if (option.endingId && ENDING_CATALOG[option.endingId]) {
      sfx.defeat();
      const beSave: XiuxianSaveState = {
        ...cur,
        meta: { ...cur.meta, turnCount: cur.meta.turnCount + 1, updatedAt: Date.now() },
        quest: {
          ...q,
          highestIndex: Math.max(q.highestIndex ?? 0, q.currentIndex),
          pickedChoices: { ...(q.pickedChoices ?? {}), [q.currentIndex]: choiceIndex },
          unlockedBranches: { ...(q.unlockedBranches ?? {}), [q.currentIndex]: nextBranches },
          unlockedEndings: addUnlockedEnding(q.unlockedEndings, option.endingId),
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
      player: { ...cur.player, alignment: nextAlignment },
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
    const firstTurnInBeat = step.turnInBeats[0];

    let finalEndingId: string | undefined = cur.story.endingId;
    if (isAllCleared) {
      const topDao = [...ROMANCE_IDS]
        .filter((id) => nextChars[id]?.daoCompanion)
        .sort((a, b) => (nextChars[b]?.relation ?? 0) - (nextChars[a]?.relation ?? 0))[0];
      if (topDao && ENDING_CATALOG[`he_${topDao}`]) {
        finalEndingId = `he_${topDao}`;
      } else if (nextPlayer.spiritStones >= 900) {
        finalEndingId = 'he_tycoon';
      } else {
        finalEndingId = 'transmigrator_legend';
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

    // rewind：从该节点重新推进主线（清理后续节点完成标志，保留最高解锁节点记录）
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
      get().pushToast('本旬精力已用完！返回大地图点【结旬休整】回满精力并领红颜奇遇飞书！', 'rose');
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
      cultGain = Math.round(45 * rootBonus * originBonus);
      mindsetGain = 6;
      mood = 'neutral';
      playerLine = '盘膝观星，启动“后台自动挂机吐纳脚本”';
      content = `你在【${scene.name}】引动星辉周天运转，仿佛开了多核多线程挂机修炼，灵力肉眼可见地暴涨！`;
    } else if (actionId === 'gather_herb') {
      cultGain = Math.round(24 * rootBonus);
      stoneGain = 30;
      grantedItemId = Math.random() > 0.4 ? 'ningxing_tea' : 'frost_lotus';
      nextFlags.q1_herb_gathered = true;
      mood = 'happy';
      playerLine = '提着药篮在百草悬圃疯狂薅星露草';
      content = `你眼疾手快采下一大把晶莹剔透的星露草，顺手还摸到几株稀罕灵植！`;
    } else if (actionId === 'refine_pill') {
      cultGain = Math.round(30 * rootBonus * originBonus);
      grantedItemId = 'ningqi_pill';
      relGain = 5;
      nextFlags.q2_pill_refined = true;
      mood = 'surprised';
      playerLine = '按照“手冲咖啡控温法”精准控火开炉炼丹';
      content = `随着一声清脆炉鸣，金光四溢！你用现代精准控温理念一炉炼出极品【星露凝气丹】，姜知微捧着丹药惊呼“师弟你是丹道天才吧”！`;
    } else if (actionId === 'investigate_market') {
      cultGain = Math.round(28 * rootBonus);
      stoneGain = 55;
      relGain = 6;
      nextFlags.q8_intel_found = true;
      mood = 'happy';
      playerLine = '假装甲方大老板混进云崖夜市暗巷套话';
      content = `你靠一套“百亿灵石风投大饼”把黑市眼线忽悠得团团转，不仅白嫖了一袋灵石封口费，还把内鬼与妖兽勾结的实锤摸得一清二楚！`;
    } else if (actionId === 'sword_practice') {
      cultGain = Math.round(46 * rootBonus * originBonus);
      mindsetGain = 4;
      relGain = 5;
      mood = 'happy';
      playerLine = '在飞雪剑台舞剑破风，顺便跟师姐请教剑招';
      content = `雪落剑鸣，你把现代力学融进御剑术，剑光竟划出一道炫酷弧线！修为与战意同步飙升！`;
    } else if (actionId === 'date_chat') {
      const scripts = FUNNY_DATE_SCRIPTS[speakerId] ?? FUNNY_DATE_SCRIPTS.shen_yanqiu;
      const pick = scripts[cur.meta.turnCount % scripts.length];
      playerLine = pick.prompt;
      content = pick.reply;
      mood = pick.mood;
      relGain = 12;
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
        playerLine = '出席太素星台盛装夜宴，全场整活稳住星潮';
        content = `万盏星灯齐亮！沈砚秋与云清洛盛装出席，你一番既燃又搞笑的“跨年演说”直接点燃全场士气，稳稳压制住了蠢蠢欲动的星潮异象！`;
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
    const triggeredOathCutscene = actionId === 'banquet_oath' && (cur.quest?.currentIndex ?? 0) > 8;
    const shuraPair = actionId === 'date_chat' ? checkShuraTrigger(next) : null;

    set({
      save: next,
      storyBeatQueue: [],
      storyBeatIndex: 0,
      storyBeatMode: 'none',
      activeCutsceneId: triggeredOathCutscene ? 'dao_oath_snow' : get().activeCutsceneId,
      activeShuraPair: shuraPair ?? get().activeShuraPair,
      stageDialogue: {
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

    const discount = cur.player.origin === 'humble_rogue' ? 0.8 : 1.0;
    const finalPrice = Math.max(10, Math.round(item.price * discount));
    if (cur.player.spiritStones < finalPrice) {
      sfx.defeat();
      get().pushToast(`灵石不足！需要 ${finalPrice} 灵石。`, 'rose');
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
      get().pushToast(`已购入【${item.name}】！关闭坊市后点击绿色按钮推进剧情！`, 'gold');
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
      get().pushToast(`好感达标！点击绿色按钮推进下一幕剧情！`, 'gold');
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

    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
    const nextCycles = Math.max(0, (q.cyclesRemaining ?? 12) - 1);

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
      quest: {
        ...q,
        cyclesRemaining: nextCycles,
      },
    };

    const { next } = checkAndSyncQuest(draft);
    const shuraPair = checkShuraTrigger(next);
    set({
      save: next,
      activeLetter: letter,
      activeShuraPair: shuraPair ?? get().activeShuraPair,
    });
    get().saveToSlot('autosave');
  },

  dismissEnding: () => set({ activeEndingId: null }),
  dismissCutscene: () => set({ activeCutsceneId: null }),
  playCutscene: (id) => set({ activeCutsceneId: id }),

  unlockEnding: (endingId, showOverlay = true) => {
    const cur = get().save;
    if (!cur || !ENDING_CATALOG[endingId]) return;
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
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

    if (choice === 'both') {
      sfx.defeat();
      const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };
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
      relation: clamp((nextChars[loserId]?.relation ?? 0) - 6, -100, 100),
      mood: 'angry',
    };

    sfx.chimeReward();
    const nextSave: XiuxianSaveState = {
      ...cur,
      characters: nextChars,
      worldFlags: nextFlags,
    };
    set({ save: nextSave, activeShuraPair: null });
    get().pushToast(
      `${CHARACTER_DEFS[winnerId].name}好感 +16 · ${CHARACTER_DEFS[loserId].name}吃醋了 (-6)`,
      'gold',
    );
    get().saveToSlot('autosave');
  },

  resolveAlchemyMiniGame: (res) => {
    const cur = get().save;
    if (!cur) return;
    const rootBonus = SPIRIT_ROOTS[cur.player.spiritRoot].cultivationBonus;
    const nextFlags = { ...cur.worldFlags, q2_pill_refined: true };
    let nextInv = cur.inventory;
    const nextChars = { ...cur.characters };
    const q = cur.quest ?? { currentIndex: 0, stage: 'intro' as const };

    if (res.grade === 'exploded') {
      const nextSave: XiuxianSaveState = {
        ...cur,
        player: {
          ...cur.player,
          ap: Math.max(0, cur.player.ap - 1),
          cultivation: cur.player.cultivation + 12,
        },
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
          playerLine: '三火全偏，丹炉直接起飞炸出蘑菇云',
          content: '姜知微顶着一头黑灰咳了两声：“师弟……你这炉丹药虽然炸了，但动静大得连掌门都来围观了！”',
          deltaSummary: ['解锁爆笑结局：丹炉爆炸', '修为 +12'],
        },
      });
      get().saveToSlot('autosave');
      return;
    }

    const isLegendary = res.grade === 'legendary';
    const cultGain = Math.round((isLegendary ? 65 : 35) * rootBonus);
    const relGain = isLegendary ? 10 : 5;
    const pillCount = isLegendary ? 2 : 1;
    nextInv = grantInventoryItem(nextInv, 'ningqi_pill', pillCount).inventory;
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
        cultivation: cur.player.cultivation + cultGain,
      },
      characters: nextChars,
      inventory: nextInv,
      worldFlags: nextFlags,
    };
    const { next, justCompletedObjective } = checkAndSyncQuest(draft);
    const summary = [`修为 +${cultGain}`, `星露凝气丹 ×${pillCount}`, `姜知微 +${relGain}`];
    set({
      save: next,
      stageDialogue: {
        speakerId: 'jiang_zhiwei',
        speakerName: '姜知微',
        mood: isLegendary ? 'shy' : 'happy',
        playerLine: isLegendary ? '三火完美锁温 92°C，炼成九纹极品仙丹！' : '控火稳健，顺利出炉星露凝气丹',
        content: isLegendary
          ? '丹香飘满整座百草悬圃！姜知微崇拜地拉住你衣袖：“九纹极品丹！师弟你简直是天生的丹道奇迹！”'
          : '随着炉盖轻启，一颗晶莹饱满的星露凝气丹跃入瓷瓶！',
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
    const netStones = res.stonesWon - res.cost;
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
      },
    };
    const summary = res.success ? [`揪出伪人！修为 +${cultGain}`, `悬赏灵石 +${stoneGain}`] : [`抓错人了，修为 +${cultGain}`];
    set({
      save: nextSave,
      stageDialogue: {
        speakerId: 'yun_qingluo',
        speakerName: '云清洛',
        mood: res.success ? 'happy' : 'worried',
        playerLine: `开启神识辨妖，指认【${res.suspectName}】`,
        content: res.success
          ? `好一双火眼金睛！【${res.suspectName}】画皮当场碎裂仓皇逃遁，观星司立刻给你发了双倍赏金！`
          : `哎呀抓错同门了……真正的画皮妖趁乱溜进了云海，下次记得先用神识看清影子和灵脉破绽！`,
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
      ? [`成功撤离第 ${res.depthReached} 层`, `灵石 +${res.stones}`, `修为 +${res.cultivation}`]
      : [`第 ${res.depthReached} 层撤离失败`, `修为 +${res.cultivation}`];
    set({
      save: nextSave,
      stageDialogue: {
        speakerId: 'murong_fei',
        speakerName: '慕容绯',
        mood: res.extracted ? 'happy' : 'surprised',
        playerLine: `深入星渊秘境至第 ${res.depthReached} 层`,
        content: res.extracted
          ? `满载而归！你见好就收带着满满一纳戒灵石和秘宝安全撤出星渊，慕容绯拍手称赞：“够机灵！”`
          : `贪心不足翻车啦！星煞暴动把你一路轰出秘境，背包战利品全飞了，好在人没事！`,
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
          playerLine: '三寸不烂之舌击穿黑市眼线心理防线',
          content: '黑市眼线被你忽悠得把内鬼实锤全招了，还倒贴了一袋灵石！谢扶光笑得合不拢嘴：“你这张嘴简直是修仙界核武器！”',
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
        playerLine: '话术翻车，被黑市老板轰出门外',
        content: '对方耐心清零把你轰了出来！谢扶光忍笑拍拍你肩膀：“别气馁，换套话术咱们再来一次！”',
        deltaSummary: ['话术翻车 · 修为 +10'],
      },
    });
    get().saveToSlot('autosave');
  },

  initGame: async (name, origin, spiritRoot) => {
    const initial = createInitialSave(name, origin, spiritRoot);
    const q0 = MAIN_QUEST_STEPS[0];
    set({
      save: initial,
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
    storyAbort?.abort();
    chatAbort?.abort();
    clearCombatTimer();
    set({
      save: null,
      activeSceneId: null,
      storyBeatQueue: [],
      storyBeatIndex: 0,
      storyBeatMode: 'none',
      activeCombat: null,
      storyLoading: false,
      chatLoading: false,
    });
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
          : `“${def.name}收到你的折叠屏玉简消息啦！配置本地大模型后，我还能跟你无限实时飙戏哦！”`;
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
          ? `大胜【${enc.title}】！点击下方绿色按钮推进下一幕剧情！`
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
