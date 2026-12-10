import { GitBranch, RotateCcw, Sparkles, Trophy, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CHARACTER_DEFS } from '../data/characters';
import { ENDING_CATALOG } from '../data/endings';

interface Props {
  endingId: string | null;
  onClose: () => void;
  onOpenStoryFlow: () => void;
  onRetryCurrentNode: () => void;
}

/**
 * 电影级爆笑 BE / 正式结局结算卡：
 * - BE 触发时提供「一键回到故事线重选」和「直接重来本幕」
 * - 正式结局触发时展示专属徽章与结局图鉴解锁提示
 */
export function EndingOverlayModal({
  endingId,
  onClose,
  onOpenStoryFlow,
  onRetryCurrentNode,
}: Props) {
  if (!endingId) return null;
  const def = ENDING_CATALOG[endingId];
  if (!def) return null;

  const isBe = def.kind === 'be';
  const char = def.featuredCharId ? CHARACTER_DEFS[def.featuredCharId] : null;

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/82 p-4 backdrop-blur-md">
      <div
        className={`w-full max-w-xl overflow-hidden rounded-3xl border-2 p-6 shadow-2xl ${
          isBe
            ? 'border-rose-400/70 bg-gradient-to-b from-[#1e0b16] via-[#0d101f] to-[#080b14] shadow-[0_0_60px_rgba(244,63,94,0.3)]'
            : 'border-amber-300/80 bg-gradient-to-b from-[#1b1608] via-[#0c1222] to-[#080b14] shadow-[0_0_60px_rgba(251,191,36,0.35)]'
        }`}
      >
        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border ${
              isBe
                ? 'border-rose-400/50 bg-rose-500/20 text-rose-300'
                : 'border-amber-300/60 bg-amber-500/20 text-amber-300'
            }`}
          >
            {isBe ? <AlertTriangle className="h-6 w-6" /> : <Trophy className="h-6 w-6" />}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium tracking-widest text-slate-300">
              {def.subtitle}
            </span>
            <Badge variant={isBe ? 'destructive' : 'default'}>{def.badge}</Badge>
          </div>

          <h2
            className={`mt-2 font-serif-cn text-2xl font-bold sm:text-3xl ${
              isBe ? 'text-rose-200' : 'text-amber-200'
            }`}
          >
            {def.title}
          </h2>

          {char && (
            <div className="mt-4 flex items-center gap-3 rounded-full border border-white/15 bg-black/40 px-4 py-1.5">
              <img
                src={char.portraitUrl}
                alt={char.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                className="h-9 w-9 rounded-full border border-amber-300/50 object-cover object-top"
              />
              <span className="font-serif-cn text-xs text-amber-100">
                关联人物：{char.name} · {char.title}
              </span>
            </div>
          )}

          <div className="mt-4 w-full space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-left font-serif-cn text-sm leading-relaxed text-amber-50/95">
            <p>{def.description}</p>
            <p className="border-t border-white/10 pt-2.5 text-amber-200/90">{def.epilogue}</p>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            已永久点亮至【故事线 → 结局图鉴】！
          </p>

          <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row">
            {isBe ? (
              <>
                <Button
                  size="lg"
                  onClick={onRetryCurrentNode}
                  className="flex-1 gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-300 font-serif-cn font-bold text-slate-950"
                >
                  <RotateCcw className="h-4 w-4" />
                  不服！立刻重选本幕
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    onClose();
                    onOpenStoryFlow();
                  }}
                  className="flex-1 gap-1.5 border-amber-400/45 bg-amber-500/10 text-amber-100 hover:bg-amber-500/20"
                >
                  <GitBranch className="h-4 w-4" />
                  打开故事线回溯
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="lg"
                  onClick={() => {
                    onClose();
                    onOpenStoryFlow();
                  }}
                  className="flex-1 gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-300 font-serif-cn font-bold text-slate-950"
                >
                  <GitBranch className="h-4 w-4" />
                  查看故事线与结局图鉴
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 border-white/20 bg-white/5 text-slate-100 hover:bg-white/10"
                >
                  继续自由修仙
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
