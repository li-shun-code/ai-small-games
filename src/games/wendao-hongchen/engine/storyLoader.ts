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
