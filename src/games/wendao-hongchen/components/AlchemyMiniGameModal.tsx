import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, BookOpen, Flame, Lock, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import {
  CAULDRON_DEFS,
  CAULDRON_RANK,
  PILL_RECIPES,
  PILL_RECIPE_BY_ID,
  QUALITY_LABELS,
} from '../data/cultivationSystems';
import { PhaserStageCanvas } from '../engine/PhaserStageCanvas';
import { useXiuxianStore } from '../store/useXiuxianStore';

export interface AlchemyResult {
  grade: 'legendary' | 'normal' | 'exploded';
  hits: number;
  recipeId: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onFinish: (result: AlchemyResult) => void;
}

/**
 * 真实丹方 + 丹炉三段控火炼丹：
 * 必须先通过剧情/坊市/拜师习得丹方，备齐灵草与对应品阶丹炉，方可开火炼丹。
 */
export function AlchemyMiniGameModal({ open, onClose, onFinish }: Props) {
  const cauldronId = useXiuxianStore((s) => s.save?.player.cauldronId ?? 'bronze_cracked');
  const unlockedRecipeIds = useXiuxianStore((s) => s.save?.player.unlockedRecipeIds ?? []);
  const spiritStones = useXiuxianStore((s) => s.save?.player.spiritStones ?? 0);
  const herbCount = useXiuxianStore(
    (s) => s.save?.inventory.find((i) => i.itemId === 'star_herb')?.count ?? 0,
  );
  const cauldron = CAULDRON_DEFS[cauldronId] ?? CAULDRON_DEFS.bronze_cracked;

  const [selectedRecipeId, setSelectedRecipeId] = useState<string>('recipe_ningqi');
  const [phase, setPhase] = useState<'select' | 'firing'>('select');
  const [round, setRound] = useState(1);
  const [cursor, setCursor] = useState(10);
  const [hits, setHits] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [finished, setFinished] = useState<AlchemyResult | null>(null);
  const dirRef = useRef(1);
  const posRef = useRef(10);

  // 高阶丹炉扩大黄金温区
  const goldHalfWidth = cauldronId === 'taisu_ancient' ? 18 : cauldronId === 'crimson_xuan' ? 15 : 12;
  const goldMin = 50 - goldHalfWidth;
  const goldMax = 50 + goldHalfWidth;

  useEffect(() => {
    if (!open) return;
    const firstUnlocked =
      PILL_RECIPES.find((r) => unlockedRecipeIds.includes(r.id))?.id ?? PILL_RECIPES[0].id;
    setSelectedRecipeId(firstUnlocked);
    setPhase('select');
    setRound(1);
    setHits(0);
    setLogs([]);
    setFinished(null);
    posRef.current = 10;
    dirRef.current = 1;
    setCursor(10);
  }, [open, unlockedRecipeIds]);

  useEffect(() => {
    if (!open || phase !== 'firing' || finished) return;
    const baseSpeed = round === 1 ? 1.65 : round === 2 ? 2.35 : 3.0;
    const speed = cauldronId === 'taisu_ancient' ? baseSpeed * 0.85 : baseSpeed;
    const timer = window.setInterval(() => {
      let next = posRef.current + dirRef.current * speed;
      if (next >= 96) {
        next = 96;
        dirRef.current = -1;
      } else if (next <= 4) {
        next = 4;
        dirRef.current = 1;
      }
      posRef.current = next;
      setCursor(next);
    }, 16);
    return () => window.clearInterval(timer);
  }, [open, phase, round, finished, cauldronId]);

  if (!open) return null;

  const activeRecipe = PILL_RECIPE_BY_ID[selectedRecipeId] ?? PILL_RECIPES[0];
  const isRecipeUnlocked = unlockedRecipeIds.includes(activeRecipe.id);
  const hasCauldron = CAULDRON_RANK[cauldronId] >= CAULDRON_RANK[activeRecipe.requiredCauldron];
  const hasHerbs = herbCount >= activeRecipe.herbCost;
  const hasStones = spiritStones >= activeRecipe.stoneCost;
  const canStartFiring = isRecipeUnlocked && hasCauldron && hasHerbs && hasStones;

  const stageNames = ['一火 · 温炉融药', '二火 · 文火凝液', '三火 · 武火成丹'];

  const handleStartFiring = () => {
    if (!canStartFiring) return;
    sfx.click();
    setPhase('firing');
    setRound(1);
    setHits(0);
    setLogs([`已依${activeRecipe.name}投料入【${cauldron.name}】，地火燃起！`]);
    setFinished(null);
    posRef.current = 10;
    dirRef.current = 1;
    setCursor(10);
  };

  const handleLockFire = () => {
    if (finished || phase !== 'firing') return;
    const val = posRef.current;
    const isGold = val >= goldMin && val <= goldMax;
    const isOk = val >= 22 && val <= 78;

    const nextHits = hits + (isGold ? 2 : isOk ? 1 : 0);
    const msg = isGold
      ? `第 ${round} 火：灵火归元！${cauldron.name}发出清越龙吟，丹纹初现！`
      : isOk
        ? `第 ${round} 火：火候平稳，炉内药气凝聚。`
        : `第 ${round} 火：地火失衡！炉身剧震冒出焦黑浓烟！`;

    if (isGold) sfx.chimeReward();
    else if (isOk) sfx.click();
    else sfx.defeat();

    setHits(nextHits);
    setLogs((prev) => [...prev, msg]);

    if (round >= 3) {
      const grade: AlchemyResult['grade'] =
        nextHits >= 5 ? 'legendary' : nextHits >= 3 ? 'normal' : 'exploded';
      const res: AlchemyResult = { grade, hits: nextHits, recipeId: activeRecipe.id };
      setFinished(res);
      if (grade === 'legendary') sfx.victory();
      else if (grade === 'exploded') sfx.flameBurst();
    } else {
      setRound((r) => r + 1);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-amber-400/50 bg-[#0a1020]/98 p-4 shadow-[0_0_50px_rgba(251,191,36,0.28)] sm:p-5"
      >
        <div className="mb-3 flex items-center justify-between border-b border-amber-400/20 pb-3">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-amber-400" />
            <div>
              <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                {phase === 'select'
                  ? '百草丹房 · 择方开炉'
                  : `丹炉控火 · ${stageNames[Math.min(round - 1, 2)]}`}
              </h3>
              <p className="text-[11px] text-slate-400">
                当前丹炉：<span className="text-amber-200">{cauldron.name}</span>（成丹 +{cauldron.successBonus}%）
                {' · '}星露草：<span className="text-emerald-300">{herbCount}</span> 株
                {' · '}灵石：<span className="text-amber-300">{spiritStones}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 阶段一：必须先有丹方、择方核材 */}
        {phase === 'select' ? (
          <div className="space-y-3">
            {unlockedRecipeIds.length === 0 && (
              <div className="rounded-xl border border-amber-400/45 bg-amber-500/12 p-3.5 text-xs leading-relaxed text-amber-100">
                <p className="flex items-center gap-1.5 font-serif-cn text-sm font-bold text-amber-300">
                  <BookOpen className="h-4 w-4" />
                  尚未习得任何丹方，不可盲目开炉！
                </p>
                <p className="mt-1 text-amber-100/90">
                  丹道铁律：无方乱投灵草者，十炉九炸。请先在【百草悬圃】完成第一幕「药谷冤案 · 供词查伪」，由百草谷丹圣南宫青檀亲授入门丹方《星露凝气丹方》，或前往云崖夜市坊市购入丹方玉简！
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PILL_RECIPES.map((recipe) => {
                const unlocked = unlockedRecipeIds.includes(recipe.id);
                const selected = recipe.id === activeRecipe.id;
                const qStyle = QUALITY_LABELS[recipe.quality];
                return (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setSelectedRecipeId(recipe.id);
                    }}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      selected
                        ? 'border-amber-300 bg-amber-500/18 shadow-[0_0_16px_rgba(251,191,36,0.22)]'
                        : unlocked
                          ? 'border-white/15 bg-white/5 hover:border-amber-400/45'
                          : 'border-white/10 bg-black/40 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-serif-cn text-sm font-bold text-amber-100">
                        {unlocked ? (
                          <BookOpen className="h-3.5 w-3.5 text-amber-300" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-slate-400" />
                        )}
                        {recipe.name}
                      </span>
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                        style={{
                          color: qStyle.color,
                          backgroundColor: `${qStyle.color}20`,
                        }}
                      >
                        {qStyle.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300">
                      成丹：{recipe.pillName} ×{recipe.baseOutputCount} · 需星露草 ×{recipe.herbCost}
                      {recipe.stoneCost > 0 ? ` · ${recipe.stoneCost} 灵石` : ''}
                    </p>
                    {!unlocked && (
                      <p className="mt-1 text-[10px] text-amber-300/90">
                        获取：{recipe.unlockHint}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 所选丹方详情与开炉核验 */}
            <div className="rounded-xl border border-white/15 bg-black/45 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-serif-cn text-sm font-bold text-amber-200">
                  {activeRecipe.name} · 炼制【{activeRecipe.pillName}】
                </p>
                <span className="text-[11px] text-slate-400">
                  丹炉要求：{CAULDRON_DEFS[activeRecipe.requiredCauldron].name}及以上
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{activeRecipe.desc}</p>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                <span
                  className={`rounded-full px-2.5 py-0.5 ${
                    isRecipeUnlocked
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'bg-rose-500/20 text-rose-200'
                  }`}
                >
                  {isRecipeUnlocked ? '✓ 已习得此丹方' : '✕ 尚未习得此丹方'}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 ${
                    hasCauldron
                      ? 'bg-emerald-500/20 text-emerald-200'
                      : 'bg-rose-500/20 text-rose-200'
                  }`}
                >
                  {hasCauldron
                    ? `✓ 丹炉达标（${cauldron.name}）`
                    : `✕ 需先升级至${CAULDRON_DEFS[activeRecipe.requiredCauldron].name}`}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 ${
                    hasHerbs ? 'bg-emerald-500/20 text-emerald-200' : 'bg-rose-500/20 text-rose-200'
                  }`}
                >
                  {hasHerbs
                    ? `✓ 星露草 ${herbCount}/${activeRecipe.herbCost}`
                    : `✕ 缺星露草（${herbCount}/${activeRecipe.herbCost}，请先采药）`}
                </span>
                {activeRecipe.stoneCost > 0 && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 ${
                      hasStones
                        ? 'bg-emerald-500/20 text-emerald-200'
                        : 'bg-rose-500/20 text-rose-200'
                    }`}
                  >
                    {hasStones
                      ? `✓ 辅药灵石 ${activeRecipe.stoneCost}`
                      : `✕ 灵石不足 ${activeRecipe.stoneCost}`}
                  </span>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  size="lg"
                  disabled={!canStartFiring}
                  onClick={handleStartFiring}
                  className="flex-1 gap-2 bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 font-serif-cn text-base font-extrabold text-slate-950 shadow-lg hover:brightness-110 disabled:opacity-45"
                >
                  <Flame className="h-5 w-5" />
                  {!isRecipeUnlocked
                    ? '尚未习得此丹方'
                    : !hasHerbs
                      ? '灵草不足 · 请先采摘星露草'
                      : !hasCauldron
                        ? '丹炉品阶不足 · 请升级丹炉'
                        : `投料起火 · 炼制【${activeRecipe.pillName}】`}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* 阶段二：三段控火炼丹 */
          <div>
            <div className="relative mb-3 h-40 w-full overflow-hidden rounded-xl border border-amber-400/25 bg-gradient-to-b from-[#080c19] to-[#1a100c]">
              <PhaserStageCanvas
                mode="alchemy_cauldron"
                cauldronTier={cauldronId}
                fireIntensity={cursor}
                alchemyOutcome={finished ? finished.grade : 'idle'}
              />
              <div className="pointer-events-none absolute left-3 top-2 rounded-full border border-amber-400/35 bg-black/60 px-2.5 py-0.5 text-[10px] text-amber-200">
                {cauldron.name} · {activeRecipe.name}
              </div>
            </div>

            <div className="rounded-xl border border-amber-400/30 bg-black/50 p-4">
              <div className="mb-2 flex justify-between text-[11px] text-slate-400">
                <span>文火偏弱</span>
                <span className="font-bold text-amber-300">✦ 丹火归元黄金区 ✦</span>
                <span>地火暴走</span>
              </div>

              <div className="relative h-9 w-full overflow-hidden rounded-full border border-white/15 bg-slate-900">
                <div
                  className="absolute inset-y-0 bg-emerald-500/25"
                  style={{ left: '22%', width: '56%' }}
                />
                <div
                  className="absolute inset-y-0 border-x border-amber-300/80 bg-gradient-to-r from-amber-500/50 via-yellow-300/65 to-amber-500/50"
                  style={{ left: `${goldMin}%`, width: `${goldHalfWidth * 2}%` }}
                />
                <div
                  className="absolute top-0 bottom-0 w-2 -translate-x-1/2 rounded-full bg-white shadow-[0_0_16px_rgba(255,255,255,0.95)]"
                  style={{ left: `${cursor}%` }}
                />
              </div>

              <div className="mt-4 flex justify-center">
                {!finished ? (
                  <Button
                    size="lg"
                    onClick={handleLockFire}
                    className="w-full gap-2 bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 font-serif-cn text-base font-extrabold text-slate-950 shadow-lg hover:brightness-110"
                  >
                    <Flame className="h-5 w-5" />
                    锁住第 {round} 缕丹火！
                  </Button>
                ) : (
                  <div className="w-full space-y-3 text-center">
                    {finished.grade === 'legendary' ? (
                      <div className="rounded-xl border border-amber-300/60 bg-amber-500/15 p-3 text-amber-100">
                        <p className="flex items-center justify-center gap-1.5 font-serif-cn text-base font-bold text-amber-300">
                          <Sparkles className="h-5 w-5" />
                          丹成九纹 · 极品【{activeRecipe.pillName}】！
                        </p>
                        <p className="mt-1 text-xs text-amber-100/90">
                          药香盈室！丹药灵韵浑厚，额外增产并获姜知微赞叹！
                        </p>
                      </div>
                    ) : finished.grade === 'normal' ? (
                      <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/40 p-3 text-emerald-100">
                        <p className="font-serif-cn text-base font-bold text-emerald-300">
                          顺利出炉 · 【{activeRecipe.pillName}】
                        </p>
                        <p className="mt-1 text-xs text-emerald-100/85">
                          火候稳健，丹药凝实饱满！
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-rose-400/60 bg-rose-950/50 p-3 text-rose-100">
                        <p className="flex items-center justify-center gap-1.5 font-serif-cn text-base font-bold text-rose-300">
                          <AlertTriangle className="h-5 w-5" />
                          轰隆！灵火失控炸炉！
                        </p>
                        <p className="mt-1 text-xs text-rose-100/90">
                          炉盖掀飞、药灰漫天，气血受损并触发炸炉奇闻！
                        </p>
                      </div>
                    )}

                    <Button
                      size="lg"
                      onClick={() => onFinish(finished)}
                      className="w-full bg-amber-400 font-serif-cn font-bold text-slate-950 hover:bg-amber-300"
                    >
                      {finished.grade === 'exploded' ? '灰头土脸收拾丹炉' : `收起【${activeRecipe.pillName}】`}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {logs.length > 0 && (
              <div className="mt-3 space-y-1 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300">
                {logs.map((l, i) => (
                  <p key={i}>• {l}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
