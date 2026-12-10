import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Lock,
  MapPin,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { CHARACTER_DEFS } from '../data/characters';
import { ENDING_LIST } from '../data/endings';
import { MAIN_QUEST_STEPS, MAP_SCENE_BY_ID } from '../data/mainQuests';
import { useXiuxianStore } from '../store/useXiuxianStore';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ACT_GROUPS = [
  { act: 1, title: '第一幕 · 寒微起步与星盘启封' },
  { act: 2, title: '第二幕 · 破境问道与红尘初遇' },
  { act: 3, title: '第三幕 · 暗流查奸与云崖夜宴' },
  { act: 4, title: '第四幕 · 山海同契与终局斩龙' },
];

export function StoryFlowDialog({ open, onOpenChange }: Props) {
  const save = useXiuxianStore((s) => s.save);
  const replayFromQuestNode = useXiuxianStore((s) => s.replayFromQuestNode);
  const jumpToCurrentQuestTarget = useXiuxianStore((s) => s.jumpToCurrentQuestTarget);
  const unlockEnding = useXiuxianStore((s) => s.unlockEnding);

  const q = save?.quest ?? { currentIndex: 0, stage: 'intro' as const };
  const currentIdx = q.currentIndex;
  const highestUnlocked = Math.max(q.highestIndex ?? 0, currentIdx);
  const pickedChoices = q.pickedChoices ?? {};
  const unlockedBranches = q.unlockedBranches ?? {};
  const unlockedEndings = q.unlockedEndings ?? [];

  const [activeTab, setActiveTab] = useState<'flow' | 'endings'>('flow');
  const [selectedIdx, setSelectedIdx] = useState<number>(
    Math.min(currentIdx, MAIN_QUEST_STEPS.length - 1),
  );

  useEffect(() => {
    if (open) {
      setSelectedIdx(Math.min(currentIdx, MAIN_QUEST_STEPS.length - 1));
    }
  }, [open, currentIdx]);

  if (!open || !save) return null;

  const selectedStep = MAIN_QUEST_STEPS[selectedIdx] ?? MAIN_QUEST_STEPS[0];
  const isSelectedUnlocked = selectedIdx <= highestUnlocked;
  const isSelectedCurrent = selectedIdx === currentIdx && q.stage !== 'completed';
  const selectedLeadId =
    selectedStep.introBeats[selectedStep.introBeats.length - 1]?.speakerId ?? 'shen_yanqiu';
  const selectedLeadChar = CHARACTER_DEFS[selectedLeadId];
  const pickedBranchIdx = pickedChoices[selectedStep.index];

  const beEndings = ENDING_LIST.filter((e) => e.kind === 'be');
  const formalEndings = ENDING_LIST.filter((e) => e.kind !== 'be');

  return (
    <div
      onClick={() => onOpenChange(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-3 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-amber-400/45 bg-[#090e1c]/98 shadow-[0_0_60px_rgba(0,0,0,0.9)]"
      >
        {/* 顶栏 + 双页签切换 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/20 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-500/15 text-amber-300">
              <GitBranch className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-serif-cn text-base font-bold text-amber-100 sm:text-lg">
                问道红尘 · 树状故事线与结局图鉴
              </h2>
              <p className="text-[11px] text-slate-400">
                已解锁 {Math.min(highestUnlocked + 1, MAIN_QUEST_STEPS.length)} / {MAIN_QUEST_STEPS.length} 幕 · 已收集结局 {unlockedEndings.length} / {ENDING_LIST.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-white/10 bg-black/45 p-1">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setActiveTab('flow');
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'flow'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <GitBranch className="h-3.5 w-3.5" />
                树状剧情线
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setActiveTab('endings');
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  activeTab === 'endings'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Trophy className="h-3.5 w-3.5" />
                结局图鉴 ({unlockedEndings.length}/{ENDING_LIST.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {activeTab === 'flow' ? (
          <>
            {/* 四幕树状流程图主体 */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
              {ACT_GROUPS.map((group) => {
                const steps = MAIN_QUEST_STEPS.filter((s) => s.act === group.act);
                return (
                  <div
                    key={group.act}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-serif-cn text-sm font-bold text-amber-200">
                        {group.title}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        第 {steps[0].index + 1} - {steps[steps.length - 1].index + 1} 幕
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                      {steps.map((step, localIdx) => {
                        const unlocked = step.index <= highestUnlocked;
                        const isCurrent = step.index === currentIdx && q.stage !== 'completed';
                        const isCompleted = step.index < currentIdx || q.stage === 'completed';
                        const isSelected = step.index === selectedIdx;
                        const charId =
                          step.introBeats[step.introBeats.length - 1]?.speakerId ?? 'shen_yanqiu';
                        const charDef = CHARACTER_DEFS[charId];
                        const pickedIdx = pickedChoices[step.index];
                        const exploredList = unlockedBranches[step.index] ?? [];
                        const hasBeChoice = step.introChoices.some((c) => Boolean(c.endingId));

                        return (
                          <div key={step.index} className="relative flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                sfx.click();
                                setSelectedIdx(step.index);
                              }}
                              className={`flex w-full flex-col justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
                                isSelected
                                  ? 'border-amber-300 bg-amber-500/18 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                                  : isCurrent
                                    ? 'border-emerald-400/60 bg-emerald-950/35 hover:border-emerald-300'
                                    : unlocked
                                      ? 'border-white/15 bg-[#0f1629]/85 hover:border-amber-400/50'
                                      : 'border-white/8 bg-black/35 opacity-60 hover:opacity-80'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  {unlocked ? (
                                    <img
                                      src={charDef.portraitUrl}
                                      alt={charDef.name}
                                      className="h-9 w-9 shrink-0 rounded-full border border-amber-300/40 object-cover object-top"
                                    />
                                  ) : (
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-500">
                                      <Lock className="h-4 w-4" />
                                    </div>
                                  )}
                                  <div>
                                    <span className="text-[10px] font-medium text-amber-300/80">
                                      第 {step.index + 1} 幕 · {MAP_SCENE_BY_ID[step.introScene].name}
                                    </span>
                                    <p className="font-serif-cn text-xs font-bold text-amber-50 line-clamp-1">
                                      {unlocked ? step.title : '未解锁剧情节点'}
                                    </p>
                                  </div>
                                </div>

                                {isCurrent ? (
                                  <Badge className="shrink-0 bg-emerald-400 text-[10px] font-bold text-slate-950">
                                    当前
                                  </Badge>
                                ) : isCompleted ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                                ) : null}
                              </div>

                              {/* 树状分支节点状态（含 BE 警告角标） */}
                              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                                {['壹', '贰', '叁'].map((tag, idx) => {
                                  const opt = step.introChoices[idx];
                                  const explored =
                                    unlocked && (exploredList.includes(idx) || pickedIdx === idx);
                                  const isBeBranch = Boolean(opt?.endingId);
                                  return (
                                    <span
                                      key={tag}
                                      className={`rounded px-1.5 py-0.5 text-[10px] ${
                                        explored
                                          ? isBeBranch
                                            ? 'border border-rose-400/70 bg-rose-500/25 font-bold text-rose-200'
                                            : 'border border-amber-300/60 bg-amber-400/25 font-bold text-amber-200'
                                          : isBeBranch && unlocked
                                            ? 'border border-rose-500/35 bg-rose-950/40 text-rose-300/80'
                                            : 'bg-white/5 text-slate-400'
                                      }`}
                                    >
                                      {isBeBranch ? `${tag}·BE` : `分支${tag}`}
                                    </span>
                                  );
                                })}
                                {unlocked && hasBeChoice && (
                                  <span className="ml-auto text-[10px] text-rose-300/85">含隐藏BE</span>
                                )}
                              </div>
                            </button>

                            {localIdx < steps.length - 1 && (
                              <ArrowRight className="hidden h-4 w-4 shrink-0 text-amber-400/40 md:block" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 底部选中节点详情与操作区 */}
            <div className="border-t border-amber-400/25 bg-[#0d1426] p-4 sm:px-5">
              {isSelectedUnlocked ? (
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif-cn text-sm font-bold text-amber-100">
                        第 {selectedStep.index + 1} 幕 · {selectedStep.title}
                      </span>
                      <span className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-amber-200">
                        <MapPin className="h-3 w-3" />
                        {MAP_SCENE_BY_ID[selectedStep.introScene].name}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        主演：{selectedLeadChar.name}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">
                      主线目标：{selectedStep.objectiveSummary}
                      {typeof pickedBranchIdx === 'number' && (
                        <span className="ml-2 text-amber-300">
                          （曾选分支{['壹', '贰', '叁'][pickedBranchIdx]}）
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isSelectedCurrent && (
                      <Button
                        size="sm"
                        onClick={() => {
                          onOpenChange(false);
                          jumpToCurrentQuestTarget();
                        }}
                        className="gap-1.5 bg-gradient-to-r from-emerald-400 to-amber-300 font-serif-cn font-bold text-slate-950"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        前往当前主线
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onOpenChange(false);
                        replayFromQuestNode(selectedStep.index, 'rewatch');
                      }}
                      className="gap-1.5 border-amber-400/45 bg-amber-500/10 text-amber-100 hover:bg-amber-500/20"
                    >
                      <Play className="h-3.5 w-3.5" />
                      仅重温本幕
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        onOpenChange(false);
                        replayFromQuestNode(selectedStep.index, 'rewind');
                      }}
                      className="gap-1.5 border-rose-400/45 bg-rose-950/35 text-rose-100 hover:bg-rose-500/20"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      从此节点重玩
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    第 {selectedStep.index + 1} 幕尚未解锁，继续推进当前主线即可点亮此节点！
                  </span>
                  <Button
                    size="sm"
                    onClick={() => {
                      onOpenChange(false);
                      jumpToCurrentQuestTarget();
                    }}
                    className="bg-amber-400 font-bold text-slate-950 hover:bg-amber-300"
                  >
                    继续当前主线
                  </Button>
                </div>
              )}
            </div>
          </>
        ) : (
          /* 结局图鉴墙页签（6个爆笑BE + 9个正式结局） */
          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
            <div>
              <div className="mb-2.5 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                <h3 className="font-serif-cn text-sm font-bold text-rose-200">
                  爆笑翻车结局（BE · {beEndings.filter((e) => unlockedEndings.includes(e.id)).length} / {beEndings.length}）
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {beEndings.map((end) => {
                  const unlocked = unlockedEndings.includes(end.id);
                  return (
                    <div
                      key={end.id}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                        unlocked
                          ? 'border-rose-400/55 bg-rose-950/30'
                          : 'border-white/10 bg-black/35 opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-cn text-sm font-bold text-rose-100">
                            {unlocked ? end.title : '？？？ · 未解锁翻车结局'}
                          </span>
                          <Badge variant={unlocked ? 'destructive' : 'secondary'} className="text-[10px]">
                            {unlocked ? end.badge : '未解锁'}
                          </Badge>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          {unlocked ? end.description : `解锁线索：${end.triggerHint}`}
                        </p>
                      </div>
                      {unlocked && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            onOpenChange(false);
                            unlockEnding(end.id, true);
                          }}
                          className="mt-3 w-full border-rose-400/40 bg-rose-500/10 text-xs text-rose-100 hover:bg-rose-500/20"
                        >
                          回顾此结局卡
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2.5 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-300" />
                <h3 className="font-serif-cn text-sm font-bold text-amber-200">
                  山海正统结局（HE / 真结局 · {formalEndings.filter((e) => unlockedEndings.includes(e.id)).length} / {formalEndings.length}）
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {formalEndings.map((end) => {
                  const unlocked = unlockedEndings.includes(end.id);
                  return (
                    <div
                      key={end.id}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                        unlocked
                          ? 'border-amber-300/60 bg-amber-500/12'
                          : 'border-white/10 bg-black/35 opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-cn text-sm font-bold text-amber-100">
                            {unlocked ? end.title : '？？？ · 未解锁正式结局'}
                          </span>
                          <Badge variant={unlocked ? 'default' : 'secondary'} className="text-[10px]">
                            {unlocked ? end.badge : '未解锁'}
                          </Badge>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          {unlocked ? end.description : `解锁条件：${end.triggerHint}`}
                        </p>
                      </div>
                      {unlocked && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            onOpenChange(false);
                            unlockEnding(end.id, true);
                          }}
                          className="mt-3 w-full border-amber-400/45 bg-amber-500/10 text-xs text-amber-100 hover:bg-amber-500/20"
                        >
                          回顾此结局卡
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
