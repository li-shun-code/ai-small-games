import { useEffect, useState } from 'react';
import { Compass, Coins, HelpCircle, LogOut, ShieldAlert, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { SECRET_REALM_CHEST_PUZZLES, type SecretRealmPuzzleDef } from '../data/petsAndPuzzles';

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
  hasLuckyPerk?: boolean;
  hasArchitectPerk?: boolean;
  hasRealmNewsBoost?: boolean;
  onClose: () => void;
  onFinish: (result: SecretRealmResult) => void;
}

/**
 * 星渊秘境搜打撤（集成 bg_secret_realm_ruin.webp 与 5 个封印谜题宝箱）：
 * - 共 5 层星渊秘境，越深收益越高
 * - 深入时有概率遭遇封印谜题宝箱，答对额外爆出双倍灵石与修为
 */
export function SecretRealmModal({
  open,
  playerRealmIndex,
  hasLuckyPerk,
  hasArchitectPerk,
  hasRealmNewsBoost,
  onClose,
  onFinish,
}: Props) {
  const [depth, setDepth] = useState(1);
  const [bagStones, setBagStones] = useState(35);
  const [bagCult, setBagCult] = useState(25);
  const [bagItem, setBagItem] = useState<string | undefined>(undefined);
  const [eventLog, setEventLog] = useState<string[]>([
    '你踏入第 1 层星渊外围，轻松搜到一袋无主灵石 (+35) 与星辉残片 (+25 修为)！',
  ]);
  const [busted, setBusted] = useState(false);
  const [activePuzzle, setActivePuzzle] = useState<SecretRealmPuzzleDef | null>(null);

  useEffect(() => {
    if (open) {
      setDepth(1);
      const startStones = hasRealmNewsBoost ? 55 : 35;
      setBagStones(startStones);
      setBagCult(25);
      setBagItem(undefined);
      setBusted(false);
      setActivePuzzle(null);
      setEventLog([
        `你踏入第 1 层星渊外围，轻松搜到一袋无主灵石 (+${startStones}) 与星辉残片 (+25 修为)！`,
      ]);
    }
  }, [open, hasRealmNewsBoost]);

  if (!open) return null;

  const rawRisk = depth * 14 - playerRealmIndex * 8;
  const riskPct = Math.max(5, Math.min(65, hasArchitectPerk ? Math.round(rawRisk * 0.65) : rawRisk));

  const handleGoDeeper = () => {
    if (busted || depth >= 5 || activePuzzle) return;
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
    const mult = (hasLuckyPerk ? 1.3 : 1) * (hasRealmNewsBoost ? 1.5 : 1);
    const gainStones = Math.round((45 + nextDepth * 28) * mult);
    const gainCult = 28 + nextDepth * 18;
    const foundItem = nextDepth >= 4 ? 'ningxing_dew' : nextDepth === 3 ? 'frost_lotus' : bagItem;

    setDepth(nextDepth);
    setBagStones((s) => s + gainStones);
    setBagCult((c) => c + gainCult);
    if (foundItem) setBagItem(foundItem);

    setEventLog((prev) => [
      ...prev,
      `✦ 成功潜入第 ${nextDepth} 层！搜刮遗迹获得 灵石 +${gainStones}、修为 +${gainCult}${
        nextDepth >= 3 && foundItem ? '，还摸出一件稀世奇珍！' : '！'
      }`,
    ]);

    // 45% 概率在 2-5 层偶遇封印谜题宝箱
    if (nextDepth >= 2 && Math.random() < 0.55) {
      const puzzle =
        SECRET_REALM_CHEST_PUZZLES[(nextDepth + Math.floor(Math.random() * 5)) % SECRET_REALM_CHEST_PUZZLES.length];
      setActivePuzzle(puzzle);
    }
  };

  const handleSolvePuzzle = (optionId: string) => {
    if (!activePuzzle) return;
    const isCorrect = optionId === activePuzzle.correctOptionId;
    if (isCorrect) {
      sfx.victory();
      const mult = hasLuckyPerk ? 1.3 : 1;
      const bonusStones = Math.round(activePuzzle.rewardStones * mult);
      setBagStones((s) => s + bonusStones);
      setBagCult((c) => c + activePuzzle.rewardScore);
      setEventLog((prev) => [
        ...prev,
        `🔐 破解【${activePuzzle.title}】：${activePuzzle.successText}（灵石 +${bonusStones}，修为 +${activePuzzle.rewardScore}）`,
      ]);
    } else {
      sfx.click();
      setBagStones((s) => s + 15);
      setEventLog((prev) => [
        ...prev,
        `🔓 【${activePuzzle.title}】未解开：${activePuzzle.failText}（灵石 +15）`,
      ]);
    }
    setActivePuzzle(null);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-amber-400/50 bg-[#0a1020]/98 shadow-[0_0_50px_rgba(251,191,36,0.28)]"
      >
        <div className="relative h-32 w-full overflow-hidden border-b border-amber-400/25">
          <img
            src="./assets/games/wendao-hongchen/bg_secret_realm_ruin.webp"
            alt="星渊秘境遗迹"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-[#0a1020]/50 to-transparent" />
          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-amber-300" />
              <div>
                <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                  星渊秘境 · 搜打撤探宝（第 {depth} / 5 层）
                </h3>
                <p className="text-[11px] text-slate-300">
                  见好就收安全撤离，还是赌命深入拿翻倍传说秘宝？
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-black/50 p-1 text-slate-300 hover:bg-white/15 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-5">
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

          {activePuzzle && (
            <div className="mt-3 rounded-xl border border-sky-400/45 bg-sky-950/35 p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-sky-200">
                <HelpCircle className="h-4 w-4 text-sky-300" />
                遭遇封印宝箱：{activePuzzle.title}
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{activePuzzle.prompt}</p>
              <div className="mt-2.5 grid gap-1.5">
                {activePuzzle.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSolvePuzzle(opt.id)}
                    className="rounded-lg border border-sky-400/30 bg-black/45 px-3 py-2 text-left text-xs text-sky-100 hover:border-sky-300 hover:bg-sky-500/20 cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 探索日志 */}
          <div className="mt-3 max-h-36 space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-amber-50/90">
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
                  disabled={Boolean(activePuzzle)}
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
                    disabled={Boolean(activePuzzle)}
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
    </div>
  );
}
