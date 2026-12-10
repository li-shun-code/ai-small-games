import { useState } from 'react';
import { Coins, Gem, Hammer, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';

export interface GamblingResult {
  cost: number;
  stonesWon: number;
  cultivationWon: number;
  itemId?: string;
  tierName: string;
  summary: string;
}

interface Props {
  open: boolean;
  spiritStones: number;
  onClose: () => void;
  onFinish: (result: GamblingResult) => void;
}

interface OreOption {
  id: string;
  name: string;
  cost: number;
  desc: string;
  badge: string;
  color: string;
}

const ORE_OPTIONS: OreOption[] = [
  {
    id: 'common_ore',
    name: '云崖青皮原石',
    cost: 30,
    desc: '稳健试水盲盒，保底不亏太多，偶出凝气丹或双倍灵石',
    badge: '入门 30 灵石',
    color: 'border-emerald-400/40 bg-emerald-950/30',
  },
  {
    id: 'star_ore',
    name: '星纹陨铁矿石',
    cost: 80,
    desc: '泛着微弱星辉的神秘原石，可能切出稀世灵茶或 200+ 灵石',
    badge: '进阶 80 灵石',
    color: 'border-sky-400/45 bg-sky-950/35',
  },
  {
    id: 'emperor_ore',
    name: '帝王紫晶太古源石',
    cost: 160,
    desc: '一刀天堂一刀地狱！传闻能切出太古星髓与 500 灵石暴击',
    badge: '豪赌 160 灵石',
    color: 'border-amber-400/60 bg-amber-950/35',
  },
];

/**
 * 参考《不问凡尘》「修仙界开盲盒式赌石，每一刮都能令人心跳」
 * 挑原石 -> 连刮 3 刀逐步揭晓绿光/金光/紫光 -> 最终开奖！
 */
export function StoneGamblingModal({ open, spiritStones, onClose, onFinish }: Props) {
  const [pickedOre, setPickedOre] = useState<OreOption | null>(null);
  const [cutStage, setCutStage] = useState(0); // 0 未切, 1~2 刮层, 3 开奖
  const [clues, setClues] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<GamblingResult | null>(null);

  if (!open) return null;

  const reset = () => {
    setPickedOre(null);
    setCutStage(0);
    setClues([]);
    setOutcome(null);
  };

  const rollOutcome = (ore: OreOption): GamblingResult => {
    const r = Math.random();
    if (ore.id === 'common_ore') {
      if (r < 0.25) {
        return {
          cost: ore.cost,
          stonesWon: 10,
          cultivationWon: 5,
          tierName: '切垮 · 凡俗青石',
          summary: '切开全是普通青石渣，老板同情地退了你 10 块灵石安慰费。',
        };
      }
      if (r < 0.78) {
        return {
          cost: ore.cost,
          stonesWon: 55,
          cultivationWon: 15,
          tierName: '小涨 · 灵玉芯',
          summary: '绿光一闪！切出一块温润灵玉，净赚灵石与修为！',
        };
      }
      return {
        cost: ore.cost,
        stonesWon: 95,
        cultivationWon: 25,
        itemId: 'ningqi_pill',
        tierName: '大涨 · 藏丹古石！',
        summary: '石腹中竟封存着一枚上古【星露凝气丹】与 95 灵石！围观群众直呼欧皇！',
      };
    }

    if (ore.id === 'star_ore') {
      if (r < 0.3) {
        return {
          cost: ore.cost,
          stonesWon: 25,
          cultivationWon: 10,
          tierName: '切垮 · 空心焦石',
          summary: '外表星光灿烂，里头居然是空的……血亏但长了见识！',
        };
      }
      if (r < 0.75) {
        return {
          cost: ore.cost,
          stonesWon: 155,
          cultivationWon: 35,
          itemId: 'frost_lotus',
          tierName: '大涨 · 冰晶雪莲玉！',
          summary: '寒气逼人！切出【寒霜雪莲】与 155 灵石，稳赚翻倍！',
        };
      }
      return {
        cost: ore.cost,
        stonesWon: 260,
        cultivationWon: 50,
        itemId: 'mirage_jade',
        tierName: '暴击 · 蜃海神玉！',
        summary: '万道金光直冲云崖夜市！切出【蜃海灵玉】+ 260 灵石，谢扶光都看直了眼！',
      };
    }

    // emperor_ore
    if (r < 0.34) {
      return {
        cost: ore.cost,
        stonesWon: 40,
        cultivationWon: 15,
        tierName: '惊天大垮 · 假紫晶',
        summary: '居然是黑心商贩拿紫颜料刷的石头！亏得心都在滴血！',
      };
    }
    if (r < 0.76) {
      return {
        cost: ore.cost,
        stonesWon: 310,
        cultivationWon: 65,
        itemId: 'ningxing_dew',
        tierName: '帝王大涨 · 凝星仙露！',
        summary: '紫气东来三万里！切出绝世奇珍【太素凝星露】+ 310 灵石！',
      };
    }
    return {
      cost: ore.cost,
      stonesWon: 520,
      cultivationWon: 110,
      itemId: 'ningxing_dew',
      tierName: '传说奇迹 · 太古星髓王！',
      summary: '整条云崖夜市沸腾了！一刀暴富 520 灵石 + 修为 +110 + 太素凝星露！',
    };
  };

  const handleCut = () => {
    if (!pickedOre) return;
    sfx.swordSlash();
    if (cutStage === 0) {
      setCutStage(1);
      setClues(['第一刀刮去石皮：隐约透出一丝温热灵气，围观修士开始聚拢！']);
    } else if (cutStage === 1) {
      setCutStage(2);
      setClues((prev) => [
        ...prev,
        '第二刀切入石髓：哗——强光从裂缝中迸射而出，心跳加速！',
      ]);
    } else if (cutStage === 2) {
      const res = rollOutcome(pickedOre);
      setOutcome(res);
      setCutStage(3);
      if (res.stonesWon >= res.cost) sfx.victory();
      else sfx.defeat();
    }
  };

  return (
    <div
      onClick={() => {
        reset();
        onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-amber-400/50 bg-[#0a1020]/98 p-5 shadow-[0_0_50px_rgba(251,191,36,0.28)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-amber-400/20 pb-3">
          <div className="flex items-center gap-2">
            <Gem className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                云崖赌石坊 · 修仙开盲盒
              </h3>
              <p className="text-[11px] text-slate-400">
                一刀穷一刀富，一刀穿金戴银去修仙！当前持有灵石：{spiritStones}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              reset();
              onClose();
            }}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!pickedOre ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {ORE_OPTIONS.map((ore) => {
              const affordable = spiritStones >= ore.cost;
              return (
                <div
                  key={ore.id}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 ${ore.color}`}
                >
                  <div>
                    <span className="inline-block rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                      {ore.badge}
                    </span>
                    <h4 className="mt-2 font-serif-cn text-base font-bold text-amber-50">
                      {ore.name}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{ore.desc}</p>
                  </div>
                  <Button
                    size="sm"
                    disabled={!affordable}
                    onClick={() => {
                      sfx.click();
                      setPickedOre(ore);
                    }}
                    className="mt-4 w-full gap-1 bg-amber-400 font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <Coins className="h-3.5 w-3.5" />
                    {affordable ? '选定开切' : '灵石不足'}
                  </Button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col items-center rounded-2xl border border-amber-400/30 bg-black/45 p-5 text-center">
              <div
                className={`flex h-24 w-24 items-center justify-center rounded-3xl border-2 text-3xl shadow-2xl transition-all ${
                  cutStage === 0
                    ? 'border-slate-500 bg-slate-800'
                    : cutStage === 1
                      ? 'border-emerald-400 bg-emerald-950/70 scale-105'
                      : cutStage === 2
                        ? 'animate-pulse border-amber-300 bg-amber-900/60 scale-110'
                        : outcome && outcome.stonesWon >= outcome.cost
                          ? 'border-yellow-300 bg-gradient-to-br from-amber-500/40 to-yellow-300/30'
                          : 'border-rose-500/60 bg-rose-950/50'
                }`}
              >
                {cutStage < 3 ? '🪨' : outcome && outcome.stonesWon >= outcome.cost ? '💎' : '💨'}
              </div>

              <p className="mt-3 font-serif-cn text-base font-bold text-amber-100">
                {pickedOre.name}
              </p>

              {clues.length > 0 && (
                <div className="mt-3 w-full space-y-1 rounded-xl bg-white/5 p-3 text-left text-xs text-amber-100/90">
                  {clues.map((c, idx) => (
                    <p key={idx}>✦ {c}</p>
                  ))}
                </div>
              )}

              {outcome && (
                <div className="mt-3 w-full rounded-xl border border-amber-300/45 bg-amber-500/12 p-3.5 text-left">
                  <p className="flex items-center gap-1.5 font-serif-cn text-base font-bold text-amber-300">
                    <Sparkles className="h-4 w-4" />
                    {outcome.tierName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-50">{outcome.summary}</p>
                  <p className="mt-2 text-xs font-bold text-emerald-300">
                    本局净结算：灵石 {outcome.stonesWon - outcome.cost >= 0 ? '+' : ''}
                    {outcome.stonesWon - outcome.cost} · 修为 +{outcome.cultivationWon}
                  </p>
                </div>
              )}
            </div>

            {cutStage < 3 ? (
              <Button
                size="lg"
                onClick={handleCut}
                className="w-full gap-2 bg-gradient-to-r from-amber-500 to-yellow-300 font-serif-cn text-base font-extrabold text-slate-950"
              >
                <Hammer className="h-4 w-4" />
                {cutStage === 0 ? '第一刀：刮去石皮' : cutStage === 1 ? '第二刀：探入石髓' : '第三刀：一锤定音开大奖！'}
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={() => {
                  if (outcome) {
                    const res = outcome;
                    reset();
                    onFinish(res);
                  }
                }}
                className="w-full bg-emerald-400 font-serif-cn font-bold text-slate-950 hover:bg-emerald-300"
              >
                收下赌石收获
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
