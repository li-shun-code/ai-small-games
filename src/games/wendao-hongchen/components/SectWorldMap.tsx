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
import { CHARACTER_DEFS } from '../data/characters';
import { ENDING_LIST } from '../data/endings';
import { COMBAT_ENCOUNTERS } from '../data/enemies';
import { JIANGHU_NEWS_POOL } from '../data/expansions';
import {
  MAIN_QUEST_STEPS,
  MAP_SCENE_BY_ID,
  WORLD_REGION_BY_ID,
  WORLD_REGIONS,
  type MapSceneDef,
} from '../data/mainQuests';
import { REALMS } from '../data/world';
import { useXiuxianStore } from '../store/useXiuxianStore';

interface Props {
  onOpenStoryFlow?: () => void;
}

/**
 * 殿宇/外域卡片底图：有实拍图直接渲染，缺失素材自动优雅降级为水墨星轨意象占位（不裂图）
 */
function SceneCardBackdrop({ scene }: { scene: MapSceneDef }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="absolute inset-0 flex items-center justify-center overflow-hidden"
        style={{
          background: `radial-gradient(circle at 70% 25%, ${scene.accentColor}2e 0%, rgba(10,16,32,0.92) 60%, rgba(5,9,18,0.98) 100%)`,
        }}
      >
        <div
          className="h-44 w-44 rounded-full border border-dashed opacity-20"
          style={{ borderColor: scene.accentColor }}
        />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-serif-cn text-4xl font-bold tracking-[0.25em] text-white/10 select-none">
          {scene.name}
        </span>
      </div>
    );
  }

  return (
    <img
      src={scene.bgUrl}
      alt={scene.name}
      onError={() => setFailed(true)}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
    />
  );
}

