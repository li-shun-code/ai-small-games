import { Flame, Heart, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CHARACTER_DEFS } from '../data/characters';
import type { CharacterId } from '../types';

interface Props {
  pair: [CharacterId, CharacterId] | null;
  onResolve: (choice: 'left' | 'right' | 'both') => void;
}

/**
 * 参考《不问凡尘》「道侣之间互相吃醋」突发修罗场：
 * 当两位红颜好感同时达标时触发，选偏心谁直接暴涨好感，强行端水则触发爆笑 BE！
 */
export function ShuraEventModal({ pair, onResolve }: Props) {
  if (!pair) return null;
  const [leftId, rightId] = pair;
  const left = CHARACTER_DEFS[leftId];
  const right = CHARACTER_DEFS[rightId];
  if (!left || !right) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-2xl rounded-3xl border-2 border-rose-400/70 bg-[#120b18]/98 p-6 shadow-[0_0_60px_rgba(244,63,94,0.32)]">
        <div className="mb-4 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/50 bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-200">
            <Flame className="h-3.5 w-3.5" />
            突发高能 · 道侣吃醋修罗场！
          </span>
          <h3 className="mt-2 font-serif-cn text-2xl font-bold text-amber-100">
            【{left.name}】与【{right.name}】同时堵在了你房门口！
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-amber-300/35 bg-white/5 p-3.5">
            <div className="flex items-center gap-2.5">
              <img
                src={left.portraitUrl}
                alt={left.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                className="h-12 w-12 rounded-full border-2 border-amber-300 object-cover object-top"
              />
              <div>
                <p className="font-serif-cn text-sm font-bold text-amber-100">{left.name}</p>
                <p className="text-[11px] text-slate-400">{left.title}</p>
              </div>
            </div>
            <p className="mt-2.5 font-serif-cn text-xs leading-relaxed text-amber-50/95">
              “听说你昨晚又去陪别人唠嗑了？行啊，今天你当面说清楚，到底先陪我去逛星台，还是去她那儿？”
            </p>
          </div>

          <div className="rounded-2xl border border-rose-300/35 bg-white/5 p-3.5">
            <div className="flex items-center gap-2.5">
              <img
                src={right.portraitUrl}
                alt={right.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                className="h-12 w-12 rounded-full border-2 border-rose-300 object-cover object-top"
              />
              <div>
                <p className="font-serif-cn text-sm font-bold text-rose-100">{right.name}</p>
                <p className="text-[11px] text-slate-400">{right.title}</p>
              </div>
            </div>
            <p className="mt-2.5 font-serif-cn text-xs leading-relaxed text-rose-50/95">
              “哼，我特意带了最珍贵的灵茶找你，结果撞见某人也在——你今天选谁，可想好了再答！”
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <Button
            size="lg"
            onClick={() => onResolve('left')}
            className="justify-start gap-2 bg-gradient-to-r from-amber-500/90 to-amber-300 font-serif-cn font-bold text-slate-950"
          >
            <Heart className="h-4 w-4" />
            坚定走向【{left.name}】：“当然先陪你，别吃醋啦！”（{left.name} 好感 +16，{right.name} -6）
          </Button>
          <Button
            size="lg"
            onClick={() => onResolve('right')}
            className="justify-start gap-2 bg-gradient-to-r from-rose-500/90 to-pink-300 font-serif-cn font-bold text-slate-950"
          >
            <Heart className="h-4 w-4" />
            坚定走向【{right.name}】：“你的灵茶我最爱，走！”（{right.name} 好感 +16，{left.name} -6）
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => onResolve('both')}
            className="justify-start gap-2 border-rose-400/50 bg-rose-950/40 font-serif-cn text-rose-100 hover:bg-rose-500/20"
          >
            <Sparkles className="h-4 w-4" />
            硬着头皮端水：“小孩子才做选择，你们都是我的翅膀！”（高危：大概率翻车触发搞笑 BE！）
          </Button>
        </div>
      </div>
    </div>
  );
}
