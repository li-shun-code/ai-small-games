import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Backpack,
  Coins,
  Cpu,
  GitBranch,
  ImagePlus,
  Music,
  Save,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { sfx } from '@/core/sfx';
import { useLLMStore } from '@/platform/store/useLLMStore';
import { MAIN_QUEST_STEPS, MAP_SCENE_BY_ID } from '../data/mainQuests';
import { getRealmDisplay, PHASE_LABELS } from '../data/world';
import { useXiuxianStore } from '../store/useXiuxianStore';

interface Props {
  onOpenSave: () => void;
  onOpenRoster: () => void;
  onOpenStudio: () => void;
  onOpenStoryFlow: () => void;
}

export function TopStatusBar({ onOpenSave, onOpenRoster, onOpenStudio, onOpenStoryFlow }: Props) {
  const navigate = useNavigate();
  const save = useXiuxianStore((s) => s.save);
  const triggerBreakthrough = useXiuxianStore((s) => s.triggerBreakthrough);
  const jumpToCurrentQuestTarget = useXiuxianStore((s) => s.jumpToCurrentQuestTarget);
  const { setDialogOpen, isConfigured } = useLLMStore();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sfxOn, setSfxOn] = useState(sfx.isEnabled());
  const [bgmOn, setBgmOn] = useState(sfx.isBgmPlaying());

  if (!save) return null;
  const { player } = save;
  const cultPct = Math.min(100, Math.round((player.cultivation / player.maxCultivation) * 100));
  const canBreakthrough = player.cultivation >= player.maxCultivation;

  const q = save.quest ?? { currentIndex: 0, stage: 'intro' as const };
  const currentQuest = MAIN_QUEST_STEPS[q.currentIndex];

  const questBadgeText = !currentQuest
    ? '全主线已通关 · 自由修仙'
    : q.stage === 'intro'
      ? `主线 ${q.currentIndex + 1}/12 · 前往【${MAP_SCENE_BY_ID[currentQuest.introScene].name}】触发剧情`
      : q.stage === 'turnin'
        ? `主线达成！前往【${MAP_SCENE_BY_ID[currentQuest.turnInScene].name}】交任务`
        : `主线 ${q.currentIndex + 1}/12 · ${currentQuest.objectiveSummary}`;

  return (
    <header className="relative z-30 border-b border-amber-400/20 bg-[#080d18]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
        {/* 左侧：极简修仙核心属性（境界/修为/灵石/本旬精力） */}
        <div className="flex items-center gap-2.5">
          <Button
            variant="ghost"
            size="icon"
            title="返回星河游坊大厅"
            onClick={() => {
              sfx.stopBgm();
              navigate('/');
            }}
          >
            <ArrowLeft className="h-4 w-4 text-amber-200" />
          </Button>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-serif-cn text-sm font-bold text-amber-100 sm:text-base">
                {player.name}
              </span>
              <span className="rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-200">
                {getRealmDisplay(player.realmIndex, player.realmStage)}
              </span>
              {canBreakthrough && (
                <button
                  type="button"
                  onClick={triggerBreakthrough}
                  className="animate-pulse rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 px-2.5 py-0.5 text-[11px] font-bold text-slate-950 shadow-[0_0_14px_rgba(251,191,36,0.8)] cursor-pointer"
                >
                  {player.realmStage === 3 ? '⚡ 渡劫破境' : '✦ 点击突破'}
                </button>
              )}
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-2.5 text-[11px] text-slate-300/85">
              <span>
                第{player.year}年{player.month}月{PHASE_LABELS[player.phase]}
              </span>
              <div className="flex w-20 items-center gap-1">
                <Progress value={cultPct} className="h-1.5" />
                <span className="text-[10px] text-amber-300">{cultPct}%</span>
              </div>
              <span className="flex items-center gap-0.5 text-amber-300">
                <Coins className="h-3 w-3" />
                {player.spiritStones}
              </span>
              <span className="flex items-center gap-1 text-sky-300" title="每旬精力，用完可点结旬休整回满">
                <Zap className="h-3 w-3" />
                精力 {player.ap}/{player.maxAp}
              </span>
            </div>
          </div>
        </div>

        {/* 中央：常驻金色主线任务追踪条（点一下直接寻路过去！） */}
        <button
          type="button"
          onClick={jumpToCurrentQuestTarget}
          className={`flex max-w-xl items-center gap-2 rounded-full border px-3.5 py-1.5 text-left transition-all cursor-pointer ${
            q.stage === 'turnin'
              ? 'animate-pulse border-emerald-300 bg-emerald-950/75 text-emerald-100 shadow-[0_0_20px_rgba(52,211,153,0.45)]'
              : 'border-amber-400/50 bg-amber-500/12 text-amber-100 hover:border-amber-300 hover:bg-amber-500/20'
          }`}
        >
          <Sparkles className={`h-3.5 w-3.5 shrink-0 ${q.stage === 'turnin' ? 'text-emerald-300' : 'text-amber-300'}`} />
          <span className="truncate text-xs font-medium">{questBadgeText}</span>
          {currentQuest && (
            <span className="ml-1 flex shrink-0 items-center gap-0.5 rounded-full bg-amber-400/90 px-2 py-0.5 text-[10px] font-bold text-slate-950">
              前往
              <ArrowRight className="h-2.5 w-2.5" />
            </span>
          )}
        </button>

        {/* 右侧：极简按钮（故事线、红颜/纳戒、存档、折叠设置） */}
        <div className="relative flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-amber-400/35 bg-white/5 text-amber-100 hover:bg-amber-500/15"
            onClick={() => {
              sfx.click();
              onOpenStoryFlow();
            }}
          >
            <GitBranch className="h-3.5 w-3.5 text-amber-300" />
            <span>故事线</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-amber-400/35 bg-white/5 text-amber-100 hover:bg-amber-500/15"
            onClick={() => {
              sfx.click();
              onOpenRoster();
            }}
          >
            <Backpack className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">红颜 · 纳戒</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 border-white/20 bg-white/5 text-slate-200 hover:bg-white/10"
            onClick={() => {
              sfx.click();
              onOpenSave();
            }}
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">存档</span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="游戏设置 / 音效 / AI 模型 / 立绘工坊"
            className="border-white/20 bg-white/5 text-slate-200 hover:bg-white/10"
            onClick={() => {
              sfx.click();
              setSettingsOpen((v) => !v);
            }}
          >
            <Settings className="h-4 w-4" />
          </Button>

          {/* 折叠设置菜单，保持主画面干净 */}
          {settingsOpen && (
            <div className="absolute right-0 top-11 z-50 w-56 space-y-1.5 rounded-2xl border border-amber-400/35 bg-[#0b101e]/98 p-2.5 shadow-2xl backdrop-blur-xl">
              <button
                type="button"
                onClick={() => {
                  const next = !sfxOn;
                  sfx.setEnabled(next);
                  setSfxOn(next);
                  if (!next) setBgmOn(false);
                  else sfx.click();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {sfxOn ? <Volume2 className="h-4 w-4 text-amber-300" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
                  游戏音效
                </span>
                <span className={sfxOn ? 'text-emerald-300' : 'text-slate-500'}>{sfxOn ? '开' : '关'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const playing = sfx.toggleBgm();
                  setBgmOn(playing);
                  if (playing) setSfxOn(true);
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Music className="h-4 w-4 text-amber-300" />
                  古风背景乐
                </span>
                <span className={bgmOn ? 'text-emerald-300' : 'text-slate-500'}>{bgmOn ? '播放中' : '关'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setDialogOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-sky-300" />
                  本地 AI 模型
                </span>
                <span className={isConfigured() ? 'text-emerald-300' : 'text-amber-300'}>
                  {isConfigured() ? '已连接' : '可选配'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  onOpenStudio();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ImagePlus className="h-4 w-4 text-amber-300" />
                  自定义立绘工坊
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