/**
 * 九霄两级交互式世界舆图：
 * - 第一级：九霄世界舆图（6 大宗门/外域，含山海方位布局、灵脉航线、当前位置与主线脉冲指引）
 * - 第二级：宗门内部各殿 / 外域妖地详情（点击御剑前往，免费不耗精力；缺图自动水墨占位）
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
  const cyclesRemaining = q.cyclesRemaining ?? 12;
  const unlockedEndingsCount = (q.unlockedEndings ?? []).length;

  const focusedRegion = mapFocusedRegionId ? WORLD_REGION_BY_ID[mapFocusedRegionId] : null;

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
      {/* 顶部舆图标题栏 + 当前坐标 + 主线指引 */}
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300/90">
            <span className="flex items-center gap-1">
              <Globe2 className="h-4 w-4" />
              九霄浮洲 · 世界舆图
            </span>
            <span className="flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-950/60 px-2.5 py-0.5 text-[11px] text-emerald-200">
              <MapPin className="h-3 w-3" />
              当前身处：{currentLocRegion.name} · {currentLocScene.name}
            </span>
            <span className="flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-950/60 px-2.5 py-0.5 text-[11px] text-sky-200">
              <Hourglass className="h-3 w-3" />
              星潮倒计时：{cyclesRemaining} 旬
            </span>
            <button
              type="button"
              onClick={onOpenStoryFlow}
              className="flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] text-amber-200 transition hover:bg-amber-500/25 cursor-pointer"
            >
              <Trophy className="h-3 w-3" />
              结局图鉴：{unlockedEndingsCount} / {ENDING_LIST.length}
            </button>
          </div>

          <h2 className="mt-1 font-serif-cn text-2xl font-bold tracking-wider text-amber-100 sm:text-3xl">
            {focusedRegion
              ? `${focusedRegion.name} · ${focusedRegion.id === 'outer_wilds' ? '外域妖地' : '宗门各殿'}`
              : currentQuest
                ? currentQuest.actTitle
                : '自由仙途 · 游历九霄'}
          </h2>

          {currentQuest && questTargetScene && questTargetRegion && (
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              主线指引：<span className="font-semibold text-amber-200">{currentQuest.title}</span> —{' '}
              请前往{' '}
              <span className="font-semibold text-amber-300">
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
            className="gap-1 border-sky-400/45 bg-sky-950/45 text-xs text-sky-100 hover:bg-sky-500/25"
          >
            <Compass className="h-3.5 w-3.5 text-sky-300" />
            云游寻奇
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCaveOpen(true)}
            className="gap-1 border-emerald-400/40 bg-emerald-950/40 text-xs text-emerald-100 hover:bg-emerald-500/20"
          >
            <Home className="h-3.5 w-3.5 text-emerald-300" />
            洞府法宝
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setPetPalaceOpen(true)}
            className="gap-1 border-rose-400/40 bg-rose-950/40 text-xs text-rose-100 hover:bg-rose-500/20"
          >
            <PawPrint className="h-3.5 w-3.5 text-rose-300" />
            灵宠仙苑
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setTournamentOpen(true)}
            className="gap-1 border-amber-400/40 bg-amber-950/40 text-xs text-amber-100 hover:bg-amber-500/20"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            九霄大比
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setAuctionOpen(true)}
            className="gap-1 border-purple-400/40 bg-purple-950/40 text-xs text-purple-100 hover:bg-purple-500/20"
          >
            <Gavel className="h-3.5 w-3.5 text-purple-300" />
            珍宝阁
          </Button>
          {focusedRegion && (
            <Button
              variant="outline"
              onClick={() => setMapFocusedRegion(null)}
              className="gap-1.5 border-amber-400/45 bg-black/55 font-serif-cn text-amber-100 hover:bg-amber-500/20"
            >
              <ArrowLeft className="h-4 w-4" />
              返回九霄世界舆图
            </Button>
          )}
          {canBreakthrough && (
            <Button
              onClick={triggerBreakthrough}
              className="animate-pulse gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-300 font-serif-cn font-bold text-slate-950 shadow-[0_0_24px_rgba(251,191,36,0.65)]"
            >
              <Sparkles className="h-4 w-4" />
              修为已满 · 立即突破
            </Button>
          )}
        </div>
      </div>

      {/* 本旬九霄玉简热搜榜 */}
      {activeNews.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl border border-sky-400/25 bg-[#091225]/85 px-3.5 py-2 backdrop-blur-md">
          <span className="flex items-center gap-1 text-[11px] font-bold text-sky-300">
            <Newspaper className="h-3.5 w-3.5" />
            九霄热搜榜：
          </span>
          {activeNews.map((n) => (
            <span
              key={n!.id}
              title={n!.summary}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-amber-100"
            >
              <span className="rounded bg-amber-400/20 px-1 text-[10px] font-bold text-amber-300">
                {n!.tag}
              </span>
              <span>{n!.title}</span>
              <span className="hidden text-emerald-300 sm:inline">· {n!.effectText}</span>
            </span>
          ))}
        </div>
      )}

      {/* ================= 第一级：九霄世界舆图（6 大宗门 / 外域） ================= */}
      {!focusedRegion ? (
        <div className="relative flex flex-1 flex-col overflow-hidden rounded-3xl border border-amber-400/35 bg-[#070d1c]/90 shadow-[0_20px_60px_rgba(0,0,0,0.75)] backdrop-blur-md">
          {/* 世界舆图底图（预留 map_jiuxiao_world.webp，缺失自动优雅星海山河占位） */}
          {!worldBgFailed ? (
            <img
              src="./assets/games/wendao-hongchen/map_jiuxiao_world.webp"
              alt="九霄世界舆图"
              onError={() => setWorldBgFailed(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
            />
          ) : (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(251,191,36,0.12) 0%, rgba(14,24,48,0.88) 48%, rgba(5,9,20,0.98) 100%)',
              }}
            />
          )}

          {/* 桌面端：山海方位与灵脉航线交互式世界地图 */}
          <div className="relative hidden min-h-[460px] flex-1 md:block">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {/* 背景星轨同心圆 */}
              <circle
                cx="50"
                cy="46"
                r="26"
                fill="none"
                stroke="rgba(251,191,36,0.12)"
                strokeDasharray="1.5 1.5"
                strokeWidth="0.25"
              />
              <circle
                cx="50"
                cy="46"
                r="42"
                fill="none"
                stroke="rgba(125,211,252,0.1)"
                strokeDasharray="2 2"
                strokeWidth="0.25"
              />
              {/* 宗门间御剑航线 */}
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
                    stroke={isHighlight ? 'rgba(251,191,36,0.75)' : 'rgba(251,191,36,0.22)'}
                    strokeWidth={isHighlight ? '0.55' : '0.3'}
                    strokeDasharray={isHighlight ? '1.6 1' : '1 1.4'}
                  />
                );
              })}
            </svg>

            {WORLD_REGIONS.map((region) => {
              const isCurrentRegion = currentLocRegion.id === region.id;
              const isQuestRegion = questTargetRegion?.id === region.id;
              const isWild = region.id === 'outer_wilds';
              const questLabel = isQuestRegion && questTargetScene
                ? q.stage === 'turnin'
                  ? `✦ 交任务 · ${questTargetScene.name}`
                  : isWild && q.stage === 'active'
                    ? `⚔️ 讨妖 · ${questTargetScene.name}`
                    : `❗ 主线 · ${questTargetScene.name}`
                : null;

              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setMapFocusedRegion(region.id)}
                  style={{ left: `${region.mapX}%`, top: `${region.mapY}%` }}
                  className={`group absolute w-56 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 p-3 text-left transition-all duration-300 hover:z-30 hover:scale-105 cursor-pointer ${
                    isQuestRegion
                      ? isWild
                        ? 'z-20 border-rose-400 bg-[#1a0b14]/92 shadow-[0_0_32px_rgba(244,63,94,0.5)] ring-2 ring-rose-400/40'
                        : 'z-20 border-amber-300 bg-[#141422]/94 shadow-[0_0_32px_rgba(251,191,36,0.45)] ring-2 ring-amber-300/40'
                      : isCurrentRegion
                        ? 'z-10 border-emerald-400/80 bg-[#0b1824]/92 shadow-[0_0_24px_rgba(52,211,153,0.3)]'
                        : 'z-10 border-amber-400/30 bg-[#0a1020]/88 hover:border-amber-300/80'
                  }`}
                >
                  {questLabel && (
                    <span
                      className={`absolute -top-3.5 right-2 animate-bounce rounded-full px-2.5 py-0.5 text-[11px] font-extrabold shadow-lg ${
                        isWild && q.stage === 'active'
                          ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-white'
                          : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950'
                      }`}
                    >
                      {questLabel}
                    </span>
                  )}

                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] text-amber-200">
                      {region.factionTag} · {region.scenes.length}
                      {isWild ? '险地' : '殿'}
                    </span>
                    {isCurrentRegion && (
                      <span className="flex items-center gap-0.5 rounded-full bg-emerald-500/25 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                        <MapPin className="h-2.5 w-2.5" />
                        当前
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <h3 className="font-serif-cn text-base font-bold tracking-wider text-amber-100 group-hover:text-amber-300">
                      {region.name}
                    </h3>
                    <ArrowRight className="h-4 w-4 text-amber-300/70 transition-transform group-hover:translate-x-1" />
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-300/85">
                    {region.title}
                  </p>

                  <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-1.5">
                    <div className="flex -space-x-1.5">
                      {region.featuredResidents.slice(0, 4).map((cid) => {
                        const def = CHARACTER_DEFS[cid];
                        return (
                          <div
                            key={cid}
                            title={def.name}
                            className="relative flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border border-amber-300/70 bg-slate-900 text-[9px] font-bold text-amber-200"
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
                    <span className="text-[10px] text-amber-200/80">点击进入查看各殿</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 移动端：6 大宗门/外域清晰网格 */}
          <div className="relative z-10 grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-2 md:hidden">
            {WORLD_REGIONS.map((region) => {
              const isCurrentRegion = currentLocRegion.id === region.id;
              const isQuestRegion = questTargetRegion?.id === region.id;
              const isWild = region.id === 'outer_wilds';
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setMapFocusedRegion(region.id)}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 text-left transition cursor-pointer ${
                    isQuestRegion
                      ? 'border-amber-300 bg-amber-500/15 shadow-[0_0_24px_rgba(251,191,36,0.35)]'
                      : 'border-amber-400/25 bg-[#0a1020]/90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-amber-200">
                      {region.factionTag} · {region.scenes.length}
                      {isWild ? '险地' : '殿'}
                    </span>
                    {isQuestRegion && questTargetScene && (
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                        {isWild && q.stage === 'active' ? '⚔️ 讨妖' : '❗ 主线'} · {questTargetScene.name}
                      </span>
                    )}
                    {!isQuestRegion && isCurrentRegion && (
                      <span className="rounded-full bg-emerald-500/25 px-2 py-0.5 text-[10px] text-emerald-200">
                        📍 当前所在
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-serif-cn text-lg font-bold text-amber-100">
                    {region.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-300/85">{region.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* ================= 第二级：宗门内部各殿 / 外域妖地列表 ================= */
        <div className="flex flex-1 flex-col gap-3">
          {/* 顶部宗门快速切换页签 */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-amber-400/20 bg-[#090f1f]/80 px-3 py-2 backdrop-blur-md">
            <span className="mr-1 flex items-center gap-1 text-[11px] text-slate-400">
              <Compass className="h-3.5 w-3.5 text-amber-300" />
              切换地域：
            </span>
            {WORLD_REGIONS.map((r) => {
              const active = r.id === focusedRegion.id;
              const hasQuest = questTargetRegion?.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setMapFocusedRegion(r.id)}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'border-amber-300 bg-amber-400 font-bold text-slate-950'
                      : hasQuest
                        ? 'border-amber-300/70 bg-amber-500/20 text-amber-100'
                        : 'border-white/15 bg-white/5 text-slate-300 hover:border-white/30 hover:text-white'
                  }`}
                >
                  <span>{r.name}</span>
                  {hasQuest && !active && <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-300/90">{focusedRegion.subtitle}</p>

          {/* 殿宇 / 妖地卡片网格 */}
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {focusedRegion.scenes.map((sceneId) => {
              const scene = MAP_SCENE_BY_ID[sceneId];
              if (!scene) return null;
              const isCurrentScene = lastSceneId === scene.id;
              const isQuestScene = questTargetSceneId === scene.id;
              const wildEnc = scene.wildEncounterId
                ? COMBAT_ENCOUNTERS[scene.wildEncounterId]
                : undefined;

              const questTag = isQuestScene
                ? q.stage === 'turnin'
                  ? '✦ 交任务'
                  : q.stage === 'intro'
                    ? '❗ 主线剧情'
                    : scene.kind === 'wild'
                      ? '⚔️ 主线讨妖'
                      : '★ 主线目标'
                : null;

              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => enterScene(scene.id)}
                  className={`group relative flex min-h-[195px] flex-col justify-between overflow-hidden rounded-2xl border-2 text-left transition-all duration-300 hover:-translate-y-1 cursor-pointer ${
                    isQuestScene
                      ? scene.kind === 'wild'
                        ? 'border-rose-400 shadow-[0_0_32px_rgba(244,63,94,0.45)] ring-2 ring-rose-400/40'
                        : 'border-amber-300 shadow-[0_0_32px_rgba(251,191,36,0.4)] ring-2 ring-amber-300/40'
                      : isCurrentScene
                        ? 'border-emerald-400/75 shadow-[0_0_24px_rgba(52,211,153,0.28)]'
                        : 'border-amber-400/25 hover:border-amber-300/75 hover:shadow-[0_14px_40px_rgba(0,0,0,0.65)]'
                  }`}
                >
                  <SceneCardBackdrop scene={scene} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070b14]/95 via-[#070b14]/45 to-black/30" />

                  <div className="relative z-10 flex items-start justify-between gap-2 p-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-[11px] text-amber-100/95 backdrop-blur-md">
                        {scene.quickTag}
                      </span>
                      {isCurrentScene && (
                        <span className="flex items-center gap-0.5 rounded-full border border-emerald-400/50 bg-emerald-950/80 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                          <MapPin className="h-2.5 w-2.5" />
                          当前位置
                        </span>
                      )}
                    </div>

                    {questTag && (
                      <span
                        className={`animate-bounce rounded-full px-3 py-1 text-xs font-extrabold shadow-lg ${
                          scene.kind === 'wild' && q.stage === 'active'
                            ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-white'
                            : 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950'
                        }`}
                      >
                        {questTag}
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 flex items-end justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <h3 className="flex items-center gap-1.5 font-serif-cn text-xl font-bold tracking-wider text-amber-100 group-hover:text-amber-300">
                        {scene.kind === 'wild' && <Swords className="h-4 w-4 text-rose-400" />}
                        {scene.name}
                        <ArrowRight className="h-4 w-4 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-300/90">
                        {scene.subtitle}
                      </p>
                      {wildEnc && (
                        <p className="mt-1 text-[11px] font-medium text-rose-300">
                          盘踞妖兽：{wildEnc.title}（推荐{' '}
                          {REALMS[Math.min(wildEnc.recommendedRealm, REALMS.length - 1)].name}期）
                        </p>
                      )}
                    </div>

                    <div className="flex -space-x-2 shrink-0">
                      {scene.residents.map((cid) => {
                        const def = CHARACTER_DEFS[cid];
                        const rel = save.characters[cid]?.relation ?? 0;
                        return (
                          <div
                            key={cid}
                            title={`${def.name}（好感 ${rel}）`}
                            className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-amber-300/80 bg-slate-900 text-[10px] font-bold text-amber-200 shadow-lg"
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
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 底部行动条：精力状态 + 一键结旬休整 */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-[#0a1020]/85 px-5 py-3 backdrop-blur-lg">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: save.player.maxAp }).map((_, i) => (
              <span
                key={i}
                className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                  i < save.player.ap
                    ? 'border-sky-300 bg-sky-500/30 text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.5)]'
                    : 'border-slate-700 bg-slate-900/70 text-slate-600'
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
              </span>
            ))}
          </div>
          <div className="text-xs text-slate-300">
            <p className="font-medium text-amber-100">
              本旬剩余精力：{save.player.ap} / {save.player.maxAp} · 御剑跨殿移动免费
            </p>
            <p className="text-[11px] text-slate-400">
              {save.player.ap > 0
                ? '在世界舆图中选择宗门与殿宇御剑前往，或亲赴九霄外域讨伐盘踞妖兽推进主线！'
                : '精力用完啦！点击右侧【结旬休整】回满精力，还能收到红颜搞笑传音飞书！'}
            </p>
          </div>
        </div>

        <Button
          size="lg"
          onClick={endTenDayCycle}
          className={`gap-2 font-serif-cn font-bold ${
            save.player.ap === 0
              ? 'animate-pulse bg-gradient-to-r from-amber-500 to-amber-300 text-slate-950 shadow-[0_0_24px_rgba(251,191,36,0.6)]'
              : 'border border-amber-400/40 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25'
          }`}
        >
          <Moon className="h-4 w-4" />
          结旬休整（回满精力 · 收红颜飞书）
        </Button>
      </div>
    </div>
  );
}
