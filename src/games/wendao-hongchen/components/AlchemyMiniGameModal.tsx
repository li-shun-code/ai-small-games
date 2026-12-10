import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Flame, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { CAULDRON_DEFS } from '../data/cultivationSystems';
import { PhaserStageCanvas } from '../engine/PhaserStageCanvas';
import { useXiuxianStore } from '../store/useXiuxianStore';

export interface AlchemyResult {
  grade: 'legendary' | 'normal' | 'exploded';
  hits: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onFinish: (result: AlchemyResult) => void;
}

/**
 * 真实丹炉三段控火炼丹：结合当前丹炉品阶与 Phaser 3 动态丹炉火焰特效
 */
export function AlchemyMiniGameModal({ open, onClose, onFinish }: Props) {
  const cauldronId = useXiuxianStore((s) => s.save?.player.cauldronId ?? 'bronze_cracked');
  const herbCount = useXiuxianStore(
    (s) => s.save?.inventory.find((i) => i.itemId === 'star_herb')?.count ?? 0,
  );
  const cauldron = CAULDRON_DEFS[cauldronId] ?? CAULDRON_DEFS.bronze_cracked;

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
    setRound(1);
    setHits(0);
    setLogs([]);
    setFinished(null);
    posRef.current = 10;
    dirRef.current = 1;
    setCursor(10);
  }, [open]);

  useEffect(() => {
    if (!open || finished) return;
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
  }, [open, round, finished, cauldronId]);

  if (!open) return null;

  const stageNames = ['一火 · 温炉融药', '二火 · 文火凝液', '三火 · 武火成丹'];

  const handleLockFire = () => {
    if (finished) return;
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
      const res: AlchemyResult = { grade, hits: nextHits };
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-amber-400/50 bg-[#0a1020]/98 p-5 shadow-[0_0_50px_rgba(251,191,36,0.28)]"
      >
        <div className="mb-3 flex items-center justify-between border-b border-amber-400/20 pb-3">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-amber-400" />
            <div>
              <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                丹炉控火 · {stageNames[Math.min(round - 1, 2)]}
              </h3>
              <p className="text-[11px] text-slate-400">
                当前丹炉：<span className="text-amber-200">{cauldron.name}</span>（成丹 +{cauldron.successBonus}%）· 纳戒星露草：{herbCount} 株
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

        {/* Phaser 3 实时丹炉动画舞台 */}
        <div className="relative mb-3 h-40 w-full overflow-hidden rounded-xl border border-amber-400/25 bg-gradient-to-b from-[#080c19] to-[#1a100c]">
          <PhaserStageCanvas
            mode="alchemy_cauldron"
            cauldronTier={cauldronId}
            fireIntensity={cursor}
            alchemyOutcome={finished ? finished.grade : 'idle'}
          />
          <div className="pointer-events-none absolute left-3 top-2 rounded-full border border-amber-400/35 bg-black/60 px-2.5 py-0.5 text-[10px] text-amber-200">
            {cauldron.name}
          </div>
        </div>

        {/* 灵火温控槽 */}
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
                      丹成九纹 · 极品星露凝气丹！
                    </p>
                    <p className="mt-1 text-xs text-amber-100/90">
                      药香盈室！丹药灵韵浑厚，额外增产并获姜知微赞叹！
                    </p>
                  </div>
                ) : finished.grade === 'normal' ? (
                  <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/40 p-3 text-emerald-100">
                    <p className="font-serif-cn text-base font-bold text-emerald-300">
                      顺利出炉 · 星露凝气丹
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
                  {finished.grade === 'exploded' ? '灰头土脸收拾丹炉' : '收起丹药'}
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
    </div>
  );
}
