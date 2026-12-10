import { useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  Coins,
  Cpu,
  GitBranch,
  Home,
  ImagePlus,
  Map,
  Music,
  PawPrint,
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
import { SECT_RANKS } from '../data/expansions';
import { MAIN_QUEST_STEPS, MAP_SCENE_BY_ID, WORLD_REGION_BY_ID } from '../data/mainQuests';
import { getRealmDisplay, PHASE_LABELS } from '../data/world';
import { useXiuxianStore } from '../store/useXiuxianStore';

interface Props {
  onOpenSave: () => void;
  onOpenRoster: () => void;
  onOpenBag: () => void;
  onOpenStudio: () => void;
  onOpenStoryFlow: () => void;
}

export function TopStatusBar({ onOpenSave, onOpenRoster, onOpenBag, onOpenStudio, onOpenStoryFlow }: Props) {
  const navigate = useNavigate();
  const save = useXiuxianStore((s) => s.save);
  const openWorldMap = useXiuxianStore((s) => s.openWorldMap);
  const triggerBreakthrough = useXiuxianStore((s) => s.triggerBreakthrough);
  const jumpToCurrentQuestTarget = useXiuxianStore((s) => s.jumpToCurrentQuestTarget);
  const setCaveOpen = useXiuxianStore((s) => s.setCaveOpen);
  const setPetPalaceOpen = useXiuxianStore((s) => s.setPetPalaceOpen);
  const { setDialogOpen, isConfigured } = useLLMStore();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sfxOn, setSfxOn] = useState(sfx.isEnabled());
  const [bgmOn, setBgmOn] = useState(sfx.isBgmPlaying());

  if (!save) return null;
  const { player } = save;
  const bagCount = save.inventory.reduce((sum, i) => sum + i.count, 0);
  const cultPct = Math.min(100, Math.round((player.cultivation / player.maxCultivation) * 100));
  const canBreakthrough = player.cultivation >= player.maxCultivation;
  const sectRankDef = SECT_RANKS[player.sectRank ?? 0] ?? SECT_RANKS[0];

  const q = save.quest ?? { currentIndex: 0, stage: 'intro' as const };
  const currentQuest = MAIN_QUEST_STEPS[q.currentIndex];

  const formatLoc = (sceneId: keyof typeof MAP_SCENE_BY_ID) => {
    const sc = MAP_SCENE_BY_ID[sceneId];
    const reg = WORLD_REGION_BY_ID[sc.regionId];
    return `${reg.name} · ${sc.name}`;
  };

  const questBadgeText = !currentQuest
    ? '全主线已通关 · 游历九霄'
    : q.stage === 'intro'
      ? `主线 ${q.currentIndex + 1}/12 · 赴【${formatLoc(currentQuest.introScene)}】触发剧情`
      : q.stage === 'turnin'
        ? `主线达成！赴【${formatLoc(currentQuest.turnInScene)}】交任务`
        : `主线 ${q.currentIndex + 1}/12 · ${currentQuest.objectiveSummary}`;

  return (
    <header className="relative z-30 border-b border-amber-400/20 bg-[#080d18]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 sm:px-5 sm:py-2">
        {/* 左侧：极简修仙核心属性（境界/宗门阶位/修为/灵石/本旬精力） */}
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
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-serif-cn text-sm font-bold text-amber-100 sm:text-base">
                {player.name}
              </span>
              <span className="rounded border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-medium text-amber-200">
                {getRealmDisplay(player.realmIndex, player.realmStage)}
              </span>
              <span className="rounded border border-sky-400/35 bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-200">
                {sectRankDef.title}
              </span>
              {(player.reincarnationCount ?? 0) > 0 && (
                <span className="rounded border border-purple-400/40 bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-medium text-purple-200">
                  第{(player.reincarnationCount ?? 0) + 1}世轮回
                </span>
              )}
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

        {/* 中央：常驻金色主线任务追踪条（点击打开世界舆图指引目标，不直接瞬移） */}
        <button
          type="button"
          onClick={jumpToCurrentQuestTarget}
          className={`order-last flex w-full items-center gap-2 rounded-full border px-3 py-1 text-left transition-all cursor-pointer sm:order-none sm:w-auto sm:max-w-xl sm:px-3.5 sm:py-1.5 ${
            q.stage === 'turnin'
              ? 'animate-pulse border-emerald-300 bg-emerald-950/75 text-emerald-100 shadow-[0_0_20px_rgba(52,211,153,0.45)]'
              : 'border-amber-400/50 bg-amber-500/12 text-amber-100 hover:border-amber-300 hover:bg-amber-500/20'
          }`}
        >
          <Sparkles className={`h-3.5 w-3.5 shrink-0 ${q.stage === 'turnin' ? 'text-emerald-300' : 'text-amber-300'}`} />
          <span className="truncate text-xs font-medium">{questBadgeText}</span>
          {currentQuest && (
            <span className="ml-1 flex shrink-0 items-center gap-0.5 rounded-full bg-amber-400/90 px-2 py-0.5 text-[10px] font-bold text-slate-950">
              <Map className="h-2.5 w-2.5" />
              舆图
            </span>
          )}
        </button>

        {/* 右侧：极简按钮（舆图、故事线、红颜/纳戒、存档、折叠设置） */}
        <div className="relative flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-amber-400/45 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25"
            onClick={() => openWorldMap(null)}
          >
            <Map className="h-3.5 w-3.5 text-amber-300" />
            <span>舆图</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-emerald-400/35 bg-emerald-500/10 text-emerald-100 hover:bg-emerald-500/20"
            onClick={() => {
              sfx.click();
              setCaveOpen(true);
            }}
          >
            <Home className="h-3.5 w-3.5 text-emerald-300" />
            <span className="hidden lg:inline">洞府法宝</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-rose-400/35 bg-rose-500/10 text-rose-100 hover:bg-rose-500/20"
            onClick={() => {
              sfx.click();
              setPetPalaceOpen(true);
            }}
          >
            <PawPrint className="h-3.5 w-3.5 text-rose-300" />
            <span className="hidden lg:inline">灵宠阁</span>
          </Button>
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
            className="gap-1.5 border-amber-400/45 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25"
            onClick={() => {
              sfx.click();
              onOpenBag();
            }}
          >
            <Backpack className="h-3.5 w-3.5 text-amber-300" />
            <span>纳戒</span>
            <span className="rounded-full bg-amber-400/25 px-1.5 text-[10px] font-bold text-amber-200">
              {bagCount}
            </span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 border-rose-400/35 bg-white/5 text-rose-100 hover:bg-rose-500/15"
            onClick={() => {
              sfx.click();
              onOpenRoster();
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-rose-300" />
            <span className="hidden sm:inline">红颜谱</span>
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
