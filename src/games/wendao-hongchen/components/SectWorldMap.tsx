import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Gavel,
  Globe2,
  Home,
  Hourglass,
  MapPin,
  Moon,
  Newspaper,
  PawPrint,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { CHARACTER_DEFS } from '../data/characters';
import { ENDING_LIST } from '../data/endings';
import { COMBAT_ENCOUNTERS } from '../data/enemies';
import { JIANGHU_NEWS_POOL } from '../data/expansions';
import {
  MAIN_QUEST_STEPS,
  MAP_SCENE_BY_ID,
  WORLD_REGION_BY_ID,
  WORLD_REGIONS,
} from '../data/mainQuests';
import { REALMS } from '../data/world';
import { useXiuxianStore } from '../store/useXiuxianStore';
import type { RegionId, SceneId } from '../types';

interface Props {
  onOpenStoryFlow?: () => void;
}

/**
 * 宗门各殿 / 外域险地的舆图地标坐标表（按殿宇数量自动排布，确保不遮挡全景与右侧/底部卷轴面板）
 */
const SECT_PIN_LAYOUTS: Record<number, Array<{ x: number; y: number }>> = {
  1: [{ x: 46, y: 44 }],
  2: [
    { x: 30, y: 42 },
    { x: 66, y: 48 },
  ],
  3: [
    { x: 24, y: 38 },
    { x: 52, y: 28 },
    { x: 74, y: 50 },
  ],
  4: [
    { x: 22, y: 34 },
    { x: 50, y: 24 },
    { x: 76, y: 38 },
    { x: 40, y: 56 },
  ],
  5: [
    { x: 20, y: 32 },
    { x: 48, y: 22 },
    { x: 76, y: 32 },
    { x: 32, y: 56 },
    { x: 64, y: 54 },
  ],
  6: [
    { x: 18, y: 28 },
    { x: 46, y: 20 },
    { x: 76, y: 28 },
    { x: 24, y: 54 },
    { x: 52, y: 48 },
    { x: 78, y: 54 },
  ],
};

function getSectPinCoords(count: number, index: number): { x: number; y: number } {
  const clamped = Math.max(1, Math.min(6, count));
  const layout = SECT_PIN_LAYOUTS[clamped] ?? SECT_PIN_LAYOUTS[6];
  return layout[index % layout.length];
}

/**
 * 九霄两级沉浸式热点舆图（彻底去六宫格卡片化）：
 * - 第一级：九霄浮洲世界舆图 —— 完整展示山海舆图底画 + 古典地标热点 + 悬停/选中卷轴详情
 * - 第二级：宗门内部全景图 / 外域妖地 —— 全屏场景底画 + 各殿地标热点 + 卷轴预览与一键步入
 */
