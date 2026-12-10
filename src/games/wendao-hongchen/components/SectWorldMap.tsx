import {
  ArrowRight,
  Compass,
  Eye,
  Flame,
  Gem,
  Heart,
  Hourglass,
  Moon,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CHARACTER_DEFS, ROMANCE_IDS } from '../data/characters';
import { ENDING_LIST } from '../data/endings';
import { MAIN_QUEST_STEPS, MAP_SCENES } from '../data/mainQuests';
import { useXiuxianStore } from '../store/useXiuxianStore';

interface Props {
  onOpenStoryFlow?: () => void;
}

/**
 * 宗门实景大地图主界面（2.5 升级版）：
 * - 顶部星潮倒计时 + 结局收集进度 + 7位红颜好感快览 + 4大《不问凡尘》特色玩法直达
 * - 5 张 16:9 真人仙侠实拍大场景卡片一目了然
 * - 底部提供一键「结旬休整（回满精力 + 随机红颜搞笑飞书）」
 */
export function SectWorldMap({ onOpenStoryFlow }: Props) {
  const save = useXiuxianStore((s) => s.save);
  const enterScene = useXiuxianStore((s) => s.enterScene);
  const endTenDayCycle = useXiuxianStore((s) => s.endTenDayCycle);
  const triggerBreakthrough = useXiuxianStore((s) => s.triggerBreakthrough);

  if (!save) return null;

  const q = save.quest ?? { currentIndex: 0, stage: 'intro' as const };
  const currentQuest = MAIN_QUEST_STEPS[q.currentIndex];
  const questTargetScene = !currentQuest
    ? null
    : q.stage === 'intro'
      ? currentQuest.introScene
      : q.stage === 'turnin'
        ? currentQuest.turnInScene
        : currentQuest.targetScene;

  const canBreakthrough = save.player.cultivation >= save.player.maxCultivation;
  const cyclesRemaining = q.cyclesRemaining ?? 12;
  const unlockedEndingsCount = (q.unlockedEndings ?? []).length;

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 py-4 sm:px-6">
      {/* 顶部宗门卷轴标题 + 星潮倒计时/结局进度 */}
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300/90">
            <span className="flex items-center gap-1">
              <Compass className="h-4 w-4" />
              九霄浮洲 · 太素观星阁
            </span>
            <span className="flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-950/60 px-2.5 py-0.5 text-[11px] text-sky-200">
              <Hourglass className="h-3 w-3" />
              星潮大典倒计时：{cyclesRemaining} 旬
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
            {currentQuest ? currentQuest.actTitle : '自由仙途 · 笑傲九霄'}
          </h2>
          {currentQuest && (
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              当前目标：<span className="font-semibold text-amber-200">{currentQuest.title}</span> —{' '}
              {q.stage === 'intro'
                ? '点击发光场景触发主线剧情'
                : q.stage === 'turnin'
                  ? '目标已达成！前往发光场景交任务领奖'
                  : currentQuest.objectiveSummary}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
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

      {/* 7 位红颜好感快览 + 4 大特色玩法快捷入口 */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/20 bg-[#090f1f]/80 px-3.5 py-2.5 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 flex items-center gap-1 text-[11px] font-semibold text-rose-300">
            <Heart className="h-3.5 w-3.5" />
            七大红颜：
          </span>
          {ROMANCE_IDS.map((cid) => {
            const def = CHARACTER_DEFS[cid];
            const rt = save.characters[cid];
            return (
              <span
                key={cid}
                className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-amber-100"
              >
                <span>{def.name}</span>
                <span className={rt?.daoCompanion ? 'font-bold text-amber-300' : 'text-rose-300'}>
                  {rt?.daoCompanion ? '💍' : rt?.relation ?? 0}
                </span>
              </span>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => enterScene('mirage_market')}
            className="flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-medium text-amber-100 transition hover:bg-amber-500/25 cursor-pointer"
          >
            <Gem className="h-3 w-3 text-amber-300" />
            云崖赌石
          </button>
          <button
            type="button"
            onClick={() => enterScene('herb_garden')}
            className="flex items-center gap-1 rounded-lg border border-orange-400/35 bg-orange-500/15 px-2.5 py-1 text-[11px] font-medium text-orange-100 transition hover:bg-orange-500/25 cursor-pointer"
          >
            <Flame className="h-3 w-3 text-orange-300" />
            奇迹炼丹
          </button>
          <button
            type="button"
            onClick={() => enterScene('taisu_terrace')}
            className="flex items-center gap-1 rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-100 transition hover:bg-sky-500/25 cursor-pointer"
          >
            <Eye className="h-3 w-3 text-sky-300" />
            神识辨妖
          </button>
          <button
            type="button"
            onClick={() => enterScene('battle_arena')}
            className="flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-100 transition hover:bg-emerald-500/25 cursor-pointer"
          >
            <Compass className="h-3 w-3 text-emerald-300" />
            秘境搜打撤
          </button>
        </div>
      </div>

      {/* 5 大实景场景网格 */}
      <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MAP_SCENES.map((scene, idx) => {
          const isQuestScene = questTargetScene === scene.id;
          const questTag = isQuestScene
            ? q.stage === 'turnin'
              ? '✦ 交任务'
              : q.stage === 'intro'
                ? '❗ 主线剧情'
                : '★ 主线目标'
            : null;

          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => enterScene(scene.id)}
              className={`group relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-2xl border-2 text-left transition-all duration-300 hover:-translate-y-1 cursor-pointer ${
                idx === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
              } ${
                isQuestScene
                  ? 'border-amber-300 shadow-[0_0_32px_rgba(251,191,36,0.4)] ring-2 ring-amber-300/40'
                  : 'border-amber-400/25 hover:border-amber-300/75 hover:shadow-[0_14px_40px_rgba(0,0,0,0.65)]'
              }`}
            >
              <img
                src={scene.bgUrl}
                alt={scene.name}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070b14]/95 via-[#070b14]/35 to-black/30" />

              <div className="relative z-10 flex items-start justify-between gap-2 p-3.5">
                <span className="rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-[11px] text-amber-100/95 backdrop-blur-md">
                  {scene.quickTag}
                </span>

                {questTag && (
                  <span className="animate-bounce rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-3 py-1 text-xs font-extrabold text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.9)]">
                    {questTag}
                  </span>
                )}
              </div>

              <div className="relative z-10 flex items-end justify-between gap-3 p-4">
                <div>
                  <h3 className="flex items-center gap-1.5 font-serif-cn text-xl font-bold tracking-wider text-amber-100 group-hover:text-amber-300">
                    {scene.name}
                    <ArrowRight className="h-4 w-4 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-300/90">{scene.subtitle}</p>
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
              本旬剩余精力：{save.player.ap} / {save.player.maxAp}
            </p>
            <p className="text-[11px] text-slate-400">
              {save.player.ap > 0
                ? '点击上方任意场景即可炼丹、赌石、辨妖、秘境搜打撤、撩红颜或讨妖！'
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
