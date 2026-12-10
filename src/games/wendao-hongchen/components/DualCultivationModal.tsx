import { Heart, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CHARACTER_DEFS } from '../data/characters';
import { DUAL_CULTIVATION_THEMES } from '../data/cultivationSystems';
import { PhaserStageCanvas } from '../engine/PhaserStageCanvas';
import { useXiuxianStore } from '../store/useXiuxianStore';

export function DualCultivationModal() {
  const charId = useXiuxianStore((s) => s.activeDualCultivationCharId);
  const save = useXiuxianStore((s) => s.save);
  const dismiss = useXiuxianStore((s) => s.dismissDualCultivation);

  if (!charId || !save) return null;

  const def = CHARACTER_DEFS[charId];
  const theme = DUAL_CULTIVATION_THEMES[charId] ?? DUAL_CULTIVATION_THEMES.shen_yanqiu;
  const qiFloat = save.player.dualCultivationQiFloat ?? 0;

  if (!def) return null;

  return (
    <div
      onClick={dismiss}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex aspect-video max-h-[88vh] w-full max-w-4xl flex-col justify-between overflow-hidden rounded-3xl border-2 border-amber-300/60 bg-gradient-to-b from-[#090d1f] via-[#130d24] to-[#080c18] shadow-[0_0_70px_rgba(251,191,36,0.35)]"
      >
        {/* Phaser 3 专属角色双修粒子与阴阳灵阵 */}
        <div className="absolute inset-0 z-0">
          <PhaserStageCanvas mode="dual_cultivation" dualCharId={charId} />
        </div>

        {/* 顶栏 */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-4">
          <div className="flex items-center gap-2 rounded-full border border-rose-300/45 bg-black/55 px-3.5 py-1 backdrop-blur-md">
            <Heart className="h-4 w-4 text-rose-300" />
            <span className="font-serif-cn text-xs font-bold tracking-wider text-amber-100 sm:text-sm">
              {def.name} · {theme.title}
            </span>
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="rounded-full border border-white/20 bg-black/55 p-1.5 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 中央角色动态透明立绘 */}
        <div className="pointer-events-none relative z-10 flex flex-1 items-center justify-center overflow-hidden px-4">
          <img
            src={def.animatedPortraitUrl || def.portraitUrl}
            alt={def.name}
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              if (img.src !== def.portraitUrl) img.src = def.portraitUrl;
            }}
            className="max-h-[54vh] w-auto animate-pulse object-contain drop-shadow-[0_0_32px_rgba(251,191,36,0.45)]"
            style={{ animationDuration: '4.5s' }}
          />
        </div>

        {/* 底部诗句与双修结算提示 */}
        <div className="relative z-10 border-t border-amber-400/25 bg-black/70 px-5 py-3.5 backdrop-blur-md">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="font-serif-cn text-base font-bold tracking-wide text-amber-200 sm:text-lg">
                「{theme.poem}」
              </p>
              <p className="mt-0.5 text-xs text-slate-300">{theme.auraDesc}</p>
              {qiFloat > 0 && (
                <p className="mt-1 text-[11px] text-rose-300">
                  ✦ 提示：短期连换道侣双修已累积【灵气虚浮 {qiFloat} 层】，建议先闭关吐纳或结旬休整散去虚浮。
                </p>
              )}
            </div>
            <Button
              size="lg"
              onClick={dismiss}
              className="shrink-0 gap-1.5 bg-gradient-to-r from-amber-500 to-yellow-300 font-serif-cn font-bold text-slate-950"
            >
              <Sparkles className="h-4 w-4" />
              收功调息
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
