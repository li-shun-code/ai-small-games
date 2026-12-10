import { Heart, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface CeremonyEvent {
  id: number;
  kind: 'breakthrough' | 'dao_companion' | 'chapter';
  title: string;
  subtitle: string;
  detail: string;
}

interface Props {
  ceremony: CeremonyEvent | null;
  onClose: () => void;
}

/**
 * 商业修仙游戏仪式感过场演出：天劫破境雷光、道侣红尘结契、水墨章节卷轴
 */
export function CeremonyOverlay({ ceremony, onClose }: Props) {
  if (!ceremony) return null;

  const isBond = ceremony.kind === 'dao_companion';
  const isBreak = ceremony.kind === 'breakthrough';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-in fade-in duration-300"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-lg overflow-hidden rounded-2xl border-2 p-8 text-center shadow-2xl ${
          isBond
            ? 'border-rose-400/70 bg-gradient-to-b from-rose-950/90 via-[#1b0f1e]/95 to-slate-950/95'
            : isBreak
              ? 'border-amber-400/80 bg-gradient-to-b from-amber-950/85 via-[#151829]/95 to-slate-950/95'
              : 'border-sky-400/60 bg-gradient-to-b from-slate-900/95 via-[#0e172a]/95 to-slate-950/95'
        }`}
      >
        {/* 旋转光环背景 */}
        <div
          className={`pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed opacity-25 animate-spin ${
            isBond ? 'border-rose-300' : isBreak ? 'border-amber-300' : 'border-sky-300'
          }`}
          style={{ animationDuration: '24s' }}
        />

        <div className="relative z-10 flex flex-col items-center">
          <div
            className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 shadow-xl ${
              isBond
                ? 'border-rose-300 bg-rose-500/20 text-rose-200'
                : isBreak
                  ? 'border-amber-300 bg-amber-500/20 text-amber-200'
                  : 'border-sky-300 bg-sky-500/20 text-sky-200'
            }`}
          >
            {isBond ? (
              <Heart className="h-8 w-8 fill-rose-400 text-rose-200" />
            ) : isBreak ? (
              <Zap className="h-8 w-8" />
            ) : (
              <Sparkles className="h-8 w-8" />
            )}
          </div>

          <p className="text-xs tracking-[0.35em] text-amber-200/80 uppercase">
            {ceremony.subtitle}
          </p>
          <h2 className="mt-2 font-serif-cn text-3xl font-bold tracking-wider text-amber-100 drop-shadow">
            {ceremony.title}
          </h2>
          <p className="mt-4 max-w-md font-serif-cn text-sm leading-relaxed text-slate-200/90">
            {ceremony.detail}
          </p>

          <Button
            onClick={onClose}
            className="mt-6 min-w-36 bg-gradient-to-r from-amber-500 to-amber-300 font-serif-cn font-bold text-slate-950 hover:from-amber-400 hover:to-amber-200"
          >
            继续仙途
          </Button>
        </div>
      </div>
    </div>
  );
}
