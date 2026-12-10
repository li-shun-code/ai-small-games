import { useEffect, useRef, useState } from 'react';
import { Flame, Sparkles, X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';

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
 * 参考《不问凡尘》「不背丹方也能奇迹炼丹，成仙丹还是炸炉全拼操作」
 * 3 轮控火：滑动游标在 0~100 之间来回移动，命中黄金温控区 (38~62) 得 1 分
 */
export function AlchemyMiniGameModal({ open, onClose, onFinish }: Props) {
  const [round, setRound] = useState(1);
  const [cursor, setCursor] = useState(10);
  const [hits, setHits] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [finished, setFinished] = useState<AlchemyResult | null>(null);
  const dirRef = useRef(1);
  const posRef = useRef(10);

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
    const speed = round === 1 ? 1.8 : round === 2 ? 2.5 : 3.2;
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
  }, [open, round, finished]);

  if (!open) return null;

  const handleLockFire = () => {
    if (finished) return;
    const val = posRef.current;
    const isGold = val >= 38 && val <= 62;
    const isOk = val >= 24 && val <= 76;

    const nextHits = hits + (isGold ? 2 : isOk ? 1 : 0);
    const msg = isGold
      ? `第 ${round} 火：完美锁温 92°C！丹炉发出清越龙吟！`
      : isOk
        ? `第 ${round} 火：火候尚可，药香四溢。`
        : `第 ${round} 火：糟了！火力失控冒出一股黑烟！`;

    if (isGold) sfx.chimeReward();
    else if (isOk) sfx.click();
    else sfx.defeat();

    const nextLogs = [...logs, msg];
    setHits(nextHits);
    setLogs(nextLogs);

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-[#0a1020]/98 p-5 shadow-[0_0_50px_rgba(251,191,36,0.28)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-amber-400/20 pb-3">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-amber-400" />
            <div>
              <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                奇迹控火炼丹 · 第 {Math.min(round, 3)} / 3 火
              </h3>
              <p className="text-[11px] text-slate-400">
                不背丹方也能成仙丹！指针滑入中央金色温区时猛按控火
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

        {/* 灵火温控槽 */}
        <div className="rounded-xl border border-amber-400/30 bg-black/50 p-4">
          <div className="mb-2 flex justify-between text-[11px] text-slate-400">
            <span>熄火区</span>
            <span className="font-bold text-amber-300">★ 92°C 黄金仙丹区 ★</span>
            <span>炸炉区</span>
          </div>

          <div className="relative h-10 w-full overflow-hidden rounded-full border border-white/15 bg-slate-900">
            {/* 合格区 */}
            <div
              className="absolute inset-y-0 bg-emerald-500/25"
              style={{ left: '24%', width: '52%' }}
            />
            {/* 黄金区 */}
            <div
              className="absolute inset-y-0 border-x border-amber-300/80 bg-gradient-to-r from-amber-500/50 via-yellow-300/65 to-amber-500/50"
              style={{ left: '38%', width: '24%' }}
            />
            {/* 滑动指针 */}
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
                锁定第 {round} 缕灵火！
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
                      姜知微惊呆了：“师弟你真是丹道奇迹！双倍修为 + 2颗仙丹 + 好感暴涨！”
                    </p>
                  </div>
                ) : finished.grade === 'normal' ? (
                  <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/40 p-3 text-emerald-100">
                    <p className="font-serif-cn text-base font-bold text-emerald-300">
                      成功出炉 · 星露凝气丹
                    </p>
                    <p className="mt-1 text-xs text-emerald-100/85">
                      火候稳健，顺利炼成丹药并完成炼丹历练！
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-rose-400/60 bg-rose-950/50 p-3 text-rose-100">
                    <p className="flex items-center justify-center gap-1.5 font-serif-cn text-base font-bold text-rose-300">
                      <AlertTriangle className="h-5 w-5" />
                      轰隆！丹炉炸成了一朵蘑菇云！
                    </p>
                    <p className="mt-1 text-xs text-rose-100/90">
                      你顶着纯黑爆炸头从烟雾里爬出来——触发爆笑炸炉事件！
                    </p>
                  </div>
                )}

                <Button
                  size="lg"
                  onClick={() => onFinish(finished)}
                  className="w-full bg-amber-400 font-serif-cn font-bold text-slate-950 hover:bg-amber-300"
                >
                  {finished.grade === 'exploded' ? '灰头土脸结算（解锁爆笑炸炉结局）' : '收起仙丹'}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* 控火日志 */}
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
