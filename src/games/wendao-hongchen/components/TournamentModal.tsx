import { useState } from 'react';
import { Coins, ShieldAlert, Swords, Trophy, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { TOURNAMENT_ROUNDS } from '../data/expansions';

interface Props {
  open: boolean;
  spiritStones: number;
  round1Won: boolean;
  round2Won: boolean;
  championWon: boolean;
  onClose: () => void;
  onStartRoundBattle: (payload: {
    round: 1 | 2 | 3;
    encounterId: string;
    atkBonusPct: number;
    enemyDefDown?: boolean;
    betAmount: number;
    betOdds: number;
  }) => void;
}

export function TournamentModal({
  open,
  spiritStones,
  round1Won,
  round2Won,
  championWon,
  onClose,
  onStartRoundBattle,
}: Props) {
  const [betAmount, setBetAmount] = useState(50);
  const [rumorBought, setRumorBought] = useState(false);
  const [selectedTalkByRound, setSelectedTalkByRound] = useState<Record<number, string>>({
    1: 'tt_lu_praise',
    2: 'tt_pei_sister',
    3: 'tt_xiao_expose',
  });

  if (!open) return null;

  const currentRound: 1 | 2 | 3 = !round1Won ? 1 : !round2Won ? 2 : 3;
  const roundDef = TOURNAMENT_ROUNDS[currentRound - 1];
  const betOdds = rumorBought ? 5.0 : 3.5;
  const pickedTalkId = selectedTalkByRound[currentRound] ?? roundDef.trashTalkOptions[0].id;
  const pickedTalk =
    roundDef.trashTalkOptions.find((t) => t.id === pickedTalkId) ?? roundDef.trashTalkOptions[0];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-amber-400/50 bg-[#0b1022]/98 p-5 shadow-[0_0_50px_rgba(251,191,36,0.28)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-serif-cn text-xl font-bold text-amber-100">
                九霄天骄大比 · 三轮晋级赛
              </h3>
              <p className="text-xs text-slate-400">
                夺魁可获「星台副执剑」晋升资格与高倍盘口分红！（当前灵石：{spiritStones}）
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

        {/* 晋级进度条 */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          {TOURNAMENT_ROUNDS.map((r) => {
            const cleared =
              (r.round === 1 && round1Won) ||
              (r.round === 2 && round2Won) ||
              (r.round === 3 && championWon);
            const active = !championWon && r.round === currentRound;
            return (
              <div
                key={r.round}
                className={`rounded-xl border p-2.5 text-center ${
                  cleared
                    ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                    : active
                      ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                      : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                <p className="text-[11px] font-bold">第 {r.round} 轮</p>
                <p className="mt-0.5 truncate text-xs">{r.opponentName}</p>
                <p className="mt-0.5 text-[10px]">
                  {cleared ? '✓ 已胜出' : active ? '⚔️ 待出战' : '未开启'}
                </p>
              </div>
            );
          })}
        </div>

        {championWon ? (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/25 p-5 text-center">
            <p className="font-serif-cn text-lg font-bold text-emerald-200">
              🏆 恭喜！你已横扫九霄天骄大比，稳居天骄榜榜首！
            </p>
            <p className="mt-1 text-xs text-slate-300">
              可前往「洞府与宗门阶位」查看副执剑晋升条件，或继续挑战下一届大比。
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 赛前押注盘口 */}
            <div className="rounded-xl border border-amber-400/30 bg-black/40 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                  <Coins className="h-4 w-4 text-amber-300" />
                  赛前押注自己获胜（赔率 1 : {betOdds.toFixed(1)}）
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={rumorBought || spiritStones < 30}
                  onClick={() => {
                    sfx.chimeReward();
                    setRumorBought(true);
                  }}
                  className="h-7 text-[11px] border-amber-400/40 text-amber-200"
                >
                  {rumorBought ? '已打听黑马赔率 (1:5.0)' : '花 30 灵石打听内幕升 1:5.0'}
                </Button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[0, 30, 50, 100].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={amt > spiritStones}
                    onClick={() => setBetAmount(amt)}
                    className={`rounded-lg border px-3 py-1 text-xs font-bold cursor-pointer ${
                      betAmount === amt
                        ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                        : 'border-white/15 bg-white/5 text-slate-300'
                    }`}
                  >
                    {amt === 0 ? '不下注' : `押 ${amt} 灵石`}
                  </button>
                ))}
              </div>
            </div>

            {/* 对手与赛前嘴炮 */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
              <h4 className="font-serif-cn text-sm font-bold text-amber-100">{roundDef.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">{roundDef.introText}</p>
              <p className="mt-2.5 text-[11px] font-bold text-emerald-300">选择赛前嘴炮开场词：</p>
              <div className="mt-1.5 space-y-2">
                {roundDef.trashTalkOptions.map((opt) => {
                  const active = pickedTalk.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setSelectedTalkByRound((prev) => ({ ...prev, [currentRound]: opt.id }));
                      }}
                      className={`w-full rounded-xl border p-2.5 text-left transition cursor-pointer ${
                        active
                          ? 'border-amber-400 bg-amber-500/15'
                          : 'border-white/10 bg-black/35 hover:border-amber-400/40'
                      }`}
                    >
                      <p className="text-xs font-medium text-amber-50">{opt.label}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-emerald-300">
                        {opt.requiresExpose && <ShieldAlert className="h-3 w-3 text-amber-300" />}
                        {opt.effectDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              size="lg"
              onClick={() => {
                sfx.ultimateSkill();
                onStartRoundBattle({
                  round: currentRound,
                  encounterId: roundDef.encounterId,
                  atkBonusPct: pickedTalk.playerAtkBonusPct,
                  enemyDefDown: pickedTalk.enemyDefDown,
                  betAmount: Math.min(betAmount, spiritStones) + (rumorBought ? 30 : 0),
                  betOdds,
                });
              }}
              className="w-full gap-2 bg-gradient-to-r from-amber-400 to-rose-400 font-serif-cn font-bold text-slate-950"
            >
              <Swords className="h-4 w-4" />
              登台开战！挑战 {roundDef.opponentName}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
