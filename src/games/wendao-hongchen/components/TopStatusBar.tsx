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
  Maximize2,
  Minimize2,
  Music,
  PawPrint,
  Save,
  Settings,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { sfx } from '@/core/sfx';
import { useLLMStore } from '@/platform/store/useLLMStore';
import { SPIRIT_ROOT_TIERS } from '../data/cultivationSystems';
import { SECT_RANKS } from '../data/expansions';
import { MAIN_QUEST_STEPS, MAP_SCENE_BY_ID, WORLD_REGION_BY_ID } from '../data/mainQuests';
import { getRealmDisplay, PHASE_LABELS } from '../data/world';
import { computePlayerCombatStats } from '../engine/combatEngine';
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
  const storyBeatMode = useXiuxianStore((s) => s.storyBeatMode);
  const openWorldMap = useXiuxianStore((s) => s.openWorldMap);
  const triggerBreakthrough = useXiuxianStore((s) => s.triggerBreakthrough);
  const jumpToCurrentQuestTarget = useXiuxianStore((s) => s.jumpToCurrentQuestTarget);
  const setCaveOpen = useXiuxianStore((s) => s.setCaveOpen);
  const setPetPalaceOpen = useXiuxianStore((s) => s.setPetPalaceOpen);
  const setCultivationPanelOpen = useXiuxianStore((s) => s.setCultivationPanelOpen);
  const { setDialogOpen, isConfigured } = useLLMStore();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sfxOn, setSfxOn] = useState(sfx.isEnabled());
  const [bgmOn, setBgmOn] = useState(sfx.isBgmPlaying());
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));

  if (!save) return null;
  const { player } = save;
  const isStoryPlaying = storyBeatMode !== 'none';
  const stats = computePlayerCombatStats(save);
  const rootTier = SPIRIT_ROOT_TIERS[player.spiritRootTier ?? 'flawed'] ?? SPIRIT_ROOT_TIERS.flawed;
  const bagCount = save.inventory.reduce((sum, i) => sum + i.count, 0);
  const cultPct = Math.min(100, Math.round((player.cultivation / player.maxCultivation) * 100));
  const canBreakthrough = player.cultivation >= player.maxCultivation;
  const sectRankDef = SECT_RANKS[player.sectRank ?? 0] ?? SECT_RANKS[0];

  const q = save.quest ?? { currentIndex: 0, stage: 'intro' as const };
  const currentQuest = MAIN_QUEST_STEPS[q.currentIndex];

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore fullscreen denial
    }
  };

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
    <header
      className={`relative z-30 border-b border-[#C5A46D]/25 bg-[#121923]/92 backdrop-blur-md transition-opacity duration-300 ${
        isStoryPlaying ? 'opacity-80 hover:opacity-100' : 'opacity-100'
      }`}
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2">
        {/* 左侧：统一古风角色状态条 */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            title="返回星河游坊大厅"
            className="hover:bg-[#24352F]/70"
            onClick={() => {
              sfx.stopBgm();
              navigate('/');
            }}
          >
            <ArrowLeft className="h-4 w-4 text-[#C5A46D]" />
          </Button>

          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-serif-cn text-sm font-bold text-[#E8DFCA]">
                {player.name}
              </span>
              <span className="rounded border border-[#C5A46D]/45 bg-[#24352F]/85 px-1.5 py-0.5 text-[10px] font-medium text-[#E8DFCA]">
                {getRealmDisplay(player.realmIndex, player.realmStage)}
              </span>
              <span className="rounded border border-[#C5A46D]/25 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-[#C5A46D]">
                {sectRankDef.title}
              </span>
              <span
                className="hidden rounded border border-[#C5A46D]/25 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-[#E8DFCA]/80 md:inline"
                title={rootTier.name}
              >
                {rootTier.name}
              </span>
              {canBreakthrough && (
                <button
                  type="button"
                  onClick={triggerBreakthrough}
                  className="animate-pulse rounded-full border border-[#C5A46D] bg-gradient-to-r from-[#8F4646] to-[#C5A46D] px-2.5 py-0.5 text-[10px] font-bold text-[#121923] shadow-[0_0_12px_rgba(197,164,109,0.55)] cursor-pointer"
                >
                  {player.realmStage === 3 ? '⚡ 渡劫破境' : '✦ 点击突破'}
                </button>
              )}
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-[#E8DFCA]/75">
              <span>
                第{player.year}年{player.month}月{PHASE_LABELS[player.phase]}
              </span>
              <span className="text-[#E8DFCA]/90">
                气血 {player.hp ?? stats.maxHp}/{stats.maxHp}
              </span>
              <span className="text-[#C5A46D]/90">
                灵力 {player.mp ?? stats.maxMp}/{stats.maxMp}
              </span>
              <span className="hidden text-[#E8DFCA]/80 sm:inline">
                攻{stats.atk} 防{stats.def}
              </span>
              <div className="flex w-16 items-center gap-1" title={`修为 ${player.cultivation}/${player.maxCultivation}`}>
                <Progress value={cultPct} className="h-1.5" />
                <span className="text-[10px] text-[#C5A46D]">{cultPct}%</span>
              </div>
              <span className="flex items-center gap-0.5 text-[#C5A46D]">
                <Coins className="h-3 w-3" />
                {player.spiritStones}
              </span>
              <span className="flex items-center gap-0.5 text-[#E8DFCA]" title="本旬精力">
                <Zap className="h-3 w-3 text-[#C5A46D]" />
                {player.ap}/{player.maxAp}
              </span>
            </div>
          </div>
        </div>

        {/* 中央：主线任务追踪条（剧情演出时自动低调收敛） */}
        <button
          type="button"
          onClick={jumpToCurrentQuestTarget}
          className={`order-last flex w-full items-center gap-2 rounded-full border px-3 py-1 text-left transition-all cursor-pointer sm:order-none sm:w-auto sm:max-w-md sm:px-3.5 sm:py-1.5 ${
            q.stage === 'turnin'
              ? 'border-[#C5A46D] bg-[#8F4646]/80 text-[#E8DFCA] shadow-[0_0_18px_rgba(143,70,70,0.45)]'
              : 'border-[#C5A46D]/40 bg-[#24352F]/60 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]/90'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C5A46D]" />
          <span className="truncate text-xs font-medium">{questBadgeText}</span>
          {currentQuest && (
            <span className="ml-1 flex shrink-0 items-center gap-0.5 rounded-full bg-[#C5A46D] px-2 py-0.5 text-[10px] font-bold text-[#121923]">
              <Map className="h-2.5 w-2.5" />
              舆图
            </span>
          )}
        </button>

        {/* 右侧：统一玄墨古金导航入口（剧情播放时自动收敛次要按钮） */}
        <div
          className={`relative flex items-center gap-1 transition-opacity ${
            isStoryPlaying ? 'opacity-60 hover:opacity-100' : 'opacity-100'
          }`}
        >
          <Button
            variant="outline"
            size="sm"
            className="gap-1 border-[#C5A46D]/35 bg-[#121923]/80 px-2 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
            onClick={() => openWorldMap(null)}
          >
            <Map className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span className="hidden sm:inline">舆图</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 border-[#C5A46D]/35 bg-[#121923]/80 px-2 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
            onClick={() => {
              sfx.click();
              setCultivationPanelOpen(true);
            }}
          >
            <Swords className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span>功法</span>
          </Button>
          {!isStoryPlaying && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="gap-1 border-[#C5A46D]/30 bg-[#121923]/80 px-2 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
                onClick={() => {
                  sfx.click();
                  setCaveOpen(true);
                }}
              >
                <Home className="h-3.5 w-3.5 text-[#C5A46D]" />
                <span className="hidden lg:inline">洞府</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1 border-[#C5A46D]/30 bg-[#121923]/80 px-2 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
                onClick={() => {
                  sfx.click();
                  setPetPalaceOpen(true);
                }}
              >
                <PawPrint className="h-3.5 w-3.5 text-[#C5A46D]" />
                <span className="hidden lg:inline">灵宠</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1 border-[#C5A46D]/30 bg-[#121923]/80 px-2 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
                onClick={() => {
                  sfx.click();
                  onOpenStoryFlow();
                }}
              >
                <GitBranch className="h-3.5 w-3.5 text-[#C5A46D]" />
                <span className="hidden xl:inline">故事线</span>
              </Button>
            </>
          )}
          <Button
            variant="outline"
            size="sm"
            className="gap-1 border-[#C5A46D]/35 bg-[#121923]/80 px-2 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
            onClick={() => {
              sfx.click();
              onOpenBag();
            }}
          >
            <Backpack className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span className="rounded-full bg-[#24352F] px-1 text-[10px] font-bold text-[#C5A46D]">
              {bagCount}
            </span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1 border-[#C5A46D]/35 bg-[#121923]/80 px-2 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
            onClick={() => {
              sfx.click();
              onOpenRoster();
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span className="hidden sm:inline">红颜谱</span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            title={isFullscreen ? '退出全屏' : '全屏横屏游玩'}
            className="h-8 w-8 border-[#C5A46D]/25 bg-[#121923]/80 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="存档"
            className="h-8 w-8 border-[#C5A46D]/25 bg-[#121923]/80 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
            onClick={() => {
              sfx.click();
              onOpenSave();
            }}
          >
            <Save className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            title="游戏设置"
            className="h-8 w-8 border-[#C5A46D]/25 bg-[#121923]/80 text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
            onClick={() => {
              sfx.click();
              setSettingsOpen((v) => !v);
            }}
          >
            <Settings className="h-3.5 w-3.5" />
          </Button>

          {settingsOpen && (
            <div className="absolute right-0 top-11 z-50 w-56 space-y-1.5 rounded-2xl border border-[#C5A46D]/40 bg-[#121923]/98 p-2.5 shadow-2xl backdrop-blur-xl">
              <button
                type="button"
                onClick={() => {
                  const next = !sfxOn;
                  sfx.setEnabled(next);
                  setSfxOn(next);
                  if (!next) setBgmOn(false);
                  else sfx.click();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-[#E8DFCA] hover:bg-[#24352F]/80 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {sfxOn ? <Volume2 className="h-4 w-4 text-[#C5A46D]" /> : <VolumeX className="h-4 w-4 text-[#E8DFCA]/45" />}
                  游戏音效
                </span>
                <span className={sfxOn ? 'text-[#C5A46D]' : 'text-[#E8DFCA]/45'}>{sfxOn ? '开' : '关'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const playing = sfx.toggleBgm();
                  setBgmOn(playing);
                  if (playing) setSfxOn(true);
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-[#E8DFCA] hover:bg-[#24352F]/80 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Music className="h-4 w-4 text-[#C5A46D]" />
                  古风背景乐
                </span>
                <span className={bgmOn ? 'text-[#C5A46D]' : 'text-[#E8DFCA]/45'}>{bgmOn ? '播放中' : '关'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setDialogOpen(true);
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-[#E8DFCA] hover:bg-[#24352F]/80 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-[#C5A46D]" />
                  本地灵犀模型
                </span>
                <span className={isConfigured() ? 'text-[#C5A46D]' : 'text-[#E8DFCA]/65'}>
                  {isConfigured() ? '已连接' : '可选配'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  onOpenStudio();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs text-[#E8DFCA] hover:bg-[#24352F]/80 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ImagePlus className="h-4 w-4 text-[#C5A46D]" />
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
