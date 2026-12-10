import { useState } from 'react';
import { Coins, Gavel, ShieldAlert, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { AUCTION_LOTS, type AuctionLotDef } from '../data/expansions';

interface Props {
  open: boolean;
  spiritStones: number;
  xieRelation: number;
  cunningScore: number;
  hasArchitectOrPartyPerk: boolean;
  onClose: () => void;
  onWinLot: (lot: AuctionLotDef, paidStones: number) => void;
  onResolveAmbush: (mode: 'fight' | 'rescue' | 'frame') => void;
}

export function AuctionHouseModal({
  open,
  spiritStones,
  xieRelation,
  cunningScore,
  hasArchitectOrPartyPerk,
  onClose,
  onWinLot,
  onResolveAmbush,
}: Props) {
  const [lotIdx, setLotIdx] = useState(0);
  const [currentBid, setCurrentBid] = useState(AUCTION_LOTS[0].startPrice);
  const [statusLog, setStatusLog] = useState<string>(
    '谢扶光轻敲翡翠拍卖槌：“第一件拍品起拍！二楼包厢萧沉也在举牌呢~”',
  );
  const [usedVipCredit, setUsedVipCredit] = useState(false);
  const [ambushMode, setAmbushMode] = useState(false);

  if (!open) return null;

  const lot = AUCTION_LOTS[lotIdx] ?? AUCTION_LOTS[0];
  const vipCredit = xieRelation >= 50 && !usedVipCredit ? 300 : 0;
  const effectiveBudget = spiritStones + vipCredit;

  const handleRaiseBid = (increment: number) => {
    const nextBid = currentBid + increment;
    if (nextBid > effectiveBudget) {
      sfx.defeat();
      setStatusLog(`灵石与信用额度不足！需要 ${nextBid} 灵石。`);
      return;
    }

    sfx.click();
    // 萧沉 AI 在其心理预算内与玩家竞价
    if (nextBid <= lot.xiaoChenMaxBid && Math.random() < 0.7) {
      const xiaoBid = Math.min(lot.xiaoChenMaxBid, nextBid + 15);
      setCurrentBid(xiaoBid);
      setStatusLog(`萧沉冷笑举牌加价到 ${xiaoBid} 灵石：“太素新人也敢跟本少抢？”`);
      return;
    }

    // 玩家成交！
    sfx.victory();
    if (nextBid > spiritStones) {
      setUsedVipCredit(true);
    }
    onWinLot(lot, Math.min(nextBid, spiritStones));
    setStatusLog(`🔨 成交！你以 ${nextBid} 灵石成功拍下【${lot.name}】！`);

    if (lotIdx >= 1 && Math.random() < 0.65) {
      setAmbushMode(true);
    } else if (lotIdx < AUCTION_LOTS.length - 1) {
      const nextLot = AUCTION_LOTS[lotIdx + 1];
      setLotIdx(lotIdx + 1);
      setCurrentBid(nextLot.startPrice);
    }
  };

  const handleNextLot = () => {
    sfx.click();
    const nextIdx = (lotIdx + 1) % AUCTION_LOTS.length;
    setLotIdx(nextIdx);
    setCurrentBid(AUCTION_LOTS[nextIdx].startPrice);
    setStatusLog(`切换至拍品：${AUCTION_LOTS[nextIdx].name}`);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-amber-400/50 bg-[#0b1022]/98 p-5 shadow-[0_0_50px_rgba(251,191,36,0.28)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Gavel className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-serif-cn text-xl font-bold text-amber-100">
                蜃楼珍宝阁 · 九霄奇珍拍卖行
              </h3>
              <p className="text-xs text-slate-400">
                持有灵石：{spiritStones}
                {vipCredit > 0 ? ' · 谢扶光 VIP 信用额度 +300 可用' : ''}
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

        {ambushMode ? (
          <div className="space-y-3 rounded-xl border border-rose-400/45 bg-rose-950/30 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-200">
              <ShieldAlert className="h-5 w-5 text-rose-400" />
              拍后暗巷突发【黑帆劫修】截杀！
            </div>
            <p className="text-xs leading-relaxed text-slate-200">
              刚走出珍宝阁，一伙黑帆劫修拦住去路企图抢夺拍品！你打算如何破局？
            </p>
            <div className="space-y-2">
              <Button
                size="sm"
                onClick={() => {
                  setAmbushMode(false);
                  onResolveAmbush('fight');
                }}
                className="w-full justify-start bg-rose-500/80 text-white hover:bg-rose-400"
              >
                ⚔️ 正面强杀劫修（夺回 180 灵石 + 护脉丹×2）
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={xieRelation < 50}
                onClick={() => {
                  setAmbushMode(false);
                  onResolveAmbush('rescue');
                }}
                className="w-full justify-start border-amber-400/40 text-amber-100"
              >
                💖 请谢扶光 / 红颜暗卫护驾（好感≥50，无伤拿 150 灵石）
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={cunningScore < 20 && !hasArchitectOrPartyPerk}
                onClick={() => {
                  setAmbushMode(false);
                  onResolveAmbush('frame');
                }}
                className="w-full justify-start border-sky-400/40 text-sky-100"
              >
                🎭 顺水推舟嫁祸萧沉（需机变≥20 或纵横口才词条，劫修转头围攻萧沉）
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-400/35 bg-white/5 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300">
                  拍品 {lotIdx + 1} / {AUCTION_LOTS.length}
                </span>
                <span className="flex items-center gap-1 text-sm font-extrabold text-amber-300">
                  <Coins className="h-4 w-4" />
                  当前叫价：{currentBid} 灵石
                </span>
              </div>
              <h4 className="mt-2 font-serif-cn text-lg font-bold text-amber-100">{lot.name}</h4>
              <p className="mt-1 text-xs text-slate-300">{lot.desc}</p>
            </div>

            <p className="rounded-xl border border-white/10 bg-black/40 p-3 text-xs text-emerald-200">
              {statusLog}
            </p>

            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() => handleRaiseBid(10)}
                className="flex-1 gap-1.5 bg-gradient-to-r from-amber-400 to-amber-300 font-bold text-slate-950"
              >
                <Sparkles className="h-4 w-4" />
                举牌加价 +10 ({currentBid + 10})
              </Button>
              <Button
                onClick={() => handleRaiseBid(35)}
                variant="outline"
                className="border-amber-400/50 bg-amber-500/15 font-bold text-amber-100"
              >
                一口闷 +35 ({currentBid + 35})
              </Button>
              <Button variant="ghost" onClick={handleNextLot} className="text-slate-300">
                跳过换下一件
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
