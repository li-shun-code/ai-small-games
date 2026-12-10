import { useEffect, useState } from 'react';
import { Compass, Coins, LogOut, ShieldAlert, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';

export interface SecretRealmResult {
  extracted: boolean;
  depthReached: number;
  stones: number;
  cultivation: number;
  itemId?: string;
}

interface Props {
  open: boolean;
  playerRealmIndex: number;
  onClose: () => void;
  onFinish: (result: SecretRealmResult) => void;
}

/**
 * 参考《不问凡尘》「秘境寻宝搜打撤」核心上头循环：
 * - 共 5 层星渊秘境，越深收益越高，但遇险/妖兽伏击概率也越高
 * - 每层结束可选择【见好就收安全撤离】带走全部战利品，或【继续深入赌传说秘宝】
 * - 贪心翻车会导致本趟背包收益全部清空！
 */
export function SecretRealmModal({ open, playerRealmIndex, onClose, onFinish }: Props) {
  const [depth, setDepth] = useState(1);
  const [bagStones, setBagStones] = useState(35);
  const [bagCult, setBagCult] = useState(25);
  const [bagItem, setBagItem] = useState<string | undefined>(undefined);
  const [eventLog, setEventLog] = useState<string[]>([
    '你踏入第 1 层星渊外围，轻松搜到一袋无主灵石 (+35) 与星辉残片 (+25 修为)！',
  ]);
  const [busted, setBusted] = useState(false);

  useEffect(() => {
    if (open) {
      setDepth(1);
      setBagStones(35);
      setBagCult(25);
      setBagItem(undefined);
      setBusted(false);
      setEventLog([
        '你踏入第 1 层星渊外围，轻松搜到一袋无主灵石 (+35) 与星辉残片 (+25 修为)！',
      ]);
    }
  }, [open]);

  if (!open) return null;

  const riskPct = Math.max(8, Math.min(68, depth * 14 - playerRealmIndex * 8));

  const handleGoDeeper = () => {
    if (busted || depth >= 5) return;
    const roll = Math.random() * 100;
    if (roll < riskPct) {
      sfx.defeat();
      setBusted(true);
      setEventLog((prev) => [
        ...prev,
        `⚠ 第 ${depth + 1} 层突遇太古星煞暴动与妖兽围攻！你被迫丢下所有战利品狼狈逃生……`,
      ]);
      return;
    }

    sfx.chimeReward();
    const nextDepth = depth + 1;
    const gainStones = 45 + nextDepth * 28;
    const gainCult = 28 + nextDepth * 18;
    const foundItem = nextDepth >= 4 ? 'ningxing_dew' : nextDepth === 3 ? 'frost_lotus' : bagItem;

    setDepth(nextDepth);
    setBagStones((s) => s + gainStones);
    setBagCult((c) => c + gainCult);
    if (foundItem) setBagItem(foundItem);

    setEventLog((prev) => [
      ...prev,
      `✦ 成功潜入第 ${nextDepth} 层！搜刮宝箱获得 灵石 +${gainStones}、修为 +${gainCult}${
        nextDepth >= 3 && foundItem ? '，还摸出一件稀世奇珍！' : '！'
      }`,
    ]);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-amber-400/50 bg-[#0a1020]/98 p-5 shadow-[0_0_50px_rgba(251,191,36,0.28)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-amber-400/20 pb-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                星渊秘境 · 搜打撤探宝（第 {depth} / 5 层）
              </h3>
              <p className="text-[11px] text-slate-400">
                见好就收安全撤离，还是赌命深入拿翻倍传说秘宝？（境界越高风险越低）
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

        {/* 当前背包战利品 */}
        <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-amber-400/25 bg-black/45 p-3.5 text-center">
          <div>
            <p className="text-[11px] text-slate-400">待撤离灵石</p>
            <p className="mt-0.5 flex items-center justify-center gap-1 text-lg font-extrabold text-amber-300">
              <Coins className="h-4 w-4" />
              {busted ? 0 : bagStones}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">待撤离修为</p>
            <p className="mt-0.5 text-lg font-extrabold text-emerald-300">
              +{busted ? 0 : bagCult}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">下层遇险率</p>
            <p
              className={`mt-0.5 text-lg font-extrabold ${
                riskPct >= 40 ? 'text-rose-400' : riskPct >= 25 ? 'text-amber-300' : 'text-sky-300'
              }`}
            >
              {depth >= 5 ? '已见底' : `${riskPct}%`}
            </p>
          </div>
        </div>

        {/* 探索日志 */}
        <div className="mt-3 max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-amber-50/90">
          {eventLog.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        {/* 操作按钮 */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          {busted ? (
            <Button
              size="lg"
              onClick={() =>
                onFinish({ extracted: false, depthReached: depth, stones: 0, cultivation: 10 })
              }
              className="w-full gap-2 bg-rose-500 font-serif-cn font-bold text-white hover:bg-rose-400"
            >
              <ShieldAlert className="h-4 w-4" />
              狼狈逃出秘境（空手而归）
            </Button>
          ) : (
            <>
              <Button
                size="lg"
                onClick={() => {
                  sfx.victory();
                  onFinish({
                    extracted: true,
                    depthReached: depth,
                    stones: bagStones,
                    cultivation: bagCult,
                    itemId: bagItem,
                  });
                }}
                className="flex-1 gap-2 bg-gradient-to-r from-emerald-400 to-amber-300 font-serif-cn font-bold text-slate-950"
              >
                <LogOut className="h-4 w-4" />
                见好就收 · 立刻安全撤离！
              </Button>

              {depth < 5 && (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleGoDeeper}
                  className="flex-1 gap-2 border-amber-400/50 bg-amber-500/15 font-serif-cn font-bold text-amber-100 hover:bg-amber-500/25"
                >
                  <Sparkles className="h-4 w-4" />
                  搏一把！深入第 {depth + 1} 层
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
