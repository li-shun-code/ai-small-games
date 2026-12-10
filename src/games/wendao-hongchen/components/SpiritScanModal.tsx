import { useEffect, useState } from 'react';
import { Eye, ShieldAlert, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';

export interface SpiritScanResult {
  success: boolean;
  suspectName: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onFinish: (result: SpiritScanResult) => void;
}

interface Suspect {
  id: string;
  name: string;
  role: string;
  quote: string;
  auraClue: string;
  shadowClue: string;
  isDemon: boolean;
}

const SCAN_CASES: Suspect[][] = [
  [
    {
      id: 'a',
      name: '外门弟子 · 赵明',
      role: '巡山值守',
      quote: '“师兄，我刚从百草悬圃回来，背篓里装的都是今天新摘的星露草！”',
      auraClue: '神识探查：灵脉平稳，体内流转着淡淡青木灵气，确系太素门人。',
      shadowClue: '观察影子：月光下影子端正随风微晃，一切正常。',
      isDemon: false,
    },
    {
      id: 'b',
      name: '丹堂杂役 · 钱福',
      role: '送丹童子',
      quote: '“太素星台今天好热闹呀，我最喜欢吃生鸡血……啊不，喝星露灵茶了！”',
      auraClue: '神识探查：灵脉深处竟缠绕着一缕极淡的腥红妖煞，心跳频率只有常人一半！',
      shadowClue: '观察影子：影子边缘隐约扭曲出两条尖耳朵与毛茸茸的尾影！',
      isDemon: true,
    },
    {
      id: 'c',
      name: '藏经阁书童 · 孙安',
      role: '抄经弟子',
      quote: '“白芷师姐让我把这卷《星轨初解》送去星台，可沉死我了。”',
      auraClue: '神识探查：身上沾着墨香与护心丹清气，无任何妖力残留。',
      shadowClue: '观察影子：影子怀里确实抱着一摞书卷，轮廓清晰。',
      isDemon: false,
    },
  ],
  [
    {
      id: 'a',
      name: '云崖茶客 · 李老板',
      role: '灵茶行商',
      quote: '“小道友，这壶凝星茶我可是泡了整整半个时辰，客官快尝尝！”',
      auraClue: '神识探查：周身只有凡俗商贾的市井灵气，并无修为波动。',
      shadowClue: '观察影子：影子略胖，正端着茶壶，并无异样。',
      isDemon: false,
    },
    {
      id: 'b',
      name: '游方散修 · 周青',
      role: '路过修士',
      quote: '“听说太素星盘今夜异动，在下特来瞻仰仙宗风采。”',
      auraClue: '神识探查：体内灵力虽杂，但属正统散修功法，没有妖气。',
      shadowClue: '观察影子：腰间佩剑影子笔直，正常。',
      isDemon: false,
    },
    {
      id: 'c',
      name: '采药女修 · 林素',
      role: '外门师妹',
      quote: '“师兄，你看月亮好圆呀……今晚咱俩去无人的竹林深处单独聊聊吧？”',
      auraClue: '神识探查：寒毛倒竖！她丹田位置空无一物，取而代之的是一颗跳动的青冥妖丹！',
      shadowClue: '观察影子：灯笼照在她身上，脚下居然——完全没有影子！',
      isDemon: true,
    },
  ],
];

/**
 * 参考《不问凡尘》「神识辨妖体找出“伪人”」
 * 3 人中混入 1 只披人皮的妖修伪人，玩家可消耗 2 次神识查探线索，最后精准指认！
 */
export function SpiritScanModal({ open, onClose, onFinish }: Props) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [scansLeft, setScansLeft] = useState(2);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<SpiritScanResult | null>(null);

  useEffect(() => {
    if (open) {
      setCaseIdx(Math.floor(Math.random() * SCAN_CASES.length));
      setScansLeft(2);
      setRevealed({});
      setResult(null);
    }
  }, [open]);

  if (!open) return null;

  const suspects = SCAN_CASES[caseIdx];

  const handleScan = (id: string) => {
    if (scansLeft <= 0 || revealed[id] || result) return;
    sfx.jadeMessage();
    setRevealed((prev) => ({ ...prev, [id]: true }));
    setScansLeft((n) => n - 1);
  };

  const handleAccuse = (s: Suspect) => {
    if (result) return;
    const res: SpiritScanResult = { success: s.isDemon, suspectName: s.name };
    setResult(res);
    if (s.isDemon) sfx.victory();
    else sfx.defeat();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl border border-sky-400/50 bg-[#0a1020]/98 p-5 shadow-[0_0_50px_rgba(56,189,248,0.28)]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-sky-400/20 pb-3">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-sky-300" />
            <div>
              <h3 className="font-serif-cn text-lg font-bold text-sky-100">
                神识辨妖 · 揪出潜伏「伪人」
              </h3>
              <p className="text-[11px] text-slate-400">
                3 人中混进了 1 只画皮妖修！剩余神识探查次数：{scansLeft} 次，看穿破绽后直接指认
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

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {suspects.map((s) => {
            const isRevealed = Boolean(revealed[s.id]) || Boolean(result);
            return (
              <div
                key={s.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                  result && s.isDemon
                    ? 'border-rose-400 bg-rose-950/40'
                    : 'border-white/15 bg-white/5'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-serif-cn text-sm font-bold text-amber-100">{s.name}</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">
                      {s.role}
                    </span>
                  </div>
                  <p className="rounded-lg bg-black/40 p-2 text-xs leading-relaxed text-amber-50/90">
                    {s.quote}
                  </p>

                  {isRevealed ? (
                    <div className="space-y-1.5 rounded-lg border border-sky-400/30 bg-sky-950/35 p-2 text-[11px] text-sky-100">
                      <p>• {s.auraClue}</p>
                      <p>• {s.shadowClue}</p>
                    </div>
                  ) : (
                    <p className="py-3 text-center text-[11px] text-slate-500">
                      尚未开启神识探查
                    </p>
                  )}
                </div>

                {!result && (
                  <div className="mt-3 flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={scansLeft <= 0 || isRevealed}
                      onClick={() => handleScan(s.id)}
                      className="flex-1 gap-1 border-sky-400/40 bg-sky-950/30 text-xs text-sky-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      神识扫描
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleAccuse(s)}
                      className="flex-1 gap-1 bg-rose-500 text-xs font-bold text-white hover:bg-rose-400"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      就是妖！
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {result && (
          <div className="mt-4 space-y-3 rounded-xl border border-amber-300/45 bg-amber-500/12 p-4 text-center">
            {result.success ? (
              <>
                <p className="flex items-center justify-center gap-1.5 font-serif-cn text-base font-bold text-emerald-300">
                  <Sparkles className="h-5 w-5" />
                  慧眼如炬！一举识破【{result.suspectName}】的伪人画皮！
                </p>
                <p className="text-xs text-amber-50">
                  妖修现出原形仓皇逃窜，留下满满一袋妖丹与宗门悬赏灵石！
                </p>
              </>
            ) : (
              <>
                <p className="font-serif-cn text-base font-bold text-rose-300">
                  抓错人啦！【{result.suspectName}】委屈得差点当场哭出来！
                </p>
                <p className="text-xs text-slate-300">
                  真正的伪人趁乱溜走了……不过你也算长了记性，下次记得先用神识看破绽！
                </p>
              </>
            )}
            <Button
              size="lg"
              onClick={() => onFinish(result)}
              className="w-full bg-amber-400 font-serif-cn font-bold text-slate-950 hover:bg-amber-300"
            >
              结算神识辨妖
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