export function SectWorldMap({ onOpenStoryFlow }: Props) {
  const save = useXiuxianStore((s) => s.save);
  const lastSceneId = useXiuxianStore((s) => s.lastSceneId);
  const mapFocusedRegionId = useXiuxianStore((s) => s.mapFocusedRegionId);
  const setMapFocusedRegion = useXiuxianStore((s) => s.setMapFocusedRegion);
  const enterScene = useXiuxianStore((s) => s.enterScene);
  const endTenDayCycle = useXiuxianStore((s) => s.endTenDayCycle);
  const triggerBreakthrough = useXiuxianStore((s) => s.triggerBreakthrough);
  const setCaveOpen = useXiuxianStore((s) => s.setCaveOpen);
  const setPetPalaceOpen = useXiuxianStore((s) => s.setPetPalaceOpen);
  const setTournamentOpen = useXiuxianStore((s) => s.setTournamentOpen);
  const setAuctionOpen = useXiuxianStore((s) => s.setAuctionOpen);
  const triggerExploreEncounter = useXiuxianStore((s) => s.triggerExploreEncounter);

  const [worldBgFailed, setWorldBgFailed] = useState(false);
  const [selectedRegionId, setSelectedRegionId] = useState<RegionId | null>(null);
  const [selectedSceneId, setSelectedSceneId] = useState<SceneId | null>(null);
  const [failedSceneBgs, setFailedSceneBgs] = useState<Record<string, boolean>>({});

  if (!save) return null;

  const q = save.quest ?? { currentIndex: 0, stage: 'intro' as const };
  const currentQuest = MAIN_QUEST_STEPS[q.currentIndex];
  const questTargetSceneId = !currentQuest
    ? null
    : q.stage === 'intro'
      ? currentQuest.introScene
      : q.stage === 'turnin'
        ? currentQuest.turnInScene
        : currentQuest.targetScene;

  const questTargetScene = questTargetSceneId ? MAP_SCENE_BY_ID[questTargetSceneId] : null;
  const questTargetRegion = questTargetScene ? WORLD_REGION_BY_ID[questTargetScene.regionId] : null;

  const currentLocScene = MAP_SCENE_BY_ID[lastSceneId] ?? MAP_SCENE_BY_ID.taisu_terrace;
  const currentLocRegion = WORLD_REGION_BY_ID[currentLocScene.regionId];

  const canBreakthrough = save.player.cultivation >= save.player.maxCultivation;
  const unlockedEndingsCount = (q.unlockedEndings ?? []).length;

  const focusedRegion = mapFocusedRegionId ? WORLD_REGION_BY_ID[mapFocusedRegionId] : null;

  const previewRegionId: RegionId =
    selectedRegionId && WORLD_REGION_BY_ID[selectedRegionId]
      ? selectedRegionId
      : questTargetRegion?.id ?? currentLocRegion.id;
  const previewRegion = WORLD_REGION_BY_ID[previewRegionId] ?? WORLD_REGIONS[0];

  const focusedScenes = focusedRegion
    ? focusedRegion.scenes.map((sid) => MAP_SCENE_BY_ID[sid]).filter(Boolean)
    : [];

  const activeHallId: SceneId | null = focusedRegion
    ? selectedSceneId && focusedRegion.scenes.includes(selectedSceneId)
      ? selectedSceneId
      : questTargetScene && focusedRegion.scenes.includes(questTargetScene.id)
        ? questTargetScene.id
        : focusedRegion.scenes.includes(lastSceneId)
          ? lastSceneId
          : focusedRegion.scenes[0] ?? null
    : null;
  const activeHall = activeHallId ? MAP_SCENE_BY_ID[activeHallId] : null;
  const activeHallWildEnc = activeHall?.wildEncounterId
    ? COMBAT_ENCOUNTERS[activeHall.wildEncounterId]
    : undefined;

  const activeNews = (save.activeNewsIds ?? [])
    .map((id) => JIANGHU_NEWS_POOL.find((n) => n.id === id))
    .filter(Boolean);

  // 去重绘制世界灵脉连线
  const regionEdges: Array<{ from: (typeof WORLD_REGIONS)[number]; to: (typeof WORLD_REGIONS)[number] }> = [];
  const seenEdges = new Set<string>();
  for (const r of WORLD_REGIONS) {
    for (const targetId of r.connections) {
      const key = [r.id, targetId].sort().join('--');
      if (seenEdges.has(key)) continue;
      seenEdges.add(key);
      const target = WORLD_REGION_BY_ID[targetId];
      if (target) regionEdges.push({ from: r, to: target });
    }
  }

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-3 py-3 sm:px-6 sm:py-4">
      {/* 顶部古典舆图标题栏 + 当前坐标 + 主线指引 */}
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#C5A46D]">
            <span className="flex items-center gap-1 font-serif-cn font-semibold">
              <Globe2 className="h-4 w-4" />
              九霄浮洲 · 世界舆图
            </span>
            <span className="flex items-center gap-1 rounded-full border border-[#C5A46D]/35 bg-[#24352F]/80 px-2.5 py-0.5 text-[11px] text-[#E8DFCA]">
              <MapPin className="h-3 w-3 text-[#C5A46D]" />
              身处：{currentLocRegion.name} · {currentLocScene.name}
            </span>
            <span className="flex items-center gap-1 rounded-full border border-[#C5A46D]/25 bg-[#121923]/80 px-2.5 py-0.5 text-[11px] text-[#E8DFCA]/85">
              <Hourglass className="h-3 w-3 text-[#C5A46D]" />
              第 {save.meta.turnCount} 旬
            </span>
            <button
              type="button"
              onClick={onOpenStoryFlow}
              className="flex items-center gap-1 rounded-full border border-[#C5A46D]/35 bg-[#121923]/80 px-2.5 py-0.5 text-[11px] text-[#E8DFCA] transition hover:border-[#C5A46D] hover:bg-[#24352F] cursor-pointer"
            >
              <Trophy className="h-3 w-3 text-[#C5A46D]" />
              结局图鉴 {unlockedEndingsCount}/{ENDING_LIST.length}
            </button>
          </div>

          <h2 className="mt-1 font-serif-cn text-2xl font-bold tracking-wider text-[#E8DFCA] sm:text-3xl">
            {focusedRegion
              ? `${focusedRegion.name} · ${focusedRegion.id === 'outer_wilds' ? '外域妖地' : '宗门全貌'}`
              : currentQuest
                ? currentQuest.actTitle
                : '自由仙途 · 游历九霄'}
          </h2>

          {currentQuest && questTargetScene && questTargetRegion && (
            <p className="mt-1 text-xs text-[#E8DFCA]/80 sm:text-sm">
              主线指引：<span className="font-semibold text-[#C5A46D]">{currentQuest.title}</span> —{' '}
              请前往{' '}
              <span className="font-semibold text-[#E8DFCA] underline decoration-[#C5A46D]/60 underline-offset-4">
                【{questTargetRegion.name} · {questTargetScene.name}】
              </span>
              {q.stage === 'intro'
                ? ' 触发主线剧情'
                : q.stage === 'turnin'
                  ? ' 交付任务领奖'
                  : `（${currentQuest.objectiveSummary}）`}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => triggerExploreEncounter(focusedRegion?.id)}
            className="gap-1 border-[#C5A46D]/35 bg-[#121923]/85 text-xs text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
          >
            <Compass className="h-3.5 w-3.5 text-[#C5A46D]" />
            云游寻奇
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCaveOpen(true)}
            className="gap-1 border-[#C5A46D]/30 bg-[#121923]/85 text-xs text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
          >
            <Home className="h-3.5 w-3.5 text-[#C5A46D]" />
            洞府
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setPetPalaceOpen(true)}
            className="gap-1 border-[#C5A46D]/30 bg-[#121923]/85 text-xs text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
          >
            <PawPrint className="h-3.5 w-3.5 text-[#C5A46D]" />
            灵宠
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setTournamentOpen(true)}
            className="gap-1 border-[#C5A46D]/30 bg-[#121923]/85 text-xs text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
          >
            <Trophy className="h-3.5 w-3.5 text-[#C5A46D]" />
            大比
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setAuctionOpen(true)}
            className="gap-1 border-[#C5A46D]/30 bg-[#121923]/85 text-xs text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#24352F]"
          >
            <Gavel className="h-3.5 w-3.5 text-[#C5A46D]" />
            珍宝阁
          </Button>
          {focusedRegion && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                sfx.click();
                setMapFocusedRegion(null);
              }}
              className="gap-1.5 border-[#C5A46D]/60 bg-[#24352F]/90 font-serif-cn text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#2d433b]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#C5A46D]" />
              返回九霄舆图
            </Button>
          )}
          {canBreakthrough && (
            <Button
              size="sm"
              onClick={triggerBreakthrough}
              className="animate-pulse gap-1.5 border border-[#C5A46D] bg-gradient-to-r from-[#8F4646] to-[#C5A46D] font-serif-cn font-bold text-[#121923]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              立即突破
            </Button>
          )}
        </div>
      </div>

      {/* 本旬九霄风云录（低调玄墨条，不喧宾夺主） */}
      {activeNews.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#C5A46D]/25 bg-[#121923]/85 px-3.5 py-1.5 backdrop-blur-md">
          <span className="flex items-center gap-1 text-[11px] font-bold text-[#C5A46D]">
            <Newspaper className="h-3.5 w-3.5" />
            九霄风云：
          </span>
          {activeNews.map((n) => (
            <span
              key={n!.id}
              title={n!.summary}
              className="flex items-center gap-1.5 rounded-full border border-[#C5A46D]/20 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-[#E8DFCA]/90"
            >
              <span className="rounded bg-[#24352F] px-1 text-[10px] font-bold text-[#C5A46D]">
                {n!.tag}
              </span>
              <span>{n!.title}</span>
              <span className="hidden text-[#C5A46D]/85 sm:inline">· {n!.effectText}</span>
            </span>
          ))}
        </div>
      )}

      {/* ================= 第一级：九霄浮洲世界舆图（纯粹山海地标热点 + 卷轴详情） ================= */}
      {!focusedRegion ? (
        <div className="relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#C5A46D]/40 bg-[#121923]/95 shadow-[0_20px_60px_rgba(0,0,0,0.78)]">
          {/* 完整展示世界舆图美术底画，不被大卡片遮挡 */}
          {!worldBgFailed ? (
            <img
              src="./assets/games/wendao-hongchen/map_jiuxiao_world.webp"
              alt="九霄世界舆图"
              onError={() => setWorldBgFailed(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
            />
          ) : (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 44%, rgba(197,164,109,0.16) 0%, rgba(18,25,35,0.92) 55%, rgba(10,14,22,0.98) 100%)',
              }}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d131d]/90 via-transparent to-[#0d131d]/40" />

          {/* 桌面端：山海方位地标热点图 */}
          <div className="relative hidden min-h-[470px] flex-1 md:block">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <circle
                cx="50"
                cy="46"
                r="26"
                fill="none"
                stroke="rgba(197,164,109,0.18)"
                strokeDasharray="1.5 1.5"
                strokeWidth="0.22"
              />
              <circle
                cx="50"
                cy="46"
                r="42"
                fill="none"
                stroke="rgba(232,223,202,0.12)"
                strokeDasharray="2 2"
                strokeWidth="0.2"
              />
              {regionEdges.map(({ from, to }, idx) => {
                const isHighlight =
                  (questTargetRegion &&
                    (from.id === questTargetRegion.id || to.id === questTargetRegion.id) &&
                    (from.id === currentLocRegion.id || to.id === currentLocRegion.id));
                return (
                  <line
                    key={idx}
                    x1={from.mapX}
                    y1={from.mapY}
                    x2={to.mapX}
                    y2={to.mapY}
                    stroke={isHighlight ? 'rgba(197,164,109,0.85)' : 'rgba(197,164,109,0.28)'}
                    strokeWidth={isHighlight ? '0.5' : '0.26'}
                    strokeDasharray={isHighlight ? '1.6 1' : '1 1.4'}
                  />
                );
              })}
            </svg>

            {/* 紧凑古典地标热点（不遮挡山海地形） */}
            {WORLD_REGIONS.map((region) => {
              const isCurrentRegion = currentLocRegion.id === region.id;
              const isQuestRegion = questTargetRegion?.id === region.id;
              const isSelected = previewRegion.id === region.id;
              const isWild = region.id === 'outer_wilds';
              const questSeal = isQuestRegion
                ? q.stage === 'turnin'
                  ? '交任务'
                  : isWild && q.stage === 'active'
                    ? '讨妖'
                    : '主线'
                : null;

              return (
                <button
                  key={region.id}
                  type="button"
                  onMouseEnter={() => setSelectedRegionId(region.id)}
                  onClick={() => {
                    sfx.click();
                    if (isSelected) {
                      setMapFocusedRegion(region.id);
                    } else {
                      setSelectedRegionId(region.id);
                    }
                  }}
                  onDoubleClick={() => setMapFocusedRegion(region.id)}
                  style={{ left: `${region.mapX}%`, top: `${region.mapY}%` }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-300 cursor-pointer ${
                    isSelected ? 'z-30 scale-110' : isQuestRegion ? 'z-20' : 'z-10 hover:z-30 hover:scale-105'
                  }`}
                >
                  {/* 主线朱砂印章 */}
                  {questSeal && (
                    <span className="mb-1 animate-bounce rounded-sm border border-[#C5A46D]/80 bg-[#8F4646] px-2 py-0.5 font-serif-cn text-[10px] font-bold tracking-widest text-[#E8DFCA] shadow-lg">
                      {questSeal}
                    </span>
                  )}

                  {/* 地标灵光节点 */}
                  <span
                    className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 shadow-lg transition-all ${
                      isQuestRegion
                        ? 'border-[#E8DFCA] bg-[#8F4646] shadow-[0_0_18px_rgba(143,70,70,0.9)]'
                        : isSelected
                          ? 'border-[#E8DFCA] bg-[#C5A46D] shadow-[0_0_18px_rgba(197,164,109,0.85)]'
                          : isCurrentRegion
                            ? 'border-[#C5A46D] bg-[#24352F] shadow-[0_0_14px_rgba(36,53,47,0.9)]'
                            : 'border-[#C5A46D]/80 bg-[#121923]/90 group-hover:bg-[#C5A46D]'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E8DFCA]" />
                  </span>

                  {/* 古典竖/横地标铭牌 */}
                  <div
                    className={`mt-1.5 flex items-center gap-1.5 rounded-lg border px-2.5 py-1 backdrop-blur-md transition-all ${
                      isSelected
                        ? 'border-[#C5A46D] bg-[#121923]/95 text-[#E8DFCA] shadow-[0_6px_24px_rgba(0,0,0,0.8)]'
                        : 'border-[#C5A46D]/45 bg-[#121923]/82 text-[#E8DFCA]/92 group-hover:border-[#C5A46D]'
                    }`}
                  >
                    <span className="font-serif-cn text-xs font-bold tracking-wider whitespace-nowrap">
                      {region.name}
                    </span>
                    {isCurrentRegion && (
                      <span className="rounded bg-[#24352F] px-1 py-0.5 text-[9px] text-[#C5A46D]">
                        所在
                      </span>
                    )}
                  </div>
                </button>
              );
            })}

            {/* 底部悬浮古典卷轴详情栏（不遮挡地图中心） */}
            <div className="absolute bottom-4 left-4 right-4 z-30 mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-xl border border-[#C5A46D]/50 bg-[#121923]/94 px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border border-[#C5A46D]/45 bg-[#24352F] px-2 py-0.5 text-[10px] font-medium text-[#C5A46D]">
                    {previewRegion.factionTag} · {previewRegion.scenes.length}
                    {previewRegion.id === 'outer_wilds' ? '处险地' : '座殿宇'}
                  </span>
                  <h3 className="font-serif-cn text-lg font-bold tracking-wider text-[#E8DFCA]">
                    {previewRegion.name}
                  </h3>
                  <span className="text-xs text-[#C5A46D]/90">{previewRegion.title}</span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-[#E8DFCA]/75">
                  {previewRegion.subtitle}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <div className="hidden -space-x-1.5 sm:flex">
                  {previewRegion.featuredResidents.slice(0, 4).map((cid) => {
                    const def = CHARACTER_DEFS[cid];
                    return (
                      <div
                        key={cid}
                        title={def.name}
                        className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[#C5A46D]/70 bg-[#121923] text-[10px] font-bold text-[#C5A46D]"
                      >
                        <img
                          src={def.portraitUrl}
                          alt={def.name}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none';
                          }}
                          className="h-full w-full object-cover object-top"
                        />
                        <span className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
                          {def.name.slice(0, 1)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <Button
                  size="sm"
                  onClick={() => {
                    sfx.click();
                    setMapFocusedRegion(previewRegion.id);
                  }}
                  className="gap-1.5 border border-[#C5A46D] bg-[#24352F] font-serif-cn font-bold text-[#E8DFCA] hover:bg-[#2f473e]"
                >
                  <span>{previewRegion.id === 'outer_wilds' ? '踏入外域' : '御剑入宗'}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D]" />
                </Button>
              </div>
            </div>
          </div>

          {/* 移动端：紧凑古典地标清单 */}
          <div className="relative z-10 grid grid-cols-1 gap-2.5 p-3.5 sm:grid-cols-2 md:hidden">
            {WORLD_REGIONS.map((region) => {
              const isCurrentRegion = currentLocRegion.id === region.id;
              const isQuestRegion = questTargetRegion?.id === region.id;
              const isWild = region.id === 'outer_wilds';
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setMapFocusedRegion(region.id)}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    isQuestRegion
                      ? 'border-[#C5A46D] bg-[#8F4646]/30 shadow-lg'
                      : 'border-[#C5A46D]/30 bg-[#121923]/90 hover:border-[#C5A46D]/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#24352F] px-2 py-0.5 text-[10px] text-[#C5A46D]">
                      {region.factionTag} · {region.scenes.length}
                      {isWild ? '险地' : '殿'}
                    </span>
                    {isQuestRegion && questTargetScene && (
                      <span className="rounded bg-[#8F4646] px-2 py-0.5 text-[10px] font-bold text-[#E8DFCA]">
                        {isWild && q.stage === 'active' ? '讨妖' : '主线'} · {questTargetScene.name}
                      </span>
                    )}
                    {!isQuestRegion && isCurrentRegion && (
                      <span className="rounded bg-[#24352F] px-2 py-0.5 text-[10px] text-[#E8DFCA]">
                        当前所在
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-serif-cn text-base font-bold text-[#E8DFCA]">
                    {region.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#E8DFCA]/70">{region.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* ================= 第二级：宗门内部全景热点图 / 外域险地 ================= */
        <div className="flex flex-1 flex-col gap-3">
          {/* 顶部宗门快速切换页签 */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#C5A46D]/25 bg-[#121923]/88 px-3 py-2 backdrop-blur-md">
            <span className="mr-1 flex items-center gap-1 text-[11px] text-[#C5A46D]">
              <Compass className="h-3.5 w-3.5" />
              切换地域：
            </span>
            {WORLD_REGIONS.map((r) => {
              const active = r.id === focusedRegion.id;
              const hasQuest = questTargetRegion?.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setMapFocusedRegion(r.id);
                    setSelectedSceneId(null);
                  }}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'border-[#C5A46D] bg-[#24352F] font-bold text-[#E8DFCA]'
                      : hasQuest
                        ? 'border-[#8F4646] bg-[#8F4646]/35 text-[#E8DFCA]'
                        : 'border-[#C5A46D]/20 bg-white/[0.03] text-[#E8DFCA]/75 hover:border-[#C5A46D]/60 hover:text-[#E8DFCA]'
                  }`}
                >
                  <span>{r.name}</span>
                  {hasQuest && !active && <span className="h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />}
                </button>
              );
            })}
          </div>

          {/* 桌面端：全景图 + 各殿热点地标 + 底部古典卷轴预览 */}
          <div className="relative hidden min-h-[440px] flex-1 overflow-hidden rounded-2xl border border-[#C5A46D]/40 bg-[#121923] shadow-[0_20px_60px_rgba(0,0,0,0.8)] md:block">
            {/* 全景底图：随选中/悬停殿宇平滑切换，缺失则优雅降级为水墨云纹 */}
            {activeHall && !failedSceneBgs[activeHall.id] ? (
              <img
                key={activeHall.id}
                src={activeHall.bgUrl}
                alt={activeHall.name}
                onError={() =>
                  setFailedSceneBgs((prev) => ({ ...prev, [activeHall.id]: true }))
                }
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-75 transition-opacity duration-500"
              />
            ) : (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 60% 35%, ${activeHall?.accentColor ?? '#C5A46D'}26 0%, rgba(18,25,35,0.94) 60%, rgba(10,14,22,0.98) 100%)`,
                }}
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d131d]/95 via-[#0d131d]/25 to-[#0d131d]/45" />

            {/* 殿宇石阶连线 */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {focusedScenes.map((sc, idx) => {
                if (idx === 0) return null;
                const prev = getSectPinCoords(focusedScenes.length, idx - 1);
                const curr = getSectPinCoords(focusedScenes.length, idx);
                return (
                  <line
                    key={sc.id}
                    x1={prev.x}
                    y1={prev.y}
                    x2={curr.x}
                    y2={curr.y}
                    stroke="rgba(197,164,109,0.32)"
                    strokeWidth="0.3"
                    strokeDasharray="1.4 1.4"
                  />
                );
              })}
            </svg>

            {/* 宗门各殿热点地标 */}
            {focusedScenes.map((scene, idx) => {
              const pos = getSectPinCoords(focusedScenes.length, idx);
              const isCurrentScene = lastSceneId === scene.id;
              const isQuestScene = questTargetSceneId === scene.id;
              const isSelected = activeHall?.id === scene.id;
              const questSeal = isQuestScene
                ? q.stage === 'turnin'
                  ? '交任务'
                  : q.stage === 'intro'
                    ? '主线剧情'
                    : scene.kind === 'wild'
                      ? '主线讨妖'
                      : '主线目标'
                : null;

              return (
                <button
                  key={scene.id}
                  type="button"
                  onMouseEnter={() => setSelectedSceneId(scene.id)}
                  onClick={() => {
                    sfx.click();
                    if (isSelected) {
                      enterScene(scene.id);
                    } else {
                      setSelectedSceneId(scene.id);
                    }
                  }}
                  onDoubleClick={() => enterScene(scene.id)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-300 cursor-pointer ${
                    isSelected ? 'z-30 scale-110' : isQuestScene ? 'z-20' : 'z-10 hover:z-30 hover:scale-105'
                  }`}
                >
                  {questSeal && (
                    <span className="mb-1 animate-bounce rounded-sm border border-[#C5A46D]/80 bg-[#8F4646] px-2 py-0.5 font-serif-cn text-[10px] font-bold tracking-wider text-[#E8DFCA] shadow-lg">
                      {questSeal}
                    </span>
                  )}

                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border-2 shadow-lg transition-all ${
                      isQuestScene
                        ? 'border-[#E8DFCA] bg-[#8F4646] shadow-[0_0_16px_rgba(143,70,70,0.9)]'
                        : isSelected
                          ? 'border-[#E8DFCA] bg-[#C5A46D] shadow-[0_0_16px_rgba(197,164,109,0.85)]'
                          : isCurrentScene
                            ? 'border-[#C5A46D] bg-[#24352F]'
                            : 'border-[#C5A46D]/80 bg-[#121923]/90 group-hover:bg-[#C5A46D]'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E8DFCA]" />
                  </span>

                  <div
                    className={`mt-1.5 flex items-center gap-1.5 rounded-lg border px-2.5 py-1 backdrop-blur-md transition-all ${
                      isSelected
                        ? 'border-[#C5A46D] bg-[#121923]/95 text-[#E8DFCA] shadow-xl'
                        : 'border-[#C5A46D]/40 bg-[#121923]/82 text-[#E8DFCA]/92 group-hover:border-[#C5A46D]'
                    }`}
                  >
                    {scene.kind === 'wild' && <Swords className="h-3 w-3 text-[#C5A46D]" />}
                    <span className="font-serif-cn text-xs font-bold tracking-wider whitespace-nowrap">
                      {scene.name}
                    </span>
                    <span className="rounded bg-[#24352F] px-1.5 py-0.5 text-[9px] text-[#C5A46D]">
                      {scene.quickTag}
                    </span>
                    {isCurrentScene && (
                      <MapPin className="h-3 w-3 text-[#C5A46D]" />
                    )}
                  </div>
                </button>
              );
            })}

            {/* 底部悬浮殿宇详情卷轴 */}
            {activeHall && (
              <div className="absolute bottom-4 left-4 right-4 z-30 mx-auto flex max-w-4xl items-center justify-between gap-4 rounded-xl border border-[#C5A46D]/50 bg-[#121923]/94 px-4 py-3.5 shadow-[0_14px_45px_rgba(0,0,0,0.88)] backdrop-blur-xl">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-[#C5A46D]/45 bg-[#24352F] px-2 py-0.5 text-[10px] font-medium text-[#C5A46D]">
                      {activeHall.quickTag}
                    </span>
                    <h3 className="font-serif-cn text-lg font-bold tracking-wider text-[#E8DFCA]">
                      {activeHall.name}
                    </h3>
                    {lastSceneId === activeHall.id && (
                      <span className="rounded-full border border-[#C5A46D]/40 bg-[#24352F]/70 px-2 py-0.5 text-[10px] text-[#C5A46D]">
                        当前所在
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#E8DFCA]/80">
                    {activeHall.subtitle}
                  </p>
                  {activeHallWildEnc && (
                    <p className="mt-1 text-[11px] font-medium text-[#C5A46D]">
                      盘踞妖兽：{activeHallWildEnc.title}（推荐{' '}
                      {REALMS[Math.min(activeHallWildEnc.recommendedRealm, REALMS.length - 1)].name}期）
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div className="flex -space-x-2">
                    {activeHall.residents.map((cid) => {
                      const def = CHARACTER_DEFS[cid];
                      const rel = save.characters[cid]?.relation ?? 0;
                      return (
                        <div
                          key={cid}
                          title={`${def.name}（好感 ${rel}）`}
                          className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#C5A46D]/75 bg-[#121923] text-[10px] font-bold text-[#C5A46D] shadow-md"
                        >
                          <img
                            src={def.portraitUrl}
                            alt={def.name}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                            className="h-full w-full object-cover object-top"
                          />
                          <span className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
                            {def.name.slice(0, 1)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <Button
                    size="sm"
                    onClick={() => enterScene(activeHall.id)}
                    className="gap-1.5 border border-[#C5A46D] bg-[#24352F] font-serif-cn font-bold text-[#E8DFCA] hover:bg-[#2f473e]"
                  >
                    <span>{activeHall.kind === 'wild' ? '御剑深入' : '步入此殿'}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D]" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* 移动端：紧凑殿宇清单 */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:hidden">
            {focusedScenes.map((scene) => {
              const isCurrentScene = lastSceneId === scene.id;
              const isQuestScene = questTargetSceneId === scene.id;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => enterScene(scene.id)}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    isQuestScene
                      ? 'border-[#C5A46D] bg-[#8F4646]/30 shadow-lg'
                      : 'border-[#C5A46D]/30 bg-[#121923]/92 hover:border-[#C5A46D]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#24352F] px-2 py-0.5 text-[10px] text-[#C5A46D]">
                      {scene.quickTag}
                    </span>
                    {isQuestScene ? (
                      <span className="rounded bg-[#8F4646] px-2 py-0.5 text-[10px] font-bold text-[#E8DFCA]">
                        主线目标
                      </span>
                    ) : isCurrentScene ? (
                      <span className="rounded bg-[#24352F] px-2 py-0.5 text-[10px] text-[#E8DFCA]">
                        当前位置
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-2 font-serif-cn text-base font-bold text-[#E8DFCA]">
                    {scene.name}
                  </h3>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#E8DFCA]/70">{scene.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 底部行动条：精力状态 + 一键结旬休整 */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C5A46D]/30 bg-[#121923]/90 px-4 py-2.5 backdrop-blur-lg">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: save.player.maxAp }).map((_, i) => (
              <span
                key={i}
                className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                  i < save.player.ap
                    ? 'border-[#C5A46D] bg-[#24352F] text-[#C5A46D]'
                    : 'border-[#C5A46D]/20 bg-black/40 text-[#E8DFCA]/25'
                }`}
              >
                <Zap className="h-3 w-3" />
              </span>
            ))}
          </div>
          <div className="text-xs text-[#E8DFCA]/80">
            <p className="font-medium text-[#E8DFCA]">
              本旬精力：{save.player.ap} / {save.player.maxAp} · 御剑跨殿移动免费
            </p>
            <p className="text-[11px] text-[#E8DFCA]/60">
              {save.player.ap > 0
                ? '悬停查看各宗门与殿宇详情，点击地标即可御剑前往。'
                : '本旬精力已尽，点击右侧【结旬休整】回满气血精力并结算洞府产出。'}
            </p>
          </div>
        </div>

        <Button
          size="sm"
          onClick={endTenDayCycle}
          className={`gap-1.5 border font-serif-cn font-bold ${
            save.player.ap === 0
              ? 'animate-pulse border-[#C5A46D] bg-gradient-to-r from-[#8F4646] to-[#a95848] text-[#E8DFCA]'
              : 'border-[#C5A46D]/55 bg-[#24352F] text-[#E8DFCA] hover:border-[#C5A46D] hover:bg-[#2f473e]'
          }`}
        >
          <Moon className="h-4 w-4 text-[#C5A46D]" />
          结旬休整（回满气血精力）
        </Button>
      </div>
    </div>
  );
}
