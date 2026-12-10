import { ArrowRight, Compass, Moon, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CHARACTER_DEFS } from '../data/characters';
import { MAIN_QUEST_STEPS, MAP_SCENES } from '../data/mainQuests';
import { useXiuxianStore } from '../store/useXiuxianStore';

/**
 * 宗门实景大地图主界面（2.0 核心大本营）：
 * - 5 张 16:9 真人仙侠实拍大场景卡片一目了然
 * - 当前主线目标地点发光呼吸 + 菱形主线标记，零迷茫
 * - 直接挂出每个地点当值红颜头像，想去撩谁点哪里
 * - 底部提供一键「结旬休整（回满精力 + 随机红颜搞笑飞书）」
 */
export function SectWorldMap() {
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

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 py-5 sm:px-6">
      {/* 顶部宗门卷轴标题 + 当前主线简报 */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-amber-300/90">
            <Compass className="h-4 w-4" />
            <span>九霄浮洲 · 太素观星阁实景大地图</span>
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

      {/* 5 大实景场景网格（使用全部 5 张 16:9 实景 WebP） */}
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
              className={`group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border-2 text-left transition-all duration-300 hover:-translate-y-1 cursor-pointer ${
                idx === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
              } ${
                isQuestScene
                  ? 'border-amber-300 shadow-[0_0_32px_rgba(251,191,36,0.4)] ring-2 ring-amber-300/40'
                  : 'border-amber-400/25 hover:border-amber-300/75 hover:shadow-[0_14px_40px_rgba(0,0,0,0.65)]'
              }`}
            >
              {/* 16:9 实拍仙侠背景图 */}
              <img
                src={scene.bgUrl}
                alt={scene.name}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070b14]/95 via-[#070b14]/35 to-black/30" />

              {/* 顶栏：左侧快捷标签 + 右侧主线发光气泡 */}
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

              {/* 底栏：场景名 + 当值红颜真人头像 */}
              <div className="relative z-10 flex items-end justify-between gap-3 p-4">
                <div>
                  <h3 className="flex items-center gap-1.5 font-serif-cn text-xl font-bold tracking-wider text-amber-100 group-hover:text-amber-300">
                    {scene.name}
                    <ArrowRight className="h-4 w-4 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-300/90">{scene.subtitle}</p>
                </div>

                {/* 当前在这里的人物头像小圆牌 */}
                <div className="flex -space-x-2 shrink-0">
                  {scene.residents.map((cid) => {
                    const def = CHARACTER_DEFS[cid];
                    const rel = save.characters[cid]?.relation ?? 0;
                    return (
                      <div
                        key={cid}
                        title={`${def.name}（好感 ${rel}）`}
                        className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-amber-300/80 bg-slate-900 shadow-lg"
                      >
                        <img
                          src={def.portraitUrl}
                          alt={def.name}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 底部行动条：精力状态 + 一键结旬休整（回满精力触发红颜搞笑飞书） */}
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
                ? '点击上方任意场景即可采药、炼丹、逛夜市、撩红颜或讨妖！'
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
