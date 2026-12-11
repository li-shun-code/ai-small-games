import mainQuestsJson from '../content/story/main-quests.json';
import puzzlesJson from '../content/story/puzzles.json';
import encountersJson from '../content/story/encounters-and-cheats.json';
import type { CharacterId, MoodType, SceneId, XiuxianSaveState } from '../types';
import type { DialogueBeat, MainQuestStepDef, QuestChoiceOption, SceneActionDef } from '../data/mainQuests';

export interface StoryPuzzleDef {
  id: string;
  act: number;
  title: string;
  sceneId: SceneId;
  flagOnSolved: string;
  intro: string;
  clues: string[];
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
  successText: string;
  failText: string;
  penalty: { spiritStones: number; hp: number };
  reward: { cultivation: number; spiritStones: number };
}

export interface CheatAwakeningDef {
  id: string;
  title: string;
  triggerCondition: string;
  flag: string;
  desc: string;
  bonus: Record<string, number | string | boolean>;
}

type CompletionRule =
  | { type: 'flag'; key: string }
  | { type: 'minRealm'; realmIndex: number }
  | { type: 'minRealmOrStage'; realmIndex: number; realmStage: number }
  | { type: 'minRelationAny'; value: number };

interface RawMainQuestStep {
  index: number;
  act: number;
  actTitle: string;
  title: string;
  cutsceneId?: string;
  introScene: SceneId;
  introBeats: DialogueBeat[];
  introChoices: [QuestChoiceOption, QuestChoiceOption, QuestChoiceOption];
  objectiveSummary: string;
  nextCtaLabel: string;
  targetScene: SceneId;
  highlightAction?: SceneActionDef['id'];
  targetEncounterId?: string;
  puzzleId?: string;
  completionRules: { allOf: CompletionRule[] };
  turnInScene: SceneId;
  turnInBeats: DialogueBeat[];
  rewards: {
    cultivation: number;
    spiritStones: number;
    itemId?: string;
    relationBonus?: Partial<Record<CharacterId, number>>;
    flag?: string;
  };
}

export const FEMALE_ROMANCE_IDS: CharacterId[] = [
  'shen_yanqiu',
  'jiang_zhiwei',
  'xie_fuguang',
  'pei_shuying',
  'yun_qingluo',
  'murong_fei',
  'su_wanxing',
  'wen_qingci',
  'nangong_qingtan',
  'qin_shuyu',
  'rong_zhaohua',
  'ji_xuanyin',
  'qu_youtan',
  'chu_hanyi',
  'shang_zhuohua',
];

function evaluateRule(save: XiuxianSaveState, rule: CompletionRule): boolean {
  switch (rule.type) {
    case 'flag':
      return Boolean(save.worldFlags[rule.key]);
    case 'minRealm':
      return save.player.realmIndex >= rule.realmIndex;
    case 'minRealmOrStage':
      return (
        save.player.realmIndex > rule.realmIndex ||
        (save.player.realmIndex === rule.realmIndex && save.player.realmStage >= rule.realmStage)
      );
    case 'minRelationAny':
      return FEMALE_ROMANCE_IDS.some((id) => (save.characters[id]?.relation ?? 0) >= rule.value);
    default:
      return false;
  }
}

export function loadMainQuestStepsFromJson(): MainQuestStepDef[] {
  const rawSteps = (mainQuestsJson as unknown as { steps: RawMainQuestStep[] }).steps;
  return rawSteps.map((step) => ({
    index: step.index,
    act: step.act,
    actTitle: step.actTitle,
    title: step.title,
    cutsceneId: step.cutsceneId,
    introScene: step.introScene,
    introBeats: step.introBeats,
    introChoices: step.introChoices,
    objectiveSummary: step.objectiveSummary,
    nextCtaLabel: step.nextCtaLabel,
    targetScene: step.targetScene,
    highlightAction: step.highlightAction,
    targetEncounterId: step.targetEncounterId,
    puzzleId: step.puzzleId,
    completionRules: step.completionRules.allOf,
    checkCompleted: (save: XiuxianSaveState) =>
      step.completionRules.allOf.every((rule) => evaluateRule(save, rule)),
    turnInScene: step.turnInScene,
    turnInBeats: step.turnInBeats,
    rewards: step.rewards,
  }));
}

export const STORY_PUZZLES: StoryPuzzleDef[] = (puzzlesJson as { puzzles: StoryPuzzleDef[] }).puzzles;

export const STORY_PUZZLE_BY_ID: Record<string, StoryPuzzleDef> = STORY_PUZZLES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, StoryPuzzleDef>,
);

export const STORY_PUZZLES_BY_ID = STORY_PUZZLE_BY_ID;

