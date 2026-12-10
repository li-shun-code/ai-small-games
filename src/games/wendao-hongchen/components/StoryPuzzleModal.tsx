import { useState } from 'react';
import { Compass, HelpCircle, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STORY_PUZZLES_BY_ID } from '../engine/storyLoader';
import { useXiuxianStore } from '../store/useXiuxianStore';

export function StoryPuzzleModal() {
  const activePuzzleId = useXiuxianStore((s) => s.activePuzzleId);
  const setActivePuzzleId = useXiuxianStore((s) => s.setActivePuzzleId);
  const solveStoryPuzzle = useXiuxianStore((s) => s.solveStoryPuzzle);

  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  if (!activePuzzleId) return null;
  const puzzle = STORY_PUZZLES_BY_ID[activePuzzleId];
  if (!puzzle) return null;

  const handleClose = () => {
    setFeedback(null);
    setShowHint(false);
    setActivePuzzleId(null);
  };

  const handlePick = (idx: number) => {
    const res = solveStoryPuzzle(puzzle.id, idx);
    setFeedback(res);
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border-2 border-amber-400/55 bg-[#0a1022]/98 p-5 shadow-[0_0_55px_rgba(251,191,36,0.28)]"
      >
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-amber-300" />
            <div>
              <h3 className="font-serif-cn text-lg font-bold text-amber-100">
                古阵解密 · {puzzle.title}
              </h3>
              <p className="text-[11px] text-slate-400">
                答对奖励：修为 +{puzzle.reward.cultivation} · 灵石 +{puzzle.reward.spiritStones}（答错扣气血 {puzzle.penalty.hp}）
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-xl border border-amber-400/25 bg-white/5 p-4 font-serif-cn text-sm leading-relaxed text-amber-50/95">
          {puzzle.intro}
        </div>

        <div className="mt-4 space-y-2">
          {puzzle.options.map((opt, idx) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handlePick(idx)}
              className="w-full rounded-xl border border-amber-400/35 bg-black/45 px-4 py-2.5 text-left text-xs font-medium text-amber-100 transition hover:border-amber-300 hover:bg-amber-500/20 cursor-pointer"
            >
              {opt.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div
            className={`mt-3 rounded-xl border p-3 text-xs ${
              feedback.correct
                ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                : 'border-rose-400/50 bg-rose-950/50 text-rose-200'
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowHint((v) => !v)}
            className="gap-1 text-xs text-slate-300 hover:text-amber-200"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showHint ? '收起星盘推演提示' : '查看星盘推演提示'}
          </Button>
          <Button size="sm" variant="outline" onClick={handleClose}>
            <Sparkles className="mr-1 h-3.5 w-3.5" />
            暂退思索
          </Button>
        </div>

        {showHint && (
          <p className="mt-2 rounded-lg border border-sky-400/25 bg-sky-950/30 p-2.5 text-[11px] text-sky-200">
            星盘密示：{puzzle.clues.join('；')}
          </p>
        )}
      </div>
    </div>
  );
}
