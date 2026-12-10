import { useEffect, useState } from 'react';
import { MessageSquareQuote, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';

export interface DebateResult {
  success: boolean;
  triggeredBe?: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onFinish: (result: DebateResult) => void;
}

interface TacticCard {
  id: string;
  label: string;
  desc: string;
  defenseDmg: number;
  patienceCost: number;
  reply: string;
}

const TACTICS: TacticCard[] = [
  {
    id: 'big_pie',
    label: '画“百亿灵石风投大饼”',
    desc: '稳健攻心：大幅削弱防线，消耗少量耐心',
    defenseDmg: 38,
    patienceCost: 22,
    reply: '黑市眼线眼神发直：“真、真能带我入股九霄首富商会？我再透露一点……”',
  },
  {
    id: 'flatter',
    label: '疯狂输出彩虹屁 + 称兄道弟',
    desc: '安全拉近：中幅破防，几乎不掉耐心',
    defenseDmg: 26,
    patienceCost: 10,
    reply: '对方被夸得飘飘然，戒心肉眼可见地松动了一大截！',
  },
  {
    id: 'bluff',
    label: '假装宗门暗部直接亮假令牌',
    desc: '高风险高回报：巨额破防，但极耗耐心',
    defenseDmg: 52,
    patienceCost: 42,
    reply: '对方吓得腿一软，差点当场把内鬼名字全抖出来！',
  },
  {
    id: 'pdd_cut',
    label: '拼夕夕极限砍价顺带套话',
    desc: '整活奇招：中幅破防，可能把对方气笑',
    defenseDmg: 34,
    patienceCost: 26,
    reply: '“你这人嘴皮子怎么跟连珠炮似的！行行行，算我怕了你了！”',
  },
];

/**
 * 参考《不问凡尘》「对话说服 / 耍嘴皮子白嫖物品与套情报」
 * 攻破对方 100 点心理防线即大获全胜；对方耐心值归零则谈崩！
 */
export function DebateMiniGameModal({ open, onClose, onFinish }: Props) {
  const [defense, setDefense] = useState(100);
  const [patience, setPatience] = useState(100);
  const [round, setRound] = useState(1);
  const [log, setLog] = useState<string>('黑市眼线抱臂冷笑：“想从我嘴里套内鬼情报顺便砍价？先看看你的口才！”');
  const [outcome, setOutcome] = useState<DebateResult | null>(null);

  useEffect(() => {
    if (open) {
      setDefense(100);
      setPatience(100);
      setRound(1);
      setLog('黑市眼线抱臂冷笑：“想从我嘴里套内鬼情报顺便砍价？先看看你的口才！”');
      setOutcome(null);
    }
  }, [open]);

  if (!open) return null;

  const pickTactic = (card: TacticCard) => {
    if (outcome) return;
    const jitter = Math.floor(Math.random() * 12) - 4;
    const nextDef = Math.max(0, defense - (card.defenseDmg + jitter));
    const nextPat = Math.max(0, patience - card.patienceCost);

    setDefense(nextDef);
    setPatience(nextPat);
    setLog(card.reply);

    if (nextDef <= 0) {
      sfx.victory();
      setOutcome({ success: true });
    } else if (nextPat <= 0 || round >= 4) {
      sfx.defeat();
      setOutcome({ success: false, triggeredBe: nextPat <= 0 });
    } else {
      sfx.click();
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
        className="w-full max-w-xl rounded-2xl border border-purple-400/50 bg-[#0a1020]/98 p-5 shadow-[0_0_50px_rgba(192,132,252,0.28)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-purple-400/20 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquareQuote className="h-5 w-5 text-purple-300" />
            <div>
              <h3 className="font-serif-cn text-lg font-bold text-purple-100">
                云崖话术说服 · 第 {round} / 4 回合
              </h3>
              <p className="text-[11px] text-slate-400">
                在对方耐心耗尽前击穿心理防线，即可白嫖灵石并套出黑市内鬼实锤！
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

        {/* 双进度条 */}
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/45 p-3.5">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-purple-200">对方心理防线</span>
              <span className="font-bold text-purple-300">{defense}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-400 transition-all"
                style={{ width: `${defense}%` }}
              />
            </div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-amber-200">对方剩余耐心</span>
              <span className="font-bold text-amber-300">{patience}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all"
                style={{ width: `${patience}%` }}
              />
            </div>
          </div>
        </div>

        <p className="mt-3 rounded-xl border border-purple-400/20 bg-white/5 p-3 font-serif-cn text-sm leading-relaxed text-amber-50">
          {log}
        </p>

        {!outcome ? (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TACTICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => pickTactic(t)}
                className="rounded-xl border border-purple-400/35 bg-purple-950/25 p-3 text-left transition hover:border-amber-300 hover:bg-purple-500/20 cursor-pointer"
              >
                <p className="font-serif-cn text-xs font-bold text-amber-100">{t.label}</p>
                <p className="mt-1 text-[10px] text-slate-400">{t.desc}</p>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-4 space-y-3 text-center">
            {outcome.success ? (
              <p className="flex items-center justify-center gap-1.5 font-serif-cn text-base font-bold text-emerald-300">
                <Sparkles className="h-5 w-5" />
                心理防线彻底崩溃！对方全招了还倒贴了你一袋封口灵石！
              </p>
            ) : (
              <p className="font-serif-cn text-base font-bold text-rose-300">
                话术翻车！对方耐心归零把你轰了出来（触发黑市洗碗翻车结局）！
              </p>
            )}
            <Button
              size="lg"
              onClick={() => onFinish(outcome)}
              className="w-full bg-amber-400 font-serif-cn font-bold text-slate-950 hover:bg-amber-300"
            >
              {outcome.success ? '收下情报与灵石' : '查看翻车结算'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