export const CHEAT_AWAKENING_CHAINS: CheatAwakeningDef[] = (
  encountersJson as unknown as { cheatAwakeningChains: CheatAwakeningDef[] }
).cheatAwakeningChains;

export const FACE_TO_FACE_SCRIPTS: Partial<
  Record<CharacterId, Array<{ prompt: string; reply: string; mood: MoodType }>>
> = (
  encountersJson as unknown as {
    faceToFaceScripts: Partial<Record<CharacterId, Array<{ prompt: string; reply: string; mood: MoodType }>>>;
  }
).faceToFaceScripts;

export interface StoryValidationContext {
  validSceneIds: Set<string>;
  validCharacterIds: Set<string>;
  validItemIds: Set<string>;
  validEncounterIds: Set<string>;
  validActionIds: Set<string>;
}

/** 运行时与构建期剧情 JSON 强校验：防止写错角色/场景/解谜/道具/战斗 ID 导致主线卡死 */
export function validateStoryData(ctx: StoryValidationContext): string[] {
  const errors: string[] = [];
  const rawSteps = (mainQuestsJson as unknown as { steps?: RawMainQuestStep[] }).steps;
  if (!Array.isArray(rawSteps) || rawSteps.length === 0) {
    return ['main-quests.json 缺少有效的 steps 数组'];
  }

  const puzzleIds = new Set<string>();
  for (const p of STORY_PUZZLES) {
    if (!p.id || !p.title || !p.flagOnSolved) {
      errors.push(`解谜缺少必填字段: ${JSON.stringify(p.id)}`);
      continue;
    }
    if (puzzleIds.has(p.id)) errors.push(`解谜 ID 重复: ${p.id}`);
    puzzleIds.add(p.id);
    if (!ctx.validSceneIds.has(p.sceneId)) {
      errors.push(`解谜 ${p.id} 引用了不存在的场景 ID: ${p.sceneId}`);
    }
    if (!Array.isArray(p.options) || p.options.length < 2) {
      errors.push(`解谜 ${p.id} 选项少于 2 个`);
    } else if (!p.options.some((o) => o.id === p.correctOptionId)) {
      errors.push(`解谜 ${p.id} 的正确答案 ${p.correctOptionId} 不在选项列表中`);
    }
  }

  rawSteps.forEach((step, idx) => {
    if (step.index !== idx) {
      errors.push(`主线第 ${idx} 项 index=${step.index} 不连续`);
    }
    for (const [label, sid] of [
      ['introScene', step.introScene],
      ['targetScene', step.targetScene],
      ['turnInScene', step.turnInScene],
    ] as const) {
      if (!ctx.validSceneIds.has(sid)) {
        errors.push(`主线第 ${idx} 幕 ${label} 引用非法场景 ID: ${sid}`);
      }
    }
    if (step.puzzleId && !puzzleIds.has(step.puzzleId)) {
      errors.push(`主线第 ${idx} 幕引用了不存在的解谜 ID: ${step.puzzleId}`);
    }
    if (step.targetEncounterId && !ctx.validEncounterIds.has(step.targetEncounterId)) {
      errors.push(`主线第 ${idx} 幕引用了不存在的战斗 ID: ${step.targetEncounterId}`);
    }
    if (step.highlightAction && !ctx.validActionIds.has(step.highlightAction)) {
      errors.push(`主线第 ${idx} 幕引用了非法行动 ID: ${step.highlightAction}`);
    }
    if (step.rewards?.itemId && !ctx.validItemIds.has(step.rewards.itemId)) {
      errors.push(`主线第 ${idx} 幕奖励道具 ID 不存在: ${step.rewards.itemId}`);
    }
    if (!Array.isArray(step.introChoices) || step.introChoices.length !== 3) {
      errors.push(`主线第 ${idx} 幕 introChoices 必须恰好包含 3 个选项`);
    }
    if (!step.completionRules?.allOf?.length) {
      errors.push(`主线第 ${idx} 幕缺少 completionRules.allOf 达成条件`);
    }
    const allBeats = [
      ...(step.introBeats ?? []),
      ...(step.turnInBeats ?? []),
      ...(step.introChoices ?? []).flatMap((c) => c.replyBeats ?? []),
    ];
    for (const beat of allBeats) {
      if (!ctx.validCharacterIds.has(beat.speakerId)) {
        errors.push(`主线第 ${idx} 幕对白引用了不存在的角色 ID: ${beat.speakerId}`);
      }
      if (!beat.text || !beat.text.trim()) {
        errors.push(`主线第 ${idx} 幕存在空白对白`);
      }
    }
  });

  return errors;
}
